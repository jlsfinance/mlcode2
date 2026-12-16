/* A finite pencil-to-colour reveal of the selected portrait. A customer's photo
   supplies both the generated graphite drawing and the original colour pass. */
(() => {
  'use strict';
  const stage = document.querySelector('[data-portrait]');
  if (stage?.dataset.empty === 'true') {
    window.MoonlitPortrait = {start(){},finish(){},reset(){},setPaused(){},isFinished:()=>true};
    return;
  }
  const canvas = document.querySelector('[data-paint-canvas]');
  const sketchCanvas = document.querySelector('[data-sketch-canvas]');
  const brush = document.querySelector('[data-brush]');
  const caption = document.querySelector('[data-paint-caption]');
  const fallback = document.querySelector('[data-portrait-fallback]');
  const cloud = document.querySelector('[data-cloud]');
  // The content adapter supplies the saved opening photo before this script runs.
  const sketchSrc = stage.dataset.sketchSrc || 'assets/quiet-window.webp';
  const paintingSrc = stage.dataset.paintSrc || 'assets/quiet-window.webp';
  const portraitAlt = stage.dataset.portraitAlt || 'A portrait, painted just for you.';
  fallback.src = paintingSrc;
  fallback.alt = portraitAlt;
  stage.setAttribute('aria-label', portraitAlt);
  const context = canvas.getContext('2d', { alpha: true });
  const sketchContext = sketchCanvas?.getContext('2d', { alpha: true });
  const W = 300, H = 420, RESOLUTION = 1.5;
  canvas.width = W * RESOLUTION;
  canvas.height = H * RESOLUTION;
  context?.scale(RESOLUTION, RESOLUTION);
  if (sketchCanvas) { sketchCanvas.width = W * RESOLUTION; sketchCanvas.height = H * RESOLUTION; }
  sketchContext?.scale(RESOLUTION, RESOLUTION);
  let token = 0, started = false, finished = false, paused = false, inView = true;
  let raf = 0, previousTime = 0, elapsed = 0, activeStroke = -1, drawnPoint = 0;
  let instantRequested = false, scaleX = 1, scaleY = 1;
  let sketch, painting, sketchPrepared = false, timeline = [];

  function load(src, cors = false) {
    const image = new Image();
    image.decoding = 'async';
    if (cors) image.crossOrigin = 'anonymous';
    return new Promise((resolve, reject) => {
      image.onload = () => {
        Promise.resolve(typeof image.decode === 'function' ? image.decode() : undefined).then(() => {
          if (!image.naturalWidth || !image.naturalHeight) throw new Error('Portrait artwork is empty');
          resolve(image);
        }).catch(reject);
      };
      image.onerror = () => reject(new Error('Portrait artwork unavailable'));
      image.src = src;
    });
  }
  // Owned uploads allow CORS. A displayable external photo without pixel access
  // still gets a separate monochrome first layer, never an early colour reveal.
  function loadPhoto(src) {
    let remote = false;
    try { remote = new URL(src, document.baseURI).origin !== new URL(document.baseURI).origin; } catch (_) {}
    return load(src, remote).catch(error => remote ? load(src) : Promise.reject(error));
  }
  const paintingReady = loadPhoto(paintingSrc);
  const ready = Promise.allSettled([sketchSrc === paintingSrc ? paintingReady : load(sketchSrc), paintingReady]).then(results => {
    sketch = results[0].status === 'fulfilled' ? results[0].value : null;
    painting = results[1].status === 'fulfilled' ? results[1].value : null;
    stage.dataset.sketchMode = sketchSrc === paintingSrc ? 'pending' : 'provided';
    return Boolean(sketch && painting);
  });
  function prepareSketch() {
    if (sketchPrepared || sketchSrc !== paintingSrc) return;
    sketchPrepared = true;
    if (painting) {
      let generated;
      try { generated = window.MoonlitPencil?.create(painting, W * RESOLUTION, H * RESOLUTION); } catch (_) {}
      sketch = generated || painting;
      stage.dataset.sketchMode = generated ? 'pencil' : 'monochrome';
    }
  }

  function phase(value, text) {
    if (stage.dataset.phase === value) return;
    stage.dataset.phase = value;
    cloud.hidden = value !== 'finished';
    const key = {waiting:'portraitWaiting',sketching:'portraitSketching',painting:'portraitPainting',finished:'portraitFinished'}[value];
    caption.dataset.moonlitWord = key || '';
    caption.textContent = key ? MoonlitContent.text(key) : text;
    window.dispatchEvent(new CustomEvent('moonlit:portraitphase', { detail: value }));
  }
  function size() {
    scaleX = stage.clientWidth / W;
    scaleY = stage.clientHeight / H;
  }
  function position(point, angle = 0) {
    // The actual bristle tip is at20%/93.8% of the photographic brush.
    const bw = 90, bh = bw * 600 / 337;
    brush.style.transform = `translate(${point.x * scaleX - bw * .2}px,${point.y * scaleY - bh * .938}px) rotate(${angle}deg)`;
  }
  function curve(row, count, pass) {
    const y = 12 + row * (H - 24) / (count - 1);
    const reverse = (row + pass) % 2 === 1;
    return Array.from({ length: 81 }, (_, i) => {
      const t = i / 80;
      return {
        x: reverse ? 310 - 320 * t : -10 + 320 * t,
        y: y + Math.sin(t * Math.PI * 2 + row * .7) * 5 + (t - .5) * (pass ? 12 : -8)
      };
    });
  }
  function makeTimeline() {
    let time = 850;
    const result = [];
    for (let pass = 0; pass < 2; pass++) {
      const count = 21;
      const duration = pass ? 850 : 650;
      for (let row = 0; row < count; row++) {
        const points = curve(row, count, pass);
        result.push({ pass, points, start: time, duration, end: time + duration, width: 31 });
        time += duration + 110;
      }
      time += 650;
    }
    return result;
  }
  function fitImage(image, target = context) {
    const imageWidth = image.naturalWidth || image.width, imageHeight = image.naturalHeight || image.height;
    const scale = Math.min(W / imageWidth, H / imageHeight);
    const width = imageWidth * scale, height = imageHeight * scale;
    target.drawImage(image, (W - width) / 2, (H - height) / 2, width, height);
  }
  function stroke(from, to, width, image, target = context) {
    // Clip only the fresh brush mark. Already painted pixels stay in the canvas;
    // no full-screen filters, mask buffers or per-frame pixel processing.
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const grain = Math.sin(to.x * .41 + to.y * .57) * .65;
    for (const [spread, opacity] of [[2.4, .18], [0, 1]]) {
      const r = width / 2 + grain + spread;
      target.save();
      target.beginPath();
      target.arc(from.x, from.y, r, angle + Math.PI / 2, angle - Math.PI / 2);
      target.arc(to.x, to.y, r, angle - Math.PI / 2, angle + Math.PI / 2);
      target.closePath();
      target.clip();
      target.globalAlpha = opacity;
      fitImage(image, target);
      target.restore();
    }
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    previousTime = 0;
  }
  function completeStroke() {
    if (activeStroke < 0) return;
    const item = timeline[activeStroke];
    for (let i = drawnPoint; i < 80; i++) stroke(item.points[i], item.points[i + 1], item.width, item.pass ? painting : sketch, item.pass ? context : sketchContext);
    drawnPoint = 80;
  }
  function showFinished() {
    stop();
    finished = true;
    brush.hidden = true;
    if (sketchCanvas) sketchCanvas.hidden = true;
    if (context && painting) {
      context.clearRect(0, 0, W, H);
      fitImage(painting);
    } else {
      canvas.hidden = true;
      if (!painting) { fallback.src = 'assets/quiet-window.webp'; fallback.alt = 'The portrait could not load. A quiet illustrated keepsake.'; }
      fallback.hidden = false;
    }
    phase('finished', 'A little colour. A feeling that stays.');
  }
  function tick(now) {
    raf = 0;
    if (!started || finished || paused || !inView || document.hidden) return;
    if (!previousTime) previousTime = now;
    const dt = now - previousTime;
    //30fps is ample for a slow brush and keeps mobile work bounded.
    if (dt < 1000 / 30) { raf = requestAnimationFrame(tick); return; }
    previousTime = now;
    elapsed += Math.min(dt, 90);
    const index = timeline.findIndex(item => elapsed < item.end);
    if (index < 0) {
      completeStroke();
      const last = timeline[timeline.length - 1];
      const end = last.points[80], t = Math.min(1, (elapsed - last.end) / 850);
      position({ x: end.x + 25 * t, y: end.y + 110 * t }, 14 * t);
      brush.style.opacity = String(1 - t);
      if (t >= 1) { showFinished(); return; }
    } else {
      const item = timeline[index];
      const amount = Math.max(0, Math.min(1, (elapsed - item.start) / item.duration));
      if (activeStroke !== index) {
        completeStroke();
        activeStroke = index;
        drawnPoint = 0;
        phase(item.pass ? 'painting' : 'sketching', item.pass ? 'Slowly, a little colour.' : 'First, the little details.');
      }
      if (elapsed < item.start) {
        const from = index ? timeline[index - 1].points[80] : { x: 320, y: 90 };
        const gap = index ? 110 + (timeline[index - 1].pass !== item.pass ? 650 : 0) : 850;
        const t = Math.max(0, 1 - (item.start - elapsed) / gap);
        const ease = t * t * (3 - 2 * t);
        position({ x: from.x + (item.points[0].x - from.x) * ease, y: from.y + (item.points[0].y - from.y) * ease - Math.sin(t * Math.PI) * 7 }, 8 * Math.sin(t * Math.PI));
      } else {
        const target = Math.min(80, Math.ceil(amount * 80));
        for (let i = drawnPoint; i < target; i++) stroke(item.points[i], item.points[i + 1], item.width, item.pass ? painting : sketch, item.pass ? context : sketchContext);
        drawnPoint = target;
        position(item.points[target], Math.sin(amount * Math.PI * 2) * 5 + (index % 2 ? -6 : 3));
      }
    }
    raf = requestAnimationFrame(tick);
  }
  function resume() {
    if (started && !finished && !paused && inView && !document.hidden && painting && !raf) {
      previousTime = 0;
      raf = requestAnimationFrame(tick);
    }
  }
  async function start({ instant = false } = {}) {
    if (started) { if (instant) finish(); return; }
    started = true;
    instantRequested = instant;
    const current = ++token;
    const loaded = await ready;
    if (current !== token || !started) return;
    if (!loaded || !context || !sketchContext || instantRequested) { showFinished(); return; }
    prepareSketch();
    timeline = makeTimeline();
    size();
    brush.hidden = false;
    brush.style.opacity = '1';
    position({ x: 320, y: 90 }, 12);
    resume();
  }
  function finish() {
    instantRequested = true;
    if (started && painting) showFinished();
  }
  function reset() {
    token++;
    stop();
    started = finished = instantRequested = false;
    elapsed = 0;
    activeStroke = -1;
    drawnPoint = 0;
    context?.clearRect(0, 0, W, H);
    sketchContext?.clearRect(0, 0, W, H);
    brush.hidden = true;
    canvas.hidden = false;
    if (sketchCanvas) sketchCanvas.hidden = false;
    fallback.hidden = true;
    phase('waiting', 'Some feelings take their time.');
  }
  function setPaused(value) { paused = value; if (value) stop(); else resume(); }
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    if (inView) resume(); else stop();
  }, { threshold: .08 }).observe(stage);
  new ResizeObserver(size).observe(stage);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else resume(); });
  window.MoonlitPortrait = { start, finish, reset, setPaused, isFinished: () => finished };
})();
