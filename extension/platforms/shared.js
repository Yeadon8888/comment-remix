(function () {
  "use strict";

  function text(element) {
    return element?.textContent?.replace(/\s+/g, " ").trim() || "";
  }

  function commentsFromItems(root, itemSelectors, textSelectors) {
    const found = [];
    const seen = new Set();
    root.querySelectorAll(itemSelectors.join(",")).forEach((node) => {
      if (seen.has(node)) return;
      const textNode = textSelectors.map((selector) => node.querySelector(selector)).find(Boolean);
      const value = text(textNode);
      if (value) {
        seen.add(node);
        found.push({ node, text: value });
      }
    });
    return found;
  }

  function appendNearActions(commentNode, button, selectors) {
    const target = selectors.map((selector) => commentNode.querySelector(selector)).find(Boolean);
    (target || commentNode).append(button);
  }

  function commentImage(commentNode, preferredSelectors = []) {
    const selectors = [...preferredSelectors, "img"];
    const candidates = [];
    const seen = new Set();
    selectors.forEach((selector) => {
      commentNode.querySelectorAll(selector).forEach((image) => {
        if (!seen.has(image)) {
          seen.add(image);
          candidates.push(image);
        }
      });
    });

    const image = candidates.find((candidate) => {
      const alt = String(candidate.alt || "").trim();
      if (/(?:的头像|'s profile picture)$/i.test(alt)) return false;
      const identity = [
        alt,
        candidate.className,
        candidate.getAttribute("data-e2e"),
        candidate.parentElement?.className,
        candidate.parentElement?.getAttribute?.("data-e2e")
      ].join(" ").toLowerCase();
      if (/(avatar|emoji|emoticon|sticker|profile|user-head|头像|表情)/.test(identity)) return false;
      if (candidate.closest('[data-e2e*="avatar"], [class*="Avatar"], [class*="avatar"], [class*="Emoji"], [class*="emoji"], [class*="Sticker"], [class*="sticker"]')) return false;

      const rect = candidate.getBoundingClientRect();
      const width = candidate.naturalWidth || Number(candidate.getAttribute("width")) || rect.width;
      const height = candidate.naturalHeight || Number(candidate.getAttribute("height")) || rect.height;
      return width >= 120 && height >= 120 && Boolean(candidate.currentSrc || candidate.src);
    });
    return image?.currentSrc || image?.src || null;
  }

  function cleanUrl(rawUrl, fallback = location.href) {
    try {
      const url = new URL(rawUrl, fallback);
      url.search = "";
      url.hash = "";
      return url.toString();
    } catch {
      return fallback;
    }
  }

  function register(adapter) {
    globalThis.RemixPlatforms = globalThis.RemixPlatforms || [];
    globalThis.RemixPlatforms.push(adapter);
  }

  globalThis.RemixPlatformHelpers = { text, commentsFromItems, appendNearActions, commentImage, cleanUrl, register };
})();
