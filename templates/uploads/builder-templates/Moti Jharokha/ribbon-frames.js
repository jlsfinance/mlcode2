(() => {
  'use strict';

  const stage = document.querySelector('#opening-stage');
  if (!stage) return;
  const ribbon = stage.querySelector('.ribbon');
  const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const requested = params.get('shot');
  let classic;

  function useClassic() {
    classic ??= import('./ribbon-motion.js').catch(() => {});
  }

  if (params.has('skipIntro') || window.MotiInvitation?.skipIntro || matchMedia('(prefers-reduced-motion: reduce)').matches || !ribbon.getAnimations) return;
  if (requested === 'classic' || requested === 'cloth') {
    useClassic();
    if (requested === 'cloth') import('./ribbon-shot.js').catch(() => {});
    return;
  }

  const directory = new URL('assets/ribbon-frames/', document.currentScript.src);
  let player;
  window.motiRibbonFramesReady = prepare().then(prepared => {
    player = prepared;
    return true;
  }).catch(() => false);

  new MutationObserver(() => {
    if (stage.dataset.motiScene !== 'opening') { player?.stop(); return; }
    if (player) player.play();
    else useClassic();
  }).observe(stage, { attributes: true, attributeFilter: ['data-moti-scene'] });

  async function prepare() {
    const response = await fetch(new URL('manifest.json', directory));
    if (!response.ok) throw new Error('Ribbon frames unavailable.');
    const { fps, frames, width, height, columns, rows, chunks } = await response.json();
    const valid = (value, max) => Number.isInteger(value) && value > 0 && value <= max;
    const perChunk = columns * rows;
    if (!valid(fps, 60) || !valid(frames, 480) || !valid(width, 1080) || !valid(height, 2000)
      || !valid(columns, 8) || !valid(rows, 8) || width * height * perChunk > 5_500_000
      || !Array.isArray(chunks) || chunks.length !== Math.ceil(frames / perChunk)
      || chunks.some(name => typeof name !== 'string' || !/^[\w-]+\.webp$/i.test(name))) {
      throw new Error('Invalid ribbon frame atlas.');
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'ribbon-frames-layer';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Ribbon frame canvas unavailable.');

    const compressed = new Map();
    const decoded = new Map();
    let raf = 0, clock, windowStart = -1, lastFrame = -1, missingSince = 0;
    let presented = 0, lastTick = 0;
    const delay = parseFloat(getComputedStyle(stage).getPropertyValue('--silk-duration')) || 4040;

    function requestChunk(index, priority) {
      if (!compressed.has(index)) {
        const request = fetch(new URL(chunks[index], directory), { priority }).then(result => {
          if (!result.ok) throw new Error('Ribbon frame atlas unavailable.');
          return result.blob();
        }).catch(error => { compressed.delete(index); throw error; });
        compressed.set(index, request);
      }
      return compressed.get(index);
    }

    function release(image) {
      if (image.close) image.close();
      else image.removeAttribute('src');
    }

    async function decode(index) {
      const blob = await requestChunk(index, 'high');
      let image;
      try { image = await createImageBitmap(blob); }
      catch (_) {
        const url = URL.createObjectURL(blob);
        try {
          image = new Image();
          image.src = url;
          await image.decode();
        } finally { URL.revokeObjectURL(url); }
      }
      if ((image.naturalWidth || image.width) !== width * columns || (image.naturalHeight || image.height) !== height * rows) {
        release(image);
        throw new Error('Wrong ribbon atlas dimensions.');
      }
      return image;
    }

    function load(index) {
      if (decoded.has(index)) return decoded.get(index);
      const entry = {};
      decoded.set(index, entry);
      entry.pending = decode(index).then(image => {
        if (decoded.get(index) !== entry) { release(image); return null; }
        entry.image = image;
        return image;
      }).catch(() => { entry.failed = true; return null; });
      return entry;
    }

    function retain(index) {
      if (index === windowStart) return;
      windowStart = index;
      for (const [position, entry] of decoded) {
        if (position === index || position === index + 1) continue;
        if (entry.image) release(entry.image);
        decoded.delete(position);
      }
      load(index);
      if (index + 1 < chunks.length) load(index + 1);
    }

    async function prefetch() {
      for (let index = 2; index < chunks.length; index++) {
        if (!canvas.isConnected) return;
        try { await requestChunk(index, 'low'); }
        catch (_) { return; }
      }
    }

    const firstAtlas = await load(0).pending;
    if (!firstAtlas) throw new Error('First ribbon frame unavailable.');
    // A single frame stays warm for replay. Only the current and next full sheets stay decoded.
    const first = document.createElement('canvas');
    first.width = width;
    first.height = height;
    first.getContext('2d').drawImage(firstAtlas, 0, 0, width, height, 0, 0, width, height);
    ribbon.append(canvas);
    retain(0);
    if (!navigator.connection?.saveData) prefetch();

    function paintFrame(image, frame) {
      const tile = frame % perChunk;
      context.drawImage(image, (tile % columns) * width, Math.floor(tile / columns) * height, width, height, 0, 0, width, height);
    }

    function draw(position) {
      if (position === lastFrame) return true;
      const frame = Math.floor(position);
      const index = Math.floor(frame / perChunk);
      retain(index);
      const image = decoded.get(index)?.image || (frame === 0 ? first : null);
      if (!image) return false;
      const next = position > frame && decoded.get(Math.floor((frame + 1) / perChunk))?.image;
      const mix = next ? position - frame : 0;
      if (lastFrame === frame + mix) return true;
      context.clearRect(0, 0, width, height);
      context.globalAlpha = 1 - mix;
      paintFrame(image, frame);
      if (mix) {
        // Add the two weighted premultiplied frames so transparent fabric
        // keeps its opacity between the stored poses at any refresh rate.
        context.globalCompositeOperation = 'lighter';
        context.globalAlpha = mix;
        paintFrame(next, frame + 1);
        context.globalCompositeOperation = 'source-over';
      }
      context.globalAlpha = 1;
      lastFrame = frame + mix;
      return true;
    }

    function tick(timestamp) {
      if (stage.dataset.motiScene !== 'opening') { stop(); return; }
      clock ||= ribbon.getAnimations().find(animation => animation.animationName === 'ribbon-clock');
      const elapsed = Math.max(0, Number(clock?.currentTime || 0) - delay);
      const desired = Math.min(frames - 1, elapsed * fps / 1000);
      // Ease back to the clock after a sheet finishes decoding instead of
      // jumping from the last visible pose to the wall-clock position.
      const step = lastTick ? Math.max(.25, (timestamp - lastTick) * fps * 1.2 / 1000) : 1;
      const position = Math.min(desired, presented + step);
      lastTick = timestamp;
      if (draw(position)) {
        presented = position;
        missingSince = 0;
        if (position === frames - 1) {
          retain(0);
          raf = 0;
          return;
        }
      }
      else {
        missingSince ||= timestamp;
        const entry = decoded.get(Math.floor(position / perChunk));
        // Hold the last successful frame while decoding. Failed sheets return to the CSS pose for this frame.
        if (entry?.failed || timestamp - missingSince > 350) { stop(); useClassic(); return; }
      }
      raf = requestAnimationFrame(tick);
    }

    function play() {
      if (raf) return;
      clock = null;
      lastFrame = -1;
      missingSince = 0;
      presented = 0;
      lastTick = 0;
      draw(0);
      stage.dataset.ribbonFrames = 'active';
      raf = requestAnimationFrame(tick);
    }

    function stop() {
      delete stage.dataset.ribbonFrames;
      cancelAnimationFrame(raf);
      raf = 0;
      for (const [index, entry] of decoded) {
        if (entry.failed) { decoded.delete(index); windowStart = -1; }
      }
      retain(0);
    }

    canvas.addEventListener('contextlost', () => {
      if (raf) useClassic();
      delete stage.dataset.ribbonFrames;
      cancelAnimationFrame(raf);
      for (const entry of decoded.values()) if (entry.image) release(entry.image);
      decoded.clear();
      compressed.clear();
      canvas.remove();
      player = null;
    }, { once: true });

    return { play, stop };
  }
})();
