(function () {
  "use strict";

  const { text, cleanUrl, register } = RemixPlatformHelpers;
  const REPLY_TEXT = /^(?:reply|回复|rispondi)$/i;
  const NON_COMMENT_TEXT = /^(?:作者留下了心情|author reacted|作者|author|查看原文.*|see original.*|回复|reply)$/i;

  function matches(pageLocation) {
    return pageLocation.hostname === "www.facebook.com";
  }

  function replyButton(node) {
    return [...node.querySelectorAll('button, [role="button"]')]
      .find((candidate) => candidate.closest('[role="article"]') === node && REPLY_TEXT.test(text(candidate)));
  }

  function commentText(node) {
    const parts = [];

    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) {
        parts.push(child.textContent || "");
        return;
      }
      if (child.tagName === "IMG") {
        parts.push(child.getAttribute("alt") || "");
        return;
      }
      parts.push(commentText(child));
    });

    return parts.join("").replace(/\s+/g, " ").trim();
  }

  function findComments(root) {
    const found = [];
    root.querySelectorAll('[role="article"]').forEach((node) => {
      if (!replyButton(node)) return;
      const body = [...node.querySelectorAll('div[dir="auto"]')].find((candidate) => {
        if (candidate.closest('[role="article"]') !== node) return false;
        if (candidate.closest('a, [role="button"]')) return false;
        const value = commentText(candidate);
        return value && value.length < 2000 && !NON_COMMENT_TEXT.test(value);
      });
      if (body) found.push({ node, text: commentText(body) });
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
    const reply = replyButton(commentNode);
    (reply?.parentElement || commentNode).append(button);
  }

  function isFacebookPhotoLink(link) {
    if (!link) return false;
    try {
      const url = new URL(link.getAttribute("href") || link.href, location.href);
      return /(^|\.)facebook\.com$/i.test(url.hostname) && /^\/(?:photo(?:\.php)?|photos)(?:\/|$)/i.test(url.pathname);
    } catch {
      return false;
    }
  }

  function getCommentImage(commentNode) {
    const image = [...commentNode.querySelectorAll("img")].find((candidate) => {
      if (candidate.closest('[role="article"]') !== commentNode) return false;

      const src = candidate.currentSrc || candidate.src || "";
      const identity = [
        src,
        candidate.alt,
        candidate.className,
        candidate.getAttribute("data-visualcompletion"),
        candidate.parentElement?.className
      ].join(" ").toLowerCase();
      if (!src || /^data:image\/svg\+xml/i.test(src) || /emoji\.php/i.test(src)) return false;
      if (/(?:avatar|emoji|emoticon|sticker|profile|badge|头像|表情|徽章)/i.test(identity)) return false;

      const rect = candidate.getBoundingClientRect();
      const width = rect.width || Number(candidate.getAttribute("width")) || candidate.naturalWidth;
      const height = rect.height || Number(candidate.getAttribute("height")) || candidate.naturalHeight;
      if ((width && width < 120) || (height && height < 120)) return false;

      const link = candidate.closest("a");
      if (link?.querySelector("h2") && !isFacebookPhotoLink(link)) return false;
      return true;
    });
    return image?.currentSrc || image?.src || null;
  }

  register({ id: "facebook", name: "Facebook", matches, findComments, getVideoUrl, getCommentImage, mountButton });
})();
