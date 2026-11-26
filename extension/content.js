(function () {
  "use strict";

  const { DEFAULT_TARGET_URL, DEFAULT_TEMPLATE, buildPrompt, buildTargetUrl } = RemixPrompt;
  const platform = RemixPlatforms.find((candidate) => candidate.matches(location));
  if (!platform) return;

  let settings = { targetUrl: DEFAULT_TARGET_URL, promptTemplate: DEFAULT_TEMPLATE };
  let scanQueued = false;

  chrome.storage.sync.get(settings, (saved) => {
    settings = saved;
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "sync") return;
    if (changes.targetUrl) settings.targetUrl = changes.targetUrl.newValue || DEFAULT_TARGET_URL;
    if (changes.promptTemplate) settings.promptTemplate = changes.promptTemplate.newValue || DEFAULT_TEMPLATE;
  });

  function makeButton(commentNode, commentText) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "comment-remix-button";
    button.textContent = "Remix";
    button.title = "Remix this video based on this comment";
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      const videoUrl = platform.getVideoUrl(commentNode);
      const prompt = buildPrompt(videoUrl, commentText, settings.promptTemplate);
      let destination;
      try {
        destination = buildTargetUrl(settings.targetUrl, prompt);
      } catch {
        destination = buildTargetUrl(DEFAULT_TARGET_URL, prompt);
      }
      window.open(destination, "_blank", "noopener,noreferrer");
    });
    return button;
  }

  function scan() {
    scanQueued = false;
    platform.findComments(document).forEach(({ node, text }) => {
      if (node.dataset.commentRemixMounted === "true") return;
      platform.mountButton(node, makeButton(node, text));
      node.dataset.commentRemixMounted = "true";
    });
  }

  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    requestAnimationFrame(scan);
  }

  new MutationObserver(queueScan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
