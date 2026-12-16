/* A carpet of photographic autumn leaves responds to a real brush gesture. */
(function (root) {
  'use strict';
  let current;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const random = (low, high) => low + Math.random() * (high - low);
  function init(options = {}) {
    current?.destroy();
    const canvas = options.canvas;
    if (!canvas) return null;
    const doc = root.document || document, reduced = options.reduced;
    const ctx = canvas.getContext?.('2d', { alpha: true });
    const original = { width: canvas.width, height: canvas.height, state: canvas.getAttribute('data-leaf-bed-state') };
    const disposers = [], sources = [], leaves = [];
    let destroyed = false, requested = true, ready = false, cleared = false, clearing = false, gesture = false;
    let frame = 0, epoch = 0, lastTime = null, paintedAt = -Infinity, simulation = 0, progress = -1;
    let width = 0, height = 0, density = 1, sized = false, totalArea = 0, pointer = null, hover = null;
    let rect = { left: 0, top: 0 }, observer;
    const now = () => root.performance?.now?.() || 0;
    const still = () => Boolean(reduced?.matches);
    const exposed = () => !destroyed && requested && !doc.hidden && !still();
    function on(target, type, callback, settings) {
      target?.addEventListener?.(type, callback, settings);
      disposers.push(() => target?.removeEventListener?.(type, callback, settings));
    }
    function state(value) {
      if (canvas.getAttribute('data-leaf-bed-state') !== value) canvas.setAttribute('data-leaf-bed-state', value);
    }
    function report(value, force) {
      value = clamp(value, 0, 1);
      if (force || progress < 0 || Math.abs(value - progress) >= .01 || value === 1 && progress !== 1) {
        progress = value; options.onProgress?.(value);
      }
    }
    function signalGesture() {
      if (!gesture) { gesture = true; options.onGesture?.(); }
    }
    function releasePointer() {
      const held = pointer;
      pointer = hover = null;
      if (held) {
        try { if (canvas.hasPointerCapture?.(held.id)) canvas.releasePointerCapture(held.id); } catch (_) {}
      }
    }
    function stopFrame() {
      if (frame) root.cancelAnimationFrame?.(frame);
      frame = 0; lastTime = null;
    }
    function finish() {
      if (destroyed || cleared) return;
      cleared = true; clearing = false; stopFrame(); releasePointer();
      if (ctx) { ctx.setTransform(density, 0, 0, density, 0, 0); ctx.clearRect(0, 0, width, height); }
      state('cleared'); report(1, true); options.onClear?.();
    }
    function measure() {
      const next = canvas.getBoundingClientRect();
      rect = next;
      const nextWidth = Math.max(0, next.width || 0), nextHeight = Math.max(0, next.height || 0);
      if (!nextWidth || !nextHeight) { sized = false; stopFrame(); releasePointer(); return false; }
      sized = true;
      const nextDensity = Math.min(1.5, root.devicePixelRatio || 1);
      if (nextWidth === width && nextHeight === height && nextDensity === density) return false;
      const ratioX = width ? nextWidth / width : 1, ratioY = height ? nextHeight / height : 1;
      const ratioSize = width && height ? Math.sqrt(Math.max(.001, ratioX * ratioY)) : 1;
      for (const leaf of leaves) {
        leaf.x *= ratioX; leaf.y *= ratioY; leaf.homeX *= ratioX; leaf.homeY *= ratioY;
        leaf.vx *= ratioX; leaf.vy *= ratioY; leaf.size *= ratioSize;
        if (leaf.exit) for (const point of leaf.exit.points) { point.x *= ratioX; point.y *= ratioY; }
      }
      width = nextWidth; height = nextHeight; density = nextDensity;
      canvas.width = Math.max(1, Math.round(width * density)); canvas.height = Math.max(1, Math.round(height * density));
      if (ready && !cleared) draw();
      return true;
    }
    function build() {
      if (destroyed || cleared || !ctx || !sized) return;
      const available = sources.filter(source => source.loaded);
      if (!available.length) return;
      leaves.length = 0; totalArea = 0;
      const count = width < 760 ? 90 : 150;
      const columns = Math.max(3, Math.round(Math.sqrt(count * width / height))), rows = Math.ceil(count / columns);
      for (let index = 0; index < count; index++) {
        const column = index % columns, row = Math.floor(index / columns);
        const size = width < 760 ? random(180, 260) : random(260, 420);
        const x = (column + .5 + random(-.36, .36)) * width / columns;
        const y = (row + .5 + random(-.36, .36)) * height / rows;
        const source = available[index % available.length];
        leaves.push({ source, x, y, homeX: x, homeY: y, size, area: size * size,
          angle: random(-Math.PI, Math.PI), spin: 0, vx: 0, vy: 0, lift: 0, touched: -Infinity,
          displaced: false, removed: false, exit: null, delay: 0, alpha: 1 });
        totalArea += size * size;
      }
      // Interleaved depth bands conceal the grid while retaining dense edge coverage.
      for (let index = leaves.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1));
        [leaves[index], leaves[other]] = [leaves[other], leaves[index]];
      }
      ready = true; state('covered'); report(0, true); draw();
    }
    function cacheSprite(source) {
      // Bake the photographic contact shadow once, never during brush frames.
      try {
        const base = 512, padding = 20;
        const imageHeight = Math.max(1, Math.round(base * source.image.naturalHeight / source.image.naturalWidth));
        const sprite = doc.createElement?.('canvas');
        if (!sprite) return;
        sprite.width = base + padding * 2; sprite.height = imageHeight + padding * 2;
        const paint = sprite.getContext?.('2d', { alpha: true });
        if (!paint) return;
        paint.shadowColor = 'rgba(25,15,7,.35)'; paint.shadowBlur = 9; paint.shadowOffsetX = 3; paint.shadowOffsetY = 5;
        // Muted autumn pigment, baked once so brush frames stay inexpensive.
        paint.filter = 'saturate(.68) brightness(.94) contrast(.94)';
        paint.drawImage(source.image, padding, padding, base, imageHeight);
        source.sprite = sprite; source.spriteWidth = sprite.width / base; source.spriteHeight = sprite.height / base;
      } catch (_) { /* The original image remains a usable canvas fallback. */ }
    }
    function draw() {
      if (!ctx || !width || !height) return;
      ctx.setTransform(density, 0, 0, density, 0, 0); ctx.clearRect(0, 0, width, height);
      for (let layer = 0; layer < 2; layer++) for (const leaf of leaves) {
        if (leaf.removed || (leaf.lift > .02 ? 1 : 0) !== layer) continue;
        const scale = 1 + leaf.lift * .10;
        const source = leaf.source, contentWidth = leaf.size * scale;
        const paintedWidth = contentWidth * (source.spriteWidth || 1);
        const paintedHeight = contentWidth * (source.spriteHeight || source.image.naturalHeight / source.image.naturalWidth);
        ctx.save(); ctx.translate(leaf.x, leaf.y); ctx.rotate(leaf.angle); ctx.globalAlpha = leaf.alpha;
        ctx.drawImage(source.sprite || source.image, -paintedWidth / 2, -paintedHeight / 2, paintedWidth, paintedHeight);
        ctx.restore();
      }
    }
    function moving() { return clearing || leaves.some(leaf => !leaf.removed && (Math.abs(leaf.vx) + Math.abs(leaf.vy) + Math.abs(leaf.spin) > 3 || leaf.lift > .02)); }
    function schedule() {
      if (frame || !exposed() || !ready || cleared || !sized || !moving()) return;
      const token = epoch;
      frame = root.requestAnimationFrame(time => { frame = 0; if (!destroyed && token === epoch) tick(time); });
    }
    function outside(leaf) {
      const radius = leaf.size * .72;
      return leaf.x < -radius || leaf.x > width + radius || leaf.y < -radius || leaf.y > height + radius;
    }
    function chooseExit(leaf) {
      const speed = Math.hypot(leaf.vx, leaf.vy);
      let angle = speed > 50 ? Math.atan2(leaf.vy, leaf.vx) : Math.atan2(leaf.y - height / 2, leaf.x - width / 2);
      angle += random(-.35, .35);
      const distance = Math.hypot(width, height) + leaf.size * 2;
      const end = { x: leaf.x + Math.cos(angle) * distance, y: leaf.y + Math.sin(angle) * distance };
      const duration = random(.95, 1.55);
      leaf.exit = { start: simulation, duration, angle: leaf.angle, turn: random(-1.5, 1.5),
        points: [{ x: leaf.x, y: leaf.y }, { x: leaf.x + leaf.vx * duration / 3, y: leaf.y + leaf.vy * duration / 3 },
          { x: end.x - Math.cos(angle + .24) * distance * .3, y: end.y - Math.sin(angle + .24) * distance * .3 }, end] };
    }
    function beginScatter() {
      if (destroyed || cleared || clearing) return;
      clearing = true; state('clearing');
      for (const leaf of leaves) if (!leaf.removed) leaf.delay = simulation + random(0, .44);
      if (still() || !ready || !ctx) finish(); else schedule();
    }
    function step(dt) {
      simulation += dt;
      const damping = Math.exp(-1.9 * dt), spinDamping = Math.exp(-2.5 * dt);
      let displacedArea = 0, remaining = 0;
      for (const leaf of leaves) {
        if (leaf.removed) { displacedArea += leaf.area; continue; }
        if (clearing && !leaf.exit && simulation >= leaf.delay) chooseExit(leaf);
        if (leaf.exit) {
          const exit = leaf.exit, t = clamp((simulation - exit.start) / exit.duration, 0, 1), inv = 1 - t;
          const [a, b, c, d] = exit.points;
          leaf.x = inv * inv * inv * a.x + 3 * inv * inv * t * b.x + 3 * inv * t * t * c.x + t * t * t * d.x;
          leaf.y = inv * inv * inv * a.y + 3 * inv * inv * t * b.y + 3 * inv * t * t * c.y + t * t * t * d.y;
          leaf.angle = exit.angle + exit.turn * t * t; leaf.lift = Math.sin(Math.PI * t) * .7;
          leaf.alpha = 1 - clamp((t - .72) / .28, 0, 1);
          if (t >= 1 || outside(leaf)) leaf.removed = true;
        } else {
          leaf.x += leaf.vx * dt; leaf.y += leaf.vy * dt; leaf.angle += leaf.spin * dt;
          leaf.vx *= damping; leaf.vy *= damping; leaf.spin *= spinDamping; leaf.lift *= Math.exp(-2.8 * dt);
          if (outside(leaf)) leaf.removed = true;
        }
        if (leaf.removed || Math.hypot(leaf.x - leaf.homeX, leaf.y - leaf.homeY) > leaf.size * .90) leaf.displaced = true;
        if (leaf.displaced) displacedArea += leaf.area;
        if (!leaf.removed) remaining++;
      }
      report(totalArea ? displacedArea / totalArea : 0);
      if (!clearing && totalArea && displacedArea / totalArea >= .70) beginScatter();
      if (clearing && remaining === 0) finish();
    }
    function tick(time) {
      if (!exposed() || cleared || !sized) { lastTime = null; return; }
      if (lastTime == null) lastTime = time;
      const elapsed = Math.min(.064, Math.max(0, (time - lastTime) / 1000)); lastTime = time;
      if (elapsed) {
        const steps = Math.ceil(elapsed / .016);
        for (let index = 0; index < steps && !cleared; index++) step(elapsed / steps);
      }
      if (!cleared && time - paintedAt >= 1000 / 30) { paintedAt = time; draw(); }
      if (!cleared && moving()) schedule(); else if (!cleared) { lastTime = null; state('covered'); draw(); }
    }
    function point(event) { return { x: event.clientX - rect.left, y: event.clientY - rect.top, time: now() }; }
    function brush(from, to) {
      const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy);
      if (length < 3 || !ready || clearing || !exposed()) return;
      const seconds = Math.max(.016, (to.time - from.time) / 1000), speed = Math.min(1800, length / seconds);
      const directionX = dx / length, directionY = dy / length, radius = width < 760 ? 96 : 112;
      let affected = false;
      for (const leaf of leaves) {
        if (leaf.removed || to.time - leaf.touched < 55) continue;
        const along = clamp(((leaf.x - from.x) * dx + (leaf.y - from.y) * dy) / (length * length), 0, 1);
        const nearX = from.x + dx * along, nearY = from.y + dy * along;
        const distance = Math.hypot(leaf.x - nearX, leaf.y - nearY), reach = radius + leaf.size * .14;
        if (distance >= reach) continue;
        const weight = Math.pow(1 - distance / reach, .55), impulse = (520 + speed * .34) * weight;
        const side = (leaf.x - nearX) * -directionY + (leaf.y - nearY) * directionX;
        leaf.vx = leaf.vx * .3 + directionX * impulse - directionY * side * 1.35;
        leaf.vy = leaf.vy * .3 + directionY * impulse + directionX * side * 1.35;
        leaf.spin += clamp(side / reach, -1, 1) * 2.1 + random(-.65, .65);
        leaf.lift = Math.min(1, leaf.lift + .45 * weight); leaf.touched = to.time; affected = true;
      }
      if (affected) { signalGesture(); state('brushing'); schedule(); }
    }
    function pointerDown(event) {
      if (event.isTrusted !== true || !exposed() || !ready || !sized || clearing || cleared || event.button > 0) return;
      signalGesture(); pointer = { id: event.pointerId, last: point(event) }; hover = null;
      try { canvas.setPointerCapture?.(event.pointerId); } catch (_) {}
    }
    function pointerMove(event) {
      if (event.isTrusted !== true || !exposed() || !ready || !sized || cleared || clearing) return;
      const next = point(event);
      if (pointer && pointer.id === event.pointerId) { brush(pointer.last, next); pointer.last = next; }
      else if (event.pointerType === 'mouse' && !event.buttons) { if (hover) brush(hover, next); hover = next; }
    }
    function pointerEnd(event) { if (pointer && pointer.id === event.pointerId) releasePointer(); }
    function visibility() { if (!exposed()) { stopFrame(); releasePointer(); } else schedule(); }
    function resize() {
      if (destroyed) return;
      measure();
      if (ready && !leaves.length && sized && !cleared) build();
      schedule();
    }
    on(canvas, 'pointerdown', pointerDown); on(canvas, 'pointermove', pointerMove, { passive: true });
    on(canvas, 'pointerup', pointerEnd); on(canvas, 'pointercancel', pointerEnd); on(canvas, 'lostpointercapture', pointerEnd);
    on(canvas, 'pointerleave', () => { if (!pointer) hover = null; });
    on(doc, 'visibilitychange', visibility); on(root, 'pagehide', () => controller.pause()); on(root, 'pageshow', () => controller.resume());
    on(root, 'resize', resize); on(reduced, 'change', () => { if (still() && !cleared) finish(); else visibility(); });
    if (root.ResizeObserver) { observer = new root.ResizeObserver(resize); observer.observe(canvas); }
    const controller = {
      clear() { if (destroyed || cleared) return; signalGesture(); beginScatter(); },
      pause() { if (destroyed) return; requested = false; stopFrame(); releasePointer(); },
      resume() { if (destroyed) return; requested = true; visibility(); },
      reset() {
        if (destroyed) return;
        epoch++; stopFrame(); releasePointer(); leaves.length = 0;
        cleared = clearing = gesture = false; simulation = 0; progress = -1; paintedAt = -Infinity;
        if (still() || !ctx) finish();
        else if (sources.some(source => source.loaded)) { ready = true; build(); }
        else if (sources.length && sources.every(source => source.settled)) finish();
        else { ready = false; state('loading'); report(0, true); }
      },
      destroy() {
        if (destroyed) return;
        destroyed = true; epoch++; stopFrame(); releasePointer(); observer?.disconnect(); disposers.splice(0).reverse().forEach(dispose => dispose());
        leaves.length = 0; sources.length = 0;
        if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); }
        canvas.width = original.width; canvas.height = original.height;
        if (original.state == null) canvas.removeAttribute('data-leaf-bed-state'); else canvas.setAttribute('data-leaf-bed-state', original.state);
        if (current === controller) current = null;
      }
    };
    current = controller; measure(); state('loading'); report(0, true);
    if (still() || !ctx) { finish(); return controller; }
    const assets = [...new Set((options.assets || []).filter(Boolean))];
    if (!assets.length || !root.Image) { finish(); return controller; }
    let pending = assets.length;
    function accepted(source, success) {
      if (destroyed || source.settled) return;
      source.settled = true; source.loaded = success && source.image.naturalWidth > 0 && source.image.naturalHeight > 0;
      if (source.loaded) cacheSprite(source);
      pending--;
      if (!pending && !cleared) {
        if (!sources.some(item => item.loaded)) finish();
        else { ready = true; build(); if (clearing) beginScatter(); }
      }
    }
    for (const asset of assets) {
      const image = new root.Image(), source = { image, loaded: false, settled: false };
      sources.push(source); on(image, 'load', () => accepted(source, true)); on(image, 'error', () => accepted(source, false)); image.src = asset;
      if (image.complete) accepted(source, image.naturalWidth > 0);
    }
    return controller;
  }
  root.PatjhadLeafBed = { init };
})(window);
