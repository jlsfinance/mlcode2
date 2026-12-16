/* Independent botanical openings for the vertically flowing ceremony chapters. */
(function (root) {
  'use strict';
  let current = null;
  const OPEN_COVERAGE = .45, OPEN_DURATION = 3200;

  function init(context = {}) {
    current?.destroy();
    const noop = { sync() {}, reset() {}, destroy() {} };
    const document = root.document, page = document?.getElementById('invitation-page');
    const section = document?.getElementById('events'), list = document?.getElementById('events-list');
    const panels = list ? Array.from(list.querySelectorAll('.ceremony')) : [];
    if (!page || !section || !list || !panels.length || section.getAttribute('data-event-layout') !== 'chapters' ||
        context.cardPreview || typeof root.IntersectionObserver !== 'function' ||
        typeof root.getComputedStyle !== 'function' || typeof root.requestAnimationFrame !== 'function' ||
        typeof root.cancelAnimationFrame !== 'function') {
      current = noop; return noop;
    }
    const reduced = context.reduced || root.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false };
    const gate = document.getElementById('gate'), menu = document.getElementById('nav-menu');
    const dialogs = Array.from(document.querySelectorAll('dialog'));
    const assets = String(context.model?.assets || 'assets/').replace(/\/?$/, '/');
    const disposers = [], chapters = [], byFootprint = new Map();
    const now = () => root.performance?.now?.() ?? Date.now();
    let destroyed = false, suspended = false, awaitingEntry = false, externallyActive = true;
    let observer, mutation;

    function node(tag, className) {
      const element = document.createElement(tag); element.className = className; return element;
    }
    function listen(target, type, callback, options) {
      if (!target?.addEventListener) return;
      target.addEventListener(type, callback, options);
      disposers.push(() => target.removeEventListener(type, callback, options));
    }
    function isReduced() { return reduced === true || reduced.matches === true; }
    function exposed() {
      return !destroyed && !suspended && !awaitingEntry && externallyActive && !document.hidden &&
        (!gate || gate.hidden) && (!menu || menu.hidden) && !page.inert && !section.inert &&
        !section.closest('[hidden]') && !page.closest('[hidden]') &&
        !document.body.classList.contains('menu-open') && !document.body.classList.contains('dialog-open') &&
        !dialogs.some(dialog => dialog.open);
    }
    function createChapter(panel) {
      const originals = new Map(), images = [], motionNodes = [], pausedTransitions = new Set();
      let failed = false, cssReady = false, botanicalCssReady = false, enhanced = false, coverage = 0;
      let phase = 'closed', elapsed = 0, clockStarted = null, timer = 0, frame = 0, generation = 0;
      const footprint = node('div', 'autumn-fan-footprint');
      footprint.setAttribute('aria-hidden', 'true'); footprint.style.setProperty('pointer-events', 'none');
      const fan = node('div', 'autumn-fan'); fan.hidden = true;
      fan.setAttribute('aria-hidden', 'true'); fan.inert = true; fan.style.setProperty('pointer-events', 'none');
      const paperFold = node('div', 'event-paper-fold'); paperFold.hidden = true;
      paperFold.setAttribute('aria-hidden', 'true'); paperFold.inert = true; paperFold.style.setProperty('pointer-events', 'none');
      const veil = node('span', 'autumn-fan-veil'), blades = node('div', 'autumn-fan-blades');
      motionNodes.push(fan, veil, blades);

      function mark(name, value) {
        if (!originals.has(name)) originals.set(name, panel.classList.contains(name));
        panel.classList.toggle(name, value);
      }
      function available() { return exposed() && !panel.inert && !panel.closest('[hidden]'); }
      function canRun() { return enhanced && available() && coverage > 0; }
      function cancelFrame() {
        generation++;
        if (frame) root.cancelAnimationFrame(frame);
        frame = 0;
      }
      function pauseClock() {
        if (clockStarted !== null) elapsed = Math.min(OPEN_DURATION, elapsed + Math.max(0, now() - clockStarted));
        clockStarted = null;
        if (timer) root.clearTimeout(timer);
        timer = 0;
      }
      function pauseTransitions() {
        // CSS transitions have no play-state. Suspend their native effects only
        // at lifecycle boundaries, without reading geometry on animation frames.
        try {
          (fan.getAnimations?.({ subtree: true }) || []).forEach(animation => {
            if (typeof animation.transitionProperty !== 'string' ||
                !['running', 'pending'].includes(animation.playState) || pausedTransitions.has(animation)) return;
            animation.pause(); pausedTransitions.add(animation);
          });
        } catch (_) {}
      }
      function resumeTransitions() {
        pausedTransitions.forEach(animation => {
          try { if (animation.playState !== 'idle' && animation.playState !== 'finished') animation.play(); } catch (_) {}
        });
        pausedTransitions.clear();
      }
      function discardTransitions() {
        pausedTransitions.forEach(animation => { try { animation.cancel(); } catch (_) {} });
        pausedTransitions.clear();
      }
      function suppressTransitions(value) {
        motionNodes.forEach(element => value
          ? element.style.setProperty('transition', 'none', 'important')
          : element.style.removeProperty('transition'));
      }
      function close() {
        cancelFrame(); pauseClock(); discardTransitions(); phase = 'closed'; elapsed = 0;
        suppressTransitions(true);
        mark('is-fan-open', false); mark('fan-settled', false); mark('fan-running', false);
        // Commit the closed pose at full exit, including an immediate reversal.
        // The observed footprint and the article's document flow never change.
        try { void root.getComputedStyle(blades).transform; } catch (_) {}
      }
      function finish() {
        pauseClock(); phase = 'settled'; elapsed = OPEN_DURATION; mark('fan-settled', true);
      }
      function runClock() {
        if (phase !== 'opening' || timer || !canRun()) return;
        if (elapsed >= OPEN_DURATION) { finish(); return; }
        clockStarted = now(); const token = generation;
        timer = root.setTimeout(() => {
          if (destroyed || generation !== token) return;
          timer = 0;
          if (clockStarted !== null) elapsed = Math.min(OPEN_DURATION, elapsed + Math.max(0, now() - clockStarted));
          clockStarted = null;
          if (canRun()) { if (elapsed >= OPEN_DURATION) finish(); else runClock(); }
          else sync();
        }, OPEN_DURATION - elapsed);
      }
      function cueOpening() {
        if (frame || phase !== 'closed' || !canRun() || coverage < OPEN_COVERAGE) return;
        const token = generation;
        // A cached or deep-linked chapter still receives two distinct painted
        // poses. Once started, time drives the reveal rather than scroll speed.
        frame = root.requestAnimationFrame(() => {
          if (destroyed || generation !== token) return;
          frame = 0;
          if (!canRun() || coverage < OPEN_COVERAGE) return;
          suppressTransitions(false);
          try { void root.getComputedStyle(blades).transform; } catch (_) {}
          frame = root.requestAnimationFrame(() => {
            if (destroyed || generation !== token) return;
            frame = 0;
            if (!canRun() || coverage < OPEN_COVERAGE) return;
            phase = 'opening'; elapsed = 0; mark('is-fan-open', true); mark('fan-settled', false); runClock();
          });
        });
      }
      function sync() {
        if (destroyed) return;
        if (!cssReady) {
          try { cssReady = root.getComputedStyle(panel).getPropertyValue('--autumn-fan-ready').trim() === '1'; } catch (_) {}
        }
        if (!botanicalCssReady) {
          try { botanicalCssReady = root.getComputedStyle(panel).getPropertyValue('--living-garden-ready').trim() === '1'; } catch (_) {}
        }
        // Optional foreground art is safe only after its own stylesheet has
        // established out-of-flow geometry, independently of fan readiness.
        botanicals.hidden = !botanicalCssReady;
        const ready = !failed && !isReduced() && cssReady && images.length === 8 && images.every(record => record.loaded);
        if (ready !== enhanced) { close(); enhanced = ready; }
        mark('has-autumn-fan', enhanced); fan.hidden = !enhanced;
        // The fold sits outside the clipped cover and is safe to expose only
        // while its own stylesheet and the enhanced cover are both available.
        let paperCssReady = false;
        try { paperCssReady = root.getComputedStyle(panel).getPropertyValue('--event-paper-ready').trim() === '1'; } catch (_) {}
        paperFold.hidden = !enhanced || !paperCssReady;
        if (props) props.hidden = !panel.classList.contains('has-authored-scene');
        if (!enhanced) return;
        // Hiding the page/menu is a pause, not a scroll exit. A real full exit
        // re-arms only this chapter; its neighbours keep their independent pose.
        if (!coverage && available() && (phase !== 'closed' || frame)) close();
        const running = canRun(); mark('fan-running', running);
        if (!running) { cancelFrame(); pauseClock(); pauseTransitions(); return; }
        resumeTransitions();
        if (phase === 'closed') cueOpening(); else runClock();
      }
      function asset(wrapper, filename) {
        const image = node('img', ''); image.alt = ''; image.decoding = 'async'; image.loading = 'eager';
        const record = { image, source: assets + filename, loaded: false }; images.push(record);
        listen(image, 'load', () => {
          if (destroyed) return;
          if (image.naturalWidth > 0) record.loaded = true; else failed = true;
          sync();
        });
        listen(image, 'error', () => { if (!destroyed) { failed = true; sync(); } });
        wrapper.append(image); motionNodes.push(wrapper, image);
      }
      for (let index = 0; index < 7; index++) {
        const blade = node('span', 'autumn-fan-blade'); blade.style.setProperty('--blade-index', String(index));
        asset(blade, 'autumn-fan-blade-v47.webp'); blades.append(blade);
      }
      const pivot = node('span', 'autumn-fan-pivot'); asset(pivot, 'autumn-fan-pivot-v47.webp');
      fan.append(veil, blades, pivot); panel.append(footprint, fan, paperFold);
      let props = null;
      if (panel.classList.contains('has-authored-scene')) {
        props = node('div', 'conservatory-props'); props.setAttribute('aria-hidden', 'true');
        props.style.setProperty('pointer-events', 'none');
        [
          ['conservatory-canopy', 'conservatory-canopy-v46.webp'],
          ['conservatory-pendant conservatory-pendant--left', 'conservatory-pendant-v46.webp'],
          ['conservatory-pendant conservatory-pendant--right', 'conservatory-pendant-v46.webp']
        ].forEach(([className, filename]) => {
          const wrapper = node('span', className), image = node('img', '');
          image.alt = ''; image.decoding = 'async'; image.loading = 'eager';
          listen(image, 'error', () => { if (!destroyed) wrapper.hidden = true; });
          image.src = assets + filename;
          if (image.complete && !image.naturalWidth) wrapper.hidden = true;
          wrapper.append(image); props.append(wrapper);
        });
        panel.append(props);
      }
      // These foreground accents suit uploaded photographs as well as the
      // authored gardens. They never gate, delay, or invalidate a fan reveal.
      const botanicals = node('div', 'event-botanicals');
      botanicals.hidden = true;
      botanicals.setAttribute('aria-hidden', 'true'); botanicals.inert = true;
      botanicals.style.setProperty('pointer-events', 'none');
      [
        ['event-sprig event-sprig--left', 'keepsake-bough-v18.webp'],
        ['event-sprig event-sprig--right', 'garden-roses-still-v34.webp'],
        ['event-drifter event-drifter--one', 'conservatory-leaf-v46.webp'],
        ['event-drifter event-drifter--two', 'conservatory-leaf-v46.webp']
      ].forEach(([className, filename]) => {
        const wrapper = node('span', className), image = node('img', '');
        image.alt = ''; image.decoding = 'async'; image.loading = 'eager';
        listen(image, 'error', () => { if (!destroyed) wrapper.hidden = true; });
        image.src = assets + filename;
        if (image.complete && !image.naturalWidth) wrapper.hidden = true;
        wrapper.append(image); botanicals.append(wrapper);
      });
      panel.append(botanicals);
      suppressTransitions(true);
      const chapter = { panel, footprint, sync, close,
        setCoverage(value) { coverage = value; },
        fail() { failed = true; },
        load() {
          images.forEach(record => {
            record.image.src = record.source;
            if (record.image.complete) {
              if (record.image.naturalWidth > 0) record.loaded = true; else failed = true;
            }
          });
        },
        destroy() {
          cancelFrame(); pauseClock(); discardTransitions();
          originals.forEach((value, name) => panel.classList.toggle(name, value));
          fan.remove(); footprint.remove(); paperFold.remove(); props?.remove(); botanicals.remove();
        }
      };
      byFootprint.set(footprint, chapter); return chapter;
    }
    function sync(active) {
      if (destroyed) return;
      if (typeof active === 'boolean') externallyActive = active;
      chapters.forEach(chapter => chapter.sync());
    }
    function reset() {
      if (destroyed) return;
      awaitingEntry = true; chapters.forEach(chapter => chapter.close());
    }
    function destroy() {
      if (destroyed) return;
      destroyed = true; observer?.disconnect(); mutation?.disconnect();
      disposers.splice(0).forEach(dispose => dispose());
      chapters.forEach(chapter => chapter.destroy()); byFootprint.clear();
    }
    panels.forEach(panel => chapters.push(createChapter(panel)));
    try {
      observer = new root.IntersectionObserver(entries => {
        if (destroyed) return;
        entries.forEach(entry => {
          const chapter = byFootprint.get(entry.target); if (!chapter) return;
          const bounds = entry.boundingClientRect || chapter.footprint.getBoundingClientRect();
          const viewport = entry.rootBounds?.height || root.innerHeight || document.documentElement?.clientHeight;
          const available = Math.min(bounds.height, viewport);
          const visibleHeight = entry.intersectionRect?.height ?? Math.max(0, Math.min(bounds.bottom, viewport) - Math.max(bounds.top, 0));
          chapter.setCoverage(entry.isIntersecting && available > 0 ? Math.max(0, Math.min(1, visibleHeight / available)) : 0);
        });
        sync();
      }, { threshold: Array.from({ length: 21 }, (_, index) => index / 20) });
      chapters.forEach(chapter => observer.observe(chapter.footprint));
    } catch (_) { chapters.forEach(chapter => chapter.fail()); }
    if (typeof root.MutationObserver === 'function') {
      mutation = new root.MutationObserver(records => {
        if (destroyed) return;
        if (records.some(record => panels.includes(record.target) ||
            [document.body, page, section, gate, menu, ...dialogs].includes(record.target))) sync();
      });
      // Do not observe our own animation classes: they are output, not triggers.
      panels.forEach(panel => mutation.observe(panel, { attributes: true, attributeFilter: ['hidden', 'inert'] }));
      mutation.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      [page, section].forEach(element => mutation.observe(element, { attributes: true, attributeFilter: ['hidden', 'inert'] }));
      [gate, menu].filter(Boolean).forEach(element => mutation.observe(element, { attributes: true, attributeFilter: ['hidden'] }));
      dialogs.forEach(element => mutation.observe(element, { attributes: true, attributeFilter: ['open'] }));
    }
    listen(document, 'visibilitychange', () => sync()); listen(reduced, 'change', () => sync());
    listen(root, 'pagehide', () => { suspended = true; sync(); });
    listen(root, 'pageshow', () => { suspended = false; sync(); });
    listen(root, 'invitation:replay', reset);
    listen(root, 'invitation:entered', () => { awaitingEntry = false; sync(); });
    listen(root, 'resize', () => sync(), { passive: true }); listen(root, 'load', () => sync());
    dialogs.forEach(dialog => { listen(dialog, 'close', () => sync()); listen(dialog, 'cancel', () => sync()); });
    chapters.forEach(chapter => chapter.load()); sync();
    current = { sync, reset, destroy }; return current;
  }
  root.PatjhadEventOpeningV48 = { init };
})(typeof window !== 'undefined' ? window : globalThis);
