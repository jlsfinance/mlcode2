/* Welcome covers real first-view preparation; never a timer-only loading screen. */
(function () {
  'use strict';
  if (document.documentElement.hasAttribute('data-studio-invitation')) return;
  const home = location.pathname.replace(/\/+$/, '') === '/wedding-invitations' || location.pathname === '/';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!home || location.hash || new URLSearchParams(location.search).has('view')) return;
  const key = 'everafter-welcome-v6';
  let seen = false;
  try { seen = Boolean(sessionStorage.getItem(key)); } catch (_) { /* Private storage is optional. */ }
  let quiet = seen || motion.matches;
  const root = document.getElementById('root');
  if (!root) return;
  const panel = document.createElement('section');
  panel.className = 'ea-welcome' + (quiet ? ' is-quiet' : '');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.tabIndex = -1;
  panel.setAttribute('aria-label', 'Welcome');
  // Original line artwork; no image downloads or third-party animation runtime.
  const botanical = `<svg class="ea-welcome__botanical" viewBox="0 0 300 340" aria-hidden="true">
    <path d="M15 335C70 273 125 237 148 165S180 65 263 12M64 285C40 235 47 190 85 159M114 237C161 249 204 228 230 187M149 160C112 134 105 99 117 59M184 78C225 98 259 80 279 55"/>
    <path d="M64 285C21 265 9 243 18 218C51 225 70 251 64 285ZM78 271C76 229 94 208 123 207C124 238 108 259 78 271ZM111 243C104 204 120 185 142 182C148 211 136 231 111 243ZM145 178C175 172 193 151 188 125C161 128 144 147 145 178ZM167 116C143 97 139 77 150 60C176 70 182 92 167 116ZM212 47C213 21 228 7 249 9C246 32 233 44 212 47ZM114 235C148 213 168 213 185 227C169 249 143 252 114 235Z"/>
    <path d="M85 159C68 148 66 130 79 120C81 99 99 95 109 108C129 108 135 125 122 138C120 158 101 167 85 159ZM85 159C86 144 91 132 102 119M117 59C96 52 90 36 99 24C95 6 112-2 126 9C146 6 157 22 146 37C151 56 133 67 117 59ZM117 59C113 42 116 28 124 16M230 187C212 179 210 161 223 152C222 135 241 128 253 140C273 139 279 157 266 168C266 185 246 196 230 187Z"/>
  </svg>`;
  panel.innerHTML = `
    <div class="ea-welcome__curtain ea-welcome__curtain--top" aria-hidden="true">${botanical}</div>
    <div class="ea-welcome__curtain ea-welcome__curtain--bottom" aria-hidden="true">${botanical}</div>
    <span class="ea-welcome__brand" hidden></span>
    <div class="ea-welcome__center" aria-hidden="true">
      <svg class="ea-welcome__crest" viewBox="0 0 80 56"><path d="M40 44C22 30 26 13 40 3C54 13 58 30 40 44ZM40 44C14 43 5 29 9 14C25 15 35 26 40 44ZM40 44C66 43 75 29 71 14C55 15 45 26 40 44ZM15 49Q40 58 65 49M40 10V44"/><circle cx="40" cy="51" r="1.2" fill="currentColor"/></svg>
      <div class="ea-welcome__greetings">
        <div class="ea-welcome__greeting is-current"><p class="ea-welcome__word" lang="hi">नमस्ते</p><p class="ea-welcome__language">Namaste · Hindi</p></div>
        <div class="ea-welcome__greeting"><p class="ea-welcome__word" lang="en"><span class="ea-welcome__letter" style="--letter:0">W</span><span class="ea-welcome__letter" style="--letter:1">e</span><span class="ea-welcome__letter" style="--letter:2">l</span><span class="ea-welcome__letter" style="--letter:3">c</span><span class="ea-welcome__letter" style="--letter:4">o</span><span class="ea-welcome__letter" style="--letter:5">m</span><span class="ea-welcome__letter" style="--letter:6">e</span></p><p class="ea-welcome__language">With love, from Everafter</p></div>
        <div class="ea-welcome__greeting"><p class="ea-welcome__word" lang="sa">सुस्वागतम्</p><p class="ea-welcome__language">Suswagatam · Sanskrit</p></div>
      </div>
      <p class="ea-welcome__dedication">Every story begins with a welcome.</p>
    </div>
    <div class="ea-welcome__footer" aria-hidden="true"><div class="ea-welcome__meter"><span class="ea-welcome__caption">Preparing your invitations</span><span class="ea-welcome__number"><span data-count>0</span><small>%</small></span></div><div class="ea-welcome__track"><div class="ea-welcome__fill"></div></div></div>`;
  const previousFocus = document.activeElement;
  const previousInert = root.inert;
  const previousOverflow = document.documentElement.style.overflow;
  const html = document.documentElement;
  const greetings = panel.querySelectorAll('.ea-welcome__greeting');
  const count = panel.querySelector('[data-count]');
  const fill = panel.querySelector('.ea-welcome__fill');
  const caption = panel.querySelector('.ea-welcome__caption');
  const status = document.createElement('p');
  status.className = 'ea-welcome__status';
  status.setAttribute('role', 'status');
  status.textContent = 'Opening your invitation…';
  panel.appendChild(status);
  const recovery = document.createElement('div');
  recovery.className = 'ea-welcome__recovery';
  recovery.hidden = true;
  recovery.innerHTML = '<p>This is taking longer than expected. Please check your connection.</p><a href="">Reload page</a>';
  panel.appendChild(recovery);
  const started = performance.now();
  let timer, removal, handoff, paint, paintFallback, observer, finished = false, cleared = false;
  let ready = false, preparing = false, greeting = -1, progress = 0, decoded = new WeakSet();
  const decoding = new WeakSet();
  let fontWaitStarted = null, firstViewFontsReady = false;
  const minDuration = quiet ? 0 : 650;

  function clear() {
    if (cleared) return;
    cleared = true;
    clearTimeout(timer); clearTimeout(removal); clearTimeout(handoff); clearTimeout(paintFallback); cancelAnimationFrame(paint);
    observer?.disconnect();
    panel.remove(); root.inert = previousInert;
    html.style.overflow = previousOverflow;
    html.dataset.eaWelcome = 'revealed';
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('pagehide', instant);
    motion.removeEventListener('change', onMotion);
    if (previousFocus?.isConnected && previousFocus !== document.body) previousFocus.focus({preventScroll:true});
    window.dispatchEvent(new Event('ea:welcome-revealed'));
  }
  function finish(immediate, success = false) {
    if (finished) { if (immediate) clear(); return; }
    finished = true;
    clearTimeout(timer); clearTimeout(paintFallback); observer?.disconnect(); cancelAnimationFrame(paint);
    if (success) {
      count.textContent = '100'; fill.style.transform = 'scaleX(1)';
      caption.textContent = 'Your story awaits';
      try { sessionStorage.setItem(key, '1'); } catch (_) { /* Optional. */ }
    }
    if (immediate) return clear();
    // Begin the soft hero entrance as the centre clears, then unlock interaction.
    // Slow requests still hold the complete curtain until first-view readiness.
    panel.classList.add('is-leaving');
    handoff = setTimeout(() => { if (!cleared) html.dataset.eaWelcome = 'revealing'; }, quiet || motion.matches ? 0 : 300);
    removal = setTimeout(clear, quiet || motion.matches ? 180 : 600);
  }
  function instant() { finish(true); }
  function onMotion(event) { if (event.matches) { panel.classList.add('is-quiet'); if (ready) finish(true, true); } }
  function onKey(event) {
    if (event.key === 'Escape') {
      quiet = true;
      panel.classList.add('is-quiet');
      if (ready || finished) instant();
    }
    if (event.key === 'Tab' && recovery.hidden) { event.preventDefault(); panel.focus({preventScroll:true}); }
    else if (event.key === 'Tab') { event.preventDefault(); recovery.querySelector('a').focus({preventScroll:true}); }
  }
  function visible(element) {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth && getComputedStyle(element).visibility !== 'hidden';
  }
  function firstViewReady() {
    const hero = root.querySelector('.invitation-hero');
    if (!hero?.querySelector('#hero-heading')) return false;
    const images = [...hero.querySelectorAll('img')].filter(image =>
      !image.closest('.hero-invitation-slide:not(.is-current)') && visible(image));
    let settled = true;
    for (const image of images) {
      if (!image.complete) { settled = false; continue; }
      // Failed images use their existing named template fallback; don't hold the whole site hostage.
      if (!image.naturalWidth || !image.decode || decoded.has(image)) continue;
      settled = false;
      if (!decoding.has(image)) {
        decoding.add(image);
        image.decode().catch(() => {}).then(() => { decoded.add(image); });
      }
    }
    // Await the actual first-view type, not fonts belonging to hidden examples or later sections.
    if (!document.fonts?.load) firstViewFontsReady = true;
    else if (fontWaitStarted === null) {
      fontWaitStarted = performance.now();
      const seenFonts = new Set();
      const tasks = [...root.querySelectorAll('#hero-heading,#hero-heading em,.hero-description,.hero-actions button,.hero-price-note')].map(element => {
        const style = getComputedStyle(element);
        const font = style.fontStyle + ' ' + style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
        if (seenFonts.has(font)) return Promise.resolve();
        seenFonts.add(font);
        return document.fonts.load(font, element.textContent || 'Everafter');
      });
      Promise.allSettled(tasks).then(() => { firstViewFontsReady = true; });
    }
    // Local faces use display=swap; a failed font retains readable system type.
    const fontsReady = firstViewFontsReady || fontWaitStarted !== null && performance.now() - fontWaitStarted > 1500;
    return settled && fontsReady;
  }
  function tick() {
    if (finished) return;
    const elapsed = performance.now() - started;
    const hasLanding = Boolean(root.querySelector('#hero-heading'));
    // This is preparation progress, not a fictitious network byte percentage. 100 only follows readiness.
    const target = ready ? 100 : hasLanding ? 90 : root.childElementCount ? 60 : 20;
    progress = Math.min(target, progress + Math.max(1, (target - progress) * .14));
    count.textContent = String(Math.floor(progress)); fill.style.transform = 'scaleX(' + progress / 100 + ')';
    const nextGreeting = quiet || elapsed > 3600 ? 1 : elapsed > 1820 ? 2 : elapsed > 900 ? 1 : 0;
    if (nextGreeting !== greeting) {
      greeting = nextGreeting;
      greetings.forEach((element, index) => element.classList.toggle('is-current', index === greeting));
    }
    if (elapsed > 5000 && hasLanding) caption.textContent = 'Preparing the finishing touches';
    if (root.querySelector('.designs-loading-error,.ea-loading-boot[role="alert"]')) { finish(true); return; }
    if (!preparing && elapsed >= (quiet || motion.matches ? 0 : minDuration) && firstViewReady()) {
      preparing = true;
      const reveal = () => {
        clearTimeout(paintFallback);
        cancelAnimationFrame(paint);
        if (finished) return;
        if (!firstViewReady()) { preparing = false; return; }
        ready = true; finish(false, true);
      };
      // Two painted frames, with a timer fallback for background tabs / suspended rAF.
      paint = requestAnimationFrame(() => { paint = requestAnimationFrame(reveal); });
      paintFallback = setTimeout(reveal, 250);
    }
    if (elapsed > 15000 && recovery.hidden) {
      recovery.hidden = false;
      status.textContent = 'The page is taking longer than expected. Reload if your connection has recovered.';
    }
    timer = setTimeout(tick, 80);
  }
  html.dataset.eaWelcome = 'pending';
  document.body.appendChild(panel);
  root.inert = true; html.style.overflow = 'hidden';
  panel.focus({preventScroll:true});
  document.addEventListener('keydown', onKey);
  window.addEventListener('pagehide', instant);
  motion.addEventListener('change', onMotion);
  // Navigation away while pending must not leave the next route covered.
  observer = new MutationObserver(() => {
    if (root.querySelector('.gallery-page,.saas-builder,.account-pages')) finish(true);
  });
  observer.observe(root, {childList:true, subtree:true});
  tick();
})();
