import {initGuestReply} from './guest.js';
import {createAudio} from './guest-actions.js';
import {startCalendar} from './date-keepsakes.js';
import {mountChapterPassages} from './passage.js';

export function initChapters(config, context, entry) {
  const {signal, inline, params} = context;
  const staticView = inline || params.has('staticPreview');
  const root = document.documentElement;
  const stage = document.querySelector('#sa-stage');
  const book = document.querySelector('#sa-book');
  const directory = document.querySelector('#sa-directory');
  const guide = document.querySelector('#sa-guide');
  const audio = createAudio(config, context);
  const historyEnabled = !context.builder && ['https:', 'http:'].includes(location.protocol);
  function syncAudio() {
    audio.sync({paused: document.hidden || directory.open, arrived: entry.isArrived()});
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const folds = Array.from(book.querySelectorAll('[data-fold]'), element => ({
    element, isScene:element.matches('.sa-rumal,.sa-rasam,.sa-keepsake'),
    track:element.parentElement.closest('.sa-fold-track'),
    finale:element.closest('#farewell') !== null, shown:0, target:0, previousTarget:0,
    origin:0, originPose:0, direction:1, lastPaint:-1, arrivedFrom:0,
    returnPose:0, returnUntil:0
  })).filter(({element}) => !element.closest('[hidden]'));
  let frame = 0, lastTime = 0, geometryChanged = true, previousScroll = window.scrollY;

  function clamp(value) { return Math.min(1, Math.max(0, value)); }
  function chapterFromHash() {
    const target = document.getElementById(location.hash === '#rsvp' ? 'reply' : location.hash.slice(1));
    return target && book.contains(target) && !target.closest('[hidden]') ? target : null;
  }

  // The next cover stays shut at the screen edge. Both its title and venue get
  // a reading interval around the middle, even on tall narrow screens.
  function measureFolds(now) {
    const viewport = window.visualViewport;
    const top = viewport?.offsetTop ?? 0;
    const height = viewport?.height ?? document.documentElement.clientHeight;
    const bottom = top + height;
    const entered = stage.dataset.state === 'open' || !root.classList.contains('sa-js');
    root.classList.toggle('sa-entered', entered);
    root.classList.toggle('sa-inside', entered && stage.getBoundingClientRect().bottom < bottom - 80);
    const remaining = Math.max(0, root.scrollHeight - window.scrollY - bottom);
    const active = document.activeElement;
    const focusBox = active?.matches(':focus-visible') ? active.getBoundingClientRect() : null;
    const travel = window.scrollY - previousScroll;
    previousScroll = window.scrollY;
    for (const fold of folds) {
      const box = fold.element.getBoundingClientRect();
      const visible = entered && box.height > 0 && box.bottom > top && box.top < bottom;
      const size = Math.min(height, box.height);
      const track = fold.track && getComputedStyle(fold.element).position === 'sticky'
        ? fold.track.getBoundingClientRect() : box;
      const runway = Math.max(0,track.height - box.height);
      const near = fold.isScene ? .19 * height + .04 * size : .095 * height;
      const openAt = fold.isScene ? .42 * height + .30 * size : .29 * height + .24 * size;
      const closeAt = fold.isScene ? .32 * height + .43 * size : .18 * height + .26 * size;
      // As soon as the actual card reaches the middle, a guest can let go and
      // read it. Extra travel below the pin adds a hold, not another gesture.
      const approach = Math.min(runway * .19, height * .07 + size * .18);
      const entering = (bottom - track.top - near) / Math.max(1, openAt - near + approach);
      const leaving = (track.bottom - top - .075 * height) / Math.max(1, closeAt - .075 * height + runway * .10);
      let target = clamp(Math.min(entering, leaving));
      if (fold.finale && visible) target = Math.max(target, clamp(1 - remaining / (.25 * height)));
      const focusInside = focusBox && focusBox.top < bottom && focusBox.bottom > top && fold.element.contains(active);
      if ((staticView || reduced.matches) || focusInside) target = fold.shown = 1;
      else if (!visible) target = fold.shown = 0;
      // Inside a pinned reading interval the box can stay in precisely the
      // same spot. A reverse stroke should still take the silk back while
      // it is opening. On release the centred card can finish for reading.
      const handDirection = Math.sign(travel);
      if (target !== 1 || (staticView || reduced.matches) || focusInside) {
        fold.returnUntil = 0;
      } else if (fold.previousTarget < 1) {
        fold.arrivedFrom = handDirection;
        fold.returnUntil = 0;
      } else if (handDirection && runway > 0 && fold.shown < .999) {
        if (handDirection === -fold.arrivedFrom) {
          const from = fold.returnUntil > now ? fold.returnPose : fold.shown;
          fold.returnPose = Math.max(0, from - Math.abs(travel) / (.50 * height));
          fold.returnUntil = now + 150;
        } else fold.returnUntil = 0;
      }

      // If a fast pull is reversed before the silk catches up, carry its current
      // angle into the return stroke. It can change direction on the next frame.
      const change = target - fold.previousTarget;
      if (change && Math.sign(change) !== fold.direction) {
        fold.direction = Math.sign(change);
        fold.origin = fold.previousTarget;
        fold.originPose = fold.shown;
      }
      fold.previousTarget = target;
      if (target === 0 || target === 1) {
        fold.target = target;
      } else if (fold.direction > 0) {
        fold.target = fold.originPose + (1 - fold.originPose) * clamp((target - fold.origin) / (1 - fold.origin || 1));
      } else {
        fold.target = fold.originPose * clamp(target / (fold.origin || 1));
      }
    }
  }
  function drawFolds(now) {
    frame = 0;
    if (document.hidden) return;
    if (geometryChanged) { measureFolds(now); geometryChanged = false; }
    const dt = Math.max(0, Math.min(48, now - lastTime));
    lastTime = now;
    let moving = false;
    for (const fold of folds) {
      const turningBack = now < fold.returnUntil;
      const target = turningBack ? fold.returnPose : fold.target;
      const delta = target - fold.shown;
      const duration = fold.isScene ? (delta >= 0 ? 2550 : 1480) : (delta >= 0 ? 1680 : 1180);
      fold.shown += Math.sign(delta) * Math.min(Math.abs(delta), dt / duration);
      moving ||= turningBack || Math.abs(target - fold.shown) > .0001;
      const pose = +(fold.shown * (.40 + .60 * fold.shown * (3 - 2 * fold.shown))).toFixed(4);
      if (fold.lastPaint === pose) continue;
      fold.lastPaint = pose;
      const style = fold.element.style;
      style.setProperty('--fold', String(pose));
      style.setProperty('--cover', String(1 - pose));
      style.setProperty('--fold-angle', ((1 - pose) * 88).toFixed(2) + 'deg');
      style.setProperty('--ink', String(clamp((pose - .10) / .77)));
    }
    root.classList.add('sa-motion');
    if (moving) frame = requestAnimationFrame(drawFolds);
  }
  function schedule() {
    geometryChanged = true;
    if (!signal.aborted && !frame && !document.hidden) {
      lastTime = performance.now();
      frame = requestAnimationFrame(drawFolds);
    }
  }
  // Use the actual letter or programme height, including enlarged text. A
  // piece taller than the screen scrolls normally so its last line is reachable.
  const tracks = folds.filter(fold => fold.track);
  let measureFrame = 0;
  function sizeTracks() {
    measureFrame = 0;
    const height = document.documentElement.clientHeight;
    const heights = tracks.map(fold => fold.element.offsetHeight);
    tracks.forEach(({track},i) => {
      const pieceHeight = heights[i];
      if (!pieceHeight) return;
      if (track.style.getPropertyValue('--sa-piece-height') !== pieceHeight + 'px') {
        track.style.setProperty('--sa-piece-height', pieceHeight + 'px');
      }
      track.toggleAttribute('data-too-tall', pieceHeight > height - 32);
    });
    schedule();
  }
  function requestSize() { if (!signal.aborted && !measureFrame) measureFrame = requestAnimationFrame(sizeTracks); }
  const pieces = new ResizeObserver(requestSize);
  for (const {element} of tracks) pieces.observe(element);
  window.addEventListener('scroll', schedule, {passive:true,signal});
  window.addEventListener('resize', requestSize, {signal});
  window.visualViewport?.addEventListener('resize', schedule, {signal});
  window.visualViewport?.addEventListener('scroll', schedule, {signal});
  book.addEventListener('focusin', schedule);
  book.addEventListener('focusout', schedule);
  document.addEventListener('visibilitychange', schedule, {signal});
  reduced.addEventListener('change', schedule, {signal});
  const measurements = new ResizeObserver(schedule);
  measurements.observe(book);
  const stageChanges = new MutationObserver(() => {
    syncAudio();
    schedule();
    if (stage.dataset.state === 'rewinding' && directory.open) directory.close();
  });
  stageChanges.observe(stage, {attributes:true, attributeFilter:['data-state']});
  const overlays = new MutationObserver(syncAudio);
  overlays.observe(directory, {attributes:true, attributeFilter:['open']});
  document.addEventListener('visibilitychange', syncAudio, {signal});
  syncAudio();
  schedule();

  let cancelAnchor = () => {};
  function announceArrival(target) {
    document.dispatchEvent(new CustomEvent('sarson:chapter-arrival', {detail:{id:target.id}}));
  }
  // A direct link can open the book one frame before the longer cloth tracks
  // acquire their heights. Keep that anchor registered during initial layout.
  function keepInitialAnchor(target) {
    const controls = new AbortController();
    let pending = 0;
    function align() {
      pending = 0;
      if (controls.signal.aborted) return;
      const y = Math.min(root.scrollHeight - root.clientHeight, scrollY + target.getBoundingClientRect().top);
      if (Math.abs(y - scrollY) > 1) {
        window.scrollTo({top:Math.max(0,y),behavior:'instant'});
        announceArrival(target);
      }
    }
    function queue() {
      if (!controls.signal.aborted && !pending) pending = requestAnimationFrame(align);
    }
    const sizes = new ResizeObserver(queue);
    sizes.observe(book);
    const timer = setTimeout(cancel, 2200);
    function cancel() {
      controls.abort();
      sizes.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(pending);
      cancelAnchor = () => {};
    }
    cancelAnchor = cancel;
    for (const type of ['wheel','touchstart','pointerdown','keydown']) {
      window.addEventListener(type,cancel,{capture:true,passive:true,signal:controls.signal});
    }
    document.fonts.ready.then(queue);
    queue();
  }
  function navigateToChapter(target, smooth) {
    if (!target) return;
    cancelAnchor();
    if (stage.dataset.state !== 'open' && root.classList.contains('sa-js')) {
      document.querySelector('#sa-skip').click();
      if (stage.dataset.state !== 'open') return;
    }
    target.scrollIntoView({behavior:smooth && !(staticView || reduced.matches) ? 'smooth' : 'instant', block:'start'});
    announceArrival(target);
    if (!smooth) keepInitialAnchor(target);
    const title = target.querySelector('h2');
    if (title) { title.tabIndex = -1; title.focus({preventScroll:true}); }
  }
  function follow(event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target || target.closest('[hidden]')) return;
    event.preventDefault();
    if (directory.open) directory.close();
    if (historyEnabled && location.hash !== link.hash) history.pushState(null, '', link.hash);
    navigateToChapter(target, true);
  }
  document.querySelector('.sa-enter').addEventListener('click', follow);
  directory.addEventListener('click', event => {
    if (event.target === directory) {
      const r = directory.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) directory.close();
    } else follow(event);
  });
  guide.addEventListener('click', () => directory.showModal());
  document.querySelector('#sa-close').addEventListener('click', () => directory.close());
  function restoreChapter() {
    if (context.builder) return;
    const target = chapterFromHash();
    if (target) navigateToChapter(target, false);
  }
  window.addEventListener('hashchange', restoreChapter, {signal});
  if (stage.hasAttribute('data-ready') || !root.classList.contains('sa-js')) restoreChapter();
  else document.addEventListener('sarson:ready', () => {schedule();restoreChapter();}, {once:true,signal});
  document.querySelector('#sa-replay').addEventListener('click', () => {
    if (historyEnabled && location.hash) history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo({top:0,behavior:'instant'});
  });


  initGuestReply(context);
  mountChapterPassages(book, signal, staticView);
  const calendar = book.querySelector('.sa-calendar');
  if (calendar && !calendar.closest('[hidden]')) startCalendar(calendar, signal, staticView);
  return {
    sync: requestSize,
    destroy() {
      cancelAnchor();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measureFrame);
      pieces.disconnect();
      measurements.disconnect();
      stageChanges.disconnect();
      overlays.disconnect();
      if (directory.open) directory.close();
    }
  };
}
