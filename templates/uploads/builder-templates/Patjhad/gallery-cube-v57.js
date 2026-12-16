/* Four ornamental portrait panels turn continuously around one carousel. */
(function (root) {
  'use strict';
  let current = null;
  const REVOLUTION_MS = 24000, MAX_FRAME_MS = 100;
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const p = clamp(value); return p * p * (3 - 2 * p); };
  const relativeAngle = value => ((value + 180) % 360 + 360) % 360 - 180;

  function init(context = {}) {
    current?.destroy();
    const noop = { sync() {}, reset() {}, destroy() {} };
    const document = root.document, page = document?.getElementById('invitation-page');
    const section = document?.getElementById('gallery'), list = document?.getElementById('gallery-list');
    const stage = section?.querySelector('.memory-cube-stage');
    if (!page || !list || !stage || section.getAttribute('data-gallery-layout') !== 'cube') return (current = noop);
    const sources = Array.from(list.querySelectorAll('.memory')).map((memory, index) => {
      const image = memory.querySelector('img');
      const src = image?.currentSrc || image?.getAttribute('src');
      return src ? { src, alt: image.alt || '', caption: memory.querySelector('.memory-caption')?.textContent || '',
        position: memory.getAttribute('data-ea-gallery-index') ?? String(index), original: image } : null;
    }).filter(Boolean);
    if (!sources.length) {
      const wasHidden = stage.hidden;
      stage.hidden = true;
      return (current = { ...noop, destroy() { stage.hidden = wasHidden; } });
    }

    const assets = String(context.model?.assets || 'assets/').replace(/\/?$/, '/');
    const reduced = context.reduced || root.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false };
    const gate = document.getElementById('gate'), menu = document.getElementById('nav-menu');
    const dialogs = Array.from(document.querySelectorAll('dialog'));
    const disposers = [], faces = [], corners = [], failed = new Set(), originalClasses = new Map();
    let observer, mutation, destroyed = false, suspended = false, awaitingEntry = false;
    let visible = false, externallyActive = true, cssReady = false, staticMode = null;
    let frame = 0, lastTime = null, elapsed = 0, staticGallery = null;
    const originalStage = {
      hidden: stage.hidden, inert: stage.inert, ariaHidden: stage.getAttribute('aria-hidden'),
      display: stage.style.getPropertyValue('display'), priority: stage.style.getPropertyPriority?.('display') || ''
    };
    const canAnimate = typeof root.requestAnimationFrame === 'function' && typeof root.cancelAnimationFrame === 'function';

    function node(tag, className) { const element = document.createElement(tag); element.className = className; return element; }
    function listen(target, type, callback, options) {
      if (!target?.addEventListener) return;
      target.addEventListener(type, callback, options);
      disposers.push(() => target.removeEventListener(type, callback, options));
    }
    function mark(name, value) {
      if (!originalClasses.has(name)) originalClasses.set(name, stage.classList.contains(name));
      stage.classList.toggle(name, value);
    }
    function isReduced() { return reduced === true || reduced.matches === true; }
    function exposed() {
      return !destroyed && !suspended && !awaitingEntry && externallyActive && !document.hidden &&
        (!gate || gate.hidden) && (!menu || menu.hidden) && !page.inert && !section.inert && !stage.inert &&
        !stage.closest('[hidden]') && !page.closest('[hidden]') &&
        !document.body.classList.contains('menu-open') && !document.body.classList.contains('dialog-open') &&
        !dialogs.some(dialog => dialog.open);
    }
    function running() { return !staticMode && visible && exposed(); }
    function stop() { if (frame) root.cancelAnimationFrame(frame); frame = 0; lastTime = null; mark('cube-running', false); }
    function assign(face, photoSequence, fallback = false) {
      face.sequence = photoSequence;
      const candidates = sources.filter(source => !failed.has(source.src));
      const healthy = fallback && candidates.find(source => source.original.complete && source.original.naturalWidth > 0);
      const source = healthy || candidates[photoSequence % candidates.length];
      face.source = source || null;
      face.photo.hidden = !source;
      if (!source) {
        face.photo.removeAttribute('data-ea-photo-position');
        face.caption.removeAttribute('data-ea-photo-position');
        face.photo.removeAttribute('src'); face.photo.alt = ''; face.caption.textContent = ''; return;
      }
      face.photo.setAttribute('data-ea-photo-position', source.position);
      face.caption.setAttribute('data-ea-photo-position', source.position);
      face.photo.alt = source.alt;
      face.caption.textContent = source.caption;
      if (face.photo.getAttribute('src') !== source.src) face.photo.src = source.src;
    }
    function photoFailure(face) {
      if (destroyed || !face.source) return;
      failed.add(face.source.src);
      faces.forEach(candidate => { if (candidate.source && failed.has(candidate.source.src)) assign(candidate, candidate.sequence, true); });
      render();
    }

    const cube = node('div', 'memory-cube');
    cube.style.setProperty('--carousel-angle', '0deg');
    // No focus, pointer, click, keyboard or drag handlers are installed on the cube.
    cube.style.setProperty('pointer-events', 'none');
    const ground = node('span', 'cube-ground');
    ground.setAttribute('aria-hidden', 'true'); ground.style.setProperty('pointer-events', 'none');
    const fixedCaption = node('span', 'memory-frame-caption'); fixedCaption.setAttribute('aria-live', 'off');
    for (let index = 0; index < 4; index++) {
      const element = node('div', 'memory-cube-face');
      element.style.setProperty('--face-angle', index * 90 + 'deg');
      element.style.setProperty('--door-angle', '0deg');
      element.setAttribute('aria-hidden', index ? 'true' : 'false');
      const photo = node('img', 'cube-photo'); photo.decoding = 'async'; photo.loading = 'eager'; photo.draggable = false;
      const aperture = node('div', 'cube-aperture'); aperture.setAttribute('aria-hidden', 'true');
      aperture.append(node('span', 'cube-door cube-door--left'), node('span', 'cube-door cube-door--right'), node('span', 'cube-light'));
      const caption = node('span', 'cube-caption'); caption.setAttribute('aria-hidden', 'true');
      const frameWrapper = node('span', 'cube-frame'), frameImage = node('img', '');
      frameWrapper.setAttribute('aria-hidden', 'true'); frameImage.alt = ''; frameImage.draggable = false; frameImage.decoding = 'async';
      listen(frameImage, 'error', () => { if (!destroyed) frameWrapper.hidden = true; });
      frameImage.src = assets + 'memory-screen-v51.webp';
      if (frameImage.complete && !frameImage.naturalWidth) frameWrapper.hidden = true;
      frameWrapper.append(frameImage);
      element.append(photo, aperture, frameWrapper, caption);
      for (const side of ['', ' cabinet-pendant--right']) {
        const pendant = node('span', 'cabinet-pendant' + side), leaf = node('img', '');
        pendant.setAttribute('aria-hidden', 'true'); leaf.alt = ''; leaf.draggable = false; leaf.decoding = 'async';
        listen(leaf, 'error', () => { if (!destroyed) pendant.hidden = true; });
        leaf.src = assets + 'conservatory-leaf-v46.webp';
        if (leaf.complete && !leaf.naturalWidth) pendant.hidden = true;
        pendant.append(leaf); element.append(pendant);
      }
      cube.append(element);
      const face = { element, photo, caption, source: null, sequence: index, nextRecycle: index * 90 + 180 }; faces.push(face);
      listen(photo, 'error', () => photoFailure(face));
      listen(photo, 'load', () => { if (!destroyed && !photo.naturalWidth) photoFailure(face); });
    }
    // Chord midpoints make each rounded strip meet its neighbors and the .93W flat faces exactly.
    const cornerRadius = .035, halfSegment = Math.PI / 32;
    const chordRadius = cornerRadius * Math.cos(halfSegment), chordWidth = 2 * cornerRadius * Math.sin(halfSegment);
    for (let quarter = 0; quarter < 4; quarter++) {
      const rotation = quarter * Math.PI / 2;
      for (let index = 0; index < 8; index++) {
        const alpha = (index + .5) * Math.PI / 16;
        const x = .465 + chordRadius * Math.sin(alpha), z = .465 + chordRadius * Math.cos(alpha);
        const angle = (index + .5) * 90 / 8 + quarter * 90;
        const element = node('span', 'cube-corner-slice');
        element.setAttribute('aria-hidden', 'true'); element.style.setProperty('pointer-events', 'none');
        element.style.setProperty('--corner-x', String(x * Math.cos(rotation) + z * Math.sin(rotation)));
        element.style.setProperty('--corner-z', String(-x * Math.sin(rotation) + z * Math.cos(rotation)));
        element.style.setProperty('--corner-angle', angle + 'deg');
        element.style.setProperty('--corner-width', String(chordWidth));
        cube.append(element); corners.push({ element, angle });
      }
    }
    stage.append(ground, cube, fixedCaption);
    faces.forEach((face, index) => assign(face, index));
    faces.forEach(face => { if (face.photo.complete && !face.photo.naturalWidth && face.source) photoFailure(face); });

    function render() {
      const travel = elapsed / REVOLUTION_MS * 360;
      const front = Math.floor((travel + 45) / 90) % faces.length;
      cube.style.setProperty('--carousel-angle', (staticMode ? 0 : -travel) + 'deg');
      ground.style.setProperty('--cube-shadow-scale', String(.88 + (staticMode ? 0 : .22 * Math.abs(Math.sin(travel * Math.PI / 90)))));
      corners.forEach(corner => {
        corner.element.hidden = !!staticMode;
        const alignment = Math.cos((corner.angle - travel + 30) * Math.PI / 180);
        corner.element.style.setProperty('--face-shade', String(.4 * (1 - clamp((alignment + 1) / 2))));
      });
      faces.forEach((face, index) => {
        const active = index === front;
        const angle = relativeAngle(index * 90 - travel);
        const opening = staticMode ? (active ? 1 : 0) : smooth((70 - Math.abs(angle)) / 45);
        // Fixed upper-left light: the surface facing -30 degrees is brightest.
        const lightAngle = ((staticMode ? 0 : angle) + 30) * Math.PI / 180;
        const lightAlignment = Math.cos(lightAngle);
        face.element.hidden = !!staticMode && !active;
        face.element.setAttribute('aria-hidden', active ? 'false' : 'true');
        face.element.style.setProperty('--face-shade', String(.4 * (1 - clamp((lightAlignment + 1) / 2))));
        face.element.style.setProperty('--glass-opacity', String(.04 + .09 * Math.pow(clamp(lightAlignment), 8)));
        face.element.style.setProperty('--glass-x', (50 + 42 * Math.sin(lightAngle)) + '%');
        face.element.style.setProperty('--door-angle', opening * 100 + 'deg');
        face.element.style.setProperty('--light-progress', !staticMode && angle > 0 ? String(opening) : '0');
        face.element.style.setProperty('--light-opacity', !staticMode && angle > 0 ? String(Math.sin(opening * Math.PI) * .22) : '0');
      });
      const frontPhoto = faces[front]?.source;
      if (fixedCaption.getAttribute('data-ea-photo-position') !== (frontPhoto?.position ?? null)) {
        if (frontPhoto) fixedCaption.setAttribute('data-ea-photo-position', frontPhoto.position);
        else fixedCaption.removeAttribute('data-ea-photo-position');
      }
      const caption = frontPhoto?.caption || '';
      if (fixedCaption.textContent !== caption) fixedCaption.textContent = caption;
    }
    function resetPose() {
      elapsed = 0; lastTime = null;
      faces.forEach((face, index) => { face.nextRecycle = index * 90 + 180; assign(face, index); }); render();
    }
    function tick(time) {
      frame = 0;
      if (!running()) { stop(); return; }
      if (lastTime !== null) elapsed += Math.max(0, Math.min(MAX_FRAME_MS, time - lastTime));
      lastTime = time;
      const travel = elapsed / REVOLUTION_MS * 360;
      // Each panel changes its source only at the back, after its first front pass.
      // The next four-photo cycle is ready before that panel turns toward the viewer.
      faces.forEach(face => {
        if (travel >= face.nextRecycle) {
          assign(face, face.sequence + faces.length);
          face.nextRecycle += 360;
        }
      });
      render(); frame = root.requestAnimationFrame(tick);
    }
    function restoreStage() {
      stage.hidden = originalStage.hidden; stage.inert = originalStage.inert;
      stage.style.setProperty('display', originalStage.display, originalStage.priority);
      if (originalStage.ariaHidden === null) stage.removeAttribute('aria-hidden');
      else stage.setAttribute('aria-hidden', originalStage.ariaHidden);
    }
    function staticPhotos(show) {
      if (show && !staticGallery) {
        staticGallery = node('div', 'memory-static-gallery');
        staticGallery.setAttribute('role', 'group'); staticGallery.setAttribute('aria-label', 'Wedding photographs');
        staticGallery.style.cssText = 'width:100%;max-width:' + (sources.length === 1 ? '420px' : '1000px') + ';margin:32px auto;gap:24px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));align-items:start';
        sources.forEach(source => {
          const figure = node('figure', 'memory-static-photo'), image = node('img', ''), caption = node('figcaption', '');
          image.setAttribute('data-ea-photo-position', source.position);
          caption.setAttribute('data-ea-photo-position', source.position);
          figure.style.cssText = 'margin:0;padding:12px;min-width:0;box-sizing:border-box;background:#fff8ec;border:1px solid #b8a77f;border-radius:4px';
          image.src = source.src; image.alt = source.alt; image.loading = 'lazy'; image.decoding = 'async';
          image.style.cssText = 'display:block;width:100%;height:auto;aspect-ratio:4/5;object-fit:contain';
          caption.textContent = source.caption;
          caption.style.cssText = 'padding:12px 2px 2px;color:#594728;font:inherit;line-height:1.6;overflow-wrap:anywhere';
          if (!source.caption) caption.hidden = true;
          listen(image, 'error', () => { figure.hidden = true; figure.style.setProperty('display', 'none'); });
          figure.append(image, caption); staticGallery.append(figure);
        });
        section.append(staticGallery);
      }
      if (staticGallery) {
        staticGallery.hidden = !show; staticGallery.inert = !show;
        staticGallery.setAttribute('aria-hidden', show ? 'false' : 'true');
        staticGallery.style.setProperty('display', show ? 'grid' : 'none');
      }
      if (show) {
        stage.hidden = true; stage.inert = true; stage.setAttribute('aria-hidden', 'true');
        stage.style.setProperty('display', 'none', 'important');
      } else restoreStage();
    }
    function sync(active) {
      if (destroyed) return;
      if (typeof active === 'boolean') externallyActive = active;
      try { cssReady = root.getComputedStyle(stage).getPropertyValue('--gallery-cube-ready').trim() === '1'; } catch (_) { cssReady = false; }
      const nextStatic = !observer || !canAnimate || !cssReady || !!context.cardPreview || isReduced();
      if (nextStatic !== staticMode) {
        stop();
        staticMode = nextStatic;
        staticPhotos(staticMode && !context.cardPreview);
        render();
      }
      mark('cube-static', staticMode);
      if (!running()) { stop(); return; }
      mark('cube-running', true);
      if (!frame) { lastTime = null; frame = root.requestAnimationFrame(tick); }
    }
    function reset() { if (destroyed) return; awaitingEntry = true; stop(); resetPose(); }
    function destroy() {
      if (destroyed) return;
      stop(); destroyed = true; observer?.disconnect(); mutation?.disconnect();
      disposers.splice(0).forEach(dispose => dispose()); ground.remove(); cube.remove(); fixedCaption.remove();
      staticGallery?.remove(); restoreStage();
      originalClasses.forEach((value, name) => stage.classList.toggle(name, value));
    }
    if (typeof root.IntersectionObserver === 'function') {
      try {
        observer = new root.IntersectionObserver(entries => {
          if (destroyed) return;
          entries.forEach(entry => { if (entry.target === stage) visible = entry.isIntersecting && entry.intersectionRatio > 0; }); sync();
        }, { threshold: [0, .01] });
        observer.observe(stage);
      } catch (_) { observer?.disconnect(); observer = null; }
    }
    if (typeof root.MutationObserver === 'function') {
      mutation = new root.MutationObserver(() => sync());
      [page, section, stage].forEach(element => mutation.observe(element, { attributes: true, attributeFilter: ['hidden', 'inert'] }));
      mutation.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      [gate, menu].filter(Boolean).forEach(element => mutation.observe(element, { attributes: true, attributeFilter: ['hidden'] }));
      dialogs.forEach(element => mutation.observe(element, { attributes: true, attributeFilter: ['open'] }));
    }
    listen(document, 'visibilitychange', () => sync()); listen(reduced, 'change', () => sync());
    listen(root, 'pagehide', () => { suspended = true; sync(); });
    listen(root, 'pageshow', () => { suspended = false; sync(); });
    listen(root, 'invitation:replay', reset);
    listen(root, 'invitation:entered', () => { awaitingEntry = false; sync(); });
    listen(root, 'load', () => sync());
    dialogs.forEach(dialog => { listen(dialog, 'close', () => sync()); listen(dialog, 'cancel', () => sync()); });
    sync(); current = { sync, reset, destroy }; return current;
  }
  root.PatjhadGalleryCube = { init };
})(typeof window !== 'undefined' ? window : globalThis);
