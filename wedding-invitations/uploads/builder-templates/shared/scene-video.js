/* Ambient films enhance existing stills; they never own invitation content.
 * Callers register only approved default artwork, leaving custom photos alone.
 * A target is a relative, clipped media stage with its still image underneath.
 * Themes position .scene-film over that image and reveal .scene-film.is-ready.
 */
(function (root) {
  'use strict';
  let current;

  function init(ctx = {}, { scenes = [] } = {}) {
    current?.destroy();
    const noOp = { sync() {}, destroy() {} };
    // Without observation, a still is preferable to eagerly loading every film.
    if (typeof IntersectionObserver !== 'function') { current = noOp; return noOp; }

    const reduced = ctx.reduced || root.matchMedia('(prefers-reduced-motion: reduce)');
    const gate = document.getElementById('gate'), menu = document.getElementById('nav-menu'), veil = document.getElementById('entry-veil');
    const records = new Map(), disposers = [];
    let destroyed = false, pageSuspended = false, replaying = false, scheduled = 0;

    function listen(target, type, listener, options) {
      if (!target?.addEventListener) return;
      target.addEventListener(type, listener, options);
      disposers.push(() => target.removeEventListener(type, listener, options));
    }
    function exposed() {
      return !destroyed && !pageSuspended && !replaying && !document.hidden &&
        (!gate || gate.hidden) && (!menu || menu.hidden) && !document.querySelector('dialog[open]');
    }
    function motionAllowed(record) {
      return !reduced.matches && (!ctx.cardPreview || (ctx.livePreview && record.previewMotion));
    }
    function stageAvailable(record) {
      if (record.target.closest('[hidden], [inert]')) return false;
      const rect = record.target.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && root.getComputedStyle(record.target).visibility !== 'hidden';
    }
    function inViewport(record) {
      const rect = record.target.getBoundingClientRect();
      const height = root.innerHeight || document.documentElement.clientHeight;
      const width = root.innerWidth || document.documentElement.clientWidth;
      return record.visible && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < height && rect.right > 0 && rect.left < width;
    }
    function canPlay(record) {
      return !record.failed && !record.completed && record.loaded && motionAllowed(record) && exposed() && stageAvailable(record) && inViewport(record) &&
        (!record.waitForReveal || !veil || veil.hidden || veil.classList.contains('is-revealing'));
    }
    function clearStartup(record) {
      if (record.startup) root.clearTimeout(record.startup);
      record.startup = 0;
    }
    function hide(record) {
      record.ready = false; record.film.classList.remove('is-ready');
    }
    function pause(record, hideFilm = false) {
      ++record.attempt;
      if (record.frame && record.film.cancelVideoFrameCallback) record.film.cancelVideoFrameCallback(record.frame);
      record.frame = 0; clearStartup(record);
      if (record.pending || !record.film.paused) record.film.pause();
      record.pending = false;
      if (hideFilm) hide(record);
    }
    function fail(record) {
      record.failed = true; record.decoded = false; pause(record, true);
    }
    function resetOneShot(record) {
      pause(record, true); record.completed = false; record.started = false; record.decoded = false;
      if (record.loaded) { try { record.film.currentTime = 0; } catch (_) { /* A source without metadata starts at zero naturally. */ } }
    }
    function presented(record) {
      if (!canPlay(record) || record.film.paused) return;
      record.ready = true; record.decoded = true; record.film.classList.add('is-ready'); clearStartup(record);
    }
    function fallbackFrame(record) {
      // HAVE_CURRENT_DATA proves a decoded frame exists. Metadata alone cannot
      // uncover a black video surface, and a prefetched paused film stays hidden.
      if (!record.hasFrames && record.film.readyState >= 2 && !record.film.seeking) presented(record);
    }
    function requestFirstFrame(record) {
      if (!record.hasFrames || record.ready || record.frame || !canPlay(record)) return;
      const attempt = record.attempt;
      const handle = record.film.requestVideoFrameCallback(() => {
        if (record.frame !== handle) return;
        record.frame = 0;
        if (attempt === record.attempt) presented(record);
      });
      record.frame = handle;
    }
    function play(record) {
      if (!canPlay(record) || record.pending) return;
      // Native play() at the end rewinds a movie. Never let incidental sync,
      // pointer, menu or BFcache events repeat a completed physical action.
      if (record.oneShot && record.started && record.film.ended) { record.completed = true; pause(record); return; }
      if (record.film.error) { fail(record); return; }
      if (!record.film.paused) { requestFirstFrame(record); fallbackFrame(record); return; }
      record.pending = true; record.started = true;
      const attempt = ++record.attempt;
      // A missing play result or decoder callback never leaves invisible media
      // doing unbounded startup work. The still remains visible throughout.
      clearStartup(record);
      record.startup = root.setTimeout(() => {
        record.startup = 0;
        if (canPlay(record) && attempt === record.attempt) fail(record);
      }, 8000);
      requestFirstFrame(record);
      try {
        Promise.resolve(record.film.play()).then(() => {
          if (destroyed || attempt !== record.attempt) {
            if (!canPlay(record)) record.film.pause();
            return;
          }
          record.pending = false;
          if (!canPlay(record)) { pause(record); return; }
          if (record.ready) clearStartup(record);
          requestFirstFrame(record); fallbackFrame(record);
        }, () => {
          if (!destroyed && attempt === record.attempt) fail(record);
        });
      } catch (_) { if (attempt === record.attempt) fail(record); }
    }
    function sync() {
      if (destroyed) return;
      const uncovered = exposed();
      records.forEach(record => {
        const allowed = motionAllowed(record);
        const available = stageAvailable(record);
        const onScreen = inViewport(record);
        // Inertness from a menu and page visibility are not section exits.
        // Only actual viewport geometry/observation may rewind a one-shot.
        if (record.oneShot && record.restartOnEnter && record.wasOnScreen && !onScreen) resetOneShot(record);
        record.wasOnScreen = onScreen;
        if (!record.failed && !record.loaded && record.near && allowed && uncovered && available) {
          record.loaded = true; record.film.preload = 'auto'; record.film.src = record.src;
          try { record.film.load(); } catch (_) { fail(record); }
        }
        if (allowed && uncovered && available && onScreen && record.completed && record.decoded) {
          record.ready = true; record.film.classList.add('is-ready');
        } else if (allowed && uncovered && available && onScreen) play(record);
        else pause(record, !allowed || replaying);
      });
    }
    function schedule() {
      if (!destroyed && !scheduled) scheduled = root.requestAnimationFrame(() => { scheduled = 0; sync(); });
    }

    const nearby = new IntersectionObserver(entries => {
      entries.forEach(entry => { const record = records.get(entry.target); if (record) record.near = entry.isIntersecting; });
      sync();
    }, { rootMargin: '400px 0px', threshold: 0 });
    const visible = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const record = records.get(entry.target);
        if (record) record.visible = entry.isIntersecting && entry.intersectionRatio > 0;
      });
      sync();
    }, { threshold: [0, 0.01] });

    for (const scene of scenes) {
      if (!scene?.target?.appendChild || typeof scene.src !== 'string' || !scene.src.trim() || records.has(scene.target)) continue;
      const film = document.createElement('video');
      film.className = 'scene-film'; film.setAttribute('aria-hidden', 'true'); film.setAttribute('tabindex', '-1');
      film.setAttribute('playsinline', ''); film.setAttribute('muted', '');
      film.muted = true; film.defaultMuted = true; film.playsInline = true; film.loop = scene.loop !== false; film.controls = false; film.preload = 'none';
      if (scene.poster) film.poster = scene.poster;
      const record = {
        target: scene.target, film, src: scene.src, near: false, visible: false, loaded: false, failed: false,
        previewMotion: scene.previewMotion === true,
        ready: false, decoded: false, pending: false, attempt: 0, frame: 0, startup: 0,
        oneShot: scene.loop === false, restartOnEnter: scene.restartOnEnter === true, waitForReveal: scene.waitForReveal === true,
        started: false, completed: false, wasOnScreen: false,
        hasFrames: typeof film.requestVideoFrameCallback === 'function'
      };
      records.set(scene.target, record); scene.target.appendChild(film);
      listen(film, 'playing', () => {
        if (!canPlay(record)) { pause(record); return; }
        requestFirstFrame(record); fallbackFrame(record);
      });
      listen(film, 'loadeddata', () => fallbackFrame(record));
      listen(film, 'timeupdate', () => fallbackFrame(record));
      listen(film, 'seeked', () => fallbackFrame(record));
      listen(film, 'error', () => fail(record));
      listen(film, 'ended', () => {
        if (!record.oneShot || !record.started || !film.ended) return;
        record.completed = true; pause(record);
      });
      nearby.observe(scene.target); visible.observe(scene.target);
    }

    // Open/hidden/inert mutations catch programmatic dialogs as well as clicks.
    // Ignore ordinary text updates and readiness classes, avoiding self-triggered
    // observer loops and countdown-driven work.
    const mutations = typeof MutationObserver === 'function' ? new MutationObserver(changes => {
      if (changes.some(change => change.type === 'attributes' ||
        [...(change.addedNodes || []), ...(change.removedNodes || [])].some(node =>
          node.matches?.('dialog[open]') || node.querySelector?.('dialog[open]')))) schedule();
    }) : null;
    mutations?.observe(document.body || document.documentElement, {
      subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'open', 'inert']
    });
    for (const control of [gate, menu, veil]) {
      if (control) mutations?.observe(control, { attributes: true, attributeFilter: ['hidden', 'class', 'style', 'aria-hidden'] });
    }
    listen(document, 'visibilitychange', sync);
    listen(document, 'toggle', schedule, true); listen(document, 'close', schedule, true); listen(document, 'cancel', schedule, true);
    listen(document, 'click', schedule); listen(document, 'keydown', schedule);
    listen(root, 'resize', schedule, { passive: true });
    listen(root, 'pagehide', () => { pageSuspended = true; sync(); });
    listen(root, 'pageshow', () => { pageSuspended = false; sync(); });
    listen(root, 'invitation:replay', () => {
      replaying = true; records.forEach(record => { if (record.oneShot) resetOneShot(record); }); sync();
    });
    listen(root, 'invitation:entered', () => { replaying = false; sync(); });
    listen(root, 'invitation:revealed', sync);
    if (reduced.addEventListener) listen(reduced, 'change', sync);
    else if (reduced.addListener) { reduced.addListener(sync); disposers.push(() => reduced.removeListener(sync)); }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (scheduled) root.cancelAnimationFrame(scheduled); scheduled = 0;
      nearby.disconnect(); visible.disconnect(); mutations?.disconnect();
      disposers.splice(0).forEach(dispose => dispose());
      records.forEach(record => {
        pause(record, true);
        if (record.loaded) { record.film.removeAttribute('src'); try { record.film.load(); } catch (_) { /* Detached decoder. */ } }
        record.film.remove();
      });
    }
    current = { sync, destroy };
    sync(); return current;
  }
  root.EverafterSceneVideo = { init };
})(window);
