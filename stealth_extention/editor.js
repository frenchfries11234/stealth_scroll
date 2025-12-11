// editor.js

// Configure Monaco path relative to editor.html
require.config({ paths: { vs: 'vs' } });

require(['vs/editor/editor.main'], function (monaco) {
    const text = [
        '// Stealth Feed v0.5 (Monaco)',
        '// TODO: replace this dummy content with Reddit posts.',
        '',
        'function fetchSocialFeed() {',
        '    const sources = ["reddit"];',
        '    // TODO: parse DOM via content script and send data here.',
        '}',
        ''
    ].join('\n');

    monaco.editor.create(document.getElementById('container'), {
        value: text,
        language: 'python',
        theme: 'vs-dark',
        automaticLayout: true,
        minimap: { enabled: false },
        readOnly: true
    });
});
