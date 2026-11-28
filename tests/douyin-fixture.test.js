const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");

function matches(element, selector) {
  const tag = selector.match(/^[a-z][\w-]*/i)?.[0];
  if (tag && element.tagName !== tag.toUpperCase()) return false;
  return [...selector.matchAll(/\[([\w-]+)(?:\*?="([^"]*)")?\]/g)].every((match) => {
    const actual = element.getAttribute(match[1]);
    if (actual === null) return false;
    return match[0].includes("*=") ? actual.includes(match[2]) : match[2] === undefined || actual === match[2];
  }) && (!selector.startsWith(".") || element.className.split(/\s+/).includes(selector.slice(1)));
}

class Element {
  constructor(tagName, attributes = {}) {
    this.tagName = tagName.toUpperCase();
    this.attributes = attributes;
    this.children = [];
    this.parentElement = null;
  }

  append(child) {
    if (typeof child !== "string") child.parentElement = this;
    this.children.push(child);
  }

  get textContent() {
    return this.children.map((child) => typeof child === "string" ? child : child.textContent).join("");
  }

  get nextElementSibling() {
    const siblings = this.parentElement?.children.filter((child) => typeof child !== "string") || [];
    return siblings[siblings.indexOf(this) + 1] || null;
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

  querySelectorAll(selector) {
    const selectors = selector.split(",").map((part) => part.trim());
    const found = [];
    const visit = (node) => node.children.forEach((child) => {
      if (typeof child === "string") return;
      if (selectors.some((part) => matches(child, part.split(/\s+/).at(-1)))) found.push(child);
      visit(child);
    });
    visit(this);
    return found;
  }

  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }

  closest(selector) {
    for (let node = this; node; node = node.parentElement) {
      if (selector.split(",").some((part) => matches(node, part.trim()))) return node;
    }
    return null;
  }

  getBoundingClientRect() {
    return { width: Number(this.getAttribute("width")) || 0, height: Number(this.getAttribute("height")) || 0 };
  }
}

function parseHtml(html) {
  const document = new Element("document");
  const stack = [document];
  for (const token of html.match(/<[^>]+>|[^<]+/g) || []) {
    if (token.startsWith("</")) {
      stack.pop();
    } else if (token.startsWith("<")) {
      const tagName = token.match(/^<\s*([\w-]+)/)?.[1];
      if (!tagName) continue;
      const attributes = Object.fromEntries(
        [...token.matchAll(/([\w-]+)="([^"]*)"/g)].map((match) => [match[1], match[2]])
      );
      const element = new Element(tagName, attributes);
      stack.at(-1).append(element);
      if (element.tagName !== "IMG") stack.push(element);
    } else {
      stack.at(-1).append(token);
    }
  }
  return document;
}

function loadAdapter(document) {
  const context = vm.createContext({
    document,
    location: { href: "https://www.douyin.com/video/7351234567890123456", hostname: "www.douyin.com", pathname: "/video/7351234567890123456" },
    URL
  });
  context.globalThis = context;
  for (const file of ["shared.js", "douyin.js"]) {
    vm.runInContext(fs.readFileSync(path.join(root, "extension/platforms", file), "utf8"), context, { filename: file });
  }
  return context.RemixPlatforms.find(({ id }) => id === "douyin");
}

test("Douyin adapter keeps photo-only comments and skips empty comments", () => {
  const fixture = fs.readFileSync(path.join(__dirname, "fixtures/douyin-image-only.html"), "utf8");
  const document = parseHtml(fixture);
  const adapter = loadAdapter(document);
  const comments = adapter.findComments(document);

  assert.deepEqual(Array.from(comments, ({ text }) => text), ["有字无图", "有字有图", "", ""]);
  assert.equal(adapter.getCommentImage(comments[0].node), null);
  assert.match(adapter.getCommentImage(comments[1].node), /comment-with-text\.jpeg/);
  assert.match(adapter.getCommentImage(comments[2].node), /photo-only\.jpeg/);

  const lazyImage = comments[3].node.querySelector("img");
  assert.equal(lazyImage.naturalWidth, 0);
  assert.equal(lazyImage.getBoundingClientRect().width, 90);
  assert.equal(lazyImage.getBoundingClientRect().height, 120);
  assert.match(adapter.getCommentImage(comments[3].node), /tos-cn-i-p14lwwcsbr\/lazy-photo\.jpeg/);

  const sticker = document.querySelector('[id="effect-sticker-only"]');
  assert.equal(adapter.getCommentImage(sticker), null);
});
