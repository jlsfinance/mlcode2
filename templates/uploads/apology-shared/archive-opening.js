(function () {
  'use strict';

  // A small reusable pool: each doodle draws, fades, then finds a new spot.
  function pencilHearts(context) {
    var scene = context.overlay, field = document.createElement('div');
    field.className = 'ar-pencil-hearts';
    field.setAttribute('aria-hidden', 'true');
    scene.appendChild(field);
    var hearts = [], stopped = false;
    function place(heart) {
      var bounds = scene.getBoundingClientRect();
      var size = 25 + Math.random() * 19;
      var protectedAreas = Array.from(scene.querySelectorAll('.ap-opening-copy, .ar-camera-button, .ar-print-chute, .ar-shot-meter, .ap-opening-skip')).map(function (node) { return node.getBoundingClientRect(); });
      var x, y, clear = false;
      for (var attempt = 0; attempt < 60 && !clear; attempt++) {
        x = 8 + Math.random() * Math.max(0, bounds.width - size - 16);
        y = 12 + Math.random() * Math.max(0, bounds.height - size - 24);
        clear = !protectedAreas.some(function (rect) {
          return x + size > rect.left - bounds.left - 6 && x < rect.right - bounds.left + 6 &&
            y + size > rect.top - bounds.top - 6 && y < rect.bottom - bounds.top + 6;
        }) && !hearts.some(function (other) {
          return other !== heart && other.dataset.placed === 'true' &&
            Math.abs(x - parseFloat(other.style.left)) < size + 10 && Math.abs(y - parseFloat(other.style.top)) < size + 10;
        });
      }
      heart.dataset.placed = String(clear);
      heart.style.visibility = clear ? 'visible' : 'hidden';
      heart.style.left = x + 'px';
      heart.style.top = y + 'px';
      heart.style.width = size + 'px';
      heart.style.setProperty('--heart-turn', (-23 + Math.random() * 46) + 'deg');
      heart.style.setProperty('--heart-ink', (.5 + Math.random() * .25).toFixed(2));
    }
    function redraw(event) {
      // Child stroke animations bubble too; relocate only once per full cycle.
      if (!stopped && event.target.classList.contains('ar-heart-doodle')) place(event.target);
    }
    function resize() { hearts.forEach(function (heart) { heart.dataset.placed = 'false'; }); hearts.forEach(place); }
    var count = window.innerWidth < 600 ? 20 : 28;
    for (var i = 0; i < count; i++) {
      var heart = document.createElement('span');
      heart.className = 'ar-heart-doodle';
      heart.innerHTML = '<svg viewBox="0 0 100 100" fill="none" focusable="false"><path class="ar-heart-line" pathLength="1" d="M41 72C24 58 10 51 17 35C23 24 38 29 44 41C46 20 69 20 74 35C81 54 52 71 41 72Z"/><path class="ar-heart-flourish" pathLength="1" d="M36 82C52 76 68 68 80 55"/></svg>';
      heart.style.setProperty('--heart-duration', (7 + Math.random() * 4) + 's');
      heart.style.setProperty('--heart-delay', (-Math.random() * 10) + 's');
      field.appendChild(heart);
      hearts.push(heart);
      place(heart);
    }
    field.addEventListener('animationiteration', redraw);
    window.addEventListener('resize', resize);
    return function () {
      if (stopped) return;
      stopped = true;
      field.removeEventListener('animationiteration', redraw);
      window.removeEventListener('resize', resize);
      field.remove();
    };
  }

  window.ApologyOpenings.register('the-us-archive', {
    theme: 'archive',
    title: 'Do you remember\nwho clicked these pictures?',
    eyebrow: 'THE US ARCHIVE',
    openingEyebrow: 'A MEMORY, JUST FOR YOU',
    subtitle: "Tap the shutter. Let's find out.",
    instruction: 'Tap the red shutter. A little memory is waiting.',
    actionLabel: 'Take a little memory',
    interaction: 'tap',
    triggerAriaLabel: 'Take picture 1 of 4. Tap the shutter or press Enter.',
    revealDelay: 0,
    setupInteraction: function (context) {
      var stopHearts = function () {};
      var camera = window.ArchiveCameraSequence(Object.assign({}, context, {
        continue: function () { stopHearts(); context.continue(); }
      }));
      stopHearts = pencilHearts(context);
      return { activate: camera.activate, dispose: function () { stopHearts(); camera.dispose(); } };
    },
    filmTitle: 'The little things.\nStill everything.',
    filmSubtitle: 'Some memories feel like coming home.',
    poster: '/wedding-invitations/uploads/apology-assets/archive/hero.webp',
    film: '/wedding-invitations/uploads/apology-assets/archive/opening.mp4',
    markup: `
      <div class="ar-camera-scene">
        <div class="ar-shot-meter" aria-hidden="true"><span data-shot-progress>0 / 4</span><span data-story="cameraCountLabel">little memories</span></div>
        <div class="ar-scene-shadow" aria-hidden="true"></div>
        <div class="ar-keepsake-stamp" aria-hidden="true"><span data-story="cameraStampTop">ONE OF ONE</span><svg viewBox="0 0 40 36" fill="none"><path d="M20 31C13 24 4 20 4 12C4 3 16 1 20 10C24 1 36 3 36 12C36 20 27 24 20 31Z" stroke="currentColor" stroke-width="1.5"/></svg><span data-story="cameraStampBottom">KEEP THIS ONE</span></div>
        <div class="ar-camera-rig">
          <button class="ar-camera-button" data-opening-trigger type="button" aria-label="Take a little memory. Tap the camera or press Enter.">
            <img class="ar-camera-image" src="/wedding-invitations/uploads/apology-assets/archive/instant-camera.webp" alt="" width="1213" height="969" fetchpriority="high" draggable="false" data-ea-required-art>
            <span class="ar-shutter-halo" aria-hidden="true"></span>
            <span class="ar-flash-glow" aria-hidden="true"></span>
          </button>
          <div class="ar-print-chute" aria-hidden="true">
            <figure class="ar-instant-print" data-shot-index="0">
              <div class="ar-print-image"><img src="/wedding-invitations/uploads/apology-assets/archive/detail.webp" alt="" width="1672" height="941" draggable="false" data-ea-required-art><span class="ar-developing-wash"></span></div>
              <figcaption>Remember this one?</figcaption>
              <div class="ar-print-dedication"><span data-story="cameraPrintDedication">for <span data-opening-to></span></span> <svg viewBox="0 0 20 18" fill="none"><path d="M10 15C5 11 2 9 2 5C2 1 8 0 10 5C12 0 18 1 18 5C18 9 15 11 10 15Z" stroke="currentColor" stroke-width="1.2"/></svg></div>
            </figure>
            <figure class="ar-instant-print" data-shot-index="1">
              <div class="ar-print-image"><img src="/wedding-invitations/uploads/apology-assets/pocketful/memory-chai.webp" alt="" width="1000" height="1000" draggable="false" data-ea-required-art><span class="ar-developing-wash"></span></div>
              <figcaption>Our little moments.</figcaption>
              <div class="ar-print-dedication"><span data-story="cameraPrintDedication">for <span data-opening-to></span></span> <svg viewBox="0 0 20 18" fill="none"><path d="M10 15C5 11 2 9 2 5C2 1 8 0 10 5C12 0 18 1 18 5C18 9 15 11 10 15Z" stroke="currentColor" stroke-width="1.2"/></svg></div>
            </figure>
            <figure class="ar-instant-print" data-shot-index="2">
              <div class="ar-print-image"><img src="/wedding-invitations/uploads/apology-assets/pocketful/memory-evening.webp" alt="" width="1000" height="1000" draggable="false" data-ea-required-art><span class="ar-developing-wash"></span></div>
              <figcaption>My favourite days.</figcaption>
              <div class="ar-print-dedication"><span data-story="cameraPrintDedication">for <span data-opening-to></span></span> <svg viewBox="0 0 20 18" fill="none"><path d="M10 15C5 11 2 9 2 5C2 1 8 0 10 5C12 0 18 1 18 5C18 9 15 11 10 15Z" stroke="currentColor" stroke-width="1.2"/></svg></div>
            </figure>
            <figure class="ar-instant-print" data-shot-index="3">
              <div class="ar-print-image"><img src="/wedding-invitations/uploads/apology-assets/archive/sorry-teddy.webp" alt="" width="1254" height="1254" draggable="false" data-ea-required-art><span class="ar-developing-wash"></span></div>
              <figcaption data-story="cameraTeddyCaption">A little sorry. All my love.</figcaption>
              <div class="ar-print-dedication"><span data-story="cameraPrintDedication">for <span data-opening-to></span></span> <svg viewBox="0 0 20 18" fill="none"><path d="M10 15C5 11 2 9 2 5C2 1 8 0 10 5C12 0 18 1 18 5C18 9 15 11 10 15Z" stroke="currentColor" stroke-width="1.2"/></svg></div>
            </figure>
          </div>
        </div>
        <div class="ar-shutter-note" aria-hidden="true"><span data-story="cameraShutterNote">a little smile?</span><svg viewBox="0 0 76 62" fill="none"><path d="M8 52C42 54 64 40 55 10M47 21L54 9L63 17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <p class="ar-camera-instruction"><span data-story="cameraInstruction">TAP THE RED SHUTTER</span> <span aria-hidden="true">&bull;</span> <span data-story="cameraInstructionEnd">KEEP THE FEELING</span></p>
        <svg class="ar-camera-flower" viewBox="0 0 100 150" fill="none" aria-hidden="true"><path d="M50 46C38 77 59 104 40 147" stroke="#85916d" stroke-width="1.8"/><path d="M47 99C28 100 25 88 28 82C41 82 51 91 47 99ZM49 116C61 98 74 98 78 104C75 118 60 122 49 116Z" fill="#9ba782"/><g fill="#fffdf0" stroke="#e0d1ad" stroke-width=".6"><ellipse cx="50" cy="26" rx="7" ry="18"/><ellipse cx="50" cy="26" rx="7" ry="18" transform="rotate(45 50 43)"/><ellipse cx="50" cy="26" rx="7" ry="18" transform="rotate(90 50 43)"/><ellipse cx="50" cy="26" rx="7" ry="18" transform="rotate(135 50 43)"/><ellipse cx="50" cy="26" rx="7" ry="18" transform="rotate(180 50 43)"/><ellipse cx="50" cy="26" rx="7" ry="18" transform="rotate(225 50 43)"/><ellipse cx="50" cy="26" rx="7" ry="18" transform="rotate(270 50 43)"/><ellipse cx="50" cy="26" rx="7" ry="18" transform="rotate(315 50 43)"/></g><circle cx="50" cy="43" r="10" fill="#d9b45c"/><circle cx="47" cy="40" r="5" fill="#ead18b"/></svg>
      </div>`
  });
})();
