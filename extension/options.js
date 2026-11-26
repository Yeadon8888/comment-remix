(function () {
  "use strict";

  const { DEFAULT_TARGET_URL, DEFAULT_TEMPLATE } = RemixPrompt;
  const { PLATFORMS, DEFAULT_ENABLED_PLATFORMS } = RemixSettings;
  const form = document.querySelector("#settings-form");
  const targetUrl = document.querySelector("#target-url");
  const promptTemplate = document.querySelector("#prompt-template");
  const status = document.querySelector("#status");
  const platforms = document.querySelector("#platforms");

  PLATFORMS.forEach(({ id, name, status: platformStatus }) => {
    const label = document.createElement("label");
    label.className = "platform-option";
    label.innerHTML = `<input id="platform-${id}" type="checkbox" data-platform="${id}"> <span>${name}</span> <small>${platformStatus}</small>`;
    platforms.append(label);
  });

  function setPlatformValues(values) {
    PLATFORMS.forEach(({ id }) => {
      document.querySelector(`#platform-${id}`).checked = values[id] !== false;
    });
  }

  function getPlatformValues() {
    return Object.fromEntries(PLATFORMS.map(({ id }) => [
      id,
      document.querySelector(`#platform-${id}`).checked
    ]));
  }

  function showStatus(message) {
    status.textContent = message;
    window.setTimeout(() => { status.textContent = ""; }, 1800);
  }

  chrome.storage.sync.get(
    {
      targetUrl: DEFAULT_TARGET_URL,
      promptTemplate: DEFAULT_TEMPLATE,
      enabledPlatforms: DEFAULT_ENABLED_PLATFORMS
    },
    (saved) => {
      targetUrl.value = saved.targetUrl;
      promptTemplate.value = saved.promptTemplate;
      setPlatformValues({ ...DEFAULT_ENABLED_PLATFORMS, ...saved.enabledPlatforms });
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
      promptTemplate: promptTemplate.value,
      enabledPlatforms: getPlatformValues()
    }, () => showStatus("Saved"));
  });

  document.querySelector("#restore").addEventListener("click", () => {
    targetUrl.value = DEFAULT_TARGET_URL;
    promptTemplate.value = DEFAULT_TEMPLATE;
    setPlatformValues(DEFAULT_ENABLED_PLATFORMS);
    chrome.storage.sync.set({
      targetUrl: DEFAULT_TARGET_URL,
      promptTemplate: DEFAULT_TEMPLATE,
      enabledPlatforms: DEFAULT_ENABLED_PLATFORMS
    }, () => showStatus("Defaults restored"));
  });
})();
