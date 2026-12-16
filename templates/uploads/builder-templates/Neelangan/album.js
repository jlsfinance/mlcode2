/* Complete photographic frames turn in a quiet, exposure-timed orbit. */
(function (root) {
  'use strict';
  let current;

  function init(ctx, options = {}) {
    current?.destroy();
    const $ = id => document.getElementById(id);
    const gallery = $('gallery'), list = $('gallery-list'), toggle = $('gallery-autoplay'), thumbnails = $('gallery-thumbnails');
    if (!gallery || !list) return { sync() {}, destroy() {} };
    const gate = $('gate'), menu = $('nav-menu'), page = $('invitation-page');
    const reduced = ctx.reduced || root.matchMedia('(prefers-reduced-motion: reduce)');
    const requestedInterval = Number(options.interval);
    const interval = Number.isFinite(requestedInterval) && requestedInterval >= 3000 ? requestedInterval : 6500;
    const disposers = [];
    const thumbnailButtons = [], photographs = [], restored = [];
    let destroyed = false, suspended = false, replaying = false, paused = false;
    let touching = false, hovering = false, timer = 0, frame = 0, epoch = 0, initialized = false, activeIndex = 0;
    let drag = null, dragged = false, sceneRevealed = false;
    let orbit = null, orbitDirty = true;
    const quarterDuration = 7000, interactionGrace = 3000;
    const observed = typeof root.IntersectionObserver === 'function';
    function on(target, type, callback, options) {
      target?.addEventListener(type, callback, options);
      disposers.push(() => target?.removeEventListener(type, callback, options));
    }
    function stop() { ++epoch; if (timer) root.clearTimeout(timer); timer = 0; }
    function changed(node, name, value) {
      if (node?.getAttribute(name) !== value) node?.setAttribute(name, value);
    }
    function remember(node, name) {
      const original = node.getAttribute(name);
      restored.push(() => { if (original === null) node.removeAttribute(name); else node.setAttribute(name, original); });
    }
    function available() {
      return observed && !ctx.cardPreview && !reduced.matches && !gallery.closest('[hidden]') &&
        list.children.length > 1 && list.scrollWidth > list.clientWidth + 2;
    }
    function exposed() {
      return !destroyed && !suspended && !replaying && !document.hidden && !gallery.closest('[hidden]') && !page?.hidden &&
        (!gate || gate.hidden) && (!menu || menu.hidden) && !page?.inert &&
        !document.body?.classList.contains('dialog-open') && !document.querySelector('dialog[open]');
    }
    function visible() {
      const rect = list.getBoundingClientRect(), viewport = root.visualViewport;
      const top = viewport?.offsetTop || 0, left = viewport?.offsetLeft || 0;
      const height = viewport?.height || root.innerHeight, width = viewport?.width || root.innerWidth;
      const shown = Math.max(0, Math.min(rect.bottom, top + height) - Math.max(rect.top, top));
      return rect.height > 0 && shown >= Math.min(rect.height, height) * (orbitWanted() ? .15 : .6) && rect.right > left && rect.left < left + width;
    }
    function canTurn() {
      const active = document.activeElement;
      const readingWithKeyboard = active !== toggle && gallery.contains(active) && (!active?.matches || active.matches(':focus-visible'));
      const photograph = photographs.find(record => record.card === list.children[activeIndex]);
      const decoded = !photograph || photograph.ready || photograph.error || photograph.orbitSource === photograph.image.getAttribute('src');
      return available() && exposed() && visible() && decoded && (!orbitWanted() || orbit.enabled) && !paused && !touching && (!hovering || orbitWanted()) && !readingWithKeyboard;
    }
    function buttonState() {
      if (!toggle) return;
      toggle.hidden = !available();
      toggle.textContent = paused ? 'Play album' : 'Pause album';
      toggle.setAttribute('aria-label', paused ? 'Resume automatic album' : 'Pause automatic album');
      toggle.setAttribute('aria-pressed', String(paused));
    }
    function nearestCard() {
      const bounds = list.getBoundingClientRect(), center = bounds.left + list.clientWidth / 2;
      const cards = Array.from(list.children);
      let index = 0, nearest = Infinity;
      cards.forEach((card, position) => {
        const rect = card.getBoundingClientRect(), distance = Math.abs(rect.left + rect.width / 2 - center);
        if (distance < nearest) { nearest = distance; index = position; }
      });
      return index;
    }
    const modulo = (value, length) => ((value % length) + length) % length;
    const now = () => root.performance?.now?.() ?? Date.now();
    function orbitWanted() {
      return Boolean(orbit && observed && !ctx.cardPreview && !reduced.matches && orbit.depth > 0 && list.children.length > 1 && list.scrollWidth > list.clientWidth + 2);
    }
    function nativePosition() {
      const centers = orbit.centers, left = list.scrollLeft;
      if (!centers.length || left <= centers[0]) return 0;
      for (let index = 1; index < centers.length; ++index) {
        if (left <= centers[index]) return index - 1 + (left - centers[index - 1]) / Math.max(1, centers[index] - centers[index - 1]);
      }
      return centers.length - 1;
    }
    function clearFace(face) {
      ++face.epoch; face.detach?.(); face.detach = null;
      face.image?.remove(); face.image = null;
    }
    function assignFace(face, logical) {
      const index = modulo(logical, photographs.length), record = photographs[index];
      const source = record.image.getAttribute('src') || record.image.currentSrc || '';
      face.logical = logical;
      face.node.style.transform = 'rotateY(' + logical * 90 + 'deg) translateZ(' + orbit.depth + 'px)';
      if (face.index === index && face.source === source) return;
      clearFace(face); face.index = index; face.source = source; face.state = 'loading'; face.unavailable.hidden = true;
      changed(face.node, 'data-orbit-photo', String(index)); changed(face.node, 'data-orbit-loaded', 'loading');
      const image = typeof record.image.cloneNode === 'function' ? record.image.cloneNode(false) : document.createElement('img');
      image.className = 'moment-orbit-photo'; image.removeAttribute('id'); image.alt = ''; image.setAttribute('alt', ''); image.setAttribute('aria-hidden', 'true');
      image.draggable = false; image.loading = 'eager'; image.decoding = 'async';
      face.image = image; face.node.insertBefore(image, face.unavailable);
      const token = face.epoch;
      const alive = () => !destroyed && face.epoch === token && face.image === image && face.source === source;
      const accept = () => {
        if (!alive() || !(image.naturalWidth > 0)) return;
        face.state = 'ready'; face.unavailable.hidden = true; changed(face.node, 'data-orbit-loaded', 'ready');
        record.orbitSource = source; if (initialized) schedule();
      };
      const failed = () => {
        if (!alive()) return;
        face.state = 'error'; face.unavailable.hidden = false; changed(face.node, 'data-orbit-loaded', 'error');
        record.orbitSource = source; if (initialized) schedule();
      };
      const loaded = () => {
        if (!alive()) return;
        try { const pending = image.decode?.(); if (pending?.then) pending.then(accept, accept); else accept(); } catch (_) { accept(); }
      };
      image.addEventListener('load', loaded); image.addEventListener('error', failed);
      face.detach = () => { image.removeEventListener('load', loaded); image.removeEventListener('error', failed); };
      if (image.getAttribute('src') !== source) image.src = source;
      if (!source || record.error) failed();
      else if (image.complete) { if (image.naturalWidth > 0) loaded(); else failed(); }
      else if (typeof image.decode === 'function') loaded();
    }
    function renderOrbit(position) {
      if (!orbit || !(orbit.depth > 0)) return;
      orbit.position = position;
      const first = Math.floor(position) - 1;
      for (let logical = first; logical < first + 4; ++logical) {
        const face = orbit.faces[modulo(logical, 4)];
        if (face.logical !== logical || face.depth !== orbit.depth || orbit.refresh) {
          assignFace(face, logical); face.depth = orbit.depth;
        }
        face.node.style.setProperty('--orbit-shade', String(Math.min(.22, Math.abs(Math.sin((logical - position) * Math.PI / 2)) * .22)));
      }
      orbit.refresh = false;
      orbit.rotor.style.transform = 'translateZ(-' + orbit.depth + 'px) rotateY(' + -position * 90 + 'deg)';
      const distance = Math.abs(position - Math.round(position)), fade = Math.max(0, Math.min(1, (distance - .2) / .3));
      gallery.style.setProperty('--orbit-caption-opacity', String(1 - fade * fade * (3 - 2 * fade)));
    }
    function commitOrbit(index) {
      const left = orbit.centers[index];
      if (!Number.isFinite(left) || Math.abs(list.scrollLeft - left) < .5) return;
      orbit.expectedScroll = left; list.scrollTo({ left, behavior: 'auto' });
    }
    function publishOrbit() {
      const logical = Math.floor(orbit.position + .5), index = modulo(logical, photographs.length);
      orbit.base = logical - index;
      if (index !== orbit.committed) { orbit.committed = index; commitOrbit(index); }
    }
    function pauseOrbit() {
      if (!orbit) return;
      if (orbit.frame) root.cancelAnimationFrame(orbit.frame); orbit.frame = 0; orbit.last = null;
    }
    function visibleFacesReady(position) {
      const first = Math.floor(position);
      return [first, first + 1].every(logical => {
        const face = orbit.faces[modulo(logical, 4)];
        return face?.logical === logical && face.state !== 'loading';
      });
    }
    function orbitTick() {
      if (destroyed || !orbit) return;
      orbit.frame = 0;
      if (!orbit.enabled || !orbit.playing || document.hidden) { pauseOrbit(); return; }
      const stamp = now(), elapsed = Math.max(0, stamp - orbit.last); orbit.last = stamp;
      const position = orbit.position + elapsed / quarterDuration;
      // A newly assigned rear face gets a full quarter to decode. If its
      // source is unusually slow, retain the last usable pose until load/error.
      if (!visibleFacesReady(position)) { pauseOrbit(); return; }
      renderOrbit(position); publishOrbit();
      orbit.frame = root.requestAnimationFrame(orbitTick);
    }
    function resumeOrbit() {
      if (!orbit?.enabled || orbit.frame) return;
      orbit.last = now(); orbit.frame = root.requestAnimationFrame(orbitTick);
    }
    function measureOrbit() {
      if (!orbit || (!orbitDirty && orbit.depth > 0)) return;
      orbitDirty = false;
      // Computed width/offsetWidth is independent of the rotor's current yaw.
      const styled = root.getComputedStyle?.(orbit.rotor);
      const frameWidth = orbit.rotor.offsetWidth || Number.parseFloat(styled?.width) || Math.min(root.innerWidth >= 760 ? 320 : 260, root.innerWidth * .62);
      const bounds = list.getBoundingClientRect(), maximum = Math.max(0, list.scrollWidth - list.clientWidth);
      orbit.centers = photographs.map(({ card }) => {
        const rect = card.getBoundingClientRect();
        return Math.max(0, Math.min(maximum, list.scrollLeft + rect.left - bounds.left + (rect.width - list.clientWidth) / 2));
      });
      orbit.frameWidth = frameWidth; orbit.depth = Number.isFinite(frameWidth) && frameWidth > 0 ? frameWidth * .68 : 0;
      orbit.shell.style.setProperty('--orbit-depth', orbit.depth + 'px'); orbit.refresh = true;
    }
    function orbitPresentation() {
      if (!orbit) return;
      measureOrbit(); orbit.refresh = true; renderOrbit(orbit.position);
      orbit.enabled = orbitWanted() && visibleFacesReady(orbit.position);
      changed(gallery, 'data-moment-orbit', orbit.enabled ? 'active' : 'inactive');
      if (!orbit.enabled) pauseOrbit();
    }
    function manualOrbit(index = null) {
      if (!orbit) return;
      pauseOrbit(); orbit.manualUntil = now() + interactionGrace;
      if (index !== null && orbit.depth > 0) {
        renderOrbit(orbit.base + index); orbit.committed = index; commitOrbit(index);
      }
    }
    function prepareOrbit() {
      let supported = false;
      try { supported = Boolean(root.CSS?.supports?.('transform-style', 'preserve-3d') && root.CSS?.supports?.('perspective', '1px')); } catch (_) {}
      if (!supported || ctx.cardPreview || photographs.length < 2 || photographs.length !== list.children.length || !list.parentNode) return;
      const shell = document.createElement('div'); shell.className = 'moment-orbit-shell'; shell.setAttribute('aria-hidden', 'true');
      const window = document.createElement('div'); window.className = 'moment-orbit-window';
      const rotor = document.createElement('div'); rotor.className = 'moment-orbit-rotor';
      shell.append(window); window.append(rotor); list.parentNode.append(shell);
      orbit = { shell, window, rotor, faces: [], centers: [], depth: 0, base: 0, position: .25, committed: 0, enabled: false, playing: false, frame: 0, last: null, manualUntil: 0, expectedScroll: null, refresh: true };
      for (let slot = 0; slot < 4; ++slot) {
        const node = document.createElement('div'); node.className = 'moment-orbit-face'; node.setAttribute('data-orbit-slot', String(slot));
        const unavailable = document.createElement('span'); unavailable.className = 'moment-orbit-unavailable'; unavailable.textContent = 'Photograph unavailable'; unavailable.hidden = true;
        node.append(unavailable); rotor.append(node); orbit.faces.push({ node, unavailable, epoch: 0, index: -1, source: null, state: 'loading', logical: null });
        on(node, 'pointerdown', event => beginDrag(event, true));
        on(node, 'click', event => {
          if (destroyed || !orbit?.enabled || !exposed() || event.detail === 0) return;
          event.preventDefault(); event.stopImmediatePropagation();
          if (dragged) { dragged = false; return; }
          const index = Number(node.getAttribute('data-orbit-photo')), card = list.children[index];
          if (!card?.click) return;
          manualOrbit(index); stop(); card.focus?.({ preventScroll: true }); card.click(); sync();
        });
        on(node, 'dragstart', event => event.preventDefault());
      }
      measureOrbit(); renderOrbit(.25);
    }
    function preparePhotographs() {
      Array.from(list.children).forEach((card, index) => {
        // Capture the native source before any decorative image exists. The
        // shared lightbox keeps its original button and click listener.
        const image = card.querySelector('.moment-photo') || card.querySelector('img'); if (!image) return;
        const originalClass = image.className;
        const wrapper = document.createElement('span'); wrapper.className = 'moment-image';
        function decoration(className) {
          const clone = typeof image.cloneNode === 'function' ? image.cloneNode(false) : document.createElement('img');
          clone.className = className; clone.removeAttribute('id');
          if (!clone.getAttribute('src')) clone.src = image.getAttribute('src') || '';
          clone.alt = ''; clone.setAttribute('alt', ''); clone.setAttribute('aria-hidden', 'true'); clone.draggable = false; return clone;
        }
        const backdrop = decoration('moment-backdrop'); backdrop.hidden = true;
        const reflection = decoration('moment-reflection');
        const light = document.createElement('span'); light.className = 'moment-light'; light.setAttribute('aria-hidden', 'true');
        const unavailable = document.createElement('span'); unavailable.className = 'moment-unavailable'; unavailable.textContent = 'Photograph unavailable'; unavailable.hidden = true; unavailable.setAttribute('aria-hidden', 'true');
        image.parentNode.insertBefore(wrapper, image); wrapper.append(backdrop, image, reflection, light, unavailable); image.classList.add('moment-photo');
        remember(card, 'data-moment-active');
        changed(card, 'data-moment-active', 'false'); changed(wrapper, 'data-moment-revealed', 'false'); changed(wrapper, 'data-moment-settled', 'false'); changed(wrapper, 'data-moment-loaded', 'loading');
        const record = { card, index, image, wrapper, backdrop, reflection, unavailable, originalClass, ready: false, error: false, revealed: false, loadEpoch: 0 };
        photographs.push(record);
        const source = () => image.getAttribute('src') || image.currentSrc || '';
        function ready() {
          if (destroyed || !(image.naturalWidth > 0)) return;
          const token = ++record.loadEpoch, key = source();
          const accept = () => {
            if (destroyed || token !== record.loadEpoch || source() !== key || !(image.naturalWidth > 0)) return;
            record.ready = true; record.error = false; unavailable.hidden = true; backdrop.hidden = false;
            [backdrop, reflection].forEach(clone => { if (clone.getAttribute('src') !== key) clone.src = key; });
            const ratio = image.naturalWidth / (image.naturalHeight || image.naturalWidth);
            wrapper.style.setProperty('--moment-aspect', String(ratio));
            changed(wrapper, 'data-moment-shape', ratio < .85 ? 'portrait' : ratio > 1.18 ? 'landscape' : 'square');
            changed(wrapper, 'data-moment-loaded', 'ready'); if (initialized) schedule();
          };
          // A decoded source reveals without a blank first frame. Decode
          // rejection still permits a naturally loaded, displayable image.
          try { const pending = image.decode?.(); if (pending?.then) pending.then(accept, accept); else accept(); } catch (_) { accept(); }
        }
        function failed() {
          if (destroyed) return; ++record.loadEpoch; record.ready = false; record.error = true; unavailable.hidden = false; backdrop.hidden = true;
          changed(wrapper, 'data-moment-loaded', 'error'); if (initialized) schedule();
        }
        on(image, 'load', ready); on(image, 'error', failed);
        on(image, 'animationend', event => {
          if (!destroyed && record.revealed && event.target === image && event.animationName === 'moment-photograph-reveal') changed(wrapper, 'data-moment-settled', 'true');
        });
        if (image.complete) { if (image.naturalWidth > 0) ready(); else if (source()) failed(); }
      });
    }
    function presentation(active, shown) {
      const still = Boolean(ctx.cardPreview || reduced.matches), moving = photographs.length > 0 && exposed() && shown && !still;
      changed(gallery, 'data-moment-motion', moving ? 'active' : 'paused');
      // The conservatory opens once on exposure, independently of its photos'
      // decode and horizontal selection. Its CSS motion uses the same gate.
      if (!sceneRevealed && (still || moving)) {
        sceneRevealed = true; changed(gallery, 'data-moment-scene-revealed', 'true');
      }
      const bounds = list.getBoundingClientRect();
      photographs.forEach(record => {
        const chosen = record.card === list.children[active]; changed(record.card, 'data-moment-active', String(chosen));
        if (!record.ready && !record.error) return;
        if (still) {
          record.revealed = true; changed(record.wrapper, 'data-moment-revealed', 'true'); changed(record.wrapper, 'data-moment-settled', 'true'); return;
        }
        if (record.revealed) return;
        const rect = record.card.getBoundingClientRect(), horizontal = Math.max(0, Math.min(rect.left + rect.width, bounds.right) - Math.max(rect.left, bounds.left));
        if (moving && chosen && rect.width > 0 && horizontal >= Math.min(rect.width, list.clientWidth) * .65) {
          record.revealed = true; changed(record.wrapper, 'data-moment-revealed', 'true');
          if (record.error) changed(record.wrapper, 'data-moment-settled', 'true');
        }
      });
    }
    function showCard(index) {
      manualOrbit(); if (orbit) orbit.expectedScroll = null;
      const card = list.children[index]; if (!card) return;
      const bounds = list.getBoundingClientRect(), rect = card.getBoundingClientRect();
      const left = Math.max(0, Math.min(list.scrollWidth - list.clientWidth,
        list.scrollLeft + rect.left - bounds.left - (list.clientWidth - rect.width) / 2));
      // Native scrolling also updates the shared counter and navigation state.
      // No synthetic clicks, page scrolling, focus changes, or image replacement.
      list.scrollTo({ left, behavior: reduced.matches ? 'auto' : 'smooth' });
    }
    function turn() { showCard((nearestCard() + 1) % list.children.length); }
    function syncThumbnails(active) {
      if (!thumbnails || !thumbnailButtons.length) return;
      thumbnailButtons.forEach(({button, index}) => {
        if (index === active) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
      });
      const selected = thumbnailButtons.find(item => item.index === active)?.button;
      if (!selected || thumbnails.hidden || !thumbnails.clientWidth) return;
      const bounds = thumbnails.getBoundingClientRect(), rect = selected.getBoundingClientRect();
      if (rect.left < bounds.left || rect.right > bounds.right) {
        const left = Math.max(0, Math.min(thumbnails.scrollWidth - thumbnails.clientWidth,
          thumbnails.scrollLeft + rect.left - bounds.left - (thumbnails.clientWidth - rect.width) / 2));
        // Keep only the thumbnail strip in view; never scroll the guest's page.
        thumbnails.scrollTo({ left, behavior: 'auto' });
      }
    }
    function buildThumbnails() {
      if (!thumbnails) return;
      thumbnails.replaceChildren(); thumbnails.hidden = true;
      if (ctx.cardPreview || list.children.length < 2) return;
      photographs.forEach(({card, image: original, index}) => {
        const source = card.querySelector('.moment-photo') || original;
        if (!source?.getAttribute('src')) return;
        const button = document.createElement('button'); button.type = 'button'; button.className = 'gallery-thumbnail';
        button.setAttribute('aria-label', 'View photograph ' + (index + 1)); button.setAttribute('aria-controls', 'gallery-list');
        const image = document.createElement('img'); image.src = source.getAttribute('src'); image.alt = '';
        image.width = 42; image.height = 52; image.loading = 'lazy'; image.decoding = 'async'; image.draggable = false;
        button.append(image); thumbnails.append(button); thumbnailButtons.push({button, index});
        on(button, 'click', () => { if (destroyed || !exposed()) return; stop(); showCard(index); sync(); });
      });
      thumbnails.hidden = thumbnailButtons.length < 2;
    }
    function sync() {
      if (destroyed) return;
      orbitPresentation();
      const active = nearestCard(), shown = visible(); activeIndex = active;
      presentation(active, shown); syncThumbnails(active);
      buttonState();
      const playing = canTurn();
      if (orbit) orbit.playing = playing;
      if (!playing) { stop(); pauseOrbit(); return; }
      if (orbitWanted()) {
        if (now() >= orbit.manualUntil) { stop(); resumeOrbit(); return; }
        pauseOrbit();
        if (timer) return;
        const token = ++epoch;
        timer = root.setTimeout(() => { if (destroyed || token !== epoch) return; timer = 0; sync(); }, orbit.manualUntil - now());
        return;
      }
      if (timer) return;
      const token = ++epoch;
      timer = root.setTimeout(() => {
        if (destroyed || token !== epoch) return;
        timer = 0;
        if (!canTurn()) return;
        turn(); sync();
      }, interval);
    }
    function delayTurn() { stop(); if (orbitWanted()) manualOrbit(); sync(); }
    function schedule() {
      if (frame || destroyed) return;
      frame = root.requestAnimationFrame(() => { frame = 0; sync(); });
    }
    function release() { if (touching) { touching = false; delayTurn(); } }
    function beginDrag(event, fromFace = false) {
      dragged = false;
      const rotating = Boolean(orbit?.enabled);
      if ((!rotating && event.pointerType !== 'mouse') || event.button !== 0 || !exposed()) return;
      if (rotating) manualOrbit();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: list.scrollLeft, orbit: rotating, position: orbit?.position, fromFace };
    }
    function finishDrag(event) {
      if (!drag || (event && event.pointerId !== drag.id)) return;
      const id = drag.id; drag = null; list.classList.remove('is-dragging');
      if (list.hasPointerCapture?.(id)) list.releasePointerCapture(id);
    }
    remember(gallery, 'data-moment-motion');
    remember(gallery, 'data-moment-scene-revealed');
    changed(gallery, 'data-moment-scene-revealed', 'false');
    remember(gallery, 'data-moment-orbit'); changed(gallery, 'data-moment-orbit', 'inactive');
    const captionStyle = gallery.style.getPropertyValue?.('--orbit-caption-opacity') || '', captionPriority = gallery.style.getPropertyPriority?.('--orbit-caption-opacity') || '';
    restored.push(() => { if (captionStyle) gallery.style.setProperty('--orbit-caption-opacity', captionStyle, captionPriority); else gallery.style.removeProperty('--orbit-caption-opacity'); });
    preparePhotographs(); prepareOrbit();
    buildThumbnails();
    // Touch and trackpad scrolling stay native. A mouse drag can grab the
    // rail, but its release must not also open the photographed moment.
    on(list, 'pointerdown', event => beginDrag(event));
    on(root, 'pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!exposed()) { finishDrag(); dragged = false; touching = false; return; }
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!dragged && Math.abs(dy) > Math.max(6, Math.abs(dx))) { finishDrag(event); return; }
      if (!dragged && Math.abs(dx) <= 6) return;
      if (!dragged) { dragged = true; list.classList.add('is-dragging'); list.setPointerCapture?.(drag.id); }
      event.preventDefault();
      if (drag.orbit && orbit?.enabled) {
        renderOrbit(drag.position - dx / Math.max(1, orbit.frameWidth)); publishOrbit();
      } else list.scrollLeft = Math.max(0, Math.min(list.scrollWidth - list.clientWidth, drag.left - dx));
      schedule();
    }, { passive: false });
    on(root, 'pointerup', finishDrag);
    on(root, 'pointercancel', event => { finishDrag(event); dragged = false; });
    on(list, 'lostpointercapture', finishDrag);
    on(list, 'dragstart', event => event.preventDefault());
    on(list, 'click', event => {
      if (!dragged || event.detail === 0) return;
      event.preventDefault(); event.stopImmediatePropagation(); dragged = false;
    }, true);
    // Observing the list avoids a tall section heading counting as visible art.
    const intersection = observed ? new root.IntersectionObserver(sync, { threshold: [0, .15, .25, .5, .6, .75, 1] }) : null;
    intersection?.observe(list);
    const resized = () => { orbitDirty = true; schedule(); };
    const resize = typeof root.ResizeObserver === 'function' ? new root.ResizeObserver(resized) : null;
    resize?.observe(list); if (orbit) resize?.observe(orbit.rotor);
    const mutation = typeof root.MutationObserver === 'function' ? new root.MutationObserver(sync) : null;
    [gate, menu, gallery, $('invitation-page')].filter(Boolean).forEach(node => mutation?.observe(node, { attributes: true, attributeFilter: ['hidden', 'inert'] }));
    mutation?.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.querySelectorAll('dialog').forEach(dialog => mutation?.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
    on(gallery, 'pointerdown', () => { touching = true; stop(); pauseOrbit(); sync(); }, { passive: true });
    on(root, 'pointerup', release, { passive: true }); on(root, 'pointercancel', release, { passive: true });
    on(list, 'pointerenter', event => { if (event.pointerType === 'mouse') { hovering = true; if (!orbitWanted()) stop(); } });
    // Faces pass over the native rail beneath a stationary cursor. Those
    // hover boundary events are not manual navigation and must not add a dwell.
    on(list, 'pointerleave', () => { hovering = false; if (!orbitWanted()) delayTurn(); });
    on(gallery, 'wheel', event => {
      // Scrolling the page should not stop a still-visible carousel. Actual
      // horizontal album input retains the normal manual-navigation grace.
      if (orbitWanted() && Math.abs(event.deltaY || 0) >= Math.abs(event.deltaX || 0)) schedule();
      else delayTurn();
    }, { passive: true });
    on(gallery, 'keydown', delayTurn); on(gallery, 'click', delayTurn);
    on(gallery, 'focusin', () => { const index = Array.from(list.children).indexOf(document.activeElement); if (index >= 0 && orbit?.enabled) manualOrbit(index); stop(); sync(); }); on(gallery, 'focusout', schedule);
    // Every scroll, including momentum and our own smooth turn, starts a fresh
    // dwell. A single timeout remains; no frame loop runs while offscreen.
    on(list, 'scroll', () => {
      if (orbit?.enabled || orbitWanted()) {
        if (orbit.expectedScroll !== null && Math.abs(list.scrollLeft - orbit.expectedScroll) < 1) orbit.expectedScroll = null;
        else { orbit.expectedScroll = null; manualOrbit(); renderOrbit(orbit.base + nativePosition()); orbit.committed = modulo(Math.floor(orbit.position + .5), photographs.length); }
      }
      stop(); schedule();
    }, { passive: true });
    on(toggle, 'click', () => { paused = !paused; delayTurn(); });
    on(root, 'scroll', schedule, { passive: true }); on(root, 'resize', resized);
    on(root.visualViewport, 'resize', resized); on(root.visualViewport, 'scroll', schedule);
    on(document, 'visibilitychange', () => { finishDrag(); touching = false; hovering = false; stop(); sync(); });
    on(root, 'pagehide', () => { suspended = true; finishDrag(); touching = false; hovering = false; stop(); sync(); });
    on(root, 'pageshow', () => { suspended = false; stop(); sync(); });
    on(root, 'invitation:replay', () => { replaying = true; finishDrag(); stop(); sync(); });
    on(root, 'invitation:entered', () => { replaying = false; stop(); sync(); });
    on(reduced, 'change', () => { stop(); sync(); });
    current = {
      sync,
      destroy() {
        if (destroyed) return;
        destroyed = true; finishDrag(); dragged = false; stop(); pauseOrbit();
        if (orbit) { orbit.faces.forEach(clearFace); orbit.shell.remove(); orbit = null; }
        if (frame) root.cancelAnimationFrame(frame); frame = 0;
        intersection?.disconnect(); resize?.disconnect(); mutation?.disconnect();
        disposers.forEach(dispose => dispose());
        photographs.forEach(record => {
          ++record.loadEpoch;
          // If the native loader moved its source, leave that ownership alone.
          if (record.image.parentNode === record.wrapper && record.wrapper.parentNode) record.wrapper.parentNode.insertBefore(record.image, record.wrapper);
          record.image.className = record.originalClass; record.wrapper.remove();
        });
        restored.forEach(restore => restore());
        if (toggle) toggle.hidden = true;
        if (thumbnails) { thumbnails.hidden = true; thumbnails.replaceChildren(); }
      }
    };
    initialized = true; sync(); return current;
  }
  root.NeelanganAlbum = { init };
})(window);
