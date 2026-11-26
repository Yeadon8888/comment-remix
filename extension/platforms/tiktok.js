(function () {
  "use strict";

  const COMMENT_TEXT_SELECTORS = [
    '[data-e2e="comment-level-1"]',
    '[data-e2e="comment-level-2"]',
    '[data-e2e="comment-text"]',
    '[class*="DivCommentContentWrapper"] [class*="TUXText"]'
  ];

  function matches(pageLocation) {
    return pageLocation.hostname === "www.tiktok.com" ||
      ((pageLocation.hostname === "localhost" || pageLocation.hostname === "127.0.0.1") &&
        !pageLocation.pathname.endsWith("/douyin.html"));
  }

  function findCommentNode(textNode) {
    return textNode.closest(
      '[data-e2e="comment-item"], [class*="DivCommentItemContainer"], [class*="DivCommentItemWrapper"], [class*="CommentItemWrapper"], .demo-comment'
    ) || textNode.parentElement;
  }

  function findComments(root) {
    const comments = new Map();
    root.querySelectorAll(COMMENT_TEXT_SELECTORS.join(",")).forEach((textNode) => {
      const node = findCommentNode(textNode);
      const text = textNode.textContent.replace(/\s+/g, " ").trim();
      if (node && text && !comments.has(node)) comments.set(node, { node, text });
    });
    return [...comments.values()];
  }

  function canonicalVideoUrl(rawUrl) {
    try {
      const url = new URL(rawUrl, location.href);
      url.search = "";
      url.hash = "";
      return url.toString();
    } catch {
      return location.href;
    }
  }

  function getVideoUrl(commentNode) {
    if (/\/@[^/]+\/video\/\d+/.test(location.pathname)) return canonicalVideoUrl(location.href);

    const container = commentNode.closest(
      'article[data-e2e="recommend-list-item-container"], [data-e2e="browse-video"], [data-e2e="video-detail-container"], .demo-shell'
    );
    const link = container?.querySelector('a[href*="/video/"], a[data-video-url]') ||
      document.querySelector('[data-e2e="browse-video"] a[href*="/video/"]');
    return link ? canonicalVideoUrl(link.href || link.dataset.videoUrl) : canonicalVideoUrl(location.href);
  }

  function mountButton(commentNode, button) {
    const actions = commentNode.querySelector(
      '[data-e2e="comment-action"], [data-e2e="comment-sub-action"], [class*="DivCommentSubContentWrapper"], [class*="DivActionContainer"], .demo-comment-actions'
    );
    (actions || commentNode).append(button);
  }

  RemixPlatformHelpers.register({ id: "tiktok", name: "TikTok", matches, findComments, getVideoUrl, mountButton });
})();
