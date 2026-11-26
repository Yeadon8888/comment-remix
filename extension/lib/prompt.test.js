const test = require("node:test");
const assert = require("node:assert/strict");

const {
  DEFAULT_TEMPLATE,
  buildPrompt,
  buildTargetUrl,
  replacePlaceholders
} = require("./prompt.js");
const { buildRemixDestination, getContextMenuInput } = require("./remix.js");

test("replaces every template placeholder", () => {
  assert.equal(
    replacePlaceholders("{comment} / {videoUrl} / {comment}", "https://example.com/v", "more cats"),
    "more cats / https://example.com/v / more cats"
  );
});

test("builds the default prompt", () => {
  const prompt = buildPrompt("https://example.com/video/1", "Make it faster");
  assert.match(prompt, /^Remix this video: https:\/\/example\.com\/video\/1/);
  assert.match(prompt, /Viewer request from the comments: "Make it faster"/);
  assert.equal(prompt, replacePlaceholders(DEFAULT_TEMPLATE, "https://example.com/video/1", "Make it faster"));
});

test("normalizes whitespace and truncates long comments with an ellipsis", () => {
  const prompt = buildPrompt("https://example.com/video/1", `  ${"word ".repeat(400)}  `);
  assert.equal(prompt.length, 1000);
  assert.match(prompt, /…"\nKeep the original structure/);
  assert.doesNotMatch(prompt, /  /);
});

test("preserves existing target query parameters and replaces prompt", () => {
  const result = new URL(buildTargetUrl("https://example.com/studio?lang=en&prompt=old", "hello world"));
  assert.equal(result.searchParams.get("lang"), "en");
  assert.equal(result.searchParams.get("prompt"), "hello world");
  assert.equal(result.searchParams.has("from"), false);
});

test("supports an editable custom template", () => {
  assert.equal(buildPrompt("video", "request", "Use {videoUrl}: {comment}"), "Use video: request");
});

test("keeps Chinese comments unchanged", () => {
  const prompt = buildPrompt("https://www.douyin.com/video/123", "保留开头节奏，换成周末做饭的故事。");
  assert.match(prompt, /Viewer request from the comments: "保留开头节奏，换成周末做饭的故事。"/);
});

test("builds the same destination for the context menu fallback", () => {
  const input = getContextMenuInput(
    { selectionText: "  做一个新手版本  ", pageUrl: "https://example.com/post" },
    { url: "https://example.com/video" }
  );
  assert.deepEqual(input, { comment: "做一个新手版本", videoUrl: "https://example.com/video" });

  const destination = new URL(buildRemixDestination({}, input.videoUrl, input.comment));
  assert.equal(destination.origin + destination.pathname, "https://kopi.video/studio");
  assert.match(destination.searchParams.get("prompt"), /做一个新手版本/);
  assert.match(destination.searchParams.get("prompt"), /https:\/\/example.com\/video/);
});

test("ignores context menu events without a valid selection or web page", () => {
  assert.equal(getContextMenuInput({ selectionText: "" }, { url: "https://example.com" }), null);
  assert.equal(getContextMenuInput({ selectionText: "hello" }, { url: "chrome://extensions" }), null);
});
