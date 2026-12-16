const instances = new WeakMap();
const DURATION = 5300;

/** Turn the folio, cross the garden threshold, then hand focus to the live dedication. */
export function initFolioOpening({ onChange = () => {}, card = false } = {}) {
  const root = document.documentElement, body = document.body;
  const dialog = document.getElementById('opening');
  const trigger = document.getElementById('open-letter');
  const skip = document.getElementById('skip-opening');
  const journey = document.getElementById('journey');
  if (!dialog || !trigger || !skip) {
    root.dataset.entry = 'arrived';
    body.classList.add('entered'); body.classList.remove('opening-travelling');
    if (journey) journey.inert = false;
    if (dialog?.open) dialog.close();
    return { open() {}, start() {}, finish() {}, replay() {}, isArrived: () => true, syncMotion() {}, destroy() {} };
  }
  if (instances.has(dialog)) return instances.get(dialog);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const actors = Object.fromEntries(['book', 'board', 'tissue', 'table', 'flight'].map(name => [name, dialog.querySelector(`[data-folio="${name}"]`)]));
  const print = dialog.querySelector('.folio-plate .passage-view');
  const flight = actors.flight;
  const layers = {};
  for (const name of ['portrait', 'arch', 'jasmine']) {
    const layer = print.querySelector('.passage-' + name).cloneNode(false);
    layer.dataset.folio = name;
    layers[name] = layer;
  }
  flight.replaceChildren(layers.portrait, layers.arch, layers.jasmine);
  const portrait = journey.querySelector('.garden-portrait');
  // The portrait on the page, in flight and on the spread is one studio layer.
  // Mirror image and crop edits without duplicating or restarting its animation.
  const artwork = [
    [portrait, print.querySelector('.passage-portrait'), layers.portrait],
    [print.querySelector('.passage-arch'), layers.arch],
    [print.querySelector('.passage-jasmine'), layers.jasmine],
  ];
  let sceneReady;
  function syncArtwork() {
    let changed = !sceneReady;
    for (const [original, ...copies] of artwork) {
      for (const image of copies) {
        if (image.getAttribute('src') !== original.getAttribute('src')) {
          image.src = original.getAttribute('src');
          changed = true;
        }
        for (const name of ['object-fit', 'object-position']) {
          image.style.setProperty(name, original.style.getPropertyValue(name), original.style.getPropertyPriority(name));
        }
      }
    }
    if (changed) sceneReady = Promise.allSettled(Array.from(print.children, image => image.decode?.()));
  }
  const imageObserver = new MutationObserver(syncArtwork);
  if (!card) {
    for (const [original] of artwork) {
      imageObserver.observe(original, { attributes: true, attributeFilter: ['src', 'style'] });
    }
    syncArtwork();
  }
  const ink = [...dialog.querySelectorAll('[data-opening-ink]')];
  const listeners = [];
  const originalEntry = root.getAttribute('data-entry');
  const originalInert = journey?.inert;
  const originalTabIndex = journey?.getAttribute('tabindex');
  const originalDisabled = trigger.disabled;
  const hadEntered = body.classList.contains('entered');
  const hadTravelling = body.classList.contains('opening-travelling');
  const hadLeaving = dialog.classList.contains('is-leaving');
  let state = 'closed', generation = 0, focusFrame = 0, destroyed = false;
  let effects = [], fade = null;
  const staticMotion = () => reduced.matches || body.classList.contains('gentle') || body.classList.contains('paused-by-user');
  const blocked = () => document.hidden || body.classList.contains('motion-paused');

  function listen(target, event, callback, options) {
    target.addEventListener(event, callback, options);
    listeners.push(() => target.removeEventListener(event, callback, options));
  }
  function setState(next) {
    const changed = state !== next;
    state = next; root.dataset.entry = next;
    body.classList.toggle('entered', next === 'arrived');
    body.classList.toggle('opening-travelling', next === 'travelling');
    if (journey) journey.inert = next !== 'arrived';
    if (changed) onChange(next);
  }
  function cancelEffects() {
    effects.forEach(effect => effect.cancel()); effects = [];
    fade?.cancel(); fade = null;
    dialog.classList.toggle('is-leaving', hadLeaving);
  }
  function focusJourney() {
    if (!journey) return;
    if (!journey.hasAttribute('tabindex')) journey.setAttribute('tabindex', '-1');
    journey.focus({ preventScroll: true });
  }
  function closeDialog(restoreFocus) {
    if (dialog.open) dialog.close();
    dialog.classList.remove('pointer-travel');
    cancelEffects();
    if (restoreFocus && !document.hidden) focusJourney();
  }
  function arrive(blend = false) {
    if (destroyed) return;
    const run = ++generation;
    const restoreFocus = dialog.open && dialog.contains(document.activeElement);
    cancelAnimationFrame(focusFrame); focusFrame = 0;
    trigger.disabled = false;
    if (state !== 'arrived') setState('arrived');
    if (!blend || staticMotion() || !dialog.open || typeof dialog.animate !== 'function') {
      closeDialog(restoreFocus); return;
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
  function animate(element, frames, duration, delay = 0, easing = 'cubic-bezier(.4,0,.2,1)') {
    if (!element) return;
    const effect = element.animate(frames, { duration, delay, endDelay: DURATION - delay - duration, easing, fill: 'both' });
    effects.push(effect); effect.finished.catch(() => {});
  }
  function syncMotion() {
    if (destroyed) return;
    if (state === 'arrived' && fade) {
      if (staticMotion()) { arrive(false); return; }
      if (blocked() && fade.playState === 'running') fade.pause();
      else if (!blocked() && fade.playState === 'paused') fade.play();
      return;
    }
    if (state !== 'travelling') return;
    if (staticMotion()) { finish(); return; }
    for (const effect of effects) {
      if (blocked() && effect.playState === 'running') effect.pause();
      else if (!blocked() && effect.playState === 'paused') effect.play();
    }
  }
  async function start(event) {
    if (destroyed || state !== 'closed') return;
    if (staticMotion() || typeof trigger.animate !== 'function') { finish(); return; }
    const run = ++generation;
    dialog.classList.toggle('pointer-travel', event?.detail > 0);
    trigger.disabled = true; setState('travelling');
    skip.focus({ preventScroll: true });
    await sceneReady;
    if (generation !== run || state !== 'travelling') return;
    try {
      // The first travelling frame and the last one occupy the same pixels as
      // their respective page images. Keep the source sharpness and lighting
      // on the duplicate until the lifted tissue has cleared it.
      const source = print.getBoundingClientRect();
      const target = portrait.getBoundingClientRect();
      const binding = actors.book.getBoundingClientRect();
      actors.book.style.transformOrigin = `${source.left - binding.left}px ${source.top - binding.top}px`;
      Object.assign(flight.style, {
        left: source.left + 'px', top: source.top + 'px', width: source.width + 'px',
      });
      const dx = target.left - source.left, dy = target.top - source.top;
      const scale = target.width / source.width;
      animate(actors.board, [
        { transform: 'rotateY(0deg)', offset: 0 },
        { transform: 'rotateY(-9deg)', offset: .16 },
        { transform: 'rotateY(-159deg)', offset: 1 },
      ], 1950, 40, 'cubic-bezier(.4,.02,.24,1)');
      animate(actors.tissue, [
        { transform: 'rotateY(0deg) skewY(0deg)', opacity: .86 },
        { transform: 'rotateY(-28deg) skewY(-3deg)', opacity: .78, offset: .32 },
        { transform: 'rotateY(-151deg) skewY(0deg)', opacity: .2 },
      ], 1340, 790);
      const lift = 2110;
      animate(flight, [{ visibility: 'hidden' }, { visibility: 'visible' }], 1, lift, 'steps(1, end)');
      animate(print, [{ visibility: 'visible' }, { visibility: 'hidden' }], 1, lift, 'steps(1, end)');
      const camera = [
        { transform: 'translate(0px, 0px) scale(1)' },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
      ];
      for (const element of [actors.book, flight]) {
        animate(element, camera, 2870, lift, 'cubic-bezier(.42,.01,.2,1)');
      }
      // Soften the edge of the lifted page into the same sky (or garden
      // wall on a wide screen) as the dedication. Exchange the two images
      // at rest, before the lettering starts.
      animate(flight, [{ '--passage-edge': '1' }, { '--passage-edge': '0' }], 1350, lift + 850);
      animate(flight, [
        { '--passage-rim': '1' },
        { '--passage-rim': '0', offset: .35 },
        { '--passage-rim': '0', offset: .76 },
        { '--passage-rim': '1' },
      ], 2250, lift + 560, 'ease-in-out');
      const landed = lift + 2870;
      animate(portrait, [{ visibility: 'hidden' }, { visibility: 'visible' }], 1, landed, 'steps(1, end)');
      animate(flight, [{ opacity: 1 }, { opacity: 0 }], DURATION - landed - 1, landed + 1, 'ease-out');
      animate(actors.book, [{ opacity: 1 }, { opacity: 0 }], 1050, lift + 810);
      animate(actors.table, [{ opacity: 1 }, { opacity: 0 }], 1700, lift + 560);
      // Vanishing point sits just above the couple. The nearby branch
      // crosses the lens before the stonework, exposing the garden beyond.
      animate(layers.jasmine, [
        { transform: 'translate(0%, 0%) scale(1) rotate(0deg)', opacity: 1 },
        { transform: 'translate(-5%, 8%) scale(1.38) rotate(-4deg)', opacity: 1, offset: .50 },
        { transform: 'translate(-34%, -23%) scale(2.4) rotate(-10deg)', opacity: .93 },
      ], 1500, lift + 170, 'cubic-bezier(.43,.05,.71,.57)');
      animate(layers.arch, [
        { transform: 'scale(1)' },
        { transform: 'scale(1.09)', offset: .25 },
        { transform: 'scale(1.59)', offset: .66 },
        { transform: 'scale(2.65)' },
      ], 1850, lift + 450, 'cubic-bezier(.32,.03,.72,.68)');
      animate(layers.portrait, [
        { filter: 'brightness(.89) saturate(.93) blur(.7px)' },
        { filter: 'brightness(.96) saturate(.98) blur(.3px)', offset: .52 },
        { filter: 'brightness(1) saturate(1) blur(0px)' },
      ], 1480, lift + 1200, 'ease-in-out');
      for (const element of ink) animate(element, [{ opacity: 1 }, { opacity: 0 }], 380);
      syncMotion();
      Promise.all(effects.map(effect => effect.finished)).then(() => {
        if (!destroyed && generation === run && state === 'travelling') arrive(true);
      }).catch(() => {});
    } catch { finish(); }
  }
  function present() {
    generation++; cancelAnimationFrame(focusFrame); cancelEffects();
    dialog.classList.remove('pointer-travel');
    setState('closed'); trigger.disabled = false;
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
    scrollTo({ top: 0, left: 0, behavior: 'instant' }); present();
  }
  listen(trigger, 'click', start); listen(skip, 'click', finish);
  listen(dialog, 'keydown', () => dialog.classList.remove('pointer-travel'));
  listen(dialog, 'cancel', event => { event.preventDefault(); finish(); });
  listen(dialog, 'close', () => { if (!destroyed && !dialog.open && state !== 'arrived') finish(); });
  listen(window, 'resize', () => { if (state === 'travelling') finish(); });
  listen(document, 'visibilitychange', syncMotion); listen(reduced, 'change', syncMotion);
  const motionObserver = new MutationObserver(syncMotion);
  motionObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  function destroy() {
    if (destroyed) return;
    destroyed = true; generation++; cancelAnimationFrame(focusFrame); cancelEffects();
    imageObserver.disconnect();
    motionObserver.disconnect(); listeners.forEach(remove => remove());
    if (dialog.open) dialog.close();
    trigger.disabled = originalDisabled;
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
  root.dataset.entry = 'closed'; if (journey) journey.inert = true;
  return api;
}
