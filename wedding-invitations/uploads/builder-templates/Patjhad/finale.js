/* Four separate living still lifes. Only artwork moves; guest content keeps its place. */
(function (root) {
  'use strict';
  let current;

  function init(context = {}) {
    current?.destroy();
    const document = root.document;
    const page = document.getElementById('invitation-page');
    const noop = { sync() {}, reset() {}, destroy() {} };
    if (!page || context.cardPreview) return (current = noop);
    const reduced = context.reduced || root.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false };
    const gate = document.getElementById('gate');
    const assets = String(context.model?.assets || 'assets/').replace(/\/?$/, '/');
    const sections = ['travel', 'countdown', 'rsvp', 'closing'].map(id => document.getElementById(id)).filter(Boolean);
    const rsvp = document.getElementById('rsvp');
    const visible = new Set(), entranceVisible = new Set(), entranceTargets = new Map(), nodes = [], listeners = [], originalClasses = new Map(), films = [], entrances = [];
    const canObserve = typeof root.IntersectionObserver === 'function';
    let observer, mutation, atmosphere, suspended = false, destroyed = false;

    function listen(target, event, handler, options) {
      if (!target?.addEventListener) return;
      target.addEventListener(event, handler, options);
      listeners.push(() => target.removeEventListener(event, handler, options));
    }
    function mark(node, name, enabled) {
      if (!node) return;
      if (!originalClasses.has(node)) originalClasses.set(node, new Map());
      const saved = originalClasses.get(node);
      if (!saved.has(name)) saved.set(name, node.classList.contains(name));
      node.classList.toggle(name, enabled);
    }
    function element(tag, className) {
      const node = document.createElement(tag);
      node.className = className;
      return node;
    }
    function decoration(parent, className) {
      const node = element('div', className);
      node.setAttribute('aria-hidden', 'true');
      parent.append(node); nodes.push(node);
      return node;
    }
    function image(parent, file, className, width, height, onReady) {
      const node = element('img', className);
      node.alt = ''; node.width = width; node.height = height;
      node.loading = 'lazy'; node.decoding = 'async';
      const reveal = () => {
        if (destroyed || !node.naturalWidth) return;
        parent.classList.add('asset-ready'); onReady?.(); sync();
      };
      listen(node, 'load', reveal);
      listen(node, 'error', () => { parent.classList.remove('asset-ready'); });
      parent.append(node); node.setAttribute('src', assets + file);
      if (node.complete) reveal();
      return node;
    }

    function entrance(node, section, animation, ready = () => true) {
      if (!node) return;
      const record = { node, section, animation, ready, started: false, finished: false, onscreen: false };
      entrances.push(record); entranceTargets.set(node, record);
      mark(node, 'finale-entrance', true);
      mark(node, 'finale-armed', canObserve && !reduced.matches);
      listen(node, 'animationend', event => {
        if (event.target === node && event.animationName === animation && record.started && !destroyed) finishEntrance(record);
      });
      return record;
    }
    function imageEntrance(node, section, animation) {
      if (!node) return;
      const poster = node.querySelector?.('img');
      entrance(node, section, animation, () => !poster || Boolean(poster.complete && poster.naturalWidth));
      listen(poster, 'load', sync);
    }
    function finishEntrance(record) {
      record.started = true; record.finished = true;
      mark(record.node, 'finale-arriving', false);
      mark(record.node, 'finale-arrived', true);
      mark(record.node, 'finale-armed', false);
    }

    sections.forEach(section => mark(section, 'finale-scene', true));
    const travel = document.getElementById('travel');
    if (travel) {
      decoration(travel, 'arrival-lamplight');
      imageEntrance(travel.querySelector?.('.travel-stilllife'), travel, 'finale-path-arrive');
    }

    const countdown = document.getElementById('countdown');
    if (countdown) {
      const hourglass = decoration(countdown, 'autumn-hourglass');
      const glass = element('div', 'hourglass-glass'); hourglass.append(glass);
      const portrait = image(glass, 'hourglass-still-v23.webp', 'hourglass-portrait', 360, 480,
        () => mark(countdown, 'has-living-hourglass', true));
      entrance(glass, countdown, 'finale-hourglass-settle', () => glass.classList.contains('asset-ready'));
      const film = { image: portrait, section: countdown, target: glass, still: assets + 'hourglass-still-v23.webp',
        motion: assets + 'hourglass-rotate-v71.webp', playing: false, failed: false };
      films.push(film);
      listen(portrait, 'error', () => {
        mark(countdown, 'has-living-hourglass', false);
        if (film.playing) { film.failed = true; setFilm(film, false); }
      });
      hourglass.append(element('span', 'hourglass-contact'));
    }

    if (rsvp) {
      const stage = rsvp.querySelector?.('.rsvp-art');
      const poster = stage?.querySelector?.('img');
      // Separate lanterns belong only to their matching empty garden plate.
      // Uploaded photographs retain their own composition without extra props.
      try {
        if (poster && new root.URL(poster.getAttribute('src'), document.baseURI).href ===
            new root.URL(assets + 'rsvp-garden-plate-v72.webp', document.baseURI).href) {
          atmosphere = root.PatjhadLanterns?.init({ target: stage, assets });
        }
      } catch (_) { /* Unresolved/custom artwork stays untouched. */ }
    }
    const closing = document.getElementById('closing');
    if (closing) {
      decoration(closing, 'closing-hearth');
      imageEntrance(closing.querySelector?.('.gif-lantern'), closing, 'finale-candle-focus');
    }

    function setFilm(film, play) {
      const next = Boolean(play && !film.failed);
      if (film.playing === next) return;
      film.playing = next;
      film.image.setAttribute('src', next ? film.motion : film.still);
    }
    function sync() {
      if (destroyed) return;
      const exposed = !suspended && !document.hidden && (!gate || gate.hidden) &&
        !page.inert && !document.body.classList.contains('menu-open') && !document.body.classList.contains('dialog-open');
      const allowed = exposed && !reduced.matches;
      sections.forEach(section => mark(section, 'finale-running', allowed && visible.has(section) && !section.closest('[hidden]')));
      atmosphere?.sync(Boolean(rsvp?.classList.contains('finale-running')));
      entrances.forEach(record => {
        mark(record.node, 'finale-art-running', record.onscreen && record.section.classList.contains('finale-running'));
        if (reduced.matches) {
          mark(record.node, 'finale-armed', false);
          if (record.started || (exposed && entranceVisible.has(record.node) && record.ready())) finishEntrance(record);
        } else if (!record.finished) {
          mark(record.node, 'finale-armed', canObserve);
          if (!record.started && record.ready() && entranceVisible.has(record.node) && record.section.classList.contains('finale-running')) {
            record.started = true;
            mark(record.node, 'finale-arriving', true);
          }
        }
      });
      // Once the hourglass starts, keep its animated source attached. Swapping
      // to a still at viewport edges or behind overlays interrupts its loop.
      // The browser owns background throttling; reduced motion still opts out.
      films.forEach(film => setFilm(film, !reduced.matches &&
        (film.playing || film.target.classList.contains('finale-art-running'))));
    }
    function reset() {
      atmosphere?.sync(false);
      sections.forEach(section => mark(section, 'finale-running', false));
      films.forEach(film => setFilm(film, false));
      entrances.forEach(record => {
        record.started = record.finished = false;
        mark(record.node, 'finale-art-running', false);
        mark(record.node, 'finale-arriving', false); mark(record.node, 'finale-arrived', false);
        mark(record.node, 'finale-armed', canObserve && !reduced.matches);
      });
    }
    if (canObserve) {
      observer = new root.IntersectionObserver(entries => {
        if (destroyed) return;
        entries.forEach(entry => {
          if (entranceTargets.has(entry.target)) {
            entranceTargets.get(entry.target).onscreen = entry.isIntersecting && entry.intersectionRatio > 0;
            if (entry.isIntersecting && entry.intersectionRatio >= .12) entranceVisible.add(entry.target);
            else entranceVisible.delete(entry.target);
            return;
          }
          if (entry.isIntersecting && entry.intersectionRatio > 0) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        sync();
      }, { threshold: [0, .01, .12] });
      sections.forEach(section => observer.observe(section));
      entrances.forEach(record => observer.observe(record.node));
    }
    // A non-observing browser keeps the same complete composition without loops.
    listen(document, 'visibilitychange', sync); listen(reduced, 'change', sync);
    listen(root, 'invitation:entered', sync); listen(root, 'invitation:replay', reset);
    listen(root, 'pagehide', () => { suspended = true; sync(); });
    listen(root, 'pageshow', () => { suspended = false; sync(); });
    if (typeof root.MutationObserver === 'function') {
      mutation = new root.MutationObserver(sync);
      mutation.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      sections.forEach(section => mutation.observe(section, { attributes: true, attributeFilter: ['hidden'] }));
      mutation.observe(page, { attributes: true, attributeFilter: ['inert'] });
      if (gate) mutation.observe(gate, { attributes: true, attributeFilter: ['hidden'] });
    }
    function destroy() {
      if (destroyed) return;
      reset(); destroyed = true;
      observer?.disconnect(); mutation?.disconnect();
      atmosphere?.destroy();
      listeners.splice(0).forEach(remove => remove());
      nodes.forEach(node => node.remove());
      originalClasses.forEach((classes, node) => classes.forEach((enabled, name) => node.classList.toggle(name, enabled)));
      visible.clear(); entranceVisible.clear();
    }
    current = { sync, reset, destroy }; sync(); return current;
  }

  root.PatjhadFinale = { init };
})(window);
