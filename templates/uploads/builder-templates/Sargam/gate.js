/* The original keepsake: a fixed hinge, a stationary base and a rendered 3D ring. */
(function () {
  'use strict';
  const TIMELINE = Object.freeze({
    lidStart: 0, lidEnd: 1700,
    riseStart: 1700, riseEnd: 3900,
    turnStart: 3900, turnEnd: 5900,
    glintStart: 5950, glintEnd: 6700,
    mistStart: 6500, fallbackEnd: 7150
  });
  const PREVIEW_LIMIT = .18;
  const easeSmoothly = value => value * value * value * (10 - 15 * value + 6 * value * value);
  function flightProgressAt(time) {
    const t = Math.max(0, Math.min(1, (time - TIMELINE.riseStart) / (TIMELINE.riseEnd - TIMELINE.riseStart)));
    // Position and size share one continuous curve, with zero velocity and
    // acceleration at either end. A delayed frame cannot restart either part.
    return easeSmoothly(t);
  }
  function atmosphereAt(time) {
    const focus = flightProgressAt(time);
    const bloomStart = TIMELINE.glintStart + 200;
    const bloom = easeSmoothly(Math.max(0, Math.min(1, (time - bloomStart) / (TIMELINE.mistStart - bloomStart))));
    return {blur:6*focus, brightness:1-.14*focus+.08*bloom, warmth:.6*focus+.4*bloom, bloom};
  }
  function ringProgressAt(time) {
    const revealDuration = TIMELINE.riseEnd - TIMELINE.riseStart - 200;
    const turnDuration = TIMELINE.turnEnd - TIMELINE.turnStart;
    const rise = Math.max(0,Math.min(1,(time-TIMELINE.riseStart-200)/revealDuration));
    const reveal = .06 * rise * rise * rise;
    const turn = Math.max(0,Math.min(1,(time-TIMELINE.turnStart)/(TIMELINE.turnEnd-TIMELINE.turnStart)));
    // A quintic Hermite turn inherits BOTH angular speed and acceleration
    // from the gentle reveal. It reaches the sparkle with both at zero.
    const speed = 3*.06*turnDuration/(revealDuration*.94);
    const acceleration = 6*.06*turnDuration*turnDuration/(revealDuration*revealDuration*.94);
    const spin = turn * (speed + turn * (.5*acceleration + turn *
      (10-6*speed-1.5*acceleration + turn *
      (-15+8*speed+1.5*acceleration + turn * (6-3*speed-.5*acceleration)))));
    return reveal + (1-reveal) * spin;
  }
  let instance;
  function init(options = {}) {
    if (instance) instance.destroy();
    const gate = document.getElementById('gate');
    const stage = document.getElementById('keepsake-touch');
    if (!gate || !stage) return null;
    const lid = gate.querySelector('.sg-lid');
    const ringSlot = gate.querySelector('.sg-ring-3d');
    const lidSlot = gate.querySelector('.sg-lid-3d');
    let ring = null, rigidLid = null, lidReady = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    // Guest links have their own slow-connection and retry UI. Don't discard
    // a valid late frame sheet while that UI is still waiting for the image.
    const waitForMotion = options.requireArtwork && !reduced.matches;
    const renderOptions = waitForMotion ? {timeout:0} : {};
    try { if (ringSlot) ring = window.SargamRing?.create(ringSlot, renderOptions); } catch (_) { /* The original ring remains a usable fallback. */ }
    try { if (lidSlot) rigidLid = window.SargamLid?.create(lidSlot, renderOptions); } catch (_) { /* The closed artwork can dissolve if rendering is unavailable. */ }
    if (options.requireArtwork) {
      for (const selector of ['.sg-palace', '.sg-base', '.sg-lid-front']) {
        options.requireArtwork(gate.querySelector(selector).decode());
      }
      if (waitForMotion) {
        for (const renderer of [rigidLid, ring]) {
          if (!renderer?.supported) continue;
          options.requireArtwork(renderer.ready.then(ready => {
            if (!ready) throw new Error('Keepsake animation could not load');
          }));
        }
        if (!ring?.supported) options.requireArtwork(gate.querySelector('.sg-ring-fallback').decode());
      }
    }
    let lidSettled = !rigidLid, waitingForLid = false;
    const openButton = document.getElementById('open-invitation');
    const skipButton = document.getElementById('skip-opening');
    const status = document.getElementById('gate-status');
    const listeners = [], timers = new Set();
    let frame = 0, ringFrame = 0, dragging = false, committed = false, finished = false, destroyed = false, cancelTransition, openingGeneration = 0, transitionWatchdog = 0;
    let suspended = false, paused = !!document.hidden, openingElapsed = 0, openingRunningSince = null;
    let pointerId = null, startX = 0, startY = 0, lastX = 0, lastY = 0;
    let progress = 0, settleTimer = 0, settleGeneration = 0, cancelSettle = null, dragStartProgress = 0;
    let lidProgress = 0, openingStartProgress = 0;
    const threshold = () => Math.max(24, Math.min(36, innerHeight * .038));
    function listen(target, name, fn, options) { target.addEventListener(name, fn, options); listeners.push(() => target.removeEventListener(name, fn, options)); }
    const now = () => typeof performance === 'undefined' ? Date.now() : performance.now();
    function arm(task) {
      task.at = now() + task.remaining;
      task.id = setTimeout(() => { timers.delete(task); if (!destroyed) task.fn(); }, task.remaining);
    }
    function later(fn, time) { const task = {fn,remaining:time,id:null,at:0}; timers.add(task); if (!paused) arm(task); return task; }
    function clearTimer(task) { if (task) { clearTimeout(task.id); timers.delete(task); } }
    function watchTransition() { clearTimer(transitionWatchdog); transitionWatchdog=later(() => finish(true),13000); }
    function clearTimers() { timers.forEach(task => clearTimeout(task.id)); timers.clear(); settleTimer = 0; }
    function stopRingClock() { cancelAnimationFrame(ringFrame); ringFrame = 0; openingRunningSince = null; }
    function ringTime() { return openingElapsed + (openingRunningSince === null ? 0 : now() - openingRunningSince); }
    function paintAtmosphere(time) {
      const light = atmosphereAt(time);
      gate.style.setProperty('--sg-camera-blur',light.blur.toFixed(3)+'px');
      gate.style.setProperty('--sg-camera-brightness',light.brightness.toFixed(5));
      gate.style.setProperty('--sg-atmosphere',light.warmth.toFixed(5));
      gate.style.setProperty('--sg-bloom',light.bloom.toFixed(5));
    }
    function setLidPose(value) {
      // The photographed fallback is a closed lid, not opening geometry. Keep
      // it solid while the registered atlas loads instead of dissolving it away.
      lidProgress = !lidSettled ? 0 : Math.max(0,Math.min(1,value));
      rigidLid?.setProgress(lidProgress);
      stage.style.setProperty('--sg-hinge-angle',(lidProgress * 105).toFixed(3) + 'deg');
      // A plain dissolve is the accessible failure path, never a warped photograph.
      lid.style.opacity = (1-lidProgress).toFixed(3);
      // Keep the partially opened lid in front of the seated ring. Its final
      // rendered pose is the only safe point to change their depth ordering.
      stage.classList.toggle('sg-lid-revealed',lidProgress === 1);
    }
    function updateRing() {
      ringFrame = 0;
      if (destroyed || finished || paused || waitingForLid || !committed) return;
      const time = ringTime();
      const lidTime = Math.max(0,Math.min(1,time/TIMELINE.lidEnd));
      setLidPose(openingStartProgress + (1-openingStartProgress) * easeSmoothly(lidTime));
      stage.classList.toggle('sg-ring-rising',lidProgress === 1);
      stage.style.setProperty('--sg-flight-progress', flightProgressAt(time).toFixed(7));
      // Focus and light follow the same clock as the rising jewelry.
      if (!gate.classList.contains('sg-transition')) paintAtmosphere(time);
      // A complete modeled turn; the original raster never rotates edge-on.
      ring?.setProgress(ringProgressAt(time));
      if (time < TIMELINE.mistStart) ringFrame = requestAnimationFrame(updateRing);
    }
    ring?.ready.then(ready => {
      if (!ready || destroyed) return;
      stage.classList.add('sg-ring-ready');
      if (committed && !finished) { cancelAnimationFrame(ringFrame); updateRing(); }
    }).catch(() => {});
    function lidAvailable(ready) {
      if (destroyed) return;
      lidSettled = true;
      if (ready) {
        lidReady = true; rigidLid.setProgress(lidProgress);
        stage.classList.add('sg-lid-ready');
      }
      if (waitingForLid && committed && !finished) beginOpening(openingGeneration);
    }
    rigidLid?.ready.then(lidAvailable).catch(() => lidAvailable(false));
    function setStatus(value) { if (status && status.textContent !== value) status.textContent = value; }
    function cameraAt(mediaTime) {
      if (!Number.isFinite(mediaTime)) return;
      const time=Math.max(0,mediaTime)*1000;
      function between(points) {
        for(let i=1;i<points.length;i++) {
          if(time<=points[i][0]) {
            const [start,a]=points[i-1], [end,b]=points[i];
            return a+(b-a)*Math.max(0,Math.min(1,(time-start)/(end-start)));
          }
        }
        return points[points.length-1][1];
      }
      // Continue from the exact prelude exposure while decoded golden mist
      // expands the diamond's light. The box never changes position.
      const blur=between([[0,6],[1550,10]]);
      const brightness=between([[0,.94],[1550,1.04]]);
      gate.style.setProperty('--sg-camera-scale','1.00000');
      gate.style.setProperty('--sg-camera-blur',blur.toFixed(3)+'px');
      gate.style.setProperty('--sg-camera-brightness',brightness.toFixed(5));
    }
    function stopSettle() {
      settleGeneration++; clearTimer(settleTimer); settleTimer = 0;
      const cancel = cancelSettle; cancelSettle = null; if (cancel) cancel();
      lid.style.transition = '';
    }
    function releasePointer() { if (pointerId !== null) { try { if (stage.hasPointerCapture(pointerId)) stage.releasePointerCapture(pointerId); } catch (_) {} } pointerId = null; }
    function stopDrag() { dragging = false; stage.classList.remove('sg-dragging'); if (frame) cancelAnimationFrame(frame); frame = 0; releasePointer(); }
    function move(p) {
      progress = Math.max(0, Math.min(PREVIEW_LIMIT, p));
      setLidPose(progress);
      stage.classList.toggle('sg-touched', progress > .015);
      if (dragging) setStatus('Gently pull upward');
    }
    function pullPose() {
      const distance = startY-lastY;
      const resisted = Math.sign(distance) * PREVIEW_LIMIT * (1-Math.exp(-Math.abs(distance)/(threshold()*.5)));
      move(Math.min(PREVIEW_LIMIT,dragStartProgress + resisted));
      // A short deliberate upward gesture releases the hinge assist. A sideways
      // swipe or an abrupt long drag cannot force the lid through the full arc.
      return distance >= threshold() && distance >= Math.abs(lastX-startX)*1.2;
    }
    function settle() {
      stopSettle(); setStatus('');
      if (reduced.matches) { move(0); return; }
      const generation = settleGeneration;
      try {
        const cancel = window.SargamMotion?.settlePull(progress, value => {
          if (generation === settleGeneration && !dragging && !committed && !finished && !destroyed) move(value);
        });
        if (typeof cancel === 'function') { cancelSettle = cancel; return; }
      } catch (_) { /* The physical gesture stays available if the optional library fails. */ }
      if (lidReady) {
        const from = progress, began = now(); let returningFrame = 0;
        const tick = () => {
          if (generation !== settleGeneration || dragging || committed || finished || destroyed) return;
          const t = Math.min(1,(now()-began)/500);
          move(from * Math.pow(1-t,3));
          if (t < 1) returningFrame = requestAnimationFrame(tick);
          else cancelSettle = null;
        };
        cancelSettle = () => cancelAnimationFrame(returningFrame);
        returningFrame = requestAnimationFrame(tick);
        return;
      }
      settleGeneration++;
      lid.style.transition = 'opacity 500ms cubic-bezier(.34,1.3,.64,1)';
      move(0);
      settleTimer = later(() => { lid.style.transition = ''; settleTimer = 0; }, 520);
    }
    function finish(immediate = false) {
      if (finished || destroyed) return;
      waitingForLid = false;
      finished = true; stopDrag(); stopSettle(); clearTimers(); stopRingClock(); setStatus('');
      if (immediate && cancelTransition) { cancelTransition(); cancelTransition = null; }
      if (typeof options.onOpen === 'function') options.onOpen();
      else { gate.hidden = true; document.body.classList.remove('locked'); const page = document.getElementById('invitation-page'); if (page) page.inert = false; }
    }
    function open() {
      if (committed || destroyed || gate.hidden) return;
      committed = true; const generation=++openingGeneration; stopDrag(); stopSettle(); clearTimers();
      stage.setAttribute('aria-disabled','true'); if (openButton) openButton.disabled = true;
      setStatus('');
      if (typeof options.onStart === 'function') options.onStart();
      if (reduced.matches) { finish(true); return; }
      openingStartProgress = lidSettled ? progress : 0;
      if (!lidSettled) {
        waitingForLid = true;
        setLidPose(0);
        setStatus('Preparing the keepsake\u2026');
        return;
      }
      beginOpening(generation);
    }
    function beginOpening(generation) {
      if (generation !== openingGeneration || destroyed || finished || !committed) return;
      waitingForLid = false; setStatus('');
      // A failed renderer cannot depict a hinge. Open accessibly from the solid
      // keepsake rather than playing a disappearing-lid imitation of the scene.
      if (rigidLid && !lidReady) { setLidPose(0); finish(true); return; }
      setLidPose(openingStartProgress); lid.style.transition = '';
      stage.classList.add('sg-touched'); gate.classList.add('sg-opening');
      openingElapsed = 0; openingRunningSince = paused ? null : now();
      ring?.reset(); if (!paused) updateRing();
      if (typeof options.onTransition === 'function') {
        later(() => {
          paintAtmosphere(TIMELINE.mistStart);
          cameraAt(0); gate.classList.add('sg-transition');
          let lastMediaTime=-1;
          try {
            cancelTransition = options.onTransition(() => {
              if (generation === openingGeneration && !destroyed) finish();
            }, mediaTime => {
              if(generation!==openingGeneration || finished || destroyed || !Number.isFinite(mediaTime) || mediaTime<0 || mediaTime<=lastMediaTime)return;
              lastMediaTime=mediaTime; cameraAt(mediaTime); watchTransition();
            });
          }
          catch (_) { finish(true); }
        }, TIMELINE.mistStart);
        watchTransition();
      } else {
        later(() => gate.classList.add('sg-leaving'), TIMELINE.mistStart);
        later(() => finish(), TIMELINE.fallbackEnd);
      }
    }
    function reset() {
      if (cancelTransition) { cancelTransition(); cancelTransition = null; }
      ++openingGeneration;
      stopDrag(); stopSettle(); clearTimers(); stopRingClock(); committed = false; finished = false; waitingForLid = false; progress = 0; dragStartProgress = 0;
      openingElapsed = 0; openingStartProgress = 0; lidProgress = 0; ring?.reset(); rigidLid?.reset();
      gate.classList.remove('sg-opening','sg-leaving','sg-transition'); gate.hidden = false;
      gate.style.removeProperty('--sg-camera-scale'); gate.style.removeProperty('--sg-camera-blur');
      gate.style.removeProperty('--sg-camera-brightness'); gate.style.removeProperty('--sg-atmosphere'); gate.style.removeProperty('--sg-bloom');
      stage.classList.remove('sg-touched','sg-lid-revealed','sg-ring-rising'); stage.setAttribute('aria-disabled','false');
      stage.style.removeProperty('--sg-hinge-angle');
      stage.style.removeProperty('--sg-flight-progress');
      lid.style.transition = ''; lid.style.transform = ''; lid.style.opacity = '';
      if (openButton) openButton.disabled = false; skipButton.disabled = false;
      setStatus('');
    }
    function destroy() { destroyed = true; stopDrag(); stopSettle(); clearTimers(); stopRingClock(); ring?.destroy(); rigidLid?.destroy(); stage.classList.remove('sg-ring-ready','sg-lid-ready','sg-lid-revealed','sg-ring-rising'); setStatus(''); if(cancelTransition)cancelTransition(); cancelTransition=null; listeners.forEach(remove => remove()); }
    function syncPause() {
      const next = !!document.hidden || suspended;
      if (next === paused) return;
      if (next) {
        openingElapsed = ringTime(); stopRingClock();
        timers.forEach(task => { clearTimeout(task.id); task.remaining = Math.max(0,task.at-now()); });
        cancelTransition?.pause?.();
      }
      paused = next; gate.classList.toggle('sg-paused',paused);
      if (paused) { if (dragging || (!committed && cancelSettle)) { stopDrag(); stopSettle(); move(0); setStatus(''); } }
      else {
        timers.forEach(arm); cancelTransition?.resume?.();
        if (committed && !finished && !waitingForLid) { openingRunningSince = now(); updateRing(); }
      }
    }
    listen(stage,'pointerdown', event => {
      if (committed || destroyed || finished || paused || gate.hidden || event.isPrimary === false || (event.pointerType === 'mouse' && event.button !== 0)) return;
      stopSettle(); dragStartProgress = progress;
      dragging = true; stage.classList.add('sg-dragging'); pointerId = event.pointerId;
      setStatus('Gently pull upward');
      startX = lastX = event.clientX; startY = lastY = event.clientY;
      try { stage.setPointerCapture(pointerId); } catch (_) {}
      event.preventDefault();
    });
    listen(stage,'pointermove', event => {
      if (!dragging || committed || event.pointerId !== pointerId) return;
      lastY = event.clientY; lastX = event.clientX;
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; if (!dragging || committed) return; if (pullPose()) open(); });
    }, {passive:true});
    listen(stage,'pointerup', event => {
      if (!dragging || committed || event.pointerId !== pointerId) return;
      lastY = event.clientY; lastX = event.clientX; const assisted = pullPose();
      const tap = Math.hypot(lastX-startX,lastY-startY) < 8;
      stopDrag(); if (tap || assisted) open(); else settle();
    });
    const cancel = () => { if (!dragging || committed) return; stopDrag(); settle(); };
    listen(stage,'pointercancel',cancel); listen(stage,'lostpointercapture',cancel);
    listen(stage,'click',event => { if (event.detail === 0) open(); });
    listen(stage,'keydown',event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
    if (openButton) listen(openButton,'click',open); listen(skipButton,'click',() => finish(true));
    listen(window,'resize',() => { if (dragging) { stopDrag(); settle(); } else if (!committed) { stopSettle(); move(0); setStatus(''); } },{passive:true});
    listen(window,'blur',cancel);
    listen(document,'visibilitychange',syncPause);
    listen(window,'pagehide',() => { suspended = true; syncPause(); });
    listen(window,'pageshow',() => { suspended = false; syncPause(); });
    listen(reduced,'change',() => {
      if (!reduced.matches || finished || gate.hidden) return;
      // The mist owns coverage once active; before that, reveal immediately.
      if (committed) { if (!cancelTransition) finish(true); }
      else { stopDrag(); stopSettle(); move(0); setStatus(''); }
    });
    listen(document,'keydown',event => { if (!gate.hidden && event.key === 'Escape') finish(true); });
    gate.classList.toggle('sg-paused',paused);
    instance = {open,reset,destroy}; reset(); return instance;
  }
  window.SargamGate = {init,open() { if (instance) instance.open(); },reset() { if (instance) instance.reset(); },destroy() { if (instance) instance.destroy(); instance = null; }};
  Object.defineProperty(window.SargamGate,'timeline',{value:TIMELINE,enumerable:true});
  Object.defineProperty(window.SargamGate,'ringProgressAt',{value:ringProgressAt});
  Object.defineProperty(window.SargamGate,'flightProgressAt',{value:Object.freeze(flightProgressAt)});
  Object.defineProperty(window.SargamGate,'atmosphereAt',{value:Object.freeze(atmosphereAt)});
})();
