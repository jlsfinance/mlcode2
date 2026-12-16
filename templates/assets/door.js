/* The supplied opening settles into a tiny native idle film; decoded frames govern the handoff. */
(function (root) {
  'use strict';
  let instance;
  function init(ctx) {
    instance?.destroy();
    const $ = id => document.getElementById(id);
    const gate = $('gate'), opening = $('opening-film'), idle = $('idle-film'), cover = $('door-loop-cover');
    const veil = $('entry-veil'), film = $('door-film'), smoke = $('smoke-still');
    const button = $('gate-enter'), status = $('gate-status'), skip = $('skip-opening');
    const reduced = ctx.reduced || matchMedia('(prefers-reduced-motion: reduce)');
    const preview = Boolean(ctx.cardPreview || (ctx.skipIntro && !reduced.matches));
    const subscriptions = [];
    let phase = 'idle', requested = false, entered = false, revealed = false, destroyed = false, suspended = false;
    let epoch = 0, frameGeneration = 0, activeVideo = null, frame = null, raf = 0, boundaryRaf = 0, watchdog = 0, fadeTimer = 0;
    let lastTime = -1, lastCount = -1, lastPresentedCount = -1, waiting = true, pausedForVisibility = false, pendingFallback = false;
    const coverAt = Number(veil?.dataset.coverTime || 4.5), revealAt = Number(veil?.dataset.revealTime || 5.25);
    function on(target, name, fn) { target?.addEventListener(name, fn); subscriptions.push(() => target?.removeEventListener(name, fn)); }
    function say(value) { if (status) status.textContent = value; }
    function blocked() { return destroyed || suspended || document.hidden || document.body.classList.contains('menu-open'); }
    function cancelFrames() {
      ++frameGeneration;
      if (frame !== null) activeVideo?.cancelVideoFrameCallback?.(frame);
      frame = null; cancelAnimationFrame(raf); cancelAnimationFrame(boundaryRaf); raf = boundaryRaf = 0;
    }
    function clearTimers() { clearTimeout(watchdog); clearTimeout(fadeTimer); watchdog = fadeTimer = 0; }
    function stop() {
      ++epoch; cancelFrames(); clearTimers(); opening?.pause(); film?.pause(); idle?.pause();
      if (idle) { idle.classList.remove('is-ready'); idle.hidden = true; }
      activeVideo = null;
    }
    function enter(focus = true) { if (entered || destroyed) return; entered = true; ctx.enter({focus}); }
    function announceReveal() {
      if (revealed || destroyed) return;
      revealed = true; root.dispatchEvent(new CustomEvent('invitation:revealed', {detail:ctx}));
    }
    function done(focus = true) {
      stop(); phase = 'done'; if (veil) { veil.hidden = true; veil.classList.remove('is-playing', 'is-revealing', 'is-fallback'); }
      gate?.classList.remove('door-working'); enter(focus); announceReveal();
    }
    function stillFallback() {
      if (destroyed || phase === 'done' || phase === 'fallback') return;
      if (blocked()) { pendingFallback = true; pausedForVisibility = true; cancelFrames(); clearTimers(); activeVideo?.pause(); return; }
      stop(); phase = 'fallback'; say('Your invitation is ready.');
      if (!veil || !smoke || reduced.matches) { done(); return; }
      veil.hidden = false; veil.classList.remove('is-playing', 'is-revealing'); veil.classList.add('is-fallback');
      // The opaque smoke artwork, rather than a failed or undecoded video, covers the swap.
      smoke.hidden = false; enter();
      if (!blocked()) {
        const token = epoch;
        fadeTimer = setTimeout(() => {
          if (destroyed || token !== epoch || blocked()) return;
          veil.classList.add('is-revealing');
          announceReveal();
          fadeTimer = setTimeout(() => { if (token === epoch && !blocked()) done(); }, 650);
        }, 80);
      }
    }
    function settleIdle() {
      if (destroyed || phase === 'done') return;
      stop(); phase = 'idle-still';
      cover?.classList.add('is-covering'); gate?.classList.add('door-ready');
      if (button) button.disabled = false;
      say('');
    }
    function mediaFailed() {
      if (activeVideo === idle && idle) settleIdle();
      else stillFallback();
    }
    function watch() {
      clearTimeout(watchdog);
      if (blocked() || !activeVideo) { if (blocked()) pausedForVisibility = true; return; }
      const token = epoch;
      watchdog = setTimeout(() => { if (token === epoch && !blocked()) mediaFailed(); }, 12000);
    }
    function load(video, fallback) {
      if (!video.getAttribute('src')) { video.src = video.dataset.src || fallback; video.load(); }
    }
    function play(video) {
      if (blocked() || destroyed) { if (blocked()) pausedForVisibility = true; return; }
      const token = epoch;
      watch();
      try { Promise.resolve(video.play()).catch(() => { if (token === epoch && activeVideo === video) mediaFailed(); }); }
      catch (_) { mediaFailed(); }
    }
    function monitor() {
      cancelFrames();
      if (blocked() || !activeVideo) { if (blocked()) pausedForVisibility = true; return; }
      const video = activeVideo, token = epoch, generation = frameGeneration;
      function valid() { return !blocked() && token === epoch && generation === frameGeneration && activeVideo === video; }
      if (video === opening) {
        const guardBoundary = () => {
          boundaryRaf = 0; if (!valid()) return;
          clampOpening();
          if (valid()) boundaryRaf = requestAnimationFrame(guardBoundary);
        };
        boundaryRaf = requestAnimationFrame(guardBoundary);
      }
      if (typeof video.requestVideoFrameCallback === 'function') {
        const next = () => {
          frame = video.requestVideoFrameCallback((_, metadata) => {
            frame = null;
            if (!valid()) return;
            present(metadata.mediaTime, metadata.presentedFrames);
            if (valid()) next();
          });
        };
        next();
      } else {
        const next = () => {
          raf = 0; if (!valid()) return;
          if ((!video.paused || video === opening && video.currentTime === 7) && !video.seeking && video.readyState >= 2 && !waiting) {
            const count = video.getVideoPlaybackQuality?.().totalVideoFrames;
            if (!Number.isFinite(count) || count > lastCount) {
              if (Number.isFinite(count)) lastCount = count;
              present(video.currentTime, count);
            }
          }
          if (valid()) raf = requestAnimationFrame(next);
        };
        raf = requestAnimationFrame(next);
      }
    }
    function select(video) {
      cancelFrames(); ++epoch; clearTimers(); activeVideo = video; lastTime = -1; lastCount = -1; lastPresentedCount = -1; waiting = true;
      monitor();
    }
    function startTransition() {
      if (destroyed || phase === 'transition' || phase === 'done') return;
      opening.pause(); opening.currentTime = 7;
      idle?.pause(); if (idle) { idle.classList.remove('is-ready'); idle.hidden = true; }
      if (cover) cover.classList.add('is-covering');
      if (!film || !veil) { stillFallback(); return; }
      phase = 'transition'; gate.classList.add('door-working'); veil.hidden = false;
      veil.classList.remove('is-playing', 'is-revealing', 'is-fallback');
      if (smoke) smoke.hidden = true;
      say('Opening your invitation…');
      select(film); load(film, 'assets/door-open.mp4'); film.currentTime = 0; play(film);
    }
    function startIdle() {
      opening.pause(); opening.currentTime = 7;
      if (cover) cover.classList.add('is-covering');
      if (requested) { startTransition(); return; }
      if (!idle) { settleIdle(); return; }
      phase = 'idle-loading'; select(idle);
      idle.loop = true; idle.muted = true; idle.playsInline = true; idle.hidden = false;
      idle.classList.remove('is-ready'); load(idle, 'assets/door-idle-500ms.mp4'); idle.currentTime = 0; play(idle);
    }
    function present(time, count) {
      if (!Number.isFinite(time) || time < 0 || blocked()) return;
      const nativeIdle = idle && activeVideo === idle;
      // A tiny native loop may present the same timestamp on later cycles. The
      // monotonic frame count distinguishes that progress from a repeated frame.
      if (nativeIdle ? (Number.isFinite(count) ? count <= lastPresentedCount : time === lastTime) : time <= lastTime) return;
      if (Number.isFinite(count)) lastPresentedCount = count;
      lastTime = time; watch();
      if (activeVideo === opening) {
        if (time >= 6) gate.classList.add('door-ready');
        if (time >= 7) { startIdle(); return; }
      } else if (nativeIdle) {
        phase = 'idle-playing'; idle.classList.add('is-ready'); cover?.classList.remove('is-covering');
      } else if (activeVideo === film && phase === 'transition') {
        // Keep the matching poster visible until the first real continuation frame.
        veil.classList.add('is-playing');
        if (time >= coverAt) enter();
        if (destroyed || phase !== 'transition') return;
        if (time >= revealAt) { veil.classList.add('is-revealing'); announceReveal(); }
      }
    }
    function request() {
      if (destroyed || requested || phase === 'done' || preview) return;
      requested = true; ctx.startMusic?.(); if (button) button.disabled = true;
      gate.classList.add('door-requested'); say('A little magic is on its way…');
      if (reduced.matches) { done(); return; }
      if (['idle-loading', 'idle-playing', 'idle-still'].includes(phase)) { startTransition(); return; }
      if (phase === 'idle' || phase === 'fallback') { stillFallback(); return; }
    }
    function clampOpening() {
      if (activeVideo !== opening || opening.currentTime < 7) return;
      opening.pause(); cover?.classList.add('is-covering');
      if (opening.currentTime > 7) opening.currentTime = 7;
      // Decoded frames still own the phase change; this guard only bounds playback.
    }
    function visibility() {
      if (blocked()) {
        pausedForVisibility = true;
        cancelFrames(); clearTimers(); activeVideo?.pause();
      } else if (!pausedForVisibility) return;
      else if (pendingFallback) {
        pausedForVisibility = false; pendingFallback = false; stillFallback();
      }
      else if (phase === 'fallback') {
        pausedForVisibility = false;
        if (veil?.classList.contains('is-revealing')) done();
        else { phase = 'idle'; stillFallback(); }
      } else if (activeVideo && phase !== 'done') {
        pausedForVisibility = false;
        monitor(); play(activeVideo);
      } else pausedForVisibility = false;
    }
    function reset(initial = false) {
      if (destroyed) return;
      stop(); requested = false; entered = false; revealed = false; phase = 'idle'; pendingFallback = false; pausedForVisibility = false;
      if (button) button.disabled = false;
      gate?.classList.remove('door-ready', 'door-working', 'door-requested');
      if (cover) cover.classList.remove('is-covering');
      if (veil) { veil.hidden = true; veil.classList.remove('is-playing', 'is-revealing', 'is-fallback'); }
      if (smoke) smoke.hidden = true;
      if (preview || reduced.matches) { phase = 'done'; if (!initial) enter(false); return; }
      if (!gate || !opening) { done(false); return; }
      gate.hidden = false; document.body.classList.add('locked');
      const page = $('invitation-page'); if (page) { page.hidden = true; page.inert = true; }
      root.scrollTo?.({top:0, behavior:'instant'}); say('');
      phase = 'intro'; select(opening); load(opening, 'assets/opening.mp4'); opening.currentTime = 0; play(opening);
    }
    function destroy() {
      if (destroyed) return;
      stop(); destroyed = true; phase = 'destroyed'; subscriptions.splice(0).forEach(off => off()); observer?.disconnect();
      if (veil) veil.hidden = true;
      if (instance === controller) instance = null;
    }
    on(button, 'click', request);
    on(gate?.querySelector('.door-stage'), 'click', request);
    on(skip, 'click', () => done());
    on(document, 'keydown', event => { if (event.key === 'Escape' && phase !== 'done') { event.preventDefault(); done(); } });
    for (const video of [opening, idle, film].filter(Boolean)) {
      on(video, 'playing', () => { if (activeVideo !== video || blocked()) { video.pause(); return; } waiting = false; monitor(); });
      on(video, 'waiting', () => { if (activeVideo === video) waiting = true; });
      on(video, 'seeking', () => { if (activeVideo === video) waiting = true; });
      on(video, 'seeked', () => { if (activeVideo === video && !blocked()) { waiting = false; monitor(); } });
      on(video, 'error', () => { if (activeVideo === video && phase !== 'done') mediaFailed(); });
      on(video, 'ended', () => {
        if (activeVideo !== video || blocked()) return;
        if (video === opening) startIdle();
        else if (video === idle) settleIdle();
        else if (entered) done();
        else stillFallback();
      });
    }
    // This extra clamp also protects browsers that throttle decoded-frame callbacks.
    on(opening, 'timeupdate', clampOpening);
    on(reduced, 'change', () => {
      if (reduced.matches && phase !== 'done') {
        // Shared guest runtime may already have performed its immediate reduced-motion entry.
        if (gate?.hidden) entered = true;
        done(false);
      }
    });
    on(document, 'visibilitychange', visibility);
    on(root, 'pagehide', () => { suspended = true; visibility(); });
    on(root, 'pageshow', () => { suspended = false; visibility(); });
    on(root, 'invitation:entered', () => { if (phase === 'done') announceReveal(); });
    const observer = typeof MutationObserver === 'function' ? new MutationObserver(visibility) : null;
    observer?.observe(document.body, {attributes:true, attributeFilter:['class']});
    const controller = {reset, destroy}; instance = controller;
    reset(true); return controller;
  }
  root.AmethystDoor = {init};
})(window);
