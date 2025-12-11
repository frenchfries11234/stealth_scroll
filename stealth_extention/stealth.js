// stealth.js

(function () {
  const APPROVED_HOSTS = [/(\.|^)reddit\.com$/];

  function isApprovedHost(hostname) {
    return APPROVED_HOSTS.some((re) => re.test(hostname));
  }

  if (!isApprovedHost(location.hostname)) {
    console.warn('[Stealth Feed] Host not approved:', location.hostname);
    return;
  }

  if (document.getElementById('stealth-editor-root')) {
    return;
  }

  chrome.storage.sync.get(['stealthSkin', 'customTheme'], (result) => {
    const skin = result.stealthSkin || 'vsc';
    const theme = result.customTheme || null;
    applyStealthSkin(skin, theme);
  });

  function applyStealthSkin(skin, theme) {
    const root = document.createElement('div');
    root.id = 'stealth-editor-root';
    root.setAttribute('data-skin', skin);
    root.style.position = 'fixed';
    root.style.inset = '0';
    root.style.zIndex = '2147483647';
    root.style.background = '#000';
    root.style.display = 'flex';
    root.style.justifyContent = 'center';
    root.style.alignItems = 'center';
    root.style.overflow = 'hidden';

    const html = document.documentElement;
    const body = document.body;
    if (html) html.style.overflow = 'hidden';
    if (body) body.style.overflow = 'hidden';

    if (theme && theme.imageDataUrl && theme.rect) {
      buildScreenshotLayout(root, theme);
    } else {
      // fallback: your old fake IDE shell with Monaco iframe filling center
      buildSimpleShell(root, skin);
    }

    document.body.appendChild(root);
  }

  function buildScreenshotLayout(root, theme) {
    const { imageDataUrl, rect, width: imgW, height: imgH } = theme;

    // container to maintain aspect ratio, etc.
    const wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    wrapper.style.maxWidth = '100vw';
    wrapper.style.maxHeight = '100vh';
    wrapper.style.display = 'inline-block';

    const img = new Image();
    img.src = imageDataUrl;
    img.style.display = 'block';
    img.style.maxWidth = '100vw';
    img.style.maxHeight = '100vh';

    const iframe = document.createElement('iframe');
    iframe.className = 'stealth-editor-frame';
    iframe.src = chrome.runtime.getURL('editor.html');
    iframe.style.position = 'absolute';
    iframe.style.border = 'none';

    // when image loads, compute positioning
    img.onload = () => {
      // displayed size
      const displayedW = img.clientWidth;
      const displayedH = img.clientHeight;

      // how is it scaled vs original?
      const scaleX = displayedW / imgW;
      const scaleY = displayedH / imgH;

      // we assume uniform scaling (same factor both directions)
      const scale = Math.min(scaleX, scaleY);

      // If image is letterboxed, center offsets:
      const extraW = displayedW - imgW * scale;
      const extraH = displayedH - imgH * scale;
      const offsetX = extraW / 2;
      const offsetY = extraH / 2;

      const x = rect.x * scale + offsetX;
      const y = rect.y * scale + offsetY;
      const w = rect.width * scale;
      const h = rect.height * scale;

      iframe.style.left = `${x}px`;
      iframe.style.top = `${y}px`;
      iframe.style.width = `${w}px`;
      iframe.style.height = `${h}px`;
    };

    wrapper.appendChild(img);
    wrapper.appendChild(iframe);
    root.appendChild(wrapper);
  }

  function buildSimpleShell(root, skin) {
    // If no screenshot theme set, fallback to Monaco in a simple frame
    const frame = document.createElement('iframe');
    frame.src = chrome.runtime.getURL('editor.html');
    frame.style.border = 'none';
    frame.style.width = '90vw';
    frame.style.height = '90vh';
    root.appendChild(frame);
  }
})();
