import { revealVisibility, snapshotReveal, animateRevealSnapshot } from './reveal-visibility.js?v=1';

const instances = new WeakMap();
const DURATION = 1400;
const CYCLE = 7000;

/** A reversible photographic entrance and an accessible, independent slideshow. */
export function initMemoryGallery({ onDialogChange = () => {} } = {}) {
  const section = document.querySelector('#memories.memory-gallery');
  if (!section || section.hidden) return () => {};
  if (instances.has(section)) return instances.get(section);
  const stage = section.querySelector('[data-memory-stage]');
  const viewport = section.querySelector('[data-memory-viewport]') || stage?.parentElement || stage;
  const slides = [...section.querySelectorAll('[data-memory-slide]')];
  if (!stage || !slides.length) return () => {};

  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const previous = section.querySelector('[data-memory-prev]');
  const next = section.querySelector('[data-memory-next]');
  const thumbnails = [...section.querySelectorAll('[data-memory-select]')];
  const status = section.querySelector('[data-memory-status]');
  const position = section.querySelector('[data-memory-position]');
  const dialog = document.getElementById('photo-dialog');
  const large = dialog?.querySelector('#large-photo');
  const largeCaption = dialog?.querySelector('#photo-caption');
  const largePrevious = dialog?.querySelector('[data-memory-lightbox-prev]');
  const largeNext = dialog?.querySelector('[data-memory-lightbox-next]');
  const largePosition = dialog?.querySelector('[data-memory-lightbox-position]');
  const listeners = [];
  const pausedTransitions = new Set();
  const original = new Map();
  const initialText = new Map();
  const imageCache = new Map();
  const imageWaits = new Set();
  const ownClasses = ['gallery-enhanced', 'gallery-inactive', 'gallery-open'];
  const initialClasses = ownClasses.filter(name => section.classList.contains(name));
  const initialIndex = section.getAttribute('data-memory-index');
  const initialState = section.getAttribute('data-memory-state');
  const hadDialogClass = dialog?.classList.contains('memory-lightbox');
  let index = 0;
  let state = 'waiting';
  let destroyed = false;
  let inactive = true;
  let visible = false;
  let frame = 0;
  let animations = [];
  let autoTimer = 0;
  let autoPaused = false;
  let readiness = 0;
  let pendingImage = false;
  let pendingAt = -1;
  let pointer = null;
  let suppressClickUntil = 0;
  let ownsDialog = false;
  let returnFocus = null;
  let lightboxIndex = 0;
  let dialogGeneration = 0;

  function remember(element, attributes) {
    if (!element) return;
    original.set(element, Object.fromEntries(attributes.map(name => [name, element.getAttribute(name)])));
  }
  function rememberText(element) {
    if (element) initialText.set(element, element.textContent);
  }
  function listen(element, type, handler, options) {
    if (!element) return;
    element.addEventListener(type, handler, options);
    listeners.push(() => element.removeEventListener(type, handler, options));
  }
  function caption(at) {
    return slides[at].querySelector('figcaption span')?.textContent.trim()
      || slides[at].querySelector('figcaption')?.textContent.trim()
      || slides[at].querySelector('img')?.alt || `Photo ${at + 1}`;
  }
  const wrap = value => (value % slides.length + slides.length) % slides.length;
  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const staticPresentation = () => reduced.matches || body.classList.contains('gentle')
    || body.classList.contains('paused-by-user');
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');
  // Controls remain outside the folding stage. Only a visible keyboard focus
  // inside the stage must keep that physical object open while scrolling.
  const focused = () => stage.contains(document.activeElement)
    && Boolean(document.activeElement?.matches?.(':focus-visible'));
  const photoFocused = () => slides.some(slide => slide.contains(document.activeElement));
  const supportsMotion = () => typeof stage.animate === 'function';

  slides.forEach(slide => {
    remember(slide, ['aria-hidden', 'tabindex', 'class']);
    const image = slide.querySelector('img');
    if (image) remember(image, ['loading']);
  });
  thumbnails.forEach(button => remember(button, ['aria-pressed']));
  [position, status, largePosition].forEach(rememberText);

  function setState(value) {
    state = value;
    section.dataset.memoryState = value;
    section.classList.toggle('gallery-open', value === 'open');
  }
  function clearAuto() {
    clearTimeout(autoTimer);
    autoTimer = 0;
  }
  function syncSlideTransitions() {
    const mustPause = inactive || !visible || blocked();
    const transitions = new Set(slides.flatMap(slide => typeof slide.getAnimations === 'function'
      ? slide.getAnimations({ subtree: true }).filter(animation => typeof animation.transitionProperty === 'string') : []));
    for (const animation of pausedTransitions) {
      if (animation.playState === 'idle' || animation.playState === 'finished') pausedTransitions.delete(animation);
    }
    for (const animation of transitions) {
      if (mustPause && animation.playState === 'running') {
        animation.pause();
        pausedTransitions.add(animation);
      } else if (!mustPause && pausedTransitions.has(animation)) {
        pausedTransitions.delete(animation);
        if (animation.playState === 'paused') animation.play();
      }
    }
  }
  function syncAuto() {
    const eligible = !destroyed && !autoPaused && slides.length > 1 && state === 'open'
      && visible && revealVisibility(viewport.getBoundingClientRect()).visible
      && !blocked() && !staticPresentation() && !photoFocused();
    if (!eligible) {
      clearAuto();
      return;
    }
    if (!autoTimer) autoTimer = setTimeout(() => {
      autoTimer = 0;
      // A scroll can leave the object between its last RAF and this timeout.
      if (destroyed || state !== 'open' || blocked() || staticPresentation()
          || photoFocused() || autoPaused || !revealVisibility(viewport.getBoundingClientRect()).visible) return;
      select(index + 1, false);
    }, CYCLE);
  }
  function pauseAuto() {
    autoPaused = true;
    clearAuto();
  }
  function paintSelection() {
    slides.forEach((slide, at) => {
      const active = at === index;
      slide.classList.toggle('is-active', active);
      slide.classList.toggle('is-before', slides.length > 2 && at === wrap(index - 1));
      slide.classList.toggle('is-after', !active && at === wrap(index + 1));
      slide.setAttribute('aria-hidden', String(!active));
      slide.tabIndex = active ? 0 : -1;
    });
    thumbnails.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.memorySelect) === index)));
    const thumb = thumbnails[index];
    const strip = thumb?.parentElement;
    if (thumbnails.length > 3 && strip && strip.scrollWidth > strip.clientWidth) {
      strip.scrollLeft = thumb.offsetLeft + (thumb.offsetWidth - strip.clientWidth) / 2;
    }
    section.dataset.memoryIndex = String(index);
    if (position) position.textContent = `${index + 1} / ${slides.length}`;
  }
  function select(value, manual = true) {
    if (destroyed) return;
    if (!ownsDialog) dialogGeneration++;
    const oldSlideFocused = document.activeElement === slides[index];
    if (manual) pauseAuto();
    index = wrap(value);
    paintSelection();
    syncSlideTransitions();
    clearAuto();
    if (manual && status) status.textContent = `Photo ${index + 1} of ${slides.length}. ${caption(index)}`;
    if (oldSlideFocused) slides[index].focus({ preventScroll: true });
    syncAuto();
    schedule();
  }

  function readyImage(at) {
    const image = slides[at].querySelector('img');
    if (!image) return Promise.resolve();
    if (imageCache.has(image)) return imageCache.get(image).promise;
    image.loading = 'eager';
    const record = { ready: false, promise: null };
    record.promise = Promise.resolve().then(() => {
      if (destroyed) return;
      if (typeof image.decode === 'function') return image.decode();
      if (image.complete) return;
      return new Promise(resolve => {
        const done = () => {
          image.removeEventListener('load', done);
          image.removeEventListener('error', done);
          imageWaits.delete(done);
          resolve();
        };
        imageWaits.add(done);
        image.addEventListener('load', done, { once: true });
        image.addEventListener('error', done, { once: true });
      });
    }).catch(() => {
      // Accessible alternatives and captions remain available on image error.
    }).then(() => { record.ready = true; });
    imageCache.set(image, record);
    return record.promise;
  }

  function cancelMotion() {
    animations.forEach(animation => animation.cancel());
    animations = [];
  }
  function settleOpen() {
    readiness++;
    pendingImage = false;
    setState('open');
    cancelMotion();
    syncAuto();
  }
  function reset(replay = false) {
    readiness++;
    if (!ownsDialog) dialogGeneration++;
    pendingImage = false;
    if (replay || !(section.contains(document.activeElement)
        && document.activeElement?.matches?.(':focus-visible'))) autoPaused = false;
    clearAuto();
    setState('waiting');
    cancelMotion();
  }
  function syncClock() {
    for (const animation of animations) {
      if (inactive || pendingImage || !['opening', 'closing'].includes(state)) animation.pause();
      else if (animation.playState === 'paused') {
        animation.play();
        animation.finished.catch(() => {});
      }
    }
  }
  const stageActor = [{
    element: stage,
    closed: { opacity: '0', transform: 'translateY(36px) scale(.95) rotateX(8deg)', clipPath: 'inset(10% 0 75% 0)' },
    open: { opacity: '1', transform: 'translateY(0px) scale(1) rotateX(0deg)', clipPath: 'inset(0)' },
  }];
  function startMotion(opening, fresh = false) {
    try {
      const snapshot = fresh ? null : snapshotReveal(stageActor, opening);
      const run = ++readiness;
      pendingImage = false;
      cancelMotion();
      const nextState = opening ? 'opening' : 'closing';
      setState(nextState);
      if (fresh) {
        const animation = stage.animate([stageActor[0].closed, stageActor[0].open], {
          duration: DURATION, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both', delay: 0,
        });
        animations = [animation];
        animation.finished.catch(() => {});
      } else animations = animateRevealSnapshot(snapshot, { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' });
      syncClock();
      Promise.all(animations.map(animation => animation.finished)).then(() => {
        if (destroyed || readiness !== run || state !== nextState) return;
        if (opening) settleOpen();
        else reset();
      }).catch(() => {});
    } catch {
      if (opening) settleOpen();
      else reset();
    }
  }
  function open() {
    if (destroyed || entryBlocked()) return;
    if (staticPresentation() || focused() || !supportsMotion()) {
      settleOpen();
      return;
    }
    if (state === 'open' || state === 'opening') return;
    if (state === 'closing') { startMotion(true); return; }
    const image = slides[index].querySelector('img');
    if (!image || imageCache.get(image)?.ready) { startMotion(true, true); return; }
    if (pendingImage && pendingAt === index) return;
    const run = ++readiness;
    pendingImage = true;
    pendingAt = index;
    void readyImage(index).then(() => {
      if (destroyed || readiness !== run) return;
      pendingImage = false;
      // Re-check the stable wrapper after decode; never unveil from a cached
      // visibility value after a fast scroll or a Guide jump.
      schedule();
    });
  }
  function close() {
    if (focused() || staticPresentation() || state === 'closing') return;
    if (state === 'waiting' || !supportsMotion()) { if (pendingImage) reset(); return; }
    clearAuto();
    startMotion(false);
  }

  function update() {
    frame = 0;
    if (destroyed) return;
    const visibility = revealVisibility(viewport.getBoundingClientRect());
    visible = visibility.visible;
    // Manual browsing stays still until the visitor leaves this chapter. A new
    // visit resumes the automatic sequence without an extra slideshow button.
    if (!visible && !(section.contains(document.activeElement)
        && document.activeElement?.matches?.(':focus-visible'))) autoPaused = false;
    inactive = blocked() || !visible;
    section.classList.toggle('gallery-inactive', inactive);
    if (entryClosed()) reset(true);
    else if (!entryBlocked() && (staticPresentation() || !supportsMotion())) settleOpen();
    else if (visibility.outside) reset();
    else if (!entryBlocked() && focused()) settleOpen();
    else if (!inactive && visibility.leave) close();
    else if (!inactive && visibility.enter) open();
    syncClock();
    syncSlideTransitions();
    syncAuto();
  }
  function schedule() {
    if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update);
  }
  function syncEnvironment() {
    if (destroyed) return;
    if (blocked()) {
      // A Guide, replay or visibility change also invalidates a photo that was
      // still decoding when the visitor left this interaction.
      dialogGeneration++;
      inactive = true;
      section.classList.add('gallery-inactive');
      syncClock();
      clearAuto();
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (entryClosed()) reset(true);
    else if (!entryBlocked() && staticPresentation()) settleOpen();
    syncSlideTransitions();
    schedule();
  }

  function paintLightbox(at) {
    lightboxIndex = wrap(at);
    const image = slides[lightboxIndex].querySelector('img');
    if (image && large) {
      large.src = image.currentSrc || image.src;
      large.alt = image.alt || caption(lightboxIndex);
    }
    if (largeCaption) largeCaption.textContent = caption(lightboxIndex);
    if (largePosition) largePosition.textContent = `${lightboxIndex + 1} / ${slides.length}`;
  }
  async function openLightbox(at, trigger) {
    if (!dialog || !large || typeof dialog.showModal !== 'function' || entryBlocked()) return;
    pauseAuto();
    const run = ++dialogGeneration;
    await readyImage(at);
    if (destroyed || run !== dialogGeneration || blocked()
        || !revealVisibility(viewport.getBoundingClientRect()).visible) return;
    returnFocus = trigger;
    paintLightbox(at);
    dialog.classList.add('memory-lightbox');
    ownsDialog = true;
    if (!dialog.open) dialog.showModal();
    onDialogChange();
    syncEnvironment();
  }
  function moveLightbox(delta) {
    if (!ownsDialog || !dialog?.open) return;
    pauseAuto();
    paintLightbox(lightboxIndex + delta);
  }
  function onDialogClose() {
    if (!ownsDialog) return;
    ownsDialog = false;
    dialogGeneration++;
    large?.removeAttribute('src');
    if (large) large.alt = '';
    if (largeCaption) largeCaption.textContent = '';
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
    onDialogChange();
    schedule();
  }

  // Editor layer selection reveals the corresponding print without opening its dialog.
  slides.forEach((slide, at) => listen(slide, 'rangmahal:select', () => select(at)));
  slides.forEach((slide, at) => listen(slide, 'click', () => {
    if (Date.now() < suppressClickUntil) return;
    if (at !== index) select(at);
    else void openLightbox(at, slide);
  }));
  listen(previous, 'click', () => select(index - 1));
  listen(next, 'click', () => select(index + 1));
  thumbnails.forEach(button => listen(button, 'click', () => {
    const at = Number(button.dataset.memorySelect);
    if (Number.isInteger(at) && at >= 0 && at < slides.length) select(at);
  }));
  listen(section, 'keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    select(event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  listen(section, 'focusin', event => {
    // Keyboard arrival pauses the chapter while its controls are being read.
    // Leaving it and returning later resumes the automatic sequence.
    if (event.target?.matches?.(':focus-visible')) pauseAuto();
    clearAuto();
    schedule();
  });
  listen(section, 'focusout', schedule);
  listen(stage, 'pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
  });
  listen(stage, 'pointermove', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.horizontal) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { pointer = null; return; }
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) pointer.horizontal = true;
    }
    if (pointer.horizontal && event.cancelable) event.preventDefault();
  }, { passive: false });
  listen(stage, 'pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    const swiped = pointer.horizontal && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2;
    pointer = null;
    if (swiped) {
      suppressClickUntil = Date.now() + 500;
      select(index + (dx < 0 ? 1 : -1));
    }
  });
  listen(stage, 'pointercancel', () => { pointer = null; });
  listen(largePrevious, 'click', () => moveLightbox(-1));
  listen(largeNext, 'click', () => moveLightbox(1));
  listen(dialog, 'keydown', event => {
    if (!ownsDialog || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    pauseAuto();
    paintLightbox(event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : lightboxIndex + (event.key === 'ArrowRight' ? 1 : -1));
  });
  listen(dialog, 'close', onDialogClose);
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', schedule, { passive: true });
  listen(window, 'hashchange', schedule);
  listen(document, 'visibilitychange', syncEnvironment);
  listen(reduced, 'change', syncEnvironment);
  const intersections = new IntersectionObserver(() => {
    if (revealVisibility(viewport.getBoundingClientRect()).outside) {
      visible = false;
      inactive = true;
      section.classList.add('gallery-inactive');
      if (entryClosed() || !staticPresentation()) reset(entryClosed());
      syncClock();
      syncSlideTransitions();
      clearAuto();
    }
    schedule();
  }, { threshold: [0, .1, .28, .5, 1] });
  intersections.observe(viewport);
  const resize = new ResizeObserver(schedule);
  resize.observe(viewport);
  const bodyObserver = new MutationObserver(syncEnvironment);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(syncEnvironment);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    readiness++;
    dialogGeneration++;
    clearAuto();
    cancelAnimationFrame(frame);
    intersections.disconnect();
    resize.disconnect();
    bodyObserver.disconnect();
    entryObserver.disconnect();
    listeners.forEach(remove => remove());
    for (const animation of pausedTransitions) {
      if (animation.playState === 'paused') animation.play();
    }
    pausedTransitions.clear();
    cancelMotion();
    imageWaits.forEach(release => release());
    if (ownsDialog && dialog?.open) {
      dialog.close();
      onDialogChange();
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    }
    if (dialog && !hadDialogClass) dialog.classList.remove('memory-lightbox');
    for (const [element, attributes] of original) {
      for (const [name, value] of Object.entries(attributes)) {
        if (value === null) element.removeAttribute(name);
        else element.setAttribute(name, value);
      }
    }
    initialText.forEach((value, element) => { element.textContent = value; });
    ownClasses.forEach(name => section.classList.toggle(name, initialClasses.includes(name)));
    for (const [name, value] of [['data-memory-index', initialIndex], ['data-memory-state', initialState]]) {
      if (value === null) section.removeAttribute(name);
      else section.setAttribute(name, value);
    }
    instances.delete(section);
  }

  instances.set(section, destroy);
  paintSelection();
  syncAuto();
  section.classList.add('gallery-enhanced', 'gallery-inactive');
  setState('waiting');
  syncEnvironment();
  return destroy;
}
