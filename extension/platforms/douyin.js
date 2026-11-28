(function () {
  "use strict";

  const { text, commentsFromItems, appendNearActions, commentImage, register } = RemixPlatformHelpers;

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

    // 2026-11 实测：抖音评论项有 data-e2e="comment-item"，但正文没有稳定属性，
    // 正文是昵称区 .comment-item-info-wrap 的下一个兄弟节点。
    const byInfoWrap = [...root.querySelectorAll('[data-e2e="comment-item"]')]
      .map((node) => ({ node, text: text(node.querySelector(".comment-item-info-wrap")?.nextElementSibling) }))
      .filter(({ text: value }) => value);
    if (byInfoWrap.length) return byInfoWrap;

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

  // 找到「回复」所在的操作行（点赞 / 分享 / 回复），按钮挂在这一行末尾。
  function replyRow(commentNode) {
    const reply = [...commentNode.querySelectorAll("span, div")]
      .find((node) => node.children.length === 0 && node.textContent.trim() === "回复");
    return reply?.closest('[data-e2e="comment-action"]') ||
      reply?.parentElement?.parentElement?.parentElement ||
      null;
  }

  function mountButton(commentNode, button) {
    const row = replyRow(commentNode);
    if (row) {
      row.append(button);
      return;
    }
    appendNearActions(commentNode, button, [
      '[data-e2e="comment-action"]',
      '[class*="CommentAction"]',
      '[class*="comment-action"]',
      '.demo-comment-actions'
    ]);
  }

  function getCommentImage(commentNode) {
    return commentImage(commentNode, [
      '[data-e2e="comment-image"] img',
      '[data-e2e="comment-picture"] img',
      '[class*="comment-image"] img',
      '[class*="CommentImage"] img',
      '[class*="comment-picture"] img'
    ]);
  }

  register({ id: "douyin", name: "Douyin", matches, findComments, getVideoUrl, getCommentImage, mountButton });
})();
