(function (root, factory) {
  const promptApi = typeof module === "object" && module.exports
    ? require("./prompt.js")
    : root.RemixPrompt;
  const api = factory(promptApi);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.RemixCore = api;
})(typeof globalThis === "object" ? globalThis : this, function (promptApi) {
  "use strict";

  const {
    DEFAULT_TARGET_URL,
    DEFAULT_REMIX_TEMPLATE,
    DEFAULT_REMAKE_TEMPLATE,
    buildPrompt,
    buildTargetUrl
  } = promptApi;

  function isDefaultKopiTarget(targetUrl) {
    try {
      const target = new URL(targetUrl || DEFAULT_TARGET_URL);
      const defaultTarget = new URL(DEFAULT_TARGET_URL);
      return target.origin === defaultTarget.origin &&
        target.pathname.replace(/\/+$/, "") === defaultTarget.pathname.replace(/\/+$/, "");
    } catch {
      return false;
    }
  }

  function buildDestination(settings = {}, videoUrl, comment, mode = "remix", imageUrl = null) {
    const isRemake = mode === "remake";
    const template = isRemake
      ? settings.remakePromptTemplate || DEFAULT_REMAKE_TEMPLATE
      : settings.remixPromptTemplate || settings.promptTemplate || DEFAULT_REMIX_TEMPLATE;
    const prompt = buildPrompt(videoUrl, comment, template);
    let targetUrl = settings.targetUrl || DEFAULT_TARGET_URL;
    let url;
    try {
      url = new URL(buildTargetUrl(targetUrl, prompt));
    } catch {
      targetUrl = DEFAULT_TARGET_URL;
      url = new URL(buildTargetUrl(targetUrl, prompt));
    }

    if (isDefaultKopiTarget(targetUrl) || settings.supportsKopiParams === true) {
      url.searchParams.set("source", "extension");
      if (!isRemake) {
        url.searchParams.set("template", "character-swap");
        if (imageUrl) url.searchParams.set("image", imageUrl);
      }
    }
    return url.toString();
  }

  function buildRemixDestination(settings, videoUrl, comment, imageUrl = null) {
    return buildDestination(settings, videoUrl, comment, "remix", imageUrl);
  }

  function buildRemakeDestination(settings, videoUrl, comment) {
    return buildDestination(settings, videoUrl, comment, "remake");
  }

  function getContextMenuInput(info, tab) {
    const comment = String(info?.selectionText || "").trim();
    const videoUrl = tab?.url || info?.pageUrl || "";
    return comment && /^https?:\/\//.test(videoUrl) ? { comment, videoUrl } : null;
  }

  return {
    isDefaultKopiTarget,
    buildDestination,
    buildRemixDestination,
    buildRemakeDestination,
    getContextMenuInput
  };
});
