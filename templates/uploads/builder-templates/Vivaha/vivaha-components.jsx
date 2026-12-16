const { useRef, useEffect, useState, useMemo, useLayoutEffect } = React;
const HERO_VIDEO = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4';
const CARD1_VIDEO = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260406_133058_0504132a-0cf3-4450-a370-8ea3b05c95d4.mp4';
const ICON_MEHENDI = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260405_171918_4a5edc79-d78f-4637-ac8b-53c43c220606.png&w=1280&q=85';
const ICON_HALDI = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260405_171741_ed9845ab-f5b2-4018-8ce7-07cc01823522.png&w=1280&q=85';
const ICON_PHERAS = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260405_171809_f56666dc-c099-4778-ad82-9ad4f209567b.png&w=1280&q=85';
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const mapRange = (v, inA, inB, outA, outB) => {
    const t = clamp((v - inA) / (inB - inA));
    return outA + (outB - outA) * t;
};
let __scrollListeners = new Set();
let __scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
let __vh = typeof window !== 'undefined' ? window.innerHeight : 800;
let __ticking = false;
function __notifyScroll() {
    __scrollY = window.scrollY;
    __vh = window.innerHeight;
    __scrollListeners.forEach((cb) => cb(__scrollY, __vh));
    __ticking = false;
}
function __onScroll() {
    if (!__ticking) {
        requestAnimationFrame(__notifyScroll);
        __ticking = true;
    }
}
if (typeof window !== 'undefined' && !window.__vivahaScrollWired) {
    window.addEventListener('scroll', __onScroll, { passive: true });
    window.addEventListener('resize', __onScroll, { passive: true });
    window.__vivahaScrollWired = true;
}
function useScrollY() {
    const [y, setY] = useState(__scrollY);
    useEffect(() => {
        const cb = (sy) => setY(sy);
        __scrollListeners.add(cb);
        cb(__scrollY);
        return () => __scrollListeners.delete(cb);
    }, []);
    return y;
}
function useElementProgress(mode = 'enter') {
    const ref = useRef(null);
    const [p, setP] = useState(0);
    useEffect(() => {
        function update() {
            const el = ref.current;
            if (!el)
                return;
            const rect = el.getBoundingClientRect();
            const vh = window.innerHeight;
            let progress = 0;
            if (mode === 'enter') {
                progress = clamp((vh - rect.top) / vh);
            }
            else if (mode === 'through') {
                progress = clamp((vh - rect.top) / (vh + rect.height));
            }
            else if (mode === 'sticky') {
                const span = rect.height - vh;
                progress = clamp(-rect.top / Math.max(1, span));
            }
            else if (mode === 'center') {
                const center = rect.top + rect.height / 2;
                progress = clamp(1 - center / vh);
            }
            setP(progress);
        }
        update();
        const cb = () => update();
        __scrollListeners.add(cb);
        return () => __scrollListeners.delete(cb);
    }, [mode]);
    return [ref, p];
}
function useInViewOnce(rootMargin = '-50px') {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);
    useEffect(() => {
        if (!ref.current || inView)
            return;
        const obs = new IntersectionObserver((entries) => {
            for (const e of entries) {
                if (e.isIntersecting) {
                    setInView(true);
                    obs.disconnect();
                    break;
                }
            }
        }, { rootMargin });
        obs.observe(ref.current);
        return () => obs.disconnect();
    }, [rootMargin, inView]);
    return [ref, inView];
}
if (typeof document !== 'undefined' && !document.getElementById('vivaha-anim-styles')) {
    const style = document.createElement('style');
    style.id = 'vivaha-anim-styles';
    style.textContent = `
    @keyframes vivahaPullUp {
      0% { transform: translateY(28px); opacity: 0; }
      100% { transform: translateY(0); opacity: 1; }
    }
    .vivaha-word { display: inline-block; opacity: 0; transform: translateY(28px); white-space: pre; will-change: transform, opacity; }
    .vivaha-in .vivaha-word { animation: vivahaPullUp 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

    @keyframes vivahaFadeUp {
      0% { transform: translateY(24px); opacity: 0; }
      100% { transform: translateY(0); opacity: 1; }
    }
    .vivaha-fade-up { opacity: 0; transform: translateY(24px); animation: vivahaFadeUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

    @keyframes vivahaFlicker {
      0%, 100% { opacity: 1; }
      45%   { opacity: 0.88; }
      50%   { opacity: 1; }
      55%   { opacity: 0.92; }
    }
    .flicker { animation: vivahaFlicker 4.5s ease-in-out infinite; }

    @keyframes vivahaSlowSpin {
      from { transform: rotate(0); }
      to   { transform: rotate(360deg); }
    }
    .slow-spin { animation: vivahaSlowSpin 60s linear infinite; }

  @keyframes vivahaTwinkle {
    0%, 100% { opacity: 0.2; transform: scale(0.8); }
    50% { opacity: 1; transform: scale(1.15); }
  }

  @keyframes vivahaShimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  .shimmer-text {
    background: linear-gradient(110deg, #E1E0CC 30%, #F8E9B0 50%, #E1E0CC 70%);
    background-size: 200% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: vivahaShimmer 6s linear infinite;
  }

  /* Cycling festive WARM color for the ॐ medallion — gold → saffron → marigold → sindoor → rose → gold */
  @keyframes vivahaMedallionCycle {
    0%   { background: radial-gradient(circle at 50% 30%, #f4d77a 0%, #c89a3e 45%, #6b4a1f 100%); }
    20%  { background: radial-gradient(circle at 50% 30%, #f5b25a 0%, #d4731e 45%, #5a2a0f 100%); }
    40%  { background: radial-gradient(circle at 50% 30%, #f08c4a 0%, #c44216 45%, #4a1a0a 100%); }
    60%  { background: radial-gradient(circle at 50% 30%, #ec6a5a 0%, #a82626 45%, #3a1010 100%); }
    80%  { background: radial-gradient(circle at 50% 30%, #f4a888 0%, #b85e3a 45%, #4a1f10 100%); }
    100% { background: radial-gradient(circle at 50% 30%, #f4d77a 0%, #c89a3e 45%, #6b4a1f 100%); }
  }
  .vivaha-medallion-cycle {
    animation: vivahaMedallionCycle 14s ease-in-out infinite;
  }

  @keyframes vivahaMedallionGlow {
    0%, 100% { box-shadow: 0 0 80px rgba(232, 199, 146, 0.55), inset 0 -8px 18px rgba(0,0,0,0.35), inset 0 4px 12px rgba(255, 230, 160, 0.5); }
    20%      { box-shadow: 0 0 100px rgba(232, 160, 80, 0.65),  inset 0 -8px 18px rgba(0,0,0,0.35), inset 0 4px 12px rgba(255, 210, 140, 0.5); }
    40%      { box-shadow: 0 0 110px rgba(220, 110, 60, 0.7),   inset 0 -8px 18px rgba(0,0,0,0.4),  inset 0 4px 12px rgba(255, 180, 130, 0.5); }
    60%      { box-shadow: 0 0 110px rgba(200, 60, 50, 0.7),    inset 0 -8px 18px rgba(0,0,0,0.4),  inset 0 4px 12px rgba(255, 160, 140, 0.5); }
    80%      { box-shadow: 0 0 100px rgba(220, 140, 110, 0.65), inset 0 -8px 18px rgba(0,0,0,0.35), inset 0 4px 12px rgba(255, 200, 170, 0.5); }
  }
  .vivaha-medallion-glow {
    animation: vivahaMedallionGlow 14s ease-in-out infinite;
  }

    /* smooth-scroll on body for the whole page */
    html { scroll-behavior: smooth; }

  /* slow down wheel scrolling perception — bigger sticky sections give scenes more dwell time */
  body { scroll-padding-top: 0; }
  `;
    document.head.appendChild(style);
}
function WordsPullUp({ text, className = '', showAsterisk = false, delay = 0, stagger = 0.08 }) {
    const [ref, inView] = useInViewOnce('-50px');
    const words = text.split(' ');
    return (React.createElement("span", { ref: ref, className: `inline-flex flex-wrap ${inView ? 'vivaha-in' : ''} ${className}` }, words.map((w, i) => {
        const isLast = i === words.length - 1;
        const wordText = isLast ? w : w + '\u00A0';
        const animDelay = (delay + i * stagger).toFixed(3) + 's';
        return (React.createElement("span", { key: i, className: "vivaha-word", style: { animationDelay: animDelay, position: 'relative' } },
            wordText,
            showAsterisk && isLast ? (React.createElement("span", { style: { position: 'absolute', top: '0.65em', right: '-0.3em', fontSize: '0.31em', fontWeight: 300 } }, "*")) : null));
    })));
}
function WordsPullUpMultiStyle({ segments, containerClassName = '', stagger = 0.08, delay = 0 }) {
    const [ref, inView] = useInViewOnce('-50px');
    const allWords = [];
    segments.forEach((seg) => {
        seg.text.split(' ').forEach((w) => allWords.push({ word: w, className: seg.className || '' }));
    });
    return (React.createElement("span", { ref: ref, className: `inline-flex flex-wrap justify-center ${inView ? 'vivaha-in' : ''} ${containerClassName}` }, allWords.map((item, i) => {
        const word = i < allWords.length - 1 ? item.word + '\u00A0' : item.word;
        const animDelay = (delay + i * stagger).toFixed(3) + 's';
        return (React.createElement("span", { key: i, className: `vivaha-word ${item.className}`, style: { animationDelay: animDelay } }, word));
    })));
}
function ScrollRevealText({ text, className = '', startOffset = 0.85, endOffset = 0.2 }) {
    const [ref, p] = useElementProgress('through');
    const chars = useMemo(() => Array.from(text), [text]);
    return (React.createElement("p", { ref: ref, className: className }, chars.map((c, i) => {
        const cp = i / chars.length;
        const lo = Math.max(0, cp * 0.7 + 0.05);
        const hi = Math.min(1, cp * 0.7 + 0.18);
        const o = mapRange(p, lo, hi, 0.18, 1);
        return (React.createElement("span", { key: i, style: { opacity: o, display: 'inline-block', whiteSpace: 'pre', transition: 'opacity 0.2s linear' } }, c));
    })));
}
function ArrowRight({ className = '', strokeWidth = 2, style }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", className: className, style: style },
        React.createElement("path", { d: "M5 12h14" }),
        React.createElement("path", { d: "m12 5 7 7-7 7" })));
}
function Check({ className = '', strokeWidth = 2 }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", className: className },
        React.createElement("path", { d: "M20 6 9 17l-5-5" })));
}
Object.assign(window, {
    WordsPullUp,
    WordsPullUpMultiStyle,
    ScrollRevealText,
    ArrowRight,
    Check,
    useScrollY,
    useElementProgress,
    useInViewOnce,
    clamp,
    lerp,
    mapRange,
    HERO_VIDEO,
    CARD1_VIDEO,
    ICON_MEHENDI,
    ICON_HALDI,
    ICON_PHERAS,
});
