import { revealVisibility, snapshotReveal, animateRevealSnapshot } from './reveal-visibility.js';

const instances = new WeakMap();

/** One shared clock turns the calendar in either direction; live time stays correct. */
export function initDateKeepsake() {
  const section = document.getElementById('our-day');
  const book = section?.querySelector('.date-book');
  if (!book) return () => {};
  if (instances.has(section)) return instances.get(section);

  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cover = section.querySelector('[data-calendar-cover]');
  const ink = [...section.querySelectorAll('[data-date-ink]')];
  const counter = section.querySelector('.calendar-countdown');
  const weddingTime = Number(counter?.dataset.target);
  const cells = [...section.querySelectorAll('.calendar-countdown [data-countdown]')];
  const digitAnimations = new Map();
  const pausedAnimations = new Set();
  const gentle = () => reduced.matches || body.classList.contains('gentle');
  const staticPresentation = () => gentle() || body.classList.contains('paused-by-user');
  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');
  const focused = () => {
    const active = document.activeElement;
    return section.contains(active) && Boolean(active?.matches?.(':focus-visible'));
  };
  let state = 'waiting', animations = [], clock = null, duration = 0, generation = 0;
  let frame = 0, timer = 0, counting = false, destroyed = false, inactive = true;
  let countingInactive = true;

  function setState(next) {
    state = next;
    section.dataset.dateState = next;
    section.classList.toggle('date-awake', next !== 'waiting');
    section.classList.toggle('date-settled', next === 'settled');
  }
  function cancelMainAnimations() {
    for (const animation of animations) animation.cancel();
    animations = [];
    pausedAnimations.clear();
    clock = null;
  }
  function cancelDigits() {
    for (const animation of digitAnimations.values()) animation.cancel();
    digitAnimations.clear();
  }
  function stopCountdown() {
    clearTimeout(timer);
    timer = 0;
    counting = false;
    cancelDigits();
  }
  function settle() {
    generation++;
    // State CSS is readable even when no timeline has been created yet.
    setState('settled');
    cancelMainAnimations();
  }
  function finishClose() {
    generation++;
    setState('waiting');
    cancelMainAnimations();
  }
  function reset() {
    generation++;
    cancelMainAnimations();
    stopCountdown();
    setState('waiting');
  }
  function createTimeline() {
    const pieces = ink.map(element => {
      const day = element.dataset.dateInk === 'day';
      const requested = Number(element.dataset.delay || 0);
      return { element, day,
        delay: Number.isFinite(requested) ? Math.max(0, Math.min(8000, requested)) : 0,
        duration: day ? 1000 : 800 };
    });
    duration = Math.max(1900, ...pieces.map(piece => piece.delay + piece.duration));
    // Enter at the approved cover's first physical motion, omitting its idle
    //400ms hold once meaningful visibility has already established arrival.
    const position = 400;
    const animate = (element, keyframes, activeDuration, delay = 0, easing = 'cubic-bezier(.16,1,.3,1)') => {
      if (!element) return null;
      // Delay and easing remain the approved ones. The final hold normalizes
      // each effect onto the same full clock, including its reverse stagger.
      const animation = element.animate(keyframes, {
        duration: activeDuration, delay, endDelay: duration - delay - activeDuration,
        easing, fill: 'both',
      });
      animations.push(animation);
      animation.finished.catch(() => {});
      animation.pause();
      animation.currentTime = position;
      return animation;
    };
    clock = animate(cover, [
      { transform: 'perspective(1100px) rotateX(0deg)', opacity: 1, offset: 0 },
      { transform: 'perspective(1100px) rotateX(-88deg)', opacity: 1, offset: .72 },
      { transform: 'perspective(1100px) rotateX(-115deg)', opacity: 0, offset: 1 },
    ], 1500, 400, 'cubic-bezier(.4,0,.15,1)');
    for (const piece of pieces) {
      const animation = animate(piece.element, piece.day ? [
        { opacity: 0, transform: 'translateY(10px) scale(.97)', filter: 'blur(4px)' },
        { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0px)' },
      ] : [
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], piece.duration, piece.delay);
      clock ||= animation;
    }
  }
  function actors() {
    return [
      ...(cover ? [{ element: cover,
        closed: { transform: 'perspective(1100px) rotateX(0deg)', opacity: 1 },
        open: { transform: 'perspective(1100px) rotateX(-115deg)', opacity: 0 },
      }] : []),
      ...ink.map(element => ({
        element,
        closed: element.dataset.dateInk === 'day'
          ? { opacity: 0, transform: 'translateY(10px) scale(.97)', filter: 'blur(4px)' }
          : { opacity: 0, transform: 'translateY(10px)' },
        open: element.dataset.dateInk === 'day'
          ? { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0px)' }
          : { opacity: 1, transform: 'translateY(0)' },
      })),
    ];
  }
  function completeRun(run, opening) {
    Promise.all(animations.map(animation => animation.finished)).then(() => {
      if (destroyed || generation !== run) return;
      const visibility = revealVisibility(book.getBoundingClientRect());
      if (visibility.outside) {
        inactive = true;
        section.classList.add('date-inactive');
      }
      if (entryClosed() || !staticPresentation() && visibility.outside) finishClose();
      else if (opening) settle();
      else finishClose();
      syncCountdown();
    }).catch(() => {});
  }
  function openFresh() {
    if (state !== 'waiting') return;
    if (staticPresentation() || typeof book.animate !== 'function') { settle(); return; }
    const run = ++generation;
    try {
      cancelMainAnimations();
      setState('revealing');
      createTimeline();
      if (!clock) { settle(); return; }
      for (const animation of animations) {
        if (inactive) pausedAnimations.add(animation);
        else animation.play();
      }
      completeRun(run, true);
    } catch { settle(); }
  }
  function transition(opening) {
    if (opening && state === 'settled' || !opening && (state === 'waiting' || state === 'closing')) return;
    const run = ++generation;
    try {
      const snapshots = snapshotReveal(actors(), opening);
      cancelMainAnimations();
      setState(opening ? 'revealing' : 'closing');
      animations = animateRevealSnapshot(snapshots);
      duration = 480;
      clock = animations[0] || null;
      for (const animation of animations) {
        animation.pause();
        animation.currentTime = 0;
        if (inactive) pausedAnimations.add(animation);
        else animation.play();
      }
      completeRun(run, opening);
    } catch { if (opening) settle(); else finishClose(); }
  }
  function syncMainAnimations() {
    for (const animation of animations) {
      if (inactive && animation.playState === 'running') {
        animation.pause(); pausedAnimations.add(animation);
      } else if (!inactive && pausedAnimations.has(animation)) {
        pausedAnimations.delete(animation); animation.play();
      }
    }
  }
  function paintCountdown(animateChanges) {
    const total = Math.max(0, Math.ceil((weddingTime - Date.now()) / 1000));
    const values = { days: Math.floor(total / 86400), hours: Math.floor(total / 3600) % 24,
      minutes: Math.floor(total / 60) % 60, seconds: total % 60 };
    for (const cell of cells) {
      const value = values[cell.dataset.countdown];
      if (value === undefined) continue;
      const text = String(value).padStart(2, '0');
      if (cell.textContent === text) continue;
      digitAnimations.get(cell)?.cancel(); digitAnimations.delete(cell);
      cell.textContent = text;
      if (!animateChanges || staticPresentation() || typeof cell.animate !== 'function') continue;
      const animation = cell.animate([
        { opacity: .35, transform: 'translateY(7px) rotateX(-25deg)' },
        { opacity: 1, transform: 'translateY(0) rotateX(0deg)' },
      ], { duration: 350, easing: 'cubic-bezier(.16,1,.3,1)' });
      digitAnimations.set(cell, animation);
      animation.finished.then(() => {
        if (digitAnimations.get(cell) === animation) digitAnimations.delete(cell);
      }).catch(() => {});
    }
    return total;
  }
  function queueCountdown() {
    if (timer || destroyed) return;
    measureCountdownVisibility();
    if (countingInactive || Date.now() >= weddingTime) return;
    timer = setTimeout(() => {
      timer = 0;
      measureCountdownVisibility();
      if (countingInactive || destroyed) { stopCountdown(); return; }
      paintCountdown(true); queueCountdown();
    }, 1015 - Date.now() % 1000);
  }
  function measureCountdownVisibility() {
    // The live counter follows the book in the document, so it can still be
    // on screen after the physical calendar has already closed above it.
    countingInactive = blocked() || !counter || !Number.isFinite(weddingTime)
      || revealVisibility(counter.getBoundingClientRect()).outside;
  }
  function syncCountdown() {
    measureCountdownVisibility();
    if (countingInactive) { stopCountdown(); return; }
    if (staticPresentation()) cancelDigits();
    if (!counting) { counting = true; paintCountdown(false); }
    queueCountdown();
  }
  function update() {
    frame = 0;
    if (destroyed) return;
    const visibility = revealVisibility(book.getBoundingClientRect());
    inactive = visibility.outside || blocked();
    section.classList.toggle('date-inactive', inactive);
    if (entryClosed()) {
      if (state !== 'waiting' || animations.length) reset();
    } else if (!entryBlocked() && staticPresentation()) {
      settle();
    } else if (visibility.outside) {
      if (state !== 'waiting' || animations.length) finishClose();
    } else if (!blocked() && focused()) {
      settle();
    } else if (!blocked() && visibility.leave) {
      transition(false);
    } else if (!inactive && visibility.enter) {
      if (state === 'closing') transition(true);
      else if (state === 'waiting') openFresh();
    }
    syncMainAnimations(); syncCountdown();
  }
  function schedule() {
    if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update);
  }
  function syncBlockedState() {
    if (destroyed) return;
    const visibility = revealVisibility(book.getBoundingClientRect());
    if (entryClosed()) reset();
    else if (!entryBlocked() && staticPresentation()) settle();
    else if (visibility.outside && (state !== 'waiting' || animations.length)) finishClose();
    inactive = visibility.outside || blocked();
    section.classList.toggle('date-inactive', inactive);
    if (inactive) syncMainAnimations();
    if (blocked()) {
      inactive = true; section.classList.add('date-inactive');
      syncMainAnimations(); stopCountdown(); cancelAnimationFrame(frame); frame = 0;
    }
    syncCountdown();
    if (!document.hidden) schedule();
  }
  function followHash() { schedule(); }
  function onEntryChange() {
    if (entryClosed()) {
      reset();
    }
    syncBlockedState();
    if (!entryBlocked()) followHash();
  }
  function onFocus() {
    if (!blocked() && focused() && revealVisibility(book.getBoundingClientRect()).visible) settle();
    schedule();
  }

  const intersection = new IntersectionObserver(schedule, { threshold: [0, .1, .18, .28, .45, .5, 1] });
  intersection.observe(section); intersection.observe(book);
  if (counter) intersection.observe(counter);
  const resize = new ResizeObserver(schedule); resize.observe(book); resize.observe(section);
  if (counter) resize.observe(counter);
  const bodyObserver = new MutationObserver(syncBlockedState);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(onEntryChange);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });
  addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', schedule, { passive: true });
  addEventListener('hashchange', followHash);
  document.addEventListener('visibilitychange', syncBlockedState); reduced.addEventListener('change', syncBlockedState);
  section.addEventListener('focusin', onFocus); section.addEventListener('focusout', schedule);

  function destroy() {
    if (destroyed) return;
    destroyed = true; generation++;
    cancelAnimationFrame(frame); cancelMainAnimations(); stopCountdown();
    intersection.disconnect(); resize.disconnect(); bodyObserver.disconnect(); entryObserver.disconnect();
    removeEventListener('scroll', schedule); removeEventListener('resize', schedule); removeEventListener('hashchange', followHash);
    document.removeEventListener('visibilitychange', syncBlockedState); reduced.removeEventListener('change', syncBlockedState);
    section.removeEventListener('focusin', onFocus); section.removeEventListener('focusout', schedule);
    section.classList.remove('date-enhanced', 'date-awake', 'date-settled', 'date-inactive');
    delete section.dataset.dateState;
    instances.delete(section);
  }
  instances.set(section, destroy);
  section.classList.add('date-enhanced'); setState('waiting');
  if (Number.isFinite(weddingTime)) paintCountdown(false);
  followHash();
  return destroy;
}
