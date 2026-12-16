const { useRef: _sUseRef, useEffect: _sUseEffect, useState: _sUseState, useMemo: _sUseMemo } = React;
function unsplashUrl(keywords, w = 1200, h = 1500, sig = 1) {
    const k = encodeURIComponent(keywords);
    return `https://source.unsplash.com/featured/${w}x${h}/?${k}&sig=${sig}`;
}
function SmartImg({ src, openingArt = false, alt = '', className = '', placeholder, objectPosition = 'center', objectFit = 'cover' }) {
    const [errored, setErrored] = _sUseState(false);
    const [loaded, setLoaded] = _sUseState(false);
    if (!src)
        return null;
    if ((errored && !openingArt)) {
        return (React.createElement("div", { className: className, style: { position: className.includes('absolute') ? 'absolute' : 'relative', overflow: 'hidden', background: '#161310' } }, placeholder || React.createElement(PortraitPlaceholder, { initial: "\u2726", name: "Photo", role: "" })));
    }
    return (React.createElement("div", { className: className, style: { position: className.includes('absolute') ? 'absolute' : 'relative', overflow: 'hidden' } },
        React.createElement("img", { "data-ea-required-art": openingArt ? '' : undefined, src: src, alt: alt, style: {
                position: 'absolute', inset: 0, width: '100%', height: '100%',
                objectFit, objectPosition,
                opacity: loaded ? 1 : 0, transition: 'opacity 1s ease',
            }, onLoad: () => setLoaded(true), onError: () => setErrored(true) }),
        !loaded && (React.createElement("div", { style: { position: 'absolute', inset: 0, background: '#161310', display: 'flex', alignItems: 'center', justifyContent: 'center' } },
            React.createElement("span", { className: "font-mono text-primary/30 text-[11px] tracking-[0.3em] uppercase" }, "[ loading ]")))));
}
function storyPhoto(key, fallbackPhotosKey) {
    const v = vget(`story.photos.${key}`, "");
    if (v)
        return v;
    const query = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
    return !window.EA_PUBLIC_PROJECT && (query.has('demo') || query.has('cardPreview')) ? PHOTOS[fallbackPhotosKey] : '';
}
const PHOTOS = {
    groomDesk: 'assets/photos/groom-desk.jpg',
    groomCode: 'assets/photos/groom-code.jpg',
    groom: 'assets/photos/groom.jpg',
    groom2: 'assets/photos/groom-portrait.jpg',
    bride: 'assets/photos/bride.jpg',
    bride2: 'assets/photos/bride-portrait.jpg',
    couple: 'assets/photos/couple.jpg',
    couple2: 'assets/photos/couple-2.jpg',
    mehendi1: 'assets/photos/mehendi.jpg',
    mehendi2: 'assets/photos/bride-portrait.jpg',
    mehendi3: 'assets/photos/groom.jpg',
    haldi1: 'assets/photos/couple-2.jpg',
    haldi2: 'assets/photos/couple.jpg',
    haldi3: 'assets/photos/groom-portrait.jpg',
    sangeet1: 'assets/photos/sangeet-1.jpg',
    sangeet2: 'assets/photos/sangeet-2.jpg',
    pheras1: 'assets/photos/pheras-1.jpg',
    pheras2: 'assets/photos/bride.jpg',
    pheras3: 'assets/photos/pheras-3.jpg',
    mandap: 'assets/photos/mehendi.jpg',
};
function LaptopScene() {
    const [ref, p] = useElementProgress('sticky');
    const introOpacity = mapRange(p, 0.0, 0.18, 0, 1) * (1 - mapRange(p, 0.55, 0.85, 0, 1));
    const labelOpacity = mapRange(p, 0.08, 0.22, 0, 1) * (1 - mapRange(p, 0.5, 0.7, 0, 1));
    const zoomP = clamp(mapRange(p, 0.2, 0.95, 0, 1));
    const ease = 1 - Math.pow(1 - zoomP, 2.2);
    const laptopScale = 1 + ease * 2.2;
    const laptopY = ease * -120;
    const laptopRotateX = mapRange(zoomP, 0, 1, 18, 0);
    const screenContentOpacity = mapRange(p, 0.5, 0.85, 0, 1);
    const laptopExit = 1 - mapRange(p, 0.92, 1.0, 0, 1);
    const groom = vget('couple.groom', 'Aarav');
    const lapChapter = vget('story.laptop.chapter', 'Chapter One');
    const lapTitle = vget('story.laptop.title', 'How it began — at a desk.');
    const lapIntro = vget('story.laptop.intro', `${groom} was twenty-three, two cups of chai deep, and writing the function that would one day find her.`);
    const lapFile = vget('story.laptop.codeFile', '~/aarav/findHer.ts');
    const lapTime = vget('story.laptop.codeTime', '2018 · 02:41 AM');
    const lapSnippet = vget('story.laptop.codeSnippet', '');
    const lapAge = vget('story.laptop.groomAge', '28');
    const lapRole = vget('story.laptop.groomRoleLabel', 'Software Engineer, Pune');
    const lapScroll = vget('story.laptop.scrollLabel', 'Scroll into the screen ↓');
    return (React.createElement("section", { id: "story-start", ref: ref, className: "vivaha-laptop-section relative bg-black", style: { height: '340vh' } },
        React.createElement("div", { className: "vivaha-laptop-sticky sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center" },
            React.createElement(CodeRain, { opacity: 0.18 }),
            React.createElement("div", { className: "vivaha-laptop-vignette absolute inset-0 pointer-events-none", style: { background: 'radial-gradient(circle at 50% 50%, transparent 0%, rgba(0,0,0,0.7) 80%)' } }),
            React.createElement("div", { className: "vivaha-laptop-caption absolute top-[14vh] left-0 right-0 text-center px-6", style: { opacity: introOpacity } },
                React.createElement("p", { className: "vivaha-laptop-chapter text-primary/50 text-[10px] sm:text-xs tracking-[0.4em] uppercase mb-3" }, lapChapter),
                React.createElement("h2", { className: "vivaha-laptop-title font-serif italic text-primary text-3xl sm:text-4xl md:text-5xl lg:text-6xl", style: { letterSpacing: '-0.02em' } }, lapTitle),
                React.createElement("p", { className: "vivaha-laptop-intro text-gray-400 max-w-md mx-auto mt-4 text-sm sm:text-base" }, lapIntro)),
            React.createElement("div", { className: "vivaha-laptop-stage relative", style: {
                    perspective: '1400px',
                    transformStyle: 'preserve-3d',
                    transform: `translate3d(0, ${laptopY}px, 0) scale(${laptopScale})`,
                    transformOrigin: '50% 45%',
                    willChange: 'transform',
                    opacity: laptopExit,
                } },
                React.createElement("div", { className: "vivaha-laptop-lid relative bg-[#1c1c1c] rounded-t-lg overflow-hidden shadow-2xl", style: {
                        width: 'min(72vw, 56vh)',
                        aspectRatio: '16 / 10',
                        transform: `rotateX(${laptopRotateX}deg)`,
                        transformStyle: 'preserve-3d',
                        boxShadow: '0 30px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(222,219,200,0.08)',
                    } },
                    React.createElement("div", { className: "absolute inset-2 rounded-md overflow-hidden bg-black flex flex-col" },
                        React.createElement("div", { className: "flex items-center gap-1.5 px-3 py-2 bg-[#0f0f0f] border-b border-primary/10", style: { opacity: 1 - screenContentOpacity } },
                            React.createElement("span", { className: "w-2 h-2 rounded-full bg-[#ff5f56]" }),
                            React.createElement("span", { className: "w-2 h-2 rounded-full bg-[#ffbd2e]" }),
                            React.createElement("span", { className: "w-2 h-2 rounded-full bg-[#27c93f]" }),
                            React.createElement("span", { className: "ml-3 text-primary/40 text-[8px] font-mono tracking-wider" }, lapFile),
                            React.createElement("span", { className: "ml-auto text-primary/30 text-[8px] font-mono" }, lapTime)),
                        React.createElement("div", { className: "flex-1 p-3 font-mono text-[8px] sm:text-[10px] md:text-xs leading-[1.4] overflow-hidden relative" },
                            React.createElement("div", { className: "absolute inset-0 p-3", style: { opacity: 1 - screenContentOpacity } },
                                React.createElement("pre", { className: "text-primary/70", style: { whiteSpace: 'pre-wrap', fontFamily: 'ui-monospace, monospace' } }, lapSnippet),
                                React.createElement("span", { className: "absolute inline-block w-[5px] h-3 bg-primary/80 vivaha-breathe", style: { bottom: 24, right: 18 } })),
                            React.createElement("div", { className: "absolute inset-0", style: { opacity: screenContentOpacity } },
                                React.createElement(SmartImg, { src: storyPhoto('groomLaptop', 'groom'), alt: groom, className: "absolute inset-0", objectPosition: "center 22%" }),
                                React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" }))))),
                React.createElement("div", { className: "vivaha-laptop-base bg-gradient-to-b from-[#222] to-[#0d0d0d] rounded-b-xl", style: {
                        width: 'min(74vw, 58vh)',
                        height: 12,
                        transform: `translateY(-1px) translateZ(-4px)`,
                        marginLeft: 'auto',
                        marginRight: 'auto',
                        marginTop: -2,
                        boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
                        opacity: 1 - screenContentOpacity,
                    } })),
            React.createElement("div", { className: "vivaha-laptop-label absolute bottom-[10vh] left-0 right-0 text-center px-6", style: { opacity: labelOpacity } },
                React.createElement("p", { className: "vivaha-laptop-meta text-primary/80 text-xl sm:text-2xl md:text-3xl font-light tracking-wide" },
                    React.createElement("span", { className: "font-serif italic" }, groom),
                    React.createElement("span", { className: "mx-3 text-primary/30" }, "\u00B7"),
                    React.createElement("span", { className: "text-primary/70" }, lapAge),
                    React.createElement("span", { className: "mx-3 text-primary/30" }, "\u00B7"),
                    React.createElement("span", { className: "text-primary/70" }, lapRole)),
                React.createElement("p", { className: "vivaha-laptop-scroll text-gray-500 text-[10px] sm:text-xs tracking-[0.3em] uppercase mt-4" }, lapScroll)))));
}
function BoyPortrait() {
    const [ref, p] = useElementProgress('sticky');
    const reveal = mapRange(p, 0.0, 0.08, 0, 1);
    const exit = mapRange(p, 0.92, 1, 0, 1);
    const opacity = reveal * (1 - exit);
    const rotX = mapRange(p, 0, 1, 12, -12);
    const rotY = mapRange(p, 0, 1, -6, 6);
    const scale = mapRange(p, 0.2, 0.6, 1.04, 1) * mapRange(p, 0.7, 1, 1, 0.96);
    const imgScale = 1 + mapRange(p, 0, 1, 0, 0.06);
    const imgY = mapRange(p, 0, 1, -16, 16);
    return (React.createElement("section", { ref: ref, className: "relative bg-black", style: { height: '320vh' } },
        React.createElement("div", { className: "sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center", style: { perspective: '1400px' } },
            React.createElement("div", { className: "vivaha-portrait-card relative w-[92%] max-w-[1400px] h-[88vh] rounded-2xl md:rounded-3xl overflow-hidden", style: {
                    opacity,
                    transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`,
                    transformStyle: 'preserve-3d',
                    willChange: 'transform, opacity',
                    boxShadow: '0 80px 200px rgba(0,0,0,0.7), 0 0 0 1px rgba(222,219,200,0.08)',
                } },
                React.createElement("div", { className: "absolute inset-0", style: { transform: `translateY(${imgY}px) scale(${imgScale})` } },
                    React.createElement(SmartImg, { src: storyPhoto('groomPortrait', 'couple2'), alt: vget('couple.groom', 'Aarav'), className: "absolute inset-0", objectPosition: "62% 58%", placeholder: React.createElement(PortraitPlaceholder, { initial: (vget('couple.groom', 'Aarav') || 'A').charAt(0).toUpperCase(), name: vget('couple.groom', 'Aarav'), role: "The Groom" }) })),
                React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30 pointer-events-none" }),
                React.createElement("div", { className: "absolute inset-0 noise-overlay opacity-[0.25] mix-blend-overlay pointer-events-none" }),
                React.createElement("div", { className: "vivaha-portrait-label absolute top-6 left-6 md:top-10 md:left-10 z-10 text-primary/70 text-[10px] tracking-[0.4em] uppercase" },
                    React.createElement("span", { className: "inline-flex items-center gap-3" },
                        React.createElement("span", { className: "w-6 h-px bg-primary/60" }),
                        vget('story.boy.chapterLabel', 'Chapter II · The Groom'))),
                React.createElement("div", { className: "vivaha-portrait-index absolute top-6 right-6 md:top-10 md:right-10 z-10 text-primary/40 text-[10px] tracking-[0.4em] uppercase font-mono" }, vget('story.boy.indexLabel', '01 / 02')),
                React.createElement("div", { className: "vivaha-portrait-copy absolute bottom-8 left-6 right-6 md:bottom-14 md:left-14 md:right-14 z-10" },
                    React.createElement("h2", { className: "font-serif italic text-primary leading-[0.85]", style: { letterSpacing: '-0.03em', textShadow: '0 4px 40px rgba(0,0,0,0.7)' } },
                        React.createElement("span", { className: "vivaha-portrait-name block text-[clamp(56px,12vw,180px)]" }, vget('couple.groom', 'Aarav')),
                        React.createElement("span", { className: "block not-italic font-sans font-light text-primary/50 text-base md:text-2xl tracking-[0.5em] mt-2" }, '/ ' + vget('couple.groomDevanagari', 'आरव'))),
                    React.createElement("p", { className: "font-serif italic text-primary/85 text-base sm:text-xl md:text-2xl mt-4 max-w-xl", style: { lineHeight: 1.35 } }, '"' + vget('story.boy.quote', 'I rehearsed my vows on the 4:42 local — and forgot them all when she walked in.') + '"'))))));
}
function GirlPortrait() {
    const [ref, p] = useElementProgress('sticky');
    const reveal = mapRange(p, 0.0, 0.08, 0, 1);
    const exit = mapRange(p, 0.92, 1, 0, 1);
    const opacity = reveal * (1 - exit);
    const rotX = mapRange(p, 0, 1, 12, -12);
    const rotY = mapRange(p, 0, 1, 6, -6);
    const scale = mapRange(p, 0.2, 0.6, 1.04, 1) * mapRange(p, 0.7, 1, 1, 0.96);
    const imgScale = 1 + mapRange(p, 0, 1, 0, 0.06);
    const imgY = mapRange(p, 0, 1, 16, -16);
    return (React.createElement("section", { ref: ref, className: "relative bg-black", style: { height: '320vh' } },
        React.createElement("div", { className: "sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center", style: { perspective: '1400px' } },
            React.createElement(PetalShower, { active: true, count: 14, palette: ['#E8893B', '#D4711E', '#F0A050', '#DEDBC8'] }),
            React.createElement("div", { className: "vivaha-portrait-card relative w-[92%] max-w-[1400px] h-[88vh] rounded-2xl md:rounded-3xl overflow-hidden", style: {
                    opacity,
                    transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`,
                    transformStyle: 'preserve-3d',
                    boxShadow: '0 80px 200px rgba(0,0,0,0.7), 0 0 0 1px rgba(222,219,200,0.08)',
                } },
                React.createElement("div", { className: "absolute inset-0", style: { transform: `translateY(${imgY}px) scale(${imgScale})` } },
                    React.createElement(SmartImg, { src: storyPhoto('bridePortrait', 'couple2'), alt: vget('couple.bride', 'Diya'), className: "absolute inset-0", objectPosition: "38% 58%", placeholder: React.createElement(PortraitPlaceholder, { initial: (vget('couple.bride', 'Diya') || 'D').charAt(0).toUpperCase(), name: vget('couple.bride', 'Diya'), role: "The Bride" }) })),
                React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30 pointer-events-none" }),
                React.createElement("div", { className: "absolute inset-0 noise-overlay opacity-[0.25] mix-blend-overlay pointer-events-none" }),
                React.createElement("div", { className: "vivaha-portrait-label absolute top-6 left-6 md:top-10 md:left-10 z-10 text-primary/70 text-[10px] tracking-[0.4em] uppercase" },
                    React.createElement("span", { className: "inline-flex items-center gap-3" },
                        React.createElement("span", { className: "w-6 h-px bg-primary/60" }),
                        vget('story.girl.chapterLabel', 'Chapter III · The Bride'))),
                React.createElement("div", { className: "vivaha-portrait-index absolute top-6 right-6 md:top-10 md:right-10 z-10 text-primary/40 text-[10px] tracking-[0.4em] uppercase font-mono" }, vget('story.girl.indexLabel', '02 / 02')),
                React.createElement("div", { className: "vivaha-portrait-copy absolute bottom-8 left-6 right-6 md:bottom-14 md:left-14 md:right-14 z-10 md:text-right" },
                    React.createElement("h2", { className: "font-serif italic text-primary leading-[0.85]", style: { letterSpacing: '-0.03em', textShadow: '0 4px 40px rgba(0,0,0,0.7)' } },
                        React.createElement("span", { className: "vivaha-portrait-name block text-[clamp(56px,12vw,180px)]" }, vget('couple.bride', 'Diya')),
                        React.createElement("span", { className: "block not-italic font-sans font-light text-primary/50 text-base md:text-2xl tracking-[0.5em] mt-2" }, '/ ' + vget('couple.brideDevanagari', 'दीया'))),
                    React.createElement("p", { className: "font-serif italic text-primary/85 text-base sm:text-xl md:text-2xl mt-4 max-w-xl md:ml-auto", style: { lineHeight: 1.35 } }, '"' + vget('story.girl.quote', "He proposed on a postcard. I said yes on a voice note. We've been clumsy and certain ever since.") + '"'))))));
}
function ExtraPortrait({ scene = {}, position = 0 }) {
    const [ref, p] = useElementProgress('sticky');
    const reveal = mapRange(p, 0.0, 0.08, 0, 1);
    const exit = mapRange(p, 0.92, 1, 0, 1);
    const opacity = reveal * (1 - exit);
    const side = scene.side === 'right' ? 'right' : 'left';
    const dir = side === 'right' ? 1 : -1;
    const rotX = mapRange(p, 0, 1, 12, -12);
    const rotY = mapRange(p, 0, 1, 6 * dir, -6 * dir);
    const scale = mapRange(p, 0.2, 0.6, 1.04, 1) * mapRange(p, 0.7, 1, 1, 0.96);
    const imgScale = 1 + mapRange(p, 0, 1, 0, 0.06);
    const imgY = mapRange(p, 0, 1, -16 * dir, 16 * dir);
    const chapterLabel = scene.chapterLabel || `Chapter ${position + 4}`;
    const name = scene.name || '';
    const devanagari = scene.devanagari || '';
    const quote = scene.quote || '';
    const photoSrc = scene.photo || '';
    return (React.createElement("section", { ref: ref, className: "relative bg-black", style: { height: '320vh' } },
        React.createElement("div", { className: "sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center", style: { perspective: '1400px' } },
            scene.petals && React.createElement(PetalShower, { active: true, count: 12, palette: ['#E8893B', '#D4711E', '#F0A050', '#DEDBC8'] }),
            React.createElement("div", { className: "vivaha-portrait-card relative w-[92%] max-w-[1400px] h-[88vh] rounded-2xl md:rounded-3xl overflow-hidden", style: {
                    opacity,
                    transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`,
                    transformStyle: 'preserve-3d',
                    willChange: 'transform, opacity',
                    boxShadow: '0 80px 200px rgba(0,0,0,0.7), 0 0 0 1px rgba(222,219,200,0.08)',
                } },
                React.createElement("div", { className: "absolute inset-0", style: { transform: `translateY(${imgY}px) scale(${imgScale})` } },
                    React.createElement(SmartImg, { src: photoSrc, alt: name || chapterLabel, className: "absolute inset-0", objectPosition: "center 22%", placeholder: React.createElement(PortraitPlaceholder, { initial: (name || '✦').charAt(0).toUpperCase(), name: name || 'Photo', role: chapterLabel }) })),
                React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30 pointer-events-none" }),
                React.createElement("div", { className: "absolute inset-0 noise-overlay opacity-[0.25] mix-blend-overlay pointer-events-none" }),
                React.createElement("div", { className: "vivaha-portrait-label absolute top-6 left-6 md:top-10 md:left-10 z-10 text-primary/70 text-[10px] tracking-[0.4em] uppercase" },
                    React.createElement("span", { className: "inline-flex items-center gap-3" },
                        React.createElement("span", { className: "w-6 h-px bg-primary/60" }),
                        chapterLabel)),
                React.createElement("div", { className: "vivaha-portrait-copy absolute bottom-8 left-6 right-6 md:bottom-14 md:left-14 md:right-14 z-10 " + (side === 'right' ? 'md:text-right' : '') },
                    name && (React.createElement("h2", { className: "font-serif italic text-primary leading-[0.85]", style: { letterSpacing: '-0.03em', textShadow: '0 4px 40px rgba(0,0,0,0.7)' } },
                        React.createElement("span", { className: "vivaha-portrait-name block text-[clamp(56px,12vw,180px)]" }, name),
                        devanagari && React.createElement("span", { className: "block not-italic font-sans font-light text-primary/50 text-base md:text-2xl tracking-[0.5em] mt-2" },
                            "/ ",
                            devanagari))),
                    quote && (React.createElement("p", { className: "font-serif italic text-primary/85 text-base sm:text-xl md:text-2xl mt-4 max-w-xl " + (side === 'right' ? 'md:ml-auto' : ''), style: { lineHeight: 1.35 } },
                        "\"",
                        quote,
                        "\"")))))));
}
function TogetherScene() {
    const [ref, p] = useElementProgress('sticky');
    const split = clamp(mapRange(p, 0.0, 0.5, 1, 0));
    const reveal = mapRange(p, 0.5, 0.8, 0, 1);
    const exit = mapRange(p, 0.92, 1, 0, 1);
    const op = mapRange(p, 0.0, 0.06, 0, 1) * (1 - exit);
    return (React.createElement("section", { ref: ref, className: "relative bg-black", style: { height: '280vh' } },
        React.createElement("div", { className: "sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center" },
            React.createElement(ParticleField, { color: "#E8C792", count: 30 }),
            React.createElement("div", { className: "relative w-full max-w-[1400px] px-3 sm:px-6", style: { opacity: op } },
                React.createElement("div", { className: "relative mx-auto rounded-2xl overflow-hidden", style: { width: '100%', aspectRatio: '4/5.2', maxHeight: '86vh' } },
                    React.createElement("div", { className: "absolute inset-0 flex" },
                        React.createElement("div", { className: "relative h-full overflow-hidden", style: { width: '50%', transform: `translateX(-${split * 30}%)` } },
                            React.createElement(SmartImg, { src: storyPhoto('groomPortrait', 'couple2'), alt: vget('couple.groom', 'Aarav'), className: "absolute inset-0", objectPosition: "64% 58%" }),
                            React.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent to-black/40" })),
                        React.createElement("div", { className: "relative h-full overflow-hidden", style: { width: '50%', transform: `translateX(${split * 30}%)` } },
                            React.createElement(SmartImg, { src: storyPhoto('bridePortrait', 'couple2'), alt: vget('couple.bride', 'Diya'), className: "absolute inset-0", objectPosition: "36% 58%" }),
                            React.createElement("div", { className: "absolute inset-0 bg-gradient-to-l from-transparent to-black/40" }))),
                    React.createElement("div", { className: "absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-px bg-primary/40", style: { opacity: split } }),
                    React.createElement("div", { className: "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center", style: { transform: `translate(-50%, -50%) scale(${1 + reveal * 0.2})` } },
                        React.createElement("div", { className: "relative w-14 h-14 sm:w-20 sm:h-20 rounded-full flex items-center justify-center overflow-hidden", style: {
                                background: 'radial-gradient(circle at 50% 32%, rgba(240,200,120,0.55) 0%, rgba(184,136,70,0.5) 55%, rgba(74,40,18,0.45) 100%)',
                                border: '1px solid rgba(244, 215, 122, 0.35)',
                                boxShadow: '0 0 18px rgba(212, 165, 88, 0.22), inset 0 -3px 8px rgba(0,0,0,0.22), inset 0 2px 6px rgba(255,230,160,0.18)',
                                backdropFilter: 'blur(2px)',
                                WebkitBackdropFilter: 'blur(2px)',
                                opacity: 0.78,
                            } },
                            React.createElement("span", { style: {
                                    position: 'relative',
                                    color: 'rgba(58, 29, 10, 0.72)',
                                    fontFamily: 'Instrument Serif, serif',
                                    fontSize: 'clamp(24px, 4vw, 40px)',
                                    lineHeight: 1,
                                    fontWeight: 500,
                                    textShadow: '0 1px 2px rgba(255,230,160,0.3)',
                                    transform: 'translateY(-1px)',
                                } }, "\u0950")),
                        React.createElement("div", { className: "mt-3 text-primary/80 text-[10px] sm:text-xs tracking-[0.4em] uppercase whitespace-nowrap", style: { opacity: reveal } },
                            window.VIVAHA_DISPLAY_COUPLE.bride,
                            " \u00D7 ",
                            window.VIVAHA_DISPLAY_COUPLE.groom)),
                    React.createElement("div", { className: "absolute bottom-4 sm:bottom-6 left-0 right-0 text-center px-6", style: { opacity: reveal } },
                        React.createElement("p", { className: "font-serif italic text-primary text-2xl sm:text-3xl md:text-4xl", style: { letterSpacing: '-0.01em' } }, vget('story.together.caption', 'The world rearranged itself.')))),
                React.createElement("p", { className: "text-center mt-6 text-gray-400 text-sm sm:text-base max-w-xl mx-auto", style: { opacity: reveal } }, vget('story.together.subtext', 'Two cities, two grandmothers, two stubborn hearts — kept finding each other until they stopped needing to.'))))));
}
function CeremonyGallery({ id, label, title, eventIndex, subtitle, photos, date, venue, mapUrl, BgComp, bgProps }) {
    const [ref, p] = useElementProgress('through');
    const field = (key) => ({ 'data-ea-event-field': key, 'data-ea-event-index': eventIndex, 'data-ea-event-key': id });
    return (React.createElement("section", { id: id, ref: ref, className: "relative bg-black px-4 md:px-6 py-20 md:py-28 overflow-hidden" },
        BgComp ? React.createElement(BgComp, { ...(bgProps || {}) }) : null,
        React.createElement("div", { className: "absolute inset-0 pointer-events-none", style: { background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.7) 90%)' } }),
        React.createElement("div", { className: "relative max-w-7xl mx-auto" },
            React.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10 mb-10 md:mb-14 items-end" },
                React.createElement("div", { className: "lg:col-span-7" },
                    React.createElement("p", { ...field('category'), className: "text-primary/50 text-[10px] sm:text-xs tracking-[0.4em] uppercase mb-4" }, label),
                    React.createElement("h2", { "data-ea-event-name": eventIndex, "data-ea-event-id": id, className: "font-serif italic text-primary text-4xl sm:text-5xl md:text-6xl lg:text-7xl", style: { letterSpacing: '-0.02em', lineHeight: 1 } }, title),
                    React.createElement("p", { ...field('description'), className: "text-gray-400 mt-5 max-w-xl text-sm sm:text-base", style: { lineHeight: 1.6 } }, subtitle)),
                React.createElement("div", { className: "lg:col-span-5 lg:text-right" },
                    React.createElement("dl", { className: "grid grid-cols-3 gap-4 sm:gap-6 lg:justify-end" },
                        React.createElement("div", { className: "text-left lg:text-right" },
                            React.createElement("dt", { ...field('dateLabel'), className: "text-primary/40 text-[10px] sm:text-xs tracking-[0.3em] uppercase mb-1.5" }, "When"),
                            React.createElement("dd", { ...field('date'), className: "text-primary text-xs sm:text-sm", style: { lineHeight: 1.4 } }, date)),
                        React.createElement("div", { className: "text-left lg:text-right" },
                            React.createElement("dt", { ...field('venueLabel'), className: "text-primary/40 text-[10px] sm:text-xs tracking-[0.3em] uppercase mb-1.5" }, "Where"),
                            React.createElement("dd", { ...field('venue'), className: "text-primary text-xs sm:text-sm", style: { lineHeight: 1.4 } }, venue)),
                        React.createElement("div", { className: "text-left lg:text-right" },
                            React.createElement("dt", { ...field('directionsLabel'), className: "text-primary/40 text-[10px] sm:text-xs tracking-[0.3em] uppercase mb-1.5" }, "Map"),
                            React.createElement("dd", null,
                                React.createElement("a", { href: mapUrl, target: "_blank", rel: "noopener noreferrer", "data-hover": true, className: "group inline-flex items-center gap-1.5 text-primary text-xs sm:text-sm border-b border-primary/40 hover:border-primary transition-colors lg:flex-row-reverse", style: { lineHeight: 1.4 } },
                                    React.createElement("span", { ...field('mapLabel') }, "Open in Maps"),
                                    React.createElement("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", className: "transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" },
                                        React.createElement("path", { d: "M7 17L17 7M17 7H9M17 7V15", strokeLinecap: "round", strokeLinejoin: "round" })))))))),
            React.createElement("div", { className: "grid gap-3 sm:gap-4", style: { display: photos.length ? "grid" : "none", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))" } }, photos.map((ph, i) => {
                const off = (p - 0.5) * (i % 2 === 0 ? 40 : -30);
                return (React.createElement("div", { key: i, className: "relative rounded-xl md:rounded-2xl overflow-hidden", style: { aspectRatio: '4 / 5', transform: `translateY(${off}px)`, transition: 'transform 0.05s linear' } },
                    React.createElement(SmartImg, { src: ph.src, alt: ph.alt, className: "absolute inset-0", objectPosition: ph.position || 'center' }),
                    React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" }),
                    ph.caption && (React.createElement("div", { className: "absolute bottom-3 left-3 right-3 text-primary text-xs sm:text-sm font-light tracking-wide" }, ph.caption))));
            })))));
}
const CEREMONY_BG = {
    mehendi: { Comp: MarigoldFloat, props: { count: 12 } },
    haldi: { Comp: ParticleField, props: { color: '#FFC872', count: 50, mouseInteractive: true } },
    pheras: { Comp: ParticleField, props: { color: '#FFC872', count: 35, speed: 0.2 } },
};
function VivahaCeremonyGallery({ event, eventIndex }) {
    const bg = Object.hasOwn(CEREMONY_BG, event.id) ? CEREMONY_BG[event.id] : CEREMONY_BG.pheras;
    return (React.createElement(CeremonyGallery, { id: event.id, label: event.label, title: event.title, eventIndex: eventIndex, subtitle: event.subtitle, date: event.date, venue: event.venue, mapUrl: event.mapsLink || vget('couple.mapsLink', '#'), photos: (event.photos || []).filter(photo => photo?.src).slice(0, 20), BgComp: bg.Comp, bgProps: bg.props }));
}
function HorizontalPhotoStrip() {
    const [ref, p] = useElementProgress('sticky');
    const photos = (vget('story.photoStrip.frames', null)
        || (window.VIVAHA_DEFAULTS && window.VIVAHA_DEFAULTS.story.photoStrip.frames)
        || []).filter(Boolean);
    const trackRef = _sUseRef(null);
    const [maxPct, setMaxPct] = _sUseState(78);
    _sUseEffect(() => {
        function measure() {
            const el = trackRef.current;
            if (!el)
                return;
            const trackWidth = el.scrollWidth;
            const vw = window.innerWidth || 1;
            if (trackWidth <= vw) {
                setMaxPct(0);
                return;
            }
            setMaxPct(((trackWidth - vw) / trackWidth) * 100);
        }
        measure();
        let ro;
        if (typeof ResizeObserver !== 'undefined' && trackRef.current) {
            ro = new ResizeObserver(measure);
            ro.observe(trackRef.current);
        }
        window.addEventListener('resize', measure);
        const t = setTimeout(measure, 600);
        return () => {
            if (ro)
                ro.disconnect();
            window.removeEventListener('resize', measure);
            clearTimeout(t);
        };
    }, [photos.length]);
    if (!photos.length)
        return null;
    const heightVh = Math.max(170, 100 + photos.length * 70);
    const translateXPercent = -p * maxPct;
    const configuredKicker = vget('story.photoStrip.kicker', 'Our story');
    const photoKicker = configuredKicker === 'Seven Years · Six Frames' && photos.length !== 6
        ? 'Our story · ' + photos.length + (photos.length === 1 ? ' frame' : ' frames')
        : configuredKicker;
    return (React.createElement("section", { "data-vivaha-photo-strip": true, ref: ref, className: "relative bg-black", style: { height: `${heightVh}vh` } },
        React.createElement("div", { className: "sticky top-0 h-screen w-full overflow-hidden flex flex-col" },
            React.createElement("div", { className: "absolute top-8 left-6 md:top-16 md:left-14 z-10 max-w-md pr-6" },
                React.createElement("p", { className: "text-primary/50 text-[10px] sm:text-xs tracking-[0.4em] uppercase mb-3 flex items-center gap-3" },
                    React.createElement("span", { className: "w-6 h-px bg-primary/40" }),
                    React.createElement("span", null, photoKicker)),
                React.createElement("h2", { className: "font-serif italic text-primary text-3xl sm:text-4xl md:text-5xl lg:text-6xl", style: { letterSpacing: '-0.02em', lineHeight: 1 } }, vget('story.photoStrip.title', 'How they got here.'))),
            React.createElement("div", { className: "absolute top-1/2 right-6 md:right-10 -translate-y-1/2 z-10 hidden md:flex flex-col items-end gap-3 text-primary/40 text-[10px] tracking-[0.3em] uppercase" },
                React.createElement("span", null,
                    String(Math.min(photos.length, Math.floor(p * photos.length) + 1)).padStart(2, '0'),
                    " / ",
                    String(photos.length).padStart(2, '0')),
                React.createElement("span", { className: "block w-px bg-primary/20", style: { height: 120 } },
                    React.createElement("span", { className: "block w-full bg-primary", style: { height: `${p * 100}%` } }))),
            React.createElement("div", { className: "flex items-center h-full w-full" },
                React.createElement("div", { ref: trackRef, className: "flex gap-4 md:gap-6 will-change-transform", style: { transform: `translateX(${translateXPercent}%)`, paddingLeft: '12vw', paddingRight: '12vw', transition: 'transform 0.05s linear' } }, photos.map((ph, i) => (React.createElement("div", { key: i, "data-ea-vivaha-photo": i + 1, className: "relative flex-shrink-0 rounded-2xl md:rounded-3xl overflow-hidden", style: { width: 'min(92vw, 1100px)', height: '78vh', boxShadow: '0 30px 80px rgba(0,0,0,0.5)' } },
                    React.createElement(SmartImg, { src: ph.src, alt: ph.caption, className: "absolute inset-0" }),
                    React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" }),
                    React.createElement("div", { "data-ea-photo-year": true, className: "absolute top-5 left-5 text-primary/70 text-[10px] tracking-[0.3em] uppercase font-mono" }, ph.year),
                    React.createElement("div", { className: "absolute top-5 right-5 text-primary/40 text-[10px] tracking-[0.3em] uppercase font-mono" }, String(i + 1).padStart(2, '0')),
                    React.createElement("div", { className: "absolute bottom-6 left-6 right-6" },
                        React.createElement("p", { "data-ea-photo-caption": true, className: "font-serif italic text-primary text-xl sm:text-2xl md:text-3xl lg:text-4xl", style: { letterSpacing: '-0.01em', lineHeight: 1.1 } }, ph.caption))))))))));
}
Object.assign(window, {
    SmartImg,
    PHOTOS,
    LaptopScene,
    BoyPortrait,
    GirlPortrait,
    ExtraPortrait,
    TogetherScene,
    HorizontalPhotoStrip,
    VivahaCeremonyGallery,
});
