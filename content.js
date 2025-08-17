(() => {
    // ── Config ─────────────────────────────────────────────────────────────
    const URL_PREFIX = "https://eqn.hsc.gov.ua/cabinet/queue";
    const AUTO_STOP_MS = 30 * 60 * 1000; // whole watcher timeout (0 = disabled)
    const INITIAL_HEX = "#D5D5D5";
    const TARGET_HEX  = "#37AE6C";
    const HCLASS = "__ext-circle-selected";

    // ── State ──────────────────────────────────────────────────────────────
    let stopped = false;
    let urlTimer = null;
    let circleObserver = null;
    let selectedCircle = null;
    let alarmTimer = null;

    // ── Helpers ────────────────────────────────────────────────────────────
    const log = (...a) => console.log("[Tickets Watcher]", ...a);
    const up = (v) => (v || "").toUpperCase();
    const isCircle = (el) => el?.tagName?.toLowerCase() === "circle";
    const getFill = (circle) => circle?.getAttribute("fill") || null;

    const playAlarm = (opts = {}) =>
        chrome.runtime?.sendMessage?.({ type: "PLAY_ALARM", volume: 0.9, loop: true, ...opts });
    const stopAlarm = () => chrome.runtime?.sendMessage?.({ type: "STOP_ALARM" });

    const ensureHighlightStyle = () => {
        if (document.getElementById("__ext-style-circle")) return;
        const st = document.createElement("style");
        st.id = "__ext-style-circle";
        st.textContent = `circle.${HCLASS}{filter:drop-shadow(0 0 7px #000000) drop-shadow(0 0 10px #000000);}`;
        document.documentElement.appendChild(st);
    };

    const detachSelection = (reason) => {
        if (circleObserver) { circleObserver.disconnect(); circleObserver = null; }
        if (selectedCircle) {
            selectedCircle.classList.remove(HCLASS);
            selectedCircle = null;
        }
        log(reason || "Selection cleared.");
    };

    const stopAll = (reason) => {
        if (stopped) return;
        stopped = true;
        clearInterval(urlTimer);
        clearTimeout(alarmTimer);
        circleObserver?.disconnect();
        stopAlarm();
        detachSelection(reason)
        log(reason || "Stopped.");
    };


    function triggerReachedTarget(fill) {
        if (stopped) return;
        log(`Target reached: ${fill}. Playing alarm…`);
        playAlarm({ loop: true });
        const confirmedModal = confirm("Сервісний центр доступний для запису.")
        if (confirmedModal) {
            stopAll("Watcher stopped after target reached.");
            stopAlarm()
        } else {
            stopAlarm();
        }

    }

    function getEventEl(e) {
        const path = e.composedPath?.() || [];
        for (const n of path) if (n && n.nodeType === Node.ELEMENT_NODE) return n;
        return e.target instanceof Element ? e.target : null;
    }

    function onClick(e) {
        if (!e.altKey) return;
        const el = getEventEl(e);
        if (!isCircle(el)) return;

        e.preventDefault();
        e.stopPropagation();

        if (selectedCircle === el) {
            detachSelection("Toggled off by Alt+click on the same circle.");
            return;
        }

        const currentFill = getFill(el);
        if (up(currentFill) === up(INITIAL_HEX)) {
            ensureHighlightStyle();
            if (selectedCircle && selectedCircle !== el) {
                selectedCircle.classList.remove(HCLASS);
                circleObserver?.disconnect();
            }
            selectedCircle = el;
            selectedCircle.classList.add(HCLASS);
            log(`Selected circle with initial fill: ${currentFill}`);

            circleObserver = new MutationObserver((list) => {
                if (stopped || !selectedCircle) return;
                for (const m of list) {
                    if (m.type === "attributes" && m.attributeName === "fill") {
                        const f = getFill(selectedCircle);
                        if (up(f) === up(TARGET_HEX)) {
                            triggerReachedTarget(f);
                            break;
                        }
                    }
                }
            });

            circleObserver.observe(selectedCircle, {
                attributes: true,
                attributeFilter: ["fill"],
                attributeOldValue: true
            });

        } else if (up(currentFill) === up(TARGET_HEX)) {
            triggerReachedTarget(currentFill);
        } else {
            el.classList.remove(HCLASS);
            log(`Ignored circle (fill ${currentFill}); expected ${INITIAL_HEX} or ${TARGET_HEX}.`);
        }
    }

    document.addEventListener("click", onClick, true);

    // ── URL guard ──────────────────────────────────────────────────────────
    urlTimer = setInterval(() => {
        if (!location.href.startsWith(URL_PREFIX)) {
            document.removeEventListener("click", onClick, true);
            stopAll("URL changed away from target page.");
        }
    }, 500);

    if (AUTO_STOP_MS > 0) setTimeout(() => stopAll("Auto-stop reached."), AUTO_STOP_MS);

    log(`Alt+Click an SVG <circle>: selects if initial, triggers when green. (No modal)`);
})();