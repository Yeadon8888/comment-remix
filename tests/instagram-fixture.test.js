const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");

function splitSelectors(selector) {
  return selector.split(",").map((part) => part.trim()).filter(Boolean);
}

function matchesCompound(element, selector) {
  const tag = selector.match(/^[a-z][\w-]*/i)?.[0];
  if (tag && element.tagName !== tag.toUpperCase()) return false;

  const attributes = [...selector.matchAll(/\[([\w-]+)(?:([*^$]?=)"([^"]*)")?(?:\s+i)?\]/gi)];
  return attributes.every((match) => {
    const [, name, operator, expected = ""] = match;
    const actual = element.getAttribute(name);
    if (actual === null) return false;
    const insensitive = /\s+i\]$/i.test(match[0]);
    const left = insensitive ? actual.toLowerCase() : actual;
    const right = insensitive ? expected.toLowerCase() : expected;
    if (!operator) return true;
    if (operator === "=") return left === right;
    if (operator === "*=") return left.includes(right);
    if (operator === "^=") return left.startsWith(right);
    if (operator === "$=") return left.endsWith(right);
    return false;
  });
}

function matchesSelector(element, selector) {
  return splitSelectors(selector).some((part) => {
    const chain = part.split(/\s+/);
    let current = element;
    if (!matchesCompound(current, chain.pop())) return false;
    while (chain.length) {
      const ancestorSelector = chain.pop();
      current = current.parentElement;
      while (current && !matchesCompound(current, ancestorSelector)) current = current.parentElement;
      if (!current) return false;
    }
    return true;
  });
}

class Element {
  constructor(tagName, attributes = {}) {
    this.tagName = tagName.toUpperCase();
    this.attributes = { ...attributes };
    this.children = [];
    this.parentElement = null;
  }

  append(child) {
    child.parentElement = this;
    this.children.push(child);
  }

  get textContent() {
    return this.children.map((child) => typeof child === "string" ? child : child.textContent).join("");
  }

  get alt() { return this.getAttribute("alt") || ""; }
  get className() { return this.getAttribute("class") || ""; }
  get src() { return this.getAttribute("src") || ""; }
  get currentSrc() { return this.src; }
  get naturalWidth() { return 0; }
  get naturalHeight() { return 0; }

  getAttribute(name) {
    return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  querySelectorAll(selector) {
    const found = [];
    const visit = (node) => node.children.forEach((child) => {
      if (typeof child === "string") return;
      if (matchesSelector(child, selector)) found.push(child);
      visit(child);
    });
    visit(this);
    return found;
  }

  closest(selector) {
    let current = this;
    while (current) {
      if (matchesSelector(current, selector)) return current;
      current = current.parentElement;
    }
    return null;
  }

  contains(candidate) {
    for (let current = candidate; current; current = current.parentElement) {
      if (current === this) return true;
    }
    return false;
  }

  compareDocumentPosition(candidate) {
    const tree = [];
    let document = this;
    while (document.parentElement) document = document.parentElement;
    const visit = (node) => {
      tree.push(node);
      node.children.forEach((child) => {
        if (typeof child !== "string") visit(child);
      });
    };
    visit(document);
    return tree.indexOf(candidate) > tree.indexOf(this) ? 4 : 0;
  }

  getBoundingClientRect() {
    return {
      width: Number(this.getAttribute("width")) || 0,
      height: Number(this.getAttribute("height")) || 0
    };
  }
}

class Document extends Element {
  constructor() {
    super("document");
  }

  createElement(tagName) {
    return new Element(tagName);
  }
}

function parseHtml(html) {
  const document = new Document();
  const stack = [document];
  const voidTags = new Set(["IMG", "BR", "HR", "INPUT", "META", "LINK"]);

  for (const token of html.match(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g) || []) {
    if (token.startsWith("<!--")) continue;
    if (token.startsWith("</")) {
      stack.pop();
      continue;
    }
    if (token.startsWith("<")) {
      const tagName = token.match(/^<\s*([\w-]+)/)?.[1];
      if (!tagName) continue;
      const attributes = {};
      for (const match of token.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) {
        if (match[1].toLowerCase() !== tagName.toLowerCase()) attributes[match[1]] = match[2] || "";
      }
      const element = new Element(tagName, attributes);
      stack.at(-1).append(element);
      if (!voidTags.has(element.tagName) && !token.endsWith("/>")) stack.push(element);
      continue;
    }
    const value = token.replaceAll("&nbsp;", "\u00a0");
    if (value) stack.at(-1).children.push(value);
  }
  return document;
}

function loadAdapter(document) {
  const context = vm.createContext({
    document,
    location: {
      href: "https://www.instagram.com/reels/WrongFeedCode/?source=feed",
      hostname: "www.instagram.com",
      pathname: "/reels/WrongFeedCode/"
    },
    URL,
    Node: { DOCUMENT_POSITION_FOLLOWING: 4 }
  });
  context.globalThis = context;
  for (const file of ["shared.js", "instagram.js"]) {
    const source = fs.readFileSync(path.join(root, "extension/platforms", file), "utf8");
    vm.runInContext(source, context, { filename: file });
  }
  return context.RemixPlatforms.find(({ id }) => id === "instagram");
}

test("Instagram adapter parses the real Reels fixture", () => {
  const fixture = fs.readFileSync(path.join(__dirname, "fixtures/instagram-reels-2026-11-28.html"), "utf8");
  const document = parseHtml(fixture);
  const adapter = loadAdapter(document);
  const comments = adapter.findComments(document);

  assert.deepEqual(Array.from(comments, ({ text }) => text), [
    "So cute🥹",
    "Awww, so cute 😍🥹",
    "So cute😍"
  ]);
  assert.deepEqual(
    Array.from(comments, ({ node }) => adapter.getVideoUrl(node)),
    Array(3).fill("https://www.instagram.com/reel/Df3SDcHIGiA/")
  );

  comments.forEach(({ node }) => {
    const reply = node.querySelectorAll('[role="button"]')
      .find((candidate) => /^(reply|回复)$/i.test(candidate.textContent.trim()));
    const button = document.createElement("button");
    adapter.mountButton(node, button);
    assert.equal(button.parentElement, reply.parentElement);
  });

  const avatar = document.createElement("img");
  avatar.setAttribute("alt", "hichizarai的头像");
  avatar.setAttribute("width", "320");
  avatar.setAttribute("height", "320");
  avatar.setAttribute("src", "https://cdn.example/avatar.jpg");
  comments[0].node.append(avatar);
  assert.equal(adapter.getCommentImage(comments[0].node), null);

  const englishAvatar = document.createElement("img");
  englishAvatar.setAttribute("alt", "hichizarai's profile picture");
  englishAvatar.setAttribute("width", "320");
  englishAvatar.setAttribute("height", "320");
  englishAvatar.setAttribute("src", "https://cdn.example/avatar-en.jpg");
  comments[0].node.append(englishAvatar);
  assert.equal(adapter.getCommentImage(comments[0].node), null);

  const smallPhoto = document.createElement("img");
  smallPhoto.setAttribute("alt", "Comment image");
  smallPhoto.setAttribute("width", "119");
  smallPhoto.setAttribute("height", "119");
  smallPhoto.setAttribute("src", "https://cdn.example/small.jpg");
  comments[0].node.append(smallPhoto);
  assert.equal(adapter.getCommentImage(comments[0].node), null);

  const photo = document.createElement("img");
  photo.setAttribute("alt", "Comment photo");
  photo.setAttribute("width", "240");
  photo.setAttribute("height", "180");
  photo.setAttribute("src", "https://cdn.example/comment.jpg");
  comments[1].node.append(photo);
  assert.equal(adapter.getCommentImage(comments[1].node), "https://cdn.example/comment.jpg");
});

test("Instagram adapter parses the post modal fixture", () => {
  const fixture = fs.readFileSync(path.join(__dirname, "fixtures/instagram-post-modal-2026-11-28.html"), "utf8");
  const document = parseHtml(fixture);
  const adapter = loadAdapter(document);
  const comments = adapter.findComments(document);

  assert.deepEqual(Array.from(comments, ({ text }) => text), [
    "https://gofund.me/8bb89956b",
    "This can’t be ai🤖"
  ]);
  assert.deepEqual(
    Array.from(comments, ({ node }) => adapter.getVideoUrl(node)),
    Array(2).fill("https://www.instagram.com/reel/DTTZnrcjaKJ/")
  );

  comments.forEach(({ node }) => {
    const reply = node.querySelectorAll("button")
      .find((candidate) => /^(reply|回复)$/i.test(candidate.textContent.trim()));
    const button = document.createElement("button");
    adapter.mountButton(node, button);
    assert.equal(button.parentElement, reply.parentElement);
  });
});

test("Instagram adapter finds nested replies once", () => {
  const fixture = fs.readFileSync(path.join(__dirname, "fixtures/instagram-reels-2026-11-28.html"), "utf8");
  const document = parseHtml(fixture);
  const adapter = loadAdapter(document);
  const nestedDocument = parseHtml(`<div><div><div><a href="/child/"><span dir="auto">child</span></a><a href="/p/Df3SDcHIGiA/c/child/"><time datetime="2026-11-28T00:00:00Z">1h</time></a></div><div><span dir="auto">Nested reply</span></div></div><div><div role="button"><span>1 like</span></div><div role="button"><span>Reply</span></div></div></div>`);
  adapter.findComments(document)[0].node.append(nestedDocument.children[0]);

  assert.deepEqual(Array.from(adapter.findComments(document), ({ text }) => text), [
    "So cute🥹",
    "Nested reply",
    "Awww, so cute 😍🥹",
    "So cute😍"
  ]);
});
