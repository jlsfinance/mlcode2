import { revealVisibility } from './reveal-visibility.js?v=1';

const instances = new WeakMap();
const FRAME = 480, COLUMNS = 8, FRAMES = 64;
const ATLAS_URL = new URL('./assets/occasion-fan.webp', import.meta.url).href;
let atlasPromise;

/** A single decoded transparent atlas is shared by every occasion canvas. */
function loadAtlas() {
  if (atlasPromise) return atlasPromise;
  // Decode away from the main thread when ImageBitmap is available. The
  // native image path also covers browsers without bitmap support.
  atlasPromise = decodeBitmap().catch(() => decodeImage());
  return atlasPromise;
}
async function decodeBitmap() {
  if (!window.createImageBitmap) return decodeImage();
  const pending = new AbortController();
  const timer = setTimeout(() => pending.abort(), 10000);
  try {
    const response = await fetch(ATLAS_URL, { signal: pending.signal });
    if (!response.ok) throw new Error('Fan artwork unavailable');
    const bitmap = await createImageBitmap(await response.blob());
    if (bitmap.width === FRAME * COLUMNS && bitmap.height === FRAME * COLUMNS) return bitmap;
    bitmap.close();
    return null;
  } finally {
    clearTimeout(timer);
  }
}
function decodeImage() {
  return new Promise(resolve => {
    const image = new Image();
    image.decoding = 'async';
    let complete = false;
    const finish = value => {
      if (complete) return;
      complete = true;
      clearTimeout(timeout);
      image.removeEventListener('error', fail);
      image.removeEventListener('load', loaded);
      resolve(value && image.naturalWidth === FRAME * COLUMNS && image.naturalHeight === FRAME * COLUMNS ? image : null);
    };
    const fail = () => finish(null);
    const loaded = () => finish(image);
    const timeout = setTimeout(fail, 10000);
    image.addEventListener('error', fail, { once: true });
    if (typeof image.decode !== 'function') image.addEventListener('load', loaded, { once: true });
    image.src = ATLAS_URL;
    if (typeof image.decode === 'function') {
      try { Promise.resolve(image.decode()).then(() => finish(image)).catch(fail); }
      catch { fail(); }
    } else if (image.complete) loaded();
  });
}

