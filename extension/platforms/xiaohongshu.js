(function () {
  "use strict";

  const { commentsFromItems, appendNearActions, cleanUrl, register } = RemixPlatformHelpers;

  function matches(pageLocation) {
    return pageLocation.hostname === "www.xiaohongshu.com";
  }

  function findComments(root) {
    return commentsFromItems(
      root,
      ['[class*="comment-item"]', '[class*="CommentItem"]', '[class*="commentItem"]', '[class*="note-comment"]'],
      ['[class*="comment-content"]', '[class*="commentContent"]', '[class*="CommentContent"]', '[class*="comment-body"]']
    ).filter(({ text }) => text.length < 2000);
  }

  function getVideoUrl(commentNode) {
    const link = commentNode.closest('[class*="note-detail"]')?.querySelector('a[href*="/explore/"], a[href*="/discovery/item/"]');
    return cleanUrl(link?.href || location.href);
  }

  function mountButton(commentNode, button) {
    appendNearActions(commentNode, button, [
      '[class*="comment-action"]',
      '[class*="interactions"]',
      '[class*="actions"]',
      '[class*="button-group"]'
    ]);
  }

  register({ id: "xiaohongshu", name: "Xiaohongshu", matches, findComments, getVideoUrl, mountButton });
})();
