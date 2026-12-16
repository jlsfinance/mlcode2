function Landing({ goTo, openInviteTab, catalogFeedback, catalogRevision }) {
    const pageRef = React.useRef(null);
    const catalogPending = Boolean(catalogFeedback);
    React.useEffect(() => {
        if (!pageRef.current)
            return;
        const controller = createLandingReadingController(pageRef.current);
        const hash = window.location.hash;
        if (hash === '#how-it-works' || hash === '#faq' || hash === '#frequently-asked-questions') {
            pageRef.current.querySelector(hash)?.scrollIntoView({ block: 'start' });
        }
        return () => controller.destroy();
    }, [catalogPending, catalogRevision]);
    return React.createElement("main", { className: "storefront-page landing-page", id: "main-content", ref: pageRef },
        catalogFeedback || React.createElement(React.Fragment, { key: catalogRevision },
            React.createElement(Hero, { goTo: goTo, openInviteTab: openInviteTab }),
            React.createElement(TemplateShowcase, { goTo: goTo, openInviteTab: openInviteTab }),
            React.createElement(StorefrontStats, null),
            React.createElement(FeaturedInvitations, { goTo: goTo, openInviteTab: openInviteTab }),
            React.createElement(CustomerReviews, { home: true }),
            React.createElement(HowItWorks, null)),
        React.createElement(LandingQuestions, null));
}
function landingWords(text) {
    return String(text).split(/\s+/).map((word, index) => React.createElement(React.Fragment, { key: index },
        index > 0 ? ' ' : '',
        React.createElement("span", { className: "reading-word-window" },
            React.createElement("span", { className: "reading-word" }, word))));
}
function createLandingReadingController(element, win = window, doc = document) {
    const targets = [...element.querySelectorAll('[data-reading]')];
    const pending = new Set(targets), painted = new Map();
    const motion = win.matchMedia?.('(prefers-reduced-motion: reduce)');
    const connection = win.navigator?.connection;
    let observer = null, frame = null, frameGuard = null, destroyed = false, pageHidden = false, staticReading = false;
    const staticMode = () => motion?.matches || connection?.saveData || !win.IntersectionObserver;
    const welcomePending = () => ['pending', 'revealing'].includes(doc.documentElement?.dataset.eaWelcome);
    const paused = () => destroyed || staticReading || pageHidden || doc.hidden || welcomePending();
    const clearGuard = () => { if (frameGuard !== null)
        win.clearTimeout?.(frameGuard); frameGuard = null; };
    const cancelFrame = () => { if (frame !== null)
        win.cancelAnimationFrame(frame); frame = null; clearGuard(); };
    const paint = (target, progress, state) => {
        const signature = progress + ':' + state;
        if (painted.get(target) === signature)
            return;
        painted.set(target, signature);
        target.style.setProperty('--reading-progress', String(progress));
        if (target.dataset.readingState !== state)
            target.dataset.readingState = state;
    };
    const complete = target => {
        if (!pending.has(target))
            return;
        paint(target, 1, 'revealed');
        pending.delete(target);
        observer?.unobserve(target);
        if (!pending.size) {
            observer?.disconnect();
            observer = null;
            cancelFrame();
        }
    };
    function measure() {
        frame = null;
        clearGuard();
        if (paused() || !pending.size)
            return;
        const viewport = win.innerHeight;
        if (!(viewport > 0))
            return;
        const measurements = [...pending].map(target => {
            const rect = target.getBoundingClientRect();
            const transform = win.getComputedStyle?.(target)?.transform;
            const matrix = /^matrix(3d)?\(([^)]+)\)$/.exec(transform || '');
            const values = matrix ? matrix[2].split(',').map(Number) : [];
            const offset = values.length === (matrix?.[1] ? 16 : 6) ? values[matrix?.[1] ? 13 : 5] : 0;
            return { target, rect, top: rect.top - (Number.isFinite(offset) ? offset : 0) };
        });
        for (const { target, rect, top } of measurements) {
            if (!(rect.width > 0 && rect.height > 0) || !Number.isFinite(rect.top) || !Number.isFinite(rect.height))
                continue;
            const raw = Math.max(0, Math.min(1, ((viewport - top) / Math.max(1, rect.height) - .05) / .70));
            const progress = Math.min(.9999, Math.round(raw * 10000) / 10000);
            if (raw >= 1)
                complete(target);
            else
                paint(target, progress, progress > 0 ? 'revealing' : 'pending');
        }
    }
    function schedule() {
        if (paused() || !pending.size || frame !== null)
            return;
        frame = win.requestAnimationFrame(measure);
        if (win.setTimeout)
            frameGuard = win.setTimeout(() => {
                frameGuard = null;
                if (frame !== null) {
                    if (paused())
                        cancelFrame();
                    else
                        showAll();
                }
            }, 250);
    }
    const showAll = () => {
        staticReading = true;
        cancelFrame();
        observer?.disconnect();
        observer = null;
        targets.forEach(target => paint(target, 1, 'static'));
        pending.clear();
    };
    const preferences = () => { if (!destroyed && staticMode())
        showAll(); };
    const hide = () => { pageHidden = true; cancelFrame(); };
    const show = () => { pageHidden = false; schedule(); };
    const visibility = () => { if (doc.hidden)
        cancelFrame();
    else
        schedule(); };
    const focus = event => {
        const target = event.target.closest?.('[data-reading]');
        if (!destroyed && !staticReading && !welcomePending() && pending.has(target))
            complete(target);
    };
    if (staticMode() || !targets.length)
        showAll();
    else {
        observer = new win.IntersectionObserver(schedule, { threshold: 0 });
        targets.forEach(target => observer.observe(target));
        if (welcomePending() || doc.hidden)
            targets.forEach(target => paint(target, 0, 'pending'));
        else
            measure();
    }
    win.addEventListener('scroll', schedule, { passive: true });
    win.addEventListener('resize', schedule, { passive: true });
    win.addEventListener('ea:welcome-revealed', schedule);
    win.addEventListener('pageshow', show);
    win.addEventListener('pagehide', hide);
    doc.addEventListener('visibilitychange', visibility);
    element.addEventListener('focusin', focus);
    motion?.addEventListener?.('change', preferences);
    connection?.addEventListener?.('change', preferences);
    return { destroy() {
            if (destroyed)
                return;
            destroyed = true;
            cancelFrame();
            observer?.disconnect();
            observer = null;
            pending.clear();
            painted.clear();
            targets.forEach(target => { delete target.dataset.readingState; target.style.removeProperty('--reading-progress'); });
            win.removeEventListener('scroll', schedule);
            win.removeEventListener('resize', schedule);
            win.removeEventListener('ea:welcome-revealed', schedule);
            win.removeEventListener('pageshow', show);
            win.removeEventListener('pagehide', hide);
            doc.removeEventListener('visibilitychange', visibility);
            element.removeEventListener('focusin', focus);
            motion?.removeEventListener?.('change', preferences);
            connection?.removeEventListener?.('change', preferences);
        } };
}
function Hero({ goTo, openInviteTab }) {
    const minPrice = processStartingPrice();
    return React.createElement("section", { className: "invitation-hero", "aria-labelledby": "hero-heading" },
        React.createElement("div", { className: "wrap invitation-hero-grid" },
            React.createElement("div", { className: "invitation-hero-copy" },
                React.createElement("ul", { className: "hero-assurance", "aria-label": "वेडिंग इनविटेशन स्टूडियो की खूबियाँ" },
                    React.createElement("li", null, "फ्री पर्सनलाइज़ेशन"),
                    React.createElement("li", null, "वन-टाइम पेमेंट"),
                    React.createElement("li", null, "एक लिंक में शेयर")),
                React.createElement("p", { className: "hero-intro" }, "शादी इनविटेशन स्टूडियो"),
                React.createElement("h1", { id: "hero-heading" },
                    React.createElement("span", { className: "hero-word-window" },
                        React.createElement("span", { className: "hero-word", style: { "--word": 0 } }, "43")),
                    " ",
                    React.createElement("span", { className: "hero-word-window" },
                        React.createElement("span", { className: "hero-word", style: { "--word": 1 } }, "खूबसूरत")),
                    React.createElement("br", null),
                    React.createElement("em", null,
                        React.createElement("span", { className: "hero-word-window" },
                            React.createElement("span", { className: "hero-word", style: { "--word": 2 } }, "शादी")),
                        " ",
                        React.createElement("span", { className: "hero-word-window" },
                            React.createElement("span", { className: "hero-word", style: { "--word": 3 } }, "इनविटेशन")),
                        " ",
                        React.createElement("span", { className: "hero-word-window" },
                            React.createElement("span", { className: "hero-word", style: { "--word": 4 } }, "डिज़ाइन,")),
                        " ",
                        React.createElement("span", { className: "hero-word-window" },
                            React.createElement("span", { className: "hero-word", style: { "--word": 5 } }, "एक")),
                        " ",
                        React.createElement("span", { className: "hero-word-window" },
                            React.createElement("span", { className: "hero-word", style: { "--word": 6 } }, "ही")),
                        " ",
                        React.createElement("span", { className: "hero-word-window" },
                            React.createElement("span", { className: "hero-word", style: { "--word": 7 } }, "जगह")))),
                React.createElement("p", { className: "hero-description" }, "हर डिज़ाइन अपने आर्टवर्क, म्यूज़िक और छोटे-छोटे सरप्राइज़ के साथ तैयार है। अपने नाम, तारीख़, फ़ोटो और वेन्यू जोड़िए और पूरा निमंत्रण एक लिंक में शेयर कीजिए।"),
                React.createElement("div", { className: "hero-actions" },
                    React.createElement("button", { className: "btn btn-primary", "aria-label": "टेम्पलेट्स देखें \u2192", onClick: () => goTo("gallery") },
                        "टेम्पलेट्स देखें ",
                        React.createElement("span", { className: "action-arrow", "aria-hidden": "true" }, "\u2192")),
                    React.createElement("a", { href: "#how-it-works", className: "hero-how-link" },
                        "कैसे काम करता है ",
                        React.createElement("span", { className: "action-arrow", "aria-hidden": "true" }, "\u2193"))),
                React.createElement("p", { className: "hero-price-note" }, Number.isFinite(minPrice) ? `डिज़ाइन फ्री में पर्सनलाइज़ कीजिए। पब्लिश करें ₹${minPrice.toLocaleString("en-IN")} से।` : storefrontPriceUnavailableCopy())),
            React.createElement(HeroInvitations, { openInviteTab: openInviteTab })));
}
function HeroInvitations({ openInviteTab }) {
    const templates = React.useMemo(() => TemplateCatalog.list("demo").filter(tpl => templateMatchesCategory(tpl, "shaadi")), []);
    const [index, setIndex] = React.useState(0);
    const [ready, setReady] = React.useState({});
    const [paused, setPaused] = React.useState(false);
    const [hovered, setHovered] = React.useState(false);
    const [environment, setEnvironment] = React.useState({ visible: false, auto: true });
    const showcaseRef = React.useRef(null);
    const [rotationTemplateId, setRotationTemplateId] = React.useState(null);
    const current = templates[index], next = templates[(index + 1) % templates.length];
    const rotationReady = environment.visible && environment.auto && rotationTemplateId === current?.id;
    const onReadyChange = React.useCallback((id, loaded) => setReady(previous => previous[id] === loaded ? previous : { ...previous, [id]: loaded }), []);
    React.useEffect(() => {
        const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
        const connection = window.navigator?.connection;
        const measure = () => {
            const rect = showcaseRef.current?.getBoundingClientRect();
            const visible = Boolean(rect && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden);
            const auto = !motion?.matches && !connection?.saveData;
            setEnvironment(previous => previous.visible === visible && previous.auto === auto ? previous : { visible, auto });
        };
        const hide = () => setEnvironment(previous => ({ ...previous, visible: false }));
        const observer = window.IntersectionObserver ? new window.IntersectionObserver(measure) : null;
        if (showcaseRef.current)
            observer?.observe(showcaseRef.current);
        if (!observer)
            window.addEventListener("scroll", measure, { passive: true });
        window.addEventListener("resize", measure, { passive: true });
        window.addEventListener("pagehide", hide);
        window.addEventListener("pageshow", measure);
        document.addEventListener("visibilitychange", measure);
        motion?.addEventListener?.("change", measure);
        connection?.addEventListener?.("change", measure);
        measure();
        return () => {
            observer?.disconnect();
            window.removeEventListener("scroll", measure);
            window.removeEventListener("resize", measure);
            window.removeEventListener("pagehide", hide);
            window.removeEventListener("pageshow", measure);
            document.removeEventListener("visibilitychange", measure);
            motion?.removeEventListener?.("change", measure);
            connection?.removeEventListener?.("change", measure);
        };
    }, []);
    React.useEffect(() => {
        setRotationTemplateId(null);
        if (!current || !environment.visible || !environment.auto)
            return;
        const hero = showcaseRef.current?.closest?.('.invitation-hero');
        const note = hero?.querySelector('.hero-price-note');
        let timer = null, idle = null, disposed = false, booted = false, pageHidden = false;
        const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        const connection = window.navigator?.connection;
        const eligible = () => {
            const rect = showcaseRef.current?.getBoundingClientRect();
            return !disposed && !pageHidden && !document.hidden && !motion?.matches && !connection?.saveData && Boolean(rect && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight);
        };
        const welcomeCovered = () => ['pending', 'revealing'].includes(document.documentElement.dataset.eaWelcome);
        const cancelWork = () => {
            if (timer !== null)
                window.clearTimeout(timer);
            if (idle !== null)
                window.cancelIdleCallback?.(idle);
            timer = idle = null;
        };
        const removeListeners = () => {
            window.removeEventListener('ea:welcome-revealed', waitForText);
            window.removeEventListener('pagehide', pageHide);
            window.removeEventListener('pageshow', pageShow);
            document.removeEventListener('visibilitychange', visibility);
            note?.removeEventListener('animationend', waitForText);
            note?.removeEventListener('animationcancel', waitForText);
        };
        const boot = () => {
            idle = timer = null;
            if (booted || !eligible() || welcomeCovered())
                return;
            booted = true;
            removeListeners();
            setRotationTemplateId(current.id);
        };
        function waitForText() {
            if (booted || !eligible() || welcomeCovered())
                return;
            cancelWork();
            let remaining = 0;
            for (const animation of note?.getAnimations?.() || []) {
                if (animation.playState === 'finished' || animation.playState === 'idle')
                    continue;
                const end = animation.effect?.getComputedTiming?.().endTime;
                const elapsed = typeof animation.currentTime === 'number' ? animation.currentTime : 0;
                if (Number.isFinite(end))
                    remaining = Math.max(remaining, (end - elapsed) / Math.abs(animation.playbackRate || 1));
            }
            if (remaining > 0) {
                timer = window.setTimeout(waitForText, remaining + 16);
                return;
            }
            if (window.requestIdleCallback)
                idle = window.requestIdleCallback(boot, { timeout: 1500 });
            else
                timer = window.setTimeout(boot, 120);
        }
        function visibility() { if (document.hidden)
            cancelWork();
        else
            waitForText(); }
        function pageHide() { pageHidden = true; cancelWork(); }
        function pageShow() { pageHidden = false; waitForText(); }
        window.addEventListener('ea:welcome-revealed', waitForText);
        window.addEventListener('pagehide', pageHide);
        window.addEventListener('pageshow', pageShow);
        document.addEventListener('visibilitychange', visibility);
        note?.addEventListener('animationend', waitForText);
        note?.addEventListener('animationcancel', waitForText);
        waitForText();
        return () => { disposed = true; cancelWork(); removeListeners(); };
    }, [current?.id, environment.visible, environment.auto]);
    React.useEffect(() => {
        if (templates.length < 2 || !rotationReady || paused || hovered || !ready[current.id] || !ready[next.id])
            return;
        const timer = window.setTimeout(() => setIndex(value => (value + 1) % templates.length), 8000);
        return () => window.clearTimeout(timer);
    }, [index, templates, ready[current?.id], ready[next?.id], rotationReady, paused, hovered]);
    if (!current)
        return null;
    const move = direction => { setPaused(true); setIndex(value => (value + direction + templates.length) % templates.length); };
    const slides = environment.auto && templates.length > 1 ? [current, next] : [current];
    return React.createElement("figure", { className: "hero-invitation-showcase", ref: showcaseRef, "aria-label": "Invitation designs", "aria-roledescription": "carousel", "data-rotation-ready": rotationReady ? "true" : "false", onPointerEnter: () => setHovered(true), onPointerLeave: () => setHovered(false), onFocusCapture: () => setPaused(true) },
        React.createElement("div", { className: "hero-invitation-deck" }, slides.map(tpl => {
            const selected = tpl.id === current.id;
            return React.createElement("div", { key: tpl.id, className: "hero-invitation-slide" + (selected ? " is-current" : ""), "aria-hidden": selected ? undefined : true, inert: selected ? undefined : "" },
                React.createElement("div", { className: "hero-invitation-preview home-design-preview" },
                    React.createElement(TemplateShowcasePhone, { template: tpl, eager: true, waitForPoster: selected, onReadyChange: onReadyChange, onOpenDemo: selected ? openInviteTab : undefined })));
        })),
        React.createElement("figcaption", null,
            React.createElement("span", null, current.name),
            React.createElement("button", { className: "text-action", onClick: () => openInviteTab(current), "aria-label": "View featured " + current.name + " demo" },
                "View this invitation ",
                React.createElement("span", { "aria-hidden": "true" }, "\u2197"))),
        templates.length > 1 && React.createElement("div", { className: "hero-invitation-controls" },
            React.createElement("button", { type: "button", onClick: () => move(-1), "aria-label": "Previous invitation" }, "\u2190"),
            React.createElement("span", { "aria-label": "Design " + (index + 1) + " of " + templates.length },
                index + 1,
                " / ",
                templates.length),
            React.createElement("button", { type: "button", onClick: () => move(1), "aria-label": "Next invitation" }, "\u2192")));
}
function storefrontPreviewSrc(template) {
    return templateCardPoster(template).src;
}
function storefrontTemplatePrice(template) {
    return TemplateCatalog.pricingReady !== false && Number.isFinite(template.price)
        ? '₹' + template.price.toLocaleString('en-IN') : 'Price unavailable';
}
function InvitationPoster({ template, announce = false }) {
    const poster = templateCardPoster(template);
    const [result, setResult] = React.useState(null);
    const state = result?.source === poster.src ? result.state : '';
    const hasImage = poster.src && state !== 'failed';
    const image = React.useRef(null);
    React.useLayoutEffect(() => {
        if (hasImage)
            return window.EverafterLoading?.watchPoster?.(image.current, () => setResult({ source: poster.src, state: 'failed' }));
    }, [poster.src, hasImage]);
    const markPath = '/wedding-invitations/uploads/builder-templates/shared/everafter-mark.png';
    const mark = window.EA_APP?.brandMark || (window.EA_APP?.path ? window.EA_APP.path(markPath) : markPath);
    return React.createElement("span", { className: "invitation-poster" },
        hasImage && React.createElement("img", { ref: image, src: poster.src, srcSet: poster.srcSet, sizes: "(max-width: 640px) 180px, 240px", alt: "", width: "400", height: "866", loading: "lazy", decoding: "async", "data-loaded": state === 'loaded', onLoad: () => setResult({ source: poster.src, state: 'loaded' }), onError: () => setResult({ source: poster.src, state: 'failed' }) }),
        hasImage && state !== 'loaded' && React.createElement("span", { className: "invitation-poster-placeholder invitation-poster-progress", role: announce ? 'status' : undefined, "aria-hidden": announce ? undefined : true },
            React.createElement("span", { className: "ea-loading-mark", "aria-hidden": "true" }),
            " ",
            React.createElement("small", null, "Loading preview\u2026")),
        !hasImage && React.createElement("span", { className: "invitation-poster-placeholder", "aria-hidden": "true" },
            React.createElement("img", { src: mark, alt: "", width: "72", height: "72", loading: "lazy" }),
            React.createElement("span", null, "Everafter"),
            React.createElement("small", null, "Explore this invitation")));
}
function createInvitationRailController(element, onChange, win = window, doc = document) {
    let frame = null, lastTime = null, rampTime = 0, travelPosition = null, initializedSpan = 0, finiteOffset = null, idleTimer = null;
    let destroyed = false, manual = false, keyboardFocused = false, pointerFocus = false, touchCount = 0, pageHidden = false, lastState = '';
    const pointers = new Set();
    const motion = win.matchMedia?.('(prefers-reduced-motion: reduce)'), connection = win.navigator?.connection;
    const stop = () => { if (frame !== null)
        win.cancelAnimationFrame(frame); frame = null; lastTime = null; rampTime = 0; travelPosition = null; };
    const clearIdle = () => { if (idleTimer !== null)
        win.clearTimeout(idleTimer); idleTimer = null; };
    const maximum = () => Math.max(0, element.scrollWidth - element.clientWidth);
    const automatic = () => !motion?.matches && !connection?.saveData;
    const original = () => element.querySelector('[data-rail-cycle="original"]');
    const cycleSpan = () => original()?.offsetWidth || 0;
    const phase = (position, span) => span ? ((position % span) + span) % span : 0;
    const holding = () => pointers.size > 0 || touchCount > 0;
    const visible = () => {
        const rect = element.getBoundingClientRect();
        return element.isConnected !== false && !doc.hidden && !pageHidden && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < win.innerHeight && rect.right > 0 && rect.left < win.innerWidth;
    };
    const place = position => { travelPosition = position; element.scrollLeft = position; };
    const normalize = () => {
        const span = cycleSpan();
        if (span && element.querySelectorAll('[data-rail-cycle]').length === 3)
            place(span + phase(element.scrollLeft, span));
    };
    const settle = () => {
        clearIdle();
        if (destroyed || !manual || holding() || !automatic() || !visible())
            return;
        idleTimer = win.setTimeout(() => {
            idleTimer = null;
            if (destroyed || holding())
                return;
            manual = false;
            if (!keyboardFocused)
                normalize();
            refresh();
        }, 2500);
    };
    const refresh = () => {
        if (destroyed)
            return;
        if (doc.hidden || pageHidden || !automatic()) {
            clearIdle();
            pointers.clear();
            touchCount = 0;
            manual = false;
        }
        const span = cycleSpan(), copies = element.querySelectorAll('[data-rail-cycle]').length;
        const looping = automatic() && span > element.clientWidth + 2 && (original()?.querySelectorAll('[data-invitation-card]').length || 0) > 1;
        const ready = looping && copies === 3;
        if (ready && initializedSpan !== span) {
            const logicalPosition = initializedSpan ? phase(travelPosition === null ? element.scrollLeft : travelPosition, initializedSpan) / initializedSpan * span : phase(element.scrollLeft, span);
            initializedSpan = span;
            finiteOffset = null;
            lastTime = null;
            rampTime = 0;
            place(span + logicalPosition);
        }
        else if (!looping && copies === 3 && finiteOffset === null)
            finiteOffset = phase(element.scrollLeft, span);
        else if (copies === 1 && initializedSpan) {
            element.scrollLeft = Math.min(maximum(), finiteOffset === null ? phase(element.scrollLeft, initializedSpan) : finiteOffset);
            initializedSpan = 0;
            finiteOffset = null;
        }
        const paused = keyboardFocused || manual || holding();
        const state = { paused, automatic: automatic(), looping, canPrevious: element.scrollLeft > 2, canNext: element.scrollLeft < maximum() - 2 };
        const signature = JSON.stringify(state);
        if (signature !== lastState) {
            lastState = signature;
            onChange(state);
        }
        if (!ready || !visible()) {
            stop();
            clearIdle();
            return;
        }
        if (manual && !holding() && idleTimer === null)
            settle();
        if (paused) {
            stop();
            return;
        }
        if (frame === null)
            frame = win.requestAnimationFrame(time => {
                frame = null;
                if (destroyed)
                    return;
                const elapsed = lastTime === null ? 0 : Math.min(50, Math.max(0, time - lastTime));
                lastTime = time;
                const rampEnd = Math.min(600, rampTime + elapsed);
                const motionTime = (rampEnd * rampEnd - rampTime * rampTime) / 1200 + elapsed - (rampEnd - rampTime);
                rampTime = rampEnd;
                const pixelsPerSecond = win.innerWidth <= 640 ? 11200 / 300 : 15120 / 300;
                if (travelPosition === null)
                    travelPosition = element.scrollLeft;
                travelPosition += motionTime * pixelsPerSecond / 1000;
                if (travelPosition >= span * 2)
                    travelPosition -= span;
                element.scrollLeft = travelPosition;
                refresh();
            });
    };
    const pause = () => { manual = true; clearIdle(); refresh(); };
    const resume = () => { if (holding())
        return; manual = false; clearIdle(); if (!keyboardFocused)
        normalize(); refresh(); };
    const pointerDown = event => { pointerFocus = true; keyboardFocused = false; pointers.add(event.pointerId ?? 'pointer'); pause(); };
    const pointerEnd = event => { if (!pointers.delete(event.pointerId ?? 'pointer'))
        return; refresh(); };
    const touchStart = event => { pointerFocus = true; keyboardFocused = false; touchCount = event.touches?.length || 1; pause(); };
    const touchEnd = event => { if (!touchCount)
        return; touchCount = event.touches?.length || 0; refresh(); };
    const scroll = () => { if (manual && !holding())
        settle(); refresh(); };
    const key = event => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', ' ', 'Enter', 'Tab'].includes(event.key)) {
        pointerFocus = false;
        keyboardFocused = true;
        refresh();
    } };
    const focusIn = event => {
        keyboardFocused = !pointerFocus;
        try {
            if (event.target?.matches)
                keyboardFocused = event.target.matches(':focus-visible');
        }
        catch (_) { }
        refresh();
    };
    const focusOut = event => { if (event.relatedTarget && element.contains(event.relatedTarget))
        return; keyboardFocused = false; pointerFocus = false; if (!manual && !holding())
        normalize(); refresh(); };
    const wheel = event => { const x = Math.abs(event.deltaX || 0), y = Math.abs(event.deltaY || 0); if (x > y || (event.shiftKey && x + y > 0))
        pause(); };
    const hide = () => { pageHidden = true; refresh(); }, show = () => { pageHidden = false; refresh(); };
    const observer = win.IntersectionObserver ? new win.IntersectionObserver(refresh) : null;
    const resizeObserver = win.ResizeObserver ? new win.ResizeObserver(refresh) : null;
    observer?.observe(element);
    resizeObserver?.observe(element);
    element.addEventListener('scroll', scroll, { passive: true });
    element.addEventListener('pointerdown', pointerDown, { passive: true });
    element.addEventListener('touchstart', touchStart, { passive: true });
    element.addEventListener('wheel', wheel, { passive: true });
    element.addEventListener('keydown', key);
    element.addEventListener('focusin', focusIn);
    element.addEventListener('focusout', focusOut);
    for (const name of ['pointerup', 'pointercancel'])
        win.addEventListener(name, pointerEnd, { passive: true });
    for (const name of ['touchend', 'touchcancel'])
        win.addEventListener(name, touchEnd, { passive: true });
    win.addEventListener('scroll', refresh, { passive: true, capture: true });
    win.addEventListener('resize', refresh, { passive: true });
    win.addEventListener('pagehide', hide);
    win.addEventListener('pageshow', show);
    doc.addEventListener('visibilitychange', refresh);
    motion?.addEventListener?.('change', refresh);
    connection?.addEventListener?.('change', refresh);
    refresh();
    return { refresh, pause, resume,
        move(amount) { pause(); element.scrollTo({ left: Math.max(0, Math.min(maximum(), element.scrollLeft + amount * 220)), behavior: automatic() ? 'smooth' : 'auto' }); refresh(); },
        destroy() {
            destroyed = true;
            stop();
            clearIdle();
            pointers.clear();
            observer?.disconnect();
            resizeObserver?.disconnect();
            element.removeEventListener('scroll', scroll);
            element.removeEventListener('pointerdown', pointerDown);
            element.removeEventListener('touchstart', touchStart);
            element.removeEventListener('wheel', wheel);
            element.removeEventListener('keydown', key);
            element.removeEventListener('focusin', focusIn);
            element.removeEventListener('focusout', focusOut);
            for (const name of ['pointerup', 'pointercancel'])
                win.removeEventListener(name, pointerEnd);
            for (const name of ['touchend', 'touchcancel'])
                win.removeEventListener(name, touchEnd);
            win.removeEventListener('scroll', refresh, { capture: true });
            win.removeEventListener('resize', refresh);
            win.removeEventListener('pagehide', hide);
            win.removeEventListener('pageshow', show);
            doc.removeEventListener('visibilitychange', refresh);
            motion?.removeEventListener?.('change', refresh);
            connection?.removeEventListener?.('change', refresh);
        }
    };
}
function InvitationRail({ templates, openInviteTab }) {
    const railRef = React.useRef(null), controllerRef = React.useRef(null);
    const [state, setState] = React.useState({ paused: false, automatic: false, looping: false, canPrevious: false, canNext: false });
    React.useEffect(() => {
        if (!railRef.current)
            return;
        const controller = createInvitationRailController(railRef.current, setState);
        controllerRef.current = controller;
        return () => { controller.destroy(); controllerRef.current = null; };
    }, [templates]);
    React.useEffect(() => { controllerRef.current?.refresh(); }, [state.looping]);
    if (!templates.length)
        return null;
    const copies = state.looping ? ['before', 'original', 'after'] : ['original'];
    const openClone = event => {
        const card = event.target.closest('[data-invitation-clone]');
        if (!card || !railRef.current?.contains(card))
            return;
        const template = templates.find(item => item.id === card.dataset.invitationClone);
        if (template)
            openInviteTab(template);
    };
    return React.createElement("div", { className: "invitation-collection" },
        React.createElement("div", { className: "invitation-rail", ref: railRef, "data-looping": state.looping ? 'true' : 'false', role: "region", "aria-label": "Wedding invitation collection", "aria-roledescription": "carousel", tabIndex: 0, onClick: openClone }, copies.map(copy => React.createElement("div", { className: "invitation-rail-cycle", "data-rail-cycle": copy, key: copy, "aria-hidden": copy === 'original' ? undefined : true }, templates.map((tpl, index) => React.createElement("article", { "data-invitation-card": true, className: 'invitation-rail-card' + (index % 2 ? ' is-lowered' : ''), key: tpl.id }, copy === 'original' ? React.createElement("button", { type: "button", className: "invitation-portrait", "aria-label": 'View ' + tpl.name + ' demo', onClick: () => openInviteTab(tpl) },
            React.createElement(InvitationPoster, { template: tpl }),
            React.createElement("span", null, tpl.name))
            : React.createElement("div", { className: "invitation-portrait", "data-invitation-clone": tpl.id },
                React.createElement(InvitationPoster, { template: tpl }),
                React.createElement("span", null, tpl.name))))))));
}
function TemplateShowcase({ goTo, openInviteTab }) {
    const available = TemplateCatalog.list('demo'), weddingDesigns = available.filter(tpl => templateMatchesCategory(tpl, 'shaadi'));
    const preferred = ['sargam', 'ivory-reverie', 'patjhad', 'lilac-vows', 'royal-pichwai', 'amethyst'];
    const featured = [...preferred.map(id => weddingDesigns.find(tpl => tpl.id === id)).filter(Boolean), ...weddingDesigns.filter(tpl => !preferred.includes(tpl.id))];
    const minPrice = processStartingPrice();
    return React.createElement("section", { id: "templates-showcase", className: "landing-designs landing-carousel landing-section", "aria-labelledby": "featured-designs-heading" },
        React.createElement("div", { className: "wrap collection-heading" },
            React.createElement("h2", { id: "featured-designs-heading", "data-reading": "words" }, landingWords((weddingDesigns.length ? weddingDesigns.length + ' डिज़ाइन।' : 'डिजिटल वेडिंग इनविटेशन।') + ' ढूँढिए वही जो आपकी शादी जैसा लगे।')),
            React.createElement("p", { className: "collection-introduction", "data-reading": "copy" }, "किसी भी इनविटेशन को खोलकर उसका आर्टवर्क, म्यूज़िक और खास लम्हे देखिए।")),
        React.createElement(InvitationRail, { templates: featured, openInviteTab: openInviteTab }),
        !weddingDesigns.length && React.createElement("div", { className: "wrap" },
            React.createElement("p", { className: "invitation-collection-empty" }, "वेडिंग डिज़ाइन प्रीव्यू अभी उपलब्ध नहीं हैं। आपके सेव किए हुए इनविटेशन आपके डैशबोर्ड में सुरक्षित हैं।")),
        React.createElement("div", { className: "wrap collection-footer" },
            React.createElement("button", { type: "button", className: "btn btn-ghost", onClick: () => goTo('gallery') }, "पूरा कलेक्शन देखिए"),
            React.createElement("p", null, Number.isFinite(minPrice) ? 'फ्री में पर्सनलाइज़ कीजिए। पब्लिश करें \u20b9' + minPrice.toLocaleString('en-IN') + ' से।' : storefrontPriceUnavailableCopy())));
}
function StorefrontStats() {
    const designs = TemplateCatalog.list('demo').filter(tpl => templateMatchesCategory(tpl, 'shaadi')).length;
    const list = React.useRef(null);
    const [progress, setProgress] = React.useState(1);
    React.useLayoutEffect(() => {
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const connection = navigator.connection;
        if (motion.matches || connection?.saveData || !window.IntersectionObserver)
            return;
        let frame = null, started = null, finished = false;
        const observer = new IntersectionObserver(entries => {
            if (finished || !entries.some(entry => entry.isIntersecting))
                return;
            observer.disconnect();
            frame = requestAnimationFrame(tick);
        }, { threshold: 0.15 });
        function finish() {
            finished = true;
            observer.disconnect();
            cancelAnimationFrame(frame);
            setProgress(1);
        }
        function tick(now) {
            if (started === null)
                started = now;
            const elapsed = Math.min(1, (now - started) / 1200);
            if (elapsed === 1)
                return finish();
            setProgress(1 - (1 - elapsed) ** 3);
            frame = requestAnimationFrame(tick);
        }
        const preferences = () => { if (motion.matches || connection?.saveData)
            finish(); };
        setProgress(0);
        observer.observe(list.current);
        motion.addEventListener('change', preferences);
        connection?.addEventListener?.('change', preferences);
        return () => {
            finished = true;
            observer.disconnect();
            cancelAnimationFrame(frame);
            motion.removeEventListener('change', preferences);
            connection?.removeEventListener?.('change', preferences);
        };
    }, []);
    const views = Math.floor(10000 * progress);
    const stats = [
        ['ग्राहक', '100+', Math.floor(100 * progress) + '+'],
        ['इंस्टाग्राम व्यूज़', '10K+', (views >= 1000 ? Math.floor(views / 100) / 10 + 'K' : views) + '+'],
        ['वेडिंग डिज़ाइन', designs, Math.floor(designs * progress)]
    ];
    return React.createElement("section", { className: "store-stats wrap", "aria-label": "स्टूडियो आँकड़ों में" },
        React.createElement("dl", { ref: list }, stats.map(([label, total, current]) => React.createElement("div", { key: label },
            React.createElement("dt", null, label),
            React.createElement("dd", null,
                React.createElement("span", { className: "store-stat-total" }, total),
                React.createElement("span", { className: "store-stat-current", "aria-hidden": "true" }, current))))));
}
function FeaturedInvitations({ goTo, openInviteTab }) {
    const [expanded, setExpanded] = React.useState(() => window.history?.state?.eaShowAllDesigns === true);
    function toggleCollection() {
        window.history.replaceState({ ...window.history.state, eaShowAllDesigns: !expanded }, '');
        setExpanded(!expanded);
        if (expanded)
            document.getElementById('featured-invitations-heading')?.scrollIntoView({ block: 'center' });
    }
    const available = TemplateCatalog.list("demo");
    const weddingDesigns = available.filter(tpl => templateMatchesCategory(tpl, "shaadi"));
    const preferred = ["sargam", "patjhad", "royal-pichwai", "amethyst", "ivory-reverie", "lilac-vows", "haveli-dusk", "moonlit-mehfil"];
    const ordered = [...preferred.map(id => weddingDesigns.find(tpl => tpl.id === id)).filter(Boolean), ...weddingDesigns.filter(tpl => !preferred.includes(tpl.id))];
    const featured = expanded ? ordered : ordered.slice(0, 8);
    const browse = window.EA_APP.path('/templates?occasion=shaadi');
    const minPrice = processStartingPrice();
    return React.createElement("section", { id: "featured-invitations", className: "landing-designs landing-featured landing-section", "aria-labelledby": "featured-invitations-heading" },
        React.createElement("div", { className: "wrap" },
            React.createElement("div", { className: "store-section-rule" },
                React.createElement("span", null, "The collection"),
                React.createElement("span", null, "Personalise your invitation")),
            React.createElement("div", { className: "landing-section-heading" },
                React.createElement("h2", { id: "featured-invitations-heading", "data-reading": "words" },
                    landingWords("Wedding invitations"),
                    " ",
                    React.createElement("small", { className: "collection-total" }, weddingDesigns.length)),
                React.createElement("a", { className: "btn btn-ghost landing-browse-all", href: browse },
                    "View all designs ",
                    React.createElement("span", { "aria-hidden": "true" }, "\u2192"))),
            !featured.length && React.createElement("p", { className: "invitation-collection-empty" }, "Wedding design previews are temporarily unavailable. Your saved invitations remain in your dashboard."),
            React.createElement("div", { className: "home-design-grid", id: "home-wedding-designs" }, featured.map(tpl => React.createElement("article", { className: "home-design-card", id: "featured-invitation-" + tpl.id, key: tpl.id, "aria-labelledby": "featured-invitation-title-" + tpl.id },
                React.createElement("div", { className: "home-design-preview" },
                    React.createElement(TemplateShowcasePhone, { template: tpl, onOpenDemo: openInviteTab })),
                React.createElement("div", { className: "home-design-details" },
                    React.createElement("div", { className: "home-design-title" },
                        React.createElement("h3", { id: "featured-invitation-title-" + tpl.id }, tpl.name),
                        React.createElement("span", { className: "home-design-price" },
                            storefrontTemplatePrice(tpl),
                            TemplateCatalog.pricingReady !== false && React.createElement("small", null, "One-time to publish"))),
                    React.createElement("p", null, tpl.style),
                    React.createElement("div", { className: "home-design-actions" },
                        TemplateCatalog.canCreate(tpl.id) && React.createElement("button", { className: "btn btn-primary", onClick: () => goTo("builder", { template: tpl, projectId: null }), "aria-label": "Personalise " + tpl.name },
                            "Personalise ",
                            React.createElement("span", { className: "action-arrow", "aria-hidden": "true" }, "\u2192")),
                        React.createElement("button", { className: "btn btn-ghost", onClick: () => openInviteTab(tpl), "aria-label": "View " + tpl.name + " demo" },
                            "View demo ",
                            React.createElement("span", { className: "action-arrow", "aria-hidden": "true" }, "\u2197"))))))),
            React.createElement("div", { className: "store-browse" },
                ordered.length > 8 && React.createElement("button", { type: "button", className: "btn btn-ghost", "aria-controls": "home-wedding-designs", "aria-expanded": expanded, onClick: toggleCollection }, expanded ? 'Show fewer designs' : 'Show all ' + ordered.length + ' wedding designs'),
                available.some(tpl => tpl.id === 'save-the-date') && React.createElement("a", { className: "store-link", href: window.EA_APP.path('/templates/save-the-date') }, "Explore Save the Date")),
            React.createElement("div", { className: "landing-collection-cta" },
                React.createElement("div", null,
                    React.createElement("p", { className: "collection-cta-title" }, "Make an invitation your own."),
                    React.createElement("p", null, Number.isFinite(minPrice) ? `From ₹${minPrice.toLocaleString("en-IN")} · One-time to publish` : storefrontPriceUnavailableCopy())),
                React.createElement("a", { className: "btn btn-primary", href: window.EA_APP.path('/builder') },
                    "Start designing ",
                    React.createElement("span", { "aria-hidden": "true" }, "\u2192")))));
}
function createLandingProcessController(element, onActive, win = window, doc = document, onMotion = () => { }) {
    let frame = null, destroyed = false, pageHidden = false, current = -1;
    const steps = Array.from(element.querySelectorAll('[data-process-step]'));
    const stage = element.querySelector?.('.process-stage');
    const stepFlow = element.querySelector?.('.process-steps');
    const titles = steps.map(step => step.querySelector?.('.process-step-title'));
    const bodies = steps.map(step => step.querySelector?.('.process-step-body'));
    const origins = Array.from(element.querySelectorAll('[data-process-origin]'));
    const copies = steps.map(step => step.querySelector?.('.process-step-copy') || step);
    const mobileArt = steps.map(step => step.querySelector?.('.process-mobile-art'));
    const scenes = Array.from(element.querySelectorAll('.process-scene'));
    const header = doc.querySelector?.('.nav');
    const motion = win.matchMedia?.('(prefers-reduced-motion: reduce)'), connection = win.navigator?.connection;
    const sceneProperties = ['--process-opacity', '--process-y', '--process-scale', '--process-blur', '--process-visibility'];
    const sceneStates = [];
    const clamp = value => Math.max(0, Math.min(1, value));
    let stackState = '', titleTops = [], titleHeights = [], reading = null;
    const setReading = value => {
        if (reading === value)
            return;
        reading = value;
        element.setAttribute('data-process-reading', String(value));
    };
    const setStack = (enabled, top = 0, heights = [], cardHeights = []) => {
        let offset = top;
        const positions = heights.map(height => { const value = offset; offset += height; return value; });
        const signature = enabled ? top + ':' + heights.join(',') + ':' + cardHeights.join(',') : 'off';
        if (signature === stackState)
            return;
        stackState = signature;
        titleTops = enabled ? positions : [];
        titleHeights = enabled ? heights : [];
        if (!enabled)
            setReading(false);
        element.setAttribute('data-process-stack', enabled ? 'cards' : 'false');
        steps.forEach((step, index) => {
            if (enabled) {
                step.style.setProperty('--process-title-top', positions[index] + 'px');
                step.style.setProperty('--process-card-height', cardHeights[index] + 'px');
                step.style.setProperty('--process-body-clearance', Math.max((header?.offsetHeight || 64) + 12, positions[index]) + heights[index] + 12 + 'px');
            }
            else {
                step.style.removeProperty('--process-title-top');
                step.style.removeProperty('--process-card-height');
                step.style.removeProperty('--process-body-clearance');
            }
        });
    };
    const measureStack = stageRect => {
        if ((stageRect?.width > 0 && stageRect?.height > 0) || motion?.matches || connection?.saveData) {
            setStack(false);
            return;
        }
        const heights = titles.map(title => { const rect = title?.getBoundingClientRect(); return rect?.width > 0 ? Math.ceil(rect.height) : 0; });
        const top = Math.ceil((header?.offsetHeight || 64) + 12);
        const natural = bodies.map((body, index) => heights[index] + Math.ceil(body?.getBoundingClientRect().height || 0) + 2);
        let prefix = 0;
        const offsets = heights.map(height => { const result = prefix; prefix += height; return result; });
        const span = Math.max(...natural.map((height, index) => height + offsets[index]));
        const fits = heights.length > 0 && heights.every(height => height > 0) && natural.every((height, index) => height > heights[index] + 2) && win.innerHeight >= 500 && top + prefix <= win.innerHeight - 160;
        setStack(fits, top, heights, offsets.map(offset => span - offset));
        if (fits) {
            const bottom = stepFlow?.getBoundingClientRect().bottom;
            const first = origins[0]?.getBoundingClientRect();
            setReading(Boolean(first && first.top <= top && bottom > top));
        }
    };
    const paintScenes = (next, stageRect, centers, animated) => {
        let lower = next, upper = next, mix = 0;
        const focalPoint = stageRect ? stageRect.top + stageRect.height / 2 : 0;
        if (animated) {
            for (let index = 0; index < centers.length - 1; index++) {
                if (centers[index] <= focalPoint && centers[index + 1] >= focalPoint && centers[index + 1] > centers[index]) {
                    lower = index;
                    upper = index + 1;
                    mix = clamp(((focalPoint - centers[index]) / (centers[index + 1] - centers[index]) - .35) / .30);
                    break;
                }
            }
        }
        const edgeDistance = animated ? Math.min(200, stageRect.height * .5) : 1;
        const entry = animated ? clamp((win.innerHeight - stageRect.top) / edgeDistance) : 1;
        const exit = animated ? clamp(stageRect.bottom / edgeDistance) : 1;
        scenes.forEach((scene, index) => {
            const weight = lower === upper ? Number(index === next) : index === lower ? 1 - mix : index === upper ? mix : 0;
            const opacity = weight * Math.min(entry, exit);
            const outgoing = index < upper || centers[index] < focalPoint;
            const displacement = animated ? (outgoing ? -20 : 30) * (1 - weight) + 30 * (1 - entry) - 20 * (1 - exit) : 0;
            const scale = animated && !outgoing ? 1 - .03 * (1 - opacity) : 1;
            const blur = animated ? 6 * (1 - opacity) : 0;
            const values = [opacity.toFixed(4), displacement.toFixed(3) + 'px', scale.toFixed(4), blur.toFixed(3) + 'px', opacity > .001 ? 'visible' : 'hidden'];
            const signature = values.join('|');
            if (sceneStates[index] === signature)
                return;
            sceneStates[index] = signature;
            sceneProperties.forEach((property, propertyIndex) => scene.style.setProperty(property, values[propertyIndex]));
        });
    };
    let motionState = null;
    const setMotion = value => { if (motionState !== value) {
        motionState = value;
        onMotion(value);
    } };
    const inView = rect => Boolean(rect?.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < win.innerHeight);
    const measure = () => {
        frame = null;
        if (destroyed)
            return;
        if (doc.hidden || pageHidden) {
            setMotion(false);
            return;
        }
        let next = 0;
        const stageRect = stage?.getBoundingClientRect();
        measureStack(stageRect);
        const centers = [];
        let nearest = Infinity;
        if (inView(stageRect)) {
            const focalPoint = stageRect.top + stageRect.height / 2;
            copies.forEach((copy, index) => {
                const rect = copy.getBoundingClientRect();
                const title = titles[index]?.getBoundingClientRect();
                const readingTop = title?.height > 0 ? Math.min(title.top, rect.top) : rect.top;
                centers[index] = (readingTop + rect.bottom) / 2;
                if (!(rect.height > 0))
                    return;
                const distance = Math.abs(centers[index] - focalPoint);
                if (distance < nearest) {
                    nearest = distance;
                    next = index;
                }
            });
        }
        if (nearest === Infinity)
            bodies.forEach((body, index) => {
                const rect = body?.getBoundingClientRect(), title = titles[index]?.getBoundingClientRect();
                if (!(rect?.width > 0 && title?.height > 0))
                    return;
                const threshold = Math.max(titleTops[index] ?? 0, win.innerHeight * .45);
                const origin = origins[index]?.getBoundingClientRect();
                if ((origin ? origin.top : rect.top - title.height) <= threshold + 8)
                    next = index;
            });
        if (next !== current) {
            current = next;
            onActive(next);
        }
        paintScenes(next, stageRect, centers, inView(stageRect) && !motion?.matches && !connection?.saveData);
        const artRect = inView(stageRect) ? stageRect : mobileArt[next]?.getBoundingClientRect();
        setMotion(inView(artRect) && !motion?.matches && !connection?.saveData);
    };
    const refresh = () => {
        if (destroyed)
            return;
        if (doc.hidden || pageHidden) {
            if (frame !== null)
                win.cancelAnimationFrame(frame);
            frame = null;
            setMotion(false);
            paintScenes(Math.max(0, current), null, [], false);
            return;
        }
        if (motion?.matches || connection?.saveData) {
            setMotion(false);
            setStack(false);
            paintScenes(Math.max(0, current), null, [], false);
        }
        if (frame === null)
            frame = win.requestAnimationFrame(measure);
    };
    const revealFocusedControl = event => {
        const target = event.target, step = target?.closest?.('[data-process-step]');
        const index = steps.indexOf(step);
        if (destroyed || doc.hidden || pageHidden || index < 0 || !target.matches?.(':focus-visible') || element.getAttribute('data-process-stack') !== 'cards')
            return;
        const top = Math.max((header?.offsetHeight || 64) + 12, titleTops[index]) + titleHeights[index] + 12, bottom = win.innerHeight - 24;
        const rect = target.getBoundingClientRect();
        if (!(rect.width > 0 && rect.height > 0) || !(bottom > top))
            return;
        const unobscured = rect.top >= top && rect.bottom <= bottom && rect.left >= 0 && rect.right <= win.innerWidth && (!doc.elementFromPoint || [rect.top + 1, rect.top + rect.height / 2, rect.bottom - 1].every(y => {
            const hit = doc.elementFromPoint(rect.left + rect.width / 2, y);
            return hit === target || target.contains?.(hit);
        }));
        if (unobscured)
            return;
        const origin = origins[index]?.getBoundingClientRect();
        const card = steps[index].getBoundingClientRect();
        const naturalTop = origin ? origin.top + rect.top - card.top : rect.top;
        const destination = (win.scrollY || 0) + naturalTop - top;
        if (!Number.isFinite(destination))
            return;
        win.scrollTo?.({ top: Math.max(0, destination), left: win.scrollX || 0, behavior: 'instant' });
        refresh();
    };
    element.addEventListener?.('focusin', revealFocusedControl);
    win.addEventListener('scroll', refresh, { passive: true });
    win.addEventListener('resize', refresh, { passive: true });
    const hide = () => { pageHidden = true; refresh(); };
    const show = () => { pageHidden = false; refresh(); };
    win.addEventListener('pagehide', hide);
    win.addEventListener('pageshow', show);
    doc.addEventListener('visibilitychange', refresh);
    motion?.addEventListener?.('change', refresh);
    connection?.addEventListener?.('change', refresh);
    const resizeObserver = win.ResizeObserver ? new win.ResizeObserver(refresh) : null;
    [...titles, ...bodies, ...copies, ...mobileArt, header].filter(Boolean).forEach(target => resizeObserver?.observe(target));
    measure();
    return { refresh, destroy() { destroyed = true; if (frame !== null)
            win.cancelAnimationFrame(frame); resizeObserver?.disconnect(); setStack(false); element.removeAttribute('data-process-stack'); element.removeAttribute('data-process-reading'); element.removeEventListener?.('focusin', revealFocusedControl); scenes.forEach(scene => sceneProperties.forEach(property => scene.style.removeProperty(property))); win.removeEventListener('scroll', refresh); win.removeEventListener('resize', refresh); win.removeEventListener('pagehide', hide); win.removeEventListener('pageshow', show); doc.removeEventListener('visibilitychange', refresh); motion?.removeEventListener?.('change', refresh); connection?.removeEventListener?.('change', refresh); } };
}
const PROCESS_EXAMPLE = Object.freeze({
    couple: 'Jenny & Priyansh', date: '20 February 2027', venue: 'Jaipur, Rajasthan',
    guest: 'Shaurya', guests: 2, reply: 'It opens beautifully!',
    photo: 'builder-templates/Sargam/assets/gallery-garden.webp',
    detailPhoto: 'builder-templates/Sargam/assets/gallery-hands.webp',
    cover: 'builder-templates/Sargam/assets/folio-cover.webp'
});
const PROCESS_EXAMPLE_DURATIONS = Object.freeze([0, 4800, 4500]);
function createProcessExampleController(onChange, win = window, doc = document) {
    const elapsed = [0, 0, 0], motion = win.matchMedia?.('(prefers-reduced-motion: reduce)'), connection = win.navigator?.connection;
    let step = 0, visible = false, pageHidden = false, timer = null, startedAt = null, destroyed = false, signature = '';
    const now = () => win.performance?.now?.() ?? Date.now();
    const staticMode = () => Boolean(motion?.matches || connection?.saveData);
    const stop = () => {
        if (timer !== null)
            win.clearTimeout(timer);
        timer = null;
        if (startedAt !== null)
            elapsed[step] = Math.min(PROCESS_EXAMPLE_DURATIONS[step], elapsed[step] + Math.max(0, now() - startedAt));
        startedAt = null;
    };
    const refresh = () => {
        if (destroyed)
            return;
        stop();
        const fixed = staticMode();
        if (fixed)
            PROCESS_EXAMPLE_DURATIONS.forEach((duration, index) => { elapsed[index] = duration; });
        const running = !fixed && visible && !doc.hidden && !pageHidden && elapsed[step] < PROCESS_EXAMPLE_DURATIONS[step];
        const state = { step, elapsed: elapsed.slice(), static: fixed, running };
        const nextSignature = JSON.stringify(state);
        if (signature !== nextSignature) {
            signature = nextSignature;
            onChange(state);
        }
        if (running) {
            startedAt = now();
            timer = win.setTimeout(refresh, Math.min(100, PROCESS_EXAMPLE_DURATIONS[step] - elapsed[step]));
        }
    };
    const hide = () => { pageHidden = true; refresh(); }, show = () => { pageHidden = false; refresh(); };
    doc.addEventListener('visibilitychange', refresh);
    win.addEventListener('pagehide', hide);
    win.addEventListener('pageshow', show);
    motion?.addEventListener?.('change', refresh);
    connection?.addEventListener?.('change', refresh);
    refresh();
    return {
        setView(next, isVisible) { if (destroyed || !Number.isInteger(next) || next < 0 || next >= elapsed.length)
            return; stop(); step = next; visible = Boolean(isVisible); refresh(); },
        replay(index = step) { if (destroyed || staticMode() || !Number.isInteger(index) || index < 0 || index >= elapsed.length)
            return; stop(); elapsed[index] = 0; refresh(); },
        destroy() { if (destroyed)
            return; stop(); destroyed = true; doc.removeEventListener('visibilitychange', refresh); win.removeEventListener('pagehide', hide); win.removeEventListener('pageshow', show); motion?.removeEventListener?.('change', refresh); connection?.removeEventListener?.('change', refresh); }
    };
}
function processExampleText(value, time, start, end) {
    return value.slice(0, Math.floor(value.length * Math.max(0, Math.min(1, (time - start) / (end - start)))));
}
function storefrontWeddingBuilders() {
    return TemplateCatalog.list('builder').filter(template => templateMatchesCategory(template, 'shaadi'));
}
function storefrontPriceUnavailableCopy() {
    if (TemplateCatalog.pricingReady === false)
        return 'Current prices are unavailable. You can still explore and edit a design.';
    return storefrontWeddingBuilders().length
        ? 'The starting price is unavailable. You can still explore and edit a design.'
        : 'New wedding designs are temporarily unavailable. Your saved invitations remain in your dashboard.';
}
function processStartingPrice() {
    if (TemplateCatalog.pricingReady === false)
        return null;
    const available = storefrontWeddingBuilders();
    if (!available.length)
        return null;
    if (Number.isSafeInteger(TemplateCatalog.minimumPricePaise))
        return TemplateCatalog.minimumPricePaise / 100;
    if (window.EA_UI_PREVIEW !== true)
        return null;
    const prices = available.map(template => template.price).filter(price => Number.isFinite(price) && price > 0);
    return prices.length ? Math.min(...prices) : null;
}
function InvitationProcessVisual({ step, elapsed = PROCESS_EXAMPLE_DURATIONS[step], running = false, staticMode = false }) {
    const asset = name => window.EA_APP?.asset ? window.EA_APP.asset('/wedding-invitations/uploads/' + name) : window.EA_APP?.path ? window.EA_APP.path('/wedding-invitations/uploads/' + name) : '/wedding-invitations/uploads/' + name;
    const available = TemplateCatalog.list('demo').filter(tpl => templateMatchesCategory(tpl, 'shaadi') && storefrontPreviewSrc(tpl));
    const covers = { 'sargam': 'Sargam/assets/folio-cover.webp', 'lilac-vows': 'Lilac Vows/assets/embroidered-cover.webp', 'ivory-reverie': 'Ivory Reverie/assets/lace-stationery.webp', 'woven-garden': 'The Woven Garden/assets/keepsake-book-cover.webp', 'patjhad': 'Patjhad/assets/letter.webp' };
    const preferred = ['sargam', 'lilac-vows', 'ivory-reverie', 'woven-garden', 'patjhad'];
    const selected = [...preferred.map(id => available.find(tpl => tpl.id === id)).filter(Boolean), ...available.filter(tpl => !preferred.includes(tpl.id))].slice(0, 5);
    const fan = selected.length === 5 ? [selected[3], selected[1], selected[0], selected[2], selected[4]] : selected;
    const minPrice = processStartingPrice(), sample = PROCESS_EXAMPLE;
    const names = processExampleText(sample.couple, elapsed, 250, 1100), date = processExampleText(sample.date, elapsed, 1150, 1750), venue = processExampleText(sample.venue, elapsed, 1800, 2400);
    const ready = elapsed >= 4200;
    return React.createElement("div", { className: 'invitation-process-art process-art-' + step, "data-example-static": staticMode ? 'true' : 'false', "data-example-running": running ? 'true' : 'false', "aria-hidden": "true" },
        step === 0 && React.createElement("div", { className: "process-choose" },
            React.createElement("div", { className: "process-paper-fan" }, fan.length ? fan.map((tpl, index) => {
                const slot = index - (fan.length - 1) / 2, depth = Math.abs(slot);
                const horizontal = Math.sign(slot) * (depth >= 1.5 ? 32.8545 : depth * 17.8727);
                return React.createElement("div", { key: tpl.id, className: 'process-fan-card' + (depth >= 1.5 ? ' process-fan-outer' : ''), style: { '--fan-x': horizontal + '%', '--fan-depth': depth, '--fan-scale': depth >= 1.5 ? .78 : depth ? .9 : 1, '--fan-angle': slot * 6 + 'deg', '--fan-delay': -index * 1.8 + 's', '--sheen-delay': index * .28 + 's', zIndex: 5 - Math.ceil(depth) } },
                    React.createElement("div", { className: "process-fan-surface" },
                        React.createElement("img", { src: covers[tpl.id] ? asset('builder-templates/' + covers[tpl.id]) : storefrontPreviewSrc(tpl), alt: "", loading: "lazy", decoding: "async", width: "145", height: "313" }),
                        React.createElement("span", { className: "process-fan-sheen" })));
            }) : React.createElement("span", { className: "process-fan-empty" }, "Everafter")),
            React.createElement("div", { className: "process-design-details" },
                React.createElement("p", null,
                    "Your invitation,",
                    React.createElement("br", { className: "process-details-break" }),
                    " your way."),
                React.createElement("div", { className: "process-design-columns" },
                    React.createElement("div", null,
                        React.createElement("h4", null, "Design"),
                        React.createElement("p", null, "Explore the wedding collection"),
                        React.createElement("strong", null, "Try free")),
                    React.createElement("div", null,
                        React.createElement("h4", null, "Details"),
                        React.createElement("p", null, "Your names, photos & music"),
                        React.createElement("strong", null, "Edit free")),
                    React.createElement("div", null,
                        React.createElement("h4", null, "Publish"),
                        React.createElement("p", null, "One personal link to share"),
                        React.createElement("strong", null, minPrice !== null ? React.createElement(React.Fragment, null,
                            "From ",
                            React.createElement("span", null, '\u20b9' + minPrice.toLocaleString('en-IN'))) : 'Unavailable'))),
                React.createElement("span", { className: "process-design-note" }, "One-time payment to publish. No subscription."))),
        step === 1 && React.createElement("div", { className: "process-builder-demo", "data-example-complete": ready ? 'true' : 'false' },
            React.createElement("div", { className: "process-editor" },
                React.createElement("div", { className: "process-editor-heading" },
                    React.createElement("span", null, "Your invitation"),
                    React.createElement("small", null, "Example")),
                React.createElement("div", { className: "process-editor-body" },
                    React.createElement("div", { className: 'process-demo-field' + (elapsed >= 250 && elapsed < 1100 ? ' is-filling' : '') },
                        React.createElement("span", null, "The happy couple"),
                        React.createElement("p", null, names || React.createElement("i", null, "Your names"))),
                    React.createElement("div", { className: 'process-demo-field' + (elapsed >= 1150 && elapsed < 1750 ? ' is-filling' : '') },
                        React.createElement("span", null, "Wedding date"),
                        React.createElement("p", null, date || React.createElement("i", null, "Choose your date"))),
                    React.createElement("div", { className: 'process-demo-field' + (elapsed >= 1800 && elapsed < 2400 ? ' is-filling' : '') },
                        React.createElement("span", null, "Venue"),
                        React.createElement("p", null, venue || React.createElement("i", null, "Add your venue"))),
                    React.createElement("div", { className: 'process-demo-media' + (elapsed >= 2450 ? ' is-shown' : '') },
                        React.createElement("div", { className: "process-demo-photos" },
                            React.createElement("img", { src: asset(sample.photo), alt: "", loading: "lazy", width: "1080", height: "1446" }),
                            React.createElement("img", { src: asset(sample.detailPhoto), alt: "", loading: "lazy", width: "1080", height: "1446" })),
                        React.createElement("span", null,
                            "Your photographs",
                            React.createElement("small", null, "Added to your story")),
                        React.createElement("b", null, "\u2713")),
                    React.createElement("div", { className: 'process-demo-music' + (elapsed >= 2750 ? ' is-shown' : '') },
                        React.createElement("span", { className: "process-music-bars" },
                            React.createElement("i", null),
                            React.createElement("i", null),
                            React.createElement("i", null),
                            React.createElement("i", null)),
                        React.createElement("span", null,
                            "Invitation music",
                            React.createElement("small", null, "Optional, just like your photos")),
                        React.createElement("b", null, "\u2713")),
                    React.createElement("div", { className: "process-demo-save" },
                        React.createElement("span", null, elapsed >= 3000 ? 'Draft saved to your account' : 'Your details, coming together'),
                        React.createElement("b", null, elapsed >= 3000 ? '\u2713' : '\u00b7')))),
            React.createElement("div", { className: "process-preview-ready" },
                React.createElement("div", { className: "process-example-invite" },
                    React.createElement("img", { src: asset(sample.photo), alt: "", loading: "lazy", width: "1080", height: "1446" }),
                    React.createElement("div", null,
                        React.createElement("small", null, "You're invited"),
                        React.createElement("p", null, sample.couple),
                        React.createElement("span", null, sample.date),
                        React.createElement("span", null, sample.venue))),
                React.createElement("div", { className: "process-ready-copy" },
                    React.createElement("span", { className: "process-ready-check" }, "\u2713"),
                    React.createElement("small", null, "Example"),
                    React.createElement("h4", null,
                        "Your draft.",
                        React.createElement("br", null),
                        "Beautifully yours."),
                    React.createElement("p", null, "Names, photos and every little detail, together."),
                    React.createElement("span", null, "Saved privately"),
                    React.createElement("strong", null, "Ready to preview")))),
        step === 2 && React.createElement("div", { className: "process-sharing" },
            React.createElement("div", { className: "process-chat" },
                React.createElement("div", { className: "process-chat-heading" },
                    React.createElement("svg", { className: "process-chat-back", viewBox: "0 0 24 24" },
                        React.createElement("path", { d: "m14 6-6 6 6 6M8 12h13" })),
                    React.createElement("span", { className: "process-chat-avatar" }, "S"),
                    React.createElement("div", { className: "process-chat-contact" },
                        sample.guest,
                        React.createElement("small", null, "WhatsApp \u00B7 Example conversation")),
                    React.createElement("span", { className: "process-chat-actions" },
                        React.createElement("svg", { viewBox: "0 0 24 24" },
                            React.createElement("rect", { x: "3", y: "6", width: "12", height: "12", rx: "2" }),
                            React.createElement("path", { d: "m15 10 6-3v10l-6-3" })),
                        React.createElement("svg", { viewBox: "0 0 24 24" },
                            React.createElement("path", { d: "M7 3 4 4c-2 5 5 14 11 16l4-2-3-5-3 2a14 14 0 0 1-5-5l2-3Z" })))),
                React.createElement("div", { className: "process-chat-body" },
                    React.createElement("span", { className: "process-chat-day" }, "Today"),
                    React.createElement("div", { className: 'process-chat-invite' + (elapsed >= 350 ? ' is-shown' : '') },
                        React.createElement("div", { className: "process-chat-link" },
                            React.createElement("strong", null, sample.couple),
                            React.createElement("span", null,
                                sample.date,
                                " \u00B7 ",
                                sample.venue),
                            React.createElement("small", null, "your-invitation.link")),
                        React.createElement("p", null, "We'd love you to celebrate with us."),
                        React.createElement("span", { className: "process-chat-url" }, "Open our invitation \u2197"),
                        React.createElement("small", { className: "process-chat-time" },
                            "18:41 ",
                            React.createElement("svg", { className: elapsed >= 1100 ? 'is-read' : '', viewBox: "0 0 24 16" },
                                React.createElement("path", { d: "m1 8 4 4L15 2M10 10l2 2L22 2" })))),
                    React.createElement("div", { className: 'process-chat-reply' + (elapsed >= 1700 ? ' is-shown' : '') },
                        React.createElement("span", null, sample.reply),
                        React.createElement("small", null, "18:42"))),
                React.createElement("div", { className: "process-chat-composer" },
                    React.createElement("div", null,
                        React.createElement("svg", { viewBox: "0 0 24 24" },
                            React.createElement("circle", { cx: "12", cy: "12", r: "9" }),
                            React.createElement("path", { d: "M8 14c2 3 6 3 8 0M8 9h.01M16 9h.01" })),
                        React.createElement("span", null, "Message"),
                        React.createElement("svg", { viewBox: "0 0 24 24" },
                            React.createElement("path", { d: "m8 12 6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l9-9M7 13l7-7" }))),
                    React.createElement("span", { className: "process-chat-mic" },
                        React.createElement("svg", { viewBox: "0 0 24 24" },
                            React.createElement("rect", { x: "9", y: "3", width: "6", height: "12", rx: "3" }),
                            React.createElement("path", { d: "M6 11v1a6 6 0 0 0 12 0v-1M12 18v3M9 21h6" }))))),
            React.createElement("div", { className: 'process-rsvp-example' + (elapsed >= 2650 ? ' is-shown' : '') },
                React.createElement("div", { className: "process-rsvp-heading" },
                    React.createElement("span", null, elapsed >= 3650 ? 'In your dashboard' : 'Opened from your link'),
                    React.createElement("small", null, "Example")),
                React.createElement("div", { className: "process-rsvp-guest" },
                    React.createElement("img", { src: asset(sample.cover), alt: "", loading: "lazy", width: "1080", height: "1446" }),
                    React.createElement("div", null,
                        React.createElement("strong", null,
                            sample.guest,
                            " + 1"),
                        React.createElement("span", null, elapsed >= 3650 ? sample.guests + ' guests attending' : 'Submitting the RSVP form'))),
                React.createElement("p", null, elapsed >= 3650 ? 'Built-in RSVP: replied on your invitation.' : 'The invitation form sends their RSVP to you.'))));
}
function HowItWorks() {
    const steps = invitationCreationSteps;
    const minPrice = processStartingPrice();
    const [active, setActive] = React.useState(0), [motionEnabled, setMotionEnabled] = React.useState(false), processRef = React.useRef(null), exampleRef = React.useRef(null);
    const [example, setExample] = React.useState({ step: 0, elapsed: [0, 0, 0], static: false, running: false });
    React.useEffect(() => { if (!processRef.current)
        return; const controller = createLandingProcessController(processRef.current, setActive, window, document, setMotionEnabled); return () => controller.destroy(); }, []);
    React.useEffect(() => { const controller = createProcessExampleController(setExample); exampleRef.current = controller; return () => { controller.destroy(); exampleRef.current = null; }; }, []);
    React.useEffect(() => { exampleRef.current?.setView(active, motionEnabled); }, [active, motionEnabled]);
    return React.createElement("section", { id: "how-it-works", className: "landing-section landing-how", "aria-labelledby": "how-heading" },
        React.createElement("div", { className: "wrap" },
            React.createElement("div", { className: "process-heading" },
                React.createElement("h2", { id: "how-heading", "data-reading": "copy" }, "How it works"),
                React.createElement("p", { "data-reading": "copy" }, "Choose a design. Make it yours. Share the joy.")),
            React.createElement("div", { className: "invitation-process", ref: processRef, "data-process-motion": motionEnabled ? 'active' : 'paused' },
                React.createElement("nav", { className: "process-index", "aria-label": "How to create your invitation" }, steps.map((step, index) => React.createElement("a", { key: step.title, href: '#invitation-scene-' + index, className: active === index ? 'is-active' : '', "aria-current": active === index ? 'step' : undefined },
                    React.createElement("span", null, '0' + (index + 1)),
                    React.createElement("span", null, ['Choose', 'Personalise', 'Share'][index])))),
                React.createElement("div", { className: "process-stage", "aria-hidden": "true" }, steps.map((step, index) => React.createElement("div", { key: step.title, className: 'process-scene' + (active === index ? ' is-active' : '') },
                    React.createElement(InvitationProcessVisual, { step: index, elapsed: example.elapsed[index], running: example.running && active === index, staticMode: example.static })))),
                React.createElement("div", { className: "landing-steps process-steps" }, steps.map((step, index) => React.createElement(React.Fragment, { key: step.title },
                    React.createElement("span", { className: "process-flow-marker", "data-process-origin": true, "aria-hidden": "true" }),
                    React.createElement("div", { "data-process-step": true, className: 'process-step' + (active === index ? ' is-active' : ''), style: { '--process-card-layer': index + 1 } },
                        React.createElement("span", { className: "process-scene-anchor", id: 'invitation-scene-' + index, "aria-hidden": "true" }),
                        React.createElement("div", { className: "process-step-title", id: 'invitation-step-' + index, "aria-current": active === index ? 'step' : undefined, style: { '--process-title-layer': index + 1 } },
                            React.createElement("span", { className: "process-step-count" }, '0' + (index + 1)),
                            React.createElement("h3", { "data-reading": "copy" }, step.title)),
                        React.createElement("div", { className: "process-step-body" },
                            React.createElement("div", { className: "process-step-copy" },
                                React.createElement("p", { "data-reading": "copy" }, step.description),
                                index === 0 && React.createElement("a", { className: "process-explore", href: "#featured-invitations" },
                                    "Explore designs ",
                                    React.createElement("span", { "aria-hidden": "true" }, "\u2192"))),
                            React.createElement("div", { className: "process-mobile-art" },
                                React.createElement(InvitationProcessVisual, { step: index, elapsed: example.elapsed[index], running: example.running && active === index, staticMode: example.static })))))))),
            React.createElement("dl", { className: "process-facts" },
                React.createElement("div", null,
                    React.createElement("dt", null, "Try it free"),
                    React.createElement("dd", null, "Explore every demo before you decide.")),
                React.createElement("div", null,
                    React.createElement("dt", null, "Personalise your way"),
                    React.createElement("dd", null, "Your sections, photographs and music.")),
                React.createElement("div", null,
                    React.createElement("dt", null, "Publish once"),
                    React.createElement("dd", null, minPrice !== null ? 'From \u20b9' + minPrice.toLocaleString('en-IN') + '. One personal link to share.' : 'Pay when you are ready to publish.')))));
}
Object.assign(window, { Landing, InvitationPoster, storefrontTemplatePrice });
