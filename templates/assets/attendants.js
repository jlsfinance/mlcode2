/* Original porcelain-film frames and their falling petals share one clock.
 * A static, accessible image remains the fallback for every decoration. */
(function (root) {
  'use strict';
  let current;
  const crops = [[60, 890, 248, 264], [366, 905, 260, 252], [674, 902, 228, 246], [973, 900, 236, 250]];
  // The generated films contain petals that cross their square right edge.
  // These measured exits precede the lower-edge releases in the manifest.
  // Continue them on the full scene canvas while the last few source pixels
  // fade away. The figurine and its moving hand stay inside the opaque area.
  const sideHandoffs = {
    girl: [
      [3100, .90, .125, 2], [3300, .91, .225, 2], [3500, .90, .43, 2],
      [3800, .91, .40, 2], [4100, .92, .72, 2], [4450, .92, .80, 1]
    ],
    boy: [[3200, .89, .43, 2], [3550, .90, .58, 2], [3800, .90, .47, 2], [4050, .91, .85, 2]]
  };
  const nativeFade = { right: .83, bottom: .955 };

  function handoffsFor(kind, spec) {
    const measured = spec.durationMs === 5050 ? sideHandoffs[kind] || [] : [];
    return [...spec.releases || [], ...measured.map(([timeMs, x, y, count]) => ({ timeMs, x, y, count, edge: true }))];
  }

  function frameAt(spec, milliseconds) {
    const phase = ((milliseconds % spec.durationMs) + spec.durationMs) % spec.durationMs;
    let elapsed = 0;
    for (let index = 0; index < spec.frames.length; index++) {
      elapsed += spec.frames[index].durationMs;
      if (phase < elapsed) return spec.frames[index];
    }
    return spec.frames[spec.frames.length - 1];
  }
  function petalAt(age, index, origin, reach, fall) {
    const life = 2500 + index % 4 * 160;
    if (age < 0 || age >= life) return null;
    const t = age / life, spread = .23 + index % 7 * .115, direction = origin.direction === -1 ? -1 : 1;
    return {
      x: origin.x + direction * (reach * (origin.edge ? .62 + index % 4 * .10 : spread) * t + Math.sin(t * 5 + index) * 6 * t),
      y: origin.y + (origin.edge ? 18 * t : -25 * Math.sin(Math.PI * t)) + fall * t * t,
      rotate: direction * (index * .9 + t * (index % 2 ? -4.5 : 4.5)),
      scaleX: .5 + .5 * Math.abs(Math.cos(t * 6 + index)),
      opacity: Math.min(1, t * 12) * Math.min(1, (1 - t) * 6),
      size: 7 + index % 4 * 1.4
    };
  }

  function init(ctx = {}, options = {}) {
    current?.destroy();
    const reduced = ctx.reduced || root.matchMedia('(prefers-reduced-motion: reduce)');
    const assets = ctx.model?.assets || '/wedding-invitations/uploads/builder-templates/Amethyst/assets/';
    const gate = document.getElementById('gate'), menu = document.getElementById('nav-menu'), veil = document.getElementById('entry-veil');
    const records = [], dispose = [], abort = new AbortController(), bundles = new Map();
    let destroyed = false, suspended = false, replaying = false, frame = 0, last = null, manifestPromise, manifestFailed = false;
    function listen(target, type, handler, opts) {
      if (!target?.addEventListener) return;
      target.addEventListener(type, handler, opts); dispose.push(() => target.removeEventListener(type, handler, opts));
    }
    function exposed() {
      return !destroyed && !suspended && !replaying && !document.hidden && (!gate || gate.hidden) && (!menu || menu.hidden) &&
        (!veil || veil.hidden || veil.classList.contains('is-revealing')) && !document.querySelector('dialog[open]');
    }
    function motion() { return !ctx.cardPreview && !reduced.matches; }
    function onScreen(record) {
      const r = record.scene.getBoundingClientRect();
      return record.visible && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < root.innerHeight &&
        !record.scene.closest('[hidden]') && root.getComputedStyle(record.scene).visibility !== 'hidden';
    }
    function image(src) {
      return new Promise((resolve, reject) => {
        const img = new root.Image(); img.decoding = 'async';
        img.onload = () => img.naturalWidth ? resolve(img) : reject(new Error('Empty decorative frame'));
        img.onerror = reject; img.src = new URL(src, new URL(assets, document.baseURI)).href;
      });
    }
    function manifest() {
      if (!manifestPromise) manifestPromise = (options.manifest ? Promise.resolve(options.manifest) :
        root.fetch(assets + 'attendants-motion.json', { signal: abort.signal }).then(response => {
          if (!response.ok) throw new Error('Decorative sequence unavailable'); return response.json();
        })).catch(error => { manifestFailed = true; throw error; });
      return manifestPromise;
    }
    function clear(record, reset = false) {
      record.running = false;
      if (record.canvas && !record.canvas.hidden) record.canvas.hidden = true;
      record.actor.classList.remove('is-playing');
      if (reset) record.elapsed = 0;
    }
    function releasePages(record) {
      // Visible girls share one decoded sequence. The last departure drops it;
      // the browser's HTTP cache still keeps the delivery bytes for a return.
      if (record.bundle) {
        const bundle = record.bundle;
        bundle.users.delete(record); record.bundle = null;
        if (!bundle.users.size && bundles.get(record.kind) === bundle) bundles.delete(record.kind);
      }
      record.loading = false;
      record.pages = []; record.petals = null; record.ready = false;
      record.canvas?.remove(); record.canvas = null; record.context = null;
      if (record.frameSurface) record.frameSurface.width = record.frameSurface.height = 0;
      record.frameSurface = record.surfaceContext = record.lastNativeFrame = null;
    }
    function measure(record) {
      const box = record.scene.getBoundingClientRect(), actor = record.actor.getBoundingClientRect(), target = record.target.getBoundingClientRect();
      const ratio = Math.min(2, root.devicePixelRatio || 1);
      record.bounds = { width: box.width, height: box.height,
        actor: { x: actor.left - box.left, y: actor.top - box.top, width: actor.width, height: actor.height },
        target: { x: target.left - box.left, y: target.top - box.top, width: target.width, height: target.height }, ratio };
      if (record.canvas.width !== Math.round(box.width * ratio)) record.canvas.width = Math.round(box.width * ratio);
      if (record.canvas.height !== Math.round(box.height * ratio)) record.canvas.height = Math.round(box.height * ratio);
    }
    function draw(record) {
      if (!record.bounds || !record.ready) return;
      const g = record.context, b = record.bounds, actor = b.actor, spec = record.spec;
      g.setTransform(b.ratio, 0, 0, b.ratio, 0, 0); g.clearRect(0, 0, b.width, b.height);
      const f = frameAt(spec, record.elapsed);
      // Cache just the currently displayed native frame, not another decoded
      // sequence. Only the loose-petal exit zones receive an alpha handoff;
      // no figure pixels, source timing, or character motion are changed.
      if (!record.frameSurface) {
        record.frameSurface = document.createElement('canvas');
        record.frameSurface.width = f.width; record.frameSurface.height = f.height;
        record.surfaceContext = record.frameSurface.getContext('2d');
        if (!record.surfaceContext) throw new Error('Decorative handoff unavailable');
        const s = record.surfaceContext;
        record.rightFade = s.createLinearGradient(0, 0, f.width, 0);
        record.rightFade.addColorStop(0, '#fff'); record.rightFade.addColorStop(nativeFade.right, '#fff'); record.rightFade.addColorStop(1, '#fff0');
        record.bottomFade = s.createLinearGradient(0, 0, 0, f.height);
        record.bottomFade.addColorStop(0, '#fff'); record.bottomFade.addColorStop(nativeFade.bottom, '#fff'); record.bottomFade.addColorStop(1, '#fff0');
      }
      if (record.lastNativeFrame !== f) {
        const s = record.surfaceContext;
        s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, f.width, f.height);
        s.drawImage(record.pages[f.page], f.x, f.y, f.width, f.height, 0, 0, f.width, f.height);
        s.globalCompositeOperation = 'destination-in'; s.fillStyle = record.rightFade; s.fillRect(0, 0, f.width, f.height);
        s.fillStyle = record.bottomFade; s.fillRect(0, 0, f.width, f.height); s.globalCompositeOperation = 'source-over';
        record.lastNativeFrame = f;
      }
      if (record.side === 'right') {
        g.save(); g.translate(actor.x + actor.width, actor.y); g.scale(-1, 1);
        g.drawImage(record.frameSurface, 0, 0, actor.width, actor.height); g.restore();
      } else g.drawImage(record.frameSurface, actor.x, actor.y, actor.width, actor.height);
      let drawn = 0, edgeDrawn = 0;
      const cycle = Math.floor(record.elapsed / spec.durationMs);
      for (const pass of [cycle - 1, cycle]) {
        if (pass < 0) continue;
        for (const release of record.releases) {
          const start = pass * spec.durationMs + release.timeMs;
          const direction = record.side === 'right' ? -1 : 1;
          const origin = { x: actor.x + actor.width * (direction === -1 ? 1 - release.x : release.x),
            y: actor.y + actor.height * release.y, edge: release.edge, direction };
          const fall = Math.max(100, b.target.y + b.target.height - origin.y);
          const reach = Math.max(30, Math.min(b.target.width * .72, (direction === -1 ? origin.x : b.width - origin.x) - 12));
          for (let i = 0; i < Math.min(12, release.count || 8) && drawn < 32; i++) {
            const petal = petalAt(record.elapsed - start - i * 42, i, origin, reach, fall);
            if (!petal) continue;
            const crop = crops[i % crops.length];
            g.save(); g.translate(petal.x, petal.y); g.rotate(petal.rotate); g.scale(petal.scaleX * direction, 1); g.globalAlpha = petal.opacity;
            g.drawImage(record.petals, ...crop, -petal.size / 2, -petal.size / 2, petal.size, petal.size * crop[3] / crop[2]); g.restore(); drawn++;
            if (release.edge) edgeDrawn++;
          }
        }
      }
      record.canvas.dataset.frame = String(spec.frames.indexOf(f));
      record.canvas.dataset.petals = String(drawn);
      record.canvas.dataset.edgePetals = String(edgeDrawn);
      record.canvas.dataset.side = record.side;
      record.canvas.dataset.time = String(Math.round(record.elapsed));
    }
    function load(record) {
      if (record.loading || record.failed || manifestFailed || record.ready || !motion() || !exposed()) return;
      record.loading = true;
      let bundle = bundles.get(record.kind);
      if (!bundle) {
        bundle = { users: new Set() };
        bundle.promise = manifest().then(data => {
          const spec = data.actors?.[record.kind];
          if (!spec || !(spec.durationMs > 0) || !spec.frames?.length || !spec.pages?.length) throw new Error('Invalid decorative sequence');
          return Promise.all([Promise.resolve(spec), Promise.all(spec.pages.map(page => image(typeof page === 'string' ? page : page.src))), image('royal-florals.webp')]);
        });
        bundles.set(record.kind, bundle);
      }
      record.bundle = bundle; bundle.users.add(record);
      bundle.promise.then(([spec, pages, petals]) => {
        if (destroyed || record.bundle !== bundle) return;
        record.spec = spec; record.releases = handoffsFor(record.kind, spec); record.pages = pages; record.petals = petals;
        const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
        if (!g) throw new Error('Canvas unavailable');
        canvas.className = 'attendant-canvas'; canvas.setAttribute('aria-hidden', 'true'); canvas.hidden = true;
        record.canvas = canvas; record.context = g; record.scene.appendChild(canvas);
        record.ready = true; record.loading = false; measure(record); sync();
      }).catch(() => {
        if (destroyed || record.bundle !== bundle) return;
        record.failed = true; clear(record); releasePages(record);
      });
    }
    function tick(now) {
      frame = 0;
      if (destroyed || !exposed() || !motion()) { sync(); return; }
      const delta = last === null ? 0 : Math.min(80, Math.max(0, now - last)); last = now;
      records.forEach(record => {
        if (!record.running) return;
        if (!onScreen(record)) { clear(record, true); releasePages(record); return; }
        record.elapsed += delta;
        try { draw(record); } catch (_) { record.failed = true; clear(record); releasePages(record); }
      });
      if (records.some(record => record.running)) frame = root.requestAnimationFrame(tick); else last = null;
    }
    function sync() {
      if (destroyed) return;
      const allow = exposed() && motion();
      records.forEach(record => {
        const visible = onScreen(record);
        if (!allow || !visible || record.scene.closest('[inert]')) { clear(record, !visible); if (!visible) releasePages(record); return; }
        if (!record.ready) { load(record); return; }
        if (!record.running) {
          measure(record); record.running = true; record.canvas.hidden = false;
          record.actor.classList.add('is-playing'); draw(record);
        }
      });
      if (records.some(record => record.running)) {
        if (!frame) { last = null; frame = root.requestAnimationFrame(tick); }
      } else { if (frame) root.cancelAnimationFrame(frame); frame = 0; last = null; }
    }
    function resize() { records.filter(record => record.ready).forEach(measure); sync(); }
    let observer, mutation;
    function destroy() {
      if (destroyed) return;
      destroyed = true; abort.abort(); if (frame) root.cancelAnimationFrame(frame);
      observer?.disconnect(); mutation?.disconnect(); dispose.splice(0).forEach(fn => fn());
      records.forEach(record => { clear(record); releasePages(record); }); bundles.clear();
    }
    current = { sync, destroy };
    if (ctx.cardPreview || typeof root.IntersectionObserver !== 'function' || !root.Image || !root.fetch && !options.manifest) return current;
    document.querySelectorAll('[data-petal-scene]').forEach(scene => {
      const actor = scene.querySelector('[data-petal-attendant]'), target = scene.querySelector('[data-petal-target]');
      if (actor && target) records.push({ scene, actor, target, kind: actor.dataset.petalAttendant,
        side: actor.dataset.petalAttendant === 'girl' && actor.dataset.petalSide === 'right' ? 'right' : 'left',
        visible: false, elapsed: 0, running: false, ready: false, loading: false, failed: false });
    });
    observer = new root.IntersectionObserver(entries => {
      entries.forEach(entry => { const record = records.find(item => item.scene === entry.target); if (record) record.visible = entry.isIntersecting && entry.intersectionRatio > 0; }); sync();
    }, { threshold: [0, .05] });
    records.forEach(record => observer.observe(record.scene));
    if (root.MutationObserver) {
      mutation = new root.MutationObserver(sync);
      mutation.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'inert', 'open'] });
      if (veil) mutation.observe(veil, { attributes: true, attributeFilter: ['class', 'hidden'] });
    }
    listen(document, 'visibilitychange', sync); listen(document, 'toggle', sync, true); listen(document, 'close', sync, true);
    listen(root, 'scroll', sync, { passive: true }); listen(root, 'resize', resize, { passive: true });
    listen(root.visualViewport, 'resize', resize, { passive: true });
    listen(root, 'pagehide', () => { suspended = true; sync(); }); listen(root, 'pageshow', () => { suspended = false; sync(); });
    listen(root, 'invitation:replay', () => { replaying = true; records.forEach(record => clear(record, true)); sync(); });
    listen(root, 'invitation:entered', () => { replaying = false; sync(); }); listen(root, 'invitation:revealed', sync);
    listen(reduced, 'change', sync); sync(); return current;
  }
  root.AmethystAttendants = { init, frameAt, petalAt, handoffsFor };
})(window);
