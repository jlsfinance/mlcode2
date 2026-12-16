/* Woven's lower chapters: artwork arrives once, then breathes at its own pace.
   Scroll chooses when a scene is ready to watch; it never scrubs its animation.
   The approved book opening and all live reading/form content remain separate. */
(() => {
  'use strict';
  window.WovenScenes?.destroy?.();
  const opening = document.getElementById('opening');
  const preference = window.EverafterKeepsake.motionPreference();
  const viewport = window.visualViewport;
  const disposers = [], timers = new Set();
  let destroyed = false, scheduled = 0, opened = false;
  const owns = (scene, node) => node.closest('[data-living-scene]') === scene;
  const records = [...document.querySelectorAll('[data-living-scene]')].map((scene, index) => ({
    scene, index, ready: false, loading: false, entered: false, running: false,
    ratio: 0, height: 0, imageFailures: 0, petals: null, petalsFinished: false,
    art: [...scene.querySelectorAll('[data-scene-arrive]')].filter(node => owns(scene, node)),
    layers: [...scene.querySelectorAll('.scene-camera, .scene-near, .scene-light')].filter(node => owns(scene, node))
  }));
  const listen = (target, type, handler, options) => {
    target?.addEventListener(type, handler, options);
    disposers.push(() => target?.removeEventListener(type, handler, options));
  };
  function openingFinished() {
    return !opening || opening.classList.contains('opening-finished') ||
      opening.dataset.openingState === 'finished' || window.WovenOpening?.getSnapshot?.().phase === 'finished';
  }
  function dialogOpen() { return Boolean(document.querySelector('dialog[open]')); }
  function available() { return opened && !document.hidden && !dialogOpen(); }
  function geometry(record) {
    const box = record.scene.getBoundingClientRect();
    const top = viewport?.offsetTop || 0;
    const height = viewport?.height || innerHeight;
    // Reserve a little breathing room for browser chrome and fixed controls.
    const readingTop = top + 16, readingBottom = top + height - 40;
    const shown = Math.max(0, Math.min(box.bottom, readingBottom) - Math.max(box.top, readingTop));
    const capacity = Math.min(box.height, Math.max(1, readingBottom - readingTop));
    record.ratio = capacity > 0 ? shown / capacity : 0;
    const hidden = record.scene.closest('[hidden], [inert]') || getComputedStyle(record.scene).visibility === 'hidden';
    const onScreen = !hidden && box.width > 0 && box.height > 0 && box.bottom > top && box.top < top + height;
    if (Math.abs(record.height - box.height) > 1) {
      record.height = box.height;
      record.scene.style.setProperty('--scene-petal-fall', `${Math.round(Math.min(box.height * .86, 900))}px`);
    }
    return onScreen;
  }
  function settle(record) {
    record.scene.classList.add('scene-settled');
    record.layers.forEach(node => node.classList.add('woven-layer-settled'));
    record.art.forEach(node => node.classList.add('scene-art-settled'));
  }
  function makePetals(record) {
    if (preference.matches || !record.scene.hasAttribute('data-scene-petals') || record.petals || record.petalsFinished) return;
    const requested = Number(record.scene.dataset.scenePetals) || 5;
    const count = Math.min(8, Math.max(3, Math.round(requested)));
    const layer = document.createElement('div');
    layer.className = 'scene-petal-field';
    layer.setAttribute('aria-hidden', 'true');
    let finished = 0;
    for (let index = 0; index < count; index++) {
      const petal = document.createElement('i');
      petal.className = 'scene-petal';
      // Fixed, asymmetrical paths: a small passing handful, never snowfall.
      petal.style.setProperty('--petal-left', `${9 + (index * 31 + record.index * 13) % 82}%`);
      petal.style.setProperty('--petal-drift', `${(index % 2 ? -1 : 1) * (18 + index * 7)}px`);
      petal.style.setProperty('--petal-duration', `${6.4 + index % 3 * .7}s`);
      petal.style.setProperty('--petal-delay', `${.6 + index * .43}s`);
      petal.style.setProperty('--petal-turn', `${index % 2 ? -145 : 165}deg`);
      petal.style.setProperty('--petal-size', `${5 + index % 3}px`);
      petal.addEventListener('animationend', event => {
        if (event.animationName !== 'woven-petal-fall') return;
        finished++;
        if (finished === count) { layer.remove(); record.petals = null; record.petalsFinished = true; }
      }, { once: true });
      layer.append(petal);
    }
    record.petals = layer;
    record.scene.append(layer);
  }
  function enter(record) {
    if (record.entered) return;
    record.entered = true;
    record.scene.classList.add('scene-entered');
    record.layers.forEach(node => node.classList.add('woven-layer-entered'));
    record.art.forEach(node => node.classList.add('scene-art-entered'));
    if (preference.matches) settle(record);
    else makePetals(record);
  }
  function sync() {
    scheduled = 0;
    if (destroyed) return;
    opened ||= openingFinished();
    const exposed = available();
    records.forEach(record => {
      const visible = geometry(record);
      // An unusually tall chapter is measured against useful viewport height,
      // not its entire document height. Nested event scenes own their own art.
      if (exposed && visible && record.ready && record.ratio >= .45) enter(record);
      if (preference.matches && record.entered) settle(record);
      record.running = Boolean(exposed && visible && record.ready && record.entered && !preference.matches);
      record.scene.classList.toggle('scene-running', record.running);
      record.layers.forEach(node => node.classList.toggle('woven-layer-running', record.running));
      record.art.forEach(node => node.classList.toggle('scene-art-running', record.running));
    });
  }
  function schedule() {
    if (!destroyed && !scheduled) scheduled = requestAnimationFrame(sync);
  }
  function decoded(image) {
    return new Promise(resolve => {
      let complete = false;
      const done = okay => {
        if (complete) return;
        complete = true;
        clearTimeout(timer); timers.delete(timer);
        image.removeEventListener('load', loaded);
        image.removeEventListener('error', failed);
        resolve(okay);
      };
      const loaded = () => done(image.naturalWidth > 0), failed = () => done(false);
      const timer = setTimeout(() => done(false), 8000); timers.add(timer);
      if (typeof image.decode === 'function') {
        try { image.decode().then(() => done(image.naturalWidth > 0), failed); }
        catch { failed(); }
      } else if (image.complete) loaded();
      else { image.addEventListener('load', loaded, { once: true }); image.addEventListener('error', failed, { once: true }); }
    });
  }
  async function prepare(record) {
    if (destroyed || record.ready || record.loading) return;
    record.loading = true;
    const images = [...record.scene.querySelectorAll('.scene-camera > img, .scene-near > img, img[data-scene-arrive]')]
      .filter(image => owns(record.scene, image));
    const results = await Promise.all(images.map(decoded));
    if (destroyed) return;
    record.imageFailures = results.filter(result => !result).length;
    record.loading = false; record.ready = true;
    record.scene.classList.add('scene-ready');
    record.layers.forEach(node => node.classList.add('woven-layer-ready'));
    record.art.forEach(node => node.classList.add('scene-art-ready'));
    schedule();
  }
  const thresholds = [0, .01, ...Array.from({ length: 20 }, (_, index) => (index + 1) / 20)];
  const sight = 'IntersectionObserver' in window ? new IntersectionObserver(schedule, { threshold: thresholds }) : null;
  const preload = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const record = records.find(item => item.scene === entry.target);
      if (record) prepare(record);
      preload.unobserve(entry.target);
    });
  }, { rootMargin: '100% 0px', threshold: 0 }) : null;
  records.forEach(record => {
    record.scene.classList.add('scene-managed');
    record.scene.style.setProperty('--scene-breeze-duration', `${8.4 + record.index % 4 * .7}s`);
    listen(record.scene, 'animationend', event => {
      if (event.animationName === 'woven-scene-arrival' && owns(record.scene, event.target)) settle(record);
    });
    sight?.observe(record.scene);
    if (preload) preload.observe(record.scene); else prepare(record);
  });
  // IO owns normal visibility work. Old browsers use only a single scheduled
  // update per scroll event; no rendering loop runs while a guest is reading.
  if (!sight) listen(window, 'scroll', schedule, { passive: true });
  const resize = 'ResizeObserver' in window ? new ResizeObserver(schedule) : null;
  records.forEach(record => resize?.observe(record.scene));
  const overlays = new MutationObserver(schedule);
  overlays.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open', 'hidden', 'inert'] });
  const openingState = new MutationObserver(schedule);
  if (opening) openingState.observe(opening, { attributes: true, attributeFilter: ['class', 'data-opening-state'] });
  listen(opening, 'woven:opened', () => { opened = true; schedule(); });
  window.WovenOpening?.finished?.then(() => { opened = true; schedule(); });
  listen(document, 'visibilitychange', schedule);
  listen(window, 'pageshow', schedule);
  listen(window, 'resize', schedule, { passive: true });
  listen(viewport, 'resize', schedule, { passive: true });
  listen(viewport, 'scroll', schedule, { passive: true });
  listen(preference, 'change', schedule);

  // The RSVP remains the existing live form. This controller only presents its
  // dialog, with native focus handling and an accessible older-browser fallback.
  const reply = document.getElementById('reply-dialog');
  const replyTriggers = [...document.querySelectorAll('[data-open-reply]')];
  let returnFocus = null, fallbackDialog = false, inertSiblings = [];
  const focusable = () => reply ? [...reply.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter(node => !node.disabled && !node.closest('[hidden], [inert]') && node.getClientRects().length) : [];
  function restoreReply() {
    replyTriggers.forEach(trigger => trigger.setAttribute('aria-expanded', 'false'));
    inertSiblings.forEach(([node, previous]) => { node.inert = previous; }); inertSiblings = [];
    reply?.classList.remove('scene-dialog-fallback');
    if (fallbackDialog) { reply?.removeAttribute('aria-modal'); fallbackDialog = false; }
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
    schedule();
  }
  function closeReply() {
    if (!reply?.hasAttribute('open')) return;
    if (typeof reply.close === 'function' && !fallbackDialog) reply.close();
    else { reply.removeAttribute('open'); restoreReply(); }
    schedule();
  }
  function openReply(event) {
    if (!reply || !openingFinished() || window.__WEDDING_CONFIG__?.rsvp?.show === false || reply.hasAttribute('open')) return;
    event?.preventDefault();
    returnFocus = event?.currentTarget || document.activeElement;
    reply.hidden = false;
    if (typeof reply.showModal === 'function') {
      try { reply.showModal(); }
      catch { returnFocus = null; return; }
    } else {
      fallbackDialog = true;
      reply.setAttribute('open', ''); reply.setAttribute('role', 'dialog'); reply.setAttribute('aria-modal', 'true');
      reply.classList.add('scene-dialog-fallback');
      let branch = reply;
      while (branch.parentElement) {
        [...branch.parentElement.children].filter(node => node !== branch && !['SCRIPT', 'STYLE', 'LINK'].includes(node.tagName))
          .forEach(node => { inertSiblings.push([node, node.inert]); node.inert = true; });
        branch = branch.parentElement;
        if (branch === document.body) break;
      }
      (reply.querySelector('[autofocus]') || focusable()[0] || reply).focus({ preventScroll: true });
    }
    replyTriggers.forEach(trigger => trigger.setAttribute('aria-expanded', 'true'));
    schedule();
  }
  if (reply) {
    replyTriggers.forEach(trigger => {
      trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-controls', reply.id);
      trigger.setAttribute('aria-expanded', 'false'); listen(trigger, 'click', openReply);
    });
    reply.querySelectorAll('[data-close-reply]').forEach(button => listen(button, 'click', closeReply));
    listen(reply, 'close', restoreReply);
    listen(reply, 'click', event => {
      if (event.target !== reply) return;
      const box = reply.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeReply();
    });
    listen(reply, 'keydown', event => {
      if (!fallbackDialog) return;
      if (event.key === 'Escape') { event.preventDefault(); closeReply(); return; }
      if (event.key !== 'Tab') return;
      const nodes = focusable(), first = nodes[0], last = nodes[nodes.length - 1];
      if (!nodes.length) { event.preventDefault(); reply.focus(); }
      else if (event.shiftKey && (document.activeElement === first || !reply.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !reply.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    });
  }
  function getSnapshot() {
    return { destroyed, opened, hidden: document.hidden, reducedMotion: preference.matches, dialogOpen: dialogOpen(), framePending: Boolean(scheduled),
      scenes: records.map(record => ({ id: record.scene.id || `scene-${record.index}`, ready: record.ready,
        entered: record.entered, running: record.running, visibleRatio: +record.ratio.toFixed(3),
        imageFailures: record.imageFailures, petalsFinished: record.petalsFinished })) };
  }
  function destroy() {
    if (destroyed) return;
    closeReply(); restoreReply(); destroyed = true;
    cancelAnimationFrame(scheduled); scheduled = 0;
    sight?.disconnect(); preload?.disconnect(); resize?.disconnect(); overlays.disconnect(); openingState.disconnect();
    disposers.forEach(dispose => dispose()); timers.forEach(clearTimeout); timers.clear();
    records.forEach(record => {
      record.scene.classList.remove('scene-managed', 'scene-ready', 'scene-entered', 'scene-running', 'scene-settled');
      record.scene.style.removeProperty('--scene-breeze-duration'); record.scene.style.removeProperty('--scene-petal-fall');
      record.layers.forEach(node => node.classList.remove('woven-layer-ready', 'woven-layer-entered', 'woven-layer-running', 'woven-layer-settled'));
      record.art.forEach(node => node.classList.remove('scene-art-ready', 'scene-art-entered', 'scene-art-running', 'scene-art-settled'));
      record.petals?.remove(); record.running = false;
    });
  }
  window.WovenScenes = Object.freeze({ getSnapshot, snapshot: getSnapshot, sync: schedule, destroy });
  schedule();
})();
