import { revealVisibility, snapshotReveal, animateRevealSnapshot } from './reveal-visibility.js';

const instances = new WeakMap();

/** Hanging phulkari scrolls unfold on arrival and roll back after reading. */
export function initOccasionScrolls() {
  const section = document.getElementById('celebrations');
  if (!section || section.hidden) return () => {};
  if (instances.has(section)) return instances.get(section);

  const cards = [...section.querySelectorAll('.occasion-scene[data-occasion]')].map(element => ({
    element,
    scroll: element.querySelector('.occasion-scroll'),
    sheet: element.querySelector('[data-occasion-sheet]'),
    rod: element.querySelector('[data-bottom-rod]'),
    ink: [...element.querySelectorAll('[data-occasion-ink]:not([hidden])')],
    previousHeight: element.style.getPropertyValue('--occasion-height'),
    previousHeightPriority: element.style.getPropertyPriority('--occasion-height'),
    height: -1,
    state: 'waiting',
    inactive: null,
    generation: 0,
    animations: [],
    paused: new Set(),
    rodAnimation: null,
    clock: null,
    duration: 0,
    mode: null,
    rodFrom: null,
  })).filter(card => card.scroll && card.sheet && card.rod);
  // Incomplete objects keep the default, fully readable CSS presentation.
  if (!cards.length) return () => {};

  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const gentle = () => reduced.matches || body.classList.contains('gentle');
  // The user's lasting pause choice must remain readable. A temporary pause
  // for a Guide/dialog or a hidden tab only suspends the existing timeline.
  const staticPresentation = () => gentle() || body.classList.contains('paused-by-user');
  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');
  let frame = 0;
  let destroyed = false;
  const keyboardFocused = card => card.element.contains(document.activeElement)
    && Boolean(document.activeElement?.matches?.(':focus-visible'));

  function setState(card, state) {
    card.state = state;
    card.element.dataset.occasionState = state;
    card.element.classList.toggle('occasion-awake', state !== 'waiting');
    card.element.classList.toggle('occasion-settled', state === 'settled');
  }

  function cancelAnimations(card) {
    for (const animation of card.animations) animation.cancel();
    card.animations = [];
    card.paused.clear();
    card.rodAnimation = null;
    card.clock = null;
    card.mode = null;
    card.rodFrom = null;
  }

  function settle(card) {
    if (card.state === 'settled') return;
    card.generation++;
    // The final CSS state owns the paper and ink before filled effects leave.
    setState(card, 'settled');
    cancelAnimations(card);
  }

  function reset(card) {
    card.generation++;
    setState(card, 'waiting');
    cancelAnimations(card);
  }

  function finishFold(card) {
    card.generation++;
    setState(card, 'waiting');
    cancelAnimations(card);
  }

  function syncAnimations(card) {
    for (const animation of card.animations) {
      if (card.inactive && animation.playState === 'running') {
        animation.pause();
        card.paused.add(animation);
      } else if (!card.inactive && card.paused.has(animation)) {
        card.paused.delete(animation);
        animation.play();
      }
    }
  }

  function setInactive(card, inactive) {
    if (card.inactive !== inactive) {
      card.inactive = inactive;
      card.element.classList.toggle('occasion-inactive', inactive);
    }
    syncAnimations(card);
  }

  function measureHeight(card, height) {
    const end = Math.max(0, height - 8);
    if (card.height === end) return;
    card.height = end;
    card.element.style.setProperty('--occasion-height', `${end}px`);
    // A responsive resize changes the destination without restarting the run.
    if (card.mode === 'fresh') card.rodAnimation?.effect?.setKeyframes(rodFrames(card));
    else if (card.mode === 'snapshot-open') card.rodAnimation?.effect?.setKeyframes([
      { transform: card.rodFrom }, { transform: `translateY(${end}px)` },
    ]);
  }

  function phaseFrames(from, to, delay, duration, total, easing) {
    return [
      { ...from, offset: 0 },
      { ...from, offset: delay / total, easing },
      { ...to, offset: (delay + duration) / total },
      { ...to, offset: 1 },
    ];
  }

  function rodFrames(card) {
    return phaseFrames(
      { transform: 'translateY(0px)' },
      { transform: `translateY(${card.height}px)` },
      450, 1000, card.duration, 'cubic-bezier(.4,0,.2,1)',
    );
  }

  function createTimeline(card) {
    const ink = card.ink.map(element => {
      const requested = Number(element.dataset.delay || 0);
      return {
        element,
        delay: Number.isFinite(requested) ? Math.max(0, Math.min(8000, requested)) : 0,
        duration: element.dataset.occasionInk === 'title' ? 900 : 700,
      };
    });
    card.duration = Math.max(1450, ...ink.map(item => item.delay + item.duration));
    // Once the object is meaningfully visible, start at the first physical
    // movement rather than consuming the original450ms anticipation hold.
    const position = 450;
    card.mode = 'fresh';
    const animate = (element, keyframes) => {
      const animation = element.animate(keyframes, {
        duration: card.duration,
        easing: 'linear',
        fill: 'both',
      });
      card.animations.push(animation);
      animation.finished.catch(() => {});
      animation.pause();
      animation.currentTime = position;
      return animation;
    };
    // Preserve the original stagger and material motion for a fresh entrance.
    card.clock = animate(card.sheet, phaseFrames(
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)' },
      450, 1000, card.duration, 'cubic-bezier(.4,0,.2,1)',
    ));
    card.rodAnimation = animate(card.rod, rodFrames(card));
    for (const { element, delay, duration } of ink) {
      const motif = element.dataset.occasionInk === 'motif';
      animate(element, phaseFrames(
        { opacity: 0, transform: motif ? 'scale(.96)' : 'translateY(10px)' },
        { opacity: 1, transform: motif ? 'scale(1)' : 'translateY(0)' },
        delay, duration, card.duration, 'cubic-bezier(.16,1,.3,1)',
      ));
    }
  }

  function actors(card) {
    return [
      { element: card.sheet, closed: { clipPath: 'inset(0 0 100% 0)' }, open: { clipPath: 'inset(0 0 0% 0)' } },
      { element: card.rod, closed: { transform: 'translateY(0px)' }, open: { transform: `translateY(${card.height}px)` } },
      ...card.ink.map(element => {
        const motif = element.dataset.occasionInk === 'motif';
        return {
          element,
          closed: { opacity: 0, transform: motif ? 'scale(.96)' : 'translateY(10px)' },
          open: { opacity: 1, transform: motif ? 'scale(1)' : 'translateY(0px)' },
        };
      }),
    ];
  }

  function completeRun(card, run, opening) {
    Promise.all(card.animations.map(animation => animation.finished)).then(() => {
      if (destroyed || card.generation !== run) return;
      // A completion queued before a fast scroll must never reopen an object
      // that has already left the viewport or returned to the opening screen.
      const visibility = revealVisibility(card.scroll.getBoundingClientRect());
      if (visibility.outside) setInactive(card, true);
      if (entryClosed() || !staticPresentation() && visibility.outside) finishFold(card);
      else if (opening) settle(card);
      else finishFold(card);
    }).catch(() => {});
  }

  function openFresh(card) {
    if (card.state !== 'waiting') return;
    if (staticPresentation() || typeof card.sheet.animate !== 'function' || typeof card.rod.animate !== 'function') {
      settle(card);
      return;
    }
    const run = ++card.generation;
    try {
      cancelAnimations(card);
      setState(card, 'unrolling');
      createTimeline(card);
      for (const animation of card.animations) {
        if (card.inactive) card.paused.add(animation);
        else animation.play();
      }
      completeRun(card, run, true);
    } catch { settle(card); }
  }

  function transition(card, opening) {
    if (opening && card.state === 'settled' || !opening && (card.state === 'waiting' || card.state === 'folding')) return;
    const run = ++card.generation;
    try {
      // Snapshot every actor first: cancelling even one old effect can expose
      // its closed CSS underlay and destroy an interrupted pose.
      const snapshots = snapshotReveal(actors(card), opening);
      cancelAnimations(card);
      setState(card, opening ? 'unrolling' : 'folding');
      card.animations = animateRevealSnapshot(snapshots);
      card.mode = opening ? 'snapshot-open' : 'snapshot-closed';
      card.duration = 480;
      card.clock = card.animations[0];
      card.rodAnimation = card.animations[1];
      card.rodFrom = snapshots[1].from.transform;
      for (const animation of card.animations) {
        animation.pause();
        animation.currentTime = 0;
        if (card.inactive) card.paused.add(animation);
        else animation.play();
      }
      completeRun(card, run, opening);
    } catch { if (opening) settle(card); else finishFold(card); }
  }

  function update() {
    frame = 0;
    if (destroyed) return;
    const isBlocked = blocked();
    const isStatic = staticPresentation();
    // Read every object before changing styles; there is no idle render loop.
    const geometry = cards.map(card => ({
      card,
      height: card.sheet.clientHeight,
      bounds: card.scroll.getBoundingClientRect(),
    }));
    for (const { card, height, bounds } of geometry) {
      measureHeight(card, height);
      const visibility = revealVisibility(bounds);
      setInactive(card, isBlocked || visibility.outside);
      if (entryClosed()) {
        if (card.state !== 'waiting') reset(card);
      } else if (!entryBlocked() && isStatic) {
        settle(card);
      } else if (visibility.outside) {
        if (card.state !== 'waiting' || card.animations.length) finishFold(card);
      } else if (!isBlocked && keyboardFocused(card)) {
        settle(card);
      } else if (!isBlocked && visibility.leave) {
        transition(card, false);
      } else if (!isBlocked && height > 0 && visibility.enter) {
        if (card.state === 'folding') transition(card, true);
        else if (card.state === 'waiting') openFresh(card);
      }
    }
  }

  function schedule() {
    if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update);
  }

  function syncBlockedState() {
    if (destroyed) return;
    const poses = cards.map(card => ({ card, visibility: revealVisibility(card.scroll.getBoundingClientRect()) }));
    for (const { card, visibility } of poses) {
      if (entryClosed()) reset(card);
      else if (!entryBlocked() && staticPresentation()) settle(card);
      else if (visibility.outside && (card.state !== 'waiting' || card.animations.length)) finishFold(card);
      if (blocked() || visibility.outside) setInactive(card, true);
    }
    if (blocked()) {
      // Hidden tabs may never deliver a RAF. Pause now, including delayed runs.
      for (const card of cards) setInactive(card, true);
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (!document.hidden) schedule();
  }

  function followHash() {
    schedule();
  }

  function onEntryChange() {
    if (entryClosed()) {
      for (const card of cards) reset(card);
    }
    syncBlockedState();
    if (!entryBlocked()) followHash();
  }

  function onFocus(event) {
    if (entryBlocked()) return;
    const card = cards.find(candidate => candidate.element.contains(event.target));
    if (card && !blocked() && keyboardFocused(card)
        && revealVisibility(card.scroll.getBoundingClientRect()).visible) settle(card);
    schedule();
  }

  const intersection = new IntersectionObserver(schedule, { threshold: [0, .1, .18, .28, .45, .5, 1] });
  const resize = new ResizeObserver(schedule);
  for (const card of cards) {
    intersection.observe(card.scroll);
    resize.observe(card.sheet);
    resize.observe(card.scroll);
    card.element.classList.add('occasion-enhanced');
    setState(card, 'waiting');
    setInactive(card, true);
  }
  const bodyObserver = new MutationObserver(syncBlockedState);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(onEntryChange);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('hashchange', followHash);
  document.addEventListener('visibilitychange', syncBlockedState);
  section.addEventListener('focusin', onFocus);
  reduced.addEventListener('change', syncBlockedState);

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(frame);
    intersection.disconnect();
    resize.disconnect();
    bodyObserver.disconnect();
    entryObserver.disconnect();
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
    removeEventListener('hashchange', followHash);
    document.removeEventListener('visibilitychange', syncBlockedState);
    section.removeEventListener('focusin', onFocus);
    reduced.removeEventListener('change', syncBlockedState);
    for (const card of cards) {
      card.generation++;
      cancelAnimations(card);
      card.element.classList.remove('occasion-enhanced', 'occasion-awake', 'occasion-settled', 'occasion-inactive');
      delete card.element.dataset.occasionState;
      if (card.previousHeight) {
        card.element.style.setProperty('--occasion-height', card.previousHeight, card.previousHeightPriority);
      } else {
        card.element.style.removeProperty('--occasion-height');
      }
    }
    instances.delete(section);
  }

  instances.set(section, destroy);
  followHash();
  return destroy;
}
