/* Quiet Indian wedding stationery, choreographed with GSAP + ScrollTrigger.
   Only physical artwork moves; reading copy keeps its natural position. */
(() => {
  'use strict';
  window.WovenScenes?.destroy?.();
  const opening = document.getElementById('opening');
  const preference = window.EverafterKeepsake.motionPreference();
  const viewport = window.visualViewport;
  const engine = window.gsap;
  const Scroll = window.ScrollTrigger;
  let enhanced = Boolean(engine?.timeline && Scroll?.create);
  try { if (enhanced) engine.registerPlugin(Scroll); } catch { enhanced = false; }
  const disposers = [], timers = new Set(), originalStyles = new Map();
  let destroyed = false, scheduled = 0, opened = false, suspended = false;
  const owns = (scene, node) => node.closest('[data-garden-scene]') === scene;
  const records = [...document.querySelectorAll('[data-garden-scene]')].map((scene, index) => ({
    scene, index, ready: false, loading: false, entered: false, settled: false, running: false,
    ratio: 0, visible: false, staged: false, imageFailures: 0, entrance: null, loops: [],
    petals: null, trigger: null,
    art: [...scene.querySelectorAll('[data-art-enter]')].filter(node => owns(scene, node)),
    ambient: [...scene.querySelectorAll('[data-ambient]')].filter(node => owns(scene, node) && !node.hasAttribute('data-art-enter')),
    threads: [...scene.querySelectorAll('[data-thread-draw]')].filter(node => owns(scene, node))
  }));
  if (!enhanced) document.documentElement.classList.add('garden-motion-fallback');
  const listen = (target, type, handler, options) => {
    target?.addEventListener(type, handler, options);
    disposers.push(() => target?.removeEventListener(type, handler, options));
  };
  function preserve(node) { if (!originalStyles.has(node)) originalStyles.set(node, node.getAttribute('style')); }
  function restore(node) {
    if (!originalStyles.has(node)) return;
    const value = originalStyles.get(node);
    if (value === null) node.removeAttribute('style'); else node.setAttribute('style', value);
  }
  function openingFinished() {
    return !opening || opening.classList.contains('opening-finished') ||
      opening.dataset.openingState === 'finished' || window.WovenOpening?.getSnapshot?.().phase === 'finished';
  }
  function dialogOpen() { return Boolean(document.querySelector('dialog[open]')); }
  function available() { return opened && !document.hidden && !suspended && !dialogOpen(); }
  function geometry(record) {
    const box = record.scene.getBoundingClientRect();
    const top = viewport?.offsetTop || 0, height = viewport?.height || innerHeight;
    const readingTop = top + 12, readingBottom = top + height - 28;
    const shown = Math.max(0, Math.min(box.bottom, readingBottom) - Math.max(box.top, readingTop));
    const capacity = Math.min(box.height, Math.max(1, readingBottom - readingTop));
    record.ratio = capacity > 0 ? shown / capacity : 0;
    record.visible = !record.scene.closest('[hidden], [inert]') && getComputedStyle(record.scene).visibility !== 'hidden' &&
      box.width > 0 && box.height > 0 && box.bottom > top && box.top < top + height;
    return record.visible;
  }
  const arrival = node => {
    const direction = node.dataset.artEnter;
    return { x: direction === 'left' ? -26 : direction === 'right' ? 26 : 0,
      y: direction === 'rise' ? 18 : 0, scale: direction === 'scale' ? .94 : .985 };
  };
  function createAmbient(record) {
    if (!enhanced || record.loops.length) return;
    record.ambient.forEach((node, index) => {
      preserve(node);
      const type = node.dataset.ambient;
      const vars = { paused: true, repeat: -1, yoyo: true, ease: 'sine.inOut', overwrite: false };
      if (type === 'bough') Object.assign(vars, { rotation: index % 2 ? -.8 : .8, x: index % 2 ? -2 : 2, duration: 6.6 + index % 3 * .8 });
      else if (type === 'diya') Object.assign(vars, { opacity: .78, scaleY: .95, duration: 1.7 + index % 3 * .31 });
      else if (type === 'steam') Object.assign(vars, { y: -25, x: index % 2 ? 4 : -4, scale: 1.12, opacity: 0, duration: 3.6 + index % 2 * .6, repeatDelay: .65, yoyo: false, ease: 'sine.out' });
      else if (type === 'petal') Object.assign(vars, { x: index % 2 ? -7 : 7, y: 8, rotation: index % 2 ? -9 : 9, duration: 8.2 + index % 3 });
      else if (type === 'glow') Object.assign(vars, { opacity: .42, scale: 1.04, duration: 8.5 + index % 3 });
      else return;
      record.loops.push(engine.to(node, vars));
    });
  }
  function createPetals(record) {
    if (!record.scene.hasAttribute('data-garden-petals') || record.petals) return;
    const field = document.createElement('div');
    field.className = 'garden-petal-field'; field.setAttribute('aria-hidden', 'true');
    record.scene.append(field); record.petals = field;
    const requested = Number(record.scene.dataset.gardenPetals) || 4;
    const count = Math.min(4, Math.max(1, Math.round(requested)));
    for (let index = 0; index < count; index++) {
      const petal = document.createElement('i'); petal.className = 'garden-petal';
      // Keep movement in the outer margins so it does not cross invitation copy.
      petal.style.left = index % 2 ? `${91 + index % 3}%` : `${3 + index % 3}%`;
      petal.style.setProperty('--petal-delay', `${-index * 4.1}s`);
      petal.style.setProperty('--petal-duration', `${13 + index * 1.4}s`);
      petal.style.setProperty('--petal-fall', `${Math.round(Math.min(record.scene.clientHeight * .8, 800))}px`);
      petal.style.setProperty('--petal-drift', `${index % 2 ? -10 : 10}px`);
      field.append(petal);
      if (enhanced) {
        const motion = engine.timeline({ paused: true, repeat: -1, repeatDelay: 2.2 + index * .7 });
        motion.fromTo(petal, { x: 0, y: -10, rotation: index * 25, opacity: 0, scaleX: 1 },
          { x: index % 2 ? -10 : 10, y: Math.min(record.scene.clientHeight * .8, 800), rotation: index % 2 ? -150 : 170,
            scaleX: .65, duration: 13 + index * 1.4, ease: 'none' }, 0)
          .to(petal, { opacity: .4, duration: 1.7 }, .2)
          .to(petal, { opacity: 0, duration: 2 }, 10.7 + index * 1.4);
        motion.seek(index * 3.7); record.loops.push(motion);
      }
    }
  }
  function stage(record) {
    if (!enhanced || preference.matches) return;
    geometry(record);
    // Stage while the chapter is outside the reading area. A restored deep link
    // remains visible instead of flashing back to a hidden pose after loading.
    record.staged = !opened || record.ratio < .15;
    if (!record.staged) return;
    record.art.forEach(node => { preserve(node); engine.set(node, { ...arrival(node), opacity: 0 }); });
    record.threads.forEach(node => {
      if (typeof node.getTotalLength !== 'function') return;
      preserve(node);
      // A normalised SVG pathLength changes the unit system used by dashes.
      const length = Number(node.getAttribute('pathLength')) || node.getTotalLength();
      if (Number.isFinite(length) && length > 0) engine.set(node, { strokeDasharray: length, strokeDashoffset: length });
    });
  }
  function enter(record) {
    if (record.entered) return;
    record.entered = true; record.scene.classList.add('garden-entered');
    if (!enhanced || preference.matches) {
      if (!enhanced && !preference.matches) createPetals(record);
      settle(record); return;
    }
    createAmbient(record); createPetals(record);
    const intro = record.scene.hasAttribute('data-intro-scene');
    record.entrance = engine.timeline({ paused: true, onComplete: () => {
      record.settled = true; record.scene.classList.add('garden-settled');
      record.art.forEach(node => engine.set(node, { clearProps: 'willChange' }));
    } });
    const timeline = record.entrance;
    record.threads.forEach((node, index) => {
      if (typeof node.getTotalLength !== 'function') return;
      if (!record.staged) return;
      timeline.to(node, { strokeDashoffset: 0, autoRound: false, duration: intro ? 3.2 : 2.8,
        ease: 'power1.inOut' }, .05 + index * .08);
    });
    record.art.forEach((node, index) => {
      preserve(node);
      if (!record.staged) engine.set(node, { ...arrival(node), x: arrival(node).x * .28, y: arrival(node).y * .28, scale: .995, opacity: 1 });
      timeline.to(node, { x: 0, y: 0, scale: 1, opacity: 1, duration: intro ? 2.6 : 1.9,
        ease: 'power2.out', overwrite: false }, (intro ? .4 : 0) + Math.min(index, 5) * .13);
    });
    if (!timeline.duration()) { record.settled = true; record.scene.classList.add('garden-settled'); }
  }
  function settle(record) {
    record.entrance?.progress(1).pause();
    record.art.forEach(restore); record.threads.forEach(restore);
    record.loops.forEach(loop => loop.pause(0)); record.ambient.forEach(restore);
    record.staged = false;
    record.settled = record.entered;
    record.scene.classList.toggle('garden-settled', record.settled);
  }
  function artworkVisible(record) {
    const artwork = record.art.length ? record.art : record.threads;
    if (!artwork.length) return true;
    const top = (viewport?.offsetTop || 0) + 12;
    const bottom = (viewport?.offsetTop || 0) + (viewport?.height || innerHeight) - 24;
    return artwork.some(node => {
      const box = node.getBoundingClientRect();
      return box.height > 0 && Math.min(box.bottom, bottom) - Math.max(box.top, top) >= Math.min(box.height, bottom - top) * .15;
    });
  }
  function sync() {
    scheduled = 0;
    if (destroyed) return;
    opened ||= openingFinished();
    const exposed = available();
    records.forEach(record => {
      geometry(record);
      if (exposed && record.visible && record.ready && record.ratio >= .45 && artworkVisible(record)) enter(record);
      if (preference.matches && record.entered && !record.settled) settle(record);
      // Background ambience stays alive while a guest reads. The physical
      // entrance waits for its own artwork, even in unusually long chapters.
      record.running = Boolean(exposed && record.visible && record.ready && !preference.matches);
      record.scene.classList.toggle('garden-running', record.running);
      if (record.running) {
        if (enhanced && !record.loops.length) { createAmbient(record); createPetals(record); }
        if (record.entrance && !record.settled) record.entrance.play();
        record.loops.forEach(loop => loop.play());
      } else {
        record.entrance?.pause(); record.loops.forEach(loop => loop.pause());
      }
    });
  }
  function schedule() { if (!destroyed && !scheduled) scheduled = requestAnimationFrame(sync); }
  function decoded(image) {
    return new Promise(resolve => {
      let complete = false;
      const done = okay => {
        if (complete) return; complete = true;
        clearTimeout(timer); timers.delete(timer);
        image.removeEventListener('load', loaded); image.removeEventListener('error', failed);
        resolve(okay);
      };
      const loaded = () => done(image.naturalWidth > 0), failed = () => done(false);
      const timer = setTimeout(() => done(false), 7000); timers.add(timer);
      if (image.loading === 'lazy') image.loading = 'eager';
      if (image.complete && image.naturalWidth) { loaded(); return; }
      image.addEventListener('load', loaded, { once: true }); image.addEventListener('error', failed, { once: true });
      if (typeof image.decode === 'function') image.decode().then(loaded, () => { if (image.complete) failed(); });
    });
  }
  async function prepare(record) {
    if (destroyed || record.ready || record.loading) return;
    record.loading = true;
    const images = [...record.scene.querySelectorAll('.garden-art img, img[data-art-enter], [data-art-enter] img, img[data-ambient]')]
      .filter(image => owns(record.scene, image));
    const results = await Promise.all([...new Set(images)].map(decoded));
    if (destroyed) return;
    record.imageFailures = results.filter(result => !result).length;
    record.loading = false; record.ready = true; record.scene.classList.add('garden-ready');
    try { stage(record); } catch { record.art.forEach(restore); record.threads.forEach(restore); record.staged = false; }
    schedule();
  }
  const preload = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const record = records.find(item => item.scene === entry.target);
      if (record) prepare(record); preload.unobserve(entry.target);
    });
  }, { rootMargin: '100% 0px', threshold: 0 }) : null;
  const sight = !enhanced && 'IntersectionObserver' in window ? new IntersectionObserver(schedule,
    { threshold: [0, .01, .15, .3, .45, .6, .8, 1] }) : null;
  records.forEach(record => {
    record.scene.classList.add('garden-managed');
    if (enhanced) record.trigger = Scroll.create({ trigger: record.scene, start: 'top bottom', end: 'bottom top',
      onToggle: schedule, onUpdate: schedule, onRefresh: schedule });
    else sight?.observe(record.scene);
    if (preload) preload.observe(record.scene); else prepare(record);
  });
  if (!enhanced && !sight) listen(window, 'scroll', schedule, { passive: true });
  const resize = 'ResizeObserver' in window ? new ResizeObserver(() => { schedule(); }) : null;
  records.forEach(record => resize?.observe(record.scene));
  const overlays = new MutationObserver(schedule);
  overlays.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open', 'hidden', 'inert'] });
  const openingState = new MutationObserver(schedule);
  if (opening) openingState.observe(opening, { attributes: true, attributeFilter: ['class', 'data-opening-state'] });
  function refresh() { if (destroyed) return; if (enhanced) Scroll.refresh(); schedule(); }
  listen(opening, 'woven:opened', () => { opened = true; refresh(); });
  window.WovenOpening?.finished?.then(() => { opened = true; refresh(); });
  document.fonts?.ready.then(refresh);
  listen(document, 'visibilitychange', schedule);
  listen(window, 'pagehide', () => { suspended = true; schedule(); });
  listen(window, 'pageshow', () => { suspended = false; refresh(); });
  listen(window, 'resize', refresh, { passive: true });
  listen(viewport, 'resize', schedule, { passive: true });
  listen(viewport, 'scroll', schedule, { passive: true });
  listen(preference, 'change', () => {
    if (preference.matches) records.forEach(settle);
    schedule();
  });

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
    return { engine: enhanced ? `gsap-${engine.version}` : 'static-fallback', destroyed, opened,
      hidden: document.hidden, reducedMotion: preference.matches, dialogOpen: dialogOpen(), framePending: Boolean(scheduled),
      scenes: records.map(record => ({ id: record.scene.id || `garden-${record.index}`, ready: record.ready,
        entered: record.entered, settled: record.settled, running: record.running, visibleRatio: +record.ratio.toFixed(3),
        imageFailures: record.imageFailures, progress: +(record.entrance?.progress() || 0).toFixed(3),
        ambientCount: record.loops.length, petalCount: record.petals?.children.length || 0 })) };
  }
  function destroy() {
    if (destroyed) return;
    closeReply(); restoreReply(); destroyed = true;
    cancelAnimationFrame(scheduled); scheduled = 0;
    preload?.disconnect(); sight?.disconnect(); resize?.disconnect(); overlays.disconnect(); openingState.disconnect();
    disposers.forEach(dispose => dispose()); timers.forEach(clearTimeout); timers.clear();
    records.forEach(record => {
      record.entrance?.kill(); record.loops.forEach(loop => loop.kill()); record.trigger?.kill();
      record.scene.classList.remove('garden-managed', 'garden-ready', 'garden-entered', 'garden-running', 'garden-settled');
      record.petals?.remove(); record.running = false;
    });
    originalStyles.forEach((_, node) => restore(node)); originalStyles.clear();
    document.documentElement.classList.remove('garden-motion-fallback');
  }
  window.WovenScenes = Object.freeze({ getSnapshot, snapshot: getSnapshot, sync: schedule, destroy });
  schedule();
})();
