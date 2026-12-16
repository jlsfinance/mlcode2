import { revealVisibility } from './reveal-visibility.js?v=1';

const instances = new WeakMap();
const CLASSES = ['event-scroll-enhanced', 'event-scroll-settled', 'event-scroll-active'];
const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => value * value * (3 - 2 * value);

function remember(element, properties) {
  return element ? { element, values: properties.map(property => [property, element.style.getPropertyValue(property), element.style.getPropertyPriority(property)]) } : null;
}

/** A real-height paper unrolls beneath its cylinder; live ink follows the exposed bands. */
export function initEventScrolls() {
  if (instances.has(document)) return instances.get(document);
  const cards = [...document.querySelectorAll('[data-event-scroll]')].map(element => {
    const viewport = element.querySelector('[data-event-viewport]');
    const paper = element.querySelector('[data-event-paper]');
    const bottom = element.querySelector('[data-event-roll="bottom"]');
    const cover = element.querySelector('[data-event-cover]');
    const ink = paper ? [...paper.querySelectorAll('[data-event-ink]')].map(node => ({ node, top: 0, height: 0, lastY: 0 })) : [];
    return {
      element, viewport, paper, bottom, cover, ink,
      originals: [remember(viewport, ['--event-height', '--event-travel']), remember(paper, ['clip-path']),
        remember(bottom, ['transform']), remember(cover, ['opacity', 'transform']),
        ...ink.map(({ node }) => remember(node, ['opacity', 'transform', 'filter']))].filter(Boolean),
      originalClasses: CLASSES.filter(name => element.classList.contains(name)),
      originalState: element.getAttribute('data-event-state'),
      originalProgress: element.getAttribute('data-event-progress'),
      state: 'waiting', progress: 0, motion: null, dirty: true, height: 0, travel: 0,
      visible: false, inactive: true,
    };
  }).filter(card => card.viewport && card.paper && card.bottom);
  if (!cards.length) return () => {};

  const root = document.documentElement, body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const supported = !globalThis.CSS?.supports || CSS.supports('clip-path', 'inset(0)');
  const listeners = [];
  let frame = 0, destroyed = false;
  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const staticPresentation = () => reduced.matches || body.classList.contains('gentle') || body.classList.contains('paused-by-user');
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');

  function listen(target, event, callback, options) {
    if (!target?.addEventListener) return;
    target.addEventListener(event, callback, options);
    listeners.push(() => target.removeEventListener(event, callback, options));
  }
  function write(element, property, value) {
    if (element && element.style.getPropertyValue(property) !== value) element.style.setProperty(property, value);
  }
  function setState(card, next) {
    if (card.state !== next || card.element.dataset.eventState !== next) {
      card.state = next;
      card.element.dataset.eventState = next;
    }
    card.element.classList.toggle('event-scroll-settled', next === 'settled');
  }
  function measure(card) {
    if (!card.dirty) return;
    card.dirty = false;
    const height = Math.max(0, card.paper.clientHeight);
    const paperBounds = card.paper.getBoundingClientRect();
    card.height = height;
    card.travel = Math.max(0, height - (card.bottom.offsetHeight || card.bottom.clientHeight || 18));
    for (const ink of card.ink) {
      const bounds = ink.node.getBoundingClientRect();
      let naturalTop = 0, parent = ink.node;
      while (parent && parent !== card.paper && Number.isFinite(parent.offsetTop)) {
        naturalTop += parent.offsetTop;
        parent = parent.offsetParent;
      }
      // Offset coordinates ignore our ink translation. SVG/non-offset nodes
      // fall back to their visible bounds with the previous translation removed.
      if (parent !== card.paper) naturalTop = bounds.top - paperBounds.top - ink.lastY;
      ink.top = Math.max(0, Math.min(height, naturalTop));
      ink.height = Math.max(1, bounds.height);
    }
  }
  function paint(card) {
    const progress = card.progress;
    const material = clamp(progress / .82);
    const edge = material * card.height;
    write(card.viewport, '--event-height', `${card.height.toFixed(2)}px`);
    write(card.viewport, '--event-travel', `${card.travel.toFixed(2)}px`);
    write(card.paper, 'clip-path', `inset(0px 0px ${((1 - material) * 100).toFixed(4)}% 0px)`);
    write(card.bottom, 'transform', `translateY(${(card.travel * material).toFixed(3)}px) rotateX(${(-9 * (1 - material)).toFixed(3)}deg)`);
    if (card.cover) {
      const release = ease(clamp(progress / .22));
      write(card.cover, 'opacity', (1 - release).toFixed(4));
      write(card.cover, 'transform', `scaleY(${(1 - .88 * release).toFixed(4)})`);
    }
    for (let index = 0; index < card.ink.length; index++) {
      const ink = card.ink[index];
      const fraction = card.height ? ink.top / card.height : 0;
      const start = Math.min(.62, .18 + fraction * .36 + Math.min(index, 8) * .008);
      const dissolve = ease(clamp((progress - start) / .36));
      const uncovered = ease(clamp((edge - ink.top) / Math.max(36, ink.height)));
      const amount = progress >= 1 ? 1 : Math.min(dissolve, uncovered);
      ink.lastY = 12 * (1 - amount);
      write(ink.node, 'opacity', amount.toFixed(4));
      write(ink.node, 'transform', `translateY(${ink.lastY.toFixed(3)}px)`);
      write(ink.node, 'filter', `blur(${(3 * (1 - amount)).toFixed(3)}px)`);
    }
    const value = progress.toFixed(5);
    if (card.element.dataset.eventProgress !== value) card.element.dataset.eventProgress = value;
  }
  function endpoint(card, opening) {
    card.motion = null;
    card.progress = opening ? 1 : 0;
    setState(card, opening ? 'settled' : 'waiting');
  }
  function travel(card, opening, time) {
    const next = opening ? 'opening' : 'closing';
    if (card.state === next || opening && card.state === 'settled' || !opening && card.state === 'waiting') return;
    const fresh = opening && card.state === 'waiting' && card.progress === 0;
    card.motion = { from: card.progress, to: opening ? 1 : 0, duration: fresh ? 3000 : 480, elapsed: 0, previous: time };
    setState(card, next);
  }
  function reconcile(time, advance) {
    if (destroyed) return;
    const isBlocked = blocked(), isStatic = staticPresentation();
    const geometry = cards.map(card => ({ card, visibility: revealVisibility(card.viewport.getBoundingClientRect()) }));
    // Read every natural height and ink band before writing any visual pose.
    cards.forEach(measure);
    let moving = false;
    for (const { card, visibility } of geometry) {
      card.visible = visibility.visible;
      card.inactive = isBlocked || visibility.outside;
      card.element.classList.toggle('event-scroll-active', visibility.visible && !isBlocked && !isStatic);
      if (entryClosed()) endpoint(card, false);
      else if (!entryBlocked() && (isStatic || !supported)) endpoint(card, true);
      else if (!entryBlocked() && visibility.outside) endpoint(card, false);
      else if (!entryBlocked() && !document.hidden && visibility.visible && card.viewport.contains(document.activeElement)) endpoint(card, true);
      else if (!isBlocked) {
        if (visibility.enter && (card.state === 'waiting' || card.state === 'closing')) travel(card, true, time);
        else if (visibility.leave && (card.state === 'opening' || card.state === 'settled')) travel(card, false, time);
      }
      if (card.motion) {
        if (card.inactive) card.motion.previous = null;
        else if (advance) {
          const motion = card.motion;
          if (motion.previous !== null) motion.elapsed += Math.max(0, time - motion.previous);
          motion.previous = time;
          const amount = clamp(motion.elapsed / motion.duration);
          card.progress = motion.from + (motion.to - motion.from) * ease(amount);
          if (amount >= 1) endpoint(card, motion.to === 1);
          else moving = true;
        }
      }
      paint(card);
    }
    if (advance && moving && !isBlocked) frame = requestAnimationFrame(update);
  }
  function update(time) { frame = 0; reconcile(time, true); }
  function schedule() { if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update); }
  function environmentChanged() {
    reconcile(performance.now(), false);
    if (blocked()) { cancelAnimationFrame(frame); frame = 0; }
    else schedule();
  }
  function invalidate() { cards.forEach(card => { card.dirty = true; }); schedule(); }
  function onFocus(event) {
    if (entryBlocked() || document.hidden) return;
    const card = cards.find(item => item.viewport.contains(event.target));
    if (card && revealVisibility(card.viewport.getBoundingClientRect()).visible) {
      endpoint(card, true); paint(card);
    }
    schedule();
  }
  const intersection = new IntersectionObserver(schedule, { threshold: [0, .1, .28, .5, 1] });
  const resize = new ResizeObserver(entries => {
    for (const entry of entries) {
      const card = cards.find(item => item.viewport === entry.target || item.paper === entry.target || item.ink.some(ink => ink.node === entry.target));
      if (card) card.dirty = true;
    }
    schedule();
  });
  const bodyObserver = new MutationObserver(environmentChanged);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(environmentChanged);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });
  for (const card of cards) {
    card.element.classList.add('event-scroll-enhanced');
    intersection.observe(card.viewport);
    for (const element of [card.viewport, card.paper, ...card.ink.map(ink => ink.node)]) resize.observe(element);
    listen(card.viewport, 'focusin', onFocus);
    listen(card.viewport, 'focusout', schedule);
  }
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', invalidate, { passive: true });
  listen(window, 'hashchange', schedule);
  listen(document, 'visibilitychange', environmentChanged);
  listen(reduced, 'change', environmentChanged);
  listen(document.fonts, 'loadingdone', invalidate);
  document.fonts?.ready?.then(() => { if (!destroyed) invalidate(); });
  function restoreAttribute(element, name, value) {
    if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
  }
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(frame);
    intersection.disconnect(); resize.disconnect(); bodyObserver.disconnect(); entryObserver.disconnect();
    listeners.forEach(remove => remove());
    for (const card of cards) {
      card.motion = null;
      for (const { element, values } of card.originals) for (const [property, value, priority] of values) {
        if (value) element.style.setProperty(property, value, priority);
        else element.style.removeProperty(property);
      }
      CLASSES.forEach(name => card.element.classList.toggle(name, card.originalClasses.includes(name)));
      restoreAttribute(card.element, 'data-event-state', card.originalState);
      restoreAttribute(card.element, 'data-event-progress', card.originalProgress);
    }
    instances.delete(document);
  }
  instances.set(document, destroy);
  environmentChanged();
  return destroy;
}
