importScripts("lib/prompt.js", "lib/settings.js", "lib/remix.js");

const REMIX_MENU_ID = "comment-remix-selection";
const REMAKE_MENU_ID = "comment-remake-selection";

function createContextMenu() {
  chrome.storage.sync.get(null, (saved) => chrome.contextMenus.removeAll(() => {
    const settings = RemixSettings.resolveSettings(saved);
    chrome.contextMenus.create({
      id: REMIX_MENU_ID,
      title: "Remix with this comment",
      contexts: ["selection"]
    });
    if (settings.enableRemake) {
      chrome.contextMenus.create({
        id: REMAKE_MENU_ID,
        title: "Remake with this comment",
        contexts: ["selection"]
      });
    }
  }));
}

chrome.runtime.onInstalled.addListener(createContextMenu);
chrome.runtime.onStartup.addListener(createContextMenu);
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "sync" && changes.enableRemake) createContextMenu();
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (![REMIX_MENU_ID, REMAKE_MENU_ID].includes(info.menuItemId)) return;
  const input = RemixCore.getContextMenuInput(info, tab);
  if (!input) return;

  chrome.storage.sync.get(null, (saved) => {
    const settings = RemixSettings.resolveSettings(saved);
    const url = info.menuItemId === REMAKE_MENU_ID
      ? RemixCore.buildRemakeDestination(settings, input.videoUrl, input.comment)
      : RemixCore.buildRemixDestination(settings, input.videoUrl, input.comment);
    chrome.tabs.create({ url });
  });
});
