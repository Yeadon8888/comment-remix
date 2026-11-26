(function (root, factory) {
  const promptApi = typeof module === "object" && module.exports
    ? require("./prompt.js")
    : root.RemixPrompt;
  const api = factory(promptApi);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.RemixCore = api;
})(typeof globalThis === "object" ? globalThis : this, function (promptApi) {
  "use strict";

  const { DEFAULT_TARGET_URL, DEFAULT_TEMPLATE, buildPrompt, buildTargetUrl } = promptApi;

  function buildRemixDestination(settings, videoUrl, comment) {
    const prompt = buildPrompt(videoUrl, comment, settings.promptTemplate || DEFAULT_TEMPLATE);
    try {
      return buildTargetUrl(settings.targetUrl || DEFAULT_TARGET_URL, prompt);
    } catch {
      return buildTargetUrl(DEFAULT_TARGET_URL, prompt);
    }
  }

  function getContextMenuInput(info, tab) {
    const comment = String(info?.selectionText || "").trim();
    const videoUrl = tab?.url || info?.pageUrl || "";
    return comment && /^https?:\/\//.test(videoUrl) ? { comment, videoUrl } : null;
  }

  return { buildRemixDestination, getContextMenuInput };
});
