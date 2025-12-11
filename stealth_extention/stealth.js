// stealth.js

(function () {
  const APPROVED_HOSTS = [
    /(^|\.)reddit\.com$/ // matches reddit.com, www.reddit.com, old.reddit.com
  ];

  function isApprovedHost(hostname) {
    return APPROVED_HOSTS.some((pattern) => pattern.test(hostname));
  }

  // Main entry – get skin from storage then apply
  if (!isApprovedHost(location.hostname)) {
    console.warn('[Stealth Feed] Host not approved:', location.hostname);
    return;
  }

  if (document.getElementById('stealth-editor-root')) {
    // Already applied
    return;
  }

  chrome.storage.sync.get('stealthSkin', (result) => {
    const skin = result.stealthSkin || 'vsc';
    applyStealthSkin(skin);
  });

  function applyStealthSkin(skin) {
    const root = buildEditorHtml(skin);
    renderLinesInto(root);

    // Prevent background scrolling
    const html = document.documentElement;
    const body = document.body;
    if (html) html.style.overflow = 'hidden';
    if (body) body.style.overflow = 'hidden';

    document.body.appendChild(root);
  }

  function buildEditorHtml(skin) {
    const titleText =
      skin === 'intellij'
        ? 'social_feed.py – IntelliJ IDEA'
        : skin === 'pycharm'
          ? 'social_feed.py – PyCharm'
          : 'social_feed.py - Visual Studio Code';

    const container = document.createElement('div');
    container.id = 'stealth-editor-root';
    container.setAttribute('data-skin', skin);

    container.innerHTML = `
      <style>
        #stealth-editor-root {
          position: fixed;
          inset: 0;
          z-index: 2147483647;
          background: #1e1e1e;
          color: #d4d4d4;
          font-family: Consolas, "Fira Code", Menlo, monospace;
          display: flex;
          flex-direction: column;
          margin: 0;
        }

        /* --- Title bar / menu bar (VS Code-ish) --- */
        .se-titlebar {
          height: 28px;
          display: flex;
          align-items: center;
          padding: 0 8px;
          background: #3c3c3c;
          font-size: 12px;
        }
        .se-titlebar-left {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-right: 12px;
        }
        .se-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          display: inline-block;
        }
        .se-dot.red { background: #ff5f56; }
        .se-dot.yellow { background: #ffbd2e; }
        .se-dot.green { background: #27c93f; }
        .se-titlebar-text {
          margin-left: 8px;
        }

        .se-menubar {
          height: 24px;
          display: flex;
          align-items: center;
          padding: 0 8px;
          background: #2d2d2d;
          font-size: 11px;
          gap: 12px;
        }
        .se-menubar span {
          cursor: default;
        }

        /* --- Main body --- */
        .se-body {
          flex: 1;
          display: flex;
          min-height: 0;
        }

        .se-sidebar {
          width: 220px;
          background: #252526;
          border-right: 1px solid #333;
          display: flex;
          flex-direction: column;
        }

        .se-sidebar-top {
          display: flex;
          align-items: center;
          padding: 4px 8px;
          border-bottom: 1px solid #333;
          font-size: 11px;
          text-transform: uppercase;
          color: #cccccc;
        }
        .se-sidebar-files {
          flex: 1;
          font-size: 12px;
          padding-top: 4px;
        }
        .se-sidebar-item {
          padding: 3px 12px;
          color: #ccc;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .se-sidebar-item.active {
          background: #37373d;
          color: #fff;
        }
        .se-file-icon {
          width: 10px;
          height: 10px;
          border-radius: 2px;
          background: #519aba;
        }
        .se-file-icon.py {
          background: #ffd43b;
        }

        .se-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: #1e1e1e;
          min-width: 0;
        }

        .se-tabbar {
          height: 28px;
          background: #252526;
          display: flex;
          align-items: flex-end;
          padding-left: 8px;
          gap: 4px;
        }
        .se-tab {
          padding: 4px 12px;
          background: #1e1e1e;
          border: 1px solid #333;
          border-bottom: none;
          border-radius: 4px 4px 0 0;
          font-size: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .se-tab-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #519aba;
        }

        .se-code-container {
          flex: 1;
          overflow: auto;
          padding: 8px 0;
        }
        .se-code-line {
          display: flex;
          font-size: 13px;
          line-height: 1.4;
        }
        .se-gutter {
          width: 50px;
          text-align: right;
          padding-right: 12px;
          color: #858585;
          user-select: none;
        }
        .se-code {
          white-space: pre;
        }
        .kw { color: #c586c0; }
        .str { color: #ce9178; }
        .com { color: #6a9955; }

        /* --- Status bar --- */
        .se-statusbar {
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 12px;
          font-size: 11px;
          background: #007acc;
          color: #ffffff;
        }
        .se-status-left span,
        .se-status-right span {
          margin-right: 12px;
        }

        /* Skin variations */
        #stealth-editor-root[data-skin="intellij"] .se-statusbar {
          background: #3c3f41;
        }
        #stealth-editor-root[data-skin="pycharm"] .se-statusbar {
          background: #21d789;
          color: #000;
        }
      </style>

      <div class="se-titlebar">
        <div class="se-titlebar-left">
          <span class="se-dot red"></span>
          <span class="se-dot yellow"></span>
          <span class="se-dot green"></span>
        </div>
        <div class="se-titlebar-text">${titleText}</div>
      </div>

      <div class="se-menubar">
        <span>File</span>
        <span>Edit</span>
        <span>Selection</span>
        <span>View</span>
        <span>Go</span>
        <span>Run</span>
        <span>Terminal</span>
        <span>Help</span>
      </div>

      <div class="se-body">
        <div class="se-sidebar">
          <div class="se-sidebar-top">Explorer</div>
          <div class="se-sidebar-files">
            <div class="se-sidebar-item active">
              <span class="se-file-icon"></span>
              <span>social_feed.py</span>
            </div>
            <div class="se-sidebar-item">
              <span class="se-file-icon py"></span>
              <span>reddit_client.py</span>
            </div>
            <div class="se-sidebar-item">
              <span class="se-file-icon"></span>
              <span>analysis.ipynb</span>
            </div>
          </div>
        </div>

        <div class="se-main">
          <div class="se-tabbar">
            <div class="se-tab">
              <span class="se-tab-dot"></span>
              <span>social_feed.py</span>
            </div>
          </div>
          <div class="se-code-container" id="se-code"></div>
        </div>
      </div>

      <div class="se-statusbar">
        <div class="se-status-left">
          <span>Ln 1, Col 1</span>
          <span>Spaces: 4</span>
          <span>UTF-8</span>
        </div>
        <div class="se-status-right">
          <span>Python</span>
          <span>Stealth Feed</span>
        </div>
      </div>
    `;
    return container;
  }

  function getDummyLines() {
    const lines = [];
    let n = 1;

    lines.push({ num: n++, text: '// Stealth Feed active on Reddit' });
    lines.push({ num: n++, text: '// TODO: Replace dummy lines with real scraped posts.' });
    lines.push({ num: n++, text: '' });
    lines.push({ num: n++, text: 'function fetchSocialFeed() {' });
    lines.push({ num: n++, text: '    const sources = ["reddit"];' });
    lines.push({ num: n++, text: '    // TODO: parse DOM and render posts as code lines' });
    lines.push({ num: n++, text: '}' });

    return lines;
  }

  function renderLinesInto(container) {
    const codeContainer = container.querySelector('#se-code');
    const lines = getDummyLines();

    codeContainer.innerHTML = lines
      .map(
        (l) => `
      <div class="se-code-line">
        <span class="se-gutter">${String(l.num).padStart(3, ' ')}</span>
        <span class="se-code">${l.text.startsWith('//')
            ? `<span class="com">${l.text}</span>`
            : l.text.replace(
              /\b(function|const|let|var|return)\b/g,
              '<span class="kw">$1</span>'
            )
          }</span>
      </div>
    `
      )
      .join('');
  }
})();
