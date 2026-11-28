(function () {
  "use strict";

  const { text, cleanUrl, commentImage, register } = RemixPlatformHelpers;
  const REPLY_TEXT = /^(reply|回复)$/i;
  const NON_COMMENT_TEXT = /^(?:[\d.,，]+\s*(?:[万千]|[km])?\s*)?(?:likes?|次赞|赞)$|^(?:see translation|查看翻译)$|(?:来自 Facebook 的[\d,，.]+条评论|[\d,，.]+ comments from Facebook)/i;

  function matches(pageLocation) {
    return pageLocation.hostname === "www.instagram.com";
  }

  function replyButton(node) {
    return [...node.querySelectorAll('button, [role="button"]')]
      .find((candidate) => REPLY_TEXT.test(text(candidate)));
  }

  function isInsideExcludedElement(candidate, node) {
    const excluded = candidate.closest('a, button, [role="button"], h3');
    return excluded && excluded !== node && node.contains(excluded);
  }

  function commentNodeForTime(time) {
    let current = time.parentElement;
    while (current) {
      const hasBodyCandidate = [...current.querySelectorAll('span[dir="auto"]')]
        .some((candidate) => !isInsideExcludedElement(candidate, current));
      if (current.tagName === "DIV" && replyButton(current) && hasBodyCandidate) return current;
      current = current.parentElement;
    }
    return null;
  }

  function findComments(root) {
    const entries = [];
    const seen = new Set();

    root.querySelectorAll("time[datetime]").forEach((time) => {
      const node = commentNodeForTime(time);
      if (!node || seen.has(node)) return;
      seen.add(node);
      entries.push({ node, time });
    });

    return entries.flatMap(({ node, time }) => {
      const candidates = [...node.querySelectorAll('span[dir="auto"]')].filter((candidate) => {
        if (isInsideExcludedElement(candidate, node)) return false;
        if (entries.some(({ node: child }) => child !== node && node.contains(child) && child.contains(candidate))) return false;
        const value = text(candidate);
        return value && !NON_COMMENT_TEXT.test(value);
      });
      const body = candidates.find((candidate) => (
        time.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_FOLLOWING
      )) || candidates[0];
      return body ? [{ node, text: text(body) }] : [];
    });
  }

  function getVideoUrl(commentNode) {
    const permalink = [...commentNode.querySelectorAll('a[href^="/p/"], a[href*="instagram.com/p/"]')]
      .map((link) => link.getAttribute("href") || link.href)
      .find((href) => /\/p\/[^/]+\/c\/[^/]+/i.test(href));
    const permalinkMatch = permalink?.match(/\/p\/([^/?#]+)\/c\/[^/?#]+/i);
    if (permalinkMatch) return `https://www.instagram.com/reel/${permalinkMatch[1]}/`;

    const locationMatch = location.pathname.match(/^\/(?:reels?|p)\/([^/]+)/i);
    if (locationMatch) return `https://www.instagram.com/reel/${locationMatch[1]}/`;
    return cleanUrl(location.href);
  }

  function mountButton(commentNode, button) {
    const reply = replyButton(commentNode);
    (reply?.parentElement || commentNode).append(button);
  }

  function getCommentImage(commentNode) {
    return commentImage(commentNode, [
      '[role="button"] img[alt*="GIF" i]',
      'img[alt*="photo" i]',
      'img[alt*="image" i]'
    ]);
  }

  register({ id: "instagram", name: "Instagram", matches, findComments, getVideoUrl, getCommentImage, mountButton });
})();
