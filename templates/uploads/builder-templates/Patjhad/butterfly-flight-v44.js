/* Independent, visible-time flight. The invitation controller owns activation. */
(function (root) {
  'use strict';
  const instances = new WeakMap();
  const MAX_DURATION = 15, MAX_PARTICLES = 48;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const random = (low, high) => low + Math.random() * (high - low);

  function init(section) {
    const noop = { sync() {}, reset() {}, destroy() {} };
    if (!section) return noop;
    instances.get(section)?.destroy();
    const layer = section.querySelector('.autumn-scroll-butterflies');
    const nodes = layer ? Array.from(layer.querySelectorAll('.autumn-scroll-butterfly')).slice(0, 2) : [];
    if (!layer || !nodes.length || typeof root.requestAnimationFrame !== 'function' ||
        typeof root.cancelAnimationFrame !== 'function') return noop;

    const wasReady = layer.classList.contains('butterfly-flight-ready');
    const originals = nodes.map(node => ({
      transform: node.style.getPropertyValue('transform'),
      priority: node.style.getPropertyPriority('transform')
    }));
    const states = nodes.map((node, index) => ({
      node, start: index ? { x: .79, y: .68 } : { x: .15, y: .15 },
      size: index ? 26 : 28, segment: null, angle: null,
      sparkClock: 0, sparkInterval: random(.08, .14)
    }));
    let active = false, destroyed = false, ready = false, frame = 0, lastTime = null;
    let width = 0, height = 0, dpr = 1, observer = null, canvas = null, context = null;
    const particles = [];

    function stopFrame() {
      if (frame) root.cancelAnimationFrame(frame);
      frame = 0; lastTime = null;
    }
    function discardCanvas() {
      canvas?.remove(); canvas = null; context = null; particles.length = 0;
    }
    try {
      canvas = (section.ownerDocument || root.document).createElement('canvas');
      canvas.className = 'autumn-scroll-sparks';
      canvas.setAttribute('aria-hidden', 'true');
      context = canvas.getContext('2d');
      if (context) layer.insertBefore(canvas, layer.firstChild);
      else discardCanvas();
    } catch (_) { discardCanvas(); }

    function bounds(state) {
      // Account for the rotating square, not just its unrotated top-left corner.
      const margin = 5 + state.size * .23;
      return { x: margin, y: margin, w: Math.max(0, width - state.size - margin * 2), h: Math.max(0, height - state.size - margin * 2) };
    }
    function targetFrom(point) {
      let best, distance = -1;
      for (let attempt = 0; attempt < 12; attempt++) {
        const candidate = { x: random(.035, .965), y: random(.035, .965) };
        const separation = Math.hypot(candidate.x - point.x, candidate.y - point.y);
        if (separation > distance) { best = candidate; distance = separation; }
        if (separation > .47) return candidate;
      }
      return best;
    }
    function tangentAt(point, towards, state) {
      const box = bounds(state), dx = towards.x - point.x, dy = towards.y - point.y;
      const distance = Math.hypot(dx * box.w, dy * box.h) || 1;
      const speed = random(23, 35);
      let x = dx / distance * speed, y = dy / distance * speed, scale = 1;
      // Reserve a control point on BOTH sides. The next curve can therefore
      // keep this exact velocity without overshooting any edge of the card.
      if (x) scale = Math.min(scale, Math.min(point.x - .005, .995 - point.x) * 3 / (Math.abs(x) * MAX_DURATION));
      if (y) scale = Math.min(scale, Math.min(point.y - .005, .995 - point.y) * 3 / (Math.abs(y) * MAX_DURATION));
      return { x: x * scale, y: y * scale };
    }
    function nextSegment(state, previous) {
      const p0 = previous ? previous.p3 : { ...state.start };
      const p3 = targetFrom(p0), future = targetFrom(p3), box = bounds(state);
      const duration = clamp(Math.hypot((p3.x - p0.x) * box.w, (p3.y - p0.y) * box.h) / random(29, 42), 9, MAX_DURATION);
      const startVelocity = previous ? previous.endVelocity : tangentAt(p0, p3, state);
      const endVelocity = tangentAt(p3, future, state);
      return {
        p0, p3, duration, elapsed: 0, endVelocity,
        p1: { x: p0.x + startVelocity.x * duration / 3, y: p0.y + startVelocity.y * duration / 3 },
        p2: { x: p3.x - endVelocity.x * duration / 3, y: p3.y - endVelocity.y * duration / 3 }
      };
    }
    function position(state) {
      const { p0, p1, p2, p3, duration, elapsed } = state.segment;
      const t = clamp(elapsed / duration, 0, 1), s = 1 - t, box = bounds(state);
      return {
        x: box.x + (s * s * s * p0.x + 3 * s * s * t * p1.x + 3 * s * t * t * p2.x + t * t * t * p3.x) * box.w,
        y: box.y + (s * s * s * p0.y + 3 * s * s * t * p1.y + 3 * s * t * t * p2.y + t * t * t * p3.y) * box.h,
        vx: (3 * s * s * (p1.x - p0.x) + 6 * s * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x)) / duration * box.w,
        vy: (3 * s * s * (p1.y - p0.y) + 6 * s * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y)) / duration * box.h
      };
    }
    function renderPosition(state, point, delta) {
      const heading = Math.atan2(point.vy, point.vx) * 180 / Math.PI + 90;
      if (state.angle === null) state.angle = heading;
      else state.angle += (((heading - state.angle + 180) % 360 + 360) % 360 - 180) * Math.min(1, delta * 4);
      state.node.style.setProperty('transform', 'translate3d(' + point.x.toFixed(3) + 'px,' + point.y.toFixed(3) + 'px,0) rotate(' + state.angle.toFixed(3) + 'deg)');
    }
    function addSpark(state, point) {
      if (!context || state.node.hidden) return;
      const speed = Math.hypot(point.vx, point.vy) || 1;
      particles.push({
        x: point.x + state.size / 2 - point.vx / speed * state.size * .43 + random(-2, 2),
        y: point.y + state.size / 2 - point.vy / speed * state.size * .43 + random(-2, 2),
        vx: random(-5, 5), vy: random(2, 8), age: 0,
        life: random(1.1, 1.55), size: random(.85, 1.4), glint: Math.random() < .23
      });
      if (particles.length > MAX_PARTICLES) particles.splice(0, particles.length - MAX_PARTICLES);
    }
    function drawSparks(delta) {
      if (!context) return;
      try {
        context.clearRect(0, 0, width, height);
        for (let index = particles.length - 1; index >= 0; index--) {
          const particle = particles[index];
          particle.age += delta;
          if (particle.age >= particle.life) { particles.splice(index, 1); continue; }
          particle.x += particle.vx * delta; particle.y += particle.vy * delta;
          const alpha = Math.pow(1 - particle.age / particle.life, 1.4);
          context.globalAlpha = alpha * .75;
          context.shadowColor = '#ce993e'; context.shadowBlur = 6;
          context.fillStyle = '#966329';
          context.beginPath(); context.arc(particle.x, particle.y, particle.size + .5, 0, Math.PI * 2); context.fill();
          context.shadowBlur = 0; context.globalAlpha = alpha;
          context.fillStyle = '#ffe29a';
          context.beginPath(); context.arc(particle.x, particle.y, particle.size * .64, 0, Math.PI * 2); context.fill();
          if (particle.glint) {
            const radius = particle.size * 2.1;
            context.fillStyle = '#fff0b3';
            context.beginPath(); context.moveTo(particle.x, particle.y - radius);
            context.lineTo(particle.x + radius * .28, particle.y);
            context.lineTo(particle.x, particle.y + radius);
            context.lineTo(particle.x - radius * .28, particle.y); context.closePath(); context.fill();
          }
        }
        context.globalAlpha = 1; context.shadowBlur = 0;
      } catch (_) { discardCanvas(); }
    }
    function schedule() {
      if (!destroyed && active && ready && !frame) frame = root.requestAnimationFrame(tick);
    }
    function tick(time) {
      frame = 0;
      if (destroyed || !active || !ready) return;
      const delta = lastTime === null ? 0 : clamp((time - lastTime) / 1000, 0, .064);
      lastTime = time;
      states.forEach(state => {
        state.segment.elapsed += delta;
        if (state.segment.elapsed >= state.segment.duration) {
          const remaining = state.segment.elapsed - state.segment.duration;
          state.segment = nextSegment(state, state.segment); state.segment.elapsed = remaining;
        }
        const point = position(state);
        if (!state.node.hidden) {
          renderPosition(state, point, delta);
          state.sparkClock += delta;
          if (state.sparkClock >= state.sparkInterval) {
            state.sparkClock -= state.sparkInterval; state.sparkInterval = random(.08, .14); addSpark(state, point);
          }
        } else state.sparkClock = 0;
      });
      drawSparks(delta); schedule();
    }
    function measure(rect) {
      if (destroyed) return;
      const nextWidth = Number(rect?.width ?? layer.clientWidth) || 0;
      const nextHeight = Number(rect?.height ?? layer.clientHeight) || 0;
      const nextDpr = Math.min(2, Math.max(1, Number(root.devicePixelRatio) || 1), Math.sqrt(3000000 / Math.max(1, nextWidth * nextHeight)));
      const changed = nextWidth !== width || nextHeight !== height || nextDpr !== dpr;
      width = nextWidth; height = nextHeight; dpr = nextDpr;
      ready = width >= 64 && height >= 64;
      layer.classList.toggle('butterfly-flight-ready', ready || wasReady);
      if (!ready) { stopFrame(); return; }
      states.forEach(state => {
        state.size = state.node.offsetWidth || state.size;
        if (!state.segment) state.segment = nextSegment(state, null);
        renderPosition(state, position(state), 0);
      });
      if (canvas && changed) {
        try {
          canvas.width = Math.max(1, Math.round(width * dpr)); canvas.height = Math.max(1, Math.round(height * dpr));
          context.setTransform(dpr, 0, 0, dpr, 0, 0); particles.length = 0;
        } catch (_) { discardCanvas(); }
      }
      schedule();
    }
    const onResize = () => measure();
    root.addEventListener?.('resize', onResize, { passive: true });
    if (typeof root.ResizeObserver === 'function') {
      try {
        observer = new root.ResizeObserver(entries => {
          const entry = entries.find(item => item.target === layer);
          if (entry) measure(entry.contentRect);
        });
        observer.observe(layer);
      } catch (_) { observer?.disconnect(); observer = null; }
    }
    function sync(value) {
      if (destroyed) return;
      active = value === true;
      if (!active) stopFrame();
      else { if (!ready) measure(); schedule(); }
    }
    function reset() {
      if (destroyed) return;
      active = false; stopFrame(); particles.length = 0;
      states.forEach(state => {
        state.segment = ready ? nextSegment(state, null) : null;
        state.angle = null; state.sparkClock = 0;
        if (ready) renderPosition(state, position(state), 0);
      });
      drawSparks(0);
    }
    function destroy() {
      if (destroyed) return;
      destroyed = true; active = false; stopFrame(); observer?.disconnect();
      root.removeEventListener?.('resize', onResize);
      discardCanvas(); layer.classList.toggle('butterfly-flight-ready', wasReady);
      states.forEach((state, index) => {
        const original = originals[index];
        if (original.transform) state.node.style.setProperty('transform', original.transform, original.priority);
        else state.node.style.removeProperty('transform');
      });
      instances.delete(section);
    }
    const api = { sync, reset, destroy };
    instances.set(section, api); measure(); return api;
  }
  root.PatjhadButterflyFlight = { init };
})(window);
