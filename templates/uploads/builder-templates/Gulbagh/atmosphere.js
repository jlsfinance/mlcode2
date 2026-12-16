import { revealVisibility } from './reveal-visibility.js?v=1';

const instances = new WeakMap();

/** Garden light, lettering and paper swatches follow their real visible bounds. */
export function initGulbaghAtmosphere() {
  if (instances.has(document)) return instances.get(document);
  const root = document.documentElement, body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = [...document.querySelectorAll('.section,.farewell')]
    .map(element => ({ element, original: element.classList.contains('atmosphere-active') }));
  const headings = [...document.querySelectorAll('.section-heading')]
    .filter(element => !element.closest('[data-motion]'))
    .map(element => ({
      element, held: new Set(),
      enhanced: element.classList.contains('heading-enhanced'),
      visible: element.classList.contains('heading-visible'),
    }));
  const palettes = [...document.querySelectorAll('.palette')].map(element => ({
    element, changing: element.classList.contains('is-changing'), effects: [], held: new Set(), timer: 0, generation: 0,
  }));
  const listeners = [];
  let destroyed = false, frame = 0;
  const arrived = () => root.dataset.entry !== 'closed' && root.dataset.entry !== 'travelling';
  const staticPresentation = () => reduced.matches || body.classList.contains('gentle') || body.classList.contains('paused-by-user');
  const blocked = () => !arrived() || document.hidden || body.classList.contains('motion-paused')
    || Boolean(document.querySelector('#guide[open],#photo-dialog[open]'));
  const visible = element => Boolean(element && revealVisibility(element.getBoundingClientRect()).visible);

  function listen(element, type, handler, options) {
    if (!element) return;
    element.addEventListener(type, handler, options);
    listeners.push(() => element.removeEventListener(type, handler, options));
  }
  function transitions(element) {
    return typeof element.getAnimations === 'function' ? element.getAnimations({ subtree: true })
      .filter(effect => typeof effect.transitionProperty === 'string') : [];
  }
  function syncHeading(heading, geometry, isBlocked, isStatic) {
    const live = geometry.visible && arrived();
    if (!arrived() || !geometry.visible && !isStatic) heading.element.classList.remove('heading-visible');
    else if (isStatic || heading.element.contains(document.activeElement)) heading.element.classList.add('heading-visible');
    else if (!isBlocked) {
      if (geometry.enter) heading.element.classList.add('heading-visible');
      else if (geometry.leave) heading.element.classList.remove('heading-visible');
    }
    for (const effect of heading.held) {
      if (effect.playState === 'idle' || effect.playState === 'finished') heading.held.delete(effect);
    }
    for (const effect of transitions(heading.element)) {
      if (!live || isStatic) {
        effect.cancel(); heading.held.delete(effect);
      } else if (isBlocked && ['running', 'paused'].includes(effect.playState)) {
        effect.pause(); heading.held.add(effect);
      } else if (!isBlocked && heading.held.has(effect)) {
        heading.held.delete(effect);
        if (effect.playState === 'paused') effect.play();
      }
    }
  }
  function clearPalette(palette) {
    palette.generation++;
    clearTimeout(palette.timer); palette.timer = 0;
    palette.element.classList.remove('is-changing');
    palette.effects.forEach(effect => effect.cancel());
    palette.effects = [];
    palette.held.clear();
  }
  function paletteEffects(palette) {
    return typeof palette.element.getAnimations === 'function' ? palette.element.getAnimations({ subtree: true })
      .filter(effect => effect.animationName === 'swatch-fan' && effect.effect?.target?.matches?.('[data-swatch]')) : [];
  }
  function queuePalette(palette) {
    if (palette.timer) return;
    const remaining = palette.effects.map(effect => {
      const end = Number(effect.effect?.getComputedTiming?.().endTime);
      return Number.isFinite(end) ? Math.max(0, end - Number(effect.currentTime || 0)) : 0;
    });
    const duration = remaining.length ? Math.max(0, ...remaining) : 960;
    const run = palette.generation;
    palette.timer = setTimeout(() => {
      palette.timer = 0;
      if (destroyed || palette.generation !== run) return;
      if (blocked() || staticPresentation() || !visible(palette.element)) { reconcile(); return; }
      clearPalette(palette);
    }, duration + 30);
  }
  function startPalette(palette) {
    clearPalette(palette);
    if (blocked() || staticPresentation() || !visible(palette.element)) return;
    // The app updates the actual colours first. Only these small paper
    // swatches fold; the surrounding portrait and reading copy remain still.
    void palette.element.offsetWidth;
    palette.element.classList.add('is-changing');
    palette.effects = paletteEffects(palette);
    queuePalette(palette);
  }
  function syncPalette(palette, geometry, isBlocked, isStatic) {
    if (!palette.element.classList.contains('is-changing')) return;
    if (!arrived() || !geometry.visible || isStatic) { clearPalette(palette); return; }
    if (isBlocked) {
      clearTimeout(palette.timer); palette.timer = 0;
      for (const effect of palette.effects) {
        if (['running', 'paused'].includes(effect.playState)) { effect.pause(); palette.held.add(effect); }
      }
    } else {
      for (const effect of palette.held) if (effect.playState === 'paused') effect.play();
      palette.held.clear();
      queuePalette(palette);
    }
  }
  function reconcile() {
    if (destroyed) return;
    const isBlocked = blocked(), isStatic = staticPresentation();
    const sectionGeometry = sections.map(section => ({ section, geometry: revealVisibility(section.element.getBoundingClientRect()) }));
    const headingGeometry = headings.map(heading => ({ heading, geometry: revealVisibility(heading.element.getBoundingClientRect()) }));
    const paletteGeometry = palettes.map(palette => ({ palette, geometry: revealVisibility(palette.element.getBoundingClientRect()) }));
    sectionGeometry.forEach(({ section, geometry }) => section.element.classList.toggle('atmosphere-active', geometry.visible && !isBlocked && !isStatic));
    headingGeometry.forEach(({ heading, geometry }) => syncHeading(heading, geometry, isBlocked, isStatic));
    paletteGeometry.forEach(({ palette, geometry }) => syncPalette(palette, geometry, isBlocked, isStatic));
  }
  function update() { frame = 0; reconcile(); }
  function schedule() { if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update); }
  function environmentChanged() {
    reconcile();
    if (blocked()) { cancelAnimationFrame(frame); frame = 0; }
  }

  const intersection = new IntersectionObserver(environmentChanged, { threshold: [0, .1, .45, 1] });
  const resize = new ResizeObserver(schedule);
  for (const { element } of [...sections, ...headings, ...palettes]) { intersection.observe(element); resize.observe(element); }
  headings.forEach(heading => {
    heading.element.classList.add('heading-enhanced');
    listen(heading.element, 'focusin', environmentChanged);
  });
  document.querySelectorAll('[data-tone]').forEach(button => listen(button, 'click', () => {
    const scope = button.closest('.guest-constellation') || button.closest('section');
    const palette = palettes.find(item => scope?.contains(item.element));
    if (palette) startPalette(palette);
  }));
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', schedule, { passive: true });
  listen(window, 'hashchange', schedule);
  listen(document, 'visibilitychange', environmentChanged);
  listen(reduced, 'change', environmentChanged);
  const bodyObserver = new MutationObserver(environmentChanged);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(environmentChanged);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(frame);
    palettes.forEach(palette => { clearPalette(palette); palette.element.classList.toggle('is-changing', palette.changing); });
    headings.forEach(heading => {
      transitions(heading.element).forEach(effect => effect.cancel());
      heading.held.clear();
      heading.element.classList.toggle('heading-enhanced', heading.enhanced);
      heading.element.classList.toggle('heading-visible', heading.visible);
    });
    sections.forEach(section => section.element.classList.toggle('atmosphere-active', section.original));
    intersection.disconnect(); resize.disconnect(); bodyObserver.disconnect(); entryObserver.disconnect();
    listeners.forEach(remove => remove());
    instances.delete(document);
  }
  instances.set(document, destroy);
  reconcile();
  return destroy;
}
