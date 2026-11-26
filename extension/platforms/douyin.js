(function () {
  "use strict";

  const { text, commentsFromItems, appendNearActions, register } = RemixPlatformHelpers;

  function matches(pageLocation) {
    return pageLocation.hostname === "www.douyin.com" ||
      ((pageLocation.hostname === "localhost" || pageLocation.hostname === "127.0.0.1") &&
        pageLocation.pathname.endsWith("/douyin.html"));
  }

  function findComments(root) {
    const comments = commentsFromItems(
      root,
      ['[data-e2e="comment-item"]', '[class*="CommentItem"]', '[class*="comment-item"]'],
      ['[data-e2e="comment-text"]', '[class*="CommentText"]', '[class*="comment-content"]', '.comment-content']
    );
    if (comments.length) return comments;

    return [...root.querySelectorAll('[data-e2e="comment-level-1"]')]
      .map((textNode) => ({
        node: textNode.closest('[data-e2e="comment-item"], [class*="CommentItem"]') || textNode.parentElement,
        text: text(textNode)
      }))
      .filter(({ node, text: value }) => node && value);
  }

  function videoId(rawUrl) {
    try {
      const url = new URL(rawUrl, location.href);
      return url.pathname.match(/\/video\/(\d+)/)?.[1] ||
        url.searchParams.get("modal_id") ||
        url.searchParams.get("aweme_id");
    } catch {
      return null;
    }
  }

  function getVideoUrl(commentNode) {
    let id = videoId(location.href);
    if (!id) {
      const scope = commentNode.closest('[data-e2e="feed-active-video"], [class*="video-detail"], .demo-shell');
      const link = scope?.querySelector('a[href*="/video/"], a[data-video-url]') ||
        document.querySelector('[data-e2e="feed-active-video"] a[href*="/video/"]');
      id = videoId(link?.href || link?.dataset.videoUrl || "");
    }
    return id ? `https://www.douyin.com/video/${id}` : location.href;
  }

  function mountButton(commentNode, button) {
    appendNearActions(commentNode, button, [
      '[data-e2e="comment-action"]',
      '[class*="CommentAction"]',
      '[class*="comment-action"]',
      '.demo-comment-actions'
    ]);
  }

  register({ id: "douyin", name: "Douyin", matches, findComments, getVideoUrl, mountButton });
})();
