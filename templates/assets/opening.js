(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const body = document.body, world = $('[data-world]'), rig = $('[data-rig]');
  const carrier = $('[data-carrier]'), envelope = $('[data-envelope]');
  const envelopeRear = $('[data-envelope-rear]');
  const paper = $('[data-letter]'), strip = $('[data-strip]');
  const turner = $('[data-turner]'), flap = $('[data-flap]');
  const foldTop = $('[data-fold-top]'), foldMiddle = $('[data-fold-middle]'), foldBottom = $('[data-fold-bottom]');
  const foldShades = [...document.querySelectorAll('.fold-shade')];
  const objectGuide = $('[data-object-guide]');
  const collect = $('[data-collect]'), open = $('[data-open]');
  const skip = $('[data-skip]'), replay = $('[data-replay]');
  const guide = $('[data-guide]'), cue = $('[data-cue]'), status = $('[data-status]');
  const afterword = $('[data-afterword]');
  const portrait = window.MoonlitPortrait;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Set();
  let generation = 0, visible = true, geometry, gesture = null;
  let state = 'waiting';

  // Names are supplied only by the scoped builder/public content bridge.

  function measure() {
    // Layout is read only at the start of an action or a real resize.
    const worldRect = world.getBoundingClientRect(), rigRect = rig.getBoundingClientRect();
    const width = carrier.offsetWidth, height = carrier.offsetHeight;
    if (!paper.hidden) {
      foldMiddle.style.minHeight = '';
      foldMiddle.style.minHeight = Math.max(foldTop.offsetHeight, foldMiddle.offsetHeight, foldBottom.offsetHeight) + 'px';
    }
    const foldedTop = foldTop.offsetHeight, foldedMiddle = foldMiddle.offsetHeight;
    // All three hinges share one continuous paper grain, including after opening.
    paper.style.setProperty('--paper-height', paper.offsetHeight + 'px');
    paper.style.setProperty('--middle-grain-y', -foldedTop + 'px');
    paper.style.setProperty('--bottom-grain-y', -(foldedTop + foldedMiddle) + 'px');
    const top = rigRect.top - worldRect.top + carrier.offsetTop;
    const initialScale = rigRect.width * .70 / width;
    const scale = Math.min(worldRect.width * .79, 345) / width;
    const heldY = worldRect.height * .47 - top - height * scale / 2;
    // Reserve clear territory for controls and the short afterword on small screens.
    const readingScale = Math.min(worldRect.width * .86, 330) / (paper.offsetWidth || width * 1.06);
    // Reserve the final cloud above the artwork even on short phone screens.
    // This space exists throughout opening, so completion never jumps the page.
    const readingHeight = Math.max(worldRect.height, 620, paper.offsetHeight * readingScale + 270);
    const readingY = readingHeight * .45 - top - paper.offsetHeight * readingScale / 2;
    const dismissY = (readingHeight - top - readingY) / readingScale + height * .64 + 40;
    geometry = { width, height, initialScale, scale, heldY, readingScale, readingY, readingHeight, dismissY, foldedTop, foldedMiddle, lift: -height * initialScale * 1.04 };
    carrier.style.setProperty("--initial-scale", initialScale);
    return geometry;
  }
  const heldTransform = () => `translateY(${geometry.heldY}px) rotate(-2deg) scale(${geometry.scale})`;
  const readingTransform = () => `translateY(${geometry.readingY}px) rotate(0deg) scale(${geometry.readingScale})`;
  const paperTransform = () => "translateY(0px) rotateX(0deg)";
  const waitingTransform = () => `scale(${geometry.initialScale}) rotate(-5deg)`;

  function setState(next, announcement = '') {
    state = next;
    body.dataset.state = next;
    if (next === 'held') { turner.dataset.side = 'back'; turner.style.transform = 'rotateY(0deg)'; }
    if (announcement) status.textContent = announcement;
    collect.hidden = next !== 'waiting';
    open.hidden = !['held', 'opening'].includes(next);
    open.disabled = next !== 'held';
    guide.hidden = !['waiting', 'held'].includes(next);
    const portraitDone = portrait?.isFinished();
    skip.hidden = next === 'reading' && portraitDone;
    replay.hidden = next !== 'reading' || !portraitDone;
    afterword.hidden = next !== 'reading';
    objectGuide.hidden = !['waiting', 'held'].includes(next);
    const cueWord = next === 'held' ? 'openingHeld' : 'openingWaiting';
    const cueTitle = document.createElement('bdi');
    cueTitle.dataset.moonlitWord = cueWord;
    cueTitle.textContent = MoonlitContent.text(cueWord);
    const cueHint = document.createElement('span');
    const hintWord = next === 'held' ? 'openingHeldHint' : 'openingWaitingHint';
    cueHint.dataset.moonlitWord = hintWord;
    cueHint.textContent = MoonlitContent.text(hintWord);
    cue.replaceChildren(cueTitle, cueHint);
    placeGuide();
  }
  function placeGuide() {
    if (!['waiting', 'held'].includes(state)) return;
    const r = (state === 'waiting' ? collect : open).getBoundingClientRect();
    const w = world.getBoundingClientRect();
    const x = state === 'waiting' ? r.right - 34 : r.left + r.width / 2 - 13;
    const y = state === 'waiting' ? r.top + 22 : r.top + r.height / 2 - 21;
    objectGuide.style.left = Math.max(8, Math.min(w.width - 46, x - w.left)) + 'px';
    objectGuide.style.top = y - w.top + 'px';
    objectGuide.dataset.action = state === 'held' ? 'open' : 'collect';
  }
  function settleFolds() {
    foldTop.style.transform = foldBottom.style.transform = 'rotateX(0deg)';
    foldShades.forEach(node => { node.style.opacity = '0'; });
  }
  function updateMotion() {
    const asleep = document.hidden || !visible;
    body.classList.toggle('scene-asleep', asleep);
    body.classList.toggle('reduced-motion', reduce.matches);
    animations.forEach(animation => { if (asleep) animation.pause(); else animation.play(); });
    portrait?.setPaused(asleep);
    window.dispatchEvent(new CustomEvent('moonlit:motionchange', { detail: { paused: false, reduced: reduce.matches } }));
  }
  async function animate(node, frames, duration, token, easing = 'cubic-bezier(.22,.72,.2,1)') {
    if (token !== generation) return false;
    if (reduce.matches || !node.animate) { Object.assign(node.style, Object.fromEntries(Object.entries(frames[frames.length - 1]).filter(([key]) => !['offset', 'easing', 'composite'].includes(key)))); return true; }
    const animation = node.animate(frames, { duration, easing, fill: 'forwards' });
    animations.add(animation);
    if (document.hidden || !visible) animation.pause();
    try { await animation.finished; }
    catch { return false; }
    finally { animations.delete(animation); }
    if (token !== generation) { animation.cancel(); return false; }
    Object.assign(node.style, Object.fromEntries(Object.entries(frames[frames.length - 1]).filter(([key]) => !['offset', 'easing', 'composite'].includes(key))));
    animation.cancel();
    return true;
  }
  function cancel() {
    generation++;
    animations.forEach(animation => animation.cancel());
    animations.clear();
    body.classList.remove('is-dragging');
    if (gesture) { gesture.node.releasePointerCapture?.(gesture.id); gesture = null; }
  }
  function reading({ focus = true, instant = false } = {}) {
    if (body.classList.contains('story-active')) return;
    cancel();
    paper.hidden = false;
    settleFolds();
    setState('reading');
    measure();
    world.style.minHeight = geometry.readingHeight + 'px';
    carrier.style.zIndex = '10';
    carrier.style.transform = readingTransform();
    paper.style.transform = paperTransform();
    paper.style.opacity = '1';
    envelope.style.opacity = '0';
    envelopeRear.hidden = true;
    envelope.style.transform = 'translateY(80px) rotate(8deg)';
    setState('reading', 'The paper is open. A brush is painting a portrait, just for you.');
    portrait?.start({ instant: instant || reduce.matches });
    if (focus) $('#letter-title').focus({ preventScroll: true });
  }
  async function takeLetter({ keyboard = false } = {}) {
    if (state !== 'waiting') return;
    measure();
    const start = carrier.style.transform || waitingTransform();
    cancel();
    const token = generation;
    measure();
    setState('collecting', 'Your letter is on its way.');
    const lifted = `translateY(${geometry.lift}px) scale(${geometry.initialScale}) rotate(-6deg)`;
    if (!await animate(carrier, [{ transform: start }, { transform: lifted }], 1450, token)) return;
    carrier.style.zIndex = '10';
    // Turn the envelope as it approaches, without stopping for a separate flip.
    const turnover = async () => {
      if (!await animate(turner, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(0deg)', offset: .4 }, { transform: 'rotateY(90deg)' }], 1200, token, 'ease-in')) return false;
      turner.dataset.side = 'back';
      return animate(turner, [{ transform: 'rotateY(-90deg)' }, { transform: 'rotateY(0deg)' }], 950, token, 'ease-out');
    };
    const pickedUp = await Promise.all([
      animate(carrier, [{ transform: lifted }, { transform: heldTransform() }], 2150, token),
      turnover()
    ]);
    if (!pickedUp.every(Boolean) || token !== generation) return;
    setState('held', 'A letter, just for you. Tap the moon seal to open it.');
    if (keyboard) open.focus({ preventScroll: true });
  }
  async function openLetter() {
    if (state !== 'held') return;
    cancel();
    const token = generation;
    setState('opening', 'A little of my heart, on paper.');
    paper.hidden = false;
    envelopeRear.hidden = false;
    measure();
    foldTop.style.transform = 'translateZ(1px) rotateX(-179.8deg)';
    foldBottom.style.transform = 'translateZ(2px) rotateX(179.8deg)';
    const foldedScale = Math.min(1, (geometry.height - 22) / geometry.foldedMiddle);
    const tucked = `translateY(${11 - geometry.foldedTop * foldedScale}px) rotateX(0deg) scale(${foldedScale})`;
    paper.style.transform = tucked;
    paper.style.opacity = '1';
    if (!await animate(strip, [
      { transform: strip.style.transform || 'translate(0, 0) rotate(0deg)', opacity: '1' },
      { transform: 'translate(16px, 20px) rotate(18deg)', opacity: '0' }
    ], 650, token)) return;
    if (!await animate(flap, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], 1000, token)) return;
    // Once the flap is behind the mouth, the sheet must pass in FRONT of it.
    envelopeRear.classList.add('flap-open');
    flap.style.visibility = 'hidden';
    // First slide the folded sheet out of the mouth; only then release its folds.
    const extracted = `translateY(${11 - geometry.foldedTop * foldedScale - geometry.height}px) rotateX(0deg) scale(${foldedScale})`;
    if (!await animate(paper, [{ transform: tucked }, { transform: extracted }], 1450, token)) return;
    const arrived = await Promise.all([
      animate(carrier, [{ transform: carrier.style.transform }, { transform: readingTransform() }], 2400, token),
      animate(paper, [{ transform: extracted }, { transform: paperTransform() }], 2400, token),
      animate(envelope, [{ transform: 'translateY(0) translateZ(4px) rotate(0deg)', opacity: '1' }, { transform: `translateY(${geometry.dismissY}px) translateZ(4px) rotate(7deg)`, opacity: '1' }], 2400, token, 'cubic-bezier(.4,0,.65,1)'),
      animate(envelopeRear, [{ transform: 'translateY(0) translateZ(-2px) rotate(0deg)', opacity: '1' }, { transform: `translateY(${geometry.dismissY}px) translateZ(-2px) rotate(7deg)`, opacity: '1' }], 2400, token, 'cubic-bezier(.4,0,.65,1)'),
      animate(foldTop, [{ transform: 'translateZ(1px) rotateX(-179.8deg)' }, { transform: 'translateZ(1px) rotateX(-179.8deg)', offset: .35 }, { transform: 'translateZ(0px) rotateX(0deg)' }], 2400, token, 'ease-in-out'),
      animate(foldBottom, [{ transform: 'translateZ(2px) rotateX(179.8deg)' }, { transform: 'translateZ(2px) rotateX(179.8deg)', offset: .5 }, { transform: 'translateZ(0px) rotateX(0deg)' }], 2400, token, 'ease-in-out'),
      ...foldShades.map(node => animate(node, [{ opacity: '.22' }, { opacity: '.22', offset: .35 }, { opacity: '0' }], 2400, token))
    ]);
    if (!arrived.every(Boolean) || token !== generation) return;
    reading();
  }
  function reset(event) {
    portrait?.reset();
    cancel();
    [carrier, envelope, envelopeRear, paper, strip, turner, flap, foldTop, foldMiddle, foldBottom, ...foldShades].forEach(node => node.removeAttribute('style'));
    envelopeRear.hidden = true;
    envelopeRear.classList.remove('flap-open');
    turner.dataset.side = 'front';
    paper.hidden = true;
    world.style.removeProperty('min-height');
    setState('waiting', 'A letter is waiting for you.');
    measure();
    if (event?.detail === 0) collect.focus({ preventScroll: true });
  }

  function draggable(node, direction, activate) {
    let suppressClick = false;
    node.addEventListener('click', event => {
      if (suppressClick && event.detail !== 0) { suppressClick = false; event.preventDefault(); return; }
      suppressClick = false;
      activate({ keyboard: event.detail === 0 });
    });
    node.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      if (direction === 'up' && state !== 'waiting' || direction === 'right' && state !== 'held') return;
      suppressClick = false;
      body.classList.add('is-dragging');
      measure();
      gesture = { node, id: event.pointerId, x: event.clientX, y: event.clientY, distance: 0, moved: false, original: direction === 'up' ? carrier.style.transform : strip.style.transform };
      node.setPointerCapture(event.pointerId);
    });
    node.addEventListener('pointermove', event => {
      if (!gesture || gesture.node !== node || gesture.id !== event.pointerId) return;
      const distance = direction === 'up' ? gesture.y - event.clientY : event.clientX - gesture.x;
      gesture.distance = Math.max(0, Math.min(90, distance));
      gesture.moved ||= Math.abs(distance) > 7;
      if (direction === 'up') carrier.style.transform = `translateY(${-gesture.distance}px) scale(${geometry.initialScale}) rotate(-5deg)`;
      else strip.style.transform = `translateX(${gesture.distance / geometry.scale}px) rotate(${gesture.distance * .035}deg)`;
    });
    function release(event, cancelled = false) {
      if (!gesture || gesture.node !== node || gesture.id !== event.pointerId) return;
      const saved = gesture; gesture = null;
      body.classList.remove('is-dragging');
      node.releasePointerCapture?.(event.pointerId);
      suppressClick = saved.moved || cancelled;
      if (!cancelled && saved.distance > 30) activate();
      else if (saved.moved || cancelled) {
        const target = direction === 'up' ? carrier : strip;
        animate(target, [{ transform: target.style.transform }, { transform: saved.original || (direction === 'up' ? waitingTransform() : 'translateX(0)') }], 250, generation);
      }
    }
    node.addEventListener('pointerup', event => release(event));
    node.addEventListener('pointercancel', event => release(event, true));
    node.addEventListener('lostpointercapture', event => { if (gesture?.id === event.pointerId) release(event, true); });
  }
  draggable(collect, 'up', takeLetter);
  draggable(open, 'right', openLetter);
  window.addEventListener('moonlit:portraitphase', () => {
    if (state !== 'reading') return;
    skip.hidden = portrait.isFinished();
    replay.hidden = !portrait.isFinished();
  });
  skip.addEventListener('click', () => reading({ instant: true }));
  replay.addEventListener('click', reset);
  document.addEventListener('visibilitychange', updateMotion);
  window.addEventListener('pagehide', () => { visible = false; updateMotion(); });
  window.addEventListener('pageshow', () => { visible = true; updateMotion(); });
  const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; updateMotion(); }, { threshold: 0 });
  observer.observe(world);
  let lastWidth = world.clientWidth, lastHeight = world.clientHeight;
  new ResizeObserver(() => {
    if (body.classList.contains('story-active')) return;
    if (world.clientWidth === lastWidth && world.clientHeight === lastHeight) return;
    lastWidth = world.clientWidth; lastHeight = world.clientHeight;
    // Settle an interrupted transition to a valid readable object after rotation.
    if (state === 'waiting') { measure(); placeGuide(); }
    else if (state === 'opening' || state === 'reading') reading({ focus: false });
    else if (state === 'held' || state === 'collecting') {
      cancel(); measure(); carrier.style.zIndex = '10'; carrier.style.transform = heldTransform(); setState('held');
    }
  }).observe(world);
  document.fonts.ready.then(() => { if (state === 'reading') reading({ focus: false }); });
  reduce.addEventListener('change', () => {
    updateMotion();
    if (state === 'opening') reading({ focus: false });
    if (state === 'reading' && reduce.matches) portrait?.finish();
    else if (state === 'collecting') { cancel(); measure(); carrier.style.zIndex = '10'; carrier.style.transform = heldTransform(); setState('held'); }
  });
  measure();
  setState('waiting');
  updateMotion();
})();
