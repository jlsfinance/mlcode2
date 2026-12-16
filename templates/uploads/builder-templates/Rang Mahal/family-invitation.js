import { revealVisibility, snapshotReveal, animateRevealSnapshot } from './reveal-visibility.js?v=1';

const instances = new WeakMap();

/** The lifafa opens on arrival, keeps its seal in bloom, and folds after reading. */
export function initFamilyInvitation() {
  const section = document.getElementById('invitation');
  const stage = section?.querySelector('.family-stage');
  if (!stage) return () => {};
  if (instances.has(section)) return instances.get(section);

  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const letterWindow = section.querySelector('.letter-window');
  const paper = section.querySelector('.family-paper');
  const envelope = section.querySelector('.family-envelope');
  const flap = section.querySelector('[data-envelope-flap]');
  const seal = section.querySelector('.envelope-pocket .blessing-seal, .blessing-seal');
  const ink = [...section.querySelectorAll('[data-family-ink]')];
  const following = document.getElementById('our-day');
  const originalMinHeight = stage.style.getPropertyValue('min-height');
  const originalMinPriority = stage.style.getPropertyPriority('min-height');
  const originalAnchor = section.style.getPropertyValue('overflow-anchor');
  const originalAnchorPriority = section.style.getPropertyPriority('overflow-anchor');
  const canvas = document.createElement('canvas');
  canvas.className = 'family-burst';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  stage.append(canvas);
  const context = canvas.getContext('2d');
  const petals = ['./assets/rose-petal.webp', 'assets/jasmine-petal-v2.webp'].map(path => {
    const image = new Image();
    image.decoding = 'async';
    image.src = new URL(path, import.meta.url).href;
    return image;
  });
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const staticPresentation = () => reduced.matches || body.classList.contains('gentle')
    || body.classList.contains('paused-by-user');
  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');
  const focused = () => section.contains(document.activeElement)
    && Boolean(document.activeElement?.matches?.(':focus-visible'));
  const scrollPosition = () => Number(globalThis.scrollY ?? globalThis.pageYOffset ?? 0) || 0;
  let state = 'waiting', destroyed = false, inactive = true, dirty = true;
  let frame = 0, generation = 0, animations = [], clock = null;
  let stageAnimation = null, envelopeAnimation = null, spacingKey = '';
  let reservedHeight = 0, lastHandledHash = null, mode = 'entrance';
  let anchorLock = null, anchorSample = null, objectVisible = false;
  const paused = new Set();
  let particles = [], previousTime = 0, emission = 0, showering = false;
  let canvasWidth = 0, canvasHeight = 0;
  const inkTiming = ink.map(element => {
    const requested = Number(element.dataset.delay || 0);
    return {
      element,
      name: element.dataset.familyInk === 'name',
      delay: Number.isFinite(requested) ? clamp(requested, 0, 8000) : 0,
      duration: element.dataset.familyInk === 'name' ? 1100 : 800,
    };
  });
  const totalDuration = Math.max(2650, ...inkTiming.map(item => item.delay + item.duration));

  function setState(next) {
    state = next;
    section.dataset.familyState = next;
    section.classList.toggle('family-awake', next !== 'waiting');
    section.classList.toggle('family-settled', next === 'settled');
  }
  function cancelAnimations() {
    for (const animation of animations) animation.cancel();
    animations = [];
    paused.clear();
    clock = null;
    stageAnimation = envelopeAnimation = null;
    spacingKey = '';
  }
  function clearShower() {
    particles = [];
    previousTime = emission = 0;
    showering = false;
    context?.clearRect(0, 0, canvasWidth, canvasHeight);
    canvas.hidden = true;
  }
  function settle() {
    if (state === 'settled' && !animations.length) return;
    generation++;
    changeLayout(() => {
      setState('settled');
      cancelAnimations();
      releaseReservation();
    });
    releaseAnchorLock();
  }
  function reset() {
    generation++;
    changeLayout(() => {
      setState('waiting');
      cancelAnimations();
      releaseReservation();
    });
    releaseAnchorLock();
    clearShower();
  }
  function reserveStage() {
    const height = stage.getBoundingClientRect().height;
    if (height <= reservedHeight) return;
    reservedHeight = height;
    stage.style.setProperty('min-height', `${height}px`);
  }
  function releaseReservation() {
    if (!reservedHeight) return;
    reservedHeight = 0;
    if (originalMinHeight) stage.style.setProperty('min-height', originalMinHeight, originalMinPriority);
    else stage.style.removeProperty('min-height');
  }
  function readSpacing() {
    const computed = getComputedStyle(stage);
    return {
      envelopeAir: computed.getPropertyValue('--envelope-air').trim() || '150px',
      letterAir: computed.getPropertyValue('--letter-air').trim() || '48px',
      overlap: parseFloat(computed.getPropertyValue('--envelope-overlap')) || 140,
    };
  }
  function objectBounds() {
    const rectangles = [letterWindow, envelope].filter(Boolean)
      .map(element => element.getBoundingClientRect())
      .filter(bounds => bounds.height > .5 && bounds.width > 0);
    if (!rectangles.length) return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 };
    const top = Math.min(...rectangles.map(bounds => bounds.top));
    const bottom = Math.max(...rectangles.map(bounds => bounds.bottom));
    const left = Math.min(...rectangles.map(bounds => bounds.left));
    const right = Math.max(...rectangles.map(bounds => bounds.right));
    return { top, bottom, left, right, height: bottom - top, width: right - left };
  }
  function sampleAnchor() {
    if (!following || entryBlocked()) return null;
    const bounds = following.getBoundingClientRect();
    const object = objectBounds();
    const fullyAbove = object.height > 0 && object.bottom <= 0;
    const partialWithVisibleDate = object.top < 0 && bounds.bottom > 0 && bounds.top < innerHeight;
    return {
      documentTop: bounds.top + scrollPosition(),
      // Its document-coordinate shift also moves every later chapter, even
      // after the date itself has scrolled above the viewport.
      eligible: bounds.width > 0 && (fullyAbove || partialWithVisibleDate),
    };
  }
  function lockAnchor() {
    if (anchorLock) return;
    anchorLock = {
      value: root.style.getPropertyValue('overflow-anchor'),
      priority: root.style.getPropertyPriority('overflow-anchor'),
    };
    root.style.setProperty('overflow-anchor', 'none');
    anchorSample = sampleAnchor();
  }
  function compensateLayout() {
    if (!anchorLock) return;
    const current = sampleAnchor();
    if (current && anchorSample?.eligible) {
      const delta = current.documentTop - anchorSample.documentTop;
      if (Math.abs(delta) > .25) {
        const before = scrollPosition();
        scrollBy({ top: delta, left: 0, behavior: 'instant' });
        const applied = scrollPosition() - before;
        if (Math.abs(applied) > .01) {
          window.dispatchEvent(new CustomEvent('rangmahal:layout-shift', { detail: { delta: applied } }));
        }
      }
    }
    anchorSample = sampleAnchor();
  }
  function releaseAnchorLock() {
    if (!anchorLock) return;
    compensateLayout();
    const previous = anchorLock;
    anchorLock = anchorSample = null;
    if (previous.value) root.style.setProperty('overflow-anchor', previous.value, previous.priority);
    else root.style.removeProperty('overflow-anchor');
  }
  function changeLayout(change) {
    lockAnchor();
    compensateLayout();
    change();
    compensateLayout();
  }
  function revealActors() {
    const spacing = readSpacing();
    const height = paper?.offsetHeight || paper?.getBoundingClientRect().height || 0;
    return [
      { element: flap, closed: { transform: 'perspective(1000px) rotateX(0deg)', zIndex: '5' }, open: { transform: 'perspective(1000px) rotateX(-178deg)', zIndex: '2' } },
      { element: letterWindow, closed: { gridTemplateRows: '0px' }, open: { gridTemplateRows: `${height}px` } },
      { element: stage, closed: { paddingTop: spacing.envelopeAir }, open: { paddingTop: spacing.letterAir } },
      { element: envelope, closed: { marginTop: '0px' }, open: { marginTop: `${-spacing.overlap}px` } },
      { element: paper, closed: { transform: 'translateY(100px)' }, open: { transform: 'translateY(0px)' } },
      ...inkTiming.map(({ element, name }) => ({
        element,
        closed: { opacity: '0', transform: name ? 'translateY(12px) scale(.98)' : 'translateY(10px)', filter: name ? 'blur(4px)' : 'none' },
        open: { opacity: '1', transform: name ? 'translateY(0px) scale(1)' : 'translateY(0px)', filter: name ? 'blur(0px)' : 'none' },
      })),
    ].filter(actor => actor.element);
  }
  function syncSpacing() {
    if (!animations.length || mode !== 'entrance') return;
    const spacing = readSpacing();
    const key = `${spacing.envelopeAir}|${spacing.letterAir}|${spacing.overlap}`;
    if (key === spacingKey) return;
    spacingKey = key;
    stageAnimation?.effect?.setKeyframes([
      { paddingTop: spacing.envelopeAir }, { paddingTop: spacing.letterAir },
    ]);
    envelopeAnimation?.effect?.setKeyframes([
      { marginTop: '0px' }, { marginTop: `${-spacing.overlap}px` },
    ]);
  }
  function createTimeline(open) {
    const position = open ? totalDuration : 0;
    const animate = (element, keyframes, duration, delay = 0, easing = 'cubic-bezier(.16,1,.3,1)') => {
      if (!element) return null;
      // Equal end times retain the approved delays, easing and flap keyframes.
      const animation = element.animate(keyframes, {
        duration, delay, endDelay: totalDuration - duration - delay, easing, fill: 'both',
      });
      animations.push(animation);
      animation.finished.catch(() => {});
      animation.pause();
      animation.currentTime = position;
      return animation;
    };
    clock = animate(flap, [
      { transform: 'perspective(1000px) rotateX(0deg)', zIndex: 5, offset: 0 },
      { transform: 'perspective(1000px) rotateX(-90deg)', zIndex: 5, offset: .5 },
      { transform: 'perspective(1000px) rotateX(-90.02deg)', zIndex: 2, offset: .5001 },
      { transform: 'perspective(1000px) rotateX(-178deg)', zIndex: 2, offset: 1 },
    ], 1300, 250, 'cubic-bezier(.3,.55,.1,1)');
    const extractionEase = 'cubic-bezier(.42,0,.24,1)';
    animate(letterWindow, [{ gridTemplateRows: '0fr' }, { gridTemplateRows: '1fr' }], 1800, 850, extractionEase);
    const spacing = readSpacing();
    spacingKey = `${spacing.envelopeAir}|${spacing.letterAir}|${spacing.overlap}`;
    stageAnimation = animate(stage, [
      { paddingTop: spacing.envelopeAir }, { paddingTop: spacing.letterAir },
    ], 1800, 850, extractionEase);
    clock ||= stageAnimation;
    envelopeAnimation = animate(envelope, [{ marginTop: '0px' }, { marginTop: `${-spacing.overlap}px` }], 1800, 850, extractionEase);
    animate(paper, [{ transform: 'translateY(100px)' }, { transform: 'translateY(0)' }], 1800, 850, extractionEase);
    for (const { element, name, delay, duration } of inkTiming) {
      const animation = animate(element, name ? [
        { opacity: 0, transform: 'translateY(12px) scale(.98)', filter: 'blur(4px)' },
        { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0px)' },
      ] : [
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], duration, delay);
      clock ||= animation;
    }
  }
  function travel(opening) {
    const next = opening ? 'revealing' : 'closing';
    if (state === next || opening && state === 'settled' || !opening && state === 'waiting') return;
    if (staticPresentation() || focused() || typeof stage.animate !== 'function') { settle(); return; }
    const fresh = opening && state === 'waiting' && !animations.length;
    // Read the exact presented pose before any filled effects or state CSS go.
    const snapshot = fresh ? null : snapshotReveal(revealActors(), opening);
    const run = ++generation;
    try {
      lockAnchor();
      compensateLayout();
      if (!opening) reserveStage();
      cancelAnimations();
      setState(next);
      if (!opening) clearShower();
      if (fresh) {
        mode = 'entrance';
        createTimeline(false);
        for (const animation of animations) {
          // Start at the first material motion, retaining the approved reveal.
          animation.currentTime = 250;
          if (inactive) paused.add(animation);
          else animation.play();
        }
      } else {
        mode = 'snapshot';
        animations = animateRevealSnapshot(snapshot, { duration: 480 });
        clock = animations[0] || null;
        if (inactive) for (const animation of animations) { animation.pause(); paused.add(animation); }
      }
      if (!animations.length) { if (opening) settle(); else reset(); return; }
      Promise.all(animations.map(animation => animation.finished)).then(() => {
        if (destroyed || generation !== run || state !== next) return;
        if (opening && !staticPresentation() && revealVisibility(objectBounds()).outside) reset();
        else if (opening) settle();
        else reset();
        schedule();
      }).catch(() => {}); // Replay, focus and reduced motion deliberately cancel.
    } catch {
      if (opening) settle();
      else reset();
      clearShower();
    }
  }
  function syncAnimations() {
    for (const animation of animations) {
      if (inactive && animation.playState === 'running') {
        animation.pause();
        paused.add(animation);
      } else if (!inactive && paused.has(animation)) {
        paused.delete(animation);
        animation.play();
      }
    }
  }
  function measureCanvas() {
    const width = stage.clientWidth, height = stage.clientHeight;
    if (!width || !height || width === canvasWidth && height === canvasHeight) return;
    canvasWidth = width; canvasHeight = height;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function showerOrigin() {
    if (!seal || !context || inactive || staticPresentation() || state === 'waiting' || state === 'closing') return null;
    if (state === 'revealing' && mode === 'entrance' && Number(clock?.currentTime || 0) < 650) return null;
    const bounds = seal.getBoundingClientRect();
    const seen = Math.min(bounds.bottom, innerHeight) - Math.max(bounds.top, 0);
    if (seen < Math.min(12, bounds.height * .3) || bounds.right <= 0 || bounds.left >= innerWidth) return null;
    const stageBounds = stage.getBoundingClientRect();
    return { x: bounds.left + bounds.width / 2 - stageBounds.left,
      y: bounds.top + bounds.height / 2 - stageBounds.top };
  }
  function emit(origin) {
    if (particles.length >= 40) return;
    const side = Math.random() < .5 ? -1 : 1;
    particles.push({ image: petals[Math.random() < .6 ? 0 : 1],
      x: origin.x + (Math.random() - .5) * 9, y: origin.y - 4,
      vx: side * (21 + Math.random() * 42), vy: -72 - Math.random() * 48,
      rotation: Math.random() * Math.PI * 2, spin: (Math.random() - .5) * 2.2,
      size: 10 + Math.random() * 9, age: 0, life: 2.6 + Math.random() * .8 });
  }
  function paintShower(time) {
    if (!context || inactive || staticPresentation()) {
      previousTime = 0; showering = false; return;
    }
    const delta = previousTime ? Math.min((time - previousTime) / 1000, .05) : 0;
    previousTime = time;
    const origin = showerOrigin();
    if (origin) {
      if (!showering) for (let index = 0; index < 3; index++) emit(origin);
      showering = true; emission += delta * 9;
      while (emission >= 1) { emit(origin); emission--; }
    } else { showering = false; emission = 0; }
    context.clearRect(0, 0, canvasWidth, canvasHeight);
    particles = particles.filter(particle => particle.age < particle.life);
    canvas.hidden = particles.length === 0;
    for (const particle of particles) {
      particle.age += delta; particle.x += particle.vx * delta; particle.y += particle.vy * delta;
      particle.vy += 66 * delta; particle.rotation += particle.spin * delta;
      if (!particle.image.complete || !particle.image.naturalWidth) continue;
      context.save(); context.translate(particle.x, particle.y); context.rotate(particle.rotation);
      context.scale(.35 + Math.abs(Math.cos(particle.age * 2 + particle.rotation)) * .65, 1);
      context.globalAlpha = .78 * Math.max(0, Math.min(1, particle.age / .12)
        * Math.min(1, (particle.life - particle.age) / .8));
      context.drawImage(particle.image, -particle.size / 2, -particle.size / 2, particle.size, particle.size);
      context.restore();
    }
  }
  function update(time) {
    frame = 0;
    if (destroyed) return;
    compensateLayout();
    if (dirty) {
      dirty = false;
      handleHash();
      const visibility = revealVisibility(objectBounds());
      objectVisible = visibility.visible;
      inactive = !objectVisible || blocked();
      section.classList.toggle('family-inactive', inactive);
      if (entryClosed()) {
        if (state !== 'waiting' || animations.length || reservedHeight || particles.length) reset();
      } else if (!entryBlocked() && staticPresentation()) {
        if (state !== 'settled') settle();
        clearShower();
      } else if (!entryBlocked() && visibility.outside) {
        if (state !== 'waiting' || animations.length || reservedHeight || particles.length) reset();
      } else if (!entryBlocked() && objectVisible && focused()) {
        settle();
      } else if (!blocked()) {
        if (visibility.leave && (state === 'revealing' || state === 'settled')) travel(false);
        else if (visibility.enter && (state === 'waiting' || state === 'closing')) travel(true);
      }
      if (!inactive && animations.length) lockAnchor();
      syncSpacing(); syncAnimations(); measureCanvas();
    }
    paintShower(time);
    if (!inactive && !staticPresentation() && (state === 'revealing' || state === 'closing' || showering || particles.length)) {
      if (state === 'revealing' || state === 'closing') dirty = true;
      frame = requestAnimationFrame(update);
    }
  }
  function schedule() {
    if (destroyed) return;
    dirty = true;
    if (!document.hidden && !frame) frame = requestAnimationFrame(update);
  }
  function handleHash() {
    const hash = globalThis.location?.hash || '';
    if (hash === lastHandledHash) return;
    lastHandledHash = hash;
    // Guide/replaceState records navigation intent; physical visibility alone
    // decides whether the letter opens. Earlier sections never expand remotely.
  }
  function followLaterHash() {
    handleHash();
    schedule();
  }
  function syncEnvironment() {
    if (destroyed) return;
    if (entryClosed()) {
      lastHandledHash = null;
      reset();
    } else if (!entryBlocked() && staticPresentation()) {
      settle();
      clearShower();
    } else if (!entryBlocked() && revealVisibility(objectBounds()).outside
        && (state !== 'waiting' || animations.length || reservedHeight || particles.length)) {
      reset();
    }
    if (blocked()) {
      // A hidden document may never run another frame. Pause synchronously.
      compensateLayout();
      inactive = true;
      section.classList.add('family-inactive');
      syncAnimations();
      previousTime = 0;
      cancelAnimationFrame(frame);
      frame = 0;
      releaseAnchorLock();
    }
    schedule();
  }
  function onFocus() {
    if (!entryBlocked() && focused() && revealVisibility(objectBounds()).visible) settle();
    schedule();
  }

  const intersection = new IntersectionObserver(schedule, { threshold: [0, .1, .3, .6, 1] });
  intersection.observe(section);
  if (envelope) intersection.observe(envelope);
  if (letterWindow) intersection.observe(letterWindow);
  const resize = new ResizeObserver(schedule);
  resize.observe(stage);
  if (paper) resize.observe(paper);
  if (letterWindow) resize.observe(letterWindow);
  const bodyObserver = new MutationObserver(syncEnvironment);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(syncEnvironment);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });
  addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', schedule, { passive: true });
  addEventListener('hashchange', followLaterHash);
  document.addEventListener('visibilitychange', syncEnvironment); reduced.addEventListener('change', syncEnvironment);
  section.addEventListener('focusin', onFocus); section.addEventListener('focusout', schedule);

  function destroy() {
    if (destroyed) return;
    destroyed = true; generation++;
    cancelAnimationFrame(frame);
    changeLayout(() => {
      cancelAnimations(); releaseReservation();
      section.classList.remove('family-enhanced', 'family-awake', 'family-settled', 'family-inactive');
    });
    releaseAnchorLock();
    intersection.disconnect(); resize.disconnect(); bodyObserver.disconnect(); entryObserver.disconnect();
    removeEventListener('scroll', schedule); removeEventListener('resize', schedule); removeEventListener('hashchange', followLaterHash);
    document.removeEventListener('visibilitychange', syncEnvironment); reduced.removeEventListener('change', syncEnvironment);
    section.removeEventListener('focusin', onFocus); section.removeEventListener('focusout', schedule);
    canvas.remove();
    if (originalAnchor) section.style.setProperty('overflow-anchor', originalAnchor, originalAnchorPriority);
    else section.style.removeProperty('overflow-anchor');
    delete section.dataset.familyState;
    instances.delete(section);
  }
  instances.set(section, destroy);
  // The changing grid must not become the browser's scroll anchor. A temporary
  // closing reservation holds following sections until its endpoint is safe.
  section.style.setProperty('overflow-anchor', 'none');
  section.classList.add('family-enhanced');
  setState('waiting'); followLaterHash();
  return destroy;
}
