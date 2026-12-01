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

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'style') node.style.cssText = v;
      else if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v);
    }
    for (const child of children) {
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return node;
  }

  function mountPanel() {
    if (document.getElementById(PANEL_ID)) return;

    const closeBtn = el('button', {
      type: 'button',
      style: 'background:none;border:none;color:#aaa;cursor:pointer;font-size:15px;line-height:1',
      text: 'x',
    });
    const header = el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px' }, [
      el('strong', { text: 'Thumbnail Live Preview' }),
      closeBtn,
    ]);

    const fileInput = el('input', {
      type: 'file',
      accept: 'image/*',
      style: 'width:100%;margin-bottom:6px;color:#ddd',
    });
    const titleInput = el('input', {
      type: 'text',
      placeholder: 'Test video title...',
      style: 'width:100%;box-sizing:border-box;padding:5px 7px;margin-bottom:6px;border-radius:5px;border:1px solid #444;background:#1d1d1d;color:#fff',
    });
    const chInput = el('input', {
      type: 'text',
      placeholder: 'Channel name (optional)',
      style: 'width:100%;box-sizing:border-box;padding:5px 7px;margin-bottom:8px;border-radius:5px;border:1px solid #444;background:#1d1d1d;color:#fff',
    });

    const applyBtn = el('button', {
      type: 'button',
      style: 'flex:1;padding:6px;border:none;border-radius:5px;background:#1e40ff;color:#fff;font-weight:600;cursor:pointer',
      text: 'Preview on Feed',
    });
    const resetBtn = el('button', {
      type: 'button',
      style: 'padding:6px 9px;border:1px solid #444;border-radius:5px;background:#222;color:#ddd;cursor:pointer',
      text: 'Reset',
    });
    const btnRow = el('div', { style: 'display:flex;gap:6px' }, [applyBtn, resetBtn]);

    const footerLink = el('a', {
      href: 'https://youtubethumbnailtester.com/',
      target: '_blank',
      rel: 'noopener noreferrer',
      style: 'color:#7aa2ff',
      text: 'youtubethumbnailtester.com',
    });
    const footer = el('div', { style: 'margin-top:8px;font-size:11px;color:#999' }, [
      '100% local in browser. Full Home + Mobile + Dark mode checker: ',
      footerLink,
    ]);

    const box = el('div', {
      id: PANEL_ID,
      style: 'position:fixed;bottom:16px;right:16px;z-index:99999;background:#111;color:#fff;border:1px solid #333;border-radius:10px;padding:12px;width:270px;font:12px/1.4 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45)',
    }, [header, fileInput, titleInput, chInput, btnRow, footer]);

    document.body.appendChild(box);
    closeBtn.addEventListener('click', () => { restorePreview(); box.remove(); });
    fileInput.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => { currentDataUrl = String(reader.result); applyPreview(); };
      reader.readAsDataURL(f);
    });
    titleInput.addEventListener('input', (e) => { currentTitle = e.target.value; });
    chInput.addEventListener('input', (e) => { currentChannel = e.target.value; });
    applyBtn.addEventListener('click', () => applyPreview());
    resetBtn.addEventListener('click', () => restorePreview());
  }

  window.addEventListener('keydown', (e) => {
    if (e.altKey && e.key.toLowerCase() === 't') mountPanel();
  });
  const extApi = typeof browser !== 'undefined' ? browser : (typeof chrome !== 'undefined' ? chrome : null);
  if (extApi?.runtime?.onMessage) {
    extApi.runtime.onMessage.addListener((msg) => {
      if (msg?.type === 'TOGGLE_YT_THUMB_PREVIEW') {
        const ex = document.getElementById(PANEL_ID);
        if (ex) { restorePreview(); ex.remove(); } else mountPanel();
      }
    });
  }
  window.__ytThumbLivePreviewerMount = mountPanel;
})();
