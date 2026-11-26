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

  globalThis.RemixPlatformHelpers = { text, commentsFromItems, appendNearActions, cleanUrl, register };
})();
