/* The Woven Garden: a single botanical keepsake cover, opened like a book.
   One finite clock controls the hinge, light, paper shadow and editable lettering.
   The book reveals an upper ivory curtain which gathers before the names appear. */
(() => {
  'use strict';
  const hero = document.querySelector('#opening');
  const trigger = document.querySelector('#open-invitation');
  const stage = hero?.querySelector('.keepsake-book-stage');
  const cover = hero?.querySelector('.keepsake-cover');
  const coverImage = hero?.querySelector('.woven-cover-art img');
  if (!hero || !trigger || !stage || !cover) return;
  const copy = hero.querySelector('#hero-copy');
  const nameLines = [...(copy?.querySelectorAll('h1 > *') || [])];
  const kicker = copy?.querySelector('.hero-kicker');
  const invite = copy?.querySelector('.hero-invite');
  const date = copy?.querySelector('.hero-date');
  const place = copy?.querySelector('.hero-place');
  const guide = hero.querySelector('.hero-scroll');
  const shadow = hero.querySelector('.keepsake-page-shadow');
  const light = hero.querySelector('.book-cover-light');
  const viewport = window.visualViewport;
  const preference = window.EverafterKeepsake.motionPreference();
  const timing = Object.freeze({ start: 1750, liftStart: 1750, turnStart: 1950, turnEnd: 8200,
    namesStart: 10000, namesEnd: 12100, dateStart: 10900, dateEnd: 12200, end: 12250,
    playbackRate: 1.5, actualDuration: 7000 });
  const gated = [...document.querySelectorAll('#invitation > section:not(#opening), #invitation > footer')];
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => n * n * (3 - 2 * n);
  const progress = (t, a, b) => smooth(clamp((t - a) / (b - a)));
  let phase = 'closed';
  let elapsed = 0;
  let clock = null;
  let frame = 0;
  let sceneHeight = 0;
  let keyboardOpening = false;
  let namesExposed = false;
  let disposed = false;
  let onScreen = true;
  let observer;
  let resolveFinished;
  const finished = new Promise(resolve => { resolveFinished = resolve; });
  const conceal = element => {
    if (!element) return;
    element.inert = true;
    element.setAttribute('aria-hidden', 'true');
  };
  const expose = element => {
    if (!element) return;
    element.inert = false;
    element.removeAttribute('aria-hidden');
  };
  function releasePage() {
    document.documentElement.classList.remove('opening-locked');
    gated.forEach(section => {
      expose(section);
      section.removeAttribute('data-opening-gated');
    });
  }
  function syncSize() {
    if (disposed) return;
    sceneHeight = Math.max(1, Math.round((viewport?.height || innerHeight) * 100) / 100);
    hero.style.setProperty('--scene-height', `${sceneHeight}px`);
    if (coverImage?.currentSrc) stage.style.setProperty('--woven-cover-image', `url("${coverImage.currentSrc}")`);
    stage.classList.toggle('framed-cover', !!coverImage?.currentSrc);
    stage.dataset.coverArtMode = coverImage?.currentSrc.includes('wide-v2') ? 'wide' : 'portrait';
    stage.style.perspective = `${Math.max(1100, hero.clientWidth * 3.6)}px`;
  }
  function reveal(element, time, start, end, distance = 6) {
    if (!element) return;
    const p = progress(time, start, end);
    element.style.opacity = `${p}`;
    element.style.transform = `translate3d(0,${distance * (1 - p)}px,0)`;
  }
  function exposeNames() {
    if (namesExposed) return;
    namesExposed = true;
    expose(copy);
    if (keyboardOpening && !document.hidden && onScreen &&
      (document.activeElement === trigger || document.activeElement === document.body)) {
      copy?.setAttribute('tabindex', '-1');
      copy?.focus({ preventScroll: true });
    }
  }
  function paint(time) {
    elapsed = Math.max(0, Math.min(timing.end, time));
    const turn = progress(elapsed, timing.turnStart, timing.turnEnd);
    const lift = Math.sin(Math.PI * progress(elapsed, timing.liftStart, 3850));
    // The fore-edge rises into perspective, then travels across the left spine.
    // A single rigid cover makes the mechanism visibly different from drapery.
    cover.style.transform = `translate3d(0,0,${lift * 6}px) rotateY(${-112 * turn}deg)`;
    cover.classList.toggle('is-back-facing', 112 * turn > 90);
    cover.style.visibility = elapsed >= timing.turnEnd ? 'hidden' : 'visible';
    const shadowWeight = Math.sin(Math.PI * turn);
    if (shadow) {
      shadow.style.opacity = `${shadowWeight * .68}`;
      shadow.style.transform = `scaleX(${1 - turn * .88})`;
    }
    if (light) light.style.opacity = `${Math.sin(Math.PI * turn) * .48}`;
    window.WovenHero?.paint(elapsed);
    window.WovenCurtain?.paint(elapsed);
    if (copy) { copy.style.opacity = '1'; copy.style.transform = 'none'; }
    reveal(kicker, elapsed, 10000, 11600);
    const longNames = hero.classList.contains('hero-expanded') || document.body.classList.contains('has-long-names');
    const namesStart = timing.namesStart;
    const namesEnd = longNames ? 12150 : timing.namesEnd;
    nameLines.forEach((element, i) => reveal(element, elapsed,
      namesStart + i * 220, namesEnd - (nameLines.length - 1 - i) * 220, 8));
    reveal(invite, elapsed, 10500, 12150);
    reveal(date, elapsed, timing.dateStart, timing.dateEnd);
    reveal(place, elapsed, 11200, 12200);
    reveal(guide, elapsed, 11600, timing.end, 0);
    if (elapsed >= namesStart) exposeNames();
  }
  function finish(reason = 'manual') {
    if (disposed || phase === 'finished') return;
    phase = 'finished';
    elapsed = timing.end;
    window.WovenHero?.finish();
    window.WovenCurtain?.finish();
    cancelAnimationFrame(frame);
    frame = 0;
    clock?.cancel();
    stage.hidden = true;
    conceal(stage);
    trigger.disabled = true;
    trigger.setAttribute('aria-expanded', 'true');
    exposeNames();
    expose(guide);
    for (const el of [copy, ...nameLines, kicker, invite, date, place, guide]) {
      if (el) { el.style.opacity = '1'; el.style.transform = 'none'; }
    }
    hero.classList.remove('is-opening', 'book-gesture-running');
    hero.classList.add('is-open', 'opening-finished');
    hero.dataset.openingState = phase;
    syncSize();
    releasePage();
    observer?.disconnect();
    document.removeEventListener('visibilitychange', syncVisibility);
    resolveFinished({ reason });
    hero.dispatchEvent(new CustomEvent('woven:opened', { detail: { reason } }));
  }
  function loop() {
    frame = 0;
    if (phase !== 'opening' || disposed || document.hidden || !onScreen) return;
    const time = Number(clock?.currentTime) || 0;
    paint(timing.start + time);
    if (time >= timing.end - timing.start || clock?.playState === 'finished') finish('complete');
    else frame = requestAnimationFrame(loop);
  }
  function syncVisibility() {
    hero.classList.toggle('book-gesture-running', !disposed && phase === 'closed' && !document.hidden && onScreen && !preference.matches);
    if (phase !== 'opening' || disposed || !clock) return;
    if (document.hidden || !onScreen) {
      clock.pause();
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      clock.play();
      if (!frame) frame = requestAnimationFrame(loop);
    }
  }
  function start(event) {
    if (phase !== 'closed' || disposed) return false;
    keyboardOpening = event?.detail === 0;
    window.WovenCurtain?.begin();
    trigger.disabled = true;
    trigger.setAttribute('aria-expanded', 'true');
    if (preference.matches || typeof Animation === 'undefined' || typeof KeyframeEffect === 'undefined') {
      finish('reduced-or-unsupported');
      return true;
    }
    syncSize();
    phase = 'opening';
    hero.dataset.openingState = phase;
    hero.classList.add('is-opening');
    clock = new Animation(new KeyframeEffect(null, [], { duration: timing.end - timing.start, fill: 'both' }), document.timeline);
    // Start directly at the existing cover lift; the hinge and lettering cues
    // keep their physical path, followed by the curtain on the same seven-second clock.
    clock.playbackRate = timing.playbackRate;
    clock.onfinish = () => finish('complete');
    clock.currentTime = 0;
    paint(timing.start);
    syncVisibility();
    return true;
  }
  function activate(event) {
    try { return start(event); }
    catch { finish('animation-unavailable'); return false; }
  }
  const onPreferenceChange = () => {
    if (preference.matches && phase === 'opening') finish('reduced-motion-change');
    syncVisibility();
  };
  let pointer = null, suppressClick = false;
  function pointerDown(event) {
    if (phase !== 'closed' || event.isPrimary === false || event.button > 0) return;
    suppressClick = false;
    pointer = {id:event.pointerId, x:event.clientX, y:event.clientY, moved:false};
    try { trigger.setPointerCapture(event.pointerId); } catch {}
  }
  function pointerMove(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (Math.hypot(event.clientX-pointer.x, event.clientY-pointer.y) > 9) pointer.moved = true;
  }
  function pointerUp(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    const gesture = pointer; pointer = null;
    try { trigger.releasePointerCapture(event.pointerId); } catch {}
    const dx = event.clientX-gesture.x, dy = event.clientY-gesture.y;
    suppressClick = gesture.moved;
    const threshold = Math.min(80, Math.max(36, trigger.clientWidth * .12));
    if (gesture.moved && dx < -threshold && Math.abs(dx) > Math.abs(dy) * 1.3) activate({detail:1});
  }
  function pointerCancel() { if (pointer) { pointer = null; suppressClick = true; } }
  function click(event) {
    if (event.detail && suppressClick) { suppressClick = false; event.preventDefault(); return; }
    activate(event);
  }
  document.documentElement.classList.add('opening-locked');
  window.scrollTo(0, 0);
  gated.forEach(section => { conceal(section); section.setAttribute('data-opening-gated', ''); });
  conceal(copy);
  conceal(guide);
  hero.dataset.openingState = phase;
  syncSize();
  const bounds = hero.getBoundingClientRect();
  onScreen = bounds.bottom > 0 && bounds.top < innerHeight;
  observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    const entry = entries[0];
    onScreen = entry.isIntersecting && entry.intersectionRect.height > 1;
    syncVisibility();
  }, { threshold: [0, .01] }) : null;
  observer?.observe(hero);
  coverImage?.addEventListener('load', syncSize);
  window.addEventListener('resize', syncSize, { passive: true });
  viewport?.addEventListener('resize', syncSize, { passive: true });
  document.addEventListener('visibilitychange', syncVisibility);
  preference.addEventListener?.('change', onPreferenceChange);
  trigger.addEventListener('pointerdown', pointerDown);
  trigger.addEventListener('pointermove', pointerMove);
  trigger.addEventListener('pointerup', pointerUp);
  trigger.addEventListener('pointercancel', pointerCancel);
  trigger.addEventListener('lostpointercapture', pointerCancel);
  trigger.addEventListener('click', click);
  syncVisibility();
  const ready = Promise.resolve(true);
  window.WovenOpening = Object.freeze({ start: activate, finish, ready, finished, timing,
    getSnapshot: () => ({ phase, elapsed, actualElapsed: Math.max(0, (elapsed - timing.start) / timing.playbackRate),
      actualDuration: timing.actualDuration, playbackRate: timing.playbackRate,
      onScreen, hidden: document.hidden, sceneHeight,
      clockState: clock?.playState || null, framePending: !!frame, mechanism: 'single-book-cover' }),
    destroy: () => {
      if (disposed) return;
      finish('destroy');
      disposed = true;
      cancelAnimationFrame(frame);
      clock?.cancel();
      observer?.disconnect();
      trigger.removeEventListener('pointerdown', pointerDown);
      trigger.removeEventListener('pointermove', pointerMove);
      trigger.removeEventListener('pointerup', pointerUp);
      trigger.removeEventListener('pointercancel', pointerCancel);
      trigger.removeEventListener('lostpointercapture', pointerCancel);
      trigger.removeEventListener('click', click);
      coverImage?.removeEventListener('load', syncSize);
      window.removeEventListener('resize', syncSize);
      viewport?.removeEventListener('resize', syncSize);
      document.removeEventListener('visibilitychange', syncVisibility);
      preference.removeEventListener?.('change', onPreferenceChange);
      releasePage();
    }
  });
  const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  if (params.has('builder') && params.get('intro') !== '1') params.set('skipIntro', '1');
  if (params.has('skipIntro') || params.has('cardPreview') || window.EverafterKeepsake.isStaticPreview() || !window.WeddingKeepsakeModel.models['woven-garden'].isSectionEnabled(window.__WEDDING_CONFIG__, 'opening')) finish('preview');
  clearTimeout(window.__wovenOpeningFallback);
  delete window.__wovenOpeningFallback;
})();
