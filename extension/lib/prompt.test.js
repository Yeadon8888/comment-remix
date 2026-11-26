const test = require("node:test");
const assert = require("node:assert/strict");

const {
  DEFAULT_TEMPLATE,
  buildPrompt,
  buildTargetUrl,
  replacePlaceholders
} = require("./prompt.js");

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
