const { useRef: _useRef, useEffect: _useEffect, useState: _useState, useMemo: _useMemo } = React;
function PortraitPlaceholder({ initial, name, role }) {
    return (React.createElement("div", { className: "relative w-full h-full bg-[#0d0d0d] overflow-hidden" },
        React.createElement("svg", { viewBox: "0 0 400 600", className: "absolute inset-0 w-full h-full", preserveAspectRatio: "xMidYMid slice" },
            React.createElement("defs", null,
                React.createElement("pattern", { id: `stripes-${initial}`, patternUnits: "userSpaceOnUse", width: "6", height: "6", patternTransform: "rotate(45)" },
                    React.createElement("rect", { width: "6", height: "6", fill: "#0d0d0d" }),
                    React.createElement("line", { x1: "0", y1: "0", x2: "0", y2: "6", stroke: "#1a1814", strokeWidth: "2" })),
                React.createElement("radialGradient", { id: `glow-${initial}`, cx: "50%", cy: "35%", r: "60%" },
                    React.createElement("stop", { offset: "0%", stopColor: "rgba(222,219,200,0.18)" }),
                    React.createElement("stop", { offset: "50%", stopColor: "rgba(222,219,200,0.04)" }),
                    React.createElement("stop", { offset: "100%", stopColor: "rgba(0,0,0,0)" }))),
            React.createElement("rect", { width: "400", height: "600", fill: `url(#stripes-${initial})` }),
            React.createElement("rect", { width: "400", height: "600", fill: `url(#glow-${initial})` }),
            React.createElement("g", { opacity: "0.08", fill: "#DEDBC8" },
                React.createElement("circle", { cx: "200", cy: "220", r: "78" }),
                React.createElement("path", { d: "M 100 460 C 100 380, 150 340, 200 340 C 250 340, 300 380, 300 460 L 300 540 L 100 540 Z" })),
            React.createElement("rect", { x: "14", y: "14", width: "372", height: "572", fill: "none", stroke: "#DEDBC8", strokeOpacity: "0.18", strokeWidth: "1" }),
            React.createElement("rect", { x: "22", y: "22", width: "356", height: "556", fill: "none", stroke: "#DEDBC8", strokeOpacity: "0.08", strokeWidth: "1" })),
        React.createElement("div", { className: "absolute inset-0 flex flex-col items-center justify-center px-6" },
            React.createElement("span", { style: { fontFamily: 'Instrument Serif', fontStyle: 'italic', color: '#E1E0CC' }, className: "text-[180px] sm:text-[220px] leading-none opacity-90" }, initial),
            React.createElement("span", { style: { color: '#E1E0CC' }, className: "text-lg sm:text-xl mt-4 font-light tracking-wider" }, name),
            React.createElement("span", { className: "font-mono text-primary/40 text-[10px] tracking-[0.3em] uppercase mt-2" }, role),
            React.createElement("span", { className: "font-mono text-primary/25 text-[9px] tracking-[0.25em] uppercase mt-8" }, "[ portrait \u00B7 drop photo ]"))));
}
function HeroCountdownChip() {
    const [days, setDays] = React.useState(() => Math.max(0, Math.floor((WEDDING_DATE - Date.now()) / 86400000)));
    React.useEffect(() => {
        const iv = setInterval(() => {
            setDays(Math.max(0, Math.floor((WEDDING_DATE - Date.now()) / 86400000)));
        }, 60000);
        return () => clearInterval(iv);
    }, []);
    return (React.createElement("span", { className: "inline-flex items-center gap-2 bg-black/60 backdrop-blur border border-primary/20 rounded-full px-3 py-1" },
        React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-400 vivaha-breathe" }),
        React.createElement("span", { className: "tabular-nums text-primary" },
            "T-minus ",
            days),
        React.createElement("span", null, "days")));
}
function Hero() {
    const staticCardPreview = document.documentElement.classList.contains("static-card-preview");
    const y = useScrollY();
    const [heroVideoReady, setHeroVideoReady] = _useState(false);
    const customHero = window.EA_TEMPLATE_PRESENTATION?.imageUrl(vget('presentation.hero-picture.image'));
    const playHeroVideo = !staticCardPreview && !customHero;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const p = clamp(y / vh);
    const videoScale = 1 + p * 0.25;
    const videoY = p * 90;
    const darken = 0.3 + p * 0.55;
    const textOpacity = clamp(1 - p * 1.3);
    const textScale = 1 - p * 0.08;
    const textY = -p * 80;
    const hintOp = clamp(1 - p * 2.5);
    const { bride, groom } = window.VIVAHA_DISPLAY_COUPLE;
    const heroDate = vget('couple.eventDateRange', '18 . 12 . 2026');
    const weekday = vget('couple.weekday', 'Friday');
    const timeLabel = vget('couple.timeLabel', '11:42 AM');
    const city = vget('couple.city', 'Udaipur');
    const country = vget('couple.country', 'India');
    const locationTop = vget('couple.locationLabel', `${city} · ${country} · 2026`);
    const heroEyebrow = vget('hero.eyebrow', 'The wedding of');
    const subtitleTop = vget('hero.subtitle', 'An invitation, with our families');
    const scrollHint = vget('hero.scrollHint', 'Scroll to walk through our story');
    return (React.createElement("section", { "data-screen-label": "01 Hero", "data-custom-photo": customHero ? "true" : undefined, className: "vivaha-hero-screen relative h-screen w-full bg-black overflow-hidden" },
        React.createElement("div", { className: "vivaha-hero-art absolute inset-0", style: { transform: `translate3d(0, ${videoY}px, 0) scale(${videoScale})`, willChange: 'transform' } },
            React.createElement(SmartImg, { src: customHero || storyPhoto('hero', 'couple2'), openingArt: !heroVideoReady && !!window.EA_REQUIRE_OPENING_ARTWORK, alt: "", className: "absolute inset-0", objectPosition: "center 42%" }),
            React.createElement("video", { className: "absolute inset-0 w-full h-full object-cover transition-opacity duration-700", src: playHeroVideo ? HERO_VIDEO : undefined, preload: playHeroVideo ? "auto" : "none", autoPlay: playHeroVideo, loop: true, muted: true, playsInline: true, onCanPlay: () => setHeroVideoReady(true), onError: () => setHeroVideoReady(false), style: { opacity: heroVideoReady ? 1 : 0 } })),
        React.createElement("div", { className: "absolute inset-0 noise-overlay opacity-[0.6] mix-blend-overlay pointer-events-none" }),
        React.createElement("div", { className: "absolute inset-0 pointer-events-none", style: { background: `radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 0%, rgba(0,0,0,${darken}) 60%, rgba(0,0,0,${Math.min(0.95, darken + 0.35)}) 100%)` } }),
        React.createElement("div", { className: "absolute inset-0 pointer-events-none", style: { background: 'linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, transparent 25%, transparent 65%, rgba(0,0,0,0.9) 100%)' } }),
        customHero && React.createElement("div", { className: "vivaha-photo-shade absolute inset-0 pointer-events-none", "aria-hidden": "true" }),
        React.createElement("div", { className: "vivaha-hero-topline absolute top-5 left-5 right-5 md:top-8 md:left-8 md:right-8 z-20" },
            React.createElement("span", { className: "vivaha-hero-marker vivaha-hero-loc text-primary/70 text-[10px] sm:text-xs tracking-[0.3em] uppercase" },
                React.createElement("span", { className: "w-2 h-2 rounded-full bg-primary/70 flicker" }),
                React.createElement("span", { className: "hidden sm:inline" }, locationTop),
                React.createElement("span", { className: "sm:hidden" }, [city, locationTop.match(/\d{4}/)?.[0]].filter(Boolean).join(' · '))),
            React.createElement("span", { className: "vivaha-hero-marker vivaha-hero-subtitle text-primary/70 text-[9px] sm:text-xs tracking-[0.25em] sm:tracking-[0.3em] uppercase" }, subtitleTop)),
        React.createElement("div", { className: "vivaha-hero-center absolute inset-0 flex items-center justify-center z-10 px-6", style: { opacity: textOpacity, transform: `translate3d(0, ${textY}px, 0) scale(${textScale})`, willChange: 'transform, opacity' } },
            React.createElement("div", { className: "vivaha-hero-lockup text-center" },
                React.createElement("p", { className: "vivaha-hero-eyebrow vivaha-fade-up text-primary/60 text-[10px] sm:text-xs tracking-[0.5em] uppercase mb-8 md:mb-10", style: { animationDelay: '0.1s' } },
                    React.createElement("span", { className: "inline-flex items-center gap-4" },
                        React.createElement("span", { className: "w-8 h-px bg-primary/40" }),
                        React.createElement("span", { "data-vivaha-hero-eyebrow": true }, heroEyebrow),
                        React.createElement("span", { className: "w-8 h-px bg-primary/40" }))),
                React.createElement("h1", { className: "vivaha-hero-names font-serif italic text-primary leading-[0.85]", "data-full-names": Math.max(bride.length, groom.length) > 12 || undefined, style: { letterSpacing: '-0.03em' } },
                    React.createElement("span", { className: "vivaha-hero-name vivaha-fade-up block text-[clamp(58px,16vw,260px)]", style: { animationDelay: '0.25s' } }, bride),
                    React.createElement("span", { className: "vivaha-hero-amp vivaha-fade-up block not-italic font-sans font-light text-primary/40 text-base sm:text-lg md:text-2xl tracking-[0.5em] uppercase my-3 md:my-6", style: { animationDelay: '0.45s' } }, "&"),
                    React.createElement("span", { className: "vivaha-hero-name vivaha-fade-up block text-[clamp(58px,16vw,260px)]", style: { animationDelay: '0.6s' } }, groom)),
                React.createElement("p", { className: "vivaha-hero-date vivaha-fade-up text-primary text-base sm:text-lg md:text-xl tracking-[0.4em] uppercase mt-10 md:mt-14", style: { animationDelay: '0.85s' } }, heroDate),
                React.createElement("p", { className: "vivaha-hero-meta vivaha-fade-up text-primary/50 text-[10px] sm:text-xs tracking-[0.4em] uppercase mt-3", style: { animationDelay: '1s' } }, [weekday, timeLabel && 'Wedding ' + timeLabel, city].filter(Boolean).join(' · ')))),
        React.createElement("div", { className: "vivaha-hero-hint absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-primary/60 text-[10px] tracking-[0.4em] uppercase flex flex-col items-center gap-3", style: { opacity: hintOp } },
            React.createElement("span", null, scrollHint),
            React.createElement("span", { className: "w-px h-10 bg-primary/40 vivaha-breathe" }))));
}
function ZoomDolly() {
    const [ref, p] = useElementProgress('sticky');
    const layers = [
        {
            type: 'video',
            key: 'l0',
            caption: 'Two stories.',
            sub: 'Begin in different cities.',
        },
        {
            type: 'portrait',
            key: 'l1',
            initial: 'A',
            name: 'Aarav',
            role: 'Born in Pune · raised on cricket and chai',
            caption: 'He arrived first.',
            sub: 'A boy who learned to wait.',
        },
        {
            type: 'portrait',
            key: 'l2',
            initial: 'D',
            name: 'Diya',
            role: 'Born in Jaipur · raised on poetry and pickle',
            caption: 'And then she did.',
            sub: 'A woman who carries her home in her pocket.',
        },
        {
            type: 'together',
            key: 'l3',
            caption: 'The world rearranged itself.',
            sub: 'Two became us.',
        },
    ];
    const N = layers.length;
    return (React.createElement("section", { ref: ref, className: "relative bg-black", style: { height: `${100 + N * 80}vh` } },
        React.createElement("div", { className: "sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center" },
            React.createElement("div", { className: "absolute inset-0 bg-noise opacity-[0.1] pointer-events-none" }),
            React.createElement("div", { className: "relative w-full h-full", style: { perspective: '1400px', perspectiveOrigin: '50% 50%' } }, layers.map((layer, i) => {
                const center = (i + 1) / (N + 1);
                const d = p - center;
                let scale, opacity, z, blur;
                if (d < -0.22) {
                    scale = 0.4;
                    opacity = 0;
                    z = -400;
                    blur = 8;
                }
                else if (d < 0) {
                    const t = (d + 0.22) / 0.22;
                    scale = 0.4 + t * 0.6;
                    opacity = t * t;
                    z = -400 + t * 400;
                    blur = 8 - t * 8;
                }
                else if (d < 0.22) {
                    const t = d / 0.22;
                    scale = 1 + t * 2.4;
                    opacity = 1 - t * t;
                    z = t * 400;
                    blur = t * 6;
                }
                else {
                    scale = 3.4;
                    opacity = 0;
                    z = 400;
                    blur = 6;
                }
                return (React.createElement("div", { key: layer.key, className: "absolute inset-0 flex items-center justify-center", style: {
                        transform: `translate3d(0, 0, ${z}px) scale(${scale})`,
                        opacity,
                        filter: `blur(${blur}px)`,
                        willChange: 'transform, opacity, filter',
                        pointerEvents: 'none',
                    } },
                    React.createElement(ZoomLayerContent, { layer: layer })));
            })),
            React.createElement(ZoomCaption, { layers: layers, p: p, N: N }),
            React.createElement("div", { className: "absolute right-6 md:right-10 top-1/2 -translate-y-1/2 flex flex-col items-center gap-3 z-10" }, layers.map((_, i) => {
                const center = (i + 1) / (N + 1);
                const active = Math.abs(p - center) < 0.11;
                return (React.createElement("span", { key: i, className: "transition-all", style: {
                        width: 2,
                        height: active ? 28 : 14,
                        background: active ? '#E1E0CC' : 'rgba(222,219,200,0.25)',
                    } }));
            })))));
}
function ZoomLayerContent({ layer }) {
    if (layer.type === 'video') {
        return (React.createElement("div", { className: "relative", style: { width: 'min(78vw, 64vh)', height: 'min(85vh, 88vw)' } },
            React.createElement("div", { className: "absolute inset-0 rounded-2xl overflow-hidden" },
                React.createElement("video", { className: "w-full h-full object-cover", src: HERO_VIDEO, autoPlay: true, loop: true, muted: true, playsInline: true }),
                React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" }),
                React.createElement("div", { className: "absolute inset-4 border border-primary/20 rounded-xl pointer-events-none" }))));
    }
    if (layer.type === 'portrait') {
        return (React.createElement("div", { className: "relative rounded-2xl overflow-hidden", style: { width: 'min(64vw, 50vh)', height: 'min(82vh, 76vw)' } },
            React.createElement(PortraitPlaceholder, { initial: layer.initial, name: layer.name, role: layer.role }),
            React.createElement("div", { className: "absolute inset-4 border border-primary/20 rounded-xl pointer-events-none" })));
    }
    return (React.createElement("div", { className: "relative rounded-2xl overflow-hidden flex", style: { width: 'min(80vw, 110vh)', height: 'min(70vh, 50vw)' } },
        React.createElement("div", { className: "relative w-1/2 h-full" },
            React.createElement(PortraitPlaceholder, { initial: "D", name: "Diya", role: "Jaipur" })),
        React.createElement("div", { className: "relative w-1/2 h-full" },
            React.createElement(PortraitPlaceholder, { initial: "A", name: "Aarav", role: "Pune" })),
        React.createElement("div", { className: "absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-px bg-primary/30" }),
        React.createElement("div", { className: "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black flex items-center justify-center border border-primary/40" },
            React.createElement("span", { style: { fontFamily: 'Instrument Serif', fontStyle: 'italic', color: '#E1E0CC' }, className: "text-2xl" }, "&")),
        React.createElement("div", { className: "absolute inset-4 border border-primary/15 rounded-xl pointer-events-none" })));
}
function ZoomCaption({ layers, p, N }) {
    let activeIdx = 0;
    let bestD = 1;
    layers.forEach((_, i) => {
        const center = (i + 1) / (N + 1);
        const d = Math.abs(p - center);
        if (d < bestD) {
            bestD = d;
            activeIdx = i;
        }
    });
    const layer = layers[activeIdx];
    const visible = bestD < 0.15;
    return (React.createElement("div", { className: "absolute left-1/2 -translate-x-1/2 bottom-[12vh] z-10 text-center max-w-2xl px-6 pointer-events-none", style: { opacity: visible ? mapRange(bestD, 0.15, 0, 0, 1) : 0, transition: 'opacity 0.25s' } },
        React.createElement("p", { className: "text-primary/60 text-[10px] tracking-[0.4em] uppercase mb-2" }, `Chapter ${activeIdx + 1} of ${N}`),
        React.createElement("p", { className: "font-serif italic text-primary text-2xl sm:text-3xl md:text-4xl", style: { letterSpacing: '-0.01em' } }, layer.caption),
        React.createElement("p", { className: "text-gray-500 text-xs sm:text-sm tracking-wider mt-2" }, layer.sub)));
}
function OurStory() {
    return (React.createElement("section", { id: "our-story", "data-screen-label": "03 Our Story", className: "bg-black px-4 md:px-6 py-16 md:py-24" },
        React.createElement("div", { className: "bg-[#101010] rounded-2xl md:rounded-[2rem] max-w-6xl mx-auto px-6 sm:px-10 md:px-16 py-16 md:py-24 lg:py-32 text-center relative overflow-hidden" },
            React.createElement("div", { className: "absolute inset-0 noise-overlay opacity-[0.08] pointer-events-none" }),
            React.createElement("div", { className: "relative" },
                React.createElement("div", { className: "text-primary text-[10px] sm:text-xs tracking-[0.25em] uppercase mb-8 md:mb-10" },
                    React.createElement("span", { className: "inline-flex items-center gap-3" },
                        React.createElement("span", { className: "w-8 h-px bg-primary/40" }),
                        "A Hindu wedding",
                        React.createElement("span", { className: "w-8 h-px bg-primary/40" }))),
                React.createElement("h2", { className: "text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl max-w-3xl mx-auto", style: { color: '#E1E0CC', lineHeight: 0.95, letterSpacing: '-0.02em' } },
                    React.createElement(WordsPullUpMultiStyle, { segments: [
                            { text: 'I am Aarav,', className: 'font-normal' },
                            { text: 'a man waiting since the rain in 2018.', className: 'italic font-serif font-normal' },
                            { text: 'I have promised her tea every morning, slow Sundays, and a roof to grow old under.', className: 'font-normal' },
                        ] })),
                React.createElement("div", { className: "mt-12 md:mt-16 max-w-2xl mx-auto" },
                    React.createElement(ScrollRevealText, { text: "Over the last seven years, we have written letters, missed flights, and found each other in cities neither of us had visited. On the eighteenth of December, in the courtyard where Diya's grandparents took their saat phere fifty years ago, we will take ours.", className: "text-sm sm:text-base md:text-lg leading-relaxed" })),
                React.createElement("div", { className: "mt-12 md:mt-16 flex items-center justify-center gap-4 text-primary/60 text-[10px] sm:text-xs tracking-[0.25em] uppercase" },
                    React.createElement("span", { className: "w-8 h-px bg-primary/30" }),
                    React.createElement("span", null, "Diya & Aarav \u00B7 18.12.26"),
                    React.createElement("span", { className: "w-8 h-px bg-primary/30" }))))));
}
function ScratchDateScene() {
    const [revealed, setRevealed] = _useState(false);
    const [petalsActive, setPetalsActive] = _useState(false);
    const [fireworksActive, setFireworksActive] = _useState(false);
    const fwRef = _useRef(null);
    const onReveal = () => {
        setRevealed(true);
        setPetalsActive(true);
        setFireworksActive(true);
        setTimeout(() => {
            const c = fwRef.current && fwRef.current.querySelector('canvas');
            if (c && c.__burst) {
                c.__burst(window.innerWidth * 0.3, window.innerHeight * 0.45, { count: 80 });
                setTimeout(() => c.__burst(window.innerWidth * 0.7, window.innerHeight * 0.4, { count: 80 }), 350);
                setTimeout(() => c.__burst(window.innerWidth * 0.5, window.innerHeight * 0.55, { count: 100 }), 700);
            }
        }, 80);
        setTimeout(() => { setFireworksActive(false); }, 5000);
        setTimeout(() => { setPetalsActive(false); }, 9000);
    };
    const sEyebrow = vget('scratch.eyebrow', 'An interactive moment');
    const sTitle = vget('scratch.title', 'Scratch to find the auspicious date.');
    const sInstruction = vget('scratch.instruction', 'The pandit chose this wedding. Brush away the gold to see the day the seven steps begin.');
    const sRevealEyebrow = vget('scratch.revealEyebrow', 'The Sacred Date');
    const sRevealDate = vget('couple.shortDate', '18 . 12 . 26');
    const sRevealTime = vget('scratch.revealTime', 'Friday · Wedding 11:42 AM');
    const sRevealVenue = vget('scratch.revealVenue', 'Banyan Courtyard · Udaipur');
    const sAfterLine = vget('scratch.afterLine', 'The day is set. Now meet the rituals.');
    return (React.createElement("section", { "data-screen-label": "04 Scratch Date", className: "relative bg-black px-4 md:px-6 py-20 md:py-28 overflow-hidden" },
        React.createElement(RangoliBg, { opacity: 0.1 }),
        React.createElement(PetalShower, { active: petalsActive, count: 40 }),
        React.createElement("div", { ref: fwRef },
            React.createElement(Fireworks, { active: fireworksActive })),
        React.createElement("div", { className: "relative max-w-3xl mx-auto text-center" },
            React.createElement("p", { "data-vivaha-scratch-eyebrow": true, className: "text-primary/50 text-[10px] sm:text-xs tracking-[0.4em] uppercase mb-3" }, sEyebrow),
            React.createElement("h2", { className: "font-serif italic text-primary text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-8", style: { letterSpacing: '-0.02em' } }, sTitle),
            React.createElement("p", { "data-vivaha-scratch-instruction": true, className: "text-gray-400 max-w-lg mx-auto mb-10 text-sm sm:text-base", style: { lineHeight: 1.6 } }, sInstruction),
            React.createElement("div", { className: "mx-auto max-w-2xl" },
                React.createElement(ScratchToReveal, { label: "Scratch the gold", onReveal: onReveal, threshold: 0.32, className: "aspect-[16/10] rounded-2xl md:rounded-3xl overflow-hidden bg-[#1a1610]" },
                    React.createElement("div", { className: "absolute inset-0 flex flex-col items-center justify-center text-center px-6" },
                        React.createElement("p", { className: "text-primary/50 text-[10px] sm:text-xs tracking-[0.4em] uppercase mb-3" }, sRevealEyebrow),
                        React.createElement("p", { className: `font-medium text-[14vw] sm:text-[12vw] md:text-[10vw] lg:text-[9vw] leading-none ${revealed ? 'vivaha-pulse' : ''}`, style: { color: '#E1E0CC', letterSpacing: '-0.06em' } }, sRevealDate),
                        React.createElement("p", { className: "font-serif italic text-primary/80 text-xl sm:text-2xl md:text-3xl mt-4", style: { letterSpacing: '-0.01em' } }, sRevealTime),
                        React.createElement("div", { className: "mt-6 flex items-center gap-3 text-primary/40 text-[10px] tracking-[0.3em] uppercase" },
                            React.createElement("span", { className: "w-8 h-px bg-primary/30" }),
                            React.createElement("span", null, sRevealVenue),
                            React.createElement("span", { className: "w-8 h-px bg-primary/30" }))))),
            revealed && (React.createElement("p", { className: "vivaha-fade-up mt-8 font-serif italic text-primary text-lg sm:text-xl md:text-2xl tracking-wide", style: { animationDelay: '0.4s', letterSpacing: '-0.01em' } }, sAfterLine)))));
}
function TiltCard({ children, className, max = 10 }) {
    const [ref, t] = useMouseTilt(max);
    return (React.createElement("div", { ref: ref, className: `tilt-card ${className}`, style: {
            transform: `perspective(1000px) rotateX(${t.rx}deg) rotateY(${t.ry}deg) translateZ(${t.hover ? 10 : 0}px)`,
            transition: t.hover ? 'transform 0.05s linear' : 'transform 0.6s cubic-bezier(0.22,1,0.36,1)',
        } }, children));
}
function CelebrationCard({ index, children, className = '' }) {
    const [ref, inView] = useInViewOnce('-80px');
    const delay = (index * 0.12).toFixed(3) + 's';
    return (React.createElement("div", { ref: ref, className: className, style: {
            opacity: inView ? 1 : 0,
            transform: inView ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.96)',
            transition: `opacity 1s cubic-bezier(0.22, 1, 0.36, 1) ${delay}, transform 1.1s cubic-bezier(0.22, 1, 0.36, 1) ${delay}`,
        } }, children));
}
function TextCard({ index, number, icon, title, items }) {
    return (React.createElement(CelebrationCard, { index: index, className: "h-full" },
        React.createElement(TiltCard, { className: "bg-[#212121] rounded-2xl md:rounded-3xl p-5 sm:p-6 md:p-7 flex flex-col h-full min-h-[440px] lg:min-h-0 hover:bg-[#262626] transition-colors duration-500 cursor-pointer" },
            React.createElement("div", { className: "flex items-start justify-between mb-6", style: { transform: 'translateZ(20px)' } },
                React.createElement("img", { src: icon, alt: "", className: "w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl object-cover" }),
                React.createElement("span", { className: "text-primary/40 text-xs sm:text-sm font-light tracking-wider" }, number)),
            React.createElement("h3", { className: "text-xl sm:text-2xl md:text-[1.6rem] font-normal mb-5 sm:mb-6", style: { color: '#E1E0CC', letterSpacing: '-0.02em', lineHeight: 1.05, transform: 'translateZ(28px)' } }, title),
            React.createElement("ul", { className: "flex flex-col gap-2.5 sm:gap-3 mb-auto", style: { transform: 'translateZ(12px)' } }, items.map((it, i) => (React.createElement("li", { key: i, className: "flex items-start gap-2.5" },
                React.createElement("span", { className: "text-primary mt-0.5 shrink-0" },
                    React.createElement(Check, { className: "w-3.5 h-3.5 sm:w-4 sm:h-4", strokeWidth: 2 })),
                React.createElement("span", { className: "text-gray-400 text-xs sm:text-[13px] leading-snug" }, it))))),
            React.createElement("a", { href: "#", className: "group mt-6 sm:mt-8 inline-flex items-center gap-2 text-primary text-xs sm:text-sm border-t border-primary/10 pt-4", style: { transform: 'translateZ(8px)' } },
                React.createElement("span", null, "Learn more"),
                React.createElement("span", { className: "inline-flex w-6 h-6 items-center justify-center transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" },
                    React.createElement(ArrowRight, { className: "w-3.5 h-3.5", style: { transform: 'rotate(-45deg)' }, strokeWidth: 1.75 }))))));
}
function VideoCard({ index }) {
    return (React.createElement(CelebrationCard, { index: index, className: "h-full" },
        React.createElement(TiltCard, { className: "relative rounded-2xl md:rounded-3xl overflow-hidden min-h-[440px] lg:min-h-0 h-full group" },
            React.createElement("video", { className: "absolute inset-0 w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-105", src: CARD1_VIDEO, autoPlay: true, loop: true, muted: true, playsInline: true }),
            React.createElement("div", { className: "absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/80 pointer-events-none" }),
            React.createElement("div", { className: "absolute top-5 left-5 text-primary/80 text-[10px] tracking-[0.3em] uppercase", style: { transform: 'translateZ(20px)' } },
                React.createElement("span", { className: "inline-flex items-center gap-2" },
                    React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-primary/70 flicker" }),
                    "Diya Ceremony")),
            React.createElement("div", { className: "absolute bottom-0 left-0 right-0 p-5 sm:p-6 md:p-7", style: { transform: 'translateZ(30px)' } },
                React.createElement("p", { className: "text-lg sm:text-xl md:text-[1.6rem] leading-[1.05]", style: { color: '#E1E0CC', letterSpacing: '-0.02em' } }, "An evening lit by twenty thousand lamps.")))));
}
function Celebrations() {
    return (React.createElement("section", { id: "ceremonies", "data-screen-label": "05 Celebrations", className: "relative min-h-screen bg-black px-4 md:px-6 py-16 md:py-24 overflow-hidden" },
        React.createElement("div", { className: "absolute inset-0 bg-noise opacity-[0.12] pointer-events-none" }),
        React.createElement("div", { className: "relative max-w-7xl mx-auto" },
            React.createElement("div", { className: "mb-10 md:mb-14 max-w-4xl" },
                React.createElement("p", { className: "text-primary/50 text-[10px] sm:text-xs tracking-[0.3em] uppercase mb-4" }, "Four mornings, four moods"),
                React.createElement("h2", { className: "text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-normal", style: { letterSpacing: '-0.02em', lineHeight: 1.1 } },
                    React.createElement(WordsPullUpMultiStyle, { containerClassName: "!justify-start", segments: [
                            { text: 'Four ceremonies for the people who built us.', className: 'text-primary' },
                            { text: 'One sacred week. Bring your blessings.', className: 'text-gray-500' },
                        ] })),
                React.createElement("p", { className: "text-primary/40 text-[10px] tracking-[0.3em] uppercase mt-6" }, "Hover the cards \u00B7 they tilt")),
            React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:h-[480px]", style: { perspective: '1200px' } },
                React.createElement(VideoCard, { index: 0 }),
                React.createElement(TextCard, { index: 1, number: "01", icon: ICON_MEHENDI, title: "Mehendi & Tilak.", items: [
                        '16 December · 5:30 PM',
                        "Saffron Terrace, Diya's family home",
                        'Henna, marigolds, family-only',
                        'Yellows, mustards, mango-leaf greens',
                    ] }),
                React.createElement(TextCard, { index: 2, number: "02", icon: ICON_HALDI, title: "Haldi & Sangeet.", items: [
                        '17 December · 11:00 AM Haldi · 7:30 PM Sangeet',
                        'Lawns and Mirror Hall, hotel property',
                        'Choreographed pieces, late-night chaat, dress to dance',
                    ] }),
                React.createElement(TextCard, { index: 3, number: "03", icon: ICON_PHERAS, title: "Pheras & Vidaai.", items: [
                        '18 December · Wedding 11:42 AM',
                        'Banyan Courtyard, by the lake',
                        'Saat phere, blessings, vidaai by 4 PM',
                    ] })))));
}
function PullRopeScene() {
    const [pulled, setPulled] = _useState(false);
    const [fireworksActive, setFireworksActive] = _useState(false);
    const [petalsActive, setPetalsActive] = _useState(false);
    const fwRef = _useRef(null);
    const onPull = () => {
        setPulled(true);
        setFireworksActive(true);
        setPetalsActive(true);
        setTimeout(() => {
            const c = fwRef.current && fwRef.current.querySelector('canvas');
            if (!c || !c.__burst)
                return;
            const times = [
                [0.2, 0.4, 70], [0.8, 0.35, 70], [0.5, 0.3, 90],
                [0.3, 0.55, 60], [0.7, 0.5, 60], [0.5, 0.6, 80],
                [0.15, 0.3, 50], [0.85, 0.25, 50],
            ];
            times.forEach(([fx, fy, n], i) => {
                setTimeout(() => c.__burst(window.innerWidth * fx, window.innerHeight * fy, { count: n, speed: 7 }), i * 280);
            });
        }, 60);
        setTimeout(() => setFireworksActive(false), 7000);
        setTimeout(() => setPetalsActive(false), 10000);
    };
    return (React.createElement("section", { "data-screen-label": "06 Pull Rope", className: "relative bg-black px-4 md:px-6 py-20 md:py-28 overflow-hidden min-h-[80vh]" },
        React.createElement(StarField, { count: 70, opacity: 0.6 }),
        React.createElement(PetalShower, { active: petalsActive, count: 42 }),
        React.createElement("div", { ref: fwRef },
            React.createElement(Fireworks, { active: fireworksActive })),
        React.createElement("div", { className: "relative max-w-3xl mx-auto text-center" },
            React.createElement("p", { className: "text-primary/50 text-[10px] sm:text-xs tracking-[0.4em] uppercase mb-3" }, vget('pullRope.eyebrow', 'Light the sky')),
            React.createElement("h2", { className: "font-serif italic text-primary text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-4", style: { letterSpacing: '-0.02em' } }, vget('pullRope.title', 'Pull the rope, set off the patakhe.')),
            React.createElement("p", { className: "text-gray-400 max-w-lg mx-auto text-sm sm:text-base mb-12 md:mb-16", style: { lineHeight: 1.6 } }, pulled
                ? vget('pullRope.after', "There. You've lit the whole sky. Save that feeling — we'll be doing this for real come December.")
                : vget('pullRope.before', 'Every Indian celebration begins with a sound. Drag the bell down and let the patakhe sing.')),
            React.createElement("div", { className: "flex justify-center", style: { minHeight: 420 } },
                React.createElement(PullRope, { onPull: onPull, height: 260, threshold: 0.7, label: "Pull the bell" })),
            pulled && (React.createElement("p", { className: "vivaha-fade-up text-primary text-base sm:text-lg tracking-wide mt-8", style: { animationDelay: '0.6s' } }, vget('pullRope.blessing', '॥ शुभ विवाह ॥'))))));
}
function Closing() {
    const [ref, p] = useElementProgress('enter');
    const scale = mapRange(p, 0, 0.6, 0.88, 1);
    const opacity = mapRange(p, 0, 0.4, 0, 1);
    const { bride, groom } = window.VIVAHA_DISPLAY_COUPLE;
    const cEyebrow = vget('closing.eyebrow', 'An invitation');
    const cDate = vget('couple.eventDateRange', '18 . 12 . 2026');
    const cTime = vget('couple.timeLabel', '11:42 AM');
    const cCity = vget('couple.city', 'Udaipur');
    const cCountry = vget('couple.country', 'India');
    const cInvite = vget('closing.invite', 'We would be honoured to have you stand with us as the seven steps are taken. Kindly reply by the thirtieth of November so the kitchens, the cars, and the priests can hold a space for you.');
    const cCount = vget('closing.countdownLabel', 'Until the pheras');
    const cCta = vget('closing.cta', 'Accept with joy');
    const cYearTag = vget('couple.yearTag', '2026 · With our families, in joy');
    const cCtaHref = '#rsvp';
    return (React.createElement("section", { id: "rsvp", ref: ref, "data-screen-label": "07 Closing", className: "relative bg-black px-4 md:px-6 py-20 md:py-32 overflow-hidden" },
        React.createElement(MandalaBg, { opacity: 0.05, rotationSpeed: 140 }),
        React.createElement(DiyaLights, { count: 9 }),
        React.createElement("div", { className: "relative max-w-6xl mx-auto text-center", style: { opacity, transform: `scale(${scale})` } },
            React.createElement("p", { className: "text-primary/50 text-[10px] sm:text-xs tracking-[0.4em] uppercase mb-8" }, cEyebrow),
            React.createElement("h2", { className: "font-serif italic text-primary leading-[0.9]", style: { letterSpacing: '-0.03em' } },
                React.createElement("span", { className: "block text-[18vw] md:text-[14vw] lg:text-[12vw]" }, bride),
                React.createElement("span", { className: "block text-primary/40 not-italic font-sans text-base sm:text-lg md:text-xl tracking-[0.4em] uppercase my-4 md:my-6" }, "&"),
                React.createElement("span", { className: "block text-[18vw] md:text-[14vw] lg:text-[12vw]" }, groom)),
            React.createElement("div", { className: "mt-12 md:mt-16 flex flex-col items-center gap-8" },
                React.createElement("div", { className: `grid ${cTime ? 'grid-cols-3' : 'grid-cols-2'} gap-6 sm:gap-10 md:gap-16` }, [
                    { k: 'When', v: cDate },
                    { k: 'Wedding', v: cTime },
                    { k: 'Where', v: `${cCity} · ${cCountry}` },
                ].filter(it => it.v).map((it) => (React.createElement("div", { key: it.k, className: "text-center" },
                    React.createElement("p", { className: "text-primary/40 text-[10px] sm:text-xs tracking-[0.3em] uppercase mb-2" }, it.k),
                    React.createElement("p", { className: "text-primary text-sm sm:text-base md:text-lg tracking-wider" }, it.v))))),
                React.createElement("p", { className: "text-gray-400 max-w-xl text-sm sm:text-base mt-4", style: { lineHeight: 1.6 } }, cInvite),
                Number.isFinite(WEDDING_DATE) && React.createElement("div", { className: "w-full max-w-2xl mt-6 py-8 border-y border-primary/10" },
                    React.createElement("p", { className: "text-primary/40 text-[10px] tracking-[0.4em] uppercase mb-6" }, cCount),
                    React.createElement(CountdownClock, { target: WEDDING_DATE, size: "lg" })),
                cCtaHref && (React.createElement(MagneticWrap, { strength: 18 },
                    React.createElement("a", { "data-ea-rsvp": "true", href: cCtaHref, target: cCtaHref.startsWith('http') ? '_blank' : undefined, rel: "noopener noreferrer", className: "group inline-flex items-center gap-2 hover:gap-3 transition-all duration-300 bg-primary text-black rounded-full pl-6 pr-1.5 py-1.5 font-medium text-sm sm:text-base mt-2 whitespace-nowrap" },
                        React.createElement("span", null, cCta),
                        React.createElement("span", { className: "bg-black rounded-full w-10 h-10 flex items-center justify-center transition-transform group-hover:scale-110", style: { color: '#E1E0CC' } },
                            React.createElement(ArrowRight, { className: "w-4 h-4", strokeWidth: 1.75 }))))),
                React.createElement("p", { "data-vivaha-closing-blessing": true, className: "font-serif italic text-primary/60 text-sm sm:text-base mt-4 tracking-wide" }, vget('closing.blessingLine', 'Your blessing means the world to us.')),
                React.createElement("p", { className: "text-primary/40 text-[10px] sm:text-xs tracking-[0.4em] uppercase mt-8" }, cYearTag)))));
}
Object.assign(window, {
    Hero,
    ZoomDolly,
    OurStory,
    ScratchDateScene,
    Celebrations,
    PullRopeScene,
    Closing,
    PortraitPlaceholder,
    TiltCard,
});
