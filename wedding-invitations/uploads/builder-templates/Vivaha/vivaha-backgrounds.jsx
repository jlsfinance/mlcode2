const { useRef: _bUseRef, useEffect: _bUseEffect, useState: _bUseState, useMemo: _bUseMemo } = React;
function CodeRain({ opacity = 0.18 }) {
    const ref = _bUseRef(null);
    _bUseEffect(() => {
        const canvas = ref.current;
        if (!canvas)
            return;
        const ctx = canvas.getContext('2d');
        let raf;
        let columns = [];
        const dpr = window.devicePixelRatio || 1;
        let mouseX = -9999, mouseY = -9999;
        const glyphs = '01{}<>()[]; ifelseconstvarletfunctionreturnasync<>=αβγΩDiyaAaravvivahaprema'.split('');
        function resize() {
            canvas.width = canvas.offsetWidth * dpr;
            canvas.height = canvas.offsetHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const w = canvas.offsetWidth;
            const h = canvas.offsetHeight;
            const fontSize = 14;
            const cols = Math.ceil(w / fontSize);
            columns = [];
            for (let i = 0; i < cols; i++) {
                columns.push({ x: i * fontSize, y: Math.random() * h, speed: 0.8 + Math.random() * 2, fontSize });
            }
        }
        resize();
        window.addEventListener('resize', resize);
        function onMove(e) {
            const r = canvas.getBoundingClientRect();
            mouseX = e.clientX - r.left;
            mouseY = e.clientY - r.top;
        }
        canvas.parentElement && canvas.parentElement.addEventListener('mousemove', onMove);
        function loop() {
            ctx.fillStyle = 'rgba(0,0,0,0.12)';
            ctx.fillRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
            ctx.font = '14px ui-monospace, "Menlo", monospace';
            for (const c of columns) {
                const dx = c.x - mouseX;
                const dy = c.y - mouseY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const boost = dist < 140 ? (140 - dist) / 140 : 0;
                const alpha = (0.25 + boost * 0.55) * opacity * 4;
                ctx.fillStyle = boost > 0.2 ? `rgba(232,199,146,${alpha})` : `rgba(222,219,200,${alpha * 0.6})`;
                const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
                ctx.fillText(ch, c.x, c.y);
                c.y += c.speed + boost * 2;
                if (c.y > canvas.offsetHeight) {
                    c.y = -20;
                    c.speed = 0.8 + Math.random() * 2;
                }
            }
            raf = requestAnimationFrame(loop);
        }
        loop();
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            canvas.parentElement && canvas.parentElement.removeEventListener('mousemove', onMove);
        };
    }, [opacity]);
    return React.createElement("canvas", { ref: ref, className: "absolute inset-0 w-full h-full pointer-events-none", style: { opacity } });
}
function ParticleField({ color = '#DEDBC8', count = 50, mouseInteractive = true, speed = 0.5 }) {
    const ref = _bUseRef(null);
    _bUseEffect(() => {
        const canvas = ref.current;
        if (!canvas)
            return;
        const ctx = canvas.getContext('2d');
        let raf;
        let particles = [];
        const dpr = window.devicePixelRatio || 1;
        let mouseX = -9999, mouseY = -9999;
        function resize() {
            canvas.width = canvas.offsetWidth * dpr;
            canvas.height = canvas.offsetHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            particles = [];
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * canvas.offsetWidth,
                    y: Math.random() * canvas.offsetHeight,
                    vx: (Math.random() - 0.5) * speed,
                    vy: (Math.random() - 0.5) * speed - 0.2,
                    r: 0.8 + Math.random() * 2.5,
                    life: Math.random() * Math.PI * 2,
                });
            }
        }
        resize();
        window.addEventListener('resize', resize);
        function onMove(e) {
            const r = canvas.getBoundingClientRect();
            mouseX = e.clientX - r.left;
            mouseY = e.clientY - r.top;
        }
        if (mouseInteractive) {
            canvas.parentElement && canvas.parentElement.addEventListener('mousemove', onMove);
        }
        function loop() {
            ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
            const w = canvas.offsetWidth, h = canvas.offsetHeight;
            for (const p of particles) {
                if (mouseInteractive) {
                    const dx = p.x - mouseX;
                    const dy = p.y - mouseY;
                    const d = Math.sqrt(dx * dx + dy * dy);
                    if (d < 120) {
                        const f = (120 - d) / 120;
                        p.vx += (dx / d) * f * 0.6;
                        p.vy += (dy / d) * f * 0.6;
                    }
                }
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.96;
                p.vy *= 0.96;
                p.life += 0.04;
                if (p.x < -20)
                    p.x = w + 20;
                if (p.x > w + 20)
                    p.x = -20;
                if (p.y < -20)
                    p.y = h + 20;
                if (p.y > h + 20)
                    p.y = -20;
                const flicker = 0.5 + 0.5 * Math.sin(p.life);
                ctx.globalAlpha = 0.35 + flicker * 0.55;
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 0.12 * flicker;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
            raf = requestAnimationFrame(loop);
        }
        loop();
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            canvas.parentElement && canvas.parentElement.removeEventListener('mousemove', onMove);
        };
    }, [color, count, mouseInteractive, speed]);
    return React.createElement("canvas", { ref: ref, className: "absolute inset-0 w-full h-full pointer-events-none" });
}
function MandalaBg({ opacity = 0.07, rotationSpeed = 90 }) {
    return (React.createElement("div", { className: "absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden", style: { opacity } },
        React.createElement("svg", { viewBox: "0 0 800 800", className: "w-[140vw] h-[140vw] max-w-none", style: { animation: `vivahaSlowSpin ${rotationSpeed}s linear infinite` }, fill: "none", stroke: "#DEDBC8", strokeWidth: "0.8" },
            React.createElement("g", { transform: "translate(400 400)" },
                Array.from({ length: 24 }).map((_, i) => (React.createElement("g", { key: i, transform: `rotate(${i * 15})` },
                    React.createElement("circle", { cx: "0", cy: "-280", r: "40" }),
                    React.createElement("path", { d: "M0 -200 C 30 -240, -30 -240, 0 -200 Z", fill: "#DEDBC8", fillOpacity: "0.3" }),
                    React.createElement("line", { x1: "0", y1: "-160", x2: "0", y2: "-340" }),
                    React.createElement("circle", { cx: "0", cy: "-340", r: "6", fill: "#DEDBC8", fillOpacity: "0.4" })))),
                React.createElement("circle", { r: "160" }),
                React.createElement("circle", { r: "100" }),
                React.createElement("circle", { r: "60", strokeWidth: "1.5" }),
                React.createElement("circle", { r: "20", fill: "#DEDBC8", fillOpacity: "0.2" }),
                Array.from({ length: 12 }).map((_, i) => (React.createElement("g", { key: i, transform: `rotate(${i * 30})` },
                    React.createElement("path", { d: "M 60 0 L 100 -15 L 140 0 L 100 15 Z", fill: "#DEDBC8", fillOpacity: "0.15" }))))))));
}
function StarField({ count = 80, opacity = 0.8 }) {
    const stars = _bUseMemo(() => {
        const arr = [];
        for (let i = 0; i < count; i++) {
            arr.push({
                left: (i * 137) % 100,
                top: (i * 79) % 100,
                size: 1 + (i % 3) * 0.7,
                delay: (i * 0.3) % 5,
                duration: 2 + (i % 4),
            });
        }
        return arr;
    }, [count]);
    return (React.createElement("div", { className: "absolute inset-0 pointer-events-none", style: { opacity } }, stars.map((s, i) => (React.createElement("span", { key: i, className: "absolute rounded-full bg-primary", style: {
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animation: `vivahaTwinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
            boxShadow: `0 0 ${s.size * 4}px rgba(222,219,200,0.8)`,
        } })))));
}
function DiyaLights({ count = 7 }) {
    const arr = _bUseMemo(() => Array.from({ length: count }, (_, i) => ({ left: ((i + 1) / (count + 1)) * 100, delay: i * 0.3 })), [count]);
    return (React.createElement("div", { className: "absolute bottom-0 left-0 right-0 h-20 pointer-events-none" }, arr.map((d, i) => (React.createElement("div", { key: i, className: "absolute bottom-2", style: { left: `${d.left}%`, transform: 'translateX(-50%)' } },
        React.createElement("div", { className: "w-3 h-3 rounded-full", style: {
                background: 'radial-gradient(circle, #FFC872 0%, #E8893B 60%, transparent 90%)',
                boxShadow: '0 0 24px 6px rgba(232, 137, 59, 0.6), 0 0 8px 2px #FFC872',
                animation: `vivahaFlicker 3s ease-in-out ${d.delay}s infinite`,
            } }),
        React.createElement("div", { className: "w-4 h-1.5 rounded-full -mt-0.5 ml-[-2px]", style: { background: 'linear-gradient(to bottom, #6b4a1f, #3a2510)' } }))))));
}
function MarigoldFloat({ count = 14 }) {
    const blooms = _bUseMemo(() => {
        const arr = [];
        for (let i = 0; i < count; i++) {
            arr.push({
                left: (i * 41) % 100,
                delay: (i * 0.9) % 12,
                duration: 18 + (i * 3) % 8,
                size: 18 + (i * 5) % 14,
                drift: (i % 2 ? 1 : -1) * (30 + (i * 9) % 60),
                rotate: (i * 23) % 360,
            });
        }
        return arr;
    }, [count]);
    return (React.createElement("div", { className: "absolute inset-0 pointer-events-none overflow-hidden" }, blooms.map((b, i) => (React.createElement("svg", { key: i, viewBox: "0 0 60 60", width: b.size, height: b.size, className: "absolute", style: {
            left: `${b.left}%`,
            top: '-8%',
            animation: `petalFallV2 ${b.duration}s linear ${b.delay}s infinite`,
            ['--drift']: `${b.drift}px`,
            transform: `rotate(${b.rotate}deg)`,
            opacity: 0.45,
        } },
        React.createElement("g", { transform: "translate(30 30)" },
            Array.from({ length: 12 }).map((_, j) => (React.createElement("ellipse", { key: j, cx: "0", cy: "-14", rx: "5", ry: "10", fill: ['#E8893B', '#D4711E', '#F0A050', '#C85E10'][j % 4], transform: `rotate(${j * 30})`, opacity: "0.85" }))),
            React.createElement("circle", { r: "6", fill: "#8B3A0E" })))))));
}
function RangoliBg({ opacity = 0.08 }) {
    return (React.createElement("div", { className: "absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden", style: { opacity } },
        React.createElement("svg", { viewBox: "0 0 800 800", className: "w-[120vw] h-[120vw] max-w-none", fill: "none", stroke: "#E8C792", strokeWidth: "1" },
            React.createElement("g", { transform: "translate(400 400)" },
                [60, 110, 170, 230, 300].map((r, i) => (React.createElement("circle", { key: i, r: r, strokeOpacity: 0.4 - i * 0.05 }))),
                Array.from({ length: 16 }).map((_, i) => (React.createElement("g", { key: i, transform: `rotate(${i * 22.5})` },
                    React.createElement("path", { d: "M 60 0 Q 120 -30, 180 0 Q 120 30, 60 0", fill: "#E8C792", fillOpacity: "0.12" }),
                    React.createElement("path", { d: "M 200 0 Q 240 -25, 280 0 Q 240 25, 200 0", fill: "#E8C792", fillOpacity: "0.08" }),
                    React.createElement("circle", { cx: "240", cy: "0", r: "3", fill: "#E8C792", fillOpacity: "0.4" })))),
                React.createElement("g", { style: { animation: 'vivahaSlowSpin 120s linear infinite reverse', transformOrigin: 'center' } }, Array.from({ length: 8 }).map((_, i) => (React.createElement("g", { key: i, transform: `rotate(${i * 45})` },
                    React.createElement("path", { d: "M 0 -340 L 12 -360 L 0 -380 L -12 -360 Z", fill: "#E8C792", fillOpacity: "0.3" })))))))));
}
Object.assign(window, {
    CodeRain,
    ParticleField,
    MandalaBg,
    StarField,
    DiyaLights,
    MarigoldFloat,
    RangoliBg,
});
