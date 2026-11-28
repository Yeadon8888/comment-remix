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

class TextNode {
  constructor(value) {
    this.nodeType = 3;
    this.textContent = value;
    this.parentElement = null;
  }
}

class Element {
  constructor(tagName, attributes = {}) {
    this.nodeType = 1;
    this.tagName = tagName.toUpperCase();
    this.attributes = { ...attributes };
    this.childNodes = [];
    this.parentElement = null;
  }

  append(child) {
    if (typeof child === "string") child = new TextNode(child);
    child.parentElement = this;
    this.childNodes.push(child);
  }

  get children() { return this.childNodes.filter(({ nodeType }) => nodeType === 1); }
  get textContent() { return this.childNodes.map((child) => child.textContent).join(""); }
  get alt() { return this.getAttribute("alt") || ""; }
  get className() { return this.getAttribute("class") || ""; }
  get src() { return this.getAttribute("src") || ""; }
  get currentSrc() { return this.src; }
  get naturalWidth() { return 0; }
  get naturalHeight() { return 0; }

  getAttribute(name) {
    return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
  }

  querySelectorAll(selector) {
    const found = [];
    const visit = (node) => node.children.forEach((child) => {
      if (matchesSelector(child, selector)) found.push(child);
      visit(child);
    });
    visit(this);
    return found;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }

  closest(selector) {
    let current = this;
    while (current) {
      if (matchesSelector(current, selector)) return current;
      current = current.parentElement;
    }
    return null;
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
    if (value) stack.at(-1).append(value);
  }
  return document;
}

function loadAdapter(document) {
  const context = vm.createContext({
    document,
    location: {
      href: "https://www.facebook.com/reel/1899139757741055/?source=feed",
      hostname: "www.facebook.com",
      pathname: "/reel/1899139757741055/"
    },
    URL
  });
  context.globalThis = context;
  for (const file of ["shared.js", "facebook.js"]) {
    const source = fs.readFileSync(path.join(root, "extension/platforms", file), "utf8");
    vm.runInContext(source, context, { filename: file });
  }
  return context.RemixPlatforms.find(({ id }) => id === "facebook");
}

test("Facebook adapter parses the real Reels fixture", () => {
  const fixture = fs.readFileSync(path.join(__dirname, "fixtures/facebook-reel-2026-11-28.html"), "utf8");
  const document = parseHtml(fixture);
  const adapter = loadAdapter(document);
  const comments = adapter.findComments(document);

  assert.equal(comments.length, 3);
  assert.equal(comments[0].text, "Cung爱你，宝贝");
  assert.equal(comments[1].text, "❤️❤️");
  assert.match(comments[2].text, /^感谢大家一直以来对我的支持/);
  assert.deepEqual(
    Array.from(comments, ({ node }) => adapter.getVideoUrl(node)),
    Array(3).fill("https://www.facebook.com/reel/1899139757741055/")
  );
  comments.forEach(({ node }) => assert.equal(adapter.getCommentImage(node), null));
});

test("Facebook adapter finds nested replies once and accepts a photo comment", () => {
  const fixture = fs.readFileSync(path.join(__dirname, "fixtures/facebook-comment-photo.html"), "utf8");
  const document = parseHtml(fixture);
  const adapter = loadAdapter(document);
  const comments = adapter.findComments(document);

  assert.deepEqual(Array.from(comments, ({ text }) => text), ["Photo comment", "Nested reply"]);
  assert.equal(adapter.getCommentImage(comments[0].node), "https://scontent.test/comment-photo.jpg");
  assert.equal(adapter.getCommentImage(comments[1].node), null);

  comments.forEach(({ node }) => {
    const reply = node.querySelectorAll('[role="button"]')
      .find((candidate) => candidate.closest('[role="article"]') === node && /^(reply|回复)$/i.test(candidate.textContent.trim()));
    const button = document.createElement("button");
    adapter.mountButton(node, button);
    assert.equal(button.parentElement, reply.parentElement);
  });
});
