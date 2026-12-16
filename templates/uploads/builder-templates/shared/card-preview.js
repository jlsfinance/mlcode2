/* Keep catalogue iframes on the real first page without fetching other chapters. */
(function (root) {
  'use strict';
  const params = new URLSearchParams(root.EA_RENDER_QUERY || location.search);
  const card = params.has('cardPreview');
  // These attributes are authored inert so the HTML preload scanner cannot
  // download the skipped opening or lower-page photographs in gallery cards.
  // Full invitations restore them before any deferred template runtime runs.
  if (!card) {
    // Activate preloads only after their URLs exist. WebKit warns on a preload without an href.
    ['href', 'rel', 'srcset', 'poster', 'src'].forEach(attribute => {
      document.querySelectorAll('[data-full-' + attribute + ']').forEach(node => {
        node.setAttribute(attribute, node.getAttribute('data-full-' + attribute));
        node.removeAttribute('data-full-' + attribute);
      });
    });
    return;
  }

  // Gallery cards keep a small number of real iframe documents warm. Suspend
  // their work without rebuilding the invitation when the visitor scrolls back.
  // Install before template code so queued animation callbacks remain owned and
  // cancellable while paused. Full demos never replace the browser's RAF APIs.
  if (root.EA_CARD_PREVIEW_LIFECYCLE) return;
  const requestFrame = root.requestAnimationFrame.bind(root);
  const cancelFrame = root.cancelAnimationFrame.bind(root);
  const frames = new Map(), pausedAnimations = new Set(), pausedVideos = new Set();
  const reduced = root.matchMedia?.('(prefers-reduced-motion: reduce)');
  const connection = root.navigator?.connection;
  let nextFrame = 0, pageHidden = false, requestedActive = true;
  try { requestedActive = !['0', 'false'].includes(root.frameElement?.dataset.previewActive); } catch (_) {}
  const isStatic = () => params.has('staticPreview') || reduced?.matches || connection?.saveData;
  const active = () => requestedActive && !document.hidden && !pageHidden;
  const motionActive = () => active() && !isStatic();
  const pausedClass = 'ea-card-preview-paused';
  const style = document.createElement('style');
  style.textContent = '.' + pausedClass + ', .' + pausedClass + ' *, .' + pausedClass + ' *::before, .' + pausedClass + ' *::after { animation-play-state: paused !important; }';
  document.head.appendChild(style);

  function arm(id, frame) {
    if (!active() || frame.nativeId !== null) return;
    frame.nativeId = requestFrame(timestamp => {
      frame.nativeId = null;
      if (!frames.has(id) || !active()) return;
      frames.delete(id);
      frame.callback.call(root, timestamp);
    });
  }
  root.requestAnimationFrame = callback => {
    if (typeof callback !== 'function') throw new TypeError('Animation callback must be a function.');
    const id = ++nextFrame;
    const frame = {callback, nativeId: null};
    frames.set(id, frame); arm(id, frame);
    return id;
  };
  root.cancelAnimationFrame = id => {
    const frame = frames.get(id);
    if (!frame) return;
    if (frame.nativeId !== null) cancelFrame(frame.nativeId);
    frames.delete(id);
  };
  function pauseMedia(media) {
    if (!media || typeof media.pause !== 'function') return;
    if (media.tagName === 'VIDEO' && media.muted && !media.paused && !isStatic()) pausedVideos.add(media);
    if (!media.paused) media.pause();
  }
  function pauseMotion() {
    for (const animation of document.getAnimations?.() || []) {
      if (animation.playState === 'running') {
        pausedAnimations.add(animation);
        try { animation.pause(); } catch (_) {}
      }
    }
    document.querySelectorAll('video, audio').forEach(pauseMedia);
  }
  function sync() {
    document.documentElement.classList.toggle(pausedClass, !motionActive());
    if (!active()) {
      for (const frame of frames.values()) {
        if (frame.nativeId !== null) cancelFrame(frame.nativeId);
        frame.nativeId = null;
      }
    } else {
      for (const [id, frame] of frames) arm(id, frame);
    }
    if (!motionActive()) { pauseMotion(); return; }
    for (const animation of pausedAnimations) {
      if (animation.playState === 'paused') { try { animation.play(); } catch (_) {} }
    }
    pausedAnimations.clear();
    for (const video of pausedVideos) {
      if (video.isConnected !== false && video.muted && video.paused && !video.ended) {
        try { video.play()?.catch?.(() => {}); } catch (_) {}
      }
    }
    pausedVideos.clear();
    // Cards never gain sound, including after a runtime attempts playback.
    document.querySelectorAll('audio').forEach(pauseMedia);
  }
  root.EA_CARD_PREVIEW_LIFECYCLE = {setActive(value) { requestedActive = Boolean(value); sync(); }};
  document.addEventListener('visibilitychange', sync);
  root.addEventListener('pagehide', () => { pageHidden = true; sync(); });
  root.addEventListener('pageshow', () => { pageHidden = false; sync(); });
  reduced?.addEventListener?.('change', sync);
  connection?.addEventListener?.('change', sync);
  document.addEventListener('play', event => {
    if (event.target?.tagName === 'AUDIO' || !motionActive()) pauseMedia(event.target);
  }, true);
  // Runtime initialization may add controls after the initial inactive sync.
  // Child additions cover this without observing animation style updates.
  if (typeof root.MutationObserver === 'function') new root.MutationObserver(() => {
    if (!motionActive()) pauseMotion();
  }).observe(document.documentElement, {childList: true, subtree: true});
  sync();
})(window);
