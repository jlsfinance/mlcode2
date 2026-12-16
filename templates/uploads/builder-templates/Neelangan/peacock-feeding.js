/* A little offering: pointer-driven cloth pouch, falling grain, then a filmed peck. */
(function (root) {
  'use strict';
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const ease = n => { const t = clamp(n); return t * t * t * (t * (t * 6 - 15) + 10); };
  const mix = (a, b, t) => a + (b - a) * t;
  function init({ gate, sourcePoint, onPour, onGesture, onInteract, onRest } = {}) {
    const doc = root.document, pouch = doc.getElementById('prelude-potli');
    const layer = doc.getElementById('prelude-feeding'), canvas = doc.getElementById('prelude-grains');
    const instruction = doc.getElementById('prelude-instruction');
    const headline = instruction?.querySelector('span'), detail = instruction?.querySelector('p');
    const context = canvas?.getContext?.('2d'), listeners = [];
    const reduced = root.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false };
    let state = 'waiting', active = true, destroyed = false, raf = 0, last = null;
    let width = 1, height = 1, size = 110, home, spot, pour, position, from;
    let pointer = null, travelled = 0, pulled = 0, elapsed = 0, consumed = 0, delivered = false;
    let grainList = [], gesture = false, keyboard = false, suppressClick = false;
    let dragTarget = null, copy = null, consumption = null, completion = null, consumptionGoal = 0;
    const now = () => root.performance?.now() ?? Date.now();
    function on(node, name, fn) { node?.addEventListener(name, fn); listeners.push(() => node?.removeEventListener(name, fn)); }
    function set(name, value) { gate.style.setProperty(name, String(value)); }
    function writeWords(title, subtitle) { if (headline) headline.textContent = title; if (detail) detail.textContent = subtitle; }
    function words(title, subtitle, immediate = false) {
      if (immediate || reduced.matches || !headline?.textContent) {
        copy = null; writeWords(title, subtitle); set('--feeding-copy-opacity', 1); set('--feeding-copy-offset', '0px');
      } else {
        copy = { title, subtitle, elapsed: 0, swapped: false };
        schedule();
      }
    }
    function change(value) { state = value; gate.dataset.feeding = value; }
    function notify(key) { onInteract?.(); if (!gesture) { gesture = true; keyboard = key; onGesture?.(key); } }
    function stop() { if (raf) root.cancelAnimationFrame(raf); raf = 0; last = null; }
    function dragUnsettled() {
      return dragTarget && (Math.hypot(position.x - dragTarget.x, position.y - dragTarget.y) > .04 || Math.abs(position.turn - dragTarget.turn) > .02);
    }
    function needsFrame() { return ['pouring', 'returning'].includes(state) || (state === 'dragging' && dragUnsettled()) || copy || consumption || completion; }
    function schedule() {
      if (!raf && active && !destroyed && needsFrame()) {
        if (last === null) last = now();
        raf = root.requestAnimationFrame(frame);
      }
    }
    function setPose(point, turn = 0, opacity = 1) {
      position = { x: point.x, y: point.y, turn, opacity };
      set('--potli-x', point.x.toFixed(2) + 'px'); set('--potli-y', point.y.toFixed(2) + 'px');
      set('--potli-turn', turn.toFixed(2) + 'deg'); set('--potli-opacity', opacity.toFixed(3));
      set('--potli-cord-opacity', (opacity * (1 - ease(Math.abs(turn) / 45))).toFixed(3));
    }
    function poseAt(time) {
      const reach = ease(time / 540), retreat = ease((time - 1500) / 600);
      return { x: mix(mix(from.x, pour.x, reach), pour.x, retreat),
        y: mix(mix(from.y, pour.y, reach), pour.y - size * .28, retreat),
        turn: mix(from.turn, 112, ease((time - 100) / 560)) - 30 * retreat, opacity: from.opacity * (1 - retreat) };
    }
    function consumeTo(target, duration = 180) {
      if (target <= consumptionGoal) return;
      consumptionGoal = target;
      if (reduced.matches) { consumed = target; consumption = null; }
      else consumption = { from: consumed, to: target, elapsed: 0, duration };
      schedule();
    }
    function settlePose() {
      const t = ease(completion.elapsed / 480);
      elapsed = mix(completion.startElapsed, completion.endElapsed, t);
      setPose({ x: mix(completion.from.x, pour.x, t), y: mix(completion.from.y, pour.y - size * .28, t) },
        mix(completion.from.turn, 82, t), completion.from.opacity * (1 - t));
      if (t >= 1) completion = null;
    }
    function animateDetails(delta) {
      if (copy) {
        copy.elapsed += delta;
        if (copy.elapsed >= 140 && !copy.swapped) { writeWords(copy.title, copy.subtitle); copy.swapped = true; }
        const opacity = copy.swapped ? ease((copy.elapsed - 140) / 220) : 1 - ease(copy.elapsed / 140);
        set('--feeding-copy-opacity', opacity.toFixed(3));
        set('--feeding-copy-offset', ((copy.swapped ? 3 : -3) * (1 - opacity)).toFixed(2) + 'px');
        if (copy.elapsed >= 360) copy = null;
      }
      if (consumption) {
        consumption.elapsed += delta;
        const t = ease(consumption.elapsed / consumption.duration);
        consumed = mix(consumption.from, consumption.to, t);
        if (t >= 1) consumption = null;
      }
      if (completion) { completion.elapsed += delta; settlePose(); }
    }
    function mouthAt(time) {
      const pose = poseAt(time), angle = pose.turn * Math.PI / 180;
      return { x: pose.x + Math.sin(angle) * size * .22, y: pose.y - Math.cos(angle) * size * .22 };
    }
    function measure() {
      const previousWidth = width, previousHeight = height;
      width = Math.max(1, root.innerWidth); height = Math.max(1, root.innerHeight);
      size = width / height >= 4 / 3 ? clamp(height * .125, 70, 96) : clamp(width * .16, 56, 90);
      const ground = sourcePoint(.835, .795);
      spot = { x: clamp(ground.x, 22, width - 22), y: clamp(ground.y, height * .56, height - 82), spread: clamp(720 * ground.scale * .045, 13, 25) };
      // The offering lives above the bird. Pull straight down, then the open
      // mouth tips over its beak position; no sideways trip across the floor.
      const column = clamp(spot.x - size * .205, size * .62, width - size * .62);
      home = { x: column, y: Math.max(size * .85, height * .255) };
      pour = { x: column, y: Math.max(home.y + 58, Math.min(height * .41, spot.y - size * 1.8)) };
      set('--potli-size', size.toFixed(2) + 'px');
      set('--potli-home-x', home.x.toFixed(2) + 'px'); set('--potli-home-y', home.y.toFixed(2) + 'px');
      set('--grain-x', spot.x.toFixed(2) + 'px'); set('--grain-y', spot.y.toFixed(2) + 'px');
      set('--potli-pull-distance', (pour.y - home.y).toFixed(2) + 'px');
      if (canvas) {
        const ratio = Math.min(root.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
        context?.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      if (state === 'waiting' || state === 'dragging') { releasePointer(); dragTarget = null; change('waiting'); setPose(home); if (gesture) onRest?.(); }
      else if (state === 'pouring') {
        from = { ...from, x: from.x / previousWidth * width, y: from.y / previousHeight * height };
        buildGrains();
        const pose = poseAt(elapsed); setPose(pose, pose.turn, pose.opacity);
      } else if (completion) {
        completion.from = { ...completion.from, x: completion.from.x / previousWidth * width, y: completion.from.y / previousHeight * height };
        buildGrains(); settlePose();
      }
      draw();
    }
    function buildGrains() {
      grainList = Array.from({ length: 56 }, (_, i) => {
        // A stable irregular scatter rather than one geometric ring.
        const a = i * 2.399963, radius = Math.sqrt((i + .5) / 56);
        return { delay: 570 + i * 12, duration: clamp(Math.sqrt(Math.max(30, spot.y - pour.y) / 850) * 1000, 420, 750) + (i % 7) * 12,
          dx: Math.cos(a) * radius * spot.spread, dy: Math.sin(a) * radius * 5.5,
          size: 1.35 + (i % 4) * .22, angle: a, fade: .10 + (i % 11) / 13, remain: i % 3 === 0 };
      });
    }
    function draw() {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      if (state === 'waiting' || state === 'dragging') return;
      grainList.forEach(grain => {
        if (elapsed < grain.delay) return;
        const progress = clamp((elapsed - grain.delay) / grain.duration), start = mouthAt(grain.delay);
        const end = { x: spot.x + grain.dx, y: spot.y + grain.dy };
        const bounce = progress >= 1 ? Math.max(0, 1 - (elapsed - grain.delay - grain.duration) / 220) : 0;
        const x = mix(start.x, end.x, progress), y = mix(start.y, end.y, progress * progress) - Math.sin(bounce * Math.PI) * 3;
        const eaten = ease((consumed - grain.fade) / .24);
        const alpha = (grain.remain ? 1 - eaten * .3 : 1 - eaten) * ease((elapsed - grain.delay) / 70);
        if (alpha <= 0) return;
        context.save(); context.globalAlpha = alpha * progress * .24;
        context.fillStyle = '#3c2c17'; context.beginPath(); context.ellipse(end.x + 1, end.y + 1.5, grain.size * 1.35, grain.size * .54, grain.angle, 0, Math.PI * 2); context.fill();
        context.globalAlpha = alpha; context.translate(x, y); context.rotate(grain.angle + progress * 3);
        context.fillStyle = ['#e8c48a', '#ceb078', '#f3d9a2', '#b89559'][Math.round(grain.size * 10) % 4];
        context.beginPath(); context.ellipse(0, 0, grain.size * 1.2, grain.size * .58, 0, 0, Math.PI * 2); context.fill();
        context.strokeStyle = 'rgba(112,77,30,.35)'; context.lineWidth = .4; context.beginPath(); context.moveTo(-grain.size * .5, 0); context.lineTo(grain.size * .5, 0); context.stroke();
        context.restore();
      });
    }
    function startPour(key = false) {
      if (!active || destroyed || !['waiting', 'dragging'].includes(state)) return;
      notify(key); releasePointer(); stop(); dragTarget = null; change('pouring'); from = { ...position }; elapsed = 0; consumed = consumptionGoal = 0;
      consumption = completion = null;
      pouch.disabled = true; buildGrains();
      words('A moment to savour', 'Watch him enjoy your little offering');
      schedule();
    }
    function frame(stamp) {
      raf = 0;
      if (!active || destroyed) { stop(); return; }
      const delta = Math.max(0, stamp - (last ?? stamp)); last = stamp;
      animateDetails(delta);
      if (state === 'dragging' && dragTarget) {
        const t = reduced.matches ? 1 : 1 - Math.exp(-delta / 28);
        setPose({ x: mix(position.x, dragTarget.x, t), y: mix(position.y, dragTarget.y, t) }, mix(position.turn, dragTarget.turn, t));
        if (!dragUnsettled()) { setPose(dragTarget, dragTarget.turn); dragTarget = null; }
      } else if (state === 'returning') {
        elapsed += delta;
        const t = ease(elapsed / 420); setPose({ x: mix(from.x, home.x, t), y: mix(from.y, home.y, t) }, mix(from.turn, 0, t));
        if (t >= 1) { change('waiting'); onRest?.(); }
      } else if (state === 'pouring') {
        elapsed += delta;
        const pose = poseAt(elapsed); setPose(pose, pose.turn, pose.opacity);
        if (!delivered && elapsed >= 650) gate.dataset.feedingBeat = 'scattering';
        if (!delivered && elapsed >= 1300) { delivered = true; onPour?.(); }
        if (state === 'pouring' && elapsed >= 2120) change('eating');
      }
      draw(); if (needsFrame()) schedule(); else stop();
    }
    function releasePointer() {
      if (pointer !== null) { try { pouch.releasePointerCapture?.(pointer.id); } catch (_) { /* a cancelled touch already released it */ } }
      pointer = null;
    }
    function down(event) {
      if (!active || state !== 'waiting' || (event.button !== undefined && event.button !== 0) || event.isPrimary === false) return;
      event.preventDefault(); notify(false); suppressClick = false; travelled = pulled = 0;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, start: { ...position } };
      dragTarget = null;
      pouch.setPointerCapture?.(event.pointerId); change('dragging');
    }
    function move(event) {
      if (!pointer || event.pointerId !== pointer.id || state !== 'dragging') return;
      event.preventDefault();
      const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      travelled = Math.max(travelled, Math.hypot(dx, dy));
      pulled = Math.max(0, dy);
      const progress = clamp(pulled / (pour.y - home.y));
      const next = { x: clamp(pointer.start.x + clamp(dx * .16, -10, 10), size * .5, width - size * .5), y: pointer.start.y + clamp(dy, -12, pour.y - home.y) };
      dragTarget = { ...next, turn: progress * 15 + clamp(dx / 18, -4, 4) };
      if (reduced.matches) { setPose(dragTarget, dragTarget.turn); dragTarget = null; draw(); }
      else schedule();
      if (progress >= .72) { suppressClick = true; startPour(); }
    }
    function returnHome() {
      stop(); dragTarget = null; from = { ...position }; elapsed = 0;
      if (reduced.matches) { change('waiting'); setPose(home); draw(); onRest?.(); }
      else change('returning');
      schedule();
    }
    function up(event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      const moved = travelled, downward = pulled; releasePointer(); suppressClick = moved > 8;
      if (downward >= 32) startPour();
      else if (moved > 8) returnHome();
      else { stop(); dragTarget = null; change('waiting'); setPose(home); draw(); schedule(); onRest?.(); }
    }
    function cancel(event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      releasePointer(); suppressClick = true; returnHome();
    }
    function reset() {
      stop(); releasePointer(); active = true; delivered = gesture = keyboard = suppressClick = false;
      dragTarget = copy = consumption = completion = null;
      elapsed = consumed = consumptionGoal = travelled = pulled = 0; grainList = []; change('waiting'); gate.dataset.feedingBeat = 'waiting';
      layer.hidden = false; pouch.disabled = false;
      words('Make a little friend', 'Pull the pouch down to feed the peacock', true); measure();
    }
    const api = {
      reset, measure,
      sync(value) {
        active = !!value;
        if (!active) {
          stop();
          if (state === 'dragging') { releasePointer(); dragTarget = null; change('waiting'); setPose(home); draw(); }
        } else { if (state === 'waiting' && gesture) onRest?.(); schedule(); }
      },
      update(time) {
        consumeTo(ease((time - 3.0) / 1.25));
        gate.dataset.feedingBeat = time >= 3 && time <= 4.3 ? 'pecking' : time > 4.3 ? 'looking-up' : 'approaching';
        draw();
      },
      complete() {
        stop(); releasePointer(); dragTarget = null; change('ready'); gate.dataset.feedingBeat = 'ready';
        completion = { from: { ...position }, startElapsed: elapsed, endElapsed: Math.max(elapsed, 2120), elapsed: 0 };
        consumeTo(1.3, 480);
        if (reduced.matches) { completion.elapsed = 480; settlePose(); }
        words('Touch the peacock', 'and watch him take flight');
        draw(); if (needsFrame()) schedule(); else stop();
        if (keyboard) doc.getElementById('prelude-peacock')?.focus?.({ preventScroll: true });
      },
      finish() { stop(); releasePointer(); active = false; dragTarget = copy = consumption = completion = null; change('finished'); pouch.disabled = true; layer.hidden = true; },
      focusInitial() { pouch.focus?.({ preventScroll: true }); },
      destroy() { api.finish(); destroyed = true; listeners.splice(0).forEach(off => off()); }
    };
    on(pouch, 'pointerdown', down); on(pouch, 'pointermove', move); on(pouch, 'pointerup', up);
    on(pouch, 'pointercancel', cancel); on(pouch, 'lostpointercapture', cancel);
    on(pouch, 'click', event => { if (!suppressClick || event.detail === 0) startPour(event.detail === 0); suppressClick = false; });
    on(pouch, 'dragstart', event => event.preventDefault());
    return api;
  }
  root.NeelanganPeacockFeeding = { init };
})(typeof window !== 'undefined' ? window : globalThis);
