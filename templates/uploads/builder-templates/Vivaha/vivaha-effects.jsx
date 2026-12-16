const { useRef: __useRef, useEffect: __useEffect, useState: __useState, useCallback: __useCallback, useMemo: __useMemo } = React;
function useMouseTilt(max = 12) {
    const ref = __useRef(null);
    const [t, setT] = __useState({ rx: 0, ry: 0, hover: false });
    __useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        function onMove(e) {
            const rect = el.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            setT({ rx: -y * max, ry: x * max, hover: true });
        }
        function onLeave() { setT({ rx: 0, ry: 0, hover: false }); }
        el.addEventListener('mousemove', onMove);
        el.addEventListener('mouseleave', onLeave);
        return () => {
            el.removeEventListener('mousemove', onMove);
            el.removeEventListener('mouseleave', onLeave);
        };
    }, [max]);
    return [ref, t];
}
function Fireworks({ active = false, autoBurst = false, accent = '#DEDBC8' }) {
    const canvasRef = __useRef(null);
    const particlesRef = __useRef([]);
    const rafRef = __useRef(null);
    const lastAutoRef = __useRef(0);
    const burst = __useCallback((x, y, opts = {}) => {
        const count = opts.count || 60;
        const speed = opts.speed || 6;
        const colors = opts.colors || ['#DEDBC8', '#E8C792', '#D4A574', '#F0E6C8', '#FFB347'];
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
            const v = speed * (0.6 + Math.random() * 0.8);
            particlesRef.current.push({
                x, y,
                vx: Math.cos(angle) * v,
                vy: Math.sin(angle) * v,
                life: 1,
                decay: 0.012 + Math.random() * 0.012,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: 1.5 + Math.random() * 2.5,
                gravity: 0.06,
            });
        }
    }, []);
    __useEffect(() => {
        if (!active)
            return;
        const canvas = canvasRef.current;
        if (!canvas)
            return;
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        function resize() {
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            canvas.style.width = window.innerWidth + 'px';
            canvas.style.height = window.innerHeight + 'px';
            ctx.scale(dpr, dpr);
        }
        resize();
        window.addEventListener('resize', resize);
        function loop(t) {
            ctx.fillStyle = 'rgba(0,0,0,0.18)';
            ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr);
            if (autoBurst && t - lastAutoRef.current > 700 + Math.random() * 900) {
                const x = window.innerWidth * (0.15 + Math.random() * 0.7);
                const y = window.innerHeight * (0.15 + Math.random() * 0.5);
                burst(x, y, { count: 50 + Math.floor(Math.random() * 40) });
                lastAutoRef.current = t;
            }
            const arr = particlesRef.current;
            for (let i = arr.length - 1; i >= 0; i--) {
                const p = arr[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vy += p.gravity;
                p.vx *= 0.985;
                p.vy *= 0.985;
                p.life -= p.decay;
                if (p.life <= 0) {
                    arr.splice(i, 1);
                    continue;
                }
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = Math.max(0, p.life) * 0.25;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
            rafRef.current = requestAnimationFrame(loop);
        }
        rafRef.current = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(rafRef.current);
            window.removeEventListener('resize', resize);
        };
    }, [active, autoBurst, burst]);
    __useEffect(() => {
        if (canvasRef.current)
            canvasRef.current.__burst = burst;
    }, [burst]);
    return (React.createElement("canvas", { ref: canvasRef, className: "pointer-events-none fixed inset-0 z-[60]", style: { opacity: active ? 1 : 0, transition: 'opacity 0.4s', mixBlendMode: 'screen' } }));
}
function PetalShower({ active = false, count = 36, palette = ['#E8C792', '#D4A574', '#DEDBC8', '#F0E0A0'] }) {
    const petals = __useMemo(() => {
        const arr = [];
        for (let i = 0; i < count; i++) {
            arr.push({
                left: (i * 37 + Math.random() * 11) % 100,
                delay: (i * 0.4) % 10,
                duration: 8 + ((i * 7) % 8),
                size: 7 + ((i * 3) % 9),
                color: palette[i % palette.length],
                drift: (i % 2 === 0 ? 1 : -1) * (40 + (i * 11) % 60),
            });
        }
        return arr;
    }, [count, palette]);
    return (React.createElement("div", { className: "absolute inset-0 pointer-events-none overflow-hidden", style: { opacity: active ? 1 : 0, transition: 'opacity 0.6s' } }, petals.map((p, i) => (React.createElement("span", { key: i, className: "absolute", style: {
            left: `${p.left}%`,
            top: '-6%',
            width: p.size,
            height: p.size * 1.4,
            background: `radial-gradient(ellipse at 30% 30%, ${p.color} 0%, ${p.color}99 50%, transparent 100%)`,
            borderRadius: '50% 10% 50% 10%',
            opacity: 0.65,
            animation: `petalFallV2 ${p.duration}s linear ${p.delay}s infinite`,
            ['--drift']: `${p.drift}px`,
            filter: 'blur(0.4px)',
        } })))));
}
function ScratchToReveal({ children, label = 'Scratch to reveal', onReveal, threshold = 0.32, className = '' }) {
    const wrapRef = __useRef(null);
    const canvasRef = __useRef(null);
    const drawingRef = __useRef(false);
    const lastPtRef = __useRef(null);
    const revealedRef = __useRef(false);
    const [revealed, setRevealed] = __useState(false);
    const [scratched, setScratched] = __useState(0);
    __useEffect(() => {
        const wrap = wrapRef.current;
        const canvas = canvasRef.current;
        if (!wrap || !canvas)
            return;
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        function paintVeil() {
            const w = wrap.clientWidth;
            const h = wrap.clientHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#3a2f1c');
            grad.addColorStop(0.4, '#8a6b2f');
            grad.addColorStop(0.7, '#c89a3e');
            grad.addColorStop(1, '#4f3a1d');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
            ctx.globalAlpha = 0.18;
            ctx.strokeStyle = '#2a1f10';
            ctx.lineWidth = 1;
            for (let i = 0; i < 300; i++) {
                ctx.beginPath();
                const x = Math.random() * w;
                const y = Math.random() * h;
                ctx.moveTo(x, y);
                ctx.lineTo(x + Math.random() * 60 - 30, y + Math.random() * 4 - 2);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
            ctx.fillStyle = 'rgba(255,235,180,0.85)';
            ctx.font = '600 14px "Almarai", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const lines = label.split('\n');
            lines.forEach((line, i) => {
                ctx.fillText(line.toUpperCase().split('').join(' '), w / 2, h / 2 - 16 + i * 22);
            });
            ctx.font = '14px serif';
            ctx.fillStyle = 'rgba(255,235,180,0.55)';
            ctx.fillText('✦  ✦  ✦', w / 2, h / 2 + 28);
        }
        paintVeil();
        window.addEventListener('resize', paintVeil);
        function getPt(e) {
            const rect = canvas.getBoundingClientRect();
            const touch = e.touches && e.touches[0];
            const cx = touch ? touch.clientX : e.clientX;
            const cy = touch ? touch.clientY : e.clientY;
            return { x: cx - rect.left, y: cy - rect.top };
        }
        function erase(p) {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 36, 0, Math.PI * 2);
            ctx.fill();
            if (lastPtRef.current) {
                ctx.lineWidth = 72;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
                ctx.lineTo(p.x, p.y);
                ctx.stroke();
            }
            lastPtRef.current = p;
            ctx.globalCompositeOperation = 'source-over';
        }
        function sample() {
            const w = canvas.width, h = canvas.height;
            const step = Math.max(8, Math.floor(w / 50));
            const data = ctx.getImageData(0, 0, w, h).data;
            let total = 0, clear = 0;
            for (let y = 0; y < h; y += step) {
                for (let x = 0; x < w; x += step) {
                    const i = (y * w + x) * 4 + 3;
                    total++;
                    if (data[i] < 40)
                        clear++;
                }
            }
            return clear / total;
        }
        function onDown(e) { e.preventDefault(); drawingRef.current = true; lastPtRef.current = null; erase(getPt(e)); }
        function onMove(e) {
            if (!drawingRef.current)
                return;
            e.preventDefault();
            erase(getPt(e));
        }
        function onUp() {
            if (!drawingRef.current)
                return;
            drawingRef.current = false;
            lastPtRef.current = null;
            try {
                const ratio = sample();
                setScratched(ratio);
                if (!revealedRef.current && ratio > threshold) {
                    revealedRef.current = true;
                    ctx.globalCompositeOperation = 'destination-out';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.globalCompositeOperation = 'source-over';
                    setRevealed(true);
                    if (onReveal)
                        onReveal();
                }
            }
            catch (_) { }
        }
        canvas.addEventListener('mousedown', onDown);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        canvas.addEventListener('touchstart', onDown, { passive: false });
        window.addEventListener('touchmove', onMove, { passive: false });
        window.addEventListener('touchend', onUp);
        return () => {
            window.removeEventListener('resize', paintVeil);
            canvas.removeEventListener('mousedown', onDown);
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            canvas.removeEventListener('touchstart', onDown);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onUp);
        };
    }, [label, threshold, onReveal]);
    return (React.createElement("div", { ref: wrapRef, className: `relative ${className}` },
        children,
        React.createElement("canvas", { ref: canvasRef, className: "scratch-canvas absolute inset-0 z-10 rounded-2xl md:rounded-3xl", style: { pointerEvents: revealed ? 'none' : 'auto', opacity: revealed ? 0 : 1, transition: 'opacity 0.8s ease' } }),
        !revealed && (React.createElement("div", { className: "absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none text-primary/60 text-[10px] tracking-[0.3em] uppercase" }, scratched > 0 ? `${Math.round(scratched * 100)}% revealed` : 'Drag to scratch'))));
}
function PullRope({ height = 280, threshold = 0.55, onPull, label = 'Pull to bless' }) {
    const wrapRef = __useRef(null);
    const bellRef = __useRef(null);
    const ropeRef = __useRef(null);
    const dragRef = __useRef(0);
    const draggingRef = __useRef(false);
    const startYRef = __useRef(0);
    const startDragRef = __useRef(0);
    const releasedRef = __useRef(false);
    const [released, setReleased] = __useState(false);
    const [showHint, setShowHint] = __useState(true);
    const applyDrag = __useCallback((d, swayDeg = 0) => {
        dragRef.current = d;
        const stretch = d * height;
        if (ropeRef.current) {
            ropeRef.current.style.height = (40 + stretch) + 'px';
            ropeRef.current.style.transform = `rotate(${swayDeg}deg)`;
        }
        if (bellRef.current) {
            bellRef.current.style.transform = `translate3d(0, ${stretch}px, 0)`;
        }
    }, [height]);
    __useEffect(() => {
        applyDrag(0);
    }, [applyDrag]);
    __useEffect(() => {
        let raf;
        function loop(t) {
            if (!draggingRef.current && !releasedRef.current) {
                const sway = Math.sin(t / 600) * 1.5 * (1 - dragRef.current);
                if (ropeRef.current)
                    ropeRef.current.style.transform = `rotate(${sway}deg)`;
            }
            raf = requestAnimationFrame(loop);
        }
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, []);
    __useEffect(() => {
        function getY(e) {
            return (e.touches && e.touches[0]) ? e.touches[0].clientY : e.clientY;
        }
        function onMove(e) {
            if (!draggingRef.current)
                return;
            e.preventDefault();
            const dy = getY(e) - startYRef.current;
            const next = Math.max(0, Math.min(1, startDragRef.current + dy / height));
            applyDrag(next);
            if (!releasedRef.current && next >= threshold) {
                releasedRef.current = true;
                setReleased(true);
                const start = performance.now();
                const from = next;
                const to = 1;
                function tick(t) {
                    const k = Math.min(1, (t - start) / 320);
                    const eased = 1 - Math.pow(1 - k, 3);
                    applyDrag(from + (to - from) * eased);
                    if (k < 1)
                        requestAnimationFrame(tick);
                }
                requestAnimationFrame(tick);
                if (onPull)
                    onPull();
            }
        }
        function onUp() {
            if (!draggingRef.current)
                return;
            draggingRef.current = false;
            if (!releasedRef.current) {
                const start = performance.now();
                const from = dragRef.current;
                function tick(t) {
                    const k = Math.min(1, (t - start) / 600);
                    const eased = 1 - Math.pow(1 - k, 4);
                    const oscillation = Math.sin(k * Math.PI * 3) * 0.08 * (1 - eased);
                    applyDrag(Math.max(0, from * (1 - eased) + oscillation));
                    if (k < 1)
                        requestAnimationFrame(tick);
                    else
                        applyDrag(0);
                }
                requestAnimationFrame(tick);
            }
        }
        window.addEventListener('mousemove', onMove, { passive: false });
        window.addEventListener('mouseup', onUp);
        window.addEventListener('touchmove', onMove, { passive: false });
        window.addEventListener('touchend', onUp);
        window.addEventListener('touchcancel', onUp);
        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onUp);
            window.removeEventListener('touchcancel', onUp);
        };
    }, [applyDrag, height, threshold, onPull]);
    function onDown(e) {
        if (released)
            return;
        e.preventDefault();
        e.stopPropagation();
        draggingRef.current = true;
        setShowHint(false);
        startYRef.current = (e.touches && e.touches[0]) ? e.touches[0].clientY : e.clientY;
        startDragRef.current = dragRef.current;
    }
    return (React.createElement("div", { ref: wrapRef, className: "relative flex flex-col items-center select-none", style: { height: height + 200, width: 200 } },
        React.createElement("div", { className: "relative flex flex-col items-center", style: { width: 80 } },
            React.createElement("div", { className: "w-16 h-2 rounded-sm", style: { background: 'linear-gradient(to bottom, #3a2510, #6b4a1f)', boxShadow: '0 4px 16px rgba(0,0,0,0.5)' } }),
            React.createElement("div", { className: "w-3 h-3 rounded-full -mt-1", style: { background: '#c89a3e', boxShadow: '0 0 10px rgba(200,154,62,0.6)' } }),
            React.createElement("div", { ref: ropeRef, style: {
                    width: 5,
                    height: 40,
                    background: 'linear-gradient(to bottom, #6b4a1f 0%, #9a7430 30%, #c89a3e 50%, #9a7430 70%, #6b4a1f 100%)',
                    borderRadius: 3,
                    transformOrigin: 'top center',
                    boxShadow: '0 0 16px rgba(200, 154, 62, 0.4)',
                    position: 'relative',
                    zIndex: 1,
                } }),
            React.createElement("div", { ref: bellRef, onMouseDown: onDown, onTouchStart: onDown, "data-hover": true, className: "absolute left-1/2 cursor-grab active:cursor-grabbing", style: {
                    top: 52,
                    marginLeft: -42,
                    width: 84,
                    height: 110,
                    touchAction: 'none',
                    zIndex: 2,
                } },
                React.createElement("div", { className: "relative w-full h-full flex items-center justify-center", style: {
                        background: 'radial-gradient(ellipse at 50% 28%, #f4d77a 0%, #c89a3e 35%, #6b4a1f 80%, #3a2510 100%)',
                        borderRadius: '46% 46% 38% 38% / 56% 56% 36% 36%',
                        boxShadow: '0 18px 40px rgba(200, 154, 62, 0.5), inset 0 -10px 22px rgba(0,0,0,0.5), inset 0 6px 14px rgba(255, 230, 160, 0.4)',
                    } },
                    React.createElement("span", { className: "absolute", style: { top: '14%', left: '22%', width: 18, height: 28, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,250,220,0.9) 0%, transparent 65%)', filter: 'blur(2px)' } }),
                    React.createElement("span", { style: { fontFamily: 'Instrument Serif', fontStyle: 'italic', color: '#2a1810', fontSize: 38, textShadow: '0 2px 4px rgba(255,230,160,0.5)' } }, "\u0950"),
                    React.createElement("span", { className: "absolute bottom-2 left-2 right-2 h-1.5 rounded-full", style: { background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.6))' } }),
                    React.createElement("span", { className: "absolute -bottom-3 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full", style: { background: 'radial-gradient(circle at 30% 30%, #6b4a1f, #2a1810)', boxShadow: '0 4px 8px rgba(0,0,0,0.5)' } })))),
        React.createElement("div", { className: "absolute left-1/2 -translate-x-1/2 transition-opacity", style: { top: height + 100, opacity: showHint && !released ? 1 : 0 } },
            React.createElement("div", { className: "flex flex-col items-center gap-2 text-primary/60 text-[10px] tracking-[0.4em] uppercase whitespace-nowrap" },
                React.createElement("svg", { width: "20", height: "28", viewBox: "0 0 20 28", fill: "none", stroke: "currentColor", strokeWidth: "1.5", className: "vivaha-breathe" },
                    React.createElement("path", { d: "M10 4 L10 22 M4 16 L10 22 L16 16", strokeLinecap: "round", strokeLinejoin: "round" })),
                React.createElement("span", null, label)))));
}
Object.assign(window, {
    Fireworks,
    PetalShower,
    ScratchToReveal,
    PullRope,
    useMouseTilt,
});
