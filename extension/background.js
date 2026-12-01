chrome.action.onClicked.addListener(async (tab) => {
  if (!tab?.id || !String(tab.url || '').startsWith('https://www.youtube.com')) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_YT_THUMB_PREVIEW' });
  } catch {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
    await chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_YT_THUMB_PREVIEW' });
  }
});