/** Real 3D silk blades open over each photograph; writing may have its own actor. */
export function initOccasionBloom() {
  const section = document.getElementById('celebrations');
  if (!section) return () => {};
  if (instances.has(section)) return instances.get(section);
  const classes = ['occasion-enhanced', 'occasion-settled', 'occasion-active', 'occasion-fallback'];
  const cards = [...section.querySelectorAll('[data-occasion-scene]')].map(element => {
    const canvas = element.querySelector('[data-occasion-fan]');
    return {
      element,
      window: element.querySelector('[data-occasion-window]'),
      canvas,
      context: canvas?.getContext('2d', { alpha: true }),
      ink: [...element.querySelectorAll('[data-occasion-ink]')].map(node => ({
        node, original: ['opacity', 'transform', 'filter'].map(property => [property, node.style.getPropertyValue(property), node.style.getPropertyPriority(property)]),
      })),
      originalClasses: classes.filter(value => element.classList.contains(value)),
      originalState: element.getAttribute('data-occasion-state'),
      originalProgress: element.getAttribute('data-progress'),
      originalAsset: element.getAttribute('data-occasion-asset'),
      originalFrame: canvas?.getAttribute('data-frame'),
      originalHidden: canvas?.hidden,
      originalWidth: canvas?.width,
      originalHeight: canvas?.height,
      originalOpacity: canvas?.style.getPropertyValue('opacity'),
      originalOpacityPriority: canvas?.style.getPropertyPriority('opacity'),
      state: 'waiting', progress: 0, motion: null, visible: false, inactive: true, drawnFrame: -1,
    };
  }).filter(card => card.window && card.canvas);
  if (!cards.length) return () => {};
  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = [];
  let frame = 0, destroyed = false, image = null, ready = false, failed = false;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const staticPresentation = () => reduced.matches || body.classList.contains('gentle') || body.classList.contains('paused-by-user');
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');
  const focused = card => card.window.contains(document.activeElement);
  function listen(target, event, callback, options) {
    target.addEventListener(event, callback, options);
    listeners.push(() => target.removeEventListener(event, callback, options));
  }
  function setState(card, next) {
    card.state = next;
    card.element.dataset.occasionState = next;
    card.element.classList.toggle('occasion-settled', next === 'settled');
  }
  function clearCanvas(card) {
    if (card.drawnFrame !== -1) card.context?.clearRect(0, 0, card.canvas.width, card.canvas.height);
    card.drawnFrame = -1;
    card.canvas.hidden = true;
  }
  function paint(card) {
    const progress = card.progress;
    const at = Math.max(0, Math.min(FRAMES - 1, Math.round(progress * (FRAMES - 1))));
    card.element.dataset.progress = progress.toFixed(4);
    card.canvas.dataset.frame = String(at);
    card.canvas.style.opacity = (1 - .38 * ease(clamp((progress - .78) / .22))).toFixed(4);
    for (let index = 0; index < card.ink.length; index++) {
      const start = .30 + .45 * index / Math.max(1, card.ink.length - 1);
      const amount = ease(clamp((progress - start) / .25));
      const style = card.ink[index].node.style;
      style.opacity = amount.toFixed(3);
      style.transform = `translateY(${(12 * (1 - amount)).toFixed(2)}px)`;
      style.filter = `blur(${(3 * (1 - amount)).toFixed(2)}px)`;
    }
    if (!card.visible || !ready || failed || !card.context || staticPresentation()) { clearCanvas(card); return; }
    card.canvas.hidden = false;
    if (card.drawnFrame === at) return;
    card.context.clearRect(0, 0, FRAME, FRAME);
    card.context.drawImage(image, at % COLUMNS * FRAME, Math.floor(at / COLUMNS) * FRAME, FRAME, FRAME, 0, 0, FRAME, FRAME);
    card.drawnFrame = at;
  }
  function endpoint(card, opening) {
    card.motion = null;
    card.progress = opening ? 1 : 0;
    setState(card, opening ? 'settled' : 'waiting');
    paint(card);
  }
  function travel(card, opening, time) {
    const next = opening ? 'opening' : 'closing';
    if (card.state === next || opening && card.state === 'settled' || !opening && card.state === 'waiting') return;
    const fresh = opening && card.state === 'waiting' && card.progress === 0;
    card.motion = { from: card.progress, to: opening ? 1 : 0, duration: fresh ? 3000 : 480, elapsed: 0, previous: time };
    setState(card, next);
  }
  function availability(card, visibility) {
    card.visible = visibility.visible;
    card.inactive = !card.visible || blocked();
    card.element.classList.toggle('occasion-active', !card.inactive && !staticPresentation());
    const fallback = failed || !card.context;
    card.element.classList.toggle('occasion-fallback', fallback);
    card.element.dataset.occasionAsset = fallback ? 'failed' : ready ? 'ready' : 'loading';
    if (card.inactive && card.motion) card.motion.previous = null;
  }
  function update(time) {
    frame = 0;
    if (destroyed) return;
    warmAtlas();
    let moving = false;
    const geometry = cards.map(card => ({ card, visibility: revealVisibility(card.window.getBoundingClientRect()) }));
    for (const { card, visibility } of geometry) {
      availability(card, visibility);
      if (entryClosed()) endpoint(card, false);
      else if (!entryBlocked() && staticPresentation()) endpoint(card, true);
      else if (!entryBlocked() && visibility.outside) endpoint(card, false);
      else if (!entryBlocked() && visibility.visible && (focused(card) || failed || !card.context)) endpoint(card, true);
      else if (!blocked() && ready) {
        if (visibility.enter && (card.state === 'waiting' || card.state === 'closing')) travel(card, true, time);
        else if (visibility.leave && (card.state === 'opening' || card.state === 'settled')) travel(card, false, time);
      }
      if (card.motion && !card.inactive) {
        const motion = card.motion;
        if (motion.previous !== null) motion.elapsed += Math.max(0, time - motion.previous);
        motion.previous = time;
        const amount = clamp(motion.elapsed / motion.duration);
        card.progress = motion.from + (motion.to - motion.from) * ease(amount);
        if (amount >= 1) endpoint(card, motion.to === 1);
        else { paint(card); moving = true; }
      } else paint(card);
    }
    if (moving && !document.hidden) frame = requestAnimationFrame(update);
  }
  function schedule() { if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update); }
  function syncEnvironment() {
    if (destroyed) return;
    for (const card of cards) {
      const visibility = revealVisibility(card.window.getBoundingClientRect());
      availability(card, visibility);
      if (entryClosed()) endpoint(card, false);
      else if (!entryBlocked() && staticPresentation()) endpoint(card, true);
      else if (!entryBlocked() && visibility.outside) endpoint(card, false);
      if (blocked() && card.motion) card.motion.previous = null;
    }
    if (blocked()) { cancelAnimationFrame(frame); frame = 0; }
    schedule();
  }
  function onFocus(event) {
    if (entryBlocked() || document.hidden) return;
    const card = cards.find(item => item.window.contains(event.target));
    if (card && revealVisibility(card.window.getBoundingClientRect()).visible) endpoint(card, true);
    schedule();
  }
  const intersection = new IntersectionObserver(schedule, { threshold: [0, .1, .28, .5, 1] });
  const resize = new ResizeObserver(schedule);
  const bodyObserver = new MutationObserver(syncEnvironment);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(syncEnvironment);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', schedule, { passive: true });
  listen(window, 'hashchange', schedule);
  listen(document, 'visibilitychange', syncEnvironment);
  listen(reduced, 'change', syncEnvironment);
  listen(section, 'focusin', onFocus);
  listen(section, 'focusout', schedule);
  for (const card of cards) {
    card.canvas.width = card.canvas.height = FRAME;
    card.element.classList.add('occasion-enhanced');
    intersection.observe(card.window); resize.observe(card.window);
    setState(card, 'waiting'); paint(card);
  }
  // A 3840 × 3840 transparent atlas needs 56.25 MiB decoded. Keep it
  // out of the opening and warm it ahead of the first visible celebration.
  let requested = false, warmFrame = 0;
  const guideButton = document.getElementById('guide-open');
  if (guideButton) listen(guideButton, 'click', () => warmAtlas(true));
  function warmAtlas(directJump = false) {
    if (requested || destroyed || entryBlocked() || staticPresentation() || document.hidden || section.hidden) return;
    const rect = section.getBoundingClientRect();
    if (!directJump && (rect.top > innerHeight * 3 || rect.bottom < -innerHeight * 2)) return;
    requested = true;
    void loadAtlas().then(value => {
      if (destroyed) return;
      if (!value) {
        failed = true;
        schedule();
        return;
      }
      // Upload the atlas before starting the reveal clock. On a direct chapter
      // jump the first draw can take much longer than one frame on a phone.
      const first = cards.find(card => card.visible && card.context) || cards[0];
      first.context?.drawImage(value, 0, 0, FRAME, FRAME, 0, 0, FRAME, FRAME);
      warmFrame = requestAnimationFrame(() => {
        warmFrame = 0;
        if (destroyed) return;
        image = value;
        ready = true;
        schedule();
      });
    });
  }
  function restoreAttribute(element, name, value) {
    if (value === null || value === undefined) element.removeAttribute(name);
    else element.setAttribute(name, value);
  }
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(warmFrame);
    cancelAnimationFrame(frame);
    intersection.disconnect(); resize.disconnect(); bodyObserver.disconnect(); entryObserver.disconnect();
    listeners.forEach(remove => remove());
    for (const card of cards) {
      card.motion = null;
      clearCanvas(card);
      card.canvas.width = card.originalWidth; card.canvas.height = card.originalHeight;
      card.canvas.hidden = card.originalHidden;
      if (card.originalOpacity) card.canvas.style.setProperty('opacity', card.originalOpacity, card.originalOpacityPriority);
      else card.canvas.style.removeProperty('opacity');
      restoreAttribute(card.canvas, 'data-frame', card.originalFrame);
      restoreAttribute(card.element, 'data-occasion-state', card.originalState);
      restoreAttribute(card.element, 'data-progress', card.originalProgress);
      restoreAttribute(card.element, 'data-occasion-asset', card.originalAsset);
      classes.forEach(value => card.element.classList.toggle(value, card.originalClasses.includes(value)));
      for (const { node, original } of card.ink) for (const [property, value, priority] of original) {
        if (value) node.style.setProperty(property, value, priority);
        else node.style.removeProperty(property);
      }
    }
    instances.delete(section);
  }
  instances.set(section, destroy);
  syncEnvironment();
  return destroy;
}
