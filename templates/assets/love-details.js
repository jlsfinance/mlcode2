(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var preview = new URLSearchParams(window.EA_RENDER_QUERY || location.search).has('cardPreview');
  if (preview) return;
  var gardens = Array.from(document.querySelectorAll('[data-love-garden]')).filter(function (section) {
    return !section.closest('.film-hero, #home');
  });
  var moment = document.querySelector('.teddy-moment');
  var film = moment && moment.querySelector('video');
  var hug = moment && moment.querySelector('.teddy-hug');
  var motion = moment && moment.querySelector('.teddy-motion');
  var caption = moment && moment.querySelector('figcaption');
  var status = moment && moment.querySelector('.teddy-status');
  var choice = document.querySelector('.closing-buttons');
  var inView = false, paused = false, failed = false, burstTimer = 0;
  function words(node, key, fallback) {
    if (!node) return;
    node.dataset.story = key;
    node.textContent = window.ApologyExperience?.copy ? window.ApologyExperience.copy(key, fallback) : fallback;
    if (window.ApologyExperience?.bindStory) window.ApologyExperience.bindStory(node);
  }
  function balloon() {
    return '/wedding-invitations/uploads/apology-assets/pocketful/heart-balloon-rose.svg?v=light-red-1';
  }
  function random(min, max) { return min + Math.random() * (max - min); }
  function setFlight(image, index) {
    image.classList.add(index % 2 ? 'is-right' : 'is-left');
    image.style.setProperty('--float-top', ([18, 42, 65, 83][index] + random(-6, 6)).toFixed(2) + '%');
    image.style.setProperty('--float-width', random(74, 98).toFixed(1) + 'px');
    image.style.setProperty('--float-mobile-width', random(38, 46).toFixed(1) + 'px');
    image.style.setProperty('--float-edge', random(3, 7).toFixed(1) + 'px');
    image.style.setProperty('--float-time', random(8.5, 14).toFixed(2) + 's');
    image.style.setProperty('--float-delay', random(-15, 0).toFixed(2) + 's');
    // Each balloon follows its own irregular loop. Only transforms animate;
    // the copy stays clear and no layout is measured on animation frames.
    for (var step = 0; step < 5; step++) {
      image.style.setProperty('--x' + step, random(-9, 14).toFixed(1) + 'px');
      image.style.setProperty('--y' + step, random(-68, 68).toFixed(1) + 'px');
      image.style.setProperty('--r' + step, random(-13, 13).toFixed(1) + 'deg');
    }
  }

  gardens.forEach(function (section) {
    var air = document.createElement('div');
    air.className = 'love-air';
    air.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 4; i++) {
      var img = document.createElement('img');
      img.src = balloon();
      img.className = 'love-balloon';
      img.alt = '';
      img.width = 160;
      img.height = 260;
      img.draggable = false;
      img.decoding = 'async';
      setFlight(img, i);
      air.appendChild(img);
    }
    section.appendChild(air);
  });

  function blocked() {
    return document.hidden || preview || reduced.matches || document.documentElement.classList.contains('ap-opening-active');
  }
  function syncControl() {
    if (!motion) return;
    motion.hidden = reduced.matches || preview;
    motion.setAttribute('aria-pressed', String(paused));
    motion.setAttribute('aria-label', (paused ? 'Resume ' : 'Pause ') + (failed ? 'floating balloons' : 'the teddy animation and floating balloons'));
    motion.querySelector('span').textContent = paused ? 'Let it float again' : 'Pause the magic';
    motion.querySelector('path').setAttribute('d', paused ? 'm7 4 9 6-9 6Z' : 'M7 5v10M13 5v10');
  }
  function sync() {
    document.documentElement.classList.toggle('love-paused', blocked() || paused);
    syncControl();
    if (blocked() || paused || !inView) clearBurst();
    if (!film) return;
    moment.classList.toggle('is-still', reduced.matches || failed);
    if (blocked() || paused || !inView || failed) { film.pause(); return; }
    if (film.paused) {
      var playback = film.play();
      if (playback && playback.catch) playback.catch(function () {
        if (film.paused) moment.classList.remove('has-motion');
      });
    }
  }
  function clearBurst() {
    window.clearTimeout(burstTimer);
    document.documentElement.classList.remove('love-hug-active');
    var air = moment && moment.querySelector('.hug-air');
    if (air) air.remove();
  }
  function sendHug() {
    if (!moment) return;
    clearBurst();
    words(status, 'teddyHugResponse', 'A little hug, with all my heart. Take it whenever you feel ready.');
    words(caption, 'teddyHugCaption', 'Thoda sa paas. A whole lot of pyaar.');
    if (!blocked() && !paused && inView) {
      var air = document.createElement('div');
      air.className = 'hug-air';
      air.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 3; i++) {
        var img = document.createElement('img');
        img.src = balloon();
        img.alt = '';
        img.className = 'hug-balloon';
        img.style.setProperty('--hug-x', (25 + i * 25) + '%');
        img.style.setProperty('--hug-drift', ((i - 1) * 24) + 'px');
        img.style.setProperty('--hug-delay', (i % 3) * .13 + 's');
        img.style.setProperty('--hug-size', (30 + i % 3 * 8) + 'px');
        air.appendChild(img);
      }
      moment.appendChild(air);
      document.documentElement.classList.add('love-hug-active');
      burstTimer = window.setTimeout(clearBurst, 3800);
    }
    if (film && !failed && !blocked() && !paused) {
      try { film.currentTime = 0; } catch (_) { /* Initial video load. */ }
      sync();
    }
  }
  if ('IntersectionObserver' in window) {
    var gardensObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { entry.target.classList.toggle('love-in-view', entry.isIntersecting); });
    }, { threshold: 0 });
    gardens.forEach(function (section) { gardensObserver.observe(section); });
    if (moment) new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; sync(); }, { threshold: .12 }).observe(moment);
  } else {
    gardens.forEach(function (section) { section.classList.add('love-in-view'); });
    inView = true;
  }
  if (film) {
    film.addEventListener('playing', function () {
      if (blocked() || paused || !inView || failed) { film.pause(); return; }
      moment.classList.add('has-motion');
    });
    film.addEventListener('error', function () { failed = true; sync(); });
    var source = film.querySelector('source');
    if (source) source.addEventListener('error', function () { failed = true; sync(); });
    if (hug) hug.addEventListener('click', sendHug);
    if (motion) motion.addEventListener('click', function () {
      paused = !paused;
      clearBurst();
      sync();
    });
    if (choice) new MutationObserver(function () {
      clearBurst();
      if (choice.dataset.selected === 'time') words(caption, 'teddyWaitCaption', 'No hurry. Your hug can wait.');
      else words(caption, 'teddyCaption', 'Until the next real hug.');
    }).observe(choice, { attributes: true, attributeFilter: ['data-selected'] });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearBurst(); sync(); });
  document.addEventListener('apology:opened', sync);
  document.addEventListener('apology:opening-start', sync);
  reduced.addEventListener('change', function () { clearBurst(); sync(); });
  sync();
}());
