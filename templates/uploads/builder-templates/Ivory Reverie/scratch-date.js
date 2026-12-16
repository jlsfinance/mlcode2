/* Ivory Reverie — a real, finite foil scratch reveal. No animation loop. */
(() => {
  'use strict';
  const card = document.getElementById('date-scratch');
  const canvas = document.getElementById('date-coating');
  const content = document.getElementById('scratch-date-content');
  const actions = document.getElementById('scratch-actions');
  const alternative = document.getElementById('reveal-date');
  const calendar = document.getElementById('save-date');
  if (!card || !canvas || !window.__WEDDING_CONFIG__ || getComputedStyle(canvas).position !== 'absolute') return;
  let context;
  try { context = canvas.getContext('2d'); } catch { return; }
  if (!context) return;
  const mask = document.createElement('canvas');
  const coverage = mask.getContext('2d', { willReadFrequently: true });
  if (!coverage) return;
  const motion = window.EverafterKeepsake.motionPreference();
  const events = new AbortController();
  const strokes = [];
  const pending = [];
  let width = 0, height = 0, radius = 0, pointer = null, current = null;
  let revealed = false, lastCheck = 0, frame = 0, resize;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function erase(ctx, points, start, w, h, size) {
    const first = points[Math.max(0, start - 1)];
    if (!first) return;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = ctx.fillStyle = '#000';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size * 2;
    ctx.beginPath();
    ctx.moveTo(first.x * w, first.y * h);
    for (let i = Math.max(1, start); i < points.length; i++) ctx.lineTo(points[i].x * w, points[i].y * h);
    ctx.stroke();
    // A new stroke starts with a visible dot, including a single tap.
    if (!start) {
      ctx.beginPath();
      ctx.arc(first.x * w, first.y * h, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function paint() {
    flush();
    if (revealed) return;
    const w = card.clientWidth, h = card.clientHeight;
    if (!w || !h) return;
    width = w; height = h; radius = Math.max(18, Math.min(30, w * .065));
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    const foil = context.createLinearGradient(0, 0, w, h);
    foil.addColorStop(0, '#d1baa1');
    foil.addColorStop(.26, '#f2e5d0');
    foil.addColorStop(.49, '#ddc8aa');
    foil.addColorStop(.72, '#f5e9d5');
    foil.addColorStop(1, '#cdb294');
    context.fillStyle = foil;
    context.fillRect(0, 0, w, h);
    // Deterministic fine grain, drawn only at initialization or a real resize.
    let seed = 73;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < w * h / 65; i++) {
      context.fillStyle = i % 2 ? '#fffaf02e' : '#7a523014';
      context.fillRect(random() * w, random() * h, random() * 1.4 + .3, .6);
    }
    context.strokeStyle = '#98745488'; context.lineWidth = .7;
    roundRect(context, 10, 10, w - 20, h - 20, 15); context.stroke();
    context.strokeStyle = '#fffcf0c0';
    roundRect(context, 14, 14, w - 28, h - 28, 12); context.stroke();
    context.save();
    context.translate(w / 2, h * .23);
    context.strokeStyle = '#8b624a'; context.lineWidth = .85;
    context.beginPath();
    context.moveTo(0, 0);
    context.bezierCurveTo(-30, -28, -38, 12, -2, 2);
    context.bezierCurveTo(30, -28, 38, 12, 2, 2);
    context.moveTo(-1, 3); context.bezierCurveTo(-5, 17, -20, 19, -26, 18);
    context.moveTo(1, 3); context.bezierCurveTo(5, 17, 20, 19, 26, 18);
    context.stroke(); context.restore();
    context.fillStyle = '#684936'; context.textAlign = 'center'; context.textBaseline = 'middle';
    context.font = `italic ${Math.min(33, w / 9)}px Cormorant, Georgia, serif`;
    context.fillText('One beautiful day.', w / 2, h * .48);
    context.font = `${Math.min(35, w / 8.4)}px Pinyon, cursive`;
    context.fillText('Waiting for us.', w / 2, h * .65);
    context.font = '9px Arial, sans-serif';
    context.fillStyle = '#826149';
    context.fillText('SCRATCH TO UNCOVER', w / 2, h * .84);
    mask.width = 100;
    mask.height = Math.max(1, Math.round(100 * h / w));
    coverage.fillStyle = '#000'; coverage.fillRect(0, 0, mask.width, mask.height);
    for (const stroke of strokes) {
      erase(context, stroke, 0, w, h, radius);
      erase(coverage, stroke, 0, mask.width, mask.height, radius * mask.width / w);
    }
  }

  function reveal(fromButton = false) {
    if (revealed) return;
    revealed = true;
    if (pointer !== null && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    pointer = null; current = null;
    cancelAnimationFrame(frame); frame = 0; pending.length = 0;
    events.abort(); resize?.disconnect();
    card.classList.add('is-revealed');
    content.removeAttribute('aria-hidden');
    calendar.disabled = false;
    document.getElementById('scratch-guide').textContent = 'A date to remember. Together.';
    document.getElementById('scratch-status').textContent = `Our wedding date is ${content.querySelector('[data-date-long]').textContent}. You can now save it to your calendar.`;
    if (fromButton) calendar.focus({ preventScroll: true });
    alternative.hidden = true;
    if (motion.matches) canvas.style.transition = 'none';
    strokes.length = 0;
  }

  function checkProgress() {
    if (revealed) return;
    const pixels = coverage.getImageData(0, 0, mask.width, mask.height).data;
    let cleared = 0;
    for (let i = 3; i < pixels.length; i += 4) cleared += 1 - pixels[i] / 255;
    const fraction = cleared / (pixels.length / 4);
    card.dataset.scratched = fraction.toFixed(3);
    if (fraction >= .45) reveal();
    lastCheck = performance.now();
  }

  function flush() {
    cancelAnimationFrame(frame); frame = 0;
    if (revealed || !current || !pending.length) return;
    // Read geometry once per rendered batch, never once per coalesced sample.
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) { pending.length = 0; return; }
    const start = current.length;
    for (const sample of pending) {
      const next = { x: (sample.x - bounds.left) / bounds.width, y: (sample.y - bounds.top) / bounds.height };
      const previous = current[current.length - 1];
      if (!previous || next.x !== previous.x || next.y !== previous.y) current.push(next);
    }
    pending.length = 0;
    if (current.length === start) return;
    // Connected round joins preserve the gesture without filtering latency.
    erase(context, current, start, width, height, radius);
    erase(coverage, current, start, mask.width, mask.height, radius * mask.width / width);
  }

  function queue(event) {
    pending.push({ x: event.clientX, y: event.clientY });
    if (frame) return;
    frame = requestAnimationFrame(() => {
      try {
        flush();
        if (performance.now() - lastCheck > 140) checkProgress();
      } catch { reveal(); }
    });
  }

  try {
    // All hidden state is installed only after the first coating paints successfully.
    paint();
    if (!width || !height) return;
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || revealed || pointer !== null) return;
      pointer = event.pointerId; current = []; strokes.push(current);
      canvas.setPointerCapture(pointer); queue(event); flush();
    }, { signal: events.signal });
    canvas.addEventListener('pointermove', event => {
      if (event.pointerId !== pointer || !current) return;
      const points = event.getCoalescedEvents?.() || [];
      for (const sample of points.length ? points : [event]) queue(sample);
    }, { signal: events.signal });
    const stopStroke = event => {
      if (event.pointerId !== pointer) return;
      if (event.type === 'pointerup') queue(event);
      flush();
      pointer = null; current = null;
      checkProgress();
    };
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, stopStroke, { signal: events.signal });
    alternative.addEventListener('click', () => reveal(true), { signal: events.signal });
    window.addEventListener('beforeprint', () => reveal(), { signal: events.signal });
    if ('ResizeObserver' in window) {
      resize = new ResizeObserver(() => {
        if (card.clientWidth === width && card.clientHeight === height) return;
        try { paint(); } catch { reveal(); }
      });
      resize.observe(card);
    }
    document.fonts?.ready.then(() => { try { paint(); } catch { reveal(); } });
    card.classList.add('is-scratch-ready');
    canvas.hidden = false;
    content.setAttribute('aria-hidden', 'true');
    actions.hidden = false;
    calendar.disabled = true;
  } catch {
    // Unsupported canvas/pointer features leave the complete invitation available.
    cancelAnimationFrame(frame); frame = 0; pending.length = 0;
    events.abort(); resize?.disconnect();
    card.classList.remove('is-scratch-ready');
    canvas.hidden = true;
    content.removeAttribute('aria-hidden');
    calendar.disabled = false;
    actions.hidden = true;
  }
})();
