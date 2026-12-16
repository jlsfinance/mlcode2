const instances = new WeakMap();

/** Photographic phulkari drapes lift into warm light, then reveal the live hero. */
export function initCanopyOpening({ onChange = () => {} } = {}) {
  const dialog = document.getElementById('opening');
  const film = document.getElementById('canopy-film');
  const trigger = document.getElementById('lift-canopy');
  const skip = document.getElementById('skip-opening');
  const journey = document.getElementById('journey');
  if (!dialog || !film || !trigger || !skip) {
    document.documentElement.dataset.entry = 'arrived';
    if (journey) journey.inert = false;
    return { open() {}, start() {}, finish() {}, replay() {}, isArrived: () => true, syncMotion() {}, destroy() {} };
  }
  if (instances.has(dialog)) return instances.get(dialog);
  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const landscape = matchMedia('(orientation: landscape)');
  const ink = [...dialog.querySelectorAll('[data-opening-ink]')];
  const listeners = [];
  const originalEntry = root.getAttribute('data-entry');
  const originalInert = journey?.inert;
  const originalTabIndex = journey?.getAttribute('tabindex');
  const hadEntered = body.classList.contains('entered');
  const hadTravelling = body.classList.contains('opening-travelling');
  const hadLeaving = dialog.classList.contains('is-leaving');
  let state = 'closed', generation = 0, timer = 0, focusFrame = 0, destroyed = false;
  let inkEffects = [], fade = null, held = false, inkGeneration = 0;
  const staticMotion = () => reduced.matches || body.classList.contains('gentle') || body.classList.contains('paused-by-user');
  const playbackBlocked = () => document.hidden || body.classList.contains('motion-paused');

  function listen(element, event, callback, options) {
    element.addEventListener(event, callback, options);
    listeners.push(() => element.removeEventListener(event, callback, options));
  }
  function setState(next) {
    const changed = state !== next;
    state = next;
    root.dataset.entry = next;
    body.classList.toggle('entered', next === 'arrived');
    body.classList.toggle('opening-travelling', next === 'travelling');
    if (journey) journey.inert = next !== 'arrived';
    if (changed) onChange(next);
  }
  function clearTimer() { clearTimeout(timer); timer = 0; }
  function cancelEffects() {
    inkEffects.forEach(effect => effect.cancel());
    inkEffects = [];
    inkGeneration = 0;
    fade?.cancel(); fade = null;
    dialog.classList.toggle('is-leaving', hadLeaving);
  }
  function resetFilm() {
    film.pause(); held = false;
    try { film.currentTime = 0; } catch { /* An unloaded film has no seek range yet. */ }
  }
  function selectFilm() {
    if (state === 'travelling') return;
    const source = landscape.matches ? film.dataset.landscape : film.dataset.portrait;
    const poster = landscape.matches ? film.dataset.landscapePoster : film.dataset.portraitPoster;
    if (poster) film.poster = poster;
    if (source && film.getAttribute('src') !== source) {
      film.src = source;
      film.load();
    }
  }
  function focusJourney() {
    if (!journey) return;
    if (!journey.hasAttribute('tabindex')) journey.setAttribute('tabindex', '-1');
    journey.focus({ preventScroll: true });
  }
  function closeDialog(focus) {
    if (dialog.open) dialog.close();
    cancelEffects();
    if (focus && !document.hidden) focusJourney();
  }
  function arrive(blend = false) {
    if (destroyed) return;
    const run = ++generation;
    const restoreFocus = dialog.open && dialog.contains(document.activeElement);
    clearTimer(); cancelAnimationFrame(focusFrame); focusFrame = 0;
    film.pause(); held = false; trigger.disabled = false;
    if (state !== 'arrived') setState('arrived');
    if (!blend || staticMotion() || !dialog.open || typeof dialog.animate !== 'function') {
      closeDialog(restoreFocus);
      return;
    }
    dialog.classList.add('is-leaving');
    fade?.cancel();
    fade = dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease-out', fill: 'both' });
    fade.finished.then(() => {
      if (!destroyed && generation === run && state === 'arrived') closeDialog(restoreFocus);
    }).catch(() => {});
    syncMotion();
  }
  function finish() { arrive(false); }
  function armTimeout(run = generation) {
    clearTimer();
    if (state !== 'travelling' || playbackBlocked()) return;
    const remaining = Number.isFinite(film.duration) ? Math.max(0, film.duration - film.currentTime) * 1000 + 6000 : 20000;
    timer = setTimeout(() => {
      timer = 0;
      if (!destroyed && generation === run && state === 'travelling') finish();
    }, Math.max(8000, Math.min(20000, remaining)));
  }
  function play(run = generation) {
    if (destroyed || state !== 'travelling' || generation !== run) return;
    if (playbackBlocked()) { held = true; return; }
    held = false;
    armTimeout(run);
    try {
      Promise.resolve(film.play()).catch(() => {
        if (destroyed || generation !== run || state !== 'travelling') return;
        if (playbackBlocked()) { held = true; return; }
        finish();
      });
    } catch { finish(); }
  }
  function syncMotion() {
    if (destroyed) return;
    if (state === 'arrived' && fade) {
      if (staticMotion()) { arrive(false); return; }
      if (playbackBlocked() && fade.playState === 'running') fade.pause();
      else if (!playbackBlocked() && fade.playState === 'paused') fade.play();
      return;
    }
    if (state !== 'travelling') return;
    if (staticMotion()) { finish(); return; }
    if (playbackBlocked()) {
      held = true; film.pause(); clearTimer();
      inkEffects.forEach(effect => { if (effect.playState === 'running') effect.pause(); });
    } else {
      inkEffects.forEach(effect => { if (effect.playState === 'paused') effect.play(); });
      if (held || film.paused) play();
    }
  }
  function dissolveInk(run) {
    if (destroyed || generation !== run || state !== 'travelling' || inkGeneration === run
        || playbackBlocked() || film.paused || film.ended) return;
    // Keep the live names on the closed drape while a new film is buffering.
    // A resumed film can emit playing again; its first dissolve is never repeated.
    inkGeneration = run;
    for (const element of ink) {
      if (typeof element.animate !== 'function') continue;
      const effect = element.animate([
        { opacity: 1, transform: 'translateY(0px)' },
        { opacity: 0, transform: 'translateY(-8px)' },
      ], { duration: 1100, delay: 100, easing: 'ease-out', fill: 'both' });
      effect.finished.catch(() => {}); inkEffects.push(effect);
    }
    syncMotion();
  }
  function start() {
    if (destroyed || state !== 'closed') return;
    if (staticMotion()) { finish(); return; }
    const run = ++generation;
    clearTimer();
    trigger.disabled = true;
    setState('travelling');
    skip.focus({ preventScroll: true });
    play(run);
    syncMotion();
  }
  function present() {
    generation++;
    clearTimer(); cancelAnimationFrame(focusFrame); cancelEffects();
    resetFilm();
    setState('closed');
    selectFilm();
    trigger.disabled = false;
    if (!dialog.open) dialog.showModal();
    const run = generation;
    focusFrame = requestAnimationFrame(() => {
      focusFrame = 0;
      if (!destroyed && generation === run && state === 'closed' && dialog.open) trigger.focus({ preventScroll: true });
    });
  }
  function open() {
    if (destroyed || state === 'travelling' || state === 'arrived' || dialog.open) return;
    present();
  }
  function replay() {
    if (destroyed) return;
    scrollTo({ top: 0, left: 0, behavior: 'instant' });
    present();
  }
  listen(trigger, 'click', start);
  listen(skip, 'click', finish);
  listen(dialog, 'cancel', event => { event.preventDefault(); finish(); });
  listen(dialog, 'close', () => { if (!destroyed && !dialog.open && state !== 'arrived') finish(); });
  listen(film, 'playing', () => dissolveInk(generation));
  listen(film, 'ended', () => {
    // A queued event from the previous playback must not end a fresh replay.
    if (state === 'travelling' && (film.ended || Number.isFinite(film.duration)
        && film.currentTime >= film.duration - .08)) arrive(true);
  });
  listen(film, 'error', () => { if (state === 'travelling') finish(); });
  listen(film, 'loadedmetadata', () => { if (state === 'travelling') armTimeout(); });
  listen(document, 'visibilitychange', syncMotion);
  listen(reduced, 'change', syncMotion);
  listen(landscape, 'change', () => { if (state === 'closed') { resetFilm(); selectFilm(); } });
  const motionObserver = new MutationObserver(syncMotion);
  motionObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  function destroy() {
    if (destroyed) return;
    destroyed = true; generation++;
    clearTimer(); cancelAnimationFrame(focusFrame); cancelEffects(); resetFilm();
    motionObserver.disconnect(); listeners.forEach(remove => remove());
    if (dialog.open) dialog.close();
    if (journey) {
      journey.inert = originalInert;
      if (originalTabIndex === null) journey.removeAttribute('tabindex');
      else journey.setAttribute('tabindex', originalTabIndex);
    }
    if (originalEntry === null) root.removeAttribute('data-entry'); else root.setAttribute('data-entry', originalEntry);
    body.classList.toggle('entered', hadEntered); body.classList.toggle('opening-travelling', hadTravelling);
    instances.delete(dialog);
  }
  const api = { open, start, finish, replay, isArrived: () => state === 'arrived', syncMotion, destroy };
  instances.set(dialog, api);
  root.dataset.entry = 'closed';
  if (journey) journey.inert = true;
  return api;
}
