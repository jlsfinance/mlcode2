(function () {
  'use strict';
  var section = document.querySelector('.promise-ritual');
  if (!section) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var preview = new URLSearchParams(location.search).has('cardPreview');
  var visible = false;
  var pageActive = true;
  var objects = Array.from(section.querySelectorAll('[data-ritual-scene]')).map(function (scene) {
    return { scene: scene, film: scene.querySelector('[data-ritual-film]'), request: 0, pending: null };
  }).filter(function (object) { return object.film; });

  function available() {
    return visible && pageActive && !preview && !reduce.matches && !document.hidden &&
      !document.documentElement.classList.contains('ap-opening-active');
  }
  function canPlay(object) {
    return available() && !object.scene.classList.contains('is-unavailable');
  }
  function pause(object) {
    // Invalidate pending play callbacks before pausing; a late rejection must
    // not hide a newer, successful playback after the visitor returns.
    object.request += 1;
    object.pending = null;
    object.film.pause();
  }
  function play(object) {
    if (!canPlay(object) || object.pending !== null || !object.film.paused) return;
    var request = ++object.request;
    object.pending = request;
    function settled(failed) {
      if (request !== object.request) {
        if (!canPlay(object)) object.film.pause();
        return;
      }
      object.pending = null;
      if (!canPlay(object)) {
        pause(object);
      } else if (failed && object.film.paused) {
        object.scene.classList.add('is-playback-blocked');
      }
    }
    try {
      var playing = object.film.play();
      if (playing && typeof playing.then === 'function') {
        playing.then(function () { settled(false); }, function () { settled(true); });
      } else {
        settled(false);
      }
    } catch (ignore) {
      settled(true);
    }
  }
  function sync() {
    section.classList.toggle('is-in-view', available());
    objects.forEach(function (object) {
      if (canPlay(object)) play(object);
      else pause(object);
    });
  }

  objects.forEach(function (object) {
    var film = object.film;
    film.muted = true;
    film.defaultMuted = true;
    film.loop = true;
    film.playsInline = true;
    function ready() {
      if (!object.scene.classList.contains('is-unavailable')) object.scene.classList.add('is-ready');
    }
    function unavailable() {
      object.scene.classList.add('is-unavailable');
      object.scene.classList.remove('is-ready');
      pause(object);
    }
    film.addEventListener('loadeddata', ready);
    film.addEventListener('playing', function () {
      if (!canPlay(object)) pause(object);
      else {
        ready();
        object.scene.classList.remove('is-playback-blocked');
      }
    });
    film.addEventListener('error', unavailable);
    var source = film.querySelector('source');
    if (source) source.addEventListener('error', unavailable);
    if (film.error) unavailable();
    else if (film.readyState >= 2) ready();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      sync();
    // Any visible part starts all three loops, including a tall phone layout.
    }, { threshold: 0 }).observe(section);
  } else {
    visible = true;
  }
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('apology:opening-start', sync);
  document.addEventListener('apology:opened', sync);
  reduce.addEventListener('change', sync);
  window.addEventListener('pagehide', function () { pageActive = false; sync(); });
  window.addEventListener('pageshow', function () { pageActive = true; sync(); });
  sync();
})();
