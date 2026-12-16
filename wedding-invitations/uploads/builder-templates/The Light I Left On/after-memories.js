/* Physical objects respond to the visitor. Nothing changes route or captures scroll. */
(() => {
  'use strict';
  if (window.LightPersonalization.isCardPreview) return;
  const root = document.querySelector('[data-after-memories]');
  if (!root) return;
  const scenes = Array.from(root.querySelectorAll('[data-am-scene]'));
  const active = new Set();
  const reduced = window.LightPersonalization.motionPreference();
  const dialog = root.querySelector('[data-am-memory-dialog]');
  const held = root.querySelector('[data-am-memory-held]');
  const thought = root.querySelector('[data-am-memory-thought]');
  const detailTitle = root.querySelector('#am-memory-detail-title');
  const detailCopy = root.querySelector('[data-am-memory-detail]');
  const letter = root.querySelector('[data-am-letter]');
  const promises = root.querySelector('[data-am-promises]');
  const room = root.querySelector('[data-am-evening]');
  const lamp = root.querySelector('[data-am-lamp]');
  const animations = new Set();
  const plans = root.querySelector('[data-am-scene="plans"]');
  const letterDesk = root.querySelector('.am-letter-desk');
  const arrivalObjects = Array.from(root.querySelectorAll('[data-am-arrival]'));
  const cueTargets = Array.from(root.querySelectorAll('[data-am-cue-watch]'));
  let arrivalObserver;
  const motion = {};
  const keepBeats = ['keepBeatOne', 'keepBeatTwo', 'keepBeatThree'].map(key => window.LightPersonalization.text(key));
  let keepBeat = -1;
  let letterSpace = 0;
  let letterObserver;
  const memories = {
    photo: { title: 'My favourite view.', copy: 'There are so many lovely things in this photograph. And still, my eyes go straight to you.' },
    receipt: { title: 'I kept the feeling.', copy: 'The food was lovely. But what I wanted a little more of was that evening, sitting across from you.' },
    flower: { title: 'A little lovely thing.', copy: 'If I saw this on a walk, you’re the person I’d want to show. I miss sharing the smallest things with you.' }
  };
  let frame = 0;
  let observer;
  let initialized = false;
  let sourceObject = null;
  let memory = null;
  let selectedWish = null;
  let warm = false;
  let closing = false;
  let generation = 0;

  function setBeat(index) {
    if (window.KeepsakeBox && !window.KeepsakeBox.isOpen()) return;
    if (index === keepBeat) return;
    keepBeat = index;
    const caption = root.querySelector('[data-am-keep-beat]');
    caption.dataset.lightWord = ['keepBeatOne', 'keepBeatTwo', 'keepBeatThree'][index];
    caption.textContent = keepBeats[index];
  }
  function reserveLetterSpace() {
    if (window.LetterWriting) return;
    if (!letter.open || !letter.offsetHeight) return;
    const height = Math.ceil(letter.offsetHeight);
    if (height > letterSpace) {
      letterSpace = height;
      letterDesk.style.setProperty('--am-letter-space', `${height}px`);
    }
  }
  function paint() {
    frame = 0;
    if (document.hidden) return;
    // These objects arrive once and then rest. Native document scrolling does
    // not measure or repaint the artwork; a tap supplies the next movement.
    active.forEach(scene => {
      const key = scene.dataset.amScene;
      if (key === 'keepsakes') {
        if (keepBeat < 0) setBeat(0);
        motion[key] = { progress: .5, cameraScale: 1, photoLift: 0, beat: keepBeat, layout: 'document' };
      } else if (key === 'letter') {
        motion[key] = { paperEntry: letterDesk.dataset.arrived === 'true' ? 1 : 0, backgroundY: 0, open: letter.open };
      } else if (key === 'plans') {
        motion[key] = { backgroundY: 0, world: selectedWish || 'walk', prints: Array.from(scene.querySelectorAll('[data-am-plan]'), entry => ({ wish: entry.dataset.amPlan, enter: entry.dataset.arrived === 'true' ? 1 : 0 })) };
      } else if (key === 'promises') {
        motion[key] = { backgroundY: 0, untied: Boolean(promises && promises.open) };
      } else if (key === 'ending') {
        motion[key] = { cameraScale: 1, arrived: room.dataset.arrived === 'true', warm };
      }
    });
  }
  function requestPaint() {
    if (!frame && !document.hidden && active.size) frame = requestAnimationFrame(paint);
  }
  function arrive(node) {
    if (node.dataset.arrived === 'true') return;
    node.dataset.arrived = 'true';
    if (!reduced.matches && !document.hidden) node.dataset.arriving = 'true';
    requestPaint();
  }
  function restArrival(node) { if (node) delete node.dataset.arriving; }
  function animate(node, keyframes, options) {
    if (reduced.matches || document.hidden || !node.animate) return Promise.resolve();
    const animation = node.animate(keyframes, options);
    animations.add(animation);
    return animation.finished.catch(() => {}).finally(() => {
      if (options.fill !== 'forwards') { animations.delete(animation); animation.cancel(); }
    });
  }
  function cancelMotion() {
    animations.forEach(animation => animation.cancel());
    animations.clear();
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function sourceTransform(button, destination) {
    const rect = button.getBoundingClientRect();
    const target = destination.getBoundingClientRect();
    let angle = 0;
    try {
      const matrix = new DOMMatrix(getComputedStyle(button).transform);
      angle = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
    } catch (_) {}
    // Include the scene camera/prop scale, so pickup still starts at the actual
    // photographic object while the native-scroll camera is approaching.
    const radians = angle * Math.PI / 180;
    const rotatedWidth = Math.abs(Math.cos(radians)) * button.offsetWidth + Math.abs(Math.sin(radians)) * button.offsetHeight;
    const visualScale = rect.width / Math.max(1, rotatedWidth);
    const scaleX = button.offsetWidth * visualScale / destination.offsetWidth;
    const scaleY = button.offsetHeight * visualScale / destination.offsetHeight;
    const dx = rect.left + rect.width / 2 - (target.left + target.width / 2);
    const dy = rect.top + rect.height / 2 - (target.top + target.height / 2);
    return `translate(${dx}px, ${dy}px) rotate(${angle}deg) scale(${scaleX}, ${scaleY})`;
  }
  async function openMemory(button) {
    if (window.KeepsakeBox && !window.KeepsakeBox.isOpen()) return;
    if (!button || sourceObject || !dialog || !dialog.showModal) return;
    const kind = button.dataset.amMemory;
    const base = memories[kind];
    const keys = { photo: ['memoryPhotoTitle', 'memoryPhotoBody'], receipt: ['memoryReceiptTitle', 'memoryReceiptBody'], flower: ['memoryFlowerTitle', 'memoryFlowerBody'] }[kind];
    const content = base && keys && { title: window.LightPersonalization.text(keys[0]), copy: window.LightPersonalization.text(keys[1]) };
    if (!content) return;
    const token = ++generation;
    sourceObject = button;
    memory = kind;
    button.dataset.amCueUsed = 'true';
    closing = false;
    held.dataset.kind = kind;
    // Only our authored decorative object is copied; no event handlers or IDs.
    held.replaceChildren(...Array.from(button.childNodes, node => node.cloneNode(true)));
    held.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    held.querySelectorAll('.am-tap-cue').forEach(node => node.remove());
    detailTitle.dataset.lightWord = keys[0];
    detailCopy.dataset.lightWord = keys[1];
    detailTitle.textContent = content.title;
    detailCopy.textContent = content.copy;
    dialog.showModal();
    dialog.scrollTop = 0;
    const start = sourceTransform(button, held);
    button.dataset.held = 'true';
    await Promise.all([
      animate(held, [{ transform: start }, { transform: 'translate(0,0) rotate(0) scale(1)' }], { duration: 680, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' }),
      animate(thought, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 420, delay: 300, easing: 'ease-out', fill: 'backwards' })
    ]);
    if (token === generation && dialog.open && !closing) detailTitle.focus({ preventScroll: true });
  }
  async function closeMemory(immediate = false, returnFocus = true) {
    if (!sourceObject || (closing && !immediate)) return;
    closing = true;
    const token = ++generation;
    cancelMotion();
    const button = sourceObject;
    if (!immediate && dialog.open) {
      const finish = sourceTransform(button, held);
      await Promise.all([
        animate(held, [{ transform: 'translate(0,0) rotate(0) scale(1)' }, { transform: finish }], { duration: 480, easing: 'cubic-bezier(.45,0,.7,.4)', fill: 'forwards' }),
        animate(thought, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' })
      ]);
    }
    if (token !== generation) return;
    cancelMotion();
    if (dialog.open) dialog.close();
    delete button.dataset.held;
    sourceObject = null;
    memory = null;
    closing = false;
    if (returnFocus && button.isConnected && button.getClientRects().length) button.focus({ preventScroll: true });
    setBeat(Math.min(2, root.querySelectorAll('[data-am-memory][data-am-cue-used]').length));
    requestPaint();
  }
  function chooseWish(button) {
    const key = button.dataset.amWish;
    button.dataset.amCueUsed = 'true';
    if (selectedWish === key) return;
    // Keep previously revealed paper space when choosing another photograph.
    // The document must not jump because a response above the finger closes.
    const previous = selectedWish && plans.querySelector(`[data-am-plan="${selectedWish}"]`);
    if (previous) previous.style.minHeight = `${Math.ceil(previous.offsetHeight)}px`;
    selectedWish = key;
    plans.dataset.wishWorld = key;
    if (motion.plans) motion.plans.world = key;
    root.querySelectorAll('[data-am-wish]').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
    root.querySelectorAll('[data-am-plan]').forEach(entry => entry.dataset.selected = String(entry.dataset.amPlan === key));
    root.querySelectorAll('[data-am-plan-response]').forEach(response => response.hidden = response.dataset.amPlanResponse !== key);
    const status = root.querySelector('[data-am-wish-status]');
    if (status) status.textContent = root.querySelector(`[data-am-plan-response="${key}"]`).textContent;
    if (window.PlansStory) window.PlansStory.select(button);
    requestPaint();
  }
  function toggleLamp() {
    lamp.dataset.amCueUsed = 'true';
    warm = !warm;
    room.dataset.warm = String(warm);
    lamp.setAttribute('aria-pressed', String(warm));
    lamp.setAttribute('aria-label', warm ? 'Turn off the lamp' : 'Turn on the lamp for a little warmth');
    root.querySelector('[data-am-lamp-cue]').textContent = warm ? 'a little warmer now.' : window.LightPersonalization.text('endingText2', 'Tap the lamp');
    root.querySelector('[data-am-lamp-response]').hidden = !warm;
    if (motion.ending) motion.ending.warm = warm;
  }
  function visibility() {
    root.dataset.motionPaused = String(document.hidden);
    if (document.hidden) {
      // Settle a held object in its readable pose rather than finishing a hidden animation.
      cancelMotion();
    } else requestPaint();
  }
  function motionPreference() {
    cancelMotion();
    if (reduced.matches) {
      arrivalObjects.forEach(restArrival);
      scenes.forEach(scene => scene.style.removeProperty('--am-progress'));
      delete letter.dataset.unfolding;
      if (promises) delete promises.dataset.untying;
    }
    requestPaint();
  }
  function reset() {
    closeMemory(true, false);
    cancelMotion();
    cueTargets.forEach(node => delete node.dataset.amCueUsed);
    arrivalObjects.forEach(node => {
      delete node.dataset.arrived;
      delete node.dataset.arriving;
      if (arrivalObserver) { arrivalObserver.unobserve(node); arrivalObserver.observe(node); }
    });
    if (window.KeepsakeBox) window.KeepsakeBox.reset();
    scenes.forEach(scene => scene.style.removeProperty('--am-progress'));
    selectedWish = null;
    plans.dataset.wishWorld = 'walk';
    letterSpace = 0;
    letterDesk.style.removeProperty('--am-letter-space');
    Object.keys(motion).forEach(key => delete motion[key]);
    keepBeat = -1;
    setBeat(0);
    root.querySelectorAll('[data-am-wish]').forEach(button => button.setAttribute('aria-pressed', 'false'));
    root.querySelectorAll('[data-am-plan]').forEach(entry => delete entry.dataset.selected);
    root.querySelectorAll('[data-am-plan]').forEach(entry => entry.style.removeProperty('min-height'));
    root.querySelectorAll('[data-am-plan-response]').forEach(response => response.hidden = true);
    root.querySelector('[data-am-wish-status]').textContent = '';
    if (window.PlansStory) window.PlansStory.reset();
    letter.open = false;
    if (window.LetterWriting) window.LetterWriting.reset();
    if (promises) {
      promises.open = false;
      delete promises.dataset.untying;
    }
    if (window.PromiseStory) window.PromiseStory.reset();
    delete letter.dataset.opened;
    delete letter.dataset.unfolding;
    warm = false;
    room.dataset.warm = 'false';
    lamp.setAttribute('aria-pressed', 'false');
    lamp.setAttribute('aria-label', 'Turn on the lamp for a little warmth');
    root.querySelector('[data-am-lamp-cue]').textContent = window.LightPersonalization.text('endingText2', 'Tap the lamp');
    root.querySelector('[data-am-lamp-response]').hidden = true;
    requestPaint();
  }
  function init() {
    if (initialized) return;
    initialized = true;
    root.classList.add('am-enhanced');
    root.addEventListener('animationend', event => {
      // Decorative artwork can arrive inside a stable touch target. A swipe
      // never cancels its arrival; an actual click below settles it immediately.
      if (event.animationName.startsWith('am-arrive-')) restArrival(event.target.closest('[data-am-arrival]'));
    });
    root.querySelectorAll('[data-am-wish],[data-am-lamp]').forEach(button => button.disabled = false);
    root.querySelectorAll('[data-am-memory]').forEach(button => button.disabled = Boolean(window.KeepsakeBox && !window.KeepsakeBox.isOpen()));
    root.addEventListener('keepsake:opened', () => { keepBeat = -1; setBeat(0); requestPaint(); });
    letter.open = false;
    if (promises) {
      promises.open = false;
      promises.addEventListener('toggle', () => {
        promises.querySelector('summary').setAttribute('aria-label', promises.open ? 'Fold these three little promises' : 'Untie these three little promises');
        if (promises.open) promises.querySelector('summary').dataset.amCueUsed = 'true';
        if (!window.PromiseStory) promises.dataset.untying = String(promises.open && !reduced.matches);
        requestPaint();
      });
      promises.addEventListener('animationend', event => {
        if (event.animationName === 'am-promise-last-settles') delete promises.dataset.untying;
      });
    }
    root.addEventListener('click', event => {
      restArrival(event.target.closest('[data-am-arrival]'));
      const button = event.target.closest('button');
      if (!button || !root.contains(button)) return;
      if (button.hasAttribute('data-am-memory')) openMemory(button);
      else if (button.hasAttribute('data-am-put-back')) closeMemory();
      else if (button.hasAttribute('data-am-wish')) chooseWish(button);
      else if (button.hasAttribute('data-am-lamp')) toggleLamp();
    });
    letter.addEventListener('toggle', () => {
      letter.querySelector('summary').setAttribute('aria-label', letter.open ? 'Fold this little letter' : 'Open this little letter');
      if (letter.open) letter.querySelector('summary').dataset.amCueUsed = 'true';
      letter.dataset.opened = String(letter.open);
      if (!window.LetterWriting) letter.dataset.unfolding = String(letter.open && !reduced.matches);
      reserveLetterSpace();
      requestPaint();
    });
    letter.addEventListener('animationend', event => {
      if (event.animationName === 'am-unfold-bottom') delete letter.dataset.unfolding;
    });
    if (!window.LetterWriting && 'ResizeObserver' in window) {
      letterObserver = new ResizeObserver(() => { reserveLetterSpace(); requestPaint(); });
      letterObserver.observe(letter);
    }
    if (!window.LetterWriting && document.fonts) document.fonts.ready.then(reserveLetterSpace);
    if (reduced.matches) setBeat(0);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeMemory();
    });
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            active.add(entry.target);
          }
          else active.delete(entry.target);
          entry.target.dataset.motionPaused = String(!entry.isIntersecting);
        });
        requestPaint();
      }, { rootMargin: '40px 0px', threshold: 0 });
      scenes.forEach(scene => observer.observe(scene));
      arrivalObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.target.hasAttribute('data-am-cue-watch')) {
            entry.target.dataset.amCueVisible = String(entry.isIntersecting);
            return;
          }
          entry.target.dataset.arrivalPaused = String(!entry.isIntersecting);
          if (entry.isIntersecting) {
            // Warm only the arriving object, not every distant photo in its
            // chapter. Other images keep the browser's native lazy loading.
            entry.target.querySelectorAll('img[loading="lazy"]').forEach(photo => { photo.loading = 'eager'; });
            arrive(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: .08 });
      arrivalObjects.forEach(node => arrivalObserver.observe(node));
      cueTargets.forEach(node => arrivalObserver.observe(node));
    } else {
      scenes.forEach(scene => active.add(scene));
      cueTargets.forEach(node => node.dataset.amCueVisible = 'true');
    }
    window.addEventListener('resize', requestPaint, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', () => {
      root.dataset.motionPaused = 'true';
      closeMemory(true, false);
      cancelMotion();
    });
    window.addEventListener('pageshow', visibility, { passive: true });
    if (reduced.addEventListener) reduced.addEventListener('change', motionPreference);
    else reduced.addListener(motionPreference);
    visibility();
  }
  window.AfterMemories = {
    init,
    replay: reset,
    closeMemory: () => closeMemory(true, false),
    getSnapshot() {
      return {
        initialized,
        scenes: scenes.map(scene => scene.dataset.amScene),
        visible: Array.from(active, scene => scene.dataset.amScene),
        reducedMotion: reduced.matches,
        framePending: Boolean(frame),
        nativeScroll: true,
        openMemory: memory,
        letterOpen: Boolean(letter.open),
        letterWriting: window.LetterWriting ? window.LetterWriting.getSnapshot() : null,
        promisesOpen: Boolean(promises && promises.open),
        promiseStory: window.PromiseStory ? window.PromiseStory.getSnapshot() : null,
        plansStory: window.PlansStory ? window.PlansStory.getSnapshot() : null,
        selectedWish,
        roomWarm: warm,
        activeAnimations: animations.size,
        choreography: JSON.parse(JSON.stringify(motion)),
        arrivals: arrivalObjects.map(node => ({ object: node.dataset.amArrival, arrived: node.dataset.arrived === 'true', moving: node.dataset.arriving === 'true' })),
        gestureCues: cueTargets.map(node => ({ target: node.dataset.amMemory || node.dataset.amWish || (node.hasAttribute('data-am-lamp') ? 'lamp' : node.classList.contains('am-letter-seal') ? 'letter' : 'ribbon'), used: node.dataset.amCueUsed === 'true', visible: node.dataset.amCueVisible === 'true' })),
        wishWorld: plans.dataset.wishWorld,
        reservedLetterHeight: letterSpace
      };
    }
  };
  init();
})();
