/* Original artwork/animation with saved-project personalization. */
(() => {
  'use strict';
  const $ = (s, scope = document) => scope?.querySelector(s);
  const $$ = (s, scope = document) => scope ? [...scope.querySelectorAll(s)] : [];
  const root = document.documentElement;
  const set = (s, value, scope = document) => $$(s, scope).forEach(el => { if (!window.WovenDateMotion?.update(el, String(value ?? ''))) el.textContent = String(value ?? ''); });
  const ctx = window.EverafterKeepsake.mount('ivory-reverie');
  const params = ctx.params;
  const weddingDate = ctx.weddingDate;
  const dateParts = ctx.dateParts;
  const zonedParts = ctx.zonedParts;
  const localDateTime = ctx.localDateTime;
  const events = $('#event-list');
  const opening = $('.opening');
  const opener = $('#open-invitation');
  const reduced = window.EverafterKeepsake.motionPreference();

  const previewOpening = params.has('skipIntro') || params.has('cardPreview') || root.classList.contains('opening-unavailable');
  const heroCue = $('.hero-inside > .scroll-cue');
  const lockedContent = [...$$('#invitation > :not(.opening)'), $('.hero-inside')].filter(element => !element.inert);
  const lockEvents = new AbortController();
  let openingLocked = !previewOpening;
  let openingRequested = false;
  let openingFinished = false;
  let openingFromKeyboard = false;
  const pinOpening = () => {
    if (openingLocked && (window.scrollY || window.scrollX)) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };
  const releaseOpeningLock = () => {
    lockedContent.forEach(element => { element.inert = false; element.removeAttribute('data-opening-gated'); });
    lockEvents.abort();
    if (openingLocked) {
      pinOpening();
      openingLocked = false;
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    // The head bootstrap locks before saved section choices are available.
    // A later skip can start this module unlocked while that CSS lock remains.
    root.classList.remove('opening-locked');
    window.__ivoryOpeningRestore?.();
  };
  window.__ivoryOpeningFailOpen = releaseOpeningLock;
  if (openingLocked) {
    root.classList.add('opening-locked');
    lockedContent.forEach(element => { element.inert = true; element.setAttribute('data-opening-gated', ''); });
    pinOpening();
    window.addEventListener('wheel', event => { if (!event.ctrlKey) event.preventDefault(); }, { passive: false, signal: lockEvents.signal });
    window.addEventListener('touchmove', event => { if (event.touches.length === 1) event.preventDefault(); }, { passive: false, signal: lockEvents.signal });
    window.addEventListener('keydown', event => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key) && !(event.key === ' ' && event.target === opener)) event.preventDefault();
    }, { signal: lockEvents.signal });
    window.addEventListener('scroll', pinOpening, { passive: true, signal: lockEvents.signal });
    window.addEventListener('hashchange', pinOpening, { signal: lockEvents.signal });
  }
  window.addEventListener('pagehide', () => window.__ivoryOpeningRestore?.());
  window.addEventListener('pageshow', () => {
    if (openingLocked) { history.scrollRestoration = 'manual'; pinOpening(); }
  });
  // Decode once before moving the large textile layers; never decode on animation frames.
  const openingMediaReady = Promise.allSettled([
    ...$$('img', opening).map(img => img.decode ? img.decode() : Promise.resolve()),
    document.fonts?.ready || Promise.resolve()
  ]);
  // Measure only on layout changes; all opening frames run as CSS transforms.
  // The cloth can fold past its fixed hem, carrying the intact crest fully offscreen.
  const fitOpening = () => {
    const depth = $('.veil-north').getBoundingClientRect().height;
    const crestHeight = $('.wax-seal').offsetHeight;
    if (!depth) return;
    opening.style.setProperty('--north-end', String(-crestHeight / depth));
    opening.style.setProperty('--crest-travel', `${-(depth + crestHeight)}px`);
  };
  fitOpening();
  const openingSize = new ResizeObserver(fitOpening);
  openingSize.observe($('.veil-stage'));

  const clearCloth = () => { opening.classList.add('cloth-cleared'); openingSize.disconnect(); };
  const finishOpening = () => {
    if (openingFinished) return;
    openingFinished = true;
    clearCloth();
    opening.classList.add('is-open', 'finished', 'skip-intro');
    opening.classList.remove('is-preparing');
    opener.setAttribute('aria-expanded', 'true');
    opener.removeAttribute('aria-busy');
    opener.disabled = true;
    releaseOpeningLock();
    if (openingFromKeyboard) heroCue.focus({ preventScroll: true });
  };
  // The bootstrap can release a partially initialized page if a later script fails.
  window.__ivoryOpeningFailOpen = finishOpening;
  const startOpening = () => {
    if (openingFinished) return;
    fitOpening();
    opening.classList.remove('is-preparing');
    opener.removeAttribute('aria-busy');
    opening.classList.add('is-open');
    if (reduced.matches || previewOpening || !getComputedStyle(heroCue).animationName.includes('hero-ink')) finishOpening();
  };
  const open = event => {
    if (openingRequested || openingFinished) return;
    openingRequested = true;
    openingFromKeyboard = Boolean(event && event.detail === 0);
    opener.setAttribute('aria-expanded', 'true');
    opener.disabled = true;
    if (reduced.matches || previewOpening) { startOpening(); return; }
    opening.classList.add('is-preparing');
    opener.setAttribute('aria-busy', 'true');
    $('.seal-guide > span', opener).textContent = 'Opening…';
    let loadingLimit;
    Promise.race([openingMediaReady, new Promise(resolve => { loadingLimit = setTimeout(resolve, 1500); })])
      .then(() => { clearTimeout(loadingLimit); startOpening(); });
  };
  opener.addEventListener('click', open);
  opening.addEventListener('animationend', event => {
    if (event.target === opener && event.animationName === 'crest-lift') clearCloth();
    if (event.target === heroCue && event.animationName === 'hero-ink') finishOpening();
  });
  reduced.addEventListener('change', () => { if (reduced.matches && openingRequested) finishOpening(); });
  const fitNames = () => {
    const names = $$('.couple > span:not(.ampersand)');
    opening.classList.remove('long-names');
    names.forEach(name => { name.style.fontSize = ''; name.classList.remove('name-wrapped'); name.style.whiteSpace = 'nowrap'; });
    const available = $('.couple').clientWidth;
    names.forEach(name => {
      if (name.scrollWidth > available) {
        const size = parseFloat(getComputedStyle(name).fontSize);
        const fitted = size * available / name.scrollWidth * .94;
        if (fitted >= 34) name.style.fontSize = `${fitted}px`;
        else {
          name.classList.add('name-wrapped');
          name.style.whiteSpace = 'normal';
          opening.classList.add('long-names');
          let readable = 34;
          name.style.fontSize = `${readable}px`;
          while (name.clientHeight > readable * 2.2 && readable > 26) {
            name.style.fontSize = `${--readable}px`;
          }
        }
      }
    });
    if (names.some(name => Array.from(name.textContent.trim()).length > 18)) opening.classList.add('long-names');
  };
  if (document.fonts?.ready) document.fonts.ready.then(fitNames);
  window.addEventListener('resize', fitNames, { passive: true });
  if (previewOpening) { open(); finishOpening(); }

  let countdownTimer = null;
  let dateVisible = false;
  const updateCountdown = () => {
    if (!Number.isFinite(+weddingDate)) { set('#days, #hours, #minutes', '?'); set('#countdown-note', ''); return; }
    set('#countdown-note', 'Until we celebrate together.');
    const remaining = Math.max(0, +weddingDate - Date.now());
    $('#days').textContent = String(Math.floor(remaining / 86400000)).padStart(2, '0');
    $('#hours').textContent = String(Math.floor(remaining / 3600000) % 24).padStart(2, '0');
    $('#minutes').textContent = String(Math.floor(remaining / 60000) % 60).padStart(2, '0');
    if (remaining === 0) $('#countdown-note').textContent = 'Here is to a beautiful forever.';
  };
  const manageCountdown = () => {
    clearInterval(countdownTimer); countdownTimer = null;
    if (dateVisible && !document.hidden) { updateCountdown(); countdownTimer = setInterval(updateCountdown, 30000); }
  };
  updateCountdown();
  document.documentElement.classList.add('js');
  // Reading copy has its own progressive reveal; object and control lifecycles stay independent.
  window.EverAfterScrollText?.init();
  if ('IntersectionObserver' in window) {
    const sections = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
        if (entry.target.id === 'the-date') { dateVisible = entry.isIntersecting; manageCountdown(); }
      }
    }, { rootMargin: '60px 0px', threshold: 0 });
    $$('.scene').forEach(el => sections.observe(el));
    const reveals = new IntersectionObserver(entries => {
      const ranks = new Map();
      for (const entry of entries.filter(entry => entry.isIntersecting && entry.intersectionRatio >= .08).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)) {
        const section = entry.target.closest('.scene');
        const rank = ranks.get(section) || 0;
        entry.target.style.setProperty('--reveal-delay', `${Math.min(rank, 2) * 100}ms`);
        ranks.set(section, rank + 1);
        entry.target.classList.add('is-visible');
        reveals.unobserve(entry.target);
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -12px 0px' });
    $$('.reveal:not([data-scroll-text]):not([data-scroll-surface])').forEach(el => reveals.observe(el));
    const timeline = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('is-in-view', entry.isIntersecting);
        if (entry.isIntersecting && entry.intersectionRatio >= .08) entry.target.classList.add('has-entered');
      }
    }, { threshold: [0, .08], rootMargin: '0px' });
    timeline.observe(events);
    const objects = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('is-in-view', entry.isIntersecting);
        if (entry.isIntersecting && entry.intersectionRatio >= .12) entry.target.classList.add('has-entered');
      }
    }, { threshold: [0, .12], rootMargin: '0px' });
    $$('.object-motion').forEach(el => objects.observe(el));
  } else { $$('.scene').forEach(el => el.classList.add('in-view')); $$('.reveal').forEach(el => el.classList.add('is-visible')); events.classList.add('has-entered', 'is-in-view'); $$('.object-motion').forEach(el => el.classList.add('has-entered', 'is-in-view')); dateVisible = true; manageCountdown(); }
  document.addEventListener('visibilitychange', () => { document.documentElement.classList.toggle('page-hidden', document.hidden); manageCountdown(); });
  window.addEventListener('pagehide', () => { clearInterval(countdownTimer); });
  window.addEventListener('pageshow', manageCountdown);

  ctx.onChange = () => { updateCountdown(); fitNames(); };
  ctx.ready();
  clearTimeout(window.__ivoryOpeningFallback);
})();
