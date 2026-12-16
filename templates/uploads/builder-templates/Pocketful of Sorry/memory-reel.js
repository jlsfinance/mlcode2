/* A small local reel: no network, library, or timers running off screen. */
(function () {
  'use strict';
  var scene = document.querySelector('.memory-reel');
  if (!scene) return;
  var rail = scene.querySelector('.memory-film-window');
  var track = scene.querySelector('.memory-film-track');
  var originals = scene.querySelector('.memory-film-group');
  if (!originals?.querySelector('.memory-frame')) return;
  var toggle = scene.querySelector('.reel-play');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var card = new URLSearchParams(location.search).has('cardPreview');
  var paused = !!toggle && (reduce.matches || card);
  var visible = !('IntersectionObserver' in window), dragging = false;
  var frame = 0, previousTime = 0, offset = 0, circumference = 1;
  var lastPointerX = 0, manualDistance = 0, pointer = null;

  function draw() {
    var wrapped = ((offset % circumference) + circumference) % circumference;
    track.style.transform = 'translate3d(' + (-wrapped).toFixed(2) + 'px,0,0)';
    scene.style.setProperty('--spool-turn', ((offset * .72) % 360).toFixed(2) + 'deg');
  }
  function allowed() {
    return visible && !document.hidden && !card && !dragging && !document.documentElement.classList.contains('ap-opening-active');
  }
  function running() { return allowed() && !paused && !reduce.matches; }
  function tick(time) {
    frame = 0;
    var elapsed = previousTime ? Math.min(time - previousTime, 40) : 0;
    previousTime = time;
    if (running()) offset += elapsed * .017;
    if (Math.abs(manualDistance) > .1 && allowed()) {
      var step = reduce.matches ? manualDistance : manualDistance * Math.min(1, elapsed / 85);
      offset += step;
      manualDistance -= step;
    }
    draw();
    if (running() || (Math.abs(manualDistance) > .1 && allowed())) frame = requestAnimationFrame(tick);
    else previousTime = 0;
  }
  function sync() {
    scene.classList.toggle('is-playing', running());
    scene.classList.toggle('is-paused', paused || reduce.matches || card);
    if (toggle) {
      if (reduce.matches || card) toggle.removeAttribute('aria-pressed');
      else toggle.setAttribute('aria-pressed', String(paused));
      toggle.setAttribute('aria-label', reduce.matches || card ? 'Show the next memory' : 'Pause automatic memory playback');
      toggle.querySelector('span').textContent = reduce.matches || card ? 'See the next memory' : (paused ? 'Play the good bits' : 'Pause the good bits');
    }
    if (running() || (Math.abs(manualDistance) > .1 && allowed())) {
      if (!frame) { previousTime = 0; frame = requestAnimationFrame(tick); }
    } else { cancelAnimationFrame(frame); frame = 0; previousTime = 0; }
  }
  function measure() { circumference = Math.max(1, originals.getBoundingClientRect().width); draw(); }
  function loadPhotos() {
    // Transformed, offscreen film frames can remain lazy indefinitely. Fetch all
    // four sources when this scene enters; copies reuse those same cached files.
    scene.querySelectorAll('.memory-frame img').forEach(function (image) {
      image.loading = 'eager';
      image.decoding = 'async';
    });
  }
  function copyPhotos() {
    // Only clone the already normalized DOM. Caption text stays plain text.
    track.querySelectorAll('[data-reel-copy]').forEach(function (copy) { copy.remove(); });
    // Two copies cover wide viewports even while the first group exits.
    for (var i = 0; i < 2; i++) {
      var clone = originals.cloneNode(true);
      clone.setAttribute('data-reel-copy', '');
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('[data-photo]').forEach(function (image) { image.removeAttribute('data-photo'); image.alt = ''; });
      clone.querySelectorAll('[data-caption]').forEach(function (caption) { caption.removeAttribute('data-caption'); });
      track.appendChild(clone);
    }
    measure();
    if (visible) loadPhotos();
  }
  if (toggle) toggle.addEventListener('click', function () {
    if (reduce.matches || card) {
      // A deliberate press still gives access to the next memory without autoplay.
      move(1);
      return;
    }
    paused = !paused;
    sync();
  });
  function move(direction) {
    var photo = originals.querySelector('.memory-frame');
    var gap = parseFloat(getComputedStyle(originals).columnGap) || 0;
    paused = !!toggle;
    var distance = direction * (photo.getBoundingClientRect().width + gap);
    if (reduce.matches || card) { offset += distance; draw(); }
    else manualDistance += distance;
    sync();
  }
  scene.querySelectorAll('[data-reel-step]').forEach(function (button) {
    button.addEventListener('click', function () { move(Number(button.dataset.reelStep)); });
  });
  rail.addEventListener('pointerdown', function (event) {
    if (event.button !== 0 || event.isPrimary === false) return;
    // Wait for horizontal intent. Scrolling past a photo must not pause it.
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    lastPointerX = event.clientX;
  });
  rail.addEventListener('pointermove', function (event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (!dragging) {
      var dx = Math.abs(event.clientX - pointer.x), dy = Math.abs(event.clientY - pointer.y);
      if (dy > 9 && dy > dx) { pointer = null; return; }
      if (dx < 7 || dx <= dy * 1.15) return;
      dragging = true; manualDistance = 0; paused = !!toggle;
      rail.classList.add('is-dragging');
      rail.setPointerCapture(event.pointerId);
      sync();
    }
    offset += lastPointerX - event.clientX;
    lastPointerX = event.clientX;
    draw();
  });
  function release() { pointer = null; dragging = false; rail.classList.remove('is-dragging'); sync(); }
  rail.addEventListener('pointerup', release);
  rail.addEventListener('pointercancel', release);
  rail.addEventListener('lostpointercapture', release);
  rail.addEventListener('dragstart', function (event) { event.preventDefault(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) loadPhotos();
      sync();
    }, { threshold: .08 }).observe(scene);
  }
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(originals);
  else window.addEventListener('resize', measure, { passive: true });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('apology:opening-start', sync);
  document.addEventListener('apology:opened', sync);
  document.addEventListener('apology:config', copyPhotos);
  reduce.addEventListener('change', function () { paused = !!toggle && (reduce.matches || paused); manualDistance = 0; sync(); });
  copyPhotos();
  sync();
})();
