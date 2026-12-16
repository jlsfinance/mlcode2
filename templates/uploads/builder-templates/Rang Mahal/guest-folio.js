import { revealVisibility, snapshotReveal, animateRevealSnapshot } from './reveal-visibility.js?v=1';

const instances = new WeakMap();
const OWN_CLASSES = ['guest-enhanced', 'guest-awake', 'guest-settled', 'guest-inactive'];

/** Four readable leaves share the same physical opening and return journey. */
export function initGuestFolio(details = {}) {
  const defaults = window.EverafterTemplateEditors['rang-mahal'].authorDefaults.details;
  const tones = {};
  for (const period of ['day', 'evening']) {
    tones[period] = [1, 2, 3].map(index => {
      const key = period + index;
      const color = details[key + 'Color'];
      return [details[key] ?? defaults[key], /^#[\da-f]{6}$/i.test(color) ? color : defaults[key + 'Color']];
    });
  }
  const section = document.querySelector('#attire.guest-folio');
  if (!section) return () => {};
  if (instances.has(section)) return instances.get(section);
  const cards = [...section.querySelectorAll('[data-guest-leaf]')].map(element => ({
    element,
    cover: element.querySelector('[data-guest-cover]'),
    ink: [...element.querySelectorAll('[data-guest-ink]')],
    state: 'waiting',
    inactive: true,
    animations: [],
    pausedTransitions: new Set(),
    duration: 1450,
    generation: 0,
    previousState: element.getAttribute('data-guest-state'),
    previousClasses: OWN_CLASSES.filter(name => element.classList.contains(name)),
  })).filter(card => card.cover);
  if (!cards.length) return () => {};

  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toneButtons = [...section.querySelectorAll('[data-guest-tone]')];
  const swatches = [...section.querySelectorAll('[data-guest-swatch]')];
  const labels = [...section.querySelectorAll('[data-guest-swatch-label]')];
  const paletteStatus = section.querySelector('[data-guest-palette-status]');
  const previousTone = section.getAttribute('data-guest-tone');
  const previousStatus = paletteStatus?.textContent;
  const previousButtons = toneButtons.map(button => [button, button.getAttribute('aria-pressed')]);
  const previousSwatches = swatches.map(element => ({
    element,
    value: element.style.getPropertyValue('--swatch-color'),
    priority: element.style.getPropertyPriority('--swatch-color'),
  }));
  const previousLabels = labels.map(element => [element, element.textContent]);
  const listeners = [];
  let frame = 0;
  let destroyed = false;

  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const staticPresentation = () => reduced.matches || body.classList.contains('gentle')
    || body.classList.contains('paused-by-user');
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');
  const keyboardFocused = card => card.element.contains(document.activeElement)
    && Boolean(document.activeElement?.matches?.(':focus-visible'));

  function listen(element, type, handler, options) {
    element.addEventListener(type, handler, options);
    listeners.push(() => element.removeEventListener(type, handler, options));
  }
  function setState(card, state) {
    card.state = state;
    card.element.dataset.guestState = state;
    card.element.classList.toggle('guest-awake', state !== 'waiting');
    card.element.classList.toggle('guest-settled', state === 'settled');
  }
  function cancelTimeline(card) {
    card.animations.forEach(animation => animation.cancel());
    card.animations = [];
  }
  function atRest(card, opening) {
    card.generation++;
    // Endpoint CSS owns a genuinely closed offscreen object, never a paused
    // half-open pose. Keep the palette and other guest choices intact.
    setState(card, opening ? 'settled' : 'waiting');
    cancelTimeline(card);
  }
  function settle(card) { atRest(card, true); }
  function reset(card) {
    atRest(card, false);
  }
  function syncTransitions(card) {
    const transitions = typeof card.element.getAnimations === 'function'
      ? card.element.getAnimations({ subtree: true }).filter(animation => typeof animation.transitionProperty === 'string') : [];
    for (const animation of card.pausedTransitions) {
      if (animation.playState === 'idle' || animation.playState === 'finished') card.pausedTransitions.delete(animation);
    }
    for (const animation of transitions) {
      if (card.inactive && animation.playState === 'running') {
        animation.pause();
        card.pausedTransitions.add(animation);
      } else if (!card.inactive && card.pausedTransitions.has(animation)) {
        card.pausedTransitions.delete(animation);
        if (animation.playState === 'paused') animation.play();
      }
    }
  }
  function syncTimeline(card) {
    const moving = card.state === 'opening' || card.state === 'closing';
    for (const animation of card.animations) {
      if (card.inactive || !moving) animation.pause();
      else if (animation.playState === 'paused') {
        animation.play();
        animation.finished.catch(() => {});
      }
    }
    syncTransitions(card);
  }
  function setInactive(card, inactive) {
    card.inactive = inactive;
    card.element.classList.toggle('guest-inactive', inactive);
    syncTimeline(card);
  }

  function phaseFrames(from, to, delay, duration, total) {
    return [
      { ...from, offset: 0 },
      { ...from, offset: delay / total, easing: 'cubic-bezier(.16,1,.3,1)' },
      { ...to, offset: (delay + duration) / total },
      { ...to, offset: 1 },
    ];
  }
  function createTimeline(card) {
    const ink = card.ink.map(element => {
      const requested = Number(element.dataset.delay || 0);
      return { element, delay: Number.isFinite(requested) ? Math.max(0, Math.min(8000, requested)) : 0 };
    });
    // The final action at950ms needs its full500ms, hence1450ms in total.
    card.duration = Math.max(1450, ...ink.map(item => item.delay + 500));
    const position = 150; // Begin at the cover's first moving frame.
    const animate = (element, keyframes) => {
      const animation = element.animate(keyframes, {
        duration: card.duration, easing: 'linear', fill: 'both',
      });
      card.animations.push(animation);
      animation.finished.catch(() => {});
      animation.pause();
      animation.currentTime = position;
      return animation;
    };
    const right = card.element.dataset.fold === 'right';
    const angle = right ? 1 : -1;
    const origin = right ? '100% 50%' : '0% 50%';
    const coverPose = (degrees, opacity) => ({
      opacity, transform: `perspective(1200px) rotateY(${degrees * angle}deg)`, transformOrigin: origin,
    });
    animate(card.cover, [
      { ...coverPose(0, 1), offset: 0 },
      { ...coverPose(0, 1), offset: 150 / card.duration, easing: 'cubic-bezier(.4,0,.2,1)' },
      { ...coverPose(88, 1), offset: 950 / card.duration, easing: 'cubic-bezier(.16,1,.3,1)' },
      { ...coverPose(110, 0), offset: 1150 / card.duration },
      { ...coverPose(110, 0), offset: 1 },
    ]);
    for (const { element, delay } of ink) {
      const emblem = element.dataset.guestInk === 'emblem' || delay === 350;
      animate(element, phaseFrames(
        { opacity: 0, transform: emblem ? 'scale(.96)' : 'translateY(8px)' },
        { opacity: 1, transform: emblem ? 'scale(1)' : 'translateY(0px)' },
        delay, 500, card.duration,
      ));
    }
  }
  function actors(card) {
    const right = card.element.dataset.fold === 'right';
    const origin = right ? '100% 50%' : '0% 50%';
    return [{
      element: card.cover,
      closed: { opacity: '1', transform: 'perspective(1200px) rotateY(0deg)', transformOrigin: origin },
      open: { opacity: '0', transform: `perspective(1200px) rotateY(${right ? 110 : -110}deg)`, transformOrigin: origin },
    }, ...card.ink.map(element => {
      const emblem = element.dataset.guestInk === 'emblem' || Number(element.dataset.delay) === 350;
      return {
        element,
        closed: { opacity: '0', transform: emblem ? 'scale(.96)' : 'translateY(8px)' },
        open: { opacity: '1', transform: emblem ? 'scale(1)' : 'translateY(0px)' },
      };
    })];
  }
  function finishRun(card, next, run, opening) {
    Promise.all(card.animations.map(animation => animation.finished)).then(() => {
      if (!destroyed && card.generation === run && card.state === next) atRest(card, opening);
    }).catch(() => {});
  }
  function travel(card, opening) {
    const next = opening ? 'opening' : 'closing';
    if (card.state === next || opening && card.state === 'settled' || !opening && card.state === 'waiting') return;
    if (staticPresentation() || typeof card.cover.animate !== 'function'
        || card.ink.some(element => typeof element.animate !== 'function')) {
      settle(card);
      return;
    }
    try {
      const fresh = opening && card.state === 'waiting';
      // Capture every rendered property before cancelling its current owner.
      // A short return has no reversed entrance hold or delayed ink segment.
      const snapshot = fresh ? null : snapshotReveal(actors(card), opening);
      const run = ++card.generation;
      cancelTimeline(card);
      setState(card, next);
      if (fresh) createTimeline(card);
      else card.animations = animateRevealSnapshot(snapshot, { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' });
      syncTimeline(card);
      finishRun(card, next, run, opening);
    } catch { atRest(card, opening); }
  }

  function applyTone(tone, manual = false) {
    if (!Object.hasOwn(tones, tone)) return;
    section.dataset.guestTone = tone;
    toneButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.guestTone === tone)));
    swatches.forEach(element => {
      const item = tones[tone][Number(element.dataset.guestSwatch)];
      if (item) element.style.setProperty('--swatch-color', item[1]);
    });
    labels.forEach(element => {
      const item = tones[tone][Number(element.dataset.guestSwatchLabel)];
      if (item) element.textContent = item[0];
    });
    if (manual && paletteStatus) {
      paletteStatus.textContent = `${tone === 'day' ? 'Day' : 'Evening'} palette: ${tones[tone].map(item => item[0]).join(', ')}.`;
    }
    cards.forEach(syncTransitions);
  }
  function update() {
    frame = 0;
    if (destroyed) return;
    const isBlocked = blocked();
    const isStatic = staticPresentation();
    const geometry = cards.map(card => ({
      card,
      visibility: revealVisibility(card.element.getBoundingClientRect()),
    }));
    for (const { card, visibility } of geometry) {
      setInactive(card, isBlocked || visibility.outside);
      if (entryClosed()) reset(card);
      else if (!entryBlocked() && (isStatic || typeof card.cover.animate !== 'function')) settle(card);
      else if (visibility.outside) reset(card);
      else if (!entryBlocked() && keyboardFocused(card)) settle(card);
      else if (!isBlocked && visibility.leave) travel(card, false);
      else if (!isBlocked && visibility.enter) travel(card, true);
      syncTimeline(card);
    }
  }
  function schedule() {
    if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update);
  }
  function syncEnvironment() {
    if (destroyed) return;
    if (entryClosed()) {
      cards.forEach(reset);
    } else if (!entryBlocked() && staticPresentation()) cards.forEach(settle);
    if (blocked()) {
      cards.forEach(card => setInactive(card, true));
      cancelAnimationFrame(frame);
      frame = 0;
    }
    schedule();
  }
  function onFocus() {
    if (!entryBlocked()) schedule();
  }

  toneButtons.forEach(button => listen(button, 'click', () => applyTone(button.dataset.guestTone, true)));
  listen(section, 'focusin', onFocus);
  listen(section, 'focusout', schedule);
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', schedule, { passive: true });
  listen(window, 'hashchange', schedule);
  listen(document, 'visibilitychange', syncEnvironment);
  listen(reduced, 'change', syncEnvironment);
  const intersections = new IntersectionObserver(records => {
    for (const record of records) {
      const card = cards.find(item => item.element === record.target);
      if (card && revealVisibility(card.element.getBoundingClientRect()).outside) {
        setInactive(card, true);
        if (entryClosed() || !staticPresentation()) reset(card);
      }
    }
    schedule();
  }, { threshold: [0, .1, .3, .5, 1] });
  const resize = new ResizeObserver(schedule);
  for (const card of cards) {
    intersections.observe(card.element);
    resize.observe(card.element);
    card.element.classList.add('guest-enhanced', 'guest-inactive');
    setState(card, 'waiting');
  }
  const bodyObserver = new MutationObserver(syncEnvironment);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(syncEnvironment);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(frame);
    intersections.disconnect();
    resize.disconnect();
    bodyObserver.disconnect();
    entryObserver.disconnect();
    listeners.forEach(remove => remove());
    for (const card of cards) {
      card.generation++;
      card.animations.forEach(animation => animation.cancel());
      for (const animation of card.pausedTransitions) {
        if (animation.playState === 'paused') animation.play();
      }
      card.pausedTransitions.clear();
      OWN_CLASSES.forEach(name => card.element.classList.toggle(name, card.previousClasses.includes(name)));
      if (card.previousState === null) card.element.removeAttribute('data-guest-state');
      else card.element.setAttribute('data-guest-state', card.previousState);
    }
    previousButtons.forEach(([button, value]) => {
      if (value === null) button.removeAttribute('aria-pressed');
      else button.setAttribute('aria-pressed', value);
    });
    for (const { element, value, priority } of previousSwatches) {
      if (value) element.style.setProperty('--swatch-color', value, priority);
      else element.style.removeProperty('--swatch-color');
    }
    previousLabels.forEach(([element, text]) => { element.textContent = text; });
    if (paletteStatus) paletteStatus.textContent = previousStatus;
    if (previousTone === null) section.removeAttribute('data-guest-tone');
    else section.setAttribute('data-guest-tone', previousTone);
    instances.delete(section);
  }

  instances.set(section, destroy);
  applyTone(Object.hasOwn(tones, previousTone) ? previousTone : 'day');
  syncEnvironment();
  return destroy;
}
