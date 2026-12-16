import { revealVisibility, snapshotReveal, animateRevealSnapshot } from './reveal-visibility.js?v=1';

const instances = new WeakMap();

/** A quiet final scene. Its stable viewport owns all arrival and return motion. */
export function initFarewellCinema() {
  const section = document.getElementById('farewell');
  const viewport = section?.querySelector('[data-farewell-viewport]');
  if (!viewport) return () => {};
  if (instances.has(section)) return instances.get(section);
  const body = document.body;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const actors = [];
  const pieces = [];
  const listeners = [];
  const held = new Set();
  const ownedClasses = ['farewell-enhanced', 'farewell-settled', 'farewell-active'];
  const originalClasses = ownedClasses.filter(value => section.classList.contains(value));
  const originalState = section.getAttribute('data-farewell-state');
  let state = 'waiting', effects = [], frame = 0, generation = 0, destroyed = false;
  let inactive = true;

  function actor(element, closed, open, duration, delay = 0) {
    if (!element) return;
    const item = { element, closed, open };
    actors.push(item);
    pieces.push({ ...item, duration, delay });
  }
  actor(section.querySelector('[data-farewell-image]'),
    { transform: 'scale(1.065)', opacity: '.7' },
    { transform: 'scale(1)', opacity: '1' }, 2600);
  [...section.querySelectorAll('[data-farewell-ink]')].forEach((element, index) => actor(element,
    { opacity: '0', transform: 'translateY(13px)', filter: 'blur(3px)' },
    { opacity: '1', transform: 'translateY(0px)', filter: 'blur(0px)' }, 1200, 200 + index * 180));
  actor(section.querySelector('[data-farewell-rule]'),
    { clipPath: 'inset(0 50%)', opacity: '0' },
    { clipPath: 'inset(0)', opacity: '1' }, 1000, 700);
  const total = Math.max(2600, ...pieces.map(piece => piece.duration + piece.delay));
  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const staticPresentation = () => reduced.matches || body.classList.contains('gentle') || body.classList.contains('paused-by-user');
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');
  const supportsMotion = actors.length && actors.every(item => typeof item.element.animate === 'function');

  function listen(target, event, callback, options) {
    target.addEventListener(event, callback, options);
    listeners.push(() => target.removeEventListener(event, callback, options));
  }
  function setState(next) {
    state = next;
    section.dataset.farewellState = next;
    section.classList.toggle('farewell-settled', next === 'settled');
  }
  function cancel() {
    effects.forEach(effect => effect.cancel());
    effects = [];
    held.clear();
  }
  function endpoint(open) {
    generation++;
    setState(open ? 'settled' : 'waiting');
    cancel();
  }
  function pauseEffects() {
    effects.forEach(effect => {
      if (inactive && effect.playState === 'running') { effect.pause(); held.add(effect); }
      else if (!inactive && held.has(effect)) { held.delete(effect); effect.play(); }
    });
  }
  function travel(opening) {
    const next = opening ? 'opening' : 'closing';
    if (state === next || opening && state === 'settled' || !opening && state === 'waiting') return;
    if (staticPresentation() || !supportsMotion) { endpoint(true); return; }
    const fresh = opening && state === 'waiting' && !effects.length;
    const snapshots = fresh ? null : snapshotReveal(actors, opening);
    const run = ++generation;
    cancel();
    setState(next);
    try {
      if (fresh) {
        pieces.forEach(piece => {
          const effect = piece.element.animate([piece.closed, piece.open], {
            duration: piece.duration, delay: piece.delay,
            endDelay: total - piece.duration - piece.delay,
            easing: 'cubic-bezier(.35,0,.2,1)', fill: 'both',
          });
          effects.push(effect);
          effect.finished.catch(() => {});
        });
      } else effects = animateRevealSnapshot(snapshots, { duration: 480 });
      pauseEffects();
      Promise.all(effects.map(effect => effect.finished)).then(() => {
        if (destroyed || run !== generation || state !== next) return;
        const current = revealVisibility(viewport.getBoundingClientRect());
        endpoint(opening && (current.visible || staticPresentation()));
        schedule();
      }).catch(() => {});
    } catch { endpoint(opening); }
  }
  function paint(visibility) {
    inactive = !visibility.visible || blocked();
    section.classList.toggle('farewell-active', !inactive && !staticPresentation());
  }
  function update() {
    frame = 0;
    if (destroyed) return;
    const visibility = revealVisibility(viewport.getBoundingClientRect());
    paint(visibility);
    if (entryClosed()) {
      if (state !== 'waiting' || effects.length) endpoint(false);
    } else if (!entryBlocked() && staticPresentation()) {
      if (state !== 'settled' || effects.length) endpoint(true);
    } else if (!entryBlocked() && visibility.outside) {
      if (state !== 'waiting' || effects.length) endpoint(false);
    } else if (!blocked()) {
      if (visibility.enter && (state === 'waiting' || state === 'closing')) travel(true);
      else if (visibility.leave && (state === 'opening' || state === 'settled')) travel(false);
    }
    pauseEffects();
  }
  function schedule() { if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update); }
  function environmentChanged() {
    if (destroyed) return;
    const visibility = revealVisibility(viewport.getBoundingClientRect());
    if (entryClosed()) endpoint(false);
    else if (!entryBlocked() && staticPresentation()) endpoint(true);
    else if (!entryBlocked() && visibility.outside && (state !== 'waiting' || effects.length)) endpoint(false);
    paint(visibility);
    pauseEffects();
    if (blocked()) { cancelAnimationFrame(frame); frame = 0; }
    schedule();
  }
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', schedule, { passive: true });
  listen(window, 'hashchange', schedule);
  listen(document, 'visibilitychange', environmentChanged);
  listen(reduced, 'change', environmentChanged);
  const intersection = new IntersectionObserver(schedule, { threshold: [0, .1, .28, .5, 1] });
  intersection.observe(viewport);
  const resize = new ResizeObserver(schedule);
  resize.observe(viewport);
  const bodyObserver = new MutationObserver(environmentChanged);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(environmentChanged);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    generation++;
    cancelAnimationFrame(frame);
    cancel();
    intersection.disconnect(); resize.disconnect(); bodyObserver.disconnect(); entryObserver.disconnect();
    listeners.forEach(remove => remove());
    ownedClasses.forEach(value => section.classList.toggle(value, originalClasses.includes(value)));
    if (originalState === null) section.removeAttribute('data-farewell-state');
    else section.setAttribute('data-farewell-state', originalState);
    instances.delete(section);
  }
  instances.set(section, destroy);
  section.classList.add('farewell-enhanced');
  setState('waiting');
  environmentChanged();
  return destroy;
}
