(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.RemixPrompt = api;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

  const DEFAULT_TARGET_URL = "https://kopi.video/studio";
  const DEFAULT_REMIX_TEMPLATE = `Swap the subject in this video: {videoUrl}
Viewer comment: "{comment}"
Replace the main subject the way the comment asks (use the attached image if there is one). Keep the motion, camera, background and timing exactly the same.`;
  const DEFAULT_REMAKE_TEMPLATE = `Remake this video's structure: {videoUrl}
Viewer comment: "{comment}"
Keep the hook, pacing and beats; make new content for what the comment asks.`;
  // Kept as an alias for integrations that imported the original constant.
  const DEFAULT_TEMPLATE = DEFAULT_REMIX_TEMPLATE;
  const MAX_PROMPT_LENGTH = 1000;

  function replacePlaceholders(template, videoUrl, comment) {
    return String(template)
      .replaceAll("{videoUrl}", String(videoUrl))
      .replaceAll("{comment}", String(comment));
  }

  function buildPrompt(videoUrl, comment, template = DEFAULT_TEMPLATE, maxLength = MAX_PROMPT_LENGTH) {
    const normalizedComment = String(comment).replace(/\s+/g, " ").trim();
    const cleanComment = normalizedComment || "(photo only)";
    const cleanTemplate = normalizedComment
      ? String(template)
      : String(template).replaceAll('"{comment}"', "{comment}");
    const fullPrompt = replacePlaceholders(cleanTemplate, videoUrl, cleanComment);
    if (fullPrompt.length <= maxLength) return fullPrompt;

    const withoutComment = replacePlaceholders(cleanTemplate, videoUrl, "");
    const commentSlots = cleanTemplate.split("{comment}").length - 1;
    if (commentSlots < 1 || withoutComment.length >= maxLength) {
      return fullPrompt.slice(0, maxLength);
    }

    const available = Math.floor((maxLength - withoutComment.length) / commentSlots);
    const shortened = available <= 1 ? "…" : `${cleanComment.slice(0, available - 1)}…`;
    return replacePlaceholders(cleanTemplate, videoUrl, shortened).slice(0, maxLength);
  }

  function buildTargetUrl(targetUrl, prompt) {
    const url = new URL(targetUrl);
    url.searchParams.set("prompt", prompt);
    return url.toString();
  }

  return {
    DEFAULT_TARGET_URL,
    DEFAULT_REMIX_TEMPLATE,
    DEFAULT_REMAKE_TEMPLATE,
    DEFAULT_TEMPLATE,
    MAX_PROMPT_LENGTH,
    replacePlaceholders,
    buildPrompt,
    buildTargetUrl
  };
});
