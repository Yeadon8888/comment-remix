const test = require("node:test");
const assert = require("node:assert/strict");

const {
  DEFAULT_REMIX_TEMPLATE,
  DEFAULT_REMAKE_TEMPLATE,
  buildPrompt,
  buildTargetUrl,
  replacePlaceholders
} = require("./prompt.js");
const {
  buildRemixDestination,
  buildRemakeDestination,
  getContextMenuInput
} = require("./remix.js");
const { resolveSettings } = require("./settings.js");

test("replaces every template placeholder", () => {
  assert.equal(
    replacePlaceholders("{comment} / {videoUrl} / {comment}", "https://example.com/v", "more cats"),
    "more cats / https://example.com/v / more cats"
  );
});

test("builds both default prompts", () => {
  const prompt = buildPrompt("https://example.com/video/1", "Make it faster");
  assert.match(prompt, /^Swap the subject in this video: https:\/\/example\.com\/video\/1/);
  assert.match(prompt, /Viewer comment: "Make it faster"/);
  assert.equal(prompt, replacePlaceholders(DEFAULT_REMIX_TEMPLATE, "https://example.com/video/1", "Make it faster"));

  const remake = buildPrompt("video", "request", DEFAULT_REMAKE_TEMPLATE);
  assert.match(remake, /^Remake this video's structure: video/);
  assert.match(remake, /Keep the hook, pacing and beats/);
});

test("describes photo-only comments in both default prompts", () => {
  const remix = buildPrompt("video", "   \n\t");
  assert.match(remix, /Viewer comment: \(photo only\)/);
  assert.doesNotMatch(remix, /Viewer comment: ""/);

  const remake = buildPrompt("video", "", DEFAULT_REMAKE_TEMPLATE);
  assert.match(remake, /Viewer comment: \(photo only\)/);
  assert.doesNotMatch(remake, /Viewer comment: ""/);
});

test("normalizes whitespace and truncates long comments with an ellipsis", () => {
  const prompt = buildPrompt("https://example.com/video/1", `  ${"word ".repeat(400)}  `);
  assert.equal(prompt.length, 1000);
  assert.match(prompt, /…"\nReplace the main subject/);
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
  assert.match(prompt, /Viewer comment: "保留开头节奏，换成周末做饭的故事。"/);
});

test("adds Kopi swap parameters and optional image only to Remix", () => {
  const remix = new URL(buildRemixDestination({}, "video", "cat", "https://example.com/cat.jpg"));
  assert.equal(remix.searchParams.get("template"), "character-swap");
  assert.equal(remix.searchParams.get("source"), "extension");
  assert.equal(remix.searchParams.get("image"), "https://example.com/cat.jpg");

  const noImage = new URL(buildRemixDestination({}, "video", "cat"));
  assert.equal(noImage.searchParams.has("image"), false);

  const remake = new URL(buildRemakeDestination({}, "video", "cat"));
  assert.equal(remake.searchParams.get("source"), "extension");
  assert.equal(remake.searchParams.has("template"), false);
  assert.equal(remake.searchParams.has("image"), false);
});

test("does not pollute a custom target unless Kopi parameters are enabled", () => {
  const plain = new URL(buildRemixDestination(
    { targetUrl: "https://example.com/create?lang=en" },
    "video",
    "cat",
    "https://example.com/cat.jpg"
  ));
  assert.equal(plain.searchParams.get("lang"), "en");
  assert.equal(plain.searchParams.has("template"), false);
  assert.equal(plain.searchParams.has("source"), false);
  assert.equal(plain.searchParams.has("image"), false);

  const compatible = new URL(buildRemixDestination(
    { targetUrl: "https://example.com/create", supportsKopiParams: true },
    "video",
    "cat"
  ));
  assert.equal(compatible.searchParams.get("template"), "character-swap");
  assert.equal(compatible.searchParams.get("source"), "extension");
});

test("migrates the old single prompt template to Remix", () => {
  const migrated = resolveSettings({ promptTemplate: "Legacy {comment} at {videoUrl}" });
  assert.equal(migrated.remixPromptTemplate, "Legacy {comment} at {videoUrl}");
  assert.equal(migrated.remakePromptTemplate, DEFAULT_REMAKE_TEMPLATE);
  assert.equal(migrated.enableRemake, true);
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
