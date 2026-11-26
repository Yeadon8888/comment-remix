(function () {
  "use strict";

  const { DEFAULT_TARGET_URL, DEFAULT_TEMPLATE } = RemixPrompt;
  const { DEFAULT_ENABLED_PLATFORMS } = RemixSettings;
  const platform = RemixPlatforms.find((candidate) => candidate.matches(location));
  if (!platform) return;

  let settings = {
    targetUrl: DEFAULT_TARGET_URL,
    promptTemplate: DEFAULT_TEMPLATE,
    enabledPlatforms: DEFAULT_ENABLED_PLATFORMS
  };
  let scanQueued = false;
  let enabled = false;

  chrome.storage.sync.get(settings, (saved) => {
    settings = saved;
    enabled = saved.enabledPlatforms?.[platform.id] !== false;
    if (enabled) queueScan();
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "sync") return;
    if (changes.targetUrl) settings.targetUrl = changes.targetUrl.newValue || DEFAULT_TARGET_URL;
    if (changes.promptTemplate) settings.promptTemplate = changes.promptTemplate.newValue || DEFAULT_TEMPLATE;
    if (changes.enabledPlatforms) {
      settings.enabledPlatforms = changes.enabledPlatforms.newValue || DEFAULT_ENABLED_PLATFORMS;
      enabled = settings.enabledPlatforms[platform.id] !== false;
      if (enabled) queueScan();
      else clearButtons();
    }
  });

  function makeButton(commentNode, commentText) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "comment-remix-button";
    button.textContent = "Remix";
    button.title = "Remix this video based on this comment";
    // Shadow DOM 内不会继承扩展样式表，保留最小内联样式作为兜底。
    button.style.cssText = "margin-inline-start:10px;padding:3px 9px;border:1px solid rgba(127,127,127,.38);border-radius:999px;background:rgba(127,127,127,.12);color:inherit;font:600 12px/1.5 system-ui,sans-serif;cursor:pointer";
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      const videoUrl = platform.getVideoUrl(commentNode);
      const destination = RemixCore.buildRemixDestination(settings, videoUrl, commentText);
      window.open(destination, "_blank", "noopener,noreferrer");
    });
    return button;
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
        platform.mountButton(node, makeButton(node, text));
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
        node.querySelectorAll(".comment-remix-button").forEach((button) => button.remove());
        delete node.dataset.commentRemixMounted;
      });
    } catch {
      // 页面正在卸载或 Shadow DOM 已被替换。
    }
  }

  new MutationObserver(queueScan).observe(document.documentElement, { childList: true, subtree: true });
  if (platform.pollInterval) window.setInterval(queueScan, platform.pollInterval);
})();
