/* Royal scene decoration. Live invitation text and the protected book/door
 * controllers remain independent and readable when any decoration is absent.
 * Markup: data-royal-reveal, data-royal-curtain="left|right", data-royal-arch,
 * data-royal-ornament, data-flower-shower="entry|gentle", and an IMG with
 * data-cinema-loop / data-cinema-poster (its initial src is the static poster).
 */
(function (root) {
  'use strict';
  let current;
  // Padded alpha-verified crops from the original 1254px royal floral atlas.
  const floralAtlas = { width: 1254, height: 1254, regions: [
    { x: 60, y: 890, width: 248, height: 264 }, { x: 366, y: 905, width: 260, height: 252 },
    { x: 674, y: 902, width: 228, height: 246 }, { x: 973, y: 900, width: 236, height: 250 }
  ] };
  const MAX_PARTICLES = 64;
  const REVEAL_SECONDS = 3.6;

  function init(ctx = {}, options = {}) {
    current?.destroy();
    const reduced = ctx.reduced || root.matchMedia('(prefers-reduced-motion: reduce)');
    const engine = root.Motion, particles = new Set(), records = new Map(), disposers = [];
    const assets = ctx.model?.assets || '/wedding-invitations/uploads/builder-templates/Amethyst/assets/';
    const petals = options.petals || { src: assets + 'royal-florals.webp', ...floralAtlas };
    const gate = document.getElementById('gate'), menu = document.getElementById('nav-menu'), veil = document.getElementById('entry-veil');
    let destroyed = false, replaying = false, suspended = false, scheduled = 0;

    function listen(target, type, callback, settings) {
      if (!target?.addEventListener) return;
      target.addEventListener(type, callback, settings);
      disposers.push(() => target.removeEventListener(type, callback, settings));
    }
    function exposed() {
      return !destroyed && !replaying && !suspended && !document.hidden && (!gate || gate.hidden) && (!menu || menu.hidden) &&
        (!veil || veil.hidden || veil.classList.contains('is-revealing')) && !document.querySelector('dialog[open]');
    }
    function motionAllowed() { return !ctx.cardPreview && !reduced.matches; }
    function geometry(record) {
      const rect = record.target.getBoundingClientRect();
      return record.visible && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < root.innerHeight && rect.right > 0 && rect.left < root.innerWidth;
    }
    function active(record) {
      return exposed() && motionAllowed() && geometry(record) && !record.target.closest('[hidden], [inert]') &&
        root.getComputedStyle(record.target).visibility !== 'hidden';
    }
    function readingVisibility(record) {
      const rect = record.target.getBoundingClientRect();
      // A thin strip at the screen edge is not an invitation to start opening.
      // Fit the scenery into the reading area above the fixed mobile controls.
      const viewport = root.visualViewport;
      const offset = viewport?.offsetTop || 0, height = viewport?.height || root.innerHeight;
      const top = offset, bottom = Math.max(top + 1, offset + height - 64);
      const visibleHeight = Math.max(0, Math.min(rect.bottom, bottom) - Math.max(rect.top, top));
      return visibleHeight / Math.max(1, Math.min(rect.height, bottom - top));
    }
    function readyToReveal(record) {
      if ((!record.curtains.length && !record.artwork && !record.sequence) || (!engine?.animate && !record.sequence)) return true;
      return readingVisibility(record) >= .96;
    }
    function prepareReveal(record) {
      if (!observation || (!record.curtains.length && !record.artwork && !record.sequence) || record.entered || (!engine?.animate && !record.sequence) || !motionAllowed() || record.sequence?.hasFailed() || record.sequence?.isClosing()) return;
      record.target.classList.add('is-reveal-armed');
      record.target.classList.remove('is-revealed');
      record.sequence?.prepare();
    }
    function finishEffect(record, effect) {
      if (!record.effects.delete(effect)) return;
      if (effect.particle) { particles.delete(effect.particle); effect.particle.remove(); }
      else Object.entries(effect.original).forEach(([property, value]) => { effect.node.style[property] = value; });
      if (effect.entrance && ![...record.effects].some(item => item.entrance) && !geometry(record)) {
        record.entered = false;
        if (!destroyed) prepareReveal(record);
      }
    }
    function stopEffects(record, keepEntrances = false, keepPreparedSequence = false) {
      if (!keepEntrances && !keepPreparedSequence) record.sequence?.finish();
      [...record.effects].forEach(effect => {
        if (keepEntrances && effect.entrance) return;
        // Remove ownership before stopping: Motion may resolve its thenable as
        // a cancellation happens, and stale completion must not touch new work.
        const control = effect.control;
        finishEffect(record, effect);
        try { control.stop(); } catch (_) { /* Already completed. */ }
        if (!effect.particle) Object.entries(effect.original).forEach(([property, value]) => { effect.node.style[property] = value; });
      });
    }
    function animate(record, node, frames, timing, particle) {
      if (!engine?.animate || !active(record)) { particle?.remove(); return null; }
      const original = Object.fromEntries(Object.keys(frames).map(property => [property, node.style[property] || '']));
      let effect;
      try {
        // Native entrance effects cannot enqueue a stale transform after a
        // menu interruption. The artwork always returns to its clear state.
        const entrance = node.hasAttribute('data-royal-curtain') || node.hasAttribute('data-royal-art');
        const renderer = entrance && engine.animateMini ? engine.animateMini : engine.animate;
        const control = renderer(node, frames, { ...timing, autoplay: false });
        effect = { control, node, original, particle, entrance };
        record.effects.add(effect);
        if (particle) particles.add(particle);
        if (control.then) control.then(() => finishEffect(record, effect), () => finishEffect(record, effect));
        control.play(); return control;
      } catch (_) {
        if (effect) { record.effects.delete(effect); try { effect.control.stop(); } catch (_) { /* Failed before playback. */ } }
        if (particle) { particles.delete(particle); particle.remove(); }
        Object.entries(original).forEach(([property, value]) => { node.style[property] = value; });
        return null;
      }
    }
    function baseline(node) { const value = root.getComputedStyle(node).transform; return !value || value === 'none' ? '' : value + ' '; }
    function reveal(record) {
      record.target.classList.add('is-revealed');
      record.sequence?.begin();
      if (record.artwork) {
        animate(record, record.artwork, {
          opacity: [0, .55, 1], transform: ['translateY(10px)', 'translateY(0px)'], filter: ['blur(3px)', 'blur(0px)']
        }, { duration: REVEAL_SECONDS, ease: [.22, .61, .36, 1] });
      }
      record.curtains.forEach(curtain => {
        const direction = curtain.dataset.royalCurtain === 'right' ? 100 : -100;
        animate(record, curtain, { transform: ['translateX(0%)', `translateX(${direction}%)`], opacity: [1, 1, 1, 0] }, { duration: REVEAL_SECONDS, ease: [.42, 0, .58, 1] });
      });
      // Keep the prepared cover until both effects own their first frame. With
      // a missing/failed renderer, the ordinary CSS state exposes the artwork.
      record.target.classList.remove('is-reveal-armed');
      record.target.querySelectorAll('[data-royal-arch]').forEach(arch => {
        const base = baseline(arch);
        animate(record, arch, { transform: [base + 'translateY(14px) scale(.94)', base + 'translateY(0px) scale(1)'] }, { duration: 1.65, ease: [.16, .8, .24, 1] });
      });
    }
    function ornament(record) {
      // The artwork keeps its physical placement. Articulated figurine motion
      // and falling petals supply movement, without pointer-driven wobbling.
      if (record.target.querySelector('[data-cinema-loop]')) return;
      animate(record, record.target, { opacity: [.3, 1] }, { duration: .75, ease: 'easeOut' });
    }
    function shower(record) {
      if (!engine?.animate || !petals.src || !petals.width || !petals.height || !petals.regions?.length) return;
      const rect = record.target.getBoundingClientRect();
      const count = Math.min(record.shower === 'entry' ? (rect.width > 700 ? 36 : 28) : 12, MAX_PARTICLES - particles.size);
      if (!count) return;
      if (!record.field) {
        record.field = document.createElement('div'); record.field.className = 'cinema-petal-field';
        record.field.setAttribute('aria-hidden', 'true'); record.target.appendChild(record.field);
      }
      for (let index = 0; index < count; index++) {
        const crop = petals.regions[index % petals.regions.length];
        if (!crop.width || !crop.height) continue;
        const particle = document.createElement('span'); particle.className = 'cinema-petal';
        const width = 17 + Math.random() * 18, height = width * crop.height / crop.width, scale = width / crop.width;
        particle.style.width = width + 'px'; particle.style.height = height + 'px';
        particle.style.left = '0'; particle.style.top = '0';
        particle.style.backgroundImage = `url("${petals.src}")`;
        particle.style.backgroundSize = `${petals.width * scale}px ${petals.height * scale}px`;
        particle.style.backgroundPosition = `${-crop.x * scale}px ${-crop.y * scale}px`;
        const originX = Math.random() * rect.width, direction = index % 2 ? 1 : -1;
        const drift = direction * (24 + Math.random() * rect.width * .26), rotation = Math.random() * 140 - 70;
        const spin = direction * (180 + Math.random() * 340), turn = direction * (120 + Math.random() * 280);
        const steps = [0, .2, .45, .7, 1];
        const transform = steps.map(t => {
          const x = originX + drift * t + Math.sin(t * Math.PI * 2) * 18;
          const y = -height * 1.8 + (rect.height + height * 3) * (.22 * t + .78 * t * t);
          return `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(rotation + spin * t).toFixed(1)}deg) rotateY(${(turn * t).toFixed(1)}deg)`;
        });
        record.field.appendChild(particle);
        animate(record, particle, { transform, opacity: [0, .95, 1, .85, 0] }, {
          duration: 3.4 + Math.random() * 1.8, delay: Math.random() * .85, times: steps, ease: 'linear'
        }, particle);
      }
    }
    function freezeLoop(record) {
      if (!record.loopSrc) return;
      ++record.loadEpoch; record.loading = false;
      record.loader?.removeAttribute('src'); record.loader = null;
      if (record.poster && record.target.getAttribute('src') !== record.poster) record.target.src = record.poster;
      record.target.classList.remove('is-animated');
    }
    function startLoop(record) {
      if (!record.loopSrc || record.failed || record.loading || record.target.classList.contains('is-animated') || !active(record)) return;
      if (record.decoded) {
        record.target.src = record.loopSrc; record.target.classList.add('is-animated'); return;
      }
      if (!root.Image) return;
      const epoch = ++record.loadEpoch, loader = new root.Image();
      record.loader = loader; record.loading = true; loader.decoding = 'async';
      const loaded = typeof loader.decode === 'function' ? null : new Promise((resolve, reject) => { loader.onload = resolve; loader.onerror = reject; });
      loader.src = record.loopSrc;
      let ready;
      try { ready = loaded || loader.decode(); } catch (_) { ready = Promise.reject(new Error('Image decoder unavailable')); }
      Promise.resolve(ready).then(() => {
        if (destroyed || epoch !== record.loadEpoch || !active(record)) return;
        if (!loader.naturalWidth) throw new Error('Animated decoration did not decode');
        record.decoded = true; record.loading = false; record.loader = null;
        record.target.src = record.loopSrc; record.target.classList.add('is-animated');
        loader.removeAttribute('src');
      }).catch(() => {
        if (destroyed || epoch !== record.loadEpoch) return;
        record.failed = true; freezeLoop(record);
      });
    }
    function settle(record) {
      stopEffects(record); freezeLoop(record);
      record.target.classList.remove('is-reveal-armed');
      if (record.reveal) record.target.classList.add('is-revealed');
    }
    function syncSequence(record, allowed) {
      const onScreen = geometry(record);
      record.wasOnScreen = onScreen;
      if (!allowed || !exposed() || record.target.closest('[hidden], [inert]') ||
          root.getComputedStyle(record.target).visibility === 'hidden' || record.sequence.hasFailed()) {
        if (onScreen && (record.entered || record.sequence.isClosing())) record.sequenceInterrupted = true;
        settle(record);
        if (!allowed && onScreen) record.entered = true;
        return;
      }
      // A menu or accessibility interruption clears the artwork. Keep that
      // visible scene clear until a genuine exit, instead of snapping shut.
      if (record.sequenceInterrupted) {
        if (onScreen) return;
        record.sequenceInterrupted = false; record.entered = false;
        prepareReveal(record);
        return;
      }
      if (record.entered) {
        // Start drawing the curtains shut while some of the scene is still
        // visible. Separate entry/exit thresholds avoid flicker near an edge.
        if (!onScreen || readingVisibility(record) <= .55) {
          record.entered = false;
          record.target.classList.remove('is-reveal-armed');
          record.sequence.close();
          stopEffects(record, false, true); freezeLoop(record);
        } else startLoop(record);
        return;
      }
      if (!onScreen || !readyToReveal(record)) {
        prepareReveal(record);
        return;
      }
      record.entered = true;
      // begin() reverses an unfinished close from its current cloth position.
      if (record.reveal) reveal(record);
      if (record.ornament) ornament(record);
      if (record.shower) shower(record);
      startLoop(record);
    }
    function sync() {
      if (destroyed) return;
      const allowed = motionAllowed();
      records.forEach(record => {
        if (record.sequence) { syncSequence(record, allowed); return; }
        const onScreen = geometry(record);
        // Scrolling only triggers an opening. Once started, its native clock
        // runs for the full duration, even if the guest scrolls past and back.
        // Menus, hidden pages, replay and reduced motion still settle safely.
        const keepOpening = allowed && exposed() && !record.target.closest('[hidden], [inert]') &&
          root.getComputedStyle(record.target).visibility !== 'hidden' && (record.sequence?.isOpening() || [...record.effects].some(effect => effect.entrance));
        if (record.wasOnScreen && !onScreen) {
          if (!keepOpening) record.entered = false;
          stopEffects(record, keepOpening); freezeLoop(record);
          if (record.reveal && allowed && !keepOpening) record.target.classList.remove('is-revealed');
        }
        record.wasOnScreen = onScreen;
        if (!active(record)) {
          stopEffects(record, keepOpening, allowed && exposed() && !record.entered && !onScreen); freezeLoop(record);
          if (!allowed) {
            record.target.classList.remove('is-reveal-armed');
            if (record.reveal) record.target.classList.add('is-revealed');
            if (onScreen) record.entered = true;
          } else if (!keepOpening) prepareReveal(record);
          return;
        }
        if (!record.entered) {
          if (!readyToReveal(record)) { prepareReveal(record); return; }
          record.entered = true;
          if (record.reveal) reveal(record);
          if (record.ornament) ornament(record);
          if (record.shower) shower(record);
        }
        startLoop(record);
      });
    }
    function schedule() {
      if (!destroyed && !scheduled) scheduled = root.requestAnimationFrame(() => { scheduled = 0; sync(); });
    }

    document.querySelectorAll('[data-royal-reveal], [data-royal-ornament], [data-flower-shower], [data-cinema-loop]').forEach(target => {
      const record = {
        target, reveal: target.hasAttribute('data-royal-reveal'), ornament: target.hasAttribute('data-royal-ornament'),
        shower: target.dataset.flowerShower, loopSrc: target.tagName === 'IMG' ? target.dataset.cinemaLoop : '',
        poster: target.dataset.cinemaPoster || target.getAttribute('src'), visible: false, wasOnScreen: false, entered: false,
        effects: new Set(), field: null, decoded: false, loading: false, failed: false, loadEpoch: 0, loader: null
      };
      record.curtains = Array.from(target.querySelectorAll('[data-royal-curtain]'));
      record.artwork = target.querySelector('[data-royal-art]');
      const sequenceLayer = target.querySelector('[data-curtain-sequence]');
      if (sequenceLayer && root.AmethystCurtains?.create) {
        record.sequence = root.AmethystCurtains.create(sequenceLayer, {
          manifestUrl: options.curtainManifest || assets + 'curtain-sequence.json',
          onClose() {
            if (!destroyed && !record.entered) prepareReveal(record);
          },
          onFailure() {
            record.target.classList.remove('is-reveal-armed');
            record.target.classList.add('is-revealed');
          }
        });
      }
      records.set(target, record);
      if (record.loopSrc) {
        freezeLoop(record);
        listen(target, 'error', () => {
          if (target.getAttribute('src') !== record.loopSrc) return;
          record.failed = true; freezeLoop(record);
        });
      }
    });

    let observation = null, mutations = null;
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (scheduled) root.cancelAnimationFrame(scheduled); scheduled = 0;
      observation?.disconnect(); mutations?.disconnect();
      disposers.splice(0).forEach(dispose => dispose());
      records.forEach(record => { settle(record); record.sequence?.destroy(); record.field?.remove(); });
      particles.clear();
    }
    current = { sync, destroy };
    if (typeof IntersectionObserver !== 'function' || ctx.cardPreview) {
      records.forEach(settle); return current;
    }
    observation = new IntersectionObserver(entries => {
      entries.forEach(entry => { const record = records.get(entry.target); if (record) record.visible = entry.isIntersecting && entry.intersectionRatio > 0; });
      sync();
    }, { threshold: [0, .01] });
    records.forEach(record => { prepareReveal(record); observation.observe(record.target); });
    if (typeof MutationObserver === 'function') {
      mutations = new MutationObserver(changes => {
        if (changes.some(change => change.type === 'attributes'
          // This decorative layer owns its hidden flag. Observing our own
          // prepare/clear writes would repeatedly re-arm offscreen canvases.
          ? !(change.attributeName === 'hidden' && change.target?.hasAttribute('data-curtain-sequence'))
          : [...(change.addedNodes || []), ...(change.removedNodes || [])].some(node => node.matches?.('dialog[open]') || node.querySelector?.('dialog[open]')))) schedule();
      });
      mutations.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'open', 'inert'] });
      [gate, menu, veil].filter(Boolean).forEach(node => mutations.observe(node, { attributes: true, attributeFilter: ['hidden', 'class'] }));
    }
    listen(document, 'visibilitychange', sync); listen(document, 'toggle', schedule, true); listen(document, 'close', schedule, true);
    listen(document, 'click', schedule); listen(document, 'keydown', schedule);
    listen(root, 'scroll', schedule, { passive: true });
    listen(root, 'resize', schedule, { passive: true });
    listen(root.visualViewport, 'resize', schedule, { passive: true });
    listen(root.visualViewport, 'scroll', schedule, { passive: true });
    listen(root, 'pagehide', () => { suspended = true; sync(); }); listen(root, 'pageshow', () => { suspended = false; sync(); });
    listen(root, 'invitation:replay', () => {
      replaying = true; records.forEach(record => { record.entered = false; record.sequenceInterrupted = false; settle(record); if (record.reveal && motionAllowed()) record.target.classList.remove('is-revealed'); });
    });
    listen(root, 'invitation:entered', () => { replaying = false; sync(); }); listen(root, 'invitation:revealed', sync);
    if (reduced.addEventListener) listen(reduced, 'change', sync);
    else if (reduced.addListener) { reduced.addListener(sync); disposers.push(() => reduced.removeListener(sync)); }
    sync(); return current;
  }
  root.AmethystCinema = { init };
})(window);
