/* Separate lantern cutouts share the still garden's crop; only their chains pivot. */
(function (root) {
  'use strict';
  let current = null;
  function init(context = {}) {
    current?.destroy();
    const noop = { sync() {}, destroy() {} }, target = context.target;
    const document = context.document || target?.ownerDocument || root.document;
    if (!target?.appendChild || !target.getBoundingClientRect || !document?.createElement) return (current = noop);
    const assets = String(context.assets || 'assets/').replace(/\/?$/, '/');
    const records = [], disposers = [];
    let destroyed = false, requested = false, ready = false, observer, geometry = '';
    function node(tag, className) { const element = document.createElement(tag); element.className = className; return element; }
    function listen(element, type, handler) {
      element.addEventListener?.(type, handler); disposers.push(() => element.removeEventListener?.(type, handler));
    }
    const layer = node('div', 'rsvp-lantern-layer');
    layer.setAttribute('aria-hidden', 'true'); layer.inert = true;
    layer.style.setProperty('--rsvp-lantern-play', 'paused');
    // Body centers are source-photo coordinates, not foreground layout positions.
    // The square asset's visible body is centered at ~63% of its 448x672 canvas.
    const lamps = [
      { x: 345, y: 290, height: 180, kind: 'square', period: 4.8, sway: 3, delay: -1.5 },
      { x: 540, y: 288, height: 172, kind: 'round', period: 5.2, sway: 3.6, delay: -3.8 },
      { x: 943, y: 199, height: 190, kind: 'round', period: 5.6, sway: 2.7, delay: -6.2 },
      { x: 237, y: 388, height: 128, kind: 'square', period: 4.3, sway: 3.4, delay: -3.1 },
      { x: 135, y: 135, height: 94, kind: 'square', period: 4, sway: 2.8, delay: -4.7 }
    ];
    function place(record) {
      const { lamp, image, wrapper } = record;
      const aspect = image.naturalWidth > 0 && image.naturalHeight > 0 ? image.naturalWidth / image.naturalHeight : 2 / 3;
      const width = lamp.height * aspect, bodyY = lamp.kind === 'square' ? .63 : .575;
      wrapper.style.setProperty('left', (lamp.x - width * .5) + 'px');
      wrapper.style.setProperty('top', (lamp.y - lamp.height * bodyY) + 'px');
      wrapper.style.setProperty('width', width + 'px'); wrapper.style.setProperty('height', lamp.height + 'px');
    }
    lamps.forEach((lamp, index) => {
      const wrapper = node('span', 'rsvp-lantern-object rsvp-lantern-object--' + lamp.kind);
      const swing = node('span', 'rsvp-lantern-swing'), image = node('img', 'rsvp-lantern-image');
      const glow = node('span', 'rsvp-lantern-glow');
      wrapper.setAttribute('data-lantern-center', lamp.x + ',' + lamp.y);
      wrapper.style.setProperty('--lamp-period', lamp.period + 's');
      wrapper.style.setProperty('--lamp-sway', lamp.sway + 'deg');
      wrapper.style.setProperty('--lamp-delay', lamp.delay + 's');
      wrapper.style.setProperty('--lamp-flame-period', (1.7 + index * .19) + 's');
      image.alt = ''; image.draggable = false; image.decoding = 'async'; image.loading = 'eager';
      glow.setAttribute('aria-hidden', 'true');
      swing.appendChild(image); swing.appendChild(glow); wrapper.appendChild(swing); layer.appendChild(wrapper);
      const record = { wrapper, image, lamp, failed: false }; records.push(record); place(record);
      listen(image, 'load', () => {
        if (destroyed || record.failed) return;
        if (!image.naturalWidth) { record.failed = true; wrapper.hidden = true; return; }
        place(record);
      });
      listen(image, 'error', () => { if (!destroyed) { record.failed = true; wrapper.hidden = true; } });
      image.src = assets + (lamp.kind === 'round' ? 'rsvp-round-lantern-v72.webp' : 'autumn-lantern-v23.webp');
      if (image.complete && !image.naturalWidth) { record.failed = true; wrapper.hidden = true; }
    });
    target.appendChild(layer);
    function position(token, space, fallback) {
      if (!token) return space * fallback;
      if (token === 'center') return space * .5;
      if (token === 'left' || token === 'top') return 0;
      if (token === 'right' || token === 'bottom') return space;
      const value = parseFloat(token);
      if (!Number.isFinite(value)) return space * fallback;
      return token.endsWith('%') ? space * value / 100 : token.endsWith('px') ? value : space * fallback;
    }
    function playback() { layer.style.setProperty('--rsvp-lantern-play', requested && ready ? 'running' : 'paused'); }
    function measure() {
      if (destroyed) return;
      const rect = target.getBoundingClientRect(), width = rect.width, height = rect.height;
      ready = width > 0 && height > 0; layer.hidden = !ready;
      if (!ready) { playback(); return; }
      const desktop = (root.innerWidth || width) >= 760;
      const background = target.querySelector?.('.rsvp-garden') || target.querySelector?.('img');
      let objectPosition = '';
      try { objectPosition = background && root.getComputedStyle?.(background).objectPosition || ''; } catch (_) { /* Authored fallbacks below. */ }
      const tokens = objectPosition.trim().split(/\s+/), scale = Math.max(width / 1080, height / 1620);
      const x = position(tokens[0], width - 1080 * scale, .5), y = position(tokens[1], height - 1620 * scale, desktop ? .47 : .4);
      const key = [scale, x, y].join(':');
      if (key !== geometry) {
        geometry = key; layer.style.setProperty('left', x + 'px'); layer.style.setProperty('top', y + 'px');
        layer.style.setProperty('transform', 'scale(' + scale + ')');
      }
      playback();
    }
    function sync(playing) { if (!destroyed) { requested = playing === true; measure(); } }
    function destroy() {
      if (destroyed) return;
      destroyed = true; requested = false; layer.style.setProperty('--rsvp-lantern-play', 'paused');
      observer?.disconnect(); root.removeEventListener?.('resize', measure);
      disposers.splice(0).forEach(dispose => dispose()); layer.remove();
    }
    if (root.ResizeObserver) {
      try { observer = new root.ResizeObserver(measure); observer.observe(target); } catch (_) { observer?.disconnect(); }
    }
    root.addEventListener?.('resize', measure, { passive: true });
    measure(); current = { sync, destroy }; return current;
  }
  root.PatjhadLanterns = { init };
})(typeof window !== 'undefined' ? window : globalThis);
