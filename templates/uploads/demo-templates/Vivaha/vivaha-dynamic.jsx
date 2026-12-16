const { useRef: _dUseRef, useEffect: _dUseEffect, useState: _dUseState, useMemo: _dUseMemo } = React;
function CustomCursor() {
    const dotRef = _dUseRef(null);
    const ringRef = _dUseRef(null);
    const [enabled, setEnabled] = _dUseState(false);
    const [hovering, setHovering] = _dUseState(false);
    _dUseEffect(() => {
        if (typeof window === 'undefined')
            return;
        if (!window.matchMedia('(pointer: fine)').matches)
            return;
        setEnabled(true);
        document.body.style.cursor = 'none';
        let x = -200, y = -200;
        let rx = -200, ry = -200;
        let raf;
        function onMove(e) {
            x = e.clientX;
            y = e.clientY;
            if (dotRef.current) {
                dotRef.current.style.transform = `translate3d(${x - 3}px, ${y - 3}px, 0)`;
            }
        }
        function onOver(e) {
            const t = e.target;
            const interactive = t && t.closest && t.closest('a, button, [data-hover], canvas.scratch-canvas, .cursor-grab, [role="button"]');
            setHovering(!!interactive);
        }
        function tick() {
            rx += (x - rx) * 0.16;
            ry += (y - ry) * 0.16;
            if (ringRef.current) {
                const size = hoveringRef.current ? 48 : 32;
                ringRef.current.style.transform = `translate3d(${rx - size / 2}px, ${ry - size / 2}px, 0)`;
            }
            raf = requestAnimationFrame(tick);
        }
        const hoveringRef = { current: false };
        raf = requestAnimationFrame(tick);
        window.addEventListener('mousemove', onMove, { passive: true });
        window.addEventListener('mouseover', onOver, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseover', onOver);
            document.body.style.cursor = '';
        };
    }, []);
    const hoveringRef = _dUseRef(false);
    _dUseEffect(() => { hoveringRef.current = hovering; }, [hovering]);
    if (!enabled)
        return null;
    return (React.createElement(React.Fragment, null,
        React.createElement("div", { ref: dotRef, className: "fixed top-0 left-0 pointer-events-none z-[200]", style: { width: 6, height: 6, borderRadius: '50%', background: '#E1E0CC', mixBlendMode: 'difference', transform: 'translate3d(-100px, -100px, 0)' } }),
        React.createElement("div", { ref: ringRef, className: "fixed top-0 left-0 pointer-events-none z-[200] rounded-full transition-[width,height,border-color] duration-300", style: {
                width: hovering ? 48 : 32,
                height: hovering ? 48 : 32,
                border: `1px solid ${hovering ? 'rgba(232,199,146,0.9)' : 'rgba(222,219,200,0.5)'}`,
                transform: 'translate3d(-100px, -100px, 0)',
                boxShadow: hovering ? '0 0 24px rgba(232,199,146,0.4)' : 'none',
            } })));
}
function computeRemaining(target) {
    const now = Date.now();
    const ms = Math.max(0, target - now);
    return {
        days: Math.floor(ms / 86400000),
        hours: Math.floor((ms / 3600000) % 24),
        minutes: Math.floor((ms / 60000) % 60),
        seconds: Math.floor((ms / 1000) % 60),
    };
}
function CountdownClock({ target, size = 'lg', labels = ['Days', 'Hours', 'Minutes', 'Seconds'] }) {
    const [t, setT] = _dUseState(() => computeRemaining(target));
    _dUseEffect(() => {
        const iv = setInterval(() => setT(computeRemaining(target)), 1000);
        return () => clearInterval(iv);
    }, [target]);
    const sizes = {
        lg: { num: 'text-[clamp(56px,9vw,128px)]', label: 'text-[10px] sm:text-xs' },
        md: { num: 'text-[clamp(36px,5vw,72px)]', label: 'text-[9px] sm:text-[10px]' },
        sm: { num: 'text-[clamp(24px,3vw,40px)]', label: 'text-[9px]' },
    }[size] || { num: 'text-4xl', label: 'text-xs' };
    return (React.createElement("div", { className: "grid grid-cols-4 gap-3 sm:gap-6 md:gap-10" }, [t.days, t.hours, t.minutes, t.seconds].map((v, i) => (React.createElement("div", { key: i, className: "text-center" },
        React.createElement("div", { className: `${sizes.num} font-medium tabular-nums`, style: { color: '#E1E0CC', letterSpacing: '-0.06em', lineHeight: 0.9, fontVariantNumeric: 'tabular-nums' } }, String(v).padStart(2, '0')),
        React.createElement("div", { className: `${sizes.label} text-primary/40 tracking-[0.3em] uppercase mt-2` }, labels[i]))))));
}
function MagneticWrap({ children, strength = 24, className = '' }) {
    const ref = _dUseRef(null);
    _dUseEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        if (!window.matchMedia('(pointer: fine)').matches)
            return;
        let rect = null;
        function onEnter() { rect = el.getBoundingClientRect(); }
        function onMove(e) {
            if (!rect)
                rect = el.getBoundingClientRect();
            const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            el.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
        }
        function onLeave() { el.style.transform = 'translate3d(0, 0, 0)'; rect = null; }
        el.addEventListener('mouseenter', onEnter);
        el.addEventListener('mousemove', onMove);
        el.addEventListener('mouseleave', onLeave);
        return () => {
            el.removeEventListener('mouseenter', onEnter);
            el.removeEventListener('mousemove', onMove);
            el.removeEventListener('mouseleave', onLeave);
        };
    }, [strength]);
    return (React.createElement("span", { ref: ref, className: `inline-flex ${className}`, style: { transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)' } }, children));
}
function VelocityMarquee({ items, separator = '·', baseSpeed = 60 }) {
    const trackRef = _dUseRef(null);
    const offsetRef = _dUseRef(0);
    const velRef = _dUseRef(0);
    _dUseEffect(() => {
        let last = performance.now();
        let lastY = window.scrollY;
        let raf;
        function tick(t) {
            const dt = (t - last) / 1000;
            const dy = window.scrollY - lastY;
            velRef.current = velRef.current * 0.9 + (dy / Math.max(1, dt)) * 0.1;
            last = t;
            lastY = window.scrollY;
            const base = 80;
            const speed = base + velRef.current * 2.5;
            offsetRef.current -= speed * dt;
            if (trackRef.current) {
                const w = trackRef.current.scrollWidth / 2;
                if (offsetRef.current < -w)
                    offsetRef.current += w;
                if (offsetRef.current > 0)
                    offsetRef.current -= w;
                trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
            }
            raf = requestAnimationFrame(tick);
        }
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, []);
    const list = [];
    for (let r = 0; r < 2; r++) {
        items.forEach((it, i) => {
            list.push(React.createElement("span", { key: `${r}-${i}-w`, className: "font-serif italic text-primary inline-block", style: { letterSpacing: '-0.02em', lineHeight: 1 } }, it));
            list.push(React.createElement("span", { key: `${r}-${i}-s`, className: "text-primary/30 inline-block" }, separator));
        });
    }
    return (React.createElement("div", { className: "overflow-hidden whitespace-nowrap py-6 sm:py-10 select-none border-y border-primary/10" },
        React.createElement("div", { ref: trackRef, className: "inline-flex items-center gap-6 sm:gap-10 md:gap-14 text-[clamp(36px,7vw,120px)] will-change-transform" }, list)));
}
function TextShuffle({ text, duration = 1100, className = '', style }) {
    const [out, setOut] = _dUseState('');
    const ref = _dUseRef(null);
    const [visible, setVisible] = _dUseState(false);
    _dUseEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const obs = new IntersectionObserver((entries) => {
            for (const e of entries) {
                if (e.isIntersecting) {
                    setVisible(true);
                    obs.disconnect();
                    break;
                }
            }
        }, { rootMargin: '-30px' });
        obs.observe(el);
        return () => obs.disconnect();
    }, []);
    _dUseEffect(() => {
        if (!visible) {
            setOut(text);
            return;
        }
        setOut('');
        const chars = 'AaBbCdEFGHJKMNPRSTVWXYZ01239αβγΔΩ✦◆◇♦';
        const start = performance.now();
        let raf;
        function tick(now) {
            const p = Math.min(1, (now - start) / duration);
            const reveal = Math.floor(text.length * p);
            let s = '';
            for (let i = 0; i < text.length; i++) {
                if (i < reveal || text[i] === ' ' || text[i] === '·' || text[i] === '/')
                    s += text[i];
                else
                    s += chars[Math.floor(Math.random() * chars.length)];
            }
            setOut(s);
            if (p < 1)
                raf = requestAnimationFrame(tick);
            else
                setOut(text);
        }
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [visible, text, duration]);
    return React.createElement("span", { ref: ref, className: className, style: style }, out || text);
}
function LiveRSVPTicker() {
    const [count, setCount] = _dUseState(() => 247 + Math.floor(Math.random() * 6));
    _dUseEffect(() => {
        const id = setInterval(() => {
            setCount((c) => c + (Math.random() < 0.35 ? 1 : 0));
        }, 3500);
        return () => clearInterval(id);
    }, []);
    return (React.createElement("span", { className: "inline-flex items-center gap-2.5 text-primary/70 text-[10px] tracking-[0.3em] uppercase" },
        React.createElement("span", { className: "relative flex w-2 h-2" },
            React.createElement("span", { className: "absolute inline-flex h-full w-full rounded-full bg-emerald-400/60 animate-ping" }),
            React.createElement("span", { className: "relative inline-flex rounded-full h-2 w-2 bg-emerald-400" })),
        React.createElement("span", { className: "text-primary font-medium tabular-nums" }, count),
        React.createElement("span", null, "blessings already received")));
}
function LocalTime({ tz, label }) {
    tz = tz || (window.VIVAHA_CFG && window.VIVAHA_CFG.couple.cityTz) || 'Asia/Kolkata';
    label = label || (window.VIVAHA_CFG && window.VIVAHA_CFG.couple.cityTzLabel) || 'Udaipur · IST';
    const [now, setNow] = _dUseState(new Date());
    _dUseEffect(() => {
        const id = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(id);
    }, []);
    let str;
    try {
        str = new Intl.DateTimeFormat('en-GB', {
            timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
        }).format(now);
    }
    catch (_) {
        str = now.toLocaleTimeString();
    }
    return (React.createElement("span", { className: "inline-flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-primary/70 font-mono" },
        React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-primary/60 vivaha-breathe" }),
        React.createElement("span", null, label),
        React.createElement("span", { className: "text-primary tabular-nums" }, str)));
}
function MouseParallax({ children, strength = 12, className = '' }) {
    const ref = _dUseRef(null);
    _dUseEffect(() => {
        if (!window.matchMedia('(pointer: fine)').matches)
            return;
        const el = ref.current;
        if (!el)
            return;
        function onMove(e) {
            const w = window.innerWidth;
            const h = window.innerHeight;
            const dx = (e.clientX / w - 0.5) * 2;
            const dy = (e.clientY / h - 0.5) * 2;
            el.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
        }
        window.addEventListener('mousemove', onMove, { passive: true });
        return () => window.removeEventListener('mousemove', onMove);
    }, [strength]);
    return React.createElement("div", { ref: ref, className: className, style: { transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)' } }, children);
}
const WEDDING_DATE = (typeof window !== 'undefined' && window.WEDDING_DATE)
    || new Date('2026-12-18T11:42:00+05:30').getTime();
Object.assign(window, {
    CustomCursor,
    CountdownClock,
    MagneticWrap,
    VelocityMarquee,
    TextShuffle,
    LiveRSVPTicker,
    LocalTime,
    MouseParallax,
    WEDDING_DATE,
});
