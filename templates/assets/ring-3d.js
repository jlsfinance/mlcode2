/* Original Blender-rendered 3D solitaire; the gate owns its motion clock. */
(function () {
  'use strict';
  const script = document.currentScript;
  const defaultSource = new URL('assets/ring-turntable.webp?v=brilliant-3', script?.src || location.href).href;
  const SIZE = 288, COLUMNS = 8, FRAMES = 96, SUBFRAMES = 256;

  function create(container, options = {}) {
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
      // Blend nearby rendered angles instead of snapping between 3.75-degree views.
      // Quantization bounds redraws while preserving the exact wrapped front view.
      const pose = Math.round(progress * FRAMES * SUBFRAMES) % (FRAMES * SUBFRAMES);
      if (pose === lastPose) return;
      const frame = Math.floor(pose / SUBFRAMES);
      const blend = (pose % SUBFRAMES) / SUBFRAMES;
      context.clearRect(0, 0, SIZE, SIZE);
      const alpha = context.globalAlpha, composite = context.globalCompositeOperation;
      function paint(view, weight) {
        context.globalAlpha = weight;
        context.drawImage(image, (view % COLUMNS) * SIZE,
          Math.floor(view / COLUMNS) * SIZE, SIZE, SIZE, 0, 0, SIZE, SIZE);
      }
      try {
        // Weighted additive premultiplied alpha keeps opaque overlapping pixels
        // opaque; two source-over draws would make the jewelry pulse translucent.
        context.globalCompositeOperation = blend ? 'lighter' : 'source-over';
        paint(frame, 1 - blend);
        if (blend) paint((frame + 1) % FRAMES, blend);
      } finally {
        context.globalAlpha = alpha;
        context.globalCompositeOperation = composite;
      }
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
      if (!container?.appendChild) throw new Error('Missing ring mount');
      canvas = document.createElement('canvas');
      canvas.width = canvas.height = SIZE;
      canvas.className = 'sg-ring-turntable';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none;';
      context = canvas.getContext('2d', { alpha: true });
      if (!context) throw new Error('Canvas unavailable');
      container.appendChild(canvas);
      image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        if (destroyed || settled) return;
        if (image.naturalWidth !== SIZE * COLUMNS || image.naturalHeight !== SIZE * FRAMES / COLUMNS) {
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
  window.SargamRing = { create };
})();
