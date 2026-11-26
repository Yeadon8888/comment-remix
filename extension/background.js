importScripts("lib/prompt.js", "lib/remix.js");

const MENU_ID = "comment-remix-selection";

function createContextMenu() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: "Remix with this comment",
      contexts: ["selection"]
    });
  });
}

chrome.runtime.onInstalled.addListener(createContextMenu);
chrome.runtime.onStartup.addListener(createContextMenu);

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID) return;
  const input = RemixCore.getContextMenuInput(info, tab);
  if (!input) return;

  chrome.storage.sync.get({
    targetUrl: RemixPrompt.DEFAULT_TARGET_URL,
    promptTemplate: RemixPrompt.DEFAULT_TEMPLATE
  }, (settings) => {
    const url = RemixCore.buildRemixDestination(settings, input.videoUrl, input.comment);
    chrome.tabs.create({ url });
  });
});
