(function () {
  "use strict";

  const { text, cleanUrl, register } = RemixPlatformHelpers;

  function matches(pageLocation) {
    return pageLocation.hostname === "www.instagram.com";
  }

  function findComments(root) {
    const found = [];
    const seen = new Set();
    root.querySelectorAll("time[datetime]").forEach((time) => {
      const node = time.closest("li");
      if (!node || seen.has(node)) return;
      const hasReply = [...node.querySelectorAll('button, [role="button"]')]
        .some((button) => /^(reply|回复|rispondi)$/i.test(text(button)));
      if (!hasReply) return;
      const candidates = [...node.querySelectorAll('span[dir="auto"], h3 + div span')]
        .filter((candidate) => candidate.closest("li") === node && !candidate.closest("button, a"))
        .map((candidate) => ({ element: candidate, value: text(candidate) }))
        .filter(({ value }) => value.length > 1)
        .sort((a, b) => b.value.length - a.value.length);
      if (!candidates[0]) return;
      seen.add(node);
      found.push({ node, text: candidates[0].value });
    });
    return found;
  }

  function getVideoUrl(commentNode) {
    const link = commentNode.querySelector('a[href*="/reel/"], a[href*="/p/"]') ||
      document.querySelector('article a[href*="/reel/"], article a[href*="/p/"]');
    return cleanUrl(link?.href || location.href);
  }

  function mountButton(commentNode, button) {
    const reply = [...commentNode.querySelectorAll('button, [role="button"]')]
      .find((candidate) => /^(reply|回复|rispondi)$/i.test(text(candidate)));
    (reply?.parentElement || commentNode).append(button);
  }

  register({ id: "instagram", name: "Instagram", matches, findComments, getVideoUrl, mountButton });
})();
