import { revealVisibility, snapshotReveal, animateRevealSnapshot } from './reveal-visibility.js?v=1';

const instances = new WeakMap();
const DURATION = 2200;
const OWN_CLASSES = ['venue-enhanced', 'venue-awake', 'venue-settled', 'venue-inactive'];

/** Two places unfold onscreen and close from their current rendered pose. */
export function initVenueArrival() {
  const section = document.querySelector('#venue.venue-cinema');
  if (!section) return () => {};
  if (instances.has(section)) return instances.get(section);
  const places = [...section.querySelectorAll('.venue-place[data-venue-place]')].map(element => ({
    element,
    aperture: element.querySelector('[data-venue-aperture]'),
    image: element.querySelector('[data-venue-image]'),
    ink: [...element.querySelectorAll('[data-venue-ink]')],
    state: 'waiting',
    inactive: true,
    generation: 0,
    pendingImage: 0,
    imageReady: false,
    imagePromise: null,
    releaseImageWait: null,
    animations: [],
    previousState: element.getAttribute('data-venue-state'),
    previousClasses: OWN_CLASSES.filter(name => element.classList.contains(name)),
  })).filter(place => place.aperture && place.image);
  if (!places.length) return () => {};

  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = [];
  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const staticPresentation = () => reduced.matches || body.classList.contains('gentle')
    || body.classList.contains('paused-by-user');
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');
  let destroyed = false;
  let frame = 0;

  function listen(element, type, handler, options) {
    element.addEventListener(type, handler, options);
    listeners.push(() => element.removeEventListener(type, handler, options));
  }
  function keyboardFocused(place) {
    const active = document.activeElement;
    if (!active || !place.element.contains(active)) return false;
    try { return typeof active.matches !== 'function' || active.matches(':focus-visible'); }
    catch { return true; }
  }
  function supportsMotion(place) {
    return [place.aperture, place.image, ...place.ink].every(element => typeof element.animate === 'function');
  }
  function setState(place, state) {
    place.state = state;
    place.element.dataset.venueState = state;
    place.element.classList.toggle('venue-awake', state !== 'waiting');
    place.element.classList.toggle('venue-settled', state === 'settled');
  }
  function atRest(place, opening) {
    place.generation++;
    place.pendingImage = 0;
    setState(place, opening ? 'settled' : 'waiting');
    cancelTimeline(place);
  }
  function settle(place) { atRest(place, true); }
  function cancelTimeline(place) {
    place.animations.forEach(animation => animation.cancel());
    place.animations = [];
  }
  function reset(place) { atRest(place, false); }
  function syncTimeline(place) {
    const moving = place.state === 'opening' || place.state === 'closing';
    for (const animation of place.animations) {
      if (place.inactive || place.pendingImage || !moving) animation.pause();
      else if (animation.playState === 'paused') {
        animation.play();
        animation.finished.catch(() => {});
      }
    }
  }
  function setInactive(place, inactive) {
    place.inactive = inactive;
    place.element.classList.toggle('venue-inactive', inactive);
    syncTimeline(place);
  }

  function prepareImage(place) {
    if (place.imageReady) return Promise.resolve();
    if (place.imagePromise) return place.imagePromise;
    place.image.loading = 'eager';
    place.imagePromise = Promise.resolve().then(() => {
      if (destroyed) return;
      if (typeof place.image.decode === 'function') return place.image.decode();
      if (place.image.complete) return;
      return new Promise(resolve => {
        const done = () => {
          place.image.removeEventListener('load', done);
          place.image.removeEventListener('error', done);
          place.releaseImageWait = null;
          resolve();
        };
        place.releaseImageWait = done;
        place.image.addEventListener('load', done, { once: true });
        place.image.addEventListener('error', done, { once: true });
      });
    }).catch(() => {
      // A failed image keeps its alternative text; the venue details still open.
    }).then(() => { place.imageReady = true; });
    return place.imagePromise;
  }

  function createTimeline(place) {
    const position = 100; // The camera begins moving immediately on arrival.
    const animate = (element, frames, duration, delay, easing) => {
      // Preserve the entrance's stagger on one full clock. Departures use a
      // separate current-pose snapshot, so these holds never delay closing.
      const animation = element.animate(frames, {
        duration, delay, endDelay: DURATION - delay - duration,
        easing, fill: 'both',
      });
      place.animations.push(animation);
      animation.finished.catch(() => {});
      animation.pause();
      animation.currentTime = position;
      return animation;
    };
    animate(place.aperture, [
      { clipPath: 'inset(0 49.9% 0 49.9%)' },
      { clipPath: 'inset(0 0% 0 0%)' },
    ], 1200, 150, 'cubic-bezier(.4,0,.2,1)');
    animate(place.image, [
      { transform: 'scale(1.10)' },
      { transform: 'scale(1)' },
    ], 2000, 100, 'cubic-bezier(.2,.7,.2,1)');
    for (const element of place.ink) {
      const requested = Number(element.dataset.delay || 0);
      const delay = Number.isFinite(requested) ? Math.max(0, Math.min(DURATION - 650, requested)) : 0;
      animate(element, [
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0px)' },
      ], 650, delay, 'cubic-bezier(.16,1,.3,1)');
    }
  }
  function actors(place) {
    return [{
      element: place.aperture,
      closed: { clipPath: 'inset(0 49.9% 0 49.9%)' },
      open: { clipPath: 'inset(0 0% 0 0%)' },
    }, {
      element: place.image,
      closed: { transform: 'scale(1.10)' },
      open: { transform: 'scale(1)' },
    }, ...place.ink.map(element => ({
      element,
      closed: { opacity: '0', transform: 'translateY(10px)' },
      open: { opacity: '1', transform: 'translateY(0px)' },
    }))];
  }
  function requestImage(place) {
    if (place.pendingImage) return;
    const run = ++place.generation;
    place.pendingImage = run;
    void prepareImage(place).then(() => {
      if (destroyed || place.generation !== run || place.pendingImage !== run) return;
      place.pendingImage = 0;
      // Decoding only makes the image eligible. The next geometry pass decides
      // whether this object is still onscreen before anything can unveil.
      schedule();
    });
  }
  function travel(place, opening) {
    const next = opening ? 'opening' : 'closing';
    if (place.state === next || opening && place.state === 'settled' || !opening && place.state === 'waiting') return;
    if (staticPresentation() || !supportsMotion(place)) { settle(place); return; }
    const fresh = opening && place.state === 'waiting';
    if (fresh && !place.imageReady) {
      requestImage(place);
      return;
    }
    try {
      const snapshot = fresh ? null : snapshotReveal(actors(place), opening);
      const run = ++place.generation;
      place.pendingImage = 0;
      cancelTimeline(place);
      setState(place, next);
      if (fresh) createTimeline(place);
      else place.animations = animateRevealSnapshot(snapshot, { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' });
      syncTimeline(place);
      Promise.all(place.animations.map(animation => animation.finished)).then(() => {
        if (!destroyed && place.generation === run && place.state === next) atRest(place, opening);
      }).catch(() => {});
    } catch { atRest(place, opening); }
  }
  function update() {
    frame = 0;
    if (destroyed) return;
    const isBlocked = blocked();
    const isStatic = staticPresentation();
    // Measure the stable article, never its animated image or clipped layers.
    const geometry = places.map(place => ({
      place,
      visibility: revealVisibility(place.element.getBoundingClientRect()),
    }));
    for (const { place, visibility } of geometry) {
      setInactive(place, isBlocked || visibility.outside);
      if (entryClosed()) {
        reset(place);
      } else if (!entryBlocked() && (isStatic || !supportsMotion(place))) {
        settle(place);
      } else if (visibility.outside) reset(place);
      else if (!entryBlocked() && keyboardFocused(place)) settle(place);
      else if (!isBlocked && visibility.leave) {
        if (place.pendingImage) reset(place);
        else travel(place, false);
      } else if (!isBlocked && visibility.enter) travel(place, true);
      syncTimeline(place);
    }
  }
  function schedule() {
    if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update);
  }
  function syncEnvironment() {
    if (destroyed) return;
    if (!entryBlocked() && staticPresentation()) places.forEach(settle);
    if (blocked()) {
      places.forEach(place => setInactive(place, true));
      cancelAnimationFrame(frame);
      frame = 0;
    }
    schedule();
  }
  function onEntryChange() {
    if (entryClosed()) {
      places.forEach(reset);
    }
    syncEnvironment();
  }
  function onFocus() {
    if (!entryBlocked()) schedule();
  }

  const intersection = new IntersectionObserver(records => {
    for (const record of records) {
      if (!record.isIntersecting) {
        const place = places.find(candidate => candidate.element === record.target);
        if (place && revealVisibility(place.element.getBoundingClientRect()).outside) {
          setInactive(place, true);
          if (entryClosed() || !staticPresentation()) reset(place);
        }
      }
    }
    schedule();
  }, { threshold: [0, .1, .28, .5, 1] });
  const resize = new ResizeObserver(schedule);
  const bodyObserver = new MutationObserver(syncEnvironment);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(onEntryChange);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', schedule, { passive: true });
  listen(window, 'hashchange', schedule);
  listen(document, 'visibilitychange', syncEnvironment);
  listen(reduced, 'change', syncEnvironment);
  listen(section, 'focusin', onFocus);
  listen(section, 'focusout', schedule);
  for (const place of places) {
    place.previousLoading = place.image.getAttribute('loading');
    intersection.observe(place.element);
    resize.observe(place.element);
    place.element.classList.add('venue-enhanced', 'venue-inactive');
    setState(place, 'waiting');
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(frame);
    intersection.disconnect();
    resize.disconnect();
    bodyObserver.disconnect();
    entryObserver.disconnect();
    listeners.forEach(remove => remove());
    for (const place of places) {
      place.generation++;
      place.animations.forEach(animation => animation.cancel());
      place.releaseImageWait?.();
      OWN_CLASSES.forEach(name => place.element.classList.toggle(name, place.previousClasses.includes(name)));
      if (place.previousState === null) place.element.removeAttribute('data-venue-state');
      else place.element.setAttribute('data-venue-state', place.previousState);
      if (place.previousLoading === null) place.image.removeAttribute('loading');
      else place.image.setAttribute('loading', place.previousLoading);
    }
    instances.delete(section);
  }

  instances.set(section, destroy);
  syncEnvironment();
  return destroy;
}
