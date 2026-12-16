/* Viewport-led ornaments: CSS owns the easing; scrolling only starts or ends a scene. */
(function () {
  'use strict';
  let current;

  function init(context = {}) {
    current?.destroy();
    const reduced = context.reduced && typeof context.reduced === 'object'
      ? context.reduced : window.matchMedia('(prefers-reduced-motion: reduce)');
    const cardPreview = Boolean(context.cardPreview);
    const gate = document.getElementById('gate'), menu = document.getElementById('nav-menu');
    const dialogs = Array.from(document.querySelectorAll('dialog'));
    const frames = Array.from(document.querySelectorAll('.event-media')).map(element => ({element, ratio:0, open:false}));
    const ornaments = Array.from(document.querySelectorAll('.scroll-ornament, #countdown')).map(element => ({element, visible:false}));
    const motionImages = ornaments.flatMap(ornament => Array.from(ornament.element.querySelectorAll('img[data-motion-src][data-still-src]'))
      .filter(image => image.closest('.scroll-ornament, #countdown') === ornament.element)
      .map(image => ({image, ornament, motion:image.dataset.motionSrc, still:image.dataset.stillSrc, failed:false})));
    const portrait = document.querySelector('.story-portrait');
    const photo = portrait?.querySelector('.story-photo');
    const countdown = document.getElementById('countdown'), film = document.getElementById('countdown-film');
    const listeners = [], attributes = new Map();
    let destroyed = false, suspended = false, pointerFrame = 0, touchTimer = 0, pendingPoint = null;
    let filmFailed = false, filmPending = false, filmAttempt = 0;
    let frameReady = false, armingFrame = 0;
    const hasObserver = typeof IntersectionObserver === 'function';
    const reduce = () => reduced.matches || context.reduced === true;

    function listen(target, name, callback, settings) {
      target?.addEventListener(name, callback, settings);
      listeners.push(() => target?.removeEventListener(name, callback, settings));
    }
    function exposed() {
      return !destroyed && !suspended && !document.hidden && (!gate || gate.hidden) &&
        (!menu || menu.hidden) && !dialogs.some(dialog => dialog.open);
    }
    function motionAllowed() { return exposed() && !reduce() && !cardPreview; }
    function present(element) { return element && !element.closest('[hidden]'); }
    function setImageSource(state, source) {
      // Keep the DOM source stable while a scene stays active. The browser caches each file;
      // there is no second Image/preload request and no frame-by-frame source assignment.
      if (source && state.image.getAttribute('src') !== source) state.image.src = source;
    }
    function syncImages(allowed) {
      motionImages.forEach(state => {
        const animate = allowed && !state.failed && state.ornament.visible && present(state.image);
        setImageSource(state, animate ? state.motion : state.still);
      });
    }
    function neutralPortrait() {
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      clearTimeout(touchTimer); pointerFrame = touchTimer = 0; pendingPoint = null;
      portrait?.classList.remove('is-touched');
      ['--portrait-x','--portrait-y','--portrait-zoom'].forEach(name => photo?.style.removeProperty(name));
    }
    function filmVisible() {
      return motionAllowed() && !filmFailed && present(countdown) &&
        ornaments.some(state => state.element === countdown && state.visible);
    }
    function syncFilm() {
      if (!film) return;
      if (!filmVisible()) {
        filmAttempt++; filmPending = false; film.pause();
        return;
      }
      const source = film.dataset.src;
      if (!source) return;
      if (film.dataset.loaded !== source) {
        film.classList.remove('ready'); film.dataset.loaded = source; film.src = source;
      }
      if (filmPending || !film.paused) return;
      film.muted = true; film.loop = true; film.playsInline = true;
      const attempt = ++filmAttempt; filmPending = true;
      try {
        const request = film.play();
        Promise.resolve(request).then(() => {
          if (destroyed || attempt !== filmAttempt) return;
          filmPending = false;
          if (!filmVisible()) film.pause();
        }, () => {
          if (destroyed || attempt !== filmAttempt) return;
          filmPending = false; film.classList.remove('ready');
        });
      } catch (_) { filmPending = false; film.classList.remove('ready'); }
    }
    function resetFrameReadiness() {
      if (armingFrame) cancelAnimationFrame(armingFrame);
      armingFrame = 0; frameReady = false;
    }
    function prepareFrames() {
      if (frameReady || armingFrame || !frames.length) return;
      // A deep-linked frame can already be visible at the first observer delivery.
      // Keep its closed doors through one painted frame before starting the CSS opening.
      armingFrame = requestAnimationFrame(() => {
        armingFrame = 0;
        if (destroyed || !motionAllowed()) return;
        armingFrame = requestAnimationFrame(() => {
          armingFrame = 0;
          if (destroyed || !motionAllowed()) return;
          frameReady = true; sync();
        });
      });
    }
    function sync() {
      if (destroyed) return;
      const allowed = motionAllowed();
      // An unavailable observer or a reduced-motion preference must never hide a photograph.
      const armed = hasObserver && !reduce() && !cardPreview;
      if (!armed || !allowed) resetFrameReadiness();
      frames.forEach(state => {
        state.element.classList.toggle('is-frame-armed', armed);
        if (!armed || !allowed || !frameReady || !present(state.element) || state.ratio < .25) state.open = false;
        else if (state.ratio >= .5) state.open = true;
        state.element.classList.toggle('is-frame-open', armed && state.open);
      });
      if (armed && allowed) prepareFrames();
      ornaments.forEach(state => state.element.classList.toggle('is-ornament-active', allowed && state.visible && present(state.element)));
      syncImages(allowed);
      if (!allowed) neutralPortrait();
      syncFilm();
    }
    function coverage(entry) {
      if (!entry.isIntersecting) return 0;
      const bounds = entry.boundingClientRect || entry.target.getBoundingClientRect();
      const viewport = window.innerHeight || document.documentElement.clientHeight;
      const available = Math.min(bounds.height, viewport);
      if (!(available > 0)) return 0;
      const intersection = entry.intersectionRect;
      const visibleHeight = intersection ? intersection.height : Math.max(0, Math.min(bounds.bottom, viewport) - Math.max(bounds.top, 0));
      return Math.min(1, visibleHeight / available);
    }
    const observer = hasObserver ? new IntersectionObserver(entries => {
      if (destroyed) return;
      entries.forEach(entry => {
        const frame = frames.find(state => state.element === entry.target);
        if (frame) frame.ratio = coverage(entry);
        const ornament = ornaments.find(state => state.element === entry.target);
        if (ornament) ornament.visible = entry.isIntersecting && coverage(entry) > .06;
      });
      sync();
    }, {threshold:Array.from({length:21}, (_, index) => index / 20)}) : null;
    new Set([...frames, ...ornaments].map(state => state.element)).forEach(element => observer?.observe(element));

    function portraitAllowed() { return motionAllowed() && present(portrait) && photo && !photo.hidden; }
    function movePortrait(event) {
      if (!portraitAllowed() || event.pointerType === 'touch' || event.buttons) return;
      pendingPoint = {x:event.clientX, y:event.clientY};
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        if (!portraitAllowed() || !pendingPoint) return;
        const box = portrait.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const clamp = value => Math.max(-1, Math.min(1, value));
        const x = clamp((pendingPoint.x - box.left) / box.width * 2 - 1);
        const y = clamp((pendingPoint.y - box.top) / box.height * 2 - 1);
        photo.style.setProperty('--portrait-x', (x * 4).toFixed(2) + 'deg');
        photo.style.setProperty('--portrait-y', (-y * 4).toFixed(2) + 'deg');
        photo.style.setProperty('--portrait-zoom', '1.035');
      });
    }
    function touchPortrait(event) {
      if (!portraitAllowed() || (event && event.button != null && event.button !== 0)) return;
      neutralPortrait();
      portrait.classList.add('is-touched');
      photo.style.setProperty('--portrait-x', '-1.5deg');
      photo.style.setProperty('--portrait-y', '1deg');
      photo.style.setProperty('--portrait-zoom', '1.035');
      touchTimer = setTimeout(neutralPortrait, 850);
    }
    if (portrait && photo) {
      ['tabindex','role','aria-label'].forEach(name => attributes.set(name, portrait.getAttribute(name)));
      if (!portrait.hasAttribute('tabindex')) portrait.setAttribute('tabindex','0');
      if (!portrait.hasAttribute('role')) portrait.setAttribute('role','button');
      if (!portrait.hasAttribute('aria-label')) portrait.setAttribute('aria-label','Bring our portrait to life');
      listen(portrait, 'pointermove', movePortrait, {passive:true});
      listen(portrait, 'pointerdown', touchPortrait, {passive:true});
      listen(portrait, 'pointerleave', neutralPortrait);
      listen(portrait, 'pointercancel', neutralPortrait);
      listen(portrait, 'blur', neutralPortrait);
      listen(portrait, 'keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        if (event.key === ' ') event.preventDefault();
        if (!event.repeat) touchPortrait();
      });
    }
    listen(film, 'playing', () => {
      if (!filmVisible()) { film.pause(); return; }
      film.classList.add('ready');
    });
    listen(film, 'error', () => {
      filmFailed = true; filmPending = false; filmAttempt++;
      film.classList.remove('ready'); film.pause();
    });
    motionImages.forEach(state => listen(state.image, 'error', () => {
      if (state.image.getAttribute('src') !== state.motion) return;
      state.failed = true;
      setImageSource(state, state.still);
    }));
    const mutation = typeof MutationObserver === 'function' ? new MutationObserver(sync) : null;
    [gate, menu, ...dialogs].filter(Boolean).forEach(element => mutation?.observe(element, {attributes:true, attributeFilter:['hidden','open']}));
    listen(document, 'visibilitychange', sync);
    listen(reduced, 'change', sync);
    listen(window, 'pagehide', () => { suspended = true; sync(); });
    listen(window, 'pageshow', () => { suspended = false; sync(); });
    dialogs.forEach(dialog => { listen(dialog,'close',sync); listen(dialog,'cancel',sync); });
    sync();

    current = {destroy() {
      if (destroyed) return;
      destroyed = true; filmAttempt++;
      observer?.disconnect(); mutation?.disconnect(); listeners.forEach(dispose => dispose());
      resetFrameReadiness();
      neutralPortrait();
      frames.forEach(state => state.element.classList.remove('is-frame-armed','is-frame-open'));
      ornaments.forEach(state => state.element.classList.remove('is-ornament-active'));
      motionImages.forEach(state => setImageSource(state, state.still));
      attributes.forEach((value, name) => value == null ? portrait.removeAttribute(name) : portrait.setAttribute(name, value));
      film?.pause();
    }};
    return current;
  }
  window.SargamOrnaments = {init};
})();
