const { useRef: _tUseRef, useEffect: _tUseEffect } = React;
function MomentBreak({ eyebrow, text, sub, footer, height = '130vh', italic = true, accent, sideMark }) {
    const [ref, p] = useElementProgress('sticky');
    const containerOp = mapRange(p, 0.05, 0.25, 0, 1) * (1 - mapRange(p, 0.78, 0.95, 0, 1));
    const typeP = clamp(mapRange(p, 0.18, 0.6, 0, 1));
    const text2 = text || '';
    const visible = Math.floor(text2.length * typeP);
    const subOp = mapRange(p, 0.55, 0.75, 0, 1) * (1 - mapRange(p, 0.82, 0.95, 0, 1));
    const eyebrowOp = mapRange(p, 0.08, 0.22, 0, 1) * (1 - mapRange(p, 0.82, 0.95, 0, 1));
    const lineGrow = mapRange(p, 0.1, 0.55, 0, 1);
    const enterScale = mapRange(p, 0.05, 0.3, 0.96, 1);
    return (React.createElement("section", { ref: ref, className: "relative bg-black", style: { height } },
        React.createElement("div", { className: "sticky top-0 h-screen flex items-center justify-center px-6 overflow-hidden" },
            React.createElement("span", { className: "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/40", style: { width: 4, height: 4, opacity: containerOp * 0.6, boxShadow: '0 0 24px rgba(222,219,200,0.4)' } }),
            React.createElement("span", { className: "absolute top-1/2 right-1/2 h-px bg-primary/30", style: { width: `${lineGrow * 40}vw`, marginRight: 60, opacity: containerOp } }),
            React.createElement("span", { className: "absolute top-1/2 left-1/2 h-px bg-primary/30", style: { width: `${lineGrow * 40}vw`, marginLeft: 60, opacity: containerOp } }),
            sideMark && (React.createElement("span", { className: "absolute top-8 left-1/2 -translate-x-1/2 text-primary/30 text-[9px] tracking-[0.5em] uppercase whitespace-nowrap", style: { opacity: containerOp } }, sideMark)),
            React.createElement("div", { className: "text-center max-w-3xl relative", style: { opacity: containerOp, transform: `scale(${enterScale})` } },
                eyebrow && React.createElement("p", { className: "text-primary/40 text-[10px] tracking-[0.4em] uppercase mb-8", style: { opacity: eyebrowOp } }, eyebrow),
                React.createElement("p", { className: `${italic ? 'font-serif italic' : 'font-sans font-light'} text-2xl sm:text-3xl md:text-5xl lg:text-6xl`, style: { color: accent || '#E1E0CC', letterSpacing: '-0.02em', lineHeight: 1.15 } },
                    text2.slice(0, visible),
                    typeP > 0 && typeP < 1 && (React.createElement("span", { className: "inline-block align-middle ml-1 vivaha-breathe", style: { width: 2, height: '0.85em', background: '#E1E0CC' } }))),
                sub && React.createElement("p", { className: "text-gray-500 text-sm sm:text-base mt-6 max-w-xl mx-auto", style: { opacity: subOp, lineHeight: 1.6 } }, sub),
                footer && React.createElement("p", { className: "text-primary/40 text-[10px] tracking-[0.4em] uppercase mt-8", style: { opacity: subOp } }, footer)))));
}
function PinDropSilence({ height = '280vh', label = 'a quiet moment' }) {
    const [ref, p] = useElementProgress('sticky');
    const opacity = mapRange(p, 0.1, 0.3, 0, 1) * (1 - mapRange(p, 0.7, 0.9, 0, 1));
    return (React.createElement("section", { ref: ref, className: "relative bg-black", style: { height } },
        React.createElement("div", { className: "sticky top-0 h-screen flex items-center justify-center overflow-hidden" },
            React.createElement("div", { className: "absolute inset-0", style: { opacity } },
                React.createElement(StarField, { count: 80, opacity: 0.6 })),
            React.createElement("div", { className: "relative w-32 h-32 flex items-center justify-center", style: { opacity } },
                React.createElement("div", { className: "absolute inset-0 rounded-full border border-primary/30 vivaha-pulse" }),
                React.createElement("div", { className: "absolute inset-5 rounded-full border border-primary/20 vivaha-pulse", style: { animationDelay: '0.6s' } }),
                React.createElement("div", { className: "absolute inset-10 rounded-full bg-primary/30 vivaha-pulse", style: { animationDelay: '1.2s' } })),
            React.createElement("span", { className: "absolute bottom-24 left-1/2 -translate-x-1/2 text-primary/40 text-[10px] tracking-[0.4em] uppercase whitespace-nowrap", style: { opacity } }, label))));
}
function CountdownReveal({ numerals = ['III', 'II', 'I'], finalText = 'And then she walked in.', height = '560vh' }) {
    const [ref, p] = useElementProgress('sticky');
    const N = numerals.length;
    const segLen = 0.62 / N;
    let activeIdx = -1;
    for (let i = 0; i < N; i++) {
        const start = 0.12 + i * segLen;
        const end = start + segLen;
        if (p >= start && p < end) {
            activeIdx = i;
            break;
        }
    }
    const finalP = clamp(mapRange(p, 0.12 + N * segLen + 0.02, 0.9, 0, 1));
    const containerOp = mapRange(p, 0.05, 0.18, 0, 1) * (1 - mapRange(p, 0.92, 0.99, 0, 1));
    return (React.createElement("section", { ref: ref, className: "relative bg-black", style: { height } },
        React.createElement("div", { className: "sticky top-0 h-screen flex items-center justify-center overflow-hidden" },
            React.createElement("div", { className: "absolute inset-0 flex items-center justify-center", style: { opacity: containerOp } }, numerals.map((n, i) => {
                const start = 0.12 + i * segLen;
                const end = start + segLen;
                const localP = clamp(mapRange(p, start, end, 0, 1));
                const op = i === activeIdx ? Math.min(1, Math.sin(localP * Math.PI) * 2.2) : 0;
                const scl = 0.88 + Math.sin(localP * Math.PI) * 0.28;
                return (React.createElement("span", { key: i, className: "absolute font-serif italic", style: {
                        color: '#E1E0CC',
                        fontSize: 'clamp(120px, 22vw, 360px)',
                        letterSpacing: '-0.04em',
                        opacity: op,
                        transform: `scale(${scl})`,
                        textShadow: '0 0 60px rgba(232, 199, 146, 0.6)',
                        lineHeight: 1,
                    } }, n));
            })),
            React.createElement("div", { className: "absolute inset-0 flex items-center justify-center text-center px-6", style: { opacity: finalP * containerOp } },
                React.createElement("p", { className: "font-serif italic text-primary text-3xl sm:text-4xl md:text-5xl lg:text-6xl", style: { letterSpacing: '-0.02em', lineHeight: 1.1, transform: `scale(${0.9 + finalP * 0.1})` } },
                    finalText.slice(0, Math.floor(finalText.length * finalP)),
                    finalP > 0 && finalP < 1 && (React.createElement("span", { className: "inline-block align-middle ml-1 vivaha-breathe", style: { width: 2, height: '0.85em', background: '#E1E0CC' } })))))));
}
Object.assign(window, { MomentBreak, PinDropSilence, CountdownReveal });
