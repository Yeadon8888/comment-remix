(function () {
  "use strict";

  const { DEFAULT_TARGET_URL, DEFAULT_TEMPLATE } = RemixPrompt;
  const form = document.querySelector("#settings-form");
  const targetUrl = document.querySelector("#target-url");
  const promptTemplate = document.querySelector("#prompt-template");
  const status = document.querySelector("#status");

  function showStatus(message) {
    status.textContent = message;
    window.setTimeout(() => { status.textContent = ""; }, 1800);
  }

  chrome.storage.sync.get(
    { targetUrl: DEFAULT_TARGET_URL, promptTemplate: DEFAULT_TEMPLATE },
    (saved) => {
      targetUrl.value = saved.targetUrl;
      promptTemplate.value = saved.promptTemplate;
    }
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const parsed = new URL(targetUrl.value);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      targetUrl.setCustomValidity("Use an http or https URL.");
      targetUrl.reportValidity();
      return;
    }
    targetUrl.setCustomValidity("");
    chrome.storage.sync.set({
      targetUrl: parsed.toString(),
      promptTemplate: promptTemplate.value
    }, () => showStatus("Saved"));
  });

  document.querySelector("#restore").addEventListener("click", () => {
    targetUrl.value = DEFAULT_TARGET_URL;
    promptTemplate.value = DEFAULT_TEMPLATE;
    chrome.storage.sync.set({
      targetUrl: DEFAULT_TARGET_URL,
      promptTemplate: DEFAULT_TEMPLATE
    }, () => showStatus("Defaults restored"));
  });
})();
