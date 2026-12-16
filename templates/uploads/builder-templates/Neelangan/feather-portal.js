/* A single feather opens a doorway into Neelangan. No media decoder is needed. */
(function (root) {
  'use strict';
  let current;
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const t = clamp(value); return t * t * t * (t * (t * 6 - 15) + 10); };
  const between = (time, from, to) => smooth((time - from) / (to - from));

  function init(ctx = {}) {
    current?.destroy();
    const document = root.document;
    const gate = ctx.gate || document?.getElementById('gate');
    const stage = gate?.querySelector('.portal-feather-stage');
    const canvas = document?.getElementById('feather-effects');
    const reduced = ctx.reduced || root.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false };
    const listeners = [];
    const now = () => root.performance?.now() ?? Date.now();
    const durationValue = Number(gate?.dataset.awakeningMs);
    const duration = Number.isFinite(durationValue) && durationValue >= 1000 ? durationValue : 4200;
    let paint = null;
    try { paint = canvas?.getContext('2d', { alpha: true }) || null; } catch (_) { /* The CSS portal remains complete. */ }
    let destroyed = false, suspended = false, raf = 0, phase = 'idle';
    let lastTick = null, activeElapsed = 0, openingElapsed = 0;
    let width = 1, height = 1, pixelRatio = 1, eyeX = 0, eyeY = 0, baseEyeY = 0, radius = 1;
    let drift = 0, tilt = 0, driftSpeed = 0, tiltSpeed = 0;
    let openingDrift = 0, openingTilt = 0, openingDriftSpeed = 0, openingTiltSpeed = 0;

    function on(target, event, callback) {
      target?.addEventListener?.(event, callback);
      listeners.push(() => target?.removeEventListener?.(event, callback));
    }
    function set(name, value) { gate?.style?.setProperty(name, String(value)); }
    function visible() { return !destroyed && !suspended && !document?.hidden && !gate?.hidden && phase !== 'finished'; }
    function setPhase(value) { phase = value; if (gate) gate.dataset.portalPhase = value; }
    function measure() {
      width = Math.max(1, root.innerWidth || gate?.clientWidth || 1);
      height = Math.max(1, root.innerHeight || gate?.clientHeight || 1);
      const bounds = stage?.getBoundingClientRect();
      const xValue = Number(gate?.dataset.eyeX), yValue = Number(gate?.dataset.eyeY);
      const x = Number.isFinite(xValue) && xValue > 0 && xValue < 1 ? xValue : .525;
      const y = Number.isFinite(yValue) && yValue > 0 && yValue < 1 ? yValue : .265;
      eyeX = bounds?.width > 0 ? bounds.left + bounds.width * x : width * .5;
      baseEyeY = bounds?.height > 0 ? bounds.top + bounds.height * y : height * .38;
      eyeY = baseEyeY + drift;
      radius = Math.hypot(Math.max(eyeX, width - eyeX), Math.max(eyeY, height - eyeY)) + 4;
      set('--portal-eye-x', eyeX.toFixed(2) + 'px');
      set('--portal-eye-y', eyeY.toFixed(2) + 'px');
      if (canvas && paint) {
        pixelRatio = Math.min(root.devicePixelRatio || 1, 1.6);
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        paint.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      }
    }
    function updateClock(stamp) {
      if (lastTick !== null) {
        const delta = Math.max(0, stamp - lastTick);
        activeElapsed += delta;
        if (phase === 'opening') openingElapsed = Math.min(duration, openingElapsed + delta);
      }
      lastTick = stamp;
    }
    function pause() {
      if (lastTick !== null) updateClock(now());
      lastTick = null;
      if (raf) root.cancelAnimationFrame(raf);
      raf = 0;
    }
    function apply() {
      const opening = phase === 'opening' || phase === 'leaving' || phase === 'finished';
      const time = opening ? (reduced.matches || phase !== 'opening' ? 4200 : openingElapsed / duration * 4200) : 0;
      const charge = between(time, 0, 800);
      const zoom = Math.exp(Math.log(18) * between(time, 1200, 3300));
      const aperture = radius * between(time, 1600, 4150);
      if (phase === 'idle') {
        const rampTime = clamp(activeElapsed / 900), ramp = smooth(rampTime);
        const rampSpeed = 30 * rampTime * rampTime * (rampTime - 1) * (rampTime - 1) / 900;
        drift = reduced.matches ? 0 : Math.sin(activeElapsed / 1900) * 5 * ramp;
        tilt = reduced.matches ? 0 : Math.sin(activeElapsed / 2700) * 1.8 * ramp;
        driftSpeed = Math.cos(activeElapsed / 1900) * 5 / 1900 * ramp + Math.sin(activeElapsed / 1900) * 5 * rampSpeed;
        tiltSpeed = Math.cos(activeElapsed / 2700) * 1.8 / 2700 * ramp + Math.sin(activeElapsed / 2700) * 1.8 * rampSpeed;
      } else {
        // Preserve the floating feather's position and velocity on touch,
        // then settle its eye before the iris begins to expand.
        const t = clamp(time / 420), positionWeight = (2 * t - 3) * t * t + 1;
        const velocityWeight = (t - 1) * (t - 1) * t * 420;
        drift = openingDrift * positionWeight + openingDriftSpeed * velocityWeight;
        tilt = openingTilt * positionWeight + openingTiltSpeed * velocityWeight;
      }
      eyeY = baseEyeY + drift;
      set('--portal-eye-y', eyeY.toFixed(2) + 'px');
      set('--portal-effects-opacity', reduced.matches ? 1 : smooth(activeElapsed / 700).toFixed(4));
      set('--portal-progress', clamp(time / 4200).toFixed(4));
      set('--portal-charge', charge.toFixed(4));
      set('--portal-zoom', zoom.toFixed(4));
      set('--portal-aperture', aperture.toFixed(2) + 'px');
      set('--portal-feather-opacity', (1 - between(time, 2400, 3100)).toFixed(4));
      set('--portal-curtain', (1 - between(time, 3400, 4150)).toFixed(4));
      set('--portal-reveal', between(time, 1400, 1900).toFixed(4));
      set('--portal-drift-y', drift.toFixed(2) + 'px');
      set('--portal-tilt', tilt.toFixed(3) + 'deg');
      draw(time, charge);
    }
    function draw(time, charge) {
      if (!paint) return;
      paint.clearRect(0, 0, width, height);
      if (phase === 'finished') return;
      const seconds = activeElapsed / 1000;
      const visibility = 1 - between(time, 3100, 3900);
      if (visibility <= 0) return;
      paint.save();
      paint.globalCompositeOperation = 'lighter';
      // A small still pool under the feather; concentric ellipses are reflections,
      // not particles fired towards the viewer.
      for (let ring = 0; ring < 3; ring++) {
        const cycle = (seconds * .1 + ring / 3) % 1;
        paint.beginPath();
        paint.ellipse(width * .5, height * .79, width * (.08 + cycle * .2), height * (.006 + cycle * .018), 0, 0, Math.PI * 2);
        paint.strokeStyle = 'rgba(151,181,164,' + (Math.pow(Math.sin(Math.PI * cycle), 2) * .16 * visibility).toFixed(3) + ')';
        paint.lineWidth = .7;
        paint.stroke();
      }
      // Fixed seeds keep each fine gold mote stable between frames and on replay.
      for (let index = 0; index < 38; index++) {
        const seed = (index * 137.508 + 19.2) % 360;
        const seed2 = (index * 73.31 + 57.4) % 100;
        const orbit = seed / 180 * Math.PI + seconds * (.035 + (index % 4) * .006);
        const idleX = width * (.1 + seed / 450) + Math.sin(seconds * .17 + index) * 10;
        const idleY = height * (.2 + seed2 / 140) - Math.sin(seconds * .12 + seed) * 14;
        const gather = between(time, 100, 950) * (1 - between(time, 2100, 2700));
        const orbitalRadius = Math.min(width, height) * (.045 + (index % 7) * .012) * (1 + between(time, 1800, 2600) * 4);
        const targetX = eyeX + Math.cos(orbit) * orbitalRadius;
        const targetY = eyeY + Math.sin(orbit) * orbitalRadius * .48;
        const x = idleX + (targetX - idleX) * gather;
        const y = idleY + (targetY - idleY) * gather;
        const opacity = (.19 + (index % 5) * .055 + charge * .12) * visibility;
        paint.beginPath();
        paint.arc(x, y, .65 + (index % 3) * .25, 0, Math.PI * 2);
        paint.fillStyle = 'rgba(225,195,130,' + opacity.toFixed(3) + ')';
        paint.fill();
      }
      if (charge > 0) {
        const bloom = Math.min(width, height) * (.028 + charge * .095);
        const glow = paint.createRadialGradient(eyeX, eyeY, 0, eyeX, eyeY, bloom);
        glow.addColorStop(0, 'rgba(222,232,191,' + (charge * .21 * visibility).toFixed(3) + ')');
        glow.addColorStop(.32, 'rgba(94,181,154,' + (charge * .10 * visibility).toFixed(3) + ')');
        glow.addColorStop(1, 'rgba(44,107,99,0)');
        paint.fillStyle = glow;
        paint.fillRect(eyeX - bloom, eyeY - bloom, bloom * 2, bloom * 2);
        // The eye unfurls into one fan of curved iridescent fibres. Its sweep
        // follows the aperture acceleration, as if the feather passes around
        // the viewer; every strand belongs to the same gesture.
        const unfurl = between(time, 900, 2800);
        const fanOpacity = between(time, 900, 1250) * (1 - between(time, 2300, 3100));
        if (fanOpacity > 0) {
          const reach = Math.min(width, height) * .055 + radius * Math.pow(unfurl, 1.45) * 1.7;
          for (let strand = 0; strand < 34; strand++) {
            const fanPosition = strand / 33 - .5;
            const angle = -Math.PI * .5 + fanPosition * Math.PI * 1.75 * unfurl + unfurl * .8;
            const length = reach * (.8 + Math.cos(fanPosition * Math.PI) * .2);
            const rootAngle = angle - .58 - unfurl * .35;
            const middleAngle = angle - .32 - unfurl * .22;
            const start = 3 + unfurl * 9;
            paint.beginPath();
            paint.moveTo(eyeX + Math.cos(rootAngle) * start, eyeY + Math.sin(rootAngle) * start);
            paint.bezierCurveTo(
              eyeX + Math.cos(rootAngle) * length * .3,
              eyeY + Math.sin(rootAngle) * length * .3,
              eyeX + Math.cos(middleAngle) * length * .8,
              eyeY + Math.sin(middleAngle) * length * .8,
              eyeX + Math.cos(angle) * length,
              eyeY + Math.sin(angle) * length
            );
            const opacity = fanOpacity * (.20 + (strand % 4) * .035);
            paint.strokeStyle = strand % 3 === 0
              ? 'rgba(219,195,132,' + opacity.toFixed(3) + ')'
              : 'rgba(110,202,181,' + opacity.toFixed(3) + ')';
            paint.lineWidth = strand % 3 === 0 ? 1.05 : .7;
            paint.stroke();
          }
        }
        for (let ring = 0; ring < 2; ring++) {
          const progress = clamp((time - 700 - ring * 340) / 2200);
          if (!progress) continue;
          const ringRadius = 8 + Math.pow(progress, 1.7) * radius * .8;
          paint.beginPath();
          paint.arc(eyeX, eyeY, ringRadius, 0, Math.PI * 2);
          paint.strokeStyle = 'rgba(201,181,124,' + ((1 - progress) * .27 * visibility).toFixed(3) + ')';
          paint.lineWidth = 1.1;
          paint.stroke();
        }
      }
      paint.restore();
    }
    function schedule() {
      if (raf || !visible() || reduced.matches || phase === 'leaving') return;
      if (phase === 'opening' && openingElapsed >= duration) return;
      if (lastTick === null) lastTick = now();
      raf = root.requestAnimationFrame(frame);
    }
    function frame(stamp) {
      raf = 0;
      if (!visible()) { pause(); return; }
      updateClock(stamp);
      apply();
      schedule();
    }
    function sync() {
      if (destroyed) return;
      if (!visible() || reduced.matches) pause(); else schedule();
      apply();
    }
    function awaken() {
      if (destroyed || phase !== 'idle') return false;
      pause();
      measure();
      openingDrift = drift; openingTilt = tilt;
      openingDriftSpeed = driftSpeed; openingTiltSpeed = tiltSpeed;
      openingElapsed = 0;
      setPhase('opening');
      apply();
      schedule();
      return true;
    }
    function leave() {
      if (destroyed || phase === 'finished') return;
      pause();
      openingElapsed = duration;
      setPhase('leaving');
      apply();
    }
    function finish() {
      if (destroyed) return;
      pause();
      openingElapsed = duration;
      setPhase('finished');
      apply();
    }
    function reset() {
      if (destroyed) return;
      pause();
      openingElapsed = 0;
      activeElapsed = 0;
      drift = tilt = driftSpeed = tiltSpeed = 0;
      openingDrift = openingTilt = openingDriftSpeed = openingTiltSpeed = 0;
      setPhase('idle');
      measure();
      apply();
      schedule();
    }
    function destroy() {
      if (destroyed) return;
      pause();
      destroyed = true;
      listeners.splice(0).forEach(remove => remove());
      paint?.clearRect(0, 0, width, height);
      if (current === api) current = null;
    }
    on(document, 'visibilitychange', sync);
    on(root, 'pagehide', () => { suspended = true; sync(); });
    on(root, 'pageshow', () => { suspended = false; sync(); });
    on(root, 'resize', () => { if (!destroyed) { measure(); apply(); } });
    on(reduced, 'change', sync);
    const api = { awaken, sync, leave, finish, reset, destroy };
    current = api;
    reset();
    return api;
  }
  root.NeelanganFeatherPortal = { init };
})(typeof window !== 'undefined' ? window : globalThis);
