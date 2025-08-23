async function ensureOffscreen() {
    try {
        if (chrome.offscreen.hasDocument && !(await chrome.offscreen.hasDocument())) {
            await chrome.offscreen.createDocument({
                url: chrome.runtime.getURL("offscreen.html"),
                reasons: [chrome.offscreen.Reason.AUDIO_PLAYBACK],
                justification: "Play alarm"
            });
        } else if (!chrome.offscreen.hasDocument) {
            // Older Chrome fallback: still try to create
            await chrome.offscreen.createDocument({
                url: chrome.runtime.getURL("offscreen.html"),
                reasons: [chrome.offscreen.Reason.AUDIO_PLAYBACK],
                justification: "Play alarm"
            });
        }
    } catch (e) {
        console.log('ensureOffscreen failed', e);
    }
}

chrome.action.onClicked.addListener(async (tab) => {
    if (!tab.id) return;
    await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"],
    });
    console.log("Watcher injected.");
});

chrome.runtime.onMessage.addListener((msg, sender) => {
    if (!msg || !msg.type) return;
    if (msg?.type === "DOM_CHANGE") {
        console.log("DOM change from tab", sender.tab?.id, msg.payload);
    }
    if (msg.type === "PLAY_ALARM" || msg.type === "STOP_ALARM" || msg.type === "STOP_LOGOUT" || msg.type === "PLAY_LOGOUT") {
        ensureOffscreen().then(() => chrome.runtime.sendMessage(msg));
    }
});