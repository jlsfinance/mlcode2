/* A real filmed peacock leaves one feather; the same feather leads into night. */
(function (root) {
  'use strict';
  let current;
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const t = clamp(value); return t * t * t * (t * (t * 6 - 15) + 10); };
  const mix = (a, b, t) => a + (b - a) * t;
  const RELEASE_AT = 48 / 24, FLIGHT_END = 64 / 24, FLIGHT_WATCHDOG_MS = 6500;
  const FALL_MS = 4600, HOLD_MS = 750, APPROACH_MS = 4200;
  const LOOK_DOWN_MS = 1600, NIGHT_AT = 2600, CAMERA_DISTANCE = 8000;
  const IDLE_MIRROR = 3.625, IDLE_END = 7.2083333333, SETTLE_SECONDS = .36;
  const EATING_START = 58 / 24;

  function init(ctx = {}) {
    current?.destroy();
    const document = root.document;
    const get = id => document?.getElementById(id);
    const gate = ctx.gate || get('gate'), overlay = get('peacock-prelude');
    const ambient = get('prelude-ambient'), idle = get('prelude-idle'), film = get('prelude-flight');
    const peacock = get('prelude-peacock'), enter = get('gate-enter'), status = get('gate-status');
    const aperture = gate?.querySelector('.portal-aperture');
    const stage = gate?.querySelector('.portal-feather-stage');
    const reduced = ctx.reduced || root.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false };
    const listeners = [], styleValues = new Map();
    const now = () => root.performance?.now() ?? Date.now();
    let destroyed = false, suspended = false, phase = 'watching', portal = null, feeding = null, cinema = null;
    let raf = 0, lastTick = null, epoch = 0, ambientPending = false, idlePending = false, flightPending = false;
    let ambientFailed = false;
    let idleFailed = false, idleFinished = false, flightFinished = false, released = false, keyboardGesture = false;
    let departureRequested = false, waitingForFlight = false, flightFailed = false, warmWaitElapsed = 0;
    let feedElapsed = 0, settleElapsed = 0, flightElapsed = 0, fallElapsed = 0, holdElapsed = 0, approachElapsed = 0;
    let dimensions = { width: 1, height: 1 }, origin, landing, overhead, target;

    function on(node, event, handler) {
      node?.addEventListener?.(event, handler);
      listeners.push(() => node?.removeEventListener?.(event, handler));
    }
    function set(name, value) {
      const text = String(value);
      if (styleValues.get(name) === text) return;
      styleValues.set(name, text); gate?.style?.setProperty(name, text);
    }
    function say(message) { if (status) status.textContent = message; }
    function setPhase(value) { phase = value; if (gate) gate.dataset.preludePhase = value; }
    function visible() { return !destroyed && !suspended && !document?.hidden && !gate?.hidden && phase !== 'complete'; }
    function motionAllowed() { return visible() && !reduced.matches && !ctx.cardPreview && !ctx.skipIntro; }
    function ambientAllowed() { return motionAllowed() && !!feeding && !ambientFailed && !ambient?.ended && phase === 'offering'; }
    function idleAllowed() { return motionAllowed() && !idleFailed && !idleFinished && !idle?.ended && ['feeding', 'settling', 'watching'].includes(phase); }
    function flightAllowed() { return motionAllowed() && !flightFinished && ['departing', 'falling', 'landed'].includes(phase); }
    function lock(node, value) {
      if (!node) return;
      node.disabled = value;
      if (value) node.setAttribute?.('aria-disabled', 'true'); else node.removeAttribute?.('aria-disabled');
    }
    function stopFrames() {
      if (raf) root.cancelAnimationFrame(raf);
      raf = 0; lastTick = null;
    }
    function pauseMedia() {
      ++epoch; ambientPending = false; idlePending = false; flightPending = false;
      ambient?.pause(); idle?.pause(); film?.pause();
    }
    function prepare(media) {
      if (!media?.dataset.src) return false;
      media.muted = true; media.playsInline = true; media.preload = 'auto';
      if (!media.getAttribute('src')) { media.src = media.dataset.src; media.load(); }
      return true;
    }
    function decoded(media) { return Boolean(media) && !media.seeking && (typeof media.readyState !== 'number' || media.readyState >= 2); }
    function warmNextMedia() {
      if (!motionAllowed()) return;
      prepare(idle); prepare(film);
    }
    function sourcePoint(x, y) {
      const box = film?.getBoundingClientRect?.() || { left: 0, top: 0, width: dimensions.width, height: dimensions.height };
      const scale = Math.max(box.width / 720, box.height / 1280);
      return { x: box.left + (box.width - 720 * scale) / 2 + x * 720 * scale,
        y: box.top + (box.height - 1280 * scale) / 2 + y * 1280 * scale,
        scale };
    }
    function measure() {
      // Read the authored film plane, before our camera transform. Resizing in
      // mid-approach must not count that transform twice in the source mapping.
      set('--prelude-world-scale', 1); set('--prelude-world-x', '0px'); set('--prelude-world-y', '0px');
      dimensions = { width: Math.max(1, root.innerWidth || gate?.clientWidth || 1), height: Math.max(1, root.innerHeight || gate?.clientHeight || 1) };
      // At film frame 48 the bird has climbed out to the upper left, with
      // its trailing train still visible here. The feather follows that tail.
      origin = sourcePoint(205 / 720, 520 / 1280);
      // The eye is the shared registration point through the whole sequence.
      landing = { x: dimensions.width * .50, y: Math.min(dimensions.height * .88, sourcePoint(.50, .86).y),
        width: Math.max(115, Math.min(170, dimensions.height * .19, dimensions.width * .36)) };
      overhead = { x: dimensions.width * .50, y: dimensions.height * .39,
        width: Math.min(dimensions.height * .40, dimensions.width * .65) };
      const bounds = stage?.getBoundingClientRect?.();
      target = bounds?.width > 0 ? { x: bounds.left + bounds.width * .536, y: bounds.top + bounds.height * .275, width: bounds.width, height: bounds.height }
        : { x: dimensions.width * .5, y: dimensions.height * .385, width: Math.min(dimensions.height * .4, dimensions.width * .72) };
      // The photographed feather must never stretch as it enters the portal.
      target.height = target.width * 1.5;
      set('--prelude-focus-x', landing.x.toFixed(2) + 'px');
      set('--prelude-focus-y', landing.y.toFixed(2) + 'px');
      const birdStart = sourcePoint(.03, .46), birdEnd = sourcePoint(.98, .84);
      const left = Math.max(0, Math.min(dimensions.width, birdStart.x));
      const top = Math.max(0, Math.min(dimensions.height, birdStart.y));
      const right = Math.max(left, Math.min(dimensions.width, birdEnd.x));
      const bottom = Math.max(top, Math.min(dimensions.height, birdEnd.y));
      if (peacock?.style) {
        peacock.style.setProperty('left', left.toFixed(2) + 'px');
        peacock.style.setProperty('top', top.toFixed(2) + 'px');
        peacock.style.setProperty('width', (right - left).toFixed(2) + 'px');
        peacock.style.setProperty('height', (bottom - top).toFixed(2) + 'px');
      }
      feeding?.measure();
    }
    function apply() {
      const fallTime = clamp(fallElapsed / FALL_MS);
      const descent = clamp(fallTime / .91);
      const fall = descent * descent * (3 - 2 * descent);
      const falling = released && phase !== 'approaching' && phase !== 'portal';
      const startWidth = landing.width * .74;
      // Retain a little upward momentum from the departing bird, then let
      // the broad vane drift down through two unhurried changes of direction.
      const flutterEnvelope = Math.sin(Math.PI * descent);
      const flutter = Math.sin(fallTime * Math.PI * 3.5) * flutterEnvelope;
      const lift = Math.sin(Math.PI * clamp(fallTime / .20)) * Math.min(18, dimensions.height * .022);
      let x = mix(origin.x, landing.x, fall) + flutter * Math.min(28, dimensions.height * .032);
      let y = mix(origin.y, landing.y, fall) - lift;
      let width = mix(startWidth, landing.width, fall);
      let turn = mix(-50, -22, smooth(fallTime)) + flutter * 13;
      // The vane makes one small, damped settling movement before the camera
      // begins to rise, instead of freezing immediately at ground contact.
      const settle = clamp((fallTime - .86) / .14);
      let tip = mix(12, 56, smooth((fallTime - .62) / .29)) + flutter * 9 - Math.sin(settle * Math.PI) * 5;
      const lookDown = smooth(approachElapsed / LOOK_DOWN_MS);
      const push = smooth((approachElapsed - 1000) / (NIGHT_AT - 1000));
      const night = smooth((approachElapsed - NIGHT_AT) / (APPROACH_MS - NIGHT_AT));
      let cameraScale = 1, cameraX = 0, cameraY = 0;
      const cameraTip = 56 * (1 - lookDown);
      if (phase === 'approaching' || phase === 'portal') {
        // Floor, contact shadow and feather are children of ONE camera plane.
        // The feather stays at its landing point; only the camera moves.
        const overheadWidth = Math.min(overhead.width * (1 + .12 * push), target.width * .94);
        x = mix(mix(landing.x, overhead.x, lookDown), target.x, night);
        y = mix(mix(landing.y, overhead.y, lookDown), target.y, night);
        width = mix(mix(landing.width, overheadWidth, lookDown), target.width, night);
        cameraScale = width / landing.width;
        cameraX = x - landing.x; cameraY = y - landing.y;
        turn = mix(mix(-22, -8, lookDown), 0, night);
        tip = cameraTip;
      }
      const height = width * 1.5;
      const radians = cameraTip * Math.PI / 180;
      // Invert the shared perspective for the airborne eye anchor. At contact
      // this becomes exactly the fixed landing point, without a reparent/jump.
      const screenY = y - landing.y - cameraY;
      const localY = screenY * CAMERA_DISTANCE / (cameraScale * (CAMERA_DISTANCE * Math.cos(radians) + screenY * Math.sin(radians)));
      const depth = 1 - cameraScale * localY * Math.sin(radians) / CAMERA_DISTANCE;
      const localX = (x - landing.x - cameraX) * depth / cameraScale;
      const localWidth = width * depth / cameraScale;
      set('--prelude-camera-x', cameraX.toFixed(2) + 'px');
      set('--prelude-camera-y', cameraY.toFixed(2) + 'px');
      set('--prelude-camera-scale', cameraScale.toFixed(6));
      set('--prelude-camera-tip', cameraTip.toFixed(3) + 'deg');
      set('--prelude-camera-turn', mix(14 * lookDown, 22, night).toFixed(3) + 'deg');
      set('--prelude-camera-distance', CAMERA_DISTANCE + 'px');
      set('--prelude-local-x', (landing.x + localX).toFixed(2) + 'px');
      set('--prelude-local-y', (landing.y + localY).toFixed(2) + 'px');
      set('--prelude-feather-x', x.toFixed(2) + 'px');
      set('--prelude-feather-y', y.toFixed(2) + 'px');
      set('--prelude-feather-width', width.toFixed(2) + 'px');
      set('--prelude-feather-height', height.toFixed(2) + 'px');
      set('--prelude-feather-scale-x', (localWidth / 480).toFixed(6));
      set('--prelude-feather-scale-y', (localWidth / 480).toFixed(6));
      set('--prelude-feather-turn', turn.toFixed(3) + 'deg');
      set('--prelude-feather-local-turn', (falling || !released ? turn : -22).toFixed(3) + 'deg');
      set('--prelude-feather-tip', tip.toFixed(3) + 'deg');
      set('--prelude-feather-local-tip', (tip - cameraTip).toFixed(3) + 'deg');
      // Keep the released feather softly translucent, then let its detail
      // grow through the descent and finish clearing as the camera rises.
      const fallingOpacity = mix(.65, .92, smooth(fallTime));
      const featherOpacity = released ? mix(fallingOpacity, 1, lookDown) : 0;
      set('--prelude-feather-opacity', featherOpacity.toFixed(4));
      // The shadow belongs to the paving, not to the plane of the airborne
      // feather. It becomes visible and tightens only as the vane settles.
      const contact = falling ? smooth((fallTime - .60) / .34) : 1;
      const shadowScale = falling ? mix(1.12, 1, contact) : 1;
      set('--prelude-shadow-x', x.toFixed(2) + 'px');
      set('--prelude-shadow-y', (falling ? landing.y : y).toFixed(2) + 'px');
      set('--prelude-shadow-width', (width * shadowScale).toFixed(2) + 'px');
      set('--prelude-shadow-height', (height * shadowScale).toFixed(2) + 'px');
      set('--prelude-shadow-local-x', (landing.x + (falling ? x - landing.x : 0) + 1.5).toFixed(2) + 'px');
      set('--prelude-shadow-local-y', (landing.y + 2.5).toFixed(2) + 'px');
      const shadowLocalScale = (falling ? width : landing.width) * shadowScale / 480;
      set('--prelude-shadow-scale-x', shadowLocalScale.toFixed(6));
      set('--prelude-shadow-scale-y', shadowLocalScale.toFixed(6));
      set('--prelude-shadow-turn', turn.toFixed(3) + 'deg');
      set('--prelude-shadow-tip', (falling ? 56 : tip).toFixed(3) + 'deg');
      // Blur is authored in screen pixels, compensated for the image scale.
      set('--prelude-shadow-blur', ((1.8 + (1 - contact) * 8) / (shadowLocalScale * cameraScale)).toFixed(2) + 'px');
      set('--prelude-shadow-opacity', (contact * (1 - night) * featherOpacity).toFixed(4));
      // Keep daylight opaque until the overhead paving covers it completely;
      // otherwise two half-transparent plates leak the night palace too early.
      set('--prelude-day-opacity', (1 - smooth((approachElapsed - 600) / 100)).toFixed(4));
      set('--prelude-overhead-opacity', (smooth(approachElapsed / 600) * (1 - night)).toFixed(4));
      // The outgoing filmed plate follows the same dolly scale. Hand over to
      // the oversized ground plane before the pan could expose its boundary.
      set('--prelude-world-scale', cameraScale.toFixed(6));
      set('--prelude-world-x', cameraX.toFixed(2) + 'px');
      set('--prelude-world-y', cameraY.toFixed(2) + 'px');
      set('--prelude-night-progress', night.toFixed(4));
      set('--prelude-approach-ms', Math.round(approachElapsed));
      if (gate) gate.dataset.preludeShot = approachElapsed >= NIGHT_AT ? 'night' : approachElapsed >= LOOK_DOWN_MS ? 'overhead' : 'ground';
    }
    function schedule() {
      if (raf || !motionAllowed() || ['portal', 'offering'].includes(phase) || (phase === 'watching' && !waitingForFlight)) return;
      if (lastTick === null) lastTick = now();
      raf = root.requestAnimationFrame(frame);
    }
    function releaseFeather() {
      if (released || destroyed || !['departing', 'falling', 'landed'].includes(phase)) return;
      released = true; fallElapsed = 0; setPhase('falling');
      say('A single feather falls gently to the garden path.');
      apply(); schedule();
    }
    function endFlight(unavailable = false) {
      if (destroyed || flightFinished || !['departing', 'falling', 'landed'].includes(phase)) return;
      flightFinished = true; flightPending = false; film?.pause();
      if (unavailable) gate?.classList.add('prelude-empty', 'prelude-flight-unavailable');
      releaseFeather();
      schedule();
    }
    function showPortal(focus = true) {
      if (destroyed || phase === 'complete' || phase === 'portal') return;
      waitingForFlight = false;
      stopFrames(); pauseMedia(); feeding?.sync(false); feeding?.finish();
      cinema?.sync(false); cinema?.finish();
      approachElapsed = APPROACH_MS; released = true; setPhase('portal'); apply();
      if (overlay) overlay.hidden = true;
      if (aperture) aperture.inert = false;
      lock(enter, false); lock(peacock, true);
      portal = root.NeelanganFeatherPortal?.init(ctx) || null;
      say('Touch the feather to open the invitation.');
      if (focus && keyboardGesture) enter?.focus?.({ preventScroll: true });
    }
    function frame(stamp) {
      raf = 0;
      if (!motionAllowed()) { stopFrames(); return; }
      const delta = lastTick === null ? 0 : Math.max(0, stamp - lastTick);
      lastTick = stamp;
      if (waitingForFlight) {
        warmWaitElapsed += delta;
        if (decoded(film) || flightFailed || warmWaitElapsed >= 9000) {
          if (warmWaitElapsed >= 9000) flightFailed = true;
          waitingForFlight = false;
          if (flightFailed) beginFlight(); else settleForFlight();
        }
        schedule(); return;
      }
      if (phase === 'feeding') {
        feedElapsed += delta;
        feeding?.update(Number(idle?.currentTime) || 0);
        if (Number(idle?.currentTime) >= EATING_START || idle?.ended || feedElapsed >= 9000) completeFeeding(feedElapsed >= 9000);
      } else if (phase === 'settling') {
        settleElapsed += delta;
        if (Number(idle?.currentTime) >= IDLE_END || idle?.ended || settleElapsed >= 1000) beginFlight();
      } else if (['departing', 'falling', 'landed'].includes(phase)) {
        const wasFalling = phase === 'falling';
        flightElapsed += delta;
        if (!released && Number(film?.currentTime) >= RELEASE_AT) releaseFeather();
        if (!flightFinished && (film?.ended || Number(film?.currentTime) >= FLIGHT_END || flightElapsed >= FLIGHT_WATCHDOG_MS)) endFlight(flightElapsed >= FLIGHT_WATCHDOG_MS);
        if (phase === 'falling' && wasFalling) {
          fallElapsed = Math.min(FALL_MS, fallElapsed + delta);
          if (fallElapsed >= FALL_MS) { setPhase('landed'); holdElapsed = 0; }
        } else if (phase === 'landed' && flightFinished) {
          holdElapsed += delta;
          if (holdElapsed >= HOLD_MS) { setPhase('approaching'); approachElapsed = 0; say('Follow the feather as the view rises above it, then turns to moonlight.'); }
        }
      } else if (phase === 'approaching') {
        approachElapsed = Math.min(APPROACH_MS, approachElapsed + delta);
        if (approachElapsed >= APPROACH_MS) { showPortal(); return; }
      }
      apply(); schedule();
    }
    function unavailableIdle() {
      if (destroyed || !['offering', 'feeding', 'watching', 'settling'].includes(phase)) return;
      idleFailed = true; idlePending = false; idle?.pause();
      gate?.classList.remove('prelude-idle-playing');
      if (phase === 'feeding') completeFeeding(true);
      else if (phase === 'settling') beginFlight();
    }
    function unavailableAmbient() {
      if (destroyed || phase !== 'offering') return;
      ambientFailed = true; ambientPending = false; ambient?.pause();
      gate?.classList.remove('prelude-ambient-playing');
    }
    function continueAmbient() {
      if (!motionAllowed() || !ambient || ambientFailed || phase !== 'offering' || !feeding) return;
      ambientPending = false;
      try { ambient.currentTime = 0; } catch (_) { /* Keep the poster until a frame is ready. */ }
      playMedia(ambient, 'ambient');
    }
    function feedingStartTime() {
      if (!ambient || ambientFailed || !gate?.classList.contains('prelude-ambient-playing')) return 0;
      // The four-second ambient clip gently visits original frames 0–24
      // and returns. Continue feeding from that exact photographed pose.
      const frame = Math.min(95, Math.max(0, Math.floor(((Number(ambient.currentTime) || 0) % 4) * 24)));
      return Math.round(12 * (1 - Math.cos(2 * Math.PI * frame / 95))) / 24;
    }
    function feedingGesture(keyboard) {
      if (destroyed || phase !== 'offering' || !visible()) return;
      keyboardGesture = Boolean(keyboard);
      ctx.startMusic?.();
      warmNextMedia();
    }
    function beginFeeding() {
      if (destroyed || !feeding || phase !== 'offering' || !visible()) return;
      if (!motionAllowed()) { showPortal(); return; }
      const startTime = feedingStartTime();
      ambient?.pause(); ambientPending = false;
      setPhase('feeding'); feedElapsed = 0;
      say('The peacock is enjoying your offering.');
      if (idleFailed || !prepare(idle)) { completeFeeding(true); return; }
      idle.loop = true; idle.playbackRate = 1;
      try { if (Math.abs(Number(idle.currentTime) - startTime) > .001) idle.currentTime = startTime; } catch (_) { /* An unloaded film starts at zero. */ }
      playMedia(idle, 'idle'); schedule();
    }
    function completeFeeding(unavailable = false) {
      if (destroyed || !feeding || phase !== 'feeding') return;
      stopFrames();
      if (unavailable) { idleFinished = true; idle?.pause(); gate?.classList.remove('prelude-idle-playing'); }
      // Becoming tappable does not restart or replace the original footage.
      // Keep the full clip moving at natural speed through its matching upright seam.
      if (idle) { idle.loop = !unavailable; idle.playbackRate = 1; }
      feeding.update(Number(idle?.currentTime) || EATING_START); setPhase('watching'); feeding.complete();
      cinema?.watching();
      lock(peacock, false);
      say('Touch the peacock and follow the feather.');
      if (idleAllowed()) playMedia(idle, 'idle');
      if (keyboardGesture) peacock?.focus?.({ preventScroll: true });
    }
    function continueIdle() {
      // Native looping handles the normal seam. Recover only if a browser
      // delivers an ended event; never restart footage while the page is hidden.
      if (!motionAllowed() || !idle || idleFailed || idleFinished || !['feeding', 'watching'].includes(phase)) return;
      idlePending = false;
      if (phase === 'feeding') completeFeeding();
      idle.loop = true; idle.playbackRate = 1;
      try { idle.currentTime = 0; } catch (_) { /* Resume once metadata is ready. */ }
      playMedia(idle, 'idle');
    }
    function playMedia(media, kind) {
      const allowed = kind === 'ambient' ? ambientAllowed : kind === 'idle' ? idleAllowed : flightAllowed;
      const pending = kind === 'ambient' ? ambientPending : kind === 'idle' ? idlePending : flightPending;
      if (!media || !allowed() || pending || media.seeking || !media.paused) return;
      const token = epoch;
      if (kind === 'ambient') ambientPending = true; else if (kind === 'idle') idlePending = true; else flightPending = true;
      const failed = () => {
        if (destroyed || current !== api || token !== epoch || !allowed()) return;
        if (kind === 'ambient') unavailableAmbient(); else if (kind === 'idle') unavailableIdle(); else endFlight(true);
      };
      try {
        Promise.resolve(media.play()).then(() => {
          // A replay may reuse this element while an older play promise resolves.
          if (current !== api) return;
          if (token !== epoch) { if (!allowed()) media.pause(); return; }
          if (kind === 'ambient') ambientPending = false; else if (kind === 'idle') idlePending = false; else flightPending = false;
          if (!allowed()) media.pause();
        }).catch(failed);
      } catch (_) { failed(); }
    }
    function beginFlight() {
      if (destroyed || !['watching', 'settling'].includes(phase)) return;
      waitingForFlight = false;
      if (idle) idle.loop = false;
      pauseMedia(); feeding?.sync(false); setPhase('departing'); flightElapsed = 0; flightFinished = false;
      // Keep the settled idle frame visible until the first film frame is playing.
      if (flightFailed || !prepare(film)) { endFlight(true); return; }
      film.loop = false; film.playbackRate = 1;
      try { if (Number(film.currentTime) > .001) film.currentTime = 0; } catch (_) { /* An unloaded film starts at zero. */ }
      playMedia(film, 'flight'); schedule();
    }
    function greet(event) {
      if (!visible() || phase !== 'watching' || departureRequested) return;
      departureRequested = true;
      cinema?.depart?.();
      keyboardGesture = event?.detail === 0 || (event?.detail === undefined && document?.activeElement === peacock);
      lock(peacock, true); lock(enter, true);
      ctx.startMusic?.();
      say('Watch the peacock take flight and leave a feather for you.');
      if (!motionAllowed()) { showPortal(); return; }
      warmNextMedia();
      if (!flightFailed && film && !decoded(film)) {
        waitingForFlight = true; warmWaitElapsed = 0; schedule(); return;
      }
      if (flightFailed) { beginFlight(); return; }
      settleForFlight();
    }
    function settleForFlight() {
      if (destroyed || phase !== 'watching' || !visible()) return;
      // The latter half of the idle is an exact reverse of the first. Seek to
      // that same pose, then give the upward startle a short, bounded beat.
      if (!idleFailed && !idleFinished && idle && !idle.ended && gate?.classList.contains('prelude-idle-playing')) {
        const position = Number(idle.currentTime) || 0;
        const framed = Math.floor(position * 24 + 1e-6) / 24;
        const target = position < IDLE_MIRROR ? Math.min(IDLE_END, IDLE_END - framed) : position;
        const remaining = Math.max(0, IDLE_END - target);
        if (remaining <= .06) { beginFlight(); return; }
        setPhase('settling'); settleElapsed = 0;
        idle.loop = false;
        idle.playbackRate = Math.max(1, Math.min(16, remaining / SETTLE_SECONDS));
        if (position < IDLE_MIRROR) {
          try { idle.currentTime = target; } catch (_) { /* A stalled seek retains the existing brief fallback. */ }
        }
        prepare(film); playMedia(idle, 'idle'); schedule();
      } else beginFlight();
    }
    function sync() {
      if (destroyed) return;
      cinema?.sync(motionAllowed());
      feeding?.sync(motionAllowed() && ['offering', 'feeding', 'watching'].includes(phase));
      if (phase === 'portal') { portal?.sync(); return; }
      if (phase === 'complete') return;
      if (reduced.matches || ctx.cardPreview || ctx.skipIntro) { showPortal(false); return; }
      if (!visible()) { stopFrames(); pauseMedia(); return; }
      if (ambient?.ended && phase === 'offering') continueAmbient();
      if (ambientAllowed()) playMedia(ambient, 'ambient');
      if (phase === 'settling' && (idle?.ended || Number(idle?.currentTime) >= IDLE_END)) { beginFlight(); return; }
      if (idle?.ended && ['feeding', 'watching'].includes(phase)) continueIdle();
      if (idleAllowed()) playMedia(idle, 'idle');
      if (flightAllowed()) playMedia(film, 'flight');
      schedule();
    }
    function awaken() { return !destroyed && phase === 'portal' && visible() ? portal?.awaken() !== false : false; }
    function leave() { if (!destroyed && phase === 'portal') portal?.leave(); }
    function finish() {
      if (destroyed) return;
      waitingForFlight = false;
      stopFrames(); pauseMedia(); feeding?.sync(false); feeding?.finish(); setPhase('complete'); lock(peacock, true); lock(enter, true);
      cinema?.sync(false); cinema?.finish();
      portal?.finish();
    }
    function reset() {
      if (destroyed) return;
      stopFrames(); pauseMedia();
      // Finish leaves the iris fully open. Close it before the next daylight
      // dissolve exposes the night scene, then release the portal's frame loop.
      portal?.reset?.(); portal?.destroy(); portal = null;
      ambientFailed = false; idleFailed = false; idleFinished = false;
      departureRequested = false; waitingForFlight = false; flightFailed = false; warmWaitElapsed = 0;
      flightFinished = false; released = false; keyboardGesture = false;
      feedElapsed = settleElapsed = flightElapsed = fallElapsed = holdElapsed = approachElapsed = 0;
      setPhase(feeding ? 'offering' : 'watching');
      gate?.classList.remove('prelude-ambient-playing', 'prelude-idle-playing', 'prelude-flight-playing', 'prelude-empty', 'prelude-flight-unavailable');
      if (overlay) overlay.hidden = false;
      if (aperture) aperture.inert = true;
      lock(enter, true); lock(peacock, Boolean(feeding));
      feeding?.reset(); cinema?.reset(); measure(); apply();
      if (reduced.matches || ctx.cardPreview || ctx.skipIntro) { showPortal(false); return; }
      say(feeding ? 'Offer a little grain from the pouch to welcome the peacock.' : 'Touch the peacock and follow the feather.');
      if (prepare(idle)) {
        idle.loop = !feeding; idle.playbackRate = 1;
        try { idle.currentTime = 0; } catch (_) { /* Metadata may not be available yet. */ }
      } else idleFailed = true;
      if (feeding && prepare(ambient)) {
        ambient.loop = true; ambient.playbackRate = 1;
        try { ambient.currentTime = 0; } catch (_) { /* Start when the ambient film is decoded. */ }
      }
      sync();
    }
    function focusInitial() {
      if (feeding && ['offering', 'feeding'].includes(phase)) feeding.focusInitial();
      else (phase === 'portal' ? enter : peacock)?.focus?.({ preventScroll: true });
    }
    function destroy() {
      if (destroyed) return;
      waitingForFlight = false;
      stopFrames(); pauseMedia(); destroyed = true; portal?.destroy(); portal = null;
      feeding?.sync(false); feeding?.destroy(); feeding = null;
      cinema?.sync(false); cinema?.destroy(); cinema = null;
      listeners.splice(0).forEach(remove => remove());
      if (current === api) current = null;
    }
    on(peacock, 'click', greet);
    on(ambient, 'playing', () => { if (ambientAllowed()) gate?.classList.add('prelude-ambient-playing'); });
    on(ambient, 'ended', continueAmbient);
    on(ambient, 'error', unavailableAmbient);
    on(ambient, 'seeked', () => { if (ambientAllowed()) playMedia(ambient, 'ambient'); });
    on(ambient, 'canplay', () => { if (ambientAllowed()) playMedia(ambient, 'ambient'); });
    on(idle, 'playing', () => { if (idleAllowed()) gate?.classList.add('prelude-idle-playing'); });
    on(idle, 'ended', () => {
      if (!motionAllowed()) return;
      if (phase === 'settling') beginFlight();
      else continueIdle();
    });
    on(idle, 'timeupdate', () => {
      if (!['feeding', 'watching', 'settling'].includes(phase) || !motionAllowed()) return;
      if (phase === 'settling' && Number(idle.currentTime) >= IDLE_END) { beginFlight(); return; }
      if (!feeding || !idleAllowed() || phase === 'settling') return;
      feeding?.update(Number(idle.currentTime) || 0);
      if (phase === 'feeding' && Number(idle.currentTime) >= EATING_START) completeFeeding();
    });
    on(idle, 'error', unavailableIdle);
    on(idle, 'seeked', () => { if (idleAllowed()) playMedia(idle, 'idle'); });
    on(idle, 'canplay', () => { if (idleAllowed()) playMedia(idle, 'idle'); });
    on(film, 'playing', () => {
      if (!flightAllowed()) return;
      gate?.classList.add('prelude-flight-playing');
    });
    on(film, 'timeupdate', () => {
      if (!flightAllowed()) return;
      if (Number(film.currentTime) >= RELEASE_AT) releaseFeather();
      if (Number(film.currentTime) >= FLIGHT_END) endFlight();
    });
    on(film, 'ended', () => endFlight());
    on(film, 'error', () => {
      flightFailed = true;
      if (waitingForFlight) { if (visible()) { waitingForFlight = false; beginFlight(); } }
      else endFlight(true);
    });
    on(film, 'canplay', () => {
      if (waitingForFlight && visible() && decoded(film)) { waitingForFlight = false; settleForFlight(); }
      else if (flightAllowed()) playMedia(film, 'flight');
    });
    on(film, 'seeked', () => { if (flightAllowed()) playMedia(film, 'flight'); });
    on(document, 'visibilitychange', sync);
    on(root, 'pagehide', () => { suspended = true; sync(); });
    on(root, 'pageshow', () => { suspended = false; sync(); });
    on(root, 'resize', () => { if (!destroyed && phase !== 'complete') { measure(); if (phase !== 'portal') apply(); } });
    on(reduced, 'change', sync);
    const api = { sync, awaken, leave, finish, reset, destroy, focusInitial };
    current = api;
    cinema = root.NeelanganOpeningCinema?.init({ gate, reduced }) || null;
    if (root.NeelanganPeacockFeeding && get('prelude-potli')) {
      feeding = root.NeelanganPeacockFeeding.init({ gate, sourcePoint, onPour: beginFeeding, onGesture: feedingGesture,
        onInteract: () => cinema?.engage(), onRest: () => cinema?.hint() });
    }
    reset();
    return api;
  }
  root.NeelanganPeacockPrelude = { init };
})(typeof window !== 'undefined' ? window : globalThis);
