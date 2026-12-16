/* A quiet automatic turn of the existing, swipeable photograph album. */
(function (root) {
  'use strict';
  let current;

  function init(ctx, options = {}) {
    current?.destroy();
    const $ = id => document.getElementById(id);
    const gallery = $('gallery'), list = $('gallery-list'), toggle = $('gallery-autoplay');
    if (!gallery || !list) return { sync() {}, destroy() {} };
    const gate = $('gate'), menu = $('nav-menu'), page = $('invitation-page');
    const reduced = ctx.reduced || root.matchMedia('(prefers-reduced-motion: reduce)');
    const requestedInterval = Number(options.interval);
    const interval = Number.isFinite(requestedInterval) && requestedInterval >= 3000 ? requestedInterval : 5000;
    const disposers = [];
    let destroyed = false, suspended = false, replaying = false, paused = false;
    let touching = false, hovering = false, timer = 0, frame = 0, epoch = 0;
    let drag = null, dragged = false;
    const observed = typeof root.IntersectionObserver === 'function';
    function on(target, type, callback, options) {
      target?.addEventListener(type, callback, options);
      disposers.push(() => target?.removeEventListener(type, callback, options));
    }
    function stop() { ++epoch; if (timer) root.clearTimeout(timer); timer = 0; }
    function available() {
      return observed && !ctx.cardPreview && !reduced.matches && !gallery.closest('[hidden]') &&
        list.children.length > 1 && list.scrollWidth > list.clientWidth + 2;
    }
    function exposed() {
      return !destroyed && !suspended && !replaying && !document.hidden &&
        (!gate || gate.hidden) && (!menu || menu.hidden) && !page?.inert &&
        !document.body?.classList.contains('dialog-open') && !document.querySelector('dialog[open]');
    }
    function visible() {
      const rect = list.getBoundingClientRect(), viewport = root.visualViewport;
      const top = viewport?.offsetTop || 0, left = viewport?.offsetLeft || 0;
      const height = viewport?.height || root.innerHeight, width = viewport?.width || root.innerWidth;
      const shown = Math.max(0, Math.min(rect.bottom, top + height) - Math.max(rect.top, top));
      return rect.height > 0 && shown >= Math.min(rect.height, height) * .6 && rect.right > left && rect.left < left + width;
    }
    function canTurn() {
      const active = document.activeElement;
      const readingWithKeyboard = active !== toggle && gallery.contains(active) && (!active?.matches || active.matches(':focus-visible'));
      return available() && exposed() && visible() && !paused && !touching && !hovering && !readingWithKeyboard;
    }
    function buttonState() {
      if (!toggle) return;
      toggle.hidden = !available();
      toggle.textContent = paused ? 'Play album' : 'Pause album';
      toggle.setAttribute('aria-label', paused ? 'Resume automatic album' : 'Pause automatic album');
      toggle.setAttribute('aria-pressed', String(paused));
    }
    function turn() {
      const bounds = list.getBoundingClientRect(), center = bounds.left + list.clientWidth / 2;
      const cards = Array.from(list.children);
      let index = 0, nearest = Infinity;
      cards.forEach((card, position) => {
        const rect = card.getBoundingClientRect(), distance = Math.abs(rect.left + rect.width / 2 - center);
        if (distance < nearest) { nearest = distance; index = position; }
      });
      const rect = cards[(index + 1) % cards.length].getBoundingClientRect();
      const left = Math.max(0, Math.min(list.scrollWidth - list.clientWidth,
        list.scrollLeft + rect.left - bounds.left - (list.clientWidth - rect.width) / 2));
      // Native scrolling also updates the shared counter and navigation state.
      // No synthetic clicks, page scrolling, focus changes, or image replacement.
      list.scrollTo({ left, behavior: 'smooth' });
    }
    function sync() {
      if (destroyed) return;
      buttonState();
      if (!canTurn()) { stop(); return; }
      if (timer) return;
      const token = ++epoch;
      timer = root.setTimeout(() => {
        if (destroyed || token !== epoch) return;
        timer = 0;
        if (!canTurn()) return;
        turn(); sync();
      }, interval);
    }
    function delayTurn() { stop(); sync(); }
    function schedule() {
      if (frame || destroyed) return;
      frame = root.requestAnimationFrame(() => { frame = 0; sync(); });
    }
    function release() { if (touching) { touching = false; delayTurn(); } }
    function finishDrag(event) {
      if (!drag || (event && event.pointerId !== drag.id)) return;
      const id = drag.id; drag = null;
      list.classList.remove('is-dragging');
      if (list.hasPointerCapture?.(id)) list.releasePointerCapture(id);
    }
    // Touch and trackpad scrolling stay native. Mouse users can also grab a
    // photograph; crossing the drag threshold must not open its lightbox.
    on(list, 'pointerdown', event => {
      dragged = false;
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: list.scrollLeft };
    });
    on(root, 'pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!dragged && Math.abs(dy) > Math.max(6, Math.abs(dx))) { finishDrag(event); return; }
      if (!dragged && Math.abs(dx) < 6) return;
      if (!dragged) {
        dragged = true; list.classList.add('is-dragging');
        list.setPointerCapture?.(drag.id);
      }
      event.preventDefault();
      list.scrollLeft = drag.left - dx;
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
    const intersection = observed ? new root.IntersectionObserver(sync, { threshold: [0, .25, .5, .6, .75, 1] }) : null;
    intersection?.observe(list);
    const resize = typeof root.ResizeObserver === 'function' ? new root.ResizeObserver(schedule) : null;
    resize?.observe(list);
    const mutation = typeof root.MutationObserver === 'function' ? new root.MutationObserver(sync) : null;
    [gate, menu, gallery, $('invitation-page')].filter(Boolean).forEach(node => mutation?.observe(node, { attributes: true, attributeFilter: ['hidden', 'inert'] }));
    mutation?.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.querySelectorAll('dialog').forEach(dialog => mutation?.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
    on(gallery, 'pointerdown', () => { touching = true; stop(); }, { passive: true });
    on(root, 'pointerup', release, { passive: true }); on(root, 'pointercancel', release, { passive: true });
    on(list, 'pointerenter', event => { if (event.pointerType === 'mouse') { hovering = true; stop(); } });
    on(list, 'pointerleave', () => { hovering = false; delayTurn(); });
    on(gallery, 'wheel', delayTurn, { passive: true });
    on(gallery, 'keydown', delayTurn); on(gallery, 'click', delayTurn);
    on(gallery, 'focusin', stop); on(gallery, 'focusout', schedule);
    // Every scroll, including momentum and our own smooth turn, starts a fresh
    // dwell. A single timeout remains; no frame loop runs while offscreen.
    on(list, 'scroll', delayTurn, { passive: true });
    on(toggle, 'click', () => { paused = !paused; delayTurn(); });
    on(root, 'scroll', schedule, { passive: true }); on(root, 'resize', schedule);
    on(root.visualViewport, 'resize', schedule); on(root.visualViewport, 'scroll', schedule);
    on(document, 'visibilitychange', () => { touching = false; hovering = false; delayTurn(); });
    on(root, 'pagehide', () => { finishDrag(); suspended = true; touching = false; hovering = false; stop(); });
    on(root, 'pageshow', () => { suspended = false; delayTurn(); });
    on(root, 'invitation:replay', () => { replaying = true; stop(); });
    on(root, 'invitation:entered', () => { replaying = false; delayTurn(); });
    on(reduced, 'change', delayTurn);
    current = {
      sync,
      destroy() {
        if (destroyed) return;
        finishDrag();
        destroyed = true; stop();
        if (frame) root.cancelAnimationFrame(frame); frame = 0;
        intersection?.disconnect(); resize?.disconnect(); mutation?.disconnect();
        disposers.forEach(dispose => dispose());
        if (toggle) toggle.hidden = true;
      }
    };
    sync(); return current;
  }
  root.AmethystAlbum = { init };
})(window);
