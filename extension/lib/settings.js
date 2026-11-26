(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.RemixSettings = api;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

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

  return { PLATFORMS, DEFAULT_ENABLED_PLATFORMS };
});
