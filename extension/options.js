(function () {
  "use strict";

  const { DEFAULT_TARGET_URL } = RemixPrompt;
  const { PLATFORMS, DEFAULT_ENABLED_PLATFORMS, DEFAULT_SETTINGS, resolveSettings } = RemixSettings;
  const form = document.querySelector("#settings-form");
  const targetUrl = document.querySelector("#target-url");
  const remixPromptTemplate = document.querySelector("#remix-prompt-template");
  const remakePromptTemplate = document.querySelector("#remake-prompt-template");
  const enableRemake = document.querySelector("#enable-remake");
  const supportsKopiParams = document.querySelector("#supports-kopi-params");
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

  chrome.storage.sync.get(null, (saved) => {
    const settings = resolveSettings(saved);
    targetUrl.value = settings.targetUrl;
    remixPromptTemplate.value = settings.remixPromptTemplate;
    remakePromptTemplate.value = settings.remakePromptTemplate;
    enableRemake.checked = settings.enableRemake;
    supportsKopiParams.checked = settings.supportsKopiParams;
    setPlatformValues(settings.enabledPlatforms);
    if (!saved.remixPromptTemplate && saved.promptTemplate) {
      chrome.storage.sync.set({ remixPromptTemplate: saved.promptTemplate });
    }
  });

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
      remixPromptTemplate: remixPromptTemplate.value,
      remakePromptTemplate: remakePromptTemplate.value,
      enableRemake: enableRemake.checked,
      supportsKopiParams: supportsKopiParams.checked,
      enabledPlatforms: getPlatformValues()
    }, () => showStatus("Saved"));
  });

  document.querySelector("#restore").addEventListener("click", () => {
    targetUrl.value = DEFAULT_TARGET_URL;
    remixPromptTemplate.value = DEFAULT_SETTINGS.remixPromptTemplate;
    remakePromptTemplate.value = DEFAULT_SETTINGS.remakePromptTemplate;
    enableRemake.checked = DEFAULT_SETTINGS.enableRemake;
    supportsKopiParams.checked = DEFAULT_SETTINGS.supportsKopiParams;
    setPlatformValues(DEFAULT_ENABLED_PLATFORMS);
    chrome.storage.sync.set({
      ...DEFAULT_SETTINGS,
      enabledPlatforms: DEFAULT_ENABLED_PLATFORMS
    }, () => showStatus("Defaults restored"));
  });
})();
