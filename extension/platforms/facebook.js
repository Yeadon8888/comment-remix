(function () {
  "use strict";

  const { text, cleanUrl, register } = RemixPlatformHelpers;

  function matches(pageLocation) {
    return pageLocation.hostname === "www.facebook.com";
  }

  function findComments(root) {
    const found = [];
    root.querySelectorAll('[role="article"]').forEach((node) => {
      const buttons = [...node.querySelectorAll('button, [role="button"]')]
        .filter((button) => button.closest('[role="article"]') === node);
      if (!buttons.some((button) => /^(reply|回复|rispondi)$/i.test(text(button)))) return;
      const candidates = [...node.querySelectorAll('[dir="auto"]')]
        .filter((candidate) => candidate.closest('[role="article"]') === node && !candidate.closest("button, a"))
        .map((candidate) => text(candidate))
        .filter((value) => value.length > 1 && value.length < 2000)
        .sort((a, b) => b.length - a.length);
      if (candidates[0]) found.push({ node, text: candidates[0] });
    });
    return found;
  }

  function getVideoUrl(commentNode) {
    const link = commentNode.querySelector('a[href*="/reel/"], a[href*="/videos/"], a[href*="watch?v="]') ||
      document.querySelector('a[href*="/reel/"], a[href*="/videos/"], a[href*="watch?v="]');
    try {
      const url = new URL(link?.href || location.href);
      const videoId = url.searchParams.get("v");
      if (videoId && url.pathname.startsWith("/watch")) {
        return `https://www.facebook.com/watch/?v=${encodeURIComponent(videoId)}`;
      }
      return cleanUrl(url.toString());
    } catch {
      return location.href;
    }
  }

  function mountButton(commentNode, button) {
    const reply = [...commentNode.querySelectorAll('button, [role="button"]')]
      .find((candidate) => /^(reply|回复|rispondi)$/i.test(text(candidate)));
    (reply?.parentElement || commentNode).append(button);
  }

  register({ id: "facebook", name: "Facebook", matches, findComments, getVideoUrl, mountButton });
})();
