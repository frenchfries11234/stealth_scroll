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

    const downloadBtn = document.getElementById('downloadTemplateBtn');
    downloadBtn.addEventListener('click', () => {
        // pick any resolution, 1920x1080 is common and looks good
        const w = 1920;
        const h = 1080;

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');

        // Fill with pure green
        ctx.fillStyle = 'rgb(0, 255, 0)';
        ctx.fillRect(0, 0, w, h);

        // Convert to PNG and download
        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'green_screen.md';
            a.click();
            URL.revokeObjectURL(url);
        }, 'image/png');
    });

    const screenshotInput = document.getElementById('screenshotInput');

    screenshotInput.addEventListener('change', () => {
        const file = screenshotInput.files && screenshotInput.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                try {
                    const result = extractGreenBox(img, reader.result);
                    chrome.storage.sync.set({ customTheme: result }, () => {
                        statusEl.textContent = 'Custom IDE screenshot saved.';
                    });
                } catch (e) {
                    console.error(e);
                    statusEl.textContent = 'Could not detect a green area in the image.';
                }
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });

    /**
     * Scan for a bright green area and return its bounding box.
     * @param {HTMLImageElement} img
     * @param {string} dataUrl
     * @returns {{ imageDataUrl: string, rect: { x:number, y:number, width:number, height:number }, width:number, height:number }}
     */
    function extractGreenBox(img, dataUrl) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);

        const { width, height } = canvas;
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;

        let minX = width, minY = height, maxX = -1, maxY = -1;

        // simple threshold: "very green, not much red/blue"
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = (y * width + x) * 4;
                const r = data[idx];
                const g = data[idx + 1];
                const b = data[idx + 2];
                // tune these thresholds based on your exact green
                if (g > 200 && r < 80 && b < 80) {
                    if (x < minX) minX = x;
                    if (y < minY) minY = y;
                    if (x > maxX) maxX = x;
                    if (y > maxY) maxY = y;
                }
            }
        }

        if (maxX === -1 || maxY === -1) {
            throw new Error('No green pixels found');
        }

        const rect = {
            x: minX,
            y: minY,
            width: maxX - minX + 1,
            height: maxY - minY + 1
        };

        return {
            imageDataUrl: dataUrl,
            rect,
            width,
            height
        };
    }


});

