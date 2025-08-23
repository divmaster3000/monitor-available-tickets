(() => {
    let stopped = false;
    let urlTimer = null;
    const URL_PREFIX = "https://eqn.hsc.gov.ua/cabinet/queue";
    const MARKER_CLASS = "__tickets-watcher-marker";

    const isButton = (element) => element.tagName.toLowerCase() === "button";
    const showError = () => alert("Вказано невірний сервісний центр");
    const log = (...a) => console.log("[Tickets Watcher]", ...a);

    function getElementByText(text) {
        const xpath = `//*[text()[normalize-space()='${text}']]`;
        const result = document.evaluate(
            xpath,
            document,
            null,
            XPathResult.FIRST_ORDERED_NODE_TYPE,
            null
        );
        return result.singleNodeValue;
    }

    function isButtonDisabled(el) {
        if (!el) return true;
        const tag = el.tagName?.toLowerCase();
        if ((tag === "button" || tag === "input") && "disabled" in el) {
            if (el.disabled) return true;
        }
        if (el.getAttribute("aria-disabled") === "true") return true;
        if (el.classList.contains("Mui-disabled")) return true;
        return false;
    }

    function createMarker(x, y) {
        const marker = document.createElement("span");
        marker.className = MARKER_CLASS;
        if (!document.getElementById("__ext-marker-style")) {
            const style = document.createElement("style");
            style.id = "__ext-marker-style";
            style.textContent = `
                @keyframes extPulse {
                  0%   { transform: scale(1);   opacity: 1; }
                  50%  { transform: scale(1.3); opacity: 0.6; }
                  100% { transform: scale(1);   opacity: 1; }
                }
                .__ext-pulse {
                  animation: extPulse 1.5s infinite;
                }
              `;
            document.head.appendChild(style);
        }

        Object.assign(marker.style, {
            display: "inline-block",
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "red",
            marginLeft: "4px",
            verticalAlign: "middle",
        });
        marker.classList.add("__ext-pulse");
        return marker;
    }


    function observeButtonEnabled(el, onEnabled) {
        if (!(el instanceof Element)) throw new Error("Invalid element");

        if (!isButtonDisabled(el)) {
            onEnabled(el);
            return { disconnect: () => {} };
        }

        const target = el;
        const existing = target.querySelector(`.${MARKER_CLASS}`);

        if (existing) {
            existing.remove();
        } else {
            target.appendChild(createMarker());
        }


        const attrObserver = new MutationObserver(() => {
            if (!isButtonDisabled(el)) {
                try { onEnabled(el); } finally { attrObserver.disconnect(); remObserver.disconnect(); }
            }
        });
        attrObserver.observe(el, {
            attributes: true,
            attributeFilter: ["disabled", "aria-disabled", "class"],
            attributeOldValue: true,
        });

        const remObserver = new MutationObserver((list) => {
            for (const m of list) {
                if ([...m.removedNodes].includes(el)) {
                    attrObserver.disconnect();
                    remObserver.disconnect();
                    break;
                }
            }
        });
        if (el.parentNode) {
            remObserver.observe(el.parentNode, { childList: true });
        }

        return {
            disconnect() {
                attrObserver.disconnect();
                remObserver.disconnect();
            },
        };
    }

    const playAlarm = (opts = {}) =>
        chrome.runtime?.sendMessage?.({ type: "PLAY_ALARM", volume: 0.9, loop: true, ...opts });
    const stopAlarm = () => chrome.runtime?.sendMessage?.({ type: "STOP_ALARM" });
    const playLogout = (opts = {}) =>
        chrome.runtime?.sendMessage?.({ type: "PLAY_LOGOUT", volume: 0.9, loop: true, ...opts });

    const stopAll = (reason, el) => {
        if (stopped) return;
        stopped = true;
        stopAlarm();
        const existing = el?.querySelector(`.${MARKER_CLASS}`);
        existing?.remove();
        log(reason || "Stopped.");
    };

    function triggerReachedTarget(el) {
        if (stopped) return;
        playAlarm({ loop: true });
        const confirmedModal = confirm("Сервісний центр доступний для запису.")
        if (confirmedModal) {
            stopAll("Watcher stopped after target reached.", el);
            stopAlarm()
        } else {
            stopAlarm();
        }
    }

// Usage:
    const currentDepartmentTitle = prompt("Введіть назву сервісного центру") || "ТСЦ МВС № 0541";
    if(!currentDepartmentTitle) {
        showError();
        return;
    }
    log(`Start to monitor ${currentDepartmentTitle}`);

    const updatedTitle = currentDepartmentTitle.trim();
    const element = getElementByText(updatedTitle);
    const button = element.parentElement.parentElement.parentElement;

    if (!isButton(button)) {
        console.log('err')
        showError();
        return;
    }

    const sub = observeButtonEnabled(button, (el) => {
        log("✅ Button enabled:", el);
        triggerReachedTarget(button);
    });

    urlTimer = setInterval(() => {
        if (!location.href.startsWith(URL_PREFIX)) {
            stopAll("URL changed away from target page.");
            playLogout({ loop: false});
        }
    }, 500);

})();