/* A shared, decoded sequence of photographed/generated silk poses. The cinema
 * controller decides when to begin; scrolling never controls this clock. */
(function (root) {
  'use strict';
  const sequences = new Map();
  const BANDS = 128;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);

  function timeout(promise, milliseconds) {
    let timer;
    return Promise.race([promise, new Promise((_, reject) => {
      timer = root.setTimeout(() => reject(new Error('Curtain assets timed out')), milliseconds);
    })]).finally(() => root.clearTimeout(timer));
  }
  function decode(src, width, height) {
    const image = new root.Image(); image.decoding = 'async';
    const loaded = typeof image.decode === 'function' ? null : new Promise((resolve, reject) => {
      image.onload = resolve; image.onerror = reject;
    });
    image.src = src;
    let promise;
    try { promise = loaded || image.decode(); } catch (error) { promise = Promise.reject(error); }
    return timeout(Promise.resolve(promise), 8000).then(() => {
      image.onload = image.onerror = null;
      if (image.naturalWidth !== width || image.naturalHeight !== height) throw new Error('Curtain frame dimensions differ');
      return image;
    });
  }
  function silhouette(image, width, height) {
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Curtain silhouette unavailable');
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, width, height).data, middle = Math.floor(width / 2), bands = [];
    for (let band = 0; band < BANDS; band++) {
      const top = Math.round(height * band / BANDS), bottom = Math.round(height * (band + 1) / BANDS);
      let left = 0, right = width;
      // Three rows preserve the alpha feather without importing unrelated
      // bright/dark folds into the edge geometry.
      for (const y of [top, Math.floor((top + bottom - 1) / 2), bottom - 1]) {
        for (let x = middle - 1; x >= left; x--) if (pixels[(y * width + x) * 4 + 3] > 8) { left = x + 1; break; }
        for (let x = middle; x < right; x++) if (pixels[(y * width + x) * 4 + 3] > 8) { right = x; break; }
      }
      bands.push({ top, bottom, left, right });
    }
    canvas.width = canvas.height = 0;
    return bands;
  }
  function acquire(url) {
    let entry = sequences.get(url);
    if (!entry) {
      entry = { users: 0, promise: null };
      entry.promise = timeout(root.fetch(url, { cache: 'force-cache' }).then(response => {
        if (!response.ok) throw new Error('Curtain manifest unavailable');
        return response.json();
      }), 8000).then(async manifest => {
        const { width, height, frames } = manifest;
        if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
          width > 2048 || height > 2048 || !Array.isArray(frames) || frames.length < 2 ||
          frames.length > 16 || width * height * frames.length > 32000000) throw new Error('Invalid curtain sequence');
        let previous = -1;
        frames.forEach((frame, index) => {
          if (typeof frame.src !== 'string' || !frame.src || !Number.isFinite(frame.at) || frame.at < 0 || frame.at > 1 || frame.at <= previous || (!index && frame.at !== 0)) throw new Error('Invalid curtain frame timing');
          previous = frame.at;
        });
        const durationMs = Number.isFinite(manifest.durationMs) ? Math.max(1600, Math.min(8000, manifest.durationMs)) : 4200;
        const images = await Promise.all(frames.map(frame => decode(new URL(frame.src, url).href, width, height)));
        return { width, height, durationMs, frames: frames.map((frame, index) => ({ at: frame.at, image: images[index], bands: silhouette(images[index], width, height) })) };
      });
      // Every consumer handles failure by exposing the invitation. The shared
      // rejection is observed even when all stages are destroyed mid-load.
      entry.promise.catch(() => {}); sequences.set(url, entry);
    }
    entry.users++;
    return { promise: entry.promise, release() {
      if (--entry.users === 0 && sequences.get(url) === entry) sequences.delete(url);
    } };
  }

  function create(layer, options = {}) {
    let canvas = layer.querySelector('canvas');
    if (!canvas) { canvas = document.createElement('canvas'); layer.appendChild(canvas); }
    const context = canvas.getContext?.('2d', { alpha: true });
    let sequence = null, shared = null, loading = null, state = 'clear', frameRequest = 0, started = 0, position = 1, startPosition = 1, destroyed = false, failed = !context;
    layer.hidden = true;
    layer.dataset.curtainState = state;
    canvas.setAttribute('aria-hidden', 'true');
    const now = () => root.performance?.now() ?? Date.now();
    function setState(value) { state = value; layer.dataset.curtainState = value; }
    function stopClock() { if (frameRequest) root.cancelAnimationFrame(frameRequest); frameRequest = 0; }
    function clear() {
      if (context) context.clearRect(0, 0, canvas.width, canvas.height);
      position = 1; layer.hidden = true; layer.dataset.curtainProgress = '1';
    }
    function size() {
      const bounds = layer.getBoundingClientRect();
      const ratio = Math.max(1, Math.min(2, root.devicePixelRatio || 1));
      const width = Math.max(1, Math.min(sequence.width, Math.round(bounds.width * ratio)));
      const height = Math.max(1, Math.min(sequence.height, Math.round(bounds.height * ratio)));
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    }
    function draw(progress) {
      if (!sequence || !context) return;
      layer.hidden = false; size();
      const frames = sequence.frames, pose = ease(clamp(progress));
      let index = 0;
      while (index < frames.length - 1 && frames[index + 1].at <= pose) index++;
      const first = frames[index], next = frames[Math.min(index + 1, frames.length - 1)];
      // The overall clock eases only once. Easing every interval would bring
      // the cloth to a small stop at each photographed pose.
      const mix = first === next ? 0 : clamp((pose - first.at) / (next.at - first.at));
      // Align each pose's inner edge before blending so the opening travels
      // through space instead of ghosting between two different silhouettes.
      // The last narrow folds gather into the edges during the final 6%.
      const exitScale = progress > .94 ? 1 - ease((progress - .94) / .06) : 1;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.globalCompositeOperation = 'lighter';
      for (let band = 0; band < BANDS; band++) {
        const a = first.bands[band], b = next.bands[band];
        const left = (a.left * (1 - mix) + b.left * mix) * canvas.width / sequence.width * exitScale;
        const rightWidth = ((sequence.width - a.right) * (1 - mix) + (sequence.width - b.right) * mix) * canvas.width / sequence.width * exitScale;
        const top = Math.round(canvas.height * band / BANDS), bottom = Math.round(canvas.height * (band + 1) / BANDS);
        function panel(frame, shape, opacity) {
          if (!opacity || bottom <= top) return;
          context.globalAlpha = opacity;
          if (shape.left > 0 && left > 0) context.drawImage(frame.image, 0, shape.top, shape.left, shape.bottom - shape.top, 0, top, left, bottom - top);
          if (shape.right < sequence.width && rightWidth > 0) context.drawImage(frame.image, shape.right, shape.top, sequence.width - shape.right, shape.bottom - shape.top, canvas.width - rightWidth, top, rightWidth, bottom - top);
        }
        panel(first, a, 1 - mix);
        if (mix > 0) panel(next, b, mix);
      }
      context.globalAlpha = 1; context.globalCompositeOperation = 'source-over';
      position = progress;
      layer.dataset.curtainProgress = progress.toFixed(4);
    }
    function finish(notify = false) {
      const opening = state === 'opening';
      stopClock(); setState(notify && opening ? 'open' : 'clear'); clear();
      if (notify && opening && !destroyed) options.onFinish?.();
    }
    function load() {
      if (loading || failed || destroyed) return loading;
      try {
        const url = new URL(options.manifestUrl, document.baseURI || root.location.href).href;
        shared = acquire(url);
        loading = shared.promise.then(value => {
          if (destroyed) return false;
          sequence = value;
          if (state === 'armed') draw(0);
          return true;
        }).catch(() => { failed = true; finish(true); if (!destroyed) options.onFailure?.(); return false; });
      } catch (_) { failed = true; finish(true); options.onFailure?.(); loading = Promise.resolve(false); }
      return loading;
    }
    function prepare() {
      if (destroyed || state === 'opening' || state === 'closing' || state === 'armed' || state === 'closed' || failed) return;
      setState('armed'); position = 0;
      if (sequence) draw(0); else load();
    }
    function currentProgress() {
      if (state !== 'opening' && state !== 'closing') return position;
      const direction = state === 'opening' ? 1 : -1;
      return clamp(startPosition + direction * (now() - started) / sequence.durationMs);
    }
    function tick() {
      frameRequest = 0;
      if (destroyed || (state !== 'opening' && state !== 'closing')) return;
      const progress = currentProgress();
      if (state === 'opening' && progress >= 1) { finish(true); return; }
      if (state === 'closing' && progress <= 0) {
        setState('closed'); draw(0); options.onClose?.(); return;
      }
      draw(progress); frameRequest = root.requestAnimationFrame(tick);
    }
    function move(direction, progress) {
      stopClock(); setState(direction); startPosition = progress; started = now(); draw(progress);
      frameRequest = root.requestAnimationFrame(tick); return true;
    }
    function begin() {
      if (destroyed || failed || state === 'opening' || state === 'open') return false;
      // If a guest reaches an image before its assets decode, leave it open.
      // A late download must never suddenly cover already-visible content.
      if (!sequence) { setState('clear'); clear(); load(); return false; }
      return move('opening', state === 'closing' ? currentProgress() : 0);
    }
    function close() {
      if (destroyed || failed || state === 'closing' || state === 'closed') return false;
      if (!sequence) { setState('clear'); clear(); return false; }
      const progress = currentProgress();
      if (progress <= 0) { setState('closed'); draw(0); return false; }
      return move('closing', progress);
    }
    return { prepare, begin, close, finish, isOpening: () => state === 'opening', isClosing: () => state === 'closing',
      isReady: () => Boolean(sequence), hasFailed: () => failed, ready: () => load(),
      destroy() {
        if (destroyed) return;
        destroyed = true; finish(); shared?.release(); shared = null; sequence = null; loading = null;
      }
    };
  }
  root.AmethystCurtains = { create };
})(window);
