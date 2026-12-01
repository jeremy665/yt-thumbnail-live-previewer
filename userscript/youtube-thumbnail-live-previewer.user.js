// ==UserScript==
// @name         YouTube Thumbnail Live Feed Previewer
// @namespace    https://youtubethumbnailtester.com/
// @version      1.0.0
// @description  Preview a local candidate thumbnail and video title live inside real YouTube Home, Search, and Sidebar feeds (Alt+T). 100% local, zero uploads.
// @author       YouTube Thumbnail Tester
// @homepageURL  https://youtubethumbnailtester.com/
// @supportURL   https://github.com/jeremy665/yt-thumbnail-live-previewer/issues
// @match        https://www.youtube.com/*
// @grant        GM_registerMenuCommand
// @license      MIT
// ==/UserScript==

(() => {
  if (window.__ytThumbLivePreviewerLoaded) return;
  window.__ytThumbLivePreviewerLoaded = true;

  const PANEL_ID = 'yt-thumb-live-preview-panel';
  let currentDataUrl = null;
  let currentTitle = '';
  let currentChannel = '';
  let originalNodes = [];

  function findCardTargets() {
    const selectors = [
      'ytd-rich-item-renderer',
      'ytd-video-renderer',
      'ytd-compact-video-renderer',
      'ytd-grid-video-renderer',
    ];
    return [...document.querySelectorAll(selectors.join(','))].slice(0, 6);
  }

  function applyPreview() {
    if (!currentDataUrl) return;
    restorePreview();
    const cards = findCardTargets();
    if (!cards.length) return;
    const card = cards[0];
    const img = card.querySelector('ytd-thumbnail img, yt-thumbnail-view-model img, img.yt-core-image');
    const titleEl = card.querySelector('#video-title, a#video-title-link, h3 a span');
    const chEl = card.querySelector('ytd-channel-name a, #channel-name a, .yt-content-metadata-view-model-wiz__metadata-text');
    if (img) {
      originalNodes.push({ el: img, attr: 'src', val: img.src, srcset: img.srcset });
      img.src = currentDataUrl;
      img.srcset = currentDataUrl;
      img.style.objectFit = 'cover';
    }
    if (titleEl && currentTitle.trim()) {
      originalNodes.push({ el: titleEl, text: titleEl.textContent });
      titleEl.textContent = currentTitle.trim();
    }
    if (chEl && currentChannel.trim()) {
      originalNodes.push({ el: chEl, text: chEl.textContent });
      chEl.textContent = currentChannel.trim();
    }
  }

  function restorePreview() {
    for (const item of originalNodes) {
      if (item.attr === 'src') {
        item.el.src = item.val;
        if (item.srcset) item.el.srcset = item.srcset;
      } else if (typeof item.text === 'string') {
        item.el.textContent = item.text;
      }
    }
    originalNodes = [];
  }

  function mountPanel() {
    if (document.getElementById(PANEL_ID)) return;
    const box = document.createElement('div');
    box.id = PANEL_ID;
    box.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:99999;background:#111;color:#fff;border:1px solid #333;border-radius:10px;padding:12px;width:270px;font:12px/1.4 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45)';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <strong>Thumbnail Live Preview</strong>
        <button id="ytp-close" style="background:none;border:none;color:#aaa;cursor:pointer;font-size:14px">&times;</button>
      </div>
      <input id="ytp-file" type="file" accept="image/*" style="width:100%;margin-bottom:6px;color:#ddd" />
      <input id="ytp-title" type="text" placeholder="Test video title..." style="width:100%;box-sizing:border-box;padding:5px 7px;margin-bottom:6px;border-radius:5px;border:1px solid #444;background:#1d1d1d;color:#fff" />
      <input id="ytp-ch" type="text" placeholder="Channel name (optional)" style="width:100%;box-sizing:border-box;padding:5px 7px;margin-bottom:8px;border-radius:5px;border:1px solid #444;background:#1d1d1d;color:#fff" />
      <div style="display:flex;gap:6px">
        <button id="ytp-apply" style="flex:1;padding:6px;border:none;border-radius:5px;background:#1e40ff;color:#fff;font-weight:600;cursor:pointer">Preview on Feed</button>
        <button id="ytp-reset" style="padding:6px 9px;border:1px solid #444;border-radius:5px;background:#222;color:#ddd;cursor:pointer">Reset</button>
      </div>
      <div style="margin-top:8px;font-size:11px;color:#999">100% local in browser. Full Home + Mobile + Dark mode checker: <a href="https://youtubethumbnailtester.com/" target="_blank" rel="noopener noreferrer" style="color:#7aa2ff">youtubethumbnailtester.com</a></div>
    `;
    document.body.appendChild(box);
    box.querySelector('#ytp-close').onclick = () => { restorePreview(); box.remove(); };
    box.querySelector('#ytp-file').onchange = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => { currentDataUrl = String(reader.result); applyPreview(); };
      reader.readAsDataURL(f);
    };
    box.querySelector('#ytp-title').oninput = (e) => { currentTitle = e.target.value; };
    box.querySelector('#ytp-ch').oninput = (e) => { currentChannel = e.target.value; };
    box.querySelector('#ytp-apply').onclick = () => applyPreview();
    box.querySelector('#ytp-reset').onclick = () => restorePreview();
  }

  // Trigger via Alt+T or extension toolbar button message
  window.addEventListener('keydown', (e) => {
    if (e.altKey && e.key.toLowerCase() === 't') mountPanel();
  });
  if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg?.type === 'TOGGLE_YT_THUMB_PREVIEW') {
        const ex = document.getElementById(PANEL_ID);
        if (ex) { restorePreview(); ex.remove(); } else mountPanel();
      }
    });
  }
  window.__ytThumbLivePreviewerMount = mountPanel;
})();

if (typeof GM_registerMenuCommand === 'function') {
  GM_registerMenuCommand('Open Thumbnail Previewer (Alt+T)', () => window.__ytThumbLivePreviewerMount?.());
}
