function createTemplatePreviewScheduler(win = window, doc = document, settleMs = 32) {
    const cards = new Map();
    let timer = null, observer = null, listening = false, pageHidden = false;
    const allowed = () => !doc.hidden && !pageHidden;
    const clearTimer = () => {
        if (timer !== null)
            win.clearTimeout(timer);
        timer = null;
    };
    const setState = (card, mounted, active) => {
        if (card.mounted === mounted && card.active === active)
            return;
        card.mounted = mounted;
        card.active = active;
        card.onState({ mounted, active });
    };
    const pauseAll = () => {
        for (const card of cards.values())
            setState(card, card.mounted, false);
    };
    const position = (element) => {
        if (element.isConnected === false)
            return { visible: false, distance: Infinity };
        const rect = element.getBoundingClientRect();
        const height = win.innerHeight || doc.documentElement.clientHeight;
        const width = win.innerWidth || doc.documentElement.clientWidth;
        if (rect.width <= 0 || rect.height <= 0 || rect.right <= 0 || rect.left >= width)
            return { visible: false, distance: Infinity };
        return { visible: rect.bottom > 0 && rect.top < height, distance: Math.max(0, rect.top - height, -rect.bottom) };
    };
    const settle = () => {
        timer = null;
        if (!allowed()) {
            pauseAll();
            return;
        }
        const positions = new Map([...cards].map(([element, card]) => [card, position(element)]));
        const spare = win.navigator?.deviceMemory <= 2 ? 1 : 2;
        const preload = win.navigator?.connection?.saveData ? -1 : 220;
        const warm = [...positions].filter(([card, pos]) => !pos.visible && Number.isFinite(pos.distance) && (card.mounted || pos.distance < preload))
            .sort((a, b) => a[1].distance - b[1].distance).slice(0, spare).map(([card]) => card);
        for (const [element, card] of cards) {
            const visible = positions.get(card).visible;
            setState(card, visible || warm.includes(card), visible);
        }
    };
    const schedule = () => {
        if (!allowed()) {
            clearTimer();
            pauseAll();
            return;
        }
        if (timer !== null)
            return;
        timer = win.setTimeout(settle, settleMs);
    };
    const onViewportChange = () => {
        schedule();
    };
    const pageHide = () => { pageHidden = true; clearTimer(); pauseAll(); };
    const pageShow = () => { pageHidden = false; onViewportChange(); };
    const start = () => {
        if (listening)
            return;
        listening = true;
        if (win.IntersectionObserver)
            observer = new win.IntersectionObserver(schedule, { threshold: [0, .01], rootMargin: "220px 0px" });
        win.addEventListener("scroll", onViewportChange, { passive: true, capture: true });
        win.addEventListener("resize", onViewportChange, { passive: true });
        win.addEventListener("pagehide", pageHide);
        win.addEventListener("pageshow", pageShow);
        doc.addEventListener("visibilitychange", onViewportChange);
    };
    const stop = () => {
        clearTimer();
        observer?.disconnect();
        observer = null;
        if (!listening)
            return;
        listening = false;
        win.removeEventListener("scroll", onViewportChange, { capture: true });
        win.removeEventListener("resize", onViewportChange);
        win.removeEventListener("pagehide", pageHide);
        win.removeEventListener("pageshow", pageShow);
        doc.removeEventListener("visibilitychange", onViewportChange);
    };
    return {
        observe(element, onState) {
            cards.set(element, { onState, mounted: false, active: false });
            start();
            if (observer)
                observer.observe(element);
            schedule();
            return () => {
                observer?.unobserve(element);
                cards.delete(element);
                if (cards.size)
                    schedule();
                else
                    stop();
            };
        }
    };
}
let templatePreviewScheduler = null;
function observeTemplatePreview(element, onActive) {
    if (!templatePreviewScheduler)
        templatePreviewScheduler = createTemplatePreviewScheduler();
    return templatePreviewScheduler.observe(element, onActive);
}
const TPHONE_CONFIG = {
    "rang-mahal": { ink: "#fff6e3", accent: "#ae844e" },
    "punjabi-chandni": { ink: "#eef0ed", accent: "#14243c" },
    "rangrez": { ink: "#fff7e7", accent: "#79464a" },
    "gulbagh": { ink: "#faf2df", accent: "#183c32" },
    "neel-chhaap": { ink: "#f8f1df", accent: "#162d50" },
    "patang": { ink: "#fff4df", accent: "#aa3934" },
    "chiraag": { ink: "#fff3db", accent: "#e5b980" },
    "aarsi": { ink: "#f7f2e3", accent: "#bdb9a8" },
    "pankhi": { ink: "#542e28", accent: "#853e49" },
    "resham": { ink: "#492c23", accent: "#793d4c" },
    "sarson": { ink: "#103f40", accent: "#be7421" },
    "mogra": { ink: "#602038", accent: "#996426" },
    "pankhuri": { ink: "#54162e", accent: "#99384c" },
    "mayur": { ink: "#ffefce", accent: "#f9ca7c" },
    "aangan": { ink: "#193f60", accent: "#a32b50" },
    "padma": { ink: "#163f37", accent: "#972941" },
    "toran": { ink: "#95152b", accent: "#fae8ca" },
    "jaimala": { ink: "#6c2426", accent: "#f6cbbd" },
    "dori": { ink: "#62233e", accent: "#e9d6e8" },
    "jhoola": { ink: "#144d42", accent: "#ddeccc" },
    "kaleera": { ink: "#9d1548", accent: "#fee0cb" },
    "pearl-vow": { ink: "#345475", accent: "#fbefda" },
    "first-frame": { ink: "#783549", accent: "#fce0db" },
    "jasmine-fan": { ink: "#214f40", accent: "#ebedd6" },
    "rosewater": { ink: "#4d506d", accent: "#f9e5e3" },
    "skywish": { ink: "#293355", accent: "#ffcf96" },
    "serenade": { ink: "#214e46", accent: "#955263" },
    "postmark": { ink: "#184b51", accent: "#c95342" },
    "snowfall": { ink: "#3c4864", accent: "#893854" },
    "morbagh": { ink: "#0a4946", accent: "#ecaa35" },
    "phuljhari": { ink: "#502944", accent: "#ffcf8a" },
    "kudmai": { ink: "#13493d", accent: "#ffda89" },
    "save-the-date": { ink: "#eee1cb", accent: "#753c32" },
    "pocketful-of-sorry": { ink: "#fff0f5", accent: "#87533d" },
    "the-us-archive": { ink: "#f5f0dd", accent: "#3044a0" },
    "patjhad": { ink: "#efe0bd", accent: "#a25227" },
    "amethyst": { ink: "#f5eef9", accent: "#795595" },
    "neelangan": { ink: "#F8F0DF", accent: "#234D79" },
    "sargam": { ink: "#392721", accent: "#782e40" },
    "haveli-dusk": { ink: "#f8efde", accent: "#e0b661" },
    "royal-pichwai": {
        ink: "#fff4dc",
        accent: "#f4c470",
    },
    "moonlit-mehfil": {
        ink: "#f9eedb",
        accent: "#e0b661",
    },
    "vivaha": {
        ink: "#f5f0df",
        accent: "#dedbc8",
    },
    "dear-you": {
        ink: "#f8efde",
        accent: "#f4c470",
    },
};
function templateCardPreviewSrc(template, previewMode = "demo", staticPreview = false) {
    const src = (previewMode === "builder" ? template?.builderTemplatePath : template?.demoPath) || "";
    if (!src)
        return "";
    const sep = src.includes("?") ? "&" : "?";
    const previewPath = (window.EA_APP?.path ? window.EA_APP.path(src) : src) + sep + "demo=1&silentPreview=1&livePreview=1&" + (staticPreview ? "staticPreview=1&" : "");
    if (template && template.id === "royal-pichwai") {
        return previewPath + "cardPreview=1&heroPreview=1&sharpPreview=1&previewV=royal-card-hero-fit-20260522-3";
    }
    return previewPath + "cardPreview=1&skipIntro=1&sharpPreview=1";
}
function templateCardPoster(template) {
    const captured = ['sargam', 'patjhad', 'amethyst', 'neelangan', 'haveli-dusk', 'royal-pichwai', 'moonlit-mehfil', 'vivaha', 'moti-jharokha', 'ivory-reverie', 'lilac-vows', 'woven-garden', 'dear-you', 'pocketful-of-sorry', 'the-us-archive', 'the-light-i-left-on', 'the-moonlit-post', 'save-the-date', 'royal-gateway', 'samaa', 'chandni', 'rose-mehfil', 'noor-mahal', 'gulistan', 'noor-garden', 'samaa-moonlit', 'embroidered-garden-duo', 'royal-punjabi', 'rang-mahal', 'punjabi-chandni', 'rangrez', 'gulbagh', 'neel-chhaap', 'patang', 'chiraag', 'aarsi', 'pankhi', 'resham', 'sarson', 'mogra', 'pankhuri', 'mayur', 'aangan', 'padma', 'toran', 'jaimala', 'dori', 'jhoola', 'kaleera', 'pearl-vow', 'first-frame', 'jasmine-fan', 'rosewater', 'skywish', 'serenade', 'postmark', 'snowfall', 'morbagh', 'phuljhari', 'kudmai'];
    const isCapture = captured.includes(template?.id);
    const asset = width => {
        const path = '/wedding-invitations/uploads/template-posters/' + template.id + '-' + width + '.webp';
        return window.EA_APP?.asset ? window.EA_APP.asset(path) : window.EA_APP?.path ? window.EA_APP.path(path) : path;
    };
    return { src: isCapture ? asset(400) : null, srcSet: isCapture ? `${asset(240)} 240w, ${asset(400)} 400w` : undefined, isCapture };
}
function currentTemplateCardDocument(frame, source, win = window) {
    try {
        const doc = frame?.contentDocument;
        if (!doc?.documentElement || !doc.body?.childElementCount || doc.readyState !== 'complete')
            return null;
        const expected = new URL(source, win.location.href), actual = new URL(doc.URL);
        expected.hash = '';
        actual.hash = '';
        if (expected.origin !== win.location.origin || actual.href !== expected.href)
            return null;
        const bounds = doc.body.getBoundingClientRect();
        if (!(bounds.width > 0 && bounds.height > 0) || doc.fonts?.status === 'loading')
            return null;
        for (const image of doc.images || []) {
            if (!image.getAttribute('src') || image.loading === 'lazy')
                continue;
            const box = image.getBoundingClientRect();
            if (box.width > 0 && box.height > 0 && box.bottom > 0 && box.right > 0 && box.top < doc.documentElement.clientHeight && box.left < doc.documentElement.clientWidth && (!image.complete || !image.naturalWidth))
                return null;
        }
        return doc;
    }
    catch (_) {
        return null;
    }
}
function watchTemplateCardReadiness(frame, source, onReady, win = window) {
    let stopped = false, ready = false, timer = null, paint = null, attempts = 0;
    const check = (eventFrame = frame) => {
        if (stopped || eventFrame !== frame)
            return false;
        if (ready)
            return true;
        const doc = currentTemplateCardDocument(frame, source, win);
        if (!doc || paint !== null)
            return false;
        paint = win.requestAnimationFrame(() => {
            paint = win.requestAnimationFrame(() => {
                paint = null;
                if (stopped || currentTemplateCardDocument(frame, source, win) !== doc)
                    return;
                ready = true;
                if (timer !== null)
                    win.clearTimeout(timer);
                timer = null;
                onReady(frame, doc);
            });
        });
        return false;
    };
    const poll = () => {
        timer = null;
        if (stopped || check())
            return;
        if (++attempts < 150)
            timer = win.setTimeout(poll, 200);
    };
    poll();
    return { check, stop() {
            stopped = true;
            if (timer !== null)
                win.clearTimeout(timer);
            if (paint !== null)
                win.cancelAnimationFrame(paint);
            timer = paint = null;
        } };
}
function sharpenCardPreview(event) {
    const iframe = event.currentTarget;
    try {
        const doc = iframe.contentDocument;
        if (!doc || !doc.head || doc.getElementById("everafter-card-preview-sharp"))
            return;
        doc.documentElement.classList.add("everafter-card-preview-sharp");
        const style = doc.createElement("style");
        style.id = "everafter-card-preview-sharp";
        style.textContent = `
      html,
      body {
        -webkit-font-smoothing: antialiased !important;
        -moz-osx-font-smoothing: grayscale !important;
        text-rendering: geometricPrecision !important;
      }
      .grain,
      .film-grain,
      .screen-grain,
      .vho-grain {
        opacity: .035 !important;
      }
    `;
        doc.head.appendChild(style);
    }
    catch (_) { }
}
function LiveTemplateShowcasePhone({ template, onOpenDemo, previewMode = "demo", paused = false, onReadyChange }) {
    const cfg = TPHONE_CONFIG[template.id] || {};
    const [staticPreview, setStaticPreview] = React.useState(() => Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || window.navigator?.connection?.saveData));
    const previewSrc = templateCardPreviewSrc(template, previewMode, staticPreview);
    const canOpenDemo = typeof onOpenDemo === "function";
    const phoneRef = React.useRef(null);
    const iframeRef = React.useRef(null);
    const readinessRef = React.useRef(null);
    const [{ mounted, active }, setPreviewState] = React.useState({ mounted: false, active: false });
    const [loaded, setLoaded] = React.useState(false);
    const [posterFailed, setPosterFailed] = React.useState(false);
    const poster = templateCardPoster(template);
    const previewActive = active && !paused;
    React.useEffect(() => {
        onReadyChange?.(template.id, loaded);
        return () => onReadyChange?.(template.id, false);
    }, [template.id, loaded, onReadyChange]);
    React.useEffect(() => {
        const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
        const connection = window.navigator?.connection;
        const update = () => setStaticPreview(Boolean(motion?.matches || connection?.saveData));
        motion?.addEventListener?.("change", update);
        connection?.addEventListener?.("change", update);
        return () => {
            motion?.removeEventListener?.("change", update);
            connection?.removeEventListener?.("change", update);
        };
    }, []);
    React.useLayoutEffect(() => {
        setPreviewState({ mounted: false, active: false });
        setLoaded(false);
        setPosterFailed(false);
        if (!previewSrc || !phoneRef.current)
            return;
        return observeTemplatePreview(phoneRef.current, (next) => {
            if (!next.mounted)
                setLoaded(false);
            setPreviewState(next);
        });
    }, [previewSrc]);
    const syncPlayback = React.useCallback(() => {
        try {
            iframeRef.current?.contentWindow?.EA_CARD_PREVIEW_LIFECYCLE?.setActive(previewActive);
        }
        catch (_) { }
    }, [previewActive]);
    React.useEffect(syncPlayback, [syncPlayback, loaded]);
    React.useLayoutEffect(() => {
        const frame = iframeRef.current;
        setLoaded(false);
        if (!mounted || !frame || !previewSrc)
            return;
        const readiness = watchTemplateCardReadiness(frame, previewSrc, readyFrame => {
            if (iframeRef.current !== readyFrame)
                return;
            sharpenCardPreview({ currentTarget: readyFrame });
            setLoaded(true);
        });
        readinessRef.current = readiness;
        return () => {
            readiness.stop();
            if (readinessRef.current === readiness)
                readinessRef.current = null;
        };
    }, [previewSrc, mounted]);
    const openDemo = React.useCallback((event) => {
        if (!canOpenDemo)
            return;
        event.preventDefault();
        event.stopPropagation();
        onOpenDemo(template);
    }, [canOpenDemo, onOpenDemo, template]);
    return (React.createElement("div", { ref: phoneRef, "data-preview-state": previewActive ? "playing" : mounted ? "cached" : "unloaded", className: "tphone tphone--" + template.id + (canOpenDemo ? " tphone--clickable" : ""), style: { "--tph-ink": cfg.ink || "#f8efde", "--tph-accent": cfg.accent || "#f4c470" }, role: canOpenDemo ? "link" : undefined, tabIndex: canOpenDemo ? 0 : undefined, "aria-label": canOpenDemo ? `Open ${template.name} demo` : undefined, onClick: openDemo, onKeyDown: (event) => {
            if (!canOpenDemo)
                return;
            if (event.key === "Enter" || event.key === " ")
                openDemo(event);
        } },
        React.createElement("div", { className: "tphone-shadow", "aria-hidden": "true" }),
        React.createElement("div", { className: "tphone-bezel" },
            React.createElement("span", { className: "tphone-btn tphone-btn-mute", "aria-hidden": "true" }),
            React.createElement("span", { className: "tphone-btn tphone-btn-vup", "aria-hidden": "true" }),
            React.createElement("span", { className: "tphone-btn tphone-btn-vdown", "aria-hidden": "true" }),
            React.createElement("span", { className: "tphone-btn tphone-btn-power", "aria-hidden": "true" }),
            React.createElement("div", { className: "tphone-screen tphone-screen--live", "data-preview-ready": loaded ? "true" : "false" },
                React.createElement("div", { className: "tphone-preview-poster" + (!poster.isCapture ? " tphone-preview-poster--artwork" : ""), "aria-hidden": "true" },
                    poster.src && !posterFailed && React.createElement("img", { src: poster.src, srcSet: poster.srcSet, sizes: "(max-width: 600px) 280px, (max-width: 1200px) 240px, 400px", width: "400", height: "866", alt: "", loading: "eager", decoding: "async", onError: () => setPosterFailed(true) }),
                    (!poster.isCapture || posterFailed) && React.createElement("div", { className: "tphone-preview-title" },
                        React.createElement("span", null, template.name),
                        React.createElement("small", null, "Explore this design"))),
                mounted && previewSrc && (React.createElement("iframe", { ref: iframeRef, className: "tphone-live-frame", "data-preview-active": previewActive ? "1" : "0", src: previewSrc, title: `${template.name} first page preview`, loading: "eager", scrolling: "no", tabIndex: -1, sandbox: "allow-scripts allow-same-origin", allow: "autoplay 'none'", onLoad: (event) => readinessRef.current?.check(event.currentTarget), "aria-hidden": "true", style: { opacity: loaded ? 1 : 0 } }))))));
}
function TemplateShowcasePhone(props) {
    return props.live && !props.paused
        ? React.createElement(LiveTemplateShowcasePhone, { ...props })
        : React.createElement(TemplatePosterPhone, { ...props });
}
function TemplatePosterPhone({ template, onOpenDemo, onReadyChange, eager = false, live = false, waitForPoster = true }) {
    const [loaded, setLoaded] = React.useState(false);
    const [failed, setFailed] = React.useState(false);
    const canOpen = typeof onOpenDemo === "function";
    const poster = templateCardPoster(template);
    const ready = loaded || failed || !poster.src;
    const image = React.useRef(null);
    React.useLayoutEffect(() => { setLoaded(false); setFailed(false); }, [poster.src]);
    React.useLayoutEffect(() => {
        if (waitForPoster && !failed)
            return window.EverafterLoading?.watchPoster?.(image.current, () => setFailed(true));
    }, [poster.src, waitForPoster, failed]);
    React.useEffect(() => {
        onReadyChange?.(template.id, ready);
        return () => onReadyChange?.(template.id, false);
    }, [template.id, ready, onReadyChange]);
    const open = event => {
        if (!canOpen)
            return;
        event.preventDefault();
        event.stopPropagation();
        onOpenDemo(template);
    };
    return React.createElement("div", { className: "tphone tphone--" + template.id + (canOpen ? " tphone--clickable" : ""), "data-preview-state": "poster", role: canOpen ? "link" : undefined, tabIndex: canOpen ? 0 : undefined, "aria-label": canOpen ? `Open ${template.name} demo` : undefined, onClick: open, onKeyDown: event => { if (event.key === "Enter" || event.key === " ")
            open(event); } },
        React.createElement("div", { className: "tphone-bezel" },
            React.createElement("div", { className: "tphone-screen tphone-screen--live" },
                React.createElement("div", { className: "tphone-preview-poster", "aria-hidden": "true" },
                    (!loaded || !poster.src || failed) && React.createElement("div", { className: "tphone-preview-title" },
                        React.createElement("span", null, template.name),
                        React.createElement("small", null, "Explore this design")),
                    poster.src && !failed && React.createElement("img", { ref: image, className: "tphone-poster", src: poster.src, srcSet: poster.srcSet, sizes: "(max-width: 600px) 280px, (max-width: 1200px) 240px, 400px", width: "400", height: "866", alt: "", loading: eager || live ? "eager" : "lazy", decoding: "async", style: { opacity: loaded ? 1 : 0 }, onLoad: () => setLoaded(true), onError: () => setFailed(true) })))));
}
Object.assign(window, { TemplateShowcasePhone, observeTemplatePreview, templateCardPoster });
