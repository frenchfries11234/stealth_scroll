// popup.js

document.addEventListener('DOMContentLoaded', () => {
    const applyBtn = document.getElementById('applyBtn');
    const statusEl = document.getElementById('status');
    const skinSelect = document.getElementById('skinSelect');

    // Load saved skin preference
    chrome.storage.sync.get('stealthSkin', (result) => {
        const saved = result.stealthSkin || 'vsc';
        skinSelect.value = saved;
    });

    // Save when changed
    skinSelect.addEventListener('change', () => {
        const value = skinSelect.value;
        chrome.storage.sync.set({ stealthSkin: value });
    });

    applyBtn.addEventListener('click', () => {
        statusEl.textContent = 'Applying skin...';

        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const tab = tabs[0];
            if (!tab || !tab.id) {
                statusEl.textContent = 'No active tab found.';
                return;
            }

            const url = tab.url || '';
            if (!url.includes('reddit.com')) {
                statusEl.textContent = 'This tab is not a supported site (try reddit.com).';
                return;
            }

            const skin = skinSelect.value;
            // Save skin and then inject script
            chrome.storage.sync.set({ stealthSkin: skin }, () => {
                chrome.scripting.executeScript(
                    {
                        target: { tabId: tab.id },
                        files: ['stealth.js']
                    },
                    () => {
                        if (chrome.runtime.lastError) {
                            statusEl.textContent =
                                'Error injecting script: ' + chrome.runtime.lastError.message;
                        } else {
                            statusEl.textContent = `Skin applied (${skin}).`;
                        }
                    }
                );
            });
        });
    });
});
