const extApi = typeof browser !== 'undefined' ? browser : chrome;

extApi.action.onClicked.addListener(async (tab) => {
  if (!tab?.id || !String(tab.url || '').startsWith('https://www.youtube.com')) return;
  try {
    await extApi.tabs.sendMessage(tab.id, { type: 'TOGGLE_YT_THUMB_PREVIEW' });
  } catch {
    await extApi.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
    await extApi.tabs.sendMessage(tab.id, { type: 'TOGGLE_YT_THUMB_PREVIEW' });
  }
});
