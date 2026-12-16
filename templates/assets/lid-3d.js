/* Rigid Blender-rendered heart lid; pointer and opening clock own its pose. */
(function () {
  'use strict';
  const script = document.currentScript;
  const COLUMNS = 8, FRAMES = 96, SUBFRAMES = 256;

  function create(container, options = {}) {
    // A 6144px / 75MB decoded atlas is unnecessary for the roughly 200px lid
    // on a phone. This export retains every registered hinge pose at 240px.
    const mobile = window.matchMedia?.('(max-width: 700px)').matches && !options.src;
    const WIDTH = mobile ? 240 : 384, HEIGHT = mobile ? 320 : 512;
    const defaultSource = new URL(mobile ? 'assets/ringbox-lid-turntable-mobile.webp?v=twin-hinge-mobile-1' : 'assets/ringbox-lid-turntable.webp?v=twin-hinge-4', script?.src || location.href).href;
    let resolveReady, image = null, canvas = null, context = null;
    let progress = 0, ready = false, settled = false, destroyed = false, lastPose = -1;
    let timeout = 0;
    const promise = new Promise(resolve => { resolveReady = resolve; });

    function settle(value) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (image) image.onload = image.onerror = null;
      resolveReady(value);
    }
    function draw() {
      if (!ready || destroyed || !context) return;
      // Interpolate the closely spaced hinge views, retaining an exact final pose.
      // Quantization avoids redundant redraws at the gentle ends of the motion.
      const pose = Math.round(progress * (FRAMES - 1) * SUBFRAMES);
      if (pose === lastPose) return;
      const frame = Math.floor(pose / SUBFRAMES);
      const blend = (pose % SUBFRAMES) / SUBFRAMES;
      context.clearRect(0, 0, WIDTH, HEIGHT);
      const alpha = context.globalAlpha, composite = context.globalCompositeOperation;
      function paint(view, weight) {
        context.globalAlpha = weight;
        context.drawImage(image, (view % COLUMNS) * WIDTH,
          Math.floor(view / COLUMNS) * HEIGHT, WIDTH, HEIGHT, 0, 0, WIDTH, HEIGHT);
      }
      try {
        // Add weighted premultiplied pixels after clearing: shared opaque areas
        // stay opaque rather than fading at every half-frame.
        context.globalCompositeOperation = blend ? 'lighter' : 'source-over';
        paint(frame, 1 - blend);
        if (blend) paint(Math.min(frame + 1, FRAMES - 1), blend);
      } finally {
        context.globalAlpha = alpha;
        context.globalCompositeOperation = composite;
      }
      canvas.dataset.lidFrame = String(Math.round(pose / SUBFRAMES));
      lastPose = pose;
    }
    function setProgress(value) {
      progress = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
      draw();
    }
    function reset() { setProgress(0); }
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      ready = false;
      settle(false);
      if (canvas) canvas.remove();
      canvas = context = image = null;
    }

    try {
      if (!container?.appendChild) throw new Error('Missing lid mount');
      canvas = document.createElement('canvas');
      canvas.width = WIDTH; canvas.height = HEIGHT;
      canvas.className = 'sg-lid-turntable';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none;';
      context = canvas.getContext('2d', { alpha: true });
      if (!context) throw new Error('Canvas unavailable');
      container.appendChild(canvas);
      image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        if (destroyed || settled) return;
        if (image.naturalWidth !== WIDTH * COLUMNS || image.naturalHeight !== HEIGHT * FRAMES / COLUMNS) {
          settle(false);
          return;
        }
        try {
          ready = true;
          draw();
          settle(true);
        } catch (_) {
          ready = false;
          settle(false);
        }
      };
      image.onerror = () => settle(false);
      if (options.timeout !== 0) timeout = setTimeout(() => settle(false), options.timeout || 10000);
      image.src = options.src || defaultSource;
    } catch (_) { settle(false); }

    return { ready: promise, supported: !!context, setProgress, reset, destroy };
  }
  window.SargamLid = { create };
})();
