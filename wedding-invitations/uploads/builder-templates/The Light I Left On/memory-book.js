/* Three bound leaves, a shared visible-time clock, and optional physical hand rendering. */
(function () {
  'use strict';
  if (window.LightPersonalization.isCardPreview) return;
  var instance = null, queuedOpen = null, configuration = { onGesture: null };
  window.MemoryBook = {
    configure: function (options) {
      configuration.onGesture = options && typeof options.onGesture === 'function' ? options.onGesture : null;
      if (instance) instance.notifyGesture();
    },
    open: function (options) { if (instance) return instance.open(options || {}); queuedOpen = options || {}; return true; },
    close: function () { queuedOpen = null; if (instance) instance.close(); },
    pause: function () { if (instance) instance.pause(true); },
    resume: function () { if (instance) instance.pause(false); },
    suspendMotion: function () { if (instance) instance.suspendMotion(); },
    resumeMotion: function () { if (instance) instance.resumeMotion(); },
    getSnapshot: function () { return instance ? instance.snapshot() : { active: false, page: 0, paused: true, turning: false, autoplay: false, phase: 'closed', elapsed: 0, remaining: 7, direction: 1, leafCount: 3 }; }
  };
  function init() {
    var root = document.querySelector('[data-memory-book]');
    if (!root || root.dataset.bookReady) return;
    root.dataset.bookReady = 'true';
    var viewport = root.closest('[data-viewport]') || root.parentElement;
    var frame = root.querySelector('[data-book-frame]');
    var leaves = Array.from(root.querySelectorAll('[data-book-leaf]'));
    var pages = leaves.map(function (leaf) { return leaf.querySelector('[data-book-page]'); });
    if (!pages.length) return;
    var cover = root.querySelector('[data-book-cover]');
    var coverImage = root.querySelector('[data-book-cover-image]');
    var turnShadow = root.querySelector('[data-book-turn-shadow]');
    var photoButtons = Array.from(root.querySelectorAll('button[data-book-photo]'));
    var hint = root.querySelector('[data-book-hint]');
    var openPhoto = null, noteScrollY = 0, swipeStartY = 0, swipeSeen = false, photoHintSeen = false;
    var reduced = window.LightPersonalization.motionPreference();
    var active = false, visible = true, paused = false, motionSuspended = false, pageSuspended = false, phase = 'closed';
    var page = 0, direction = 1, elapsed = 0, coverElapsed = 0, turn = null;
    var angles = leaves.map(function(){return 0;}), raf = 0, lastTime = null, generation = 0, readyEmitted = false, turnsCompleted = 0;
    var dwellTimer = 0, dwellStarted = null, prepareTimer = 0, animationFrames = 0, dwellWakeups = 0;
    var viewportSize = { width: 1, height: 1 }, localRect = null;
    var DWELL = 7, TURN = 2.6, COVER_HOLD = .7, COVER_OPEN = 2.4, COVER = 3.1, COVER_ANGLE = -120, SLICES = 4, PERSPECTIVE = 4000, pageWidth = 1, pageHeight = 1, lastRect = null;
    var clamp = function (x, low, high) { return Math.max(low, Math.min(high, x)); };
    var ease = function (x) { return x * x * (3 - 2 * x); };
    var range = function (x, low, high) { return ease(clamp((x - low) / (high - low), 0, 1)); };
    function leftAngle(index) { return -119 + index * .8; }
    function leafDepth(index) { return (leaves.length - index) * Math.min(.15,.45/leaves.length); }
    function hidden() { return pageSuspended || document.hidden || document.visibilityState === 'hidden'; }
    function canRun() { return active && visible && !hidden() && !paused && !openPhoto && !motionSuspended && !reduced.matches; }
    function coverProgress() { return clamp((coverElapsed - COVER_HOLD) / COVER_OPEN, 0, 1); }
    function marker(parent) { var node = document.createElement('i'); node.className = 'memory-leaf-contact'; node.setAttribute('aria-hidden', 'true'); parent.appendChild(node); return node; }
    var coverContact = marker(cover);
    // The accessible pages stay bound. One four-facet pool is prepared during
    // reading idle and reused for the next moving leaf: only twelve image copies.
    function visualCopy(source) {
      var copy = source.cloneNode(true);
      [copy].concat(Array.from(copy.querySelectorAll('*'))).forEach(function (node) {
        Array.from(node.attributes).forEach(function (attribute) {
          if (attribute.name === 'id' || attribute.name === 'tabindex' || (attribute.name.indexOf('data-') === 0 && attribute.name !== 'data-ap-omitted') || attribute.name.indexOf('aria-') === 0) node.removeAttribute(attribute.name);
        });
      });
      copy.classList.remove('memory-leaf-front', 'memory-leaf-back', 'is-arriving'); copy.classList.add('memory-slice-print');
      copy.inert = true; copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('.memory-photo-note').forEach(function (note) { note.remove(); });
      copy.querySelectorAll('.is-note-open').forEach(function (photo) { photo.classList.remove('is-note-open'); });
      copy.querySelectorAll('button,a,input,select,textarea,[contenteditable]').forEach(function (control) {
        control.setAttribute('tabindex', '-1'); control.removeAttribute('href'); control.removeAttribute('contenteditable');
        if ('disabled' in control) control.disabled = true;
      });
      copy.querySelectorAll('img').forEach(function (img) { img.loading = 'lazy'; img.draggable = false; });
      return copy;
    }
    var facet = null;
    var printContent = pages.map(function (page) {
      return { heading: visualCopy(page.querySelector('.memory-page-heading')).innerHTML,
        captions: Array.from(page.querySelectorAll('figcaption')).map(function (caption) { return caption.innerHTML; }),
        photos: Array.from(page.querySelectorAll('img')).map(function (img) { return { src: img.getAttribute('src'), alt: img.alt, omitted: img.closest('figure')?.hasAttribute('data-ap-omitted') }; }),
        folio: page.querySelector('.memory-page-folio').textContent };
    });
    function prepareFacets(index) {
      if (!facet) {
        var assembly = document.createElement('div'); assembly.className = 'memory-leaf-slices'; assembly.setAttribute('aria-hidden', 'true'); assembly.inert = true;
        var strips = [];
        for (var i = 0; i < SLICES; i++) {
          var strip = document.createElement('div'); strip.className = 'memory-leaf-slice';
          var front = document.createElement('div'); front.className = 'memory-slice-face memory-slice-front';
          var back = document.createElement('div'); back.className = 'memory-slice-face memory-slice-back';
          var frontPrint = visualCopy(pages[index]); var backPrint = visualCopy(leaves[index].querySelector('.memory-leaf-back'));
          front.appendChild(frontPrint); back.appendChild(backPrint); strip.appendChild(front); strip.appendChild(back);
          var shade = document.createElement('div'); shade.className = 'memory-slice-shading'; strip.appendChild(shade);
          assembly.appendChild(strip);
          strips.push({ node: strip, front: frontPrint, back: backPrint,
            heading: frontPrint.querySelector('.memory-page-heading'),
            photos: Array.from(frontPrint.querySelectorAll('img')),
            captions: Array.from(frontPrint.querySelectorAll('figcaption')),
            folio: frontPrint.querySelector('.memory-page-folio') });
        }
        facet = { assembly: assembly, strips: strips, contact: marker(strips[SLICES - 1].node), index: index, edgeX: pageWidth, edgeZ: 0 };
      }
      if (facet.index !== index) {
        var content = printContent[index];
        facet.strips.forEach(function (strip) {
          strip.heading.innerHTML = content.heading; strip.folio.textContent = content.folio;
          strip.photos.forEach(function (img, i) { img.src = content.photos[i].src || ''; img.alt = content.photos[i].alt; img.closest('figure')?.toggleAttribute('data-ap-omitted',content.photos[i].omitted); });
          strip.captions.forEach(function (caption, i) { caption.innerHTML = content.captions[i]; });
        });
        facet.index = index;
      }
      if (facet.assembly.parentElement !== leaves[index]) leaves[index].appendChild(facet.assembly);
      sizeFacets();
    }
    function prepareNextLeaf() {
      if (!active || phase !== 'reading' || pages.length < 2) return;
      var nextDirection = page === pages.length - 1 ? -1 : page === 0 ? 1 : direction;
      prepareFacets(nextDirection > 0 ? page : page - 1);
    }
    function measuredRect() {
      if (active && !root.hidden) { var rect = frame.getBoundingClientRect(); if (rect.width > 0) lastRect = rect.toJSON(); }
      return lastRect || { x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: pageWidth, height: pageHeight };
    }
    function gesture() {
      // The album and hand canvas share the same outer CSS transform. Supply
      // local geometry so neither side has to force style/layout during a turn.
      var rect = localRect || { left: 0, top: 0, right: pageWidth, bottom: pageHeight, width: pageWidth, height: pageHeight };
      var opening = phase === 'opening';
      var progress = turn ? turn.elapsed / TURN : opening ? coverProgress() : 1;
      var angle = turn ? angles[turn.index] : opening ? COVER_ANGLE * ease(progress) : 0;
      var radians = angle * Math.PI / 180;
      var edgeX = opening ? pageWidth * Math.cos(radians) : turn ? facet.edgeX : pageWidth;
      var edgeZ = opening ? -pageWidth * Math.sin(radians) : turn ? facet.edgeZ : 0;
      var layerZ = opening ? .7 : turn ? leafDepth(turn.index) : 0;
      var projected = PERSPECTIVE / (PERSPECTIVE - edgeZ - layerZ);
      var z = edgeZ / pageWidth;
      return {
        active: active, visible: active && visible && !hidden() && !paused,
        coordinateSpace: 'viewport', viewportSize: viewportSize,
        phase: opening ? 'opening' : turn ? 'turning' : 'reading', progress: progress,
        direction: opening ? 1 : turn ? turn.direction : direction, page: page, target: turn ? turn.target : page,
        rect: rect, angle: angle,
        grabPoint: { x: rect.left + edgeX * projected, y: rect.top + pageHeight * .5 + pageHeight * .40 * projected, z: z },
        grip: opening || turn ? range(progress, .10, .18) * (1 - range(progress, .80, .91)) : 0,
        approach: range(progress, 0, .16), release: range(progress, .80, 1)
      };
    }
    function readingElapsed() {
      return Math.min(DWELL, elapsed + (dwellStarted === null ? 0 : Math.max(0, performance.now() - dwellStarted) / 1000));
    }
    function notifyGesture() { if (!motionSuspended && configuration.onGesture) configuration.onGesture(gesture()); }
    function snapshot() {
      return {
        active: active, page: page, pageNumber: page + 1, paused: !canRun(), userPaused: paused,
        motionSuspended: motionSuspended, swipeHintSeen: swipeSeen, photoHintSeen: photoHintSeen, photoNoteOpen: !!openPhoto, photoNoteIndex: openPhoto ? Number(openPhoto.dataset.bookPhoto) : null,
        coverBeat: phase === 'opening' ? coverElapsed < COVER_HOLD ? 'holding' : 'opening' : 'finished', coverElapsed: coverElapsed, coverDuration: COVER,
        turning: !!turn || phase === 'opening', autoplay: canRun() && phase === 'reading', phase: phase,
        elapsed: readingElapsed(), remaining: Math.max(0, DWELL - readingElapsed()), direction: direction,
        clock: { animationFrames: animationFrames, dwellWakeups: dwellWakeups, pendingFrame: !!raf, pendingDwell: !!dwellTimer },
        visualFacetCount: facet ? SLICES : 0, visualImageCount: facet ? SLICES * 3 : 0,
        visible: visible, reducedMotion: reduced.matches, turnElapsed: turn ? turn.elapsed : 0,
        turnProgress: turn ? turn.elapsed / TURN : phase === 'opening' ? coverProgress() : 0,
        turnsCompleted: turnsCompleted, leafCount: leaves.length,
        leaves: leaves.map(function (leaf, i) { return { index: i, angle: angles[i], side: leaf.dataset.side, connected: leaf.isConnected }; }),
        coverAngle: phase === 'opening' ? COVER_ANGLE * ease(coverProgress()) : COVER_ANGLE,
        rect: measuredRect(), gesture: gesture()
      };
    }
    function emit(name) { document.dispatchEvent(new CustomEvent('memory-book:' + name, { detail: snapshot() })); }
    function stop() {
      if (dwellStarted !== null) elapsed = readingElapsed();
      dwellStarted = null; generation++;
      if (raf) cancelAnimationFrame(raf);
      if (dwellTimer) clearTimeout(dwellTimer);
      if (prepareTimer) clearTimeout(prepareTimer);
      raf = dwellTimer = prepareTimer = 0; lastTime = null;
    }
    function sizeFacets() {
      if (!facet) return;
      var width = pageWidth / SLICES;
      facet.strips.forEach(function (strip, i) {
        strip.node.style.width = (width + (i < SLICES - 1 ? .35 : 0)) + 'px';
        strip.front.style.left = (-i * width) + 'px'; strip.back.style.left = (-(SLICES - 1 - i) * width) + 'px';
      });
    }
    function applyRect(rect) {
      var bounds = viewport.getBoundingClientRect();
      var viewportWidth = viewport.clientWidth, viewportHeight = viewport.clientHeight;
      // Size a single readable page, not the whole open spread. Keep this pose
      // in sync with scene-memory-book.js so the lifted cover lands without a jump.
      var layout = window.LightSceneLayout.book(viewportWidth, viewportHeight);
      var width = layout.width, height = layout.height;
      var centerX = layout.centerX, centerY = layout.centerY;
      if (rect && ['left', 'top', 'width', 'height'].every(function (key) { return Number.isFinite(rect[key]); }) && rect.width > 0 && rect.height > 0) {
        var scaleX = bounds.width ? viewportWidth / bounds.width : 1, scaleY = bounds.height ? viewportHeight / bounds.height : 1;
        width = rect.width * scaleX; height = rect.height * scaleY;
        centerX = (rect.left - bounds.left) * scaleX + width / 2; centerY = (rect.top - bounds.top) * scaleY + height / 2;
      }
      pageWidth = width; pageHeight = height;
      viewportSize = { width: viewportWidth, height: viewportHeight };
      localRect = { x: centerX - width / 2, y: centerY - height / 2, left: centerX - width / 2, top: centerY - height / 2, right: centerX + width / 2, bottom: centerY + height / 2, width: width, height: height };
      root.style.setProperty('--memory-width', width + 'px'); root.style.setProperty('--memory-height', height + 'px');
      frame.style.left = centerX + 'px'; frame.style.top = centerY + 'px'; sizeFacets();
      if (turn) drawTurn(); else if (phase === 'opening') drawCover();
    }
    function bendLeaf(index, bend, turnDirection) {
      if (!facet || facet.index !== index) return;
      var width = pageWidth / SLICES, x = 0, z = 0;
      facet.strips.forEach(function (strip, i) {
        var angle = turnDirection * bend * 24 * Math.pow(i / (SLICES - 1), 1.25);
        strip.node.style.transform = 'translate3d(' + x + 'px,0,' + z + 'px) rotateY(' + angle + 'deg)';
        strip.node.style.setProperty('--bend-shade', String(bend * (.2 + i / SLICES * .33)));
        x += width * Math.cos(angle * Math.PI / 180); z -= width * Math.sin(angle * Math.PI / 180);
      });
      var base = angles[index] * Math.PI / 180;
      facet.edgeX = x * Math.cos(base) + z * Math.sin(base);
      facet.edgeZ = -x * Math.sin(base) + z * Math.cos(base);
    }
    function setLeaf(index, angle, bend) {
      angles[index] = angle;
      var leaf = leaves[index];
      leaf.style.transform = 'translateZ(' + leafDepth(index) + 'px) rotateY(' + angle + 'deg)';
      leaf.style.setProperty('--leaf-shade', String(bend * .74));
      leaf.style.setProperty('--leaf-curl', (bend * 3).toFixed(3) + 'px');
      leaf.classList.toggle('is-bending', !!turn && turn.index === index);
      leaf.dataset.side = turn && turn.index === index ? 'turning' : angle < -90 ? 'left' : 'right';
      bendLeaf(index, bend, turn ? turn.direction : 1);
    }
    function syncTapCue() {
      root.dataset.tapCueActive = String(active && visible && !hidden() && !paused && !motionSuspended && phase === 'reading' && !openPhoto && !photoHintSeen);
    }
    function markCurrent() {
      pages.forEach(function (article, i) {
        article.setAttribute('aria-hidden', String(i !== page));
        article.inert = i !== page || phase !== 'reading';
        if (phase !== 'reading') article.classList.remove('is-arriving');
      });
      root.dataset.page = String(page); root.dataset.direction = String(direction);
      root.classList.toggle('is-opening', phase === 'opening'); root.classList.toggle('is-turning', !!turn);
      syncTapCue();
    }
    function arrivePage() {
      if (!reduced.matches) pages[page].classList.add('is-arriving');
    }
    function closePhotoNote(resume) {
      if (!openPhoto) return;
      var button = openPhoto; openPhoto = null;
      button.closest('.memory-photo').classList.remove('is-note-open');
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', 'Read the little note behind this photo');
      button.querySelector('.memory-photo-note').hidden = true;
      if (hint) hint.textContent = 'Tap a photo for a little note.';
      if (resume) syncClock();
    }
    function togglePhotoNote(button) {
      if (!active || phase !== 'reading' || motionSuspended || button.closest('[data-book-page]') !== pages[page]) return;
      photoHintSeen = true; root.dataset.photoHintSeen = 'true'; syncTapCue();
      if (openPhoto === button) { closePhotoNote(true); return; }
      closePhotoNote(false); stop(); openPhoto = button; noteScrollY = window.scrollY;
      pages[page].classList.remove('is-arriving');
      var note = button.querySelector('.memory-photo-note'); note.hidden = false;
      button.closest('.memory-photo').classList.add('is-note-open');
      button.setAttribute('aria-expanded', 'true');
      button.setAttribute('aria-label', note.textContent + ' Tap again to put the photo back.');
      if (hint) hint.textContent = 'Tap again to put the photo back.';
    }
    photoButtons.forEach(function (button) { button.addEventListener('click', function () { togglePhotoNote(button); }); });
    root.addEventListener('keydown', function (event) { if (event.key === 'Escape' && openPhoto) { event.preventDefault(); closePhotoNote(true); } });
    root.addEventListener('animationend', function (event) {
      if (event.animationName === 'memory-print-settle' && event.target === pages[page].querySelector('.memory-photo:last-child')) pages[page].classList.remove('is-arriving');
    });
    window.addEventListener('scroll', function () {
      if (openPhoto && Math.abs(window.scrollY - noteScrollY) > 4) closePhotoNote(true);
      if (active && !swipeSeen && window.scrollY - swipeStartY >= 24) {
        swipeSeen = true; root.dataset.swipeSeen = 'true';
      }
    }, { passive: true });
    function warmPhotos() { root.querySelectorAll('.memory-book-leaves img').forEach(function (img) { img.loading = 'eager'; img.draggable = false; }); }
    function settleCover() {
      coverElapsed = COVER; cover.style.transform = 'translateZ(.7px) rotateY(' + COVER_ANGLE + 'deg)';
      phase = 'reading'; elapsed = 0; lastTime = null; turnShadow.style.opacity = '0'; markCurrent(); arrivePage(); notifyGesture();
      if (active && !readyEmitted) { readyEmitted = true; emit('ready'); }
    }
    function drawCover() {
      var t = ease(coverProgress());
      cover.style.transform = 'translateZ(.7px) rotateY(' + (COVER_ANGLE * t) + 'deg)';
      turnShadow.style.opacity = String(Math.sin(t * Math.PI) * .34);
    }
    function beginTurn() {
      if (!active || turn || phase !== 'reading' || pages.length < 2) return;
      if (page === pages.length - 1) direction = -1;
      if (page === 0) direction = 1;
      var target = page + direction;
      var index = direction > 0 ? page : target;
      prepareFacets(index);
      turn = { target: target, index: index, direction: direction, elapsed: 0, from: angles[index], to: direction > 0 ? leftAngle(index) : 0 };
      phase = 'turning'; markCurrent(); drawTurn(); notifyGesture();
    }
    function drawTurn() {
      if (!turn) return;
      var t = range(clamp(turn.elapsed / TURN, 0, 1), .16, .84);
      var bend = Math.sin(t * Math.PI);
      setLeaf(turn.index, turn.from + (turn.to - turn.from) * t, bend);
      turnShadow.style.opacity = String(bend * .36);
      turnShadow.style.transform = 'translateZ(.6px) scaleX(' + (1 - .48 * bend) + ')';
    }
    function finishTurn() {
      if (!turn) return;
      var finished = turn;
      page = finished.target; turn = null;
      setLeaf(finished.index, finished.to, 0);
      phase = 'reading'; elapsed = 0; lastTime = null; turnsCompleted++;
      if (page === pages.length - 1) direction = -1;
      if (page === 0) direction = 1;
      turnShadow.style.opacity = '0'; markCurrent(); arrivePage(); notifyGesture(); emit('page');
    }
    function tick(time) {
      raf = 0; animationFrames++;
      if (!canRun()) { lastTime = null; return; }
      var delta = lastTime === null ? 0 : Math.max(0, time - lastTime) / 1000;
      lastTime = time;
      if (phase === 'opening') {
        coverElapsed = Math.min(COVER, coverElapsed + delta); drawCover(); notifyGesture();
        if (coverElapsed >= COVER) settleCover();
      } else if (turn) {
        turn.elapsed = Math.min(TURN, turn.elapsed + delta); drawTurn(); notifyGesture();
        if (turn.elapsed >= TURN) finishTurn();
      }
      schedule();
    }
    function schedule() {
      if (raf || dwellTimer || !canRun()) return;
      var token = generation;
      if (phase === 'reading') {
        if(pages.length < 2) return;
        // Reading is genuinely idle: only one deadline, not seven seconds of RAF.
        dwellStarted = performance.now();
        if (!prepareTimer) prepareTimer = setTimeout(function () { prepareTimer = 0; if (token === generation && canRun()) prepareNextLeaf(); }, 80);
        dwellTimer = setTimeout(function () {
          dwellTimer = 0; elapsed = readingElapsed(); dwellStarted = null;
          if (token !== generation || !canRun()) return;
          dwellWakeups++; elapsed = DWELL; beginTurn(); lastTime = performance.now(); schedule();
        }, Math.max(0, (DWELL - elapsed) * 1000));
        return;
      }
      if (lastTime === null) lastTime = performance.now();
      raf = requestAnimationFrame(function (time) { if (token === generation) tick(time); });
    }
    function syncClock() { stop(); syncTapCue(); notifyGesture(); schedule(); }
    function resetPose() {
      page = 0; direction = 1; elapsed = 0; coverElapsed = 0; turn = null; turnsCompleted = 0;
      leaves.forEach(function (_, i) { setLeaf(i, 0, 0); });
      cover.style.transform = 'translateZ(.7px) rotateY(0deg)';
      turnShadow.style.opacity = '0'; markCurrent();
    }
    function close() {
      closePhotoNote(false); stop(); active = false; phase = 'closed'; paused = false; motionSuspended = false; readyEmitted = false;
      notifyGesture(); root.hidden = true; root.inert = true; resetPose();
    }
    function open(options) {
      if (active) return false;
      close(); active = true; visible = true; phase = 'opening';
      swipeStartY = window.scrollY; swipeSeen = false; root.dataset.swipeSeen = 'false';
      photoHintSeen = false; root.dataset.photoHintSeen = 'false';
      root.hidden = false; root.inert = false; applyRect(options.rect);
      cover.classList.toggle('has-cover-image', typeof options.coverURL === 'string' && !!options.coverURL);
      if (options.coverURL) coverImage.src = options.coverURL;
      warmPhotos(); markCurrent(); notifyGesture();
      if (reduced.matches) settleCover(); else schedule();
      return true;
    }
    document.addEventListener('visibilitychange', syncClock);
    window.addEventListener('pagehide', function () { pageSuspended = true; syncClock(); });
    window.addEventListener('pageshow', function () { pageSuspended = false; syncClock(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting && entries[0].intersectionRatio >= .08; syncClock();
      }, { threshold: [0, .08] }).observe(root);
    }
    reduced.addEventListener && reduced.addEventListener('change', function () {
      stop();
      if (active && reduced.matches) { closePhotoNote(false); resetPose(); phase = 'opening'; settleCover(); }
      schedule();
    });
    window.addEventListener('resize', function () {
      if (active && (viewport.clientWidth !== viewportSize.width || viewport.clientHeight !== viewportSize.height)) { applyRect(); notifyGesture(); }
    }, { passive: true });
    instance = {
      open: open, close: close, snapshot: snapshot, notifyGesture: notifyGesture,
      pause: function (value) { paused = value; syncClock(); },
      // A scene transfer lowers the last rendered hands together with the book.
      // Suppress callbacks instead of sending visible:false and erasing that pass.
      suspendMotion: function () { motionSuspended = true; closePhotoNote(false); stop(); syncTapCue(); },
      resumeMotion: function () { if (motionSuspended) { motionSuspended = false; syncClock(); } }
    };
    if (queuedOpen) { var options = queuedOpen; queuedOpen = null; open(options); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
