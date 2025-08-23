let audio;
chrome.runtime.onMessage.addListener(async (msg) => {
    if (msg.type === 'PLAY_ALARM') {
        const url = chrome.runtime.getURL('./alarm.mp3');
        if (!audio) audio = new Audio(url);
        audio.loop = msg.loop ?? true;
        audio.volume = typeof msg.volume === 'number' ? msg.volume : 1.0;

        audio.onplay = () => console.log('[offscreen] playing');
        audio.onended = () => console.log('[offscreen] ended');
        audio.onerror = (e) => console.log('[offscreen] error', audio.error);

        try {
            audio.currentTime = 0;
            await audio.play();
        } catch (e) {
            console.log('[offscreen] play failed', e);
        }
    }
    if (msg.type === 'STOP_ALARM') {
        try {
            audio?.pause();
            if (audio) audio.currentTime = 0;
        } catch {}
    }
});

chrome.runtime.onMessage.addListener(async (msg) => {
    if (msg.type === 'PLAY_LOGOUT') {
        const url = chrome.runtime.getURL('./logout.mp3');
        if (!audio) audio = new Audio(url);
        audio.loop = msg.loop ?? true;
        audio.volume = typeof msg.volume === 'number' ? msg.volume : 1.0;

        audio.onplay = () => console.log('[offscreen] playing');
        audio.onended = () => console.log('[offscreen] ended');
        audio.onerror = (e) => console.log('[offscreen] error', audio.error);

        try {
            audio.currentTime = 0;
            await audio.play();
        } catch (e) {
            console.log('[offscreen] play failed', e);
        }
    }
    if (msg.type === 'STOP_LOGOUT') {
        try {
            audio?.pause();
            if (audio) audio.currentTime = 0;
        } catch {}
    }
});