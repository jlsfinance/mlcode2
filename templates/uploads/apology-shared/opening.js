/* Gesture → tactile opening → film → website. Shared by the three new designs. */
(function () {
  'use strict';
  var options, overlay, replay, trigger, film, pageFilm, photoFilm, state = 'closed';
  var progress = 0, dragging = null, suppressClick = false, timers = [], inertNodes = [];
  var celebrationCleanup = null;
  var interactionHandle = null;
  var demoSoundHome = null;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  var smallPreview = params.has('cardPreview');
  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function clearInteraction() {
    var active = interactionHandle;
    interactionHandle = null;
    if (active && typeof active.dispose === 'function') {
      try { active.dispose(); } catch (_) { /* A custom opening cannot block Skip. */ }
    }
  }
  function clearCelebration(keepFrame) {
    var cleanup = celebrationCleanup;
    celebrationCleanup = null;
    if (cleanup) {
      try { cleanup(keepFrame); } catch (_) { /* An effect cannot prevent the page reveal. */ }
    }
  }
  function config() {
    try { return window.ApologyExperience.getConfig(); } catch (_) { return window.AP_DEFAULTS || {}; }
  }
  function playFilm(restart) {
    if (photoFilm) {
      if (restart) photoFilm.restart();
      return photoFilm.play();
    }
    if (restart) { try { film.currentTime = 0; } catch (_) {} }
    return film.play();
  }
  function pauseFilm() { if (photoFilm) photoFilm.pause(); else film.pause(); }
  function name(node, value) { if (node) node.textContent = typeof value === 'string' ? value : ''; }
  function words(key, fallback) { return window.ApologyExperience.copy(key, fallback); }
  function bindWords(node) { if (node) window.ApologyExperience.bindStory(node); }
  function label(node, key, fallback) {
    if (!node) return;
    node.dataset.story = key;
    node.textContent = words(key, fallback);
    bindWords(node);
  }
  function names() {
    bindWords(replay);
    if (!overlay) return;
    var c = config();
    overlay.querySelectorAll('[data-opening-to]').forEach(function (node) { name(node, c.to); });
    overlay.querySelectorAll('[data-opening-from]').forEach(function (node) { name(node, c.from); });
    overlay.querySelectorAll('[data-opening-photo]').forEach(function (node) {
      var photo = c.photos && c.photos[Number(node.dataset.openingPhoto)];
      if (photo && photo.src) {node.src = photo.src;node.hidden=false;}
      else {node.removeAttribute('src');node.hidden=true;}
    });
    bindWords(overlay);
  }
  function setProgress(value) {
    progress = Math.max(0, Math.min(1, value));
    overlay.style.setProperty('--progress', progress.toFixed(3));
    overlay.dataset.dragging = dragging ? 'true' : 'false';
    trigger.setAttribute('aria-label', options.triggerAriaLabel || words('openingActionLabel', options.actionLabel) + '. Pull right, tap, or press Enter to open.');
  }
  function dockDemoSound() {
    const published = window.EA_PUBLIC_PROJECT?.status === 'published';
    if (!window.EverafterDemoMusic?.enabled && !published) return;
    var control = document.querySelector('[data-ea-music-control]:not([hidden])') ||
      document.querySelector('.pocketful-sound');
    if (!control || !control.parentNode) return;
    // Keep the active mute control inside the modal while the page is inert.
    // Move the original button so its player, listeners and mute state survive.
    demoSoundHome = { control: control, parent: control.parentNode, next: control.nextSibling };
    overlay.appendChild(control);
  }
  function restoreDemoSound() {
    if (!demoSoundHome) return;
    var home = demoSoundHome;
    demoSoundHome = null;
    var parent = home.parent.isConnected === false ? document.body : home.parent;
    parent.insertBefore(home.control, home.next && home.next.parentNode === parent ? home.next : null);
  }
  function lock() {
    inertNodes = Array.from(document.body.children).filter(function (node) {
      return node !== overlay && !/^(SCRIPT|STYLE|LINK)$/.test(node.tagName);
    }).map(function (node) { var old = node.inert; node.inert = true; return [node, old]; });
    document.documentElement.classList.add('ap-opening-active');
    document.documentElement.classList.remove('ap-opening-pending', 'ap-site-enter');
    document.querySelectorAll('video[data-ambient-video]').forEach(function (v) { v.pause(); });
    document.dispatchEvent(new CustomEvent('apology:opening-start'));
  }
  function finish() {
    if (!overlay || state === 'leaving' || state === 'closed') return;
    if (state !== 'film') overlay.classList.add('ap-skip-film');
    clearTimers();
    state = 'leaving';
    overlay.dataset.stage = state;
    overlay.dataset.dragging = 'false';
    // Stop callbacks now; retain the last visual frame through the overlay fade.
    clearCelebration(true);
    clearInteraction();
    if (!pageFilm || reduced.matches) pauseFilm();
    else if (!reduced.matches) {
      // The film belongs to the hero. Start its first shot as the parcel reveals it.
      playFilm(true).catch(function () { /* Keep the hero poster if playback is unavailable. */ });
    }
    document.documentElement.classList.add('ap-site-enter');
    var done = function () {
      if (!pageFilm && photoFilm) { photoFilm.dispose(); photoFilm = null; }
      restoreDemoSound();
      overlay.remove(); overlay = null; state = 'closed';
      inertNodes.forEach(function (item) { item[0].inert = item[1]; }); inertNodes = [];
      document.documentElement.classList.remove('ap-opening-active', 'ap-opening-pending');
      if (replay) replay.hidden = false;
      document.dispatchEvent(new CustomEvent('apology:opened'));
      var heading = document.querySelector('main h1');
      if (heading) {
        var previous = heading.getAttribute('tabindex');
        heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true });
        heading.addEventListener('blur', function restore() {
          if (previous === null) heading.removeAttribute('tabindex'); else heading.setAttribute('tabindex', previous);
        }, { once: true });
      }
    };
    later(done, reduced.matches ? 80 : 1000);
  }
  function startFilm() {
    if (state !== 'unwrapping') return;
    state = 'film'; overlay.dataset.stage = state;
    label(overlay.querySelector('.ap-opening-skip'), 'filmSkipLabel', 'Skip film \u2197');
    label(overlay.querySelector('.ap-opening-status'), 'openingFilmStatus', 'Opening your little world.');
    playFilm(true).catch(function () { if (overlay) overlay.classList.add('ap-film-fallback'); });
    // This bound also covers unsupported codecs, stalled media, and lost connectivity.
    var hasPersonalFilm = (config().filmPhotos || []).some(function (photo) { return Boolean(photo.src); });
    later(finish, film.error && !hasPersonalFilm ? 3400 : 7200);
    later(function () { if (overlay && state === 'film') overlay.dataset.beat = '2'; }, 3100);
  }
  function celebrate() {
    if (!overlay || state !== 'unwrapping') return;
    if (typeof options.celebration !== 'function') { finish(); return; }
    var scene = overlay;
    state = 'celebrating';
    scene.dataset.stage = state;
    label(scene.querySelector('.ap-opening-skip'), 'celebrationSkipLabel', 'Skip celebration \u2197');
    label(scene.querySelector('.ap-opening-status'), 'celebrationStatus', 'A little heart is filling with love.');
    var complete = function () {
      if (overlay === scene && state === 'celebrating') finish();
    };
    // A missing animation or failed asset must never leave the opening locked.
    later(complete, 9000);
    try {
      var cleanup = options.celebration({ overlay: scene, complete: complete });
      if (typeof cleanup === 'function') {
        if (overlay === scene && state === 'celebrating') celebrationCleanup = cleanup;
        else cleanup();
      } else complete();
    } catch (_) { complete(); }
  }
  function begin() {
    if (state !== 'waiting') return;
    dragging = null; setProgress(1);
    state = 'unwrapping'; overlay.dataset.stage = state;
    trigger.disabled = true;
    overlay.querySelector('.ap-opening-skip').focus({ preventScroll: true });
    if (reduced.matches) { later(finish, 120); return; }
    // Start inside the user's gesture, allowing playback on touch browsers.
    film.muted = true;
    playFilm(false).catch(function () { if (overlay) overlay.classList.add('ap-film-fallback'); });
    var revealDelay = options.theme === 'archive' ? 2150 : 1550;
    if (typeof options.revealDelay === 'number' && Number.isFinite(options.revealDelay)) {
      revealDelay = Math.max(0, Math.min(6000, options.revealDelay));
    }
    later(pageFilm ? celebrate : startFilm, pageFilm ? 950 : revealDelay);
  }
  function mount() {
    if(config().sections?.opening===false) return;
    if (!options || state !== 'closed') return;
    clearTimers(); clearCelebration(); clearInteraction(); progress = 0; dragging = null; suppressClick = false; state = 'waiting';
    if (replay) replay.hidden = true;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    overlay = document.createElement('section');
    overlay.className = 'ap-opening';
    overlay.dataset.theme = options.theme; overlay.dataset.stage = state; overlay.dataset.beat = '1';
    overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ap-opening-title');
    overlay.innerHTML = '<div class="ap-opening-backdrop" aria-hidden="true"><img alt=""></div>' +
      '<div class="ap-opening-body"><div class="ap-opening-copy"><span class="ap-opening-eyebrow">BEFORE THE WORDS</span><h2 id="ap-opening-title"></h2><p>Made with a little care. Open in your own time.</p></div>' +
      '<div class="ap-opening-stage" aria-hidden="true"></div>' +
      '<div class="ap-opening-controls"><p id="ap-opening-hint" class="ap-opening-hint"></p><button class="ap-opening-gesture" type="button" aria-describedby="ap-opening-hint"><span class="ap-opening-trackfill" aria-hidden="true"></span><span class="ap-opening-tracklabel" aria-hidden="true"></span><span class="ap-opening-thumb" aria-hidden="true">↗</span><span class="ap-opening-trackend" aria-hidden="true">♡</span></button><span class="ap-opening-control-note">drag slowly · or simply tap</span></div></div>' +
      '<div class="ap-opening-film" aria-hidden="true"><video muted playsinline preload="metadata"></video><div class="ap-opening-film-shade"></div><div class="ap-opening-film-copy"><div class="ap-opening-beat ap-opening-beat-one"><span class="ap-opening-film-eyebrow">A SMALL BEGINNING</span><p class="ap-opening-film-title"></p><span class="ap-opening-film-subtitle"></span></div><div class="ap-opening-beat ap-opening-beat-two"><span class="ap-opening-film-eyebrow">WITH A SOFTER HEART</span><p>For <em data-opening-to></em>.</p><span>From <span data-opening-from></span>, with care.</span></div></div><div class="ap-opening-film-progress"></div></div>' +
      '<div class="ap-opening-wipe" aria-hidden="true"></div><button class="ap-opening-skip" type="button">Skip opening ↗</button><span class="ap-opening-status" role="status" aria-live="polite"></span>';
    overlay.querySelector('.ap-opening-backdrop img').src = options.poster;
    overlay.querySelector('#ap-opening-title').textContent = options.title;
    if (typeof options.subtitle === 'string') overlay.querySelector('.ap-opening-copy p').textContent = options.subtitle;
    if (typeof options.openingEyebrow === 'string') overlay.querySelector('.ap-opening-eyebrow').textContent = options.openingEyebrow;
    overlay.querySelector('.ap-opening-hint').textContent = options.instruction;
    overlay.querySelector('.ap-opening-tracklabel').textContent = options.actionLabel;
    overlay.querySelector('.ap-opening-film-title').textContent = options.filmTitle;
    overlay.querySelector('.ap-opening-film-subtitle').textContent = options.filmSubtitle;
    overlay.querySelector('.ap-opening-stage').innerHTML = options.markup;
    var bindings = {
      '.ap-opening-eyebrow': 'openingKicker', '#ap-opening-title': 'openingTitle',
      '.ap-opening-copy p': 'openingSubtitle', '.ap-opening-hint': 'openingInstruction',
      '.ap-opening-tracklabel': 'openingActionLabel', '.ap-opening-control-note': 'openingControlNote',
      '.ap-opening-beat-one .ap-opening-film-eyebrow': 'filmKicker',
      '.ap-opening-film-title': 'filmTitle', '.ap-opening-film-subtitle': 'filmSubtitle',
      '.ap-opening-beat-two .ap-opening-film-eyebrow': 'filmSecondKicker',
      '.ap-opening-beat-two p': 'filmDedication', '.ap-opening-beat-two > span:last-child': 'filmSignature',
      '.ap-opening-skip': 'openingSkipLabel'
    };
    Object.keys(bindings).forEach(function (selector) {
      var node = overlay.querySelector(selector);
      if (node) node.dataset.story = bindings[selector];
    });
    pageFilm = options.mainPageFilm ? document.querySelector(options.mainPageFilm) : null;
    film = pageFilm || overlay.querySelector('video');
    if (pageFilm) overlay.querySelector('.ap-opening-film').remove();
    else { film.src = options.film; film.poster = options.poster; }
    photoFilm = window.ApologyPhotoFilm ? window.ApologyPhotoFilm.attach(film, { opening:!pageFilm }) : null;
    trigger = overlay.querySelector('[data-opening-trigger]') || overlay.querySelector('.ap-opening-gesture');
    var directPull = trigger.hasAttribute('data-opening-trigger');
    if (directPull) {
      overlay.querySelector('.ap-opening-controls').remove();
      // The artwork contains its own native, keyboard-accessible opening control.
      for (var ancestor = trigger.parentElement; ancestor && ancestor !== overlay; ancestor = ancestor.parentElement) ancestor.removeAttribute('aria-hidden');
      overlay.dataset.interaction = 'direct';
    }
    function sizeTrack() {
      if (overlay && !directPull) overlay.style.setProperty('--thumb-travel', Math.max(0, trigger.clientWidth - trigger.querySelector('.ap-opening-thumb').clientWidth - 14) + 'px');
    }
    var skip = overlay.querySelector('.ap-opening-skip');
    skip.addEventListener('click', finish);
    if (!pageFilm) {
      film.addEventListener('ended', function () { if (state === 'film') finish(); });
      film.addEventListener('error', function () { if (overlay) overlay.classList.add('ap-film-fallback'); });
    }
    var openingScene = overlay;
    trigger.addEventListener('click', function () {
      if (suppressClick || state !== 'waiting' || overlay !== openingScene) return;
      if (!interactionHandle) { begin(); return; }
      try { interactionHandle.activate(); }
      catch (_) { clearInteraction(); begin(); }
    });
    trigger.addEventListener('pointerdown', function (event) {
      if (state !== 'waiting' || (event.pointerType === 'mouse' && event.button !== 0)) return;
      overlay.dataset.keyboard = 'false';
      if (options.interaction === 'tap') return;
      dragging = { id: event.pointerId, x: event.clientX, moved: false };
      trigger.setPointerCapture(event.pointerId); overlay.dataset.dragging = 'true';
    });
    trigger.addEventListener('pointermove', function (event) {
      if (!dragging || dragging.id !== event.pointerId || state !== 'waiting') return;
      var delta = event.clientX - dragging.x;
      if (Math.abs(delta) > 6) dragging.moved = true;
      var distance = directPull ? Math.max(72, Math.min(160, trigger.getBoundingClientRect().width * 0.45)) : Math.max(110, trigger.clientWidth - 66);
      setProgress(delta / distance);
      if (progress >= 0.88) { suppressClick = true; begin(); later(function () { suppressClick = false; }, 400); }
    });
    function release(event) {
      if (!dragging || dragging.id !== event.pointerId) return;
      var moved = dragging.moved; dragging = null;
      if (trigger.hasPointerCapture(event.pointerId)) trigger.releasePointerCapture(event.pointerId);
      suppressClick = moved || event.type === 'pointercancel';
      if (state === 'waiting') setProgress(0);
      later(function () { suppressClick = false; }, 100);
    }
    trigger.addEventListener('pointerup', release);
    trigger.addEventListener('pointercancel', release);
    trigger.addEventListener('keydown', function (event) {
      if (options.interaction === 'tap') return;
      if (state !== 'waiting') return;
      if (['ArrowRight','ArrowLeft','Home','End'].indexOf(event.key) === -1) return;
      event.preventDefault();
      setProgress(event.key === 'End' ? 1 : event.key === 'Home' ? 0 : progress + (event.key === 'ArrowRight' ? 0.25 : -0.25));
      if (progress >= 0.88) begin();
    });
    overlay.addEventListener('keydown', function (event) {
      overlay.dataset.keyboard = 'true';
      if (event.key === 'Escape') { event.preventDefault(); finish(); }
      if (event.key !== 'Tab') return;
      var focusables = Array.from(overlay.querySelectorAll('button:not(:disabled)'));
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    document.body.appendChild(overlay); dockDemoSound(); names(); setProgress(0); lock(); sizeTrack();
    if (typeof options.setupInteraction === 'function') {
      try {
        var custom = options.setupInteraction({
          overlay: openingScene, trigger: trigger, reducedMotion: reduced, getConfig: config,
          continue: function () { if (overlay === openingScene && state === 'waiting') begin(); }
        });
        if (custom && typeof custom.activate === 'function') interactionHandle = custom;
        else {
          if (custom && typeof custom.dispose === 'function') custom.dispose();
          if (state === 'waiting') trigger.disabled = false;
        }
      } catch (_) { trigger.disabled = false; }
    }
    var trackObserver = new ResizeObserver(sizeTrack); trackObserver.observe(trigger);
    document.addEventListener('apology:opened', function () { trackObserver.disconnect(); }, { once: true });
    trigger.focus({ preventScroll: true });
  }
  window.ApologyOpenings = {
    open: function () { if (!options || state === 'leaving') return false; mount(); return true; },
    close: finish,
    register: function (id, value) {
      if (document.documentElement.hasAttribute('data-ea-unavailable')) {
        document.documentElement.classList.remove('ap-opening-pending');
        return;
      }
      if (window.AP_TEMPLATE_ID !== id || options) return;
      options = value;
      document.documentElement.classList.remove('ap-opening-pending');
      if (smallPreview || config().sections?.opening===false) return;
      replay = document.createElement('button'); replay.className = 'ap-opening-replay';
      replay.type = 'button'; replay.textContent = '↻ Replay opening';
      replay.dataset.story = 'openingReplayLabel';
      replay.addEventListener('click', mount); document.body.appendChild(replay); bindWords(replay);
      document.addEventListener('apology:config', names);
      if ((!params.has('builder') && !params.has('skipIntro')) || params.get('intro') === '1') mount();
      document.dispatchEvent(new CustomEvent('apology:opening-ready', { detail: id }));
    }
  };
  reduced.addEventListener && reduced.addEventListener('change', function () {
    if (reduced.matches && (state === 'film' || state === 'unwrapping' || state === 'celebrating')) finish();
  });
})();
