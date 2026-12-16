const { useRef: __aUseRef, useEffect: __aUseEffect, useState: __aUseState } = React;
function ScrollProgressBar() {
    const y = useScrollY();
    const [maxScroll, setMaxScroll] = __aUseState(1);
    __aUseEffect(() => {
        const update = () => setMaxScroll(document.documentElement.scrollHeight - window.innerHeight);
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);
    const p = clamp(y / Math.max(1, maxScroll));
    return (React.createElement("div", { className: "fixed top-0 left-0 right-0 h-[2px] z-[100] pointer-events-none" },
        React.createElement("div", { className: "h-full", style: { width: `${p * 100}%`, background: 'linear-gradient(to right, #DEDBC8, #E8C792, #FFC872)' } })));
}
function ChapterIndicator() {
    const cfg = window.VIVAHA_CFG || {};
    const { bride, groom } = window.VIVAHA_DISPLAY_COUPLE;
    const events = Array.isArray(cfg.events) ? cfg.events : [];
    const eventChapters = events.filter(event => event?.id).map(event => {
        const label = String(event.label || '').replace(/^\s*\d+\s*·\s*/, '').trim();
        return { id: event.id, label: label || event.title || 'Celebration', section: 'events' };
    });
    const chapters = [
        { id: 'top', label: `${bride} & ${groom}` },
        { id: 'story-start', label: 'A Desk in 2018' },
        { id: 'boy', label: 'The Groom' },
        { id: 'girl', label: 'The Bride' },
        { id: 'together', label: 'Together' },
        { id: 'scratch', label: 'The Date' },
        ...eventChapters,
        { id: 'rope', label: 'Patakhe' },
        { id: 'rsvp', label: 'RSVP' },
    ].filter(chapter => { const key = chapter.section || ({ 'top': 'hero', 'story-start': 'laptop', rope: 'pullRope', rsvp: 'closing', scratch: 'scratch' })[chapter.id] || chapter.id; return cfg.sections?.[key] ?? cfg.visibility?.[key] !== false; }).filter(chapter => !['boy', 'girl', 'together'].includes(chapter.id) || Boolean(storyPhoto(chapter.id === 'girl' ? 'bridePortrait' : 'groomPortrait', 'couple2')));
    const y = useScrollY();
    const [active, setActive] = __aUseState(0);
    __aUseEffect(() => {
        let bestIdx = 0;
        let bestTop = Infinity;
        chapters.forEach((c, i) => {
            const el = document.getElementById(c.id);
            if (!el)
                return;
            const rect = el.getBoundingClientRect();
            const dist = Math.abs(rect.top - window.innerHeight * 0.3);
            if (rect.top <= window.innerHeight * 0.4 && dist < bestTop) {
                bestTop = dist;
                bestIdx = i;
            }
        });
        setActive(bestIdx);
    }, [y]);
    return (React.createElement("nav", { className: "hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-40 flex-col gap-2.5 items-end pointer-events-auto" }, chapters.map((c, i) => (React.createElement("a", { key: c.id, href: `#${c.id}`, className: "group flex items-center gap-3" },
        React.createElement("span", { className: `text-[10px] tracking-[0.2em] uppercase transition-all duration-300 ${i === active ? 'opacity-90 translate-x-0 text-primary' : 'opacity-0 translate-x-3 text-primary/60 group-hover:opacity-80 group-hover:translate-x-0'}` }, c.label),
        React.createElement("span", { className: "block rounded-full transition-all", style: {
                width: i === active ? 24 : 6,
                height: 2,
                background: i === active ? '#E1E0CC' : 'rgba(222,219,200,0.35)',
            } }))))));
}
function App() {
    const cardPreview = new URLSearchParams(window.EA_RENDER_QUERY || window.location.search).has('cardPreview');
    if (cardPreview)
        return React.createElement("main", { className: "bg-black text-primary" },
            React.createElement("div", { id: "top" },
                React.createElement(Hero, null)));
    const cfg = window.VIVAHA_CFG || {};
    const vis = cfg.visibility || {};
    const show = (key) => typeof cfg.sections?.[key] === 'boolean' ? cfg.sections[key] : vis[key] !== false;
    const events = Array.isArray(cfg.events) ? cfg.events.filter(event => event?.id) : [];
    const marqueeItems = (Array.isArray(cfg.marquee) && cfg.marquee.length)
        ? cfg.marquee
        : ['Diya', 'Aarav', '18 . 12 . 2026', 'Udaipur', 'with our families', 'in joy', 'by the lake'];
    const pauseLabel = (cfg.pause && cfg.pause.label) || 'a small breath, before the patakhe';
    const numerals = (cfg.story && cfg.story.countdown && cfg.story.countdown.numerals) || ['7', '4', '1'];
    const finalText = (cfg.story && cfg.story.countdown && cfg.story.countdown.finalText) || 'And then their orbits met.';
    return (React.createElement("main", { className: "bg-black text-primary" },
        React.createElement(CustomCursor, null),
        React.createElement(ScrollProgressBar, null),
        React.createElement(ChapterIndicator, null),
        show("hero") && React.createElement("div", { id: "top" },
            React.createElement(Hero, null)),
        show('laptop') && React.createElement(LaptopScene, null),
        show('boy') && storyPhoto('groomPortrait', 'couple2') && React.createElement("div", { id: "boy" },
            React.createElement(BoyPortrait, null)),
        show('girl') && storyPhoto('bridePortrait', 'couple2') && React.createElement("div", { id: "girl" },
            React.createElement(GirlPortrait, null)),
        show('extraPortraits') && Array.isArray(cfg.story && cfg.story.extraPortraits) && cfg.story.extraPortraits.map((scene, i) => {
            if (!scene)
                return null;
            const isEmpty = !scene.photo && !scene.name && !scene.quote && !scene.chapterLabel;
            if (isEmpty)
                return null;
            const id = scene.id || `extra-portrait-${i}`;
            return (React.createElement("div", { key: id, id: id },
                React.createElement(ExtraPortrait, { scene: scene, position: i })));
        }),
        show('countdown') && React.createElement(CountdownReveal, { numerals: numerals, finalText: finalText }),
        show('together') && (storyPhoto('groomPortrait', 'couple2') || storyPhoto('bridePortrait', 'couple2')) && React.createElement("div", { id: "together" },
            React.createElement(TogetherScene, null)),
        show('marquee') && (React.createElement("section", { className: "relative bg-black py-2 md:py-4 overflow-hidden" },
            React.createElement(VelocityMarquee, { items: marqueeItems, separator: "\u2726" }))),
        show('photoStrip') && React.createElement(HorizontalPhotoStrip, null),
        show('scratch') && React.createElement("div", { id: "scratch" },
            React.createElement(ScratchDateScene, null)),
        show('events') && events.map(event => (React.createElement(VivahaCeremonyGallery, { key: event.id, event: event, eventIndex: cfg.events.indexOf(event) }))),
        show('pause') && React.createElement(PinDropSilence, { label: pauseLabel }),
        show('pullRope') && React.createElement("div", { id: "rope" },
            React.createElement(PullRopeScene, null)),
        show('closing') && React.createElement(Closing, null),
        !window.EverafterLegacyOptions?.definitions('vivaha', cfg).some(section => show(section.id)) && React.createElement("p", { className: "p-12 text-center" }, "No sections have been included in this invitation.")));
}
function VivahaPublicRender() {
    React.useLayoutEffect(() => { window.EA_PUBLIC_RENDER_READY?.(); }, []);
    return React.createElement(App, null);
}
const root = ReactDOM.createRoot(document.getElementById('root'));
const publicRender = window.EA_LEGACY?.state?.project && window.EA_PUBLIC_RENDER_READY;
root.render(publicRender ? React.createElement(VivahaPublicRender, null) : React.createElement(App, null));
