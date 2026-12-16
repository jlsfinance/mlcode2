/* Uploaded stills become a quiet film, without changing the template's story. */
(function () {
  'use strict';
  var controllers = new Map();
  var photos = [];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);

  function attach(video, options) {
    if (!video) return null;
    if (controllers.has(video)) return controllers.get(video);
    options = options || {};
    var opening = Boolean(options.opening);
    var requested = !opening, inView = true, layer = null, animations = [];
    var signature = '', generation = 0, disposed = false, pending = [];
    var observer;
    function eligible() {
      if (disposed || !requested || document.hidden || !inView || reduced.matches || params.has('cardPreview')) return false;
      if (opening) {
        var scene = video.closest('.ap-opening');
        return Boolean(scene && scene.dataset.stage === 'film');
      }
      return !document.documentElement.classList.contains('ap-opening-active');
    }
    function sync() {
      var running = eligible();
      if (layer) {
        video.pause();
        animations.forEach(function (animation) { if (running) animation.play(); else animation.pause(); });
      } else if (opening) {
        if (running) video.play().catch(function () { /* Keep the original poster if playback fails. */ });
        else video.pause();
      }
    }
    function resetAnimations() {
      animations.forEach(function (animation) { animation.cancel(); });
      animations = [];
    }
    function animate() {
      resetAnimations();
      if (!layer) return;
      var frames = Array.from(layer.children);
      frames.forEach(function (frame, index) { frame.style.opacity = index ? '0' : '1'; });
      if (reduced.matches || params.has('cardPreview') || typeof frames[0]?.animate !== 'function') return;
      var hold = opening ? 2200 : 6000, fade = opening ? 600 : 1200;
      var cycle = frames.length * hold;
      frames.forEach(function (frame, index) {
        var image = frame.querySelector('img');
        if (frames.length === 1) {
          var single = image.animate([{ transform:'scale(1.01)' }, { transform:'scale(1.1)' }], { duration:18000, iterations:Infinity, direction:'alternate', easing:'ease-in-out' });
          single.pause(); single.currentTime = 0; animations.push(single); return;
        }
        var opacity = frame.animate([
          { opacity:0, offset:0 }, { opacity:1, offset:fade / cycle },
          { opacity:1, offset:hold / cycle }, { opacity:0, offset:(hold + fade) / cycle },
          { opacity:0, offset:1 }
        ], { duration:cycle, iterations:Infinity, easing:'linear' });
        var start = index % 2 ? 'scale(1.11)' : 'scale(1.01)';
        var end = index % 2 ? 'scale(1.01)' : 'scale(1.11)';
        var zoom = image.animate([{ transform:start, offset:0 }, { transform:end, offset:(hold + fade) / cycle }, { transform:end, offset:1 }], { duration:cycle, iterations:Infinity, easing:'linear' });
        [opacity, zoom].forEach(function (animation) {
          animation.pause(); animation.currentTime = cycle - index * hold + fade; animations.push(animation);
        });
      });
      sync();
    }
    function clearPending() { pending.splice(0).forEach(function (cancel) { cancel(); }); }
    function notify() { document.dispatchEvent(new CustomEvent('apology:photo-film-change')); }
    function restore() {
      resetAnimations();
      if (layer) layer.remove();
      layer = null; delete video.dataset.photoFilmActive;
      notify(); sync();
    }
    function update(items) {
      var sources = (items || []).filter(function (photo) { return photo && typeof photo.src === 'string' && photo.src; }).slice(0, 20).map(function (photo) { return photo.src; });
      var nextSignature = JSON.stringify(sources);
      if (disposed || nextSignature === signature) return;
      signature = nextSignature;
      var ticket = ++generation;
      clearPending();
      if (!sources.length) { restore(); return; }
      // Keep the current film visible until the replacements have decoded.
      Promise.all(sources.map(function (src) {
        return new Promise(function (resolve) {
          var image = new Image(), settled = false, timeout;
          function done(ok) {
            if (settled) return;
            settled = true; clearTimeout(timeout); image.onload = image.onerror = null;
            resolve(ok ? image : null);
          }
          image.alt = ''; image.decoding = 'async';
          image.onload = function () { done(image.naturalWidth > 0); };
          image.onerror = function () { done(false); };
          pending.push(function () { done(false); });
          timeout = setTimeout(function () { done(false); }, 12000);
          image.src = src;
          if (image.complete) done(image.naturalWidth > 0);
        });
      })).then(function (loaded) {
        if (disposed || ticket !== generation) return;
        pending = [];
        loaded = loaded.filter(Boolean);
        if (!loaded.length) { restore(); return; }
        var next = document.createElement('div');
        next.className = 'ap-photo-film'; next.setAttribute('aria-hidden', 'true');
        loaded.forEach(function (image) {
          var frame = document.createElement('div'); frame.className = 'ap-photo-film-frame'; frame.appendChild(image); next.appendChild(frame);
        });
        resetAnimations();
        if (layer) layer.remove();
        layer = next; video.insertAdjacentElement('afterend', layer);
        video.dataset.photoFilmActive = 'true'; video.pause();
        animate(); notify();
      });
    }
    var controller = {
      update:update,
      play:function () {
        requested = true; sync();
        // The user's opening gesture may prime a muted native film before its
        // reveal; background tabs and reduced-motion views never start it.
        var scene = opening && video.closest('.ap-opening');
        var priming = scene && scene.dataset.stage === 'unwrapping' && !document.hidden && !reduced.matches && !params.has('cardPreview');
        return layer || (!eligible() && !priming) ? Promise.resolve() : video.play();
      },
      pause:function () { requested = false; video.pause(); sync(); },
      restart:function () { try { video.currentTime = 0; } catch (_) {} animate(); },
      dispose:function () {
        if (disposed) return;
        disposed = true; generation++; clearPending(); resetAnimations();
        if (layer) layer.remove(); layer = null;
        delete video.dataset.photoFilmActive;
        if (observer) observer.disconnect();
        document.removeEventListener('visibilitychange', sync);
        document.removeEventListener('apology:opening-start', sync);
        document.removeEventListener('apology:opened', sync);
        reduced.removeEventListener?.('change', motionChanged);
        controllers.delete(video);
      }
    };
    if (!opening && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; sync(); }, { threshold:.01 });
      observer.observe(video.closest('#home') || video);
    }
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('apology:opening-start', sync);
    document.addEventListener('apology:opened', sync);
    function motionChanged() { animate(); sync(); }
    reduced.addEventListener?.('change', motionChanged);
    controllers.set(video, controller); update(photos);
    return controller;
  }
  document.addEventListener('apology:config', function (event) {
    photos = Array.isArray(event.detail?.filmPhotos) ? event.detail.filmPhotos : [];
    attach(document.querySelector('video.hero-film'));
    controllers.forEach(function (controller) { controller.update(photos); });
  });
  window.ApologyPhotoFilm = { attach:attach };
})();
