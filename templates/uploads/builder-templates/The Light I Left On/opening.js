/* One invitation, one visible-time clock. This opening owns no shared modules. */
(function () {
  'use strict';

  function initialize() {
    var body = document.body;
    var trigger = document.querySelector('[data-door-trigger]');
    var room = document.querySelector('main[data-room]');
    if (!body || !trigger || !room) return;

    var skipButton = document.querySelector('[data-skip]');
    var replayButton = document.querySelector('[data-replay]');
    var soundButton = document.querySelector('[data-sound]');
    var status = document.querySelector('[data-status]');
    var title = document.querySelector('h1[data-reveal-title]');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var state = 'idle';
    var running = false;
    var elapsed = 0;
    var lastTime = null;
    var frame = 0;
    var generation = 0;
    var leaving = false;
    var duration = 9200;
    var names = { to: 'Aanya', from: 'Rohan' };
    var soundEnabled = false;
    var audio = null;
    var soundNodes = new Set();
    var heardCues = new Set();
    var cues = [240, 610, 7750];
    var messages = {
      idle: 'Tap the knocker. In your own time.',
      knocking: 'A gentle knock.',
      listening: 'A little warmth, finding its way to you.',
      unlatching: 'There is room for you here.',
      opening: 'Come in, just as you are.',
      entering: 'A softer place to begin.',
      revealed: 'You are here. Take your time.'
    };

    function clamp(value) { return Math.max(0, Math.min(1, value)); }
    function ease(value) { value = clamp(value); return value * value * (3 - 2 * value); }
    function progress(time, start, end) { return ease((time - start) / (end - start)); }
    function hidden() { return leaving || document.hidden || document.visibilityState === 'hidden'; }
    function focus(node) {
      if (!node) return;
      try { node.focus({ preventScroll: true }); } catch (_) { node.focus(); }
    }
    function emit(name, reason) {
      document.dispatchEvent(new CustomEvent(name, { detail: { state: state, reason: reason } }));
    }
    function setState(next) {
      state = next;
      if (body.dataset.state !== next) body.dataset.state = next;
      if (status && status.textContent !== messages[next]) status.textContent = messages[next];
    }
    function safeName(value, fallback) {
      if (typeof value !== 'string') return fallback;
      var result = value.trim();
      return result || fallback;
    }
    function configure(value) {
      value = value && typeof value === 'object' ? value : {};
      names.to = safeName(value.to, names.to);
      names.from = safeName(value.from, names.from);
      document.querySelectorAll('[data-to]').forEach(function (node) { node.textContent = names.to; });
      document.querySelectorAll('[data-from]').forEach(function (node) { node.textContent = names.from; });
      body.classList.toggle('has-long-name', Array.from(names.to).length > 24);
      return { to: names.to, from: names.from };
    }

    function setVariable(name, value, unit) {
      body.style.setProperty(name, value.toFixed(4) + (unit || ''));
    }
    function knocker(time, start) {
      var local = time - start;
      if (local < 0 || local > 320) return 0;
      if (local < 170) return -32 * ease(local / 170);
      if (local < 240) return -32 * (1 - ease((local - 170) / 70));
      return -6 * Math.sin(Math.PI * (local - 240) / 80);
    }
    function recoil(time, contact) {
      var local = time - contact;
      return local < 0 || local > 150 ? 0 : 1.25 * Math.exp(-local / 55) * Math.sin(local / 12);
    }
    function paint(time) {
      var door = 4 * progress(time, 2600, 3350) + 103 * progress(time, 3350, 6200);
      setVariable('--door-angle', door, 'deg');
      setVariable('--knock-angle', knocker(time, 0) + knocker(time, 370), 'deg');
      setVariable('--door-recoil', recoil(time, 240) + recoil(time, 610), 'px');
      setVariable('--warmth', 0.12 + 0.88 * progress(time, 900, 2600));
      setVariable('--latch-angle', -24 * progress(time, 2600, 3350), 'deg');
      setVariable('--approach', progress(time, 6200, duration));
      setVariable('--intro-opacity', 1 - progress(time, 2100, 3900));
      setVariable('--room-brightness', 0.58 + 0.42 * progress(time, 3350, 6200));
    }
    function phase(time) {
      if (time < 900) return 'knocking';
      if (time < 2600) return 'listening';
      if (time < 3350) return 'unlatching';
      if (time < 6200) return 'opening';
      if (time < duration) return 'entering';
      return 'revealed';
    }

    // Sound is optional, quiet, and created only by the sound control's gesture.
    function renderSound() {
      if (!soundButton) return;
      soundButton.setAttribute('aria-pressed', String(soundEnabled));
      soundButton.setAttribute('aria-label', soundEnabled ? 'Turn off opening sounds' : 'Turn on opening sounds');
      soundButton.dataset.sound = soundEnabled ? 'on' : 'off';
      var label = soundButton.querySelector('[data-sound-label]');
      if (label) label.textContent = soundEnabled ? 'Sound on' : 'Sound off';
    }
    function stopSounds() {
      soundNodes.forEach(function (voice) {
        try { voice.source.stop(); } catch (_) {}
        try { voice.source.disconnect(); voice.gain.disconnect(); } catch (_) {}
      });
      soundNodes.clear();
    }
    function tone(frequency, length, level, type, delay) {
      if (!audio || !soundEnabled || hidden() || audio.state !== 'running') return;
      try {
        var source = audio.createOscillator();
        var gain = audio.createGain();
        var at = audio.currentTime + (delay || 0);
        source.type = type;
        source.frequency.setValueAtTime(frequency, at);
        if (type === 'triangle') source.frequency.exponentialRampToValueAtTime(frequency * 0.57, at + length);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(level, at + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
        source.connect(gain);
        gain.connect(audio.destination);
        var voice = { source: source, gain: gain };
        soundNodes.add(voice);
        source.onended = function () {
          soundNodes.delete(voice);
          source.disconnect();
          gain.disconnect();
        };
        source.start(at);
        source.stop(at + length + 0.02);
      } catch (_) { /* An optional sound must never interrupt the door. */ }
    }
    function playCue(index) {
      if (index < 2) {
        tone(190, 0.11, 0.045, 'triangle');
        tone(335, 0.075, 0.017, 'triangle');
      } else {
        tone(523.25, 0.72, 0.018, 'sine');
        tone(659.25, 0.9, 0.012, 'sine', 0.12);
      }
    }
    function cueSounds(time) {
      cues.forEach(function (at, index) {
        if (time >= at && !heardCues.has(index)) {
          heardCues.add(index);
          playCue(index);
        }
      });
    }
    function resumeAudio() {
      if (!audio || !soundEnabled || hidden() || audio.state !== 'suspended') return;
      try {
        var result = audio.resume();
        if (result && result.catch) result.catch(function () {});
      } catch (_) {}
    }

    function cancelClock() {
      generation++;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
    }
    function complete(reason) {
      if (state === 'revealed') return;
      cancelClock();
      running = false;
      elapsed = duration;
      stopSounds();
      paint(duration);
      setState('revealed');
      trigger.disabled = true;
      room.inert = false;
      room.removeAttribute('aria-hidden');
      if (skipButton) skipButton.hidden = true;
      if (replayButton) replayButton.hidden = false;
      if (title) {
        if (!title.hasAttribute('tabindex')) title.setAttribute('tabindex', '-1');
        focus(title);
      }
      emit('light-opening:complete', reason);
    }
    function advance(now) {
      if (lastTime !== null) elapsed = Math.min(duration, elapsed + Math.max(0, now - lastTime));
      lastTime = now;
      if (elapsed >= duration) { complete('finished'); return; }
      setState(phase(elapsed));
      paint(elapsed);
      cueSounds(elapsed);
    }
    function schedule() {
      if (!running || hidden() || frame) return;
      if (lastTime === null) lastTime = performance.now();
      var activeGeneration = generation;
      frame = requestAnimationFrame(function (time) {
        if (activeGeneration !== generation) return;
        frame = 0;
        if (!running || hidden()) { lastTime = null; return; }
        advance(time);
        schedule();
      });
    }
    function pauseClock() {
      // Account for the visible fraction since the last frame before pausing.
      if (running && lastTime !== null) advance(performance.now());
      cancelClock();
      stopSounds();
    }
    function start() {
      if (state !== 'idle' || running) return;
      running = true;
      elapsed = 0;
      heardCues.clear();
      trigger.disabled = true;
      setState('knocking');
      paint(0);
      emit('light-opening:start', 'knock');
      if (reduced.matches) { complete('reduced-motion'); return; }
      focus(skipButton);
      resumeAudio();
      schedule();
    }
    function skip() { complete('skipped'); }
    function reset(restoreFocus) {
      cancelClock();
      stopSounds();
      running = false;
      elapsed = 0;
      heardCues.clear();
      paint(0);
      setState('idle');
      room.inert = true;
      room.setAttribute('aria-hidden', 'true');
      trigger.disabled = false;
      if (skipButton) skipButton.hidden = false;
      if (replayButton) replayButton.hidden = true;
      if (restoreFocus) focus(trigger);
    }
    function replay() { reset(true); }

    trigger.addEventListener('click', start);
    if (skipButton) skipButton.addEventListener('click', skip);
    if (replayButton) replayButton.addEventListener('click', replay);
    if (status) {
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      status.setAttribute('aria-atomic', 'true');
    }
    if (soundButton) soundButton.addEventListener('click', function () {
      if (soundEnabled) {
        soundEnabled = false;
        stopSounds();
      } else {
        var AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) {
          soundButton.disabled = true;
          soundButton.setAttribute('aria-label', 'Opening sounds are unavailable in this browser');
          return;
        }
        try {
          if (!audio) audio = new AudioContext();
          soundEnabled = true;
          resumeAudio();
        } catch (_) { soundEnabled = false; }
      }
      renderSound();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && state !== 'revealed') {
        event.preventDefault();
        skip();
      }
    });
    document.addEventListener('visibilitychange', function () {
      if (hidden()) pauseClock();
      else { resumeAudio(); schedule(); }
    });
    window.addEventListener('pagehide', function () {
      leaving = true;
      pauseClock();
      if (audio && audio.state === 'running') {
        try {
          var result = audio.suspend();
          if (result && result.catch) result.catch(function () {});
        } catch (_) {}
      }
    });
    window.addEventListener('pageshow', function () {
      leaving = false;
      resumeAudio();
      schedule();
    });
    function motionChange() {
      if (reduced.matches && running) complete('reduced-motion');
    }
    if (reduced.addEventListener) reduced.addEventListener('change', motionChange);
    else if (reduced.addListener) reduced.addListener(motionChange);

    var params = new URLSearchParams(location.search);
    configure({ to: params.get('to'), from: params.get('from') });
    renderSound();
    reset(false);
    window.LightOpening = { replay: replay, skip: skip, getState: function () { return state; }, configure: configure };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
}());
