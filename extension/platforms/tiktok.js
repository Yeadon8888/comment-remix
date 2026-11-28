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
    // 按优先级逐个选择器查找：先用 data-e2e 评论正文，兜底的 TUXText 会先命中用户名，只能排在后面。
    COMMENT_TEXT_SELECTORS.forEach((selector) => {
      root.querySelectorAll(selector).forEach((textNode) => {
        // 跳过底部的评论输入框，它也带 comment 相关的 data-e2e。
        if (textNode.closest('[data-e2e="comment-input"], [contenteditable="true"], form')) return;
        const node = findCommentNode(textNode);
        const text = textNode.textContent.replace(/\s+/g, " ").trim();
        if (node && text && !comments.has(node)) comments.set(node, { node, text });
      });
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

  function getCommentImage(commentNode) {
    return RemixPlatformHelpers.commentImage(commentNode, [
      'img[data-e2e="comment-thumbnail"]',
      '[data-e2e="comment-image"] img',
      '[data-e2e="comment-photo"] img',
      '[class*="CommentImage"] img',
      '[class*="comment-image"] img',
      '[class*="CommentPhoto"] img'
    ]);
  }

  RemixPlatformHelpers.register({ id: "tiktok", name: "TikTok", matches, findComments, getVideoUrl, getCommentImage, mountButton });
})();
