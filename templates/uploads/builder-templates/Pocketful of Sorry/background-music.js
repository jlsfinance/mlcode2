(function () {
  'use strict';
  var audio = document.getElementById('pocketful-music');
  var button = document.querySelector('.pocketful-sound');
  if (!audio || !button) return;
  var params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  var preview = ['cardPreview', 'silentPreview', 'builder', 'preview'].some(function (key) { return params.has(key); });
  var fullDemo = Boolean(window.EverafterDemoMusic?.enabled), demoMusic = null;
  var started = false, enabled = true, leaving = false;
  var failed = false, needsGesture = false, pending = false, request = 0;
  audio.volume = .18;
  audio.loop = true;
  if (button.dataset.eaAdopted === undefined) button.hidden = preview;
  if (fullDemo) button.style.zIndex = '2147483001';

  function canPlay() {
    return started && enabled && !preview && !window.EAMusic?.suppressesNative() && !document.hidden && !leaving && !failed && !needsGesture;
  }
  function render() {
    if (button.dataset.eaAdopted !== undefined) return;
    button.hidden = preview || Boolean(window.EAMusic?.suppressesNative());
    var audible = !audio.paused && canPlay();
    button.dataset.sound = audible ? 'on' : 'off';
    button.setAttribute('aria-pressed', String(audible));
    button.setAttribute('aria-label', audible ? 'Turn off background music' : 'Turn on background music');
    var label = button.querySelector('span');
    var storyKey = audible ? 'soundOnLabel' : 'soundOffLabel';
    var fallback = audible ? 'Sound on' : 'Sound off';
    const text = window.ApologyExperience?.copy ? window.ApologyExperience.copy(storyKey, fallback) : fallback;
    if (label.dataset.story !== storyKey) label.dataset.story = storyKey;
    // Both the play promise and the media event report the same change.
    // Preserve any word formatting applied between those notifications.
    if (label.textContent !== text) label.textContent = text;
    if (window.ApologyExperience?.bindStory) window.ApologyExperience.bindStory(label);
  }
  function stop() {
    request++;
    pending = false;
    audio.pause();
    render();
  }
  function sync() {
    if (!canPlay()) { stop(); return; }
    if (!audio.paused || pending) { render(); return; }
    var attempt = ++request;
    pending = true;
    var playing = audio.play();
    if (playing && playing.then) playing.then(function () {
      if (attempt !== request) return;
      pending = false;
      if (!canPlay()) stop();
      else render();
    }).catch(function () {
      if (attempt !== request) return;
      pending = false;
      needsGesture = true;
      render();
    });
    else { pending = false; render(); }
  }
  function unlock(event) {
    if (fullDemo || !event.isTrusted || preview || window.EAMusic?.suppressesNative() || button.contains(event.target)) return;
    if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ' &&
        !(event.target.closest('[data-opening-trigger]') && (event.key === 'ArrowRight' || event.key === 'End'))) return;
    if (event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    var opening = document.documentElement.classList.contains('ap-opening-active');
    if (opening && !event.target.closest('[data-opening-trigger],.ap-opening-skip')) return;
    if (!opening && !event.target.closest('main,footer')) return;
    started = true;
    needsGesture = false;
    sync();
  }
  if (!fullDemo && window.EAMusic?.onNativeGesture) {
    window.EAMusic.onNativeGesture(button, function () {
      if (!enabled || failed || (!audio.paused && !needsGesture)) return;
      started = true;
      needsGesture = false;
      sync();
    });
  } else if (!fullDemo) {
    document.addEventListener('pointerdown', unlock, { capture: true });
    document.addEventListener('click', unlock, { capture: true });
    document.addEventListener('keydown', unlock, { capture: true });
  }
  button.addEventListener('click', function () {
    if (preview || window.EAMusic?.suppressesNative()) return;
    if (demoMusic) { demoMusic.toggle(); return; }
    if (!started || !enabled || failed || needsGesture) {
      started = true;
      enabled = true;
      needsGesture = false;
      if (failed) { failed = false; audio.load(); }
    } else { enabled = false; }
    sync();
  });
  audio.addEventListener('playing', function () {
    if (!canPlay()) stop();
    else render();
  });
  audio.addEventListener('pause', render);
  audio.addEventListener('error', function () { failed = true; stop(); });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('apology:config', render);
  window.addEventListener('pagehide', function () { leaving = true; stop(); });
  window.addEventListener('pageshow', function () { leaving = false; sync(); });
  window.EAMusic?.registerNative(stop);
  if (fullDemo) demoMusic = window.EverafterDemoMusic.attach({
    control: button,
    play: function () { started = true; enabled = true; failed = false; needsGesture = false; return audio.play(); },
    pause: function () { enabled = false; stop(); },
    isPlaying: function () { return !audio.paused; }, onState: render
  });
  render();
}());
