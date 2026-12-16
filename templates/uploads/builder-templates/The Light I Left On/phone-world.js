(() => {
  'use strict';
  if (window.LightPersonalization.isCardPreview) return;
  const root = document.querySelector('[data-phone-world]');
  if (!root) return;

  const one = (selector) => root.querySelector(selector);
  const all = (selector) => Array.from(root.querySelectorAll(selector));
  const app = one('[data-pw-app]');
  const wakeButton = one('[data-pw-wake]');
  const views = all('[data-pw-view]');
  const launchers = all('[data-pw-launch]');
  const stage = one('[data-pw-stage]');
  const tableTrack = one('[data-pw-table-track]');
  const device = one('[data-pw-device]');
  const screen = one('[data-pw-screen]');
  const reduced = window.LightPersonalization.motionPreference();
  const names = { to: '', from: '' };
  let active = false;
  let awake = false;
  let state = 'closed';
  let view = 'home';
  let raf = 0;
  let pageSuspended = false;
  let approachProgress = 0;
  let scrollApproach = 0;
  let readingDistance = false;
  let deviceScale = 1;
  let flowWidth = 0;
  let flowHeight = 0;
  let flowLayoutDirty = true;
  let flowGeometry = null;
  let flowSizePending = false;
  const dataset = (key, value) => { value = String(value); if (root.dataset[key] !== value) root.dataset[key] = value; };
  const style = (key, value) => { if (root.style.getPropertyValue(key) !== value) root.style.setProperty(key, value); };
  let lastFlowPaint = '';
  let bridgeEnabled = false;
  let bridgeProgress = 0;
  let bridgeFixed = false;
  let bridgeOffset = 0;
  let onscreen = false;
  const visited = { notes: false, date: false };
  const savedScroll = { note: 0, date: 0 };
  let imagesPrepared = false;
  let cinematic = false;
  let pose = null;
  let poseValid = false;
  let interactive = true;
  let guidance = '';
  let cueVisible = true;
  let arrivalPlayed = false;
  let routeGeneration = 0;
  let routeOrigin = '50% 72%';
  const routeAnimations = new Set();
  const arrivalAnimations = new Set();
  const glint = one('[data-pw-glint]');

  const emit = (name, detail = {}) => document.dispatchEvent(new CustomEvent(`phone-world:${name}`, { detail }));
  const safeName = (value, fallback) => {
    if (typeof value !== 'string') return fallback;
    const clean = value.replace(/[\u0000-\u001f\u007f]/g, '').trim();
    return clean;
  };
  const focus = (element) => {
    if (!element || !element.isConnected || !active) return;
    element.focus({ preventScroll: true });
  };
  const setState = (value) => {
    state = value;
    root.dataset.phoneState = value;
  };

  function configure(values = {}) {
    if (!values || typeof values !== 'object') return { ...names };
    if (Object.prototype.hasOwnProperty.call(values, 'to')) names.to = safeName(values.to, '');
    if (Object.prototype.hasOwnProperty.call(values, 'from')) names.from = safeName(values.from, '');
    all('[data-to]').forEach((node) => { node.textContent = names.to; });
    all('[data-from]').forEach((node) => { node.textContent = names.from; });
    return { ...names };
  }

  const clamp = (value) => Math.min(1, Math.max(0, Number(value) || 0));
  const canReachPhone = () => active && (cinematic ? poseValid && interactive && onscreen : !bridgeEnabled || bridgeProgress >= .65);
  const canInteract = () => awake && canReachPhone();

  function syncInteraction() {
    const reachable = canReachPhone();
    const enabled = reachable && awake;
    dataset('phoneInteractive', reachable);
    if (app.inert !== !enabled) app.inert = !enabled;
    if (enabled && app.hasAttribute('aria-hidden')) app.removeAttribute('aria-hidden');
    else if (!enabled && app.getAttribute('aria-hidden') !== 'true') app.setAttribute('aria-hidden', 'true');
    if (wakeButton) {
      const disabled = !reachable || awake;
      if (wakeButton.disabled !== disabled) wakeButton.disabled = disabled;
    }
    syncCueMotion();
  }

  function syncCueMotion() {
    const arrived = !bridgeEnabled || bridgeProgress >= 1;
    dataset('wakeCueActive', arrived && !awake && canReachPhone() && canPaint() && onscreen && cueVisible && !reduced.matches);
    dataset('cuesActive', arrived && canInteract() && canPaint() && onscreen && cueVisible && view === 'home' && !reduced.matches);
    dataset('photosActive', arrived && canPaint() && onscreen && cueVisible && !reduced.matches);
  }

  // Map the real screen plane to all four native corners. CSS matrix3d uses
  // column-major coefficients; the perspective divide keeps the far phone
  // attached to the table, instead of merely shrinking a front-facing card.
  function screenTransform(corners, width, height) {
    const source = [[0, 0], [width, 0], [width, height], [0, height]];
    const rows = [];
    source.forEach(([x, y], index) => {
      const { x: u, y: v } = corners[index];
      rows.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
      rows.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
    });
    for (let column = 0; column < 8; column++) {
      let pivot = column;
      for (let row = column + 1; row < 8; row++) {
        if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
      }
      if (Math.abs(rows[pivot][column]) < 1e-10) return null;
      [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
      const divisor = rows[column][column];
      for (let n = column; n < 9; n++) rows[column][n] /= divisor;
      for (let row = 0; row < 8; row++) {
        if (row === column) continue;
        const factor = rows[row][column];
        for (let n = column; n < 9; n++) rows[row][n] -= factor * rows[column][n];
      }
    }
    const [a, b, c, d, e, f, g, h] = rows.map((row) => row[8]);
    if (![a, b, c, d, e, f, g, h].every(Number.isFinite)) return null;
    // At reading distance an affine matrix avoids unnecessary 3D text layers.
    if (Math.abs(g) < 1e-10 && Math.abs(h) < 1e-10) return `matrix(${a},${d},${b},${e},${c},${f})`;
    return `matrix3d(${a},${d},0,${g},${b},${e},0,${h},0,0,1,0,${c},${f},0,1)`;
  }

  function paintPose() {
    if (!cinematic) return;
    poseValid = false;
    if (pose) {
      const width = Number(pose.screenSize?.width);
      const height = Number(pose.screenSize?.height);
      let corners = pose.screenCorners;
      if (Array.isArray(corners) && corners.length === 4 && width > 0 && height > 0) {
        corners = corners.map((point) => ({ x: Number(point.x), y: Number(point.y) }));
        if (corners.every((point) => Number.isFinite(point.x) && Number.isFinite(point.y))) {
          if (pose.coordinateSpace !== 'stage') {
            const bounds = stage.getBoundingClientRect();
            const scaleX = bounds.width ? stage.clientWidth / bounds.width : 1;
            const scaleY = bounds.height ? stage.clientHeight / bounds.height : 1;
            corners = corners.map((point) => ({ x: (point.x - bounds.left) * scaleX, y: (point.y - bounds.top) * scaleY }));
          }
          const transform = screenTransform(corners, width, height);
          if (transform) {
            poseValid = true;
            root.style.setProperty('--pw-projected-w', `${width}px`);
            root.style.setProperty('--pw-projected-h', `${height}px`);
            root.style.setProperty('--pw-screen-radius', `${width * .075}px`);
            root.dataset.phoneCompact = String(width < 260 || height < 520);
            device.style.transform = transform;
          }
        }
      }
      approachProgress = clamp(pose.progress);
      onscreen = pose.visible !== false && poseValid;
      // The journey owns arrival readiness. A second local scroll threshold
      // would leave a visually arrived screen inert after the journey enables it.
      interactive = pose.interactive === true;
    } else {
      onscreen = false;
      interactive = false;
    }
    root.dataset.phonePose = poseValid && onscreen ? 'ready' : 'pending';
    root.dataset.phoneDistance = interactive ? 'near' : 'away';
    syncInteraction();
    updateGuidance();
  }

  function setCinematic(enabled = true) {
    cinematic = Boolean(enabled);
    root.dataset.phoneMode = cinematic ? 'cinematic' : 'flow';
    cancelFrame();
    if (cinematic) paintPose();
    else {
      device.style.removeProperty('transform');
      delete root.dataset.phonePose;
      delete root.dataset.phoneCompact;
      flowWidth = 0;
      flowHeight = 0;
      flowLayoutDirty = true;
      lastFlowPaint = '';
      interactive = true;
      syncInteraction();
      updateGuidance();
      requestApproach();
    }
    return getSnapshot();
  }

  function setApproach(values = {}) {
    if (!values || typeof values !== 'object') return getSnapshot();
    pose = {
      progress: values.progress,
      screenSize: values.screenSize ? { ...values.screenSize } : pose?.screenSize,
      screenCorners: Array.isArray(values.screenCorners) ? values.screenCorners.map((point) => ({ x: point.x, y: point.y })) : pose?.screenCorners,
      coordinateSpace: values.coordinateSpace || pose?.coordinateSpace || 'viewport',
      interactive: values.interactive === true,
      visible: values.visible !== false
    };
    if (!cinematic) setCinematic(true);
    else paintPose();
    return getSnapshot();
  }

  // The table stays in its own chapter. For the short album departure its
  // existing visual layer occupies the same viewport coordinates, then joins
  // the chapter's ordinary sticky runway without reparenting or a second phone.
  function setBridge(values = {}) {
    const enabled = values.enabled === true;
    if (enabled !== bridgeEnabled) flowLayoutDirty = true;
    bridgeEnabled = enabled;
    bridgeProgress = bridgeEnabled ? clamp(values.progress) : 0;
    bridgeFixed = bridgeEnabled && values.fixed === true;
    bridgeOffset = bridgeFixed && Number.isFinite(values.offset) ? Math.max(0, values.offset) : 0;
    dataset('phoneBridge', bridgeEnabled);
    dataset('bridgeFixed', bridgeFixed);
    dataset('bridgeSettled', bridgeProgress >= 1);
    style('--pw-bridge-offset', `${bridgeOffset.toFixed(3)}px`);
    if (bridgeEnabled && bridgeProgress < 1 && arrivalAnimations.size) finishArrival();
    syncInteraction();
    // Journey has already measured both scenes before writing this frame.
    // It owns bridge scrolling; the phone has no competing scroll callback.
    if (bridgeEnabled) cancelFrame();
    if (canPaint()) updateApproach(values.scrollY);
    return { enabled: bridgeEnabled, progress: bridgeProgress, fixed: bridgeFixed };
  }

  function paintApproach(progress) {
    scrollApproach = clamp(progress);
    approachProgress = bridgeEnabled || readingDistance || reduced.matches ? 1 : scrollApproach;
    const paintKey = `${approachProgress.toFixed(5)}:${readingDistance}`;
    if (paintKey === lastFlowPaint) return;
    lastFlowPaint = paintKey;
    const eased = approachProgress * approachProgress * (3 - 2 * approachProgress);
    deviceScale = 1;
    dataset('phoneDistance', approachProgress >= 1 ? 'near' : 'away');
    dataset('readingDistance', readingDistance);
    style('--pw-tip-x', `${6 * (1 - eased)}deg`);
    style('--pw-tip-y', `${-2 * (1 - eased)}deg`);
    style('--pw-tilt', `${-3 * (1 - eased)}deg`);
    style('--pw-device-lift', `${24 * (1 - eased)}px`);
    style('--pw-contact-opacity', (.26 - .06 * eased).toFixed(4));
  }

  function measureLayout() {
    // Read-only phase. These dimensions do not change when the fixed scene
    // joins its sticky track, or when a transform brings the phone closer.
    if (!flowLayoutDirty || !active || cinematic) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width <= 0 || height <= 0) return;
    const track = tableTrack || stage;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const trackHeight = track.clientHeight;
    flowGeometry = { top, width, height, trackHeight };
    const layout = window.LightSceneLayout.phone(width, height);
    const nextWidth = layout.width;
    const nextHeight = layout.height;
    flowSizePending = flowSizePending || nextWidth !== flowWidth || nextHeight !== flowHeight;
    flowWidth = nextWidth;
    flowHeight = nextHeight;
    flowLayoutDirty = false;
  }

  function sizeFlowDevice() {
    if (!flowSizePending) return;
    flowSizePending = false;
    style('--pw-device-w', `${flowWidth}px`);
    style('--pw-device-h', `${flowHeight}px`);
    dataset('phoneCompact', flowWidth <= 280 || flowHeight < 560);
  }

  function cancelFrame() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function canPaint() {
    return active && !document.hidden && document.visibilityState !== 'hidden' && !pageSuspended;
  }

  function requestApproach() {
    if (!cinematic && !bridgeEnabled && canPaint() && cueVisible && !raf) raf = requestAnimationFrame(() => updateApproach());
  }

  function updateApproach(scrollY) {
    raf = 0;
    if (!canPaint()) return;
    if (cinematic) { paintPose(); return; }
    measureLayout();
    if (!flowGeometry) return;
    const y = Number.isFinite(scrollY) ? scrollY : window.scrollY;
    const geometry = flowGeometry;
    const trackTop = geometry.top - y;
    const viewportHeight = bridgeEnabled ? geometry.height : innerHeight;
    const ordinaryFlow = reduced.matches || viewportHeight < 500;
    const stageTop = bridgeEnabled && bridgeFixed
      ? bridgeOffset
      : ordinaryFlow ? trackTop : Math.min(Math.max(trackTop, 0), trackTop + geometry.trackHeight - geometry.height);
    onscreen = stageTop + geometry.height > 0 && stageTop < viewportHeight;
    sizeFlowDevice();
    syncCueMotion();
    if (!onscreen) { if (arrivalAnimations.size) finishArrival(); if (routeAnimations.size) finishRouteMotion(); return; }
    // During the bridge the phone rests flat on its table. Only the common
    // scene moves; there is no second tilt/zoom competing with the scroll.
    const progress = ordinaryFlow ? 1
      : bridgeEnabled ? (bridgeProgress - .20) / .65
        : (viewportHeight * .8 - trackTop) / (viewportHeight * .7);
    paintApproach(progress);
    welcomeArrival();
  }

  function animateOnce(node, frames, timing, collection) {
    if (!node || !node.animate || reduced.matches || !canPaint()) return null;
    const animation = node.animate(frames, { fill: 'none', ...timing });
    collection.add(animation);
    animation.finished.then(() => { if (collection !== routeAnimations) collection.delete(animation); }, () => { collection.delete(animation); });
    return animation;
  }

  function finishArrival() {
    arrivalAnimations.forEach(animation => animation.cancel());
    arrivalAnimations.clear();
  }

  function welcomeArrival() {
    if (!awake || arrivalPlayed || !onscreen || (bridgeEnabled && bridgeProgress < 1) || approachProgress < .82 || view !== 'home' || !canPaint()) return;
    arrivalPlayed = true;
    if (reduced.matches) return;
    // A single small response to arriving, then stillness. No idle animation
    // loop, particle field or scrolling measurements are needed.
    animateOnce(glint, [
      { transform: 'translateX(-150%) skewX(-18deg)', opacity: 0 },
      { offset: .35, opacity: .32 },
      { offset: .65, opacity: .22 },
      { transform: 'translateX(450%) skewX(-18deg)', opacity: 0 }
    ], { duration: 1100, easing: 'ease-in-out' }, arrivalAnimations);
    all('.pw-app-icon').forEach((icon, index) => {
      animateOnce(icon, [
        { transform: 'translateY(7px) scale(.96)', opacity: .78 },
        { transform: 'translateY(0) scale(1)', opacity: 1 }
      ], { duration: 620, delay: index * 80, easing: 'cubic-bezier(.18,.72,.25,1)', fill: 'backwards' }, arrivalAnimations);
    });
  }

  function finishRouteMotion() {
    routeGeneration++;
    routeAnimations.forEach(animation => animation.cancel());
    routeAnimations.clear();
    views.forEach(node => {
      node.classList.remove('is-leaving', 'is-arriving');
      node.style.removeProperty('transform-origin');
      node.removeAttribute('aria-hidden');
      node.inert = node.dataset.pwView !== view;
      node.hidden = node.dataset.pwView !== view;
    });
    delete root.dataset.viewTransition;
  }

  function launchOrigin(nextView) {
    // Read only on a deliberate home-screen tap, never in a scroll frame.
    const home = one('[data-pw-view="home"]');
    if (view !== 'home' || home.hidden) return routeOrigin;
    const button = one(`[data-pw-launch="${nextView === 'note' ? 'notes' : 'date'}"]`);
    const icon = button.querySelector('.pw-app-icon');
    const x = button.offsetLeft + icon.offsetLeft + icon.offsetWidth / 2;
    const y = button.offsetTop + icon.offsetTop + icon.offsetHeight / 2;
    return `${Math.min(100, Math.max(0, x / home.clientWidth * 100))}% ${Math.min(100, Math.max(0, y / home.clientHeight * 100))}%`;
  }

  function animateRoute(previous, next, direction, origin) {
    if (reduced.matches || !canPaint() || !next.animate) return;
    const generation = routeGeneration;
    root.dataset.viewTransition = direction;
    previous.hidden = false;
    previous.inert = true;
    previous.setAttribute('aria-hidden', 'true');
    previous.classList.add('is-leaving');
    next.classList.add('is-arriving');
    previous.style.transformOrigin = origin;
    next.style.transformOrigin = origin;
    const back = direction === 'back';
    const inward = direction === 'open';
    const easing = 'cubic-bezier(.19,.78,.24,1)';
    animateOnce(previous, back ? [
      { transform: 'scale(1)', opacity: 1 },
      { transform: 'scale(.18)', opacity: 0 }
    ] : [
      { transform: 'scale(1)', opacity: 1 },
      { transform: inward ? 'scale(.95)' : 'translateX(-12px)', opacity: 0 }
    ], { duration: back ? 300 : 230, easing, fill: 'forwards' }, routeAnimations);
    const incoming = animateOnce(next, back ? [
      { transform: 'scale(.96)', opacity: .4 },
      { transform: 'scale(1)', opacity: 1 }
    ] : inward ? [
      { transform: 'scale(.18)', opacity: .15 },
      { transform: 'scale(1)', opacity: 1 }
    ] : [
      { transform: 'translateX(18px)', opacity: .2 },
      { transform: 'translateX(0)', opacity: 1 }
    ], { duration: back ? 320 : inward ? 390 : 300, easing, fill: 'forwards' }, routeAnimations);
    if (incoming) incoming.finished.then(() => {
      if (generation === routeGeneration) finishRouteMotion();
    }, () => {});
    else finishRouteMotion();
  }

  function updateGuidance() {
    // Each optional app has its own quiet tap hint, dismissed after use.
    // Reading a memory never controls the visitor's ordinary document scroll.
    guidance = !awake ? 'Tap to wake' : view === 'home' ? 'Tap a little memory.' : '';
    one('[data-pw-guide]').textContent = view === 'home' ? 'Tap a little memory.' : '';
    root.dataset.phoneCue = !awake ? 'wake-phone' : view === 'home' ? 'choose-memory' : 'none';
    launchers.forEach(button => { button.dataset.memoryVisited = String(visited[button.dataset.pwLaunch]); });
    syncCueMotion();
  }

  function saveCurrentScroll() {
    if (view in savedScroll) savedScroll[view] = one(`[data-pw-scroll="${view}"]`).scrollTop;
  }

  function wake(event) {
    // The waking gesture ends here; it cannot click an app behind the glass.
    event.preventDefault();
    event.stopPropagation();
    if (awake || !canReachPhone() || !canPaint()) return;
    awake = true;
    dataset('phoneAwake', true);
    if (wakeButton) wakeButton.hidden = true;
    syncInteraction();
    updateGuidance();
    animateOnce(app, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }, arrivalAnimations);
    welcomeArrival();
    // A keyboard or screen-reader activation receives an obvious next focus.
    // Pointer users stay on the same screen without selecting either memory.
    if (event.detail === 0) focus(launchers[0]);
    emit('awake');
  }

  function prepareDateImages() {
    if (imagesPrepared) return;
    imagesPrepared = true;
    all('.pw-date img').forEach(picture => {
      picture.loading = 'eager';
      if (picture.decode) picture.decode().catch(() => {});
    });
  }

  function route(nextView, options = {}) {
    if (!canInteract() || nextView === view || !views.some((node) => node.dataset.pwView === nextView)) return;
    if (nextView === 'date') prepareDateImages();
    const previousView = view;
    finishRouteMotion();
    const origin = launchOrigin(nextView);
    if (view === 'home') routeOrigin = origin;
    finishArrival();arrivalPlayed = true;
    if (!cinematic) {
      // Opening a memory changes only its screen. It never snaps the table
      // to a new scroll position, including when tapped during arrival.
      readingDistance = true;
      paintApproach(scrollApproach);
    }
    saveCurrentScroll();
    setState('ready');
    view = nextView;
    if (view === 'note') visited.notes = true;
    if (view === 'date') visited.date = true;
    root.dataset.phoneView = view;
    app.dataset.view = view;
    views.forEach((node) => { node.hidden = node.dataset.pwView !== view; node.inert = node.dataset.pwView !== view; });
    if (view in savedScroll) one(`[data-pw-scroll="${view}"]`).scrollTop = savedScroll[view];
    updateGuidance();
    animateRoute(one(`[data-pw-view="${previousView}"]`), one(`[data-pw-view="${view}"]`), view === 'home' ? 'back' : previousView === 'home' ? 'open' : 'next', origin);
    if (options.focus !== false) {
      const target = view === 'home' ? one(`[data-pw-launch="${previousView === 'date' ? 'date' : 'notes'}"]`)
        : view === 'note' ? one('[data-pw-note-title]')
          : one(`[data-pw-view="${view}"] h2`);
      focus(target);
    }
    emit('view', { view, note: view === 'note' ? 'little' : null });
  }

  function rememberDate() {
    if (!canInteract() || state !== 'ready') return;
    // Only this explicit tap changes apps. Scroll and time never route.
    route('date');
  }

  function open() {
    if (active) {
      if (cinematic) paintPose();
      else syncInteraction();
      return getSnapshot();
    }
    active = true;
    root.hidden = false;
    awake = false;
    dataset('phoneAwake', false);
    if (wakeButton) wakeButton.hidden = false;
    root.dataset.phoneView = 'home';
    app.dataset.view = 'home';
    view = 'home';
    visited.notes = false;
    visited.date = false;
    arrivalPlayed = false;
    finishArrival();finishRouteMotion();
    readingDistance = false;
    flowLayoutDirty = true;
    flowGeometry = null;
    lastFlowPaint = '';
    savedScroll.note = 0;
    savedScroll.date = 0;
    views.forEach((node) => {
      const hidden = node.dataset.pwView !== 'home';
      node.hidden = hidden;
      node.inert = hidden;
    });
    syncInteraction();
    setState('ready');
    updateGuidance();
    if (!cinematic) paintApproach(0);
    updateApproach();
    emit('opened');
    return getSnapshot();
  }

  function close() {
    if (!active) return;
    saveCurrentScroll();
    finishRouteMotion();finishArrival();
    cancelFrame();
    active = false;
    awake = false;
    dataset('phoneAwake', false);
    root.hidden = true;
    app.inert = true;
    app.setAttribute('aria-hidden', 'true');
    if (wakeButton) { wakeButton.disabled = true; wakeButton.hidden = false; }
    setState('closed');
    onscreen = false;
    updateGuidance();
    emit('closed');
  }

  function getSnapshot() {
    return {
      active, awake, state, view, note: view === 'note' ? 'little' : null, modal: null,
      visible: onscreen, pageFlow: true,
      cinematic, interactive: canInteract(), poseValid,
      wakeInteractive: !awake && canReachPhone(),
      screenSize: cinematic && pose?.screenSize ? { ...pose.screenSize } : { width: screen.clientWidth, height: screen.clientHeight },
      coordinateSpace: cinematic ? pose?.coordinateSpace || null : null,
      approach: Number(approachProgress.toFixed(4)),
      scrollApproach: Number(scrollApproach.toFixed(4)),
      readingDistance,
      bridge: { enabled: bridgeEnabled, progress: bridgeProgress, fixed: bridgeFixed },
      deviceScale: cinematic ? 1 : Number(deviceScale.toFixed(4)),
      elapsed: null, animation: null, guidedApp: null, visited: { ...visited },
      guidance,
      photosActive: root.dataset.photosActive === 'true',
      arrivalPlayed, arrivalAnimating: arrivalAnimations.size > 0, viewAnimating: routeAnimations.size > 0,
      cue: root.dataset.phoneCue, cuesActive: root.dataset.cuesActive === 'true',
      wakeCueActive: root.dataset.wakeCueActive === 'true',
      dateImagesPrepared: imagesPrepared,
      reducedMotion: reduced.matches, names: { ...names },
      scroll: Object.fromEntries(Object.entries(savedScroll).map(([key, value]) => [key, view === key ? one(`[data-pw-scroll="${key}"]`).scrollTop : value]))
    };
  }

  launchers.forEach((button) => button.addEventListener('click', () => route(button.dataset.pwLaunch === 'notes' ? 'note' : 'date')));
  if (wakeButton) wakeButton.addEventListener('click', wake);
  all('[data-pw-home]').forEach((button) => button.addEventListener('click', () => route('home')));
  one('[data-pw-remember]').addEventListener('click', rememberDate);

  function resumeView() {
    syncCueMotion();
    if (!canPaint()) { cancelFrame();finishRouteMotion();finishArrival(); }
    else if (cinematic) paintPose();
    else requestApproach();
  }
  document.addEventListener('visibilitychange', resumeView);
  window.addEventListener('pagehide', () => { pageSuspended = true; resumeView(); });
  window.addEventListener('pageshow', () => { pageSuspended = false; resumeView(); });
  const flowResized = () => {
    flowLayoutDirty = true;
    if (bridgeEnabled) emit('layout');
    else requestApproach();
  };
  window.addEventListener('resize', () => {
    // ResizeObserver invalidates actual table/device geometry. Browser chrome
    // alone should not cause repeated layout measurements or phone resizing.
    if (!('ResizeObserver' in window)) flowResized();
    else requestApproach();
  }, { passive: true });
  window.addEventListener('scroll', requestApproach, { passive: true });
  if ('ResizeObserver' in window) { const observer = new ResizeObserver(flowResized); observer.observe(stage); if (tableTrack) observer.observe(tableTrack); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      cueVisible = entries[0].isIntersecting;
      syncCueMotion();
      requestApproach();
    }, { threshold: [0, .3, .75, 1] }).observe(stage);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(flowResized);
  const onReducedChange = () => { if (reduced.matches) { finishRouteMotion();finishArrival(); } syncCueMotion(); flowResized(); };
  if (reduced.addEventListener) reduced.addEventListener('change', onReducedChange);
  else reduced.addListener(onReducedChange);

  const params = new URLSearchParams(window.location.search);
  configure(window.LightPersonalization.getConfig());
  app.dataset.view = 'home';
  updateGuidance();
  function preview(nextView) {
    open(); awake = true; readingDistance = true;
    dataset('phoneAwake', true); if (wakeButton) wakeButton.hidden = true;
    finishArrival(); finishRouteMotion();
    view = nextView === 'date' ? 'date' : 'note';
    if (view === 'date') prepareDateImages();
    views.forEach(node => { node.hidden = node.dataset.pwView !== view; node.inert = node.hidden; });
    root.dataset.phoneView = view; app.dataset.view = view;
    syncInteraction(); updateGuidance();
  }
  window.PhoneWorld = Object.freeze({ open, close, getSnapshot, configure, setCinematic, setApproach, setBridge, measureLayout, preview });
})();
