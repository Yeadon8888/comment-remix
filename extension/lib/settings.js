(function (root, factory) {
  const promptApi = typeof module === "object" && module.exports
    ? require("./prompt.js")
    : root.RemixPrompt;
  const api = factory(promptApi);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.RemixSettings = api;
})(typeof globalThis === "object" ? globalThis : this, function (promptApi) {
  "use strict";

  const {
    DEFAULT_TARGET_URL,
    DEFAULT_REMIX_TEMPLATE,
    DEFAULT_REMAKE_TEMPLATE
  } = promptApi;

  const PLATFORMS = [
    { id: "tiktok", name: "TikTok", status: "Stable" },
    { id: "douyin", name: "Douyin", status: "Stable" },
    { id: "youtube", name: "YouTube", status: "Experimental" },
    { id: "instagram", name: "Instagram", status: "Experimental" },
    { id: "facebook", name: "Facebook", status: "Experimental" },
    { id: "xiaohongshu", name: "Xiaohongshu", status: "Experimental" },
    { id: "bilibili", name: "Bilibili", status: "Experimental" }
  ];

  const DEFAULT_ENABLED_PLATFORMS = Object.fromEntries(PLATFORMS.map(({ id }) => [id, true]));

  const DEFAULT_SETTINGS = {
    targetUrl: DEFAULT_TARGET_URL,
    remixPromptTemplate: DEFAULT_REMIX_TEMPLATE,
    remakePromptTemplate: DEFAULT_REMAKE_TEMPLATE,
    enableRemake: true,
    supportsKopiParams: false,
    enabledPlatforms: DEFAULT_ENABLED_PLATFORMS
  };

  function resolveSettings(saved = {}) {
    return {
      targetUrl: saved.targetUrl || DEFAULT_TARGET_URL,
      // promptTemplate was the only template key before v0.3. Preserve custom values.
      remixPromptTemplate: saved.remixPromptTemplate || saved.promptTemplate || DEFAULT_REMIX_TEMPLATE,
      remakePromptTemplate: saved.remakePromptTemplate || DEFAULT_REMAKE_TEMPLATE,
      enableRemake: saved.enableRemake !== false,
      supportsKopiParams: saved.supportsKopiParams === true,
      enabledPlatforms: { ...DEFAULT_ENABLED_PLATFORMS, ...saved.enabledPlatforms }
    };
  }

  return { PLATFORMS, DEFAULT_ENABLED_PLATFORMS, DEFAULT_SETTINGS, resolveSettings };
});
