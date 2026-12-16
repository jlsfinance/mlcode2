/* Native soundtrack playback for full demos and published guest pages. */
(function (root) {
  'use strict';
  var params = new URLSearchParams(root.EA_RENDER_QUERY || root.location.search);
  var documentURL = root.document.baseURI || root.location.href;
  var hasPublicProject = Object.prototype.hasOwnProperty.call(root, 'EA_PUBLIC_PROJECT');
  var enabled = root.EverafterTemplateMusic ? root.EverafterTemplateMusic.isFullDemo(params.toString(), documentURL, hasPublicProject) :
    params.get('demo') === '1' && !hasPublicProject && !params.has('public') &&
    !['silentPreview', 'cardPreview', 'staticPreview', 'builder', 'preview'].some(function (key) { return params.has(key); });
  var published = params.get('public') === '1' && root.EA_PUBLIC_PROJECT?.status === 'published' && Boolean(root.EA_PUBLIC_PROJECT.id) &&
    !['silentPreview', 'cardPreview', 'staticPreview', 'builder', 'preview'].some(function (key) { return params.has(key); });

  function attach(options) {
    if ((!enabled && !published) || options.enabled === false || root.EAMusic?.suppressesNative()) return null;
    var doc = root.document, wanted = true, pageHidden = false, destroyed = false, pending = false, fromGesture = false, request = 0;
    var started = !options.waitForGesture, suspended = false;
    function update() { if (options.onState) options.onState(options.isPlaying()); }
    function pause() { ++request; pending = false; options.pause(); update(); }
    function attempt(usingGesture) {
      if (destroyed || suspended || !wanted || pending || pageHidden || doc.hidden || root.EAMusic?.suppressesNative() || options.isPlaying()) return;
      if (usingGesture) started = true;
      if (!started) return;
      var current = ++request; pending = true; fromGesture = Boolean(usingGesture);
      // Call play synchronously: the retry can be inside a browser activation event.
      try {
        Promise.resolve(options.play()).then(function () {
          if (current !== request) { if (!wanted || suspended || destroyed || pageHidden || doc.hidden || root.EAMusic?.suppressesNative()) options.pause(); return; }
          pending = false;
          if (destroyed || !wanted || pageHidden || doc.hidden || root.EAMusic?.suppressesNative()) options.pause();
          update();
        }).catch(function () { if (current === request) { pending = false; update(); } });
      } catch (_) { pending = false; update(); }
    }
    function gesture(event) {
      if (!event.isTrusted || event.repeat || (options.control && options.control.contains(event.target))) return;
      if (published && options.retryPendingOnGesture && pending && wanted && !fromGesture) { ++request; pending = false; }
      attempt(true);
    }
    function visibility() { if (doc.hidden) pause(); else attempt(); }
    function hide() { pageHidden = true; pause(); }
    function show() { pageHidden = false; attempt(); }
    var unregisterMusic = root.EAMusic?.registerNative(function () { wanted = false; pause(); });
    var unregisterGesture = root.EAMusic?.onGesture?.(options.control, gesture);
    var gestures = unregisterGesture ? [] : ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'wheel', 'click', 'keydown'];
    gestures.forEach(function (event) { doc.addEventListener(event, gesture, { capture: true, passive: true }); });
    doc.addEventListener('visibilitychange', visibility);
    root.addEventListener('pagehide', hide);
    root.addEventListener('pageshow', show);
    attempt();
    return {
      // Explicit Play may need to replace a resume promise left pending by
      // autoplay policy. Keep the retry synchronous with the user's activation.
      play: function () {
        if (destroyed) return;
        ++request; pending = false; wanted = true; attempt(true);
      },
      toggle: function () {
        if (options.isPlaying() || pending && wanted) { wanted = false; pause(); }
        else { wanted = true; attempt(true); }
      },
      setSuspended: function (value) {
        if (suspended === value || destroyed) return;
        suspended = value;
        if (suspended) pause(); else attempt();
      },
      destroy: function () {
        if (unregisterMusic) unregisterMusic();
        if (unregisterGesture) unregisterGesture();
        destroyed = true; wanted = false; pause();
        gestures.forEach(function (event) { doc.removeEventListener(event, gesture, true); });
        doc.removeEventListener('visibilitychange', visibility);
        root.removeEventListener('pagehide', hide);
        root.removeEventListener('pageshow', show);
      }
    };
  }

  // Keep the template's own button, icon and toolbar for either soundtrack.
  // A scene may hide its toolbar until the portrait appears. Its first gesture
  // still needs to reach play() before the opening animation starts.
  function bindInvitation({ config, templateId, button, audio, volume, silent, signal, onState }) {
    const music = root.EAMusic;
    const native = !silent && config.music?.enabled !== false && !['off', 'upload'].includes(config.music?.source);
    music.configure(silent ? { music: { source: 'off' } } : config, {
      templateId, control: button, onState, autoplay: false
    });
    const player = native && attach({
      control: button, waitForGesture: true, onState,
      play() {
        if (!audio.getAttribute('src') && audio.dataset.fullSrc) audio.src = audio.dataset.fullSrc;
        audio.volume = volume;
        return audio.play();
      },
      pause() { audio.pause(); },
      isPlaying() { return !audio.paused; }
    });
    if (native || config.music?.source !== 'upload' || silent) button.hidden = !player;
    const toggle = () => player.toggle();
    if (player) button.addEventListener('click', toggle);
    let disposed = false;
    function sync({ paused }) {
      if (disposed || silent) return;
      if (player) player.setSuspended(Boolean(paused));
      else music.setSuspended(Boolean(paused));
    }
    function destroy() {
      if (disposed) return;
      disposed = true;
      button.removeEventListener('click', toggle);
      if (player) player.destroy();
      music.pause();
    }
    signal?.addEventListener('abort', destroy, { once: true });
    return { sync, destroy };
  }

  function installTrack(source) {
    if (!enabled || !source || root.EAMusic?.suppressesNative()) return null;
    var doc = root.document, audio = doc.createElement('audio'), control = doc.createElement('button');
    audio.src = root.EA_APP && root.EA_APP.path ? root.EA_APP.path(source) : source;
    audio.loop = true; audio.preload = 'none'; audio.volume = 0.45;
    control.type = 'button'; control.setAttribute('data-demo-music', '');
    control.style.cssText = 'position:fixed;left:max(14px,env(safe-area-inset-left,0px));right:auto;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147483000;min-height:44px;padding:10px 15px;border:1px solid #d9c5ad;border-radius:24px;background:#fbf6f1;color:#2a2520;font:500 13px/1.3 system-ui,sans-serif;box-shadow:0 2px 10px #0002;cursor:pointer;';
    function state() {
      var playing = !audio.paused;
      control.textContent = playing ? '♪ Pause music' : '♪ Play music';
      control.setAttribute('aria-label', playing ? 'Pause demo music' : 'Play demo music');
      control.setAttribute('aria-pressed', String(playing));
    }
    doc.body.appendChild(audio); doc.body.appendChild(control); state();
    ['play', 'pause', 'ended', 'error'].forEach(function (event) { audio.addEventListener(event, state); });
    var controller = attach({ control: control, play: function () { return audio.play(); }, pause: function () { audio.pause(); }, isPlaying: function () { return !audio.paused; }, onState: state });
    control.addEventListener('click', function () { controller.toggle(); });
    return controller;
  }
  root.EverafterDemoMusic = { enabled: enabled, attach, bindInvitation, installTrack };
})(window);
