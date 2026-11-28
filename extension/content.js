(function () {
  "use strict";

  const { resolveSettings } = RemixSettings;
  const platform = RemixPlatforms.find((candidate) => candidate.matches(location));
  if (!platform) return;

  let settings = resolveSettings();
  let scanQueued = false;
  let enabled = false;

  chrome.storage.sync.get(null, (saved) => {
    settings = resolveSettings(saved);
    enabled = saved.enabledPlatforms?.[platform.id] !== false;
    if (!saved.remixPromptTemplate && saved.promptTemplate) {
      chrome.storage.sync.set({ remixPromptTemplate: saved.promptTemplate });
    }
    if (enabled) queueScan();
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "sync") return;
    const updated = Object.fromEntries(Object.entries(changes).map(([key, value]) => [key, value.newValue]));
    settings = resolveSettings({ ...settings, ...updated });
    if (changes.enabledPlatforms) {
      enabled = settings.enabledPlatforms[platform.id] !== false;
      if (enabled) queueScan();
      else clearButtons();
    }
    if (changes.enableRemake) {
      clearButtons();
      if (enabled) queueScan();
    }
  });

  function makeButton(commentNode, commentText, mode, imageUrl) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `comment-remix-button comment-remix-button--${mode}`;
    button.dataset.remixMode = mode;
    button.textContent = mode === "remix" && imageUrl ? "Remix ◉" : mode === "remix" ? "Remix" : "Remake";
    button.title = mode === "remix"
      ? `Swap the video's subject based on this comment${imageUrl ? " using its attached image" : ""}`
      : "Remake this video using the comment and original structure";
    // Shadow DOM 内不会继承扩展样式表，保留最小内联样式作为兜底。
    button.style.cssText = mode === "remix"
      ? "margin:0;padding:3px 9px;border:1px solid rgba(127,127,127,.38);border-radius:999px;background:rgba(127,127,127,.12);color:inherit;font:600 12px/1.5 system-ui,sans-serif;cursor:pointer"
      : "margin:0;padding:2px 7px;border:1px solid transparent;border-radius:999px;background:transparent;color:inherit;font:550 11px/1.5 system-ui,sans-serif;cursor:pointer;opacity:.78";
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      const videoUrl = platform.getVideoUrl(commentNode);
      const currentImageUrl = mode === "remix"
        ? platform.getCommentImage?.(commentNode) || imageUrl
        : null;
      const destination = mode === "remix"
        ? RemixCore.buildRemixDestination(settings, videoUrl, commentText, currentImageUrl)
        : RemixCore.buildRemakeDestination(settings, videoUrl, commentText);
      window.open(destination, "_blank", "noopener,noreferrer");
    });
    return button;
  }

  function makeActions(commentNode, commentText) {
    const imageUrl = platform.getCommentImage?.(commentNode) || null;
    const actions = document.createElement("span");
    actions.className = "comment-remix-actions";
    actions.style.cssText = "display:inline-flex;align-items:center;gap:5px;margin-inline-start:10px;white-space:nowrap";
    actions.append(makeButton(commentNode, commentText, "remix", imageUrl));
    if (settings.enableRemake) actions.append(makeButton(commentNode, commentText, "remake", null));
    return actions;
  }

  function scan() {
    scanQueued = false;
    if (!enabled) return;
    try {
      platform.findComments(document).forEach(({ node, text }) => {
        const hasButton = platform.hasButton
          ? platform.hasButton(node)
          : node.querySelector(".comment-remix-button");
        if (node.dataset.commentRemixMounted === "true" && hasButton) return;
        platform.mountButton(node, makeActions(node, text));
        node.dataset.commentRemixMounted = "true";
      });
    } catch {
      // 实验性平台改版时静默跳过，不影响原页面。
    }
  }

  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    requestAnimationFrame(scan);
  }

  function clearButtons() {
    try {
      if (platform.clearButtons) {
        platform.clearButtons(document);
        return;
      }
      platform.findComments(document).forEach(({ node }) => {
        node.querySelectorAll(".comment-remix-actions").forEach((actions) => actions.remove());
        delete node.dataset.commentRemixMounted;
      });
    } catch {
      // 页面正在卸载或 Shadow DOM 已被替换。
    }
  }

  new MutationObserver(queueScan).observe(document.documentElement, { childList: true, subtree: true });
  if (platform.pollInterval) window.setInterval(queueScan, platform.pollInterval);
})();
