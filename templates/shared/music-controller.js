/* One soundtrack per renderer. Native music and legacy saved choices are preserved. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else if (!root.EAMusic) root.EAMusic = factory(root);
})(typeof window !== 'undefined' ? window : globalThis, function createMusicController(root) {
  'use strict';
  const doc = root.document;
  const params = new URLSearchParams(root.EA_RENDER_QUERY || root.location.search || '');
  const silent = ['silentPreview', 'cardPreview', 'staticPreview', 'builder', 'preview'].some(key => params.has(key));
  const published = params.get('public') === '1' && root.EA_PUBLIC_PROJECT?.status === 'published';
  const fullDemo = Boolean(root.EverafterTemplateMusic?.isFullDemo(params.toString(), doc.baseURI || root.location.href, Object.prototype.hasOwnProperty.call(root, 'EA_PUBLIC_PROJECT')));
  const nativeStops = new Set();
  const gestureCleanups = new Set();
  const gestures = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown', 'wheel'];
  let policy = 'template', source = '', name = '', signature = '', audio, button, style;
  let wanted = false, pending = false, failed = false, disposed = false, pageHidden = false, autoPaused = false, epoch = 0;
  let autoplay = false, nativeEnabled = true, suspended = false, resume = false, activatedRequest = false;
  let templateControl, paintControl, controlWasHidden;
  function ownsTrack() { return policy === 'upload' || policy === 'template-track'; }
  function suppressesNative() { return silent || policy !== 'template'; }
  // Mouse presses can activate audio on down. Touch/pen often need the release.
  // Capture before opening animations consume the gesture or remove the target.
  function onGesture(control, callback) {
    if (silent || disposed) return () => {};
    function handle(event) {
      if (!event.isTrusted || event.repeat || doc.hidden || pageHidden || control?.contains(event.target)) return;
      callback(event);
    }
    function remove() {
      for (const type of gestures) doc.removeEventListener(type, handle, true);
      gestureCleanups.delete(remove);
    }
    for (const type of gestures) doc.addEventListener(type, handle, { capture: true, passive: true });
    gestureCleanups.add(remove);
    return remove;
  }
  function onNativeGesture(control, callback) {
    return onGesture(control, event => {
      if ((published || fullDemo) && nativeEnabled && !suppressesNative()) callback(event);
    });
  }
  function mediaURL(value) {
    if (typeof value !== 'string' || !value.trim() || value.length > 2000 || /[\u0000-\u001f\u007f\\]/.test(value)) return '';
    let input = value.trim();
    if (input.startsWith('//') || /^[?#]/.test(input)) return '';
    if (/^\/(?:uploads|api)\//.test(input)) {
      if (root.EA_APP?.path) input = root.EA_APP.path(input);
      else {
        const pathname = new URL(doc.baseURI || root.location.href).pathname;
        const marker = pathname.indexOf('/wedding-invitations/uploads/');
        if (marker > 0) input = pathname.slice(0, marker) + input;
      }
    }
    try {
      const url = new URL(input, doc.baseURI || root.location.href);
      const base = new URL(doc.baseURI || root.location.href);
      return !url.username && !url.password && (url.protocol === 'https:' || url.protocol === 'http:' && url.origin === base.origin) ? url.href : '';
    } catch (_) { return ''; }
  }
  function stopNative() { for (const stop of nativeStops) { try { stop(); } catch (_) {} } }
  function update() {
    if (!button) return;
    const playing = Boolean(audio && !audio.paused && wanted && !pending);
    button.hidden = disposed || silent || !ownsTrack() || !source;
    const label = playing ? 'Pause music' : pending ? 'Cancel music' : failed ? 'Retry music' : 'Play music';
    if (templateControl) paintControl?.(playing);
    button.setAttribute('aria-label', label + (name ? ': ' + name : ''));
    button.setAttribute('aria-pressed', String(playing));
    button.title = label;
  }
  function pause() {
    ++epoch; wanted = false; pending = false; activatedRequest = false;
    if (audio) audio.pause();
    update();
  }
  function releaseButton(restoreNative = false) {
    button?.removeEventListener('click', toggle);
    if (templateControl) {
      templateControl.removeAttribute('data-ea-adopted');
      templateControl.hidden = !restoreNative || controlWasHidden;
    } else button?.remove();
    button = null;
  }
  function mount() {
    if (disposed || !doc.body || silent || !ownsTrack() || !source) { update(); return; }
    if (!audio) {
      audio = doc.createElement('audio');
      audio.loop = true; audio.preload = 'none'; audio.volume = 0.45;
      for (const event of ['playing', 'pause', 'ended']) audio.addEventListener(event, update);
      audio.addEventListener('error', () => { failed = true; pause(); });
      doc.body.appendChild(audio);
    }
    if (!button) {
      button = templateControl || doc.createElement('button');
      if (!templateControl) {
        button.type = 'button';
        button.setAttribute('data-ea-music-control', '');
        button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17V6l10-2v11M9 8l10-2"/><ellipse cx="6.7" cy="17.6" rx="2.5" ry="1.8"/><ellipse cx="16.6" cy="15.5" rx="2.5" ry="1.8"/></svg>';
        doc.body.appendChild(button);
      }
      button.addEventListener('click', toggle);
    }
    audio.toggleAttribute('data-ea-customer-music', policy === 'upload');
    audio.toggleAttribute('data-ea-template-music', policy === 'template-track');
    if (audio.getAttribute('src') !== source) audio.src = source;
    update();
    attemptAutomaticPlay();
  }
  function toggle(event) {
    if (disposed || silent || !ownsTrack() || !source || doc.hidden || pageHidden || suspended || !event?.isTrusted) return;
    if (wanted || pending || audio && !audio.paused) { autoPaused = true; resume = false; pause(); return; }
    // The explicit player and automatic fallback both respect browser activation.
    if (root.navigator?.userActivation && !root.navigator.userActivation.isActive) return;
    autoPaused = false; requestPlay(true);
  }
  function requestPlay(gesture = false) {
    if (!audio || disposed || silent || !ownsTrack() || !source || doc.hidden || pageHidden || suspended) return;
    const active = gesture && root.navigator?.userActivation?.isActive !== false;
    // A browser may leave the initial autoplay promise pending until activation.
    if (pending ? !active || activatedRequest || !audio.paused : wanted && !audio.paused) return;
    activatedRequest = active;
    stopNative(); wanted = true; pending = true; failed = false;
    const request = ++epoch;
    const rejected = error => {
      if (request !== epoch) return;
      failed = error?.name !== 'NotAllowedError';
      pause();
    };
    update();
    try {
      Promise.resolve(audio.play()).then(() => {
        if (request !== epoch) { if (!wanted) audio.pause(); return; }
        pending = false;
        if (!wanted || disposed || silent || doc.hidden || pageHidden || !ownsTrack()) pause();
        else { resume = true; update(); }
      }).catch(rejected);
    } catch (error) { rejected(error); }
  }
  function attemptAutomaticPlay() {
    if (!autoPaused && (autoplay || (published && resume) || (fullDemo && policy === 'template-track'))) requestPlay();
  }
  function automaticGesture(event) {
    if (autoPaused || button?.contains(event.target)) return;
    if (published || autoplay || (fullDemo && policy === 'template-track')) requestPlay(true);
  }
  function setSuspended(value) {
    if (suspended === value) return;
    suspended = value;
    if (suspended) pause();
    else attemptAutomaticPlay();
  }
  function configure(config, options = {}) {
    if (disposed) return;
    const music = config && typeof config.music === 'object' && config.music || {};
    nativeEnabled = music.enabled !== false;
    const legacyFile = !music.source && options.templateId === 'moonlit-mehfil' && music.mode === 'file' && Boolean(music.src);
    const fallback = root.EverafterTemplateMusic?.fallbackFor(options.templateId);
    const templateTrack = fallback && music.enabled !== false && (music.source === 'template' || fullDemo && !music.source);
    const nextPolicy = music.source === 'off' || (music.source === 'upload' || legacyFile) && music.enabled === false ? 'off' : music.source === 'upload' || legacyFile ? 'upload' : templateTrack ? 'template-track' : 'template';
    const nextSource = nextPolicy === 'upload' ? mediaURL(music.src) : nextPolicy === 'template-track' ? mediaURL(fallback.src) : '';
    const nextName = nextPolicy === 'template-track' ? fallback.name : typeof music.name === 'string' ? music.name.slice(0,160) : typeof music.label === 'string' ? music.label.slice(0,160) : '';
    const nextAutoplay = options.autoplay ?? published;
    const nextSignature = JSON.stringify([nextPolicy, nextSource, nextName, nextAutoplay]);
    const control = nextPolicy === 'upload' ? options.control : undefined;
    const changedControl = templateControl !== control;
    if (signature === nextSignature && !changedControl) return;
    if (changedControl) {
      releaseButton(nextPolicy === 'template' && nativeEnabled && !silent);
      templateControl = control;
      if (control) {
        controlWasHidden = control.hidden;
        control.hidden = true;
        control.setAttribute('data-ea-adopted', '');
      }
    }
    paintControl = options.onState;
    // Some templates mount their toolbar after the track has started. Hand
    // over the controls without losing playback position or a guest's pause.
    if (signature === nextSignature) { mount(); return; }
    suspended = false; resume = false;
    pause(); signature = nextSignature; policy = nextPolicy; source = nextSource; name = nextName; failed = false; autoPaused = false;
    autoplay = nextAutoplay;
    doc.documentElement.toggleAttribute('data-ea-music-suppressed', suppressesNative());
    if (suppressesNative()) stopNative();
    if (audio) { audio.removeAttribute('src'); audio.load(); }
    mount();
  }
  function registerNative(stop) {
    if (typeof stop !== 'function' || disposed) return () => {};
    nativeStops.add(stop);
    if (suppressesNative()) { try { stop(); } catch (_) {} }
    return () => nativeStops.delete(stop);
  }
  function visibility() { if (doc.hidden) pause(); else attemptAutomaticPlay(); }
  function hide() { pageHidden = true; pause(); }
  function show() { pageHidden = false; update(); attemptAutomaticPlay(); }
  function guardNativeMedia(event) {
    if (suppressesNative() && event.target?.tagName === 'AUDIO' && event.target !== audio) event.target.pause();
  }
  function dispose() {
    if (disposed) return;
    pause(); stopNative(); disposed = true;
    doc.removeEventListener('DOMContentLoaded', mount);
    doc.removeEventListener('visibilitychange', visibility);
    doc.removeEventListener('play', guardNativeMedia, true);
    for (const remove of gestureCleanups) remove();
    root.removeEventListener('pagehide', hide); root.removeEventListener('pageshow', show);
    nativeStops.clear();
    if (audio) { audio.removeAttribute('src'); audio.load(); audio.remove(); }
    releaseButton(); style?.remove();
    doc.documentElement.removeAttribute('data-ea-music-suppressed');
  }
  style = doc.createElement('style');
  style.textContent = 'html[data-ea-music-suppressed] :is(#music-button,#musicToggle,#musicPill,.music-pill,.pocketful-sound,[data-sound],[data-demo-music]):not([data-ea-adopted]){display:none!important}';
  doc.head.appendChild(style);
  style.textContent += `
    button[data-ea-music-control] {
      position:fixed; left:max(16px,env(safe-area-inset-left,0px)); right:auto; bottom:calc(16px + env(safe-area-inset-bottom,0px));
      z-index:2147483001; width:44px; height:44px; box-sizing:border-box; padding:0; border-radius:50%;
      border:1px solid #c9b79f; background:#fffaf2; color:#653d47; box-shadow:0 3px 16px #0002; cursor:pointer;
    }
    button[data-ea-music-control]:not([hidden]) { display:grid; place-items:center; }
    button[data-ea-music-control][hidden], button[data-ea-adopted][hidden] { display:none!important; }
    button[data-ea-music-control][aria-pressed=true] { background:#653d47; color:#fff5df; border-color:#fff5df80; }
    button[data-ea-music-control] svg { pointer-events:none; }
    button[data-ea-music-control]:focus-visible { outline:2px solid currentColor; outline-offset:3px; }
  `;
  doc.documentElement.toggleAttribute('data-ea-music-suppressed', silent);
  doc.addEventListener('DOMContentLoaded', mount);
  doc.addEventListener('visibilitychange', visibility);
  doc.addEventListener('play', guardNativeMedia, true);
  onGesture(null, automaticGesture);
  root.addEventListener('pagehide', hide); root.addEventListener('pageshow', show);
  return Object.freeze({ configure, suppressesNative, registerNative, onGesture, onNativeGesture, setSuspended, pause, dispose });
});
