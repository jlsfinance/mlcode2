/* Four shutter presses, three memories, and one little sorry. */
(function () {
  'use strict';
  function story(key, fallback) { return window.ApologyExperience && window.ApologyExperience.copy ? window.ApologyExperience.copy(key, fallback) : fallback; }
  function storyText(node, key, fallback) { node.dataset.story = key; node.textContent = story(key, fallback); node.toggleAttribute('data-story-empty', !node.textContent.trim()); }

  window.ArchiveCameraSequence = function (context) {
    var scene = context.overlay, shutter = context.trigger, motion = context.reducedMotion;
    var prints = Array.from(scene.querySelectorAll('.ar-instant-print[data-shot-index]'));
    if (prints.length !== 4) throw new Error('The camera needs four prints.');
    var openingCaptions = prints.map(function (print) { return print.querySelector('figcaption').textContent; });
    var rig = scene.querySelector('.ar-camera-rig');
    var meter = scene.querySelector('[data-shot-progress]');
    var subtitle = scene.querySelector('.ap-opening-copy p');
    var status = scene.querySelector('.ap-opening-status');
    var count = 0, busy = false, disposed = false, completed = false;
    var timers = new Set(), zoomAnimation = null, portal = null, backdrop = null;
    var fallbacks = [
      '/wedding-invitations/uploads/apology-assets/archive/detail.webp',
      '/wedding-invitations/uploads/apology-assets/pocketful/memory-chai.webp',
      '/wedding-invitations/uploads/apology-assets/pocketful/memory-evening.webp'
    ];

    function later(fn, delay) {
      var timer = setTimeout(function () { timers.delete(timer); if (!disposed) fn(); }, delay);
      timers.add(timer);
    }
    function clearTimers() { timers.forEach(clearTimeout); timers.clear(); }
    function stopZoom() {
      if (!zoomAnimation) return;
      zoomAnimation.onfinish = null;
      // Keep its last visible frame while Skip or the film fades over it.
      if (typeof zoomAnimation.pause === 'function') zoomAnimation.pause();
    }
    function personalize() {
      var config = context.getConfig() || {}, defaults = window.AP_DEFAULTS || {};
      prints.slice(0, 3).forEach(function (print, index) {
        var photo = config.photos && config.photos[index];
        var original = defaults.photos && defaults.photos[index];
        var custom = photo && photo.src && (!original || photo.src !== original.src);
        print.querySelector('img').src = custom ? photo.src : fallbacks[index];
        var customCaption = photo && typeof photo.caption === 'string' && (custom || !original || photo.caption !== original.caption);
        var caption = print.querySelector('figcaption');
        caption.textContent = customCaption ? photo.caption : openingCaptions[index];
        caption.classList.toggle('is-custom-caption', Boolean(customCaption));
      });
      storyText(prints[3].querySelector('figcaption'), 'cameraTeddyCaption', 'A little sorry. All my love.');
      if (window.ApologyExperience.bindStory) window.ApologyExperience.bindStory(scene);
      refreshCopy();
    }
    function refreshCopy() {
      if (completed) return;
      if (busy) {
        storyText(subtitle, count < 4 ? 'cameraDeveloping' : 'cameraTeddyReveal', count < 4 ? 'A little memory, coming back to us…' : 'And this one… is for you.');
        if (scene.dataset.captureState === 'focusing' || scene.dataset.captureState === 'zooming') storyText(status, 'cameraTeddyStatus', 'A little red teddy, holding one honest word: Sorry.');
        else { status.removeAttribute('data-story'); status.removeAttribute('data-story-empty'); status.textContent = story('cameraDevelopingStatus', 'Developing picture') + ' ' + count + ' / 4.'; }
      } else {
        var keys = ['openingSubtitle', 'cameraAfterFirst', 'cameraAfterSecond', 'cameraBeforeTeddy'];
        var lines = ["Tap the shutter. Let's find out.", 'Remember this one? Click for another.', 'One more little memory. Tap again.', 'One last click. This one is from my heart.'];
        storyText(subtitle, keys[count], lines[count]);
        if (count) { status.removeAttribute('data-story'); status.removeAttribute('data-story-empty'); status.textContent = count + ' / 4. ' + story('cameraReadyStatus', 'The shutter is ready again.'); }
        else storyText(status, 'cameraStartStatus', 'Four little pictures. Tap the shutter for the first.');
      }
    }
    function ready() {
      busy = false;
      shutter.disabled = false;
      shutter.setAttribute('aria-busy', 'false');
      shutter.setAttribute('aria-label', 'Take picture ' + (count + 1) + ' of 4. Tap the shutter or press Enter.');
      if (scene.dataset.keyboard === 'true' && document.activeElement === document.body) {
        shutter.focus({ preventScroll: true });
      }
      scene.dataset.captureState = count ? 'ready' : 'idle';
      refreshCopy();
    }
    function complete() {
      if (disposed || completed) return;
      completed = true;
      clearTimers();
      scene.dataset.captureState = 'complete';
      context.continue();
    }
    function focusTeddy() {
      if (disposed || completed) return;
      if (motion.matches) { later(complete, 1000); return; }
      var print = prints[3], rect = print.getBoundingClientRect();
      if (!rect.width || !rect.height) { later(complete, 1000); return; }
      backdrop = document.createElement('div');
      backdrop.className = 'ar-teddy-backdrop is-visible';
      backdrop.setAttribute('aria-hidden', 'true');
      portal = print.cloneNode(true);
      portal.className = 'ar-instant-print ar-teddy-portal';
      portal.removeAttribute('data-shot-index');
      portal.setAttribute('aria-hidden', 'true');
      portal.style.left = rect.left + 'px';
      portal.style.top = rect.top + 'px';
      portal.style.width = rect.width + 'px';
      portal.style.height = rect.height + 'px';
      portal.style.padding = window.getComputedStyle(print).padding;
      scene.appendChild(backdrop);
      scene.appendChild(portal);
      print.classList.add('is-presented');
      scene.dataset.captureState = 'focusing';
      storyText(status, 'cameraTeddyStatus', 'A little red teddy, holding one honest word: Sorry.');

      var viewWidth = document.documentElement.clientWidth || window.innerWidth;
      var viewHeight = window.innerHeight;
      var focusScale = Math.max(1, Math.min(420 / rect.width, viewWidth * 0.79 / rect.width, viewHeight * 0.76 / rect.height));
      var photo = portal.querySelector('.ar-print-image'), image = photo.querySelector('img');
      var photoBox = photo.getBoundingClientRect();
      var imageWidth = image.naturalWidth || 1254, imageHeight = image.naturalHeight || 1254;
      var cover = Math.max(photoBox.width / imageWidth, photoBox.height / imageHeight);
      // The actual embroidered word is centred at 51.2%, 56.5% of the asset.
      var wordX = photoBox.left - rect.left + (photoBox.width - imageWidth * cover) / 2 + imageWidth * cover * 0.512;
      var wordY = photoBox.top - rect.top + (photoBox.height - imageHeight * cover) / 2 + imageHeight * cover * 0.565;
      var focusX = (viewWidth - rect.width * focusScale) / 2 - rect.left;
      var focusY = (viewHeight - rect.height * focusScale) / 2 - rect.top;
      var zoomScale = Math.min(24, Math.max(10, focusScale * 8));
      var zoomX = viewWidth / 2 - rect.left - wordX * zoomScale;
      var zoomY = viewHeight / 2 - rect.top - wordY * zoomScale;
      var focused = 'translate(' + focusX + 'px,' + focusY + 'px) scale(' + focusScale + ')';
      var zoomed = 'translate(' + zoomX + 'px,' + zoomY + 'px) scale(' + zoomScale + ')';
      if (typeof portal.animate !== 'function') {
        portal.style.transform = focused;
        later(complete, 1600);
        return;
      }
      try {
        zoomAnimation = portal.animate([
          { transform: 'translate(0,0) scale(1)', offset: 0, easing: 'cubic-bezier(.22,.68,.26,1)' },
          { transform: focused, offset: 0.25 },
          { transform: focused, offset: 0.55, easing: 'cubic-bezier(.55,0,.5,1)' },
          { transform: zoomed, offset: 1 }
        ], { duration: 4400, easing: 'linear', fill: 'forwards' });
        zoomAnimation.onfinish = complete;
      } catch (_) {
        portal.style.transform = focused;
        later(complete, 1600);
        return;
      }
      later(function () { scene.dataset.captureState = 'zooming'; }, 2420);
      later(complete, 4600); // A stalled animation never traps the film reveal.
    }
    function developed() {
      if (disposed || completed) return;
      rig.classList.remove('ar-shooting');
      var print = prints[count - 1];
      print.classList.remove('is-developing');
      print.classList.add('is-developed');
      if (count < 4) {
        print.classList.add('is-stacked');
        ready();
      } else {
        scene.dataset.captureState = 'focusing';
        focusTeddy();
      }
    }
    function activate() {
      if (disposed || completed || busy || count >= 4) return;
      busy = true;
      count++;
      shutter.disabled = true;
      shutter.setAttribute('aria-busy', 'true');
      meter.textContent = count + ' / 4';
      scene.dataset.capture = String(count);
      scene.dataset.captureState = 'developing';
      rig.classList.add('ar-shooting');
      prints[count - 1].classList.add('is-developing');
      refreshCopy();
      if (motion.matches) developed();
      else later(developed, 3000);
    }
    function reduceMotion() {
      if (!motion.matches || disposed || completed) return;
      clearTimers();
      stopZoom();
      if (portal) {
        portal.remove(); portal = null;
        if (backdrop) backdrop.remove();
        prints[3].classList.remove('is-presented');
      }
      if (busy) developed();
    }
    function dispose() {
      if (disposed) return;
      disposed = true;
      clearTimers();
      stopZoom();
      document.removeEventListener('apology:config', personalize);
      if (motion.removeEventListener) motion.removeEventListener('change', reduceMotion);
    }

    scene.dataset.capture = '0';
    personalize();
    ready();
    document.addEventListener('apology:config', personalize);
    if (motion.addEventListener) motion.addEventListener('change', reduceMotion);
    return { activate: activate, dispose: dispose };
  };
})();
