(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('cardPreview')) return;
  var asset = '/wedding-invitations/uploads/apology-assets/pocketful/watercolor-heart-pink.webp';
  var phases = [.34, .58, .46, .20, .68, .39, .53, .12, .29, .62];
  function random(min, max) { return min + Math.random() * (max - min); }
  function place(heart, index, opening) {
    // Spread the watercolor across the paper; position changes happen only
    // at the invisible start of an iteration, never while the heart is shown.
    var column = index % 2;
    var row = Math.floor(index / 2);
    heart.style.setProperty('--heart-x', random(column ? 67 : 4, column ? 96 : 33).toFixed(1) + '%');
    heart.style.setProperty('--heart-y', (row * (opening ? 24 : 18) + random(8, opening ? 21 : 18)).toFixed(1) + '%');
    heart.style.setProperty('--heart-size', random(160, 270).toFixed(1) + 'px');
    heart.style.setProperty('--heart-mobile-size', random(110, 190).toFixed(1) + 'px');
    heart.style.setProperty('--heart-angle', random(-21, 21).toFixed(1) + 'deg');
    heart.style.setProperty('--heart-drift', random(-18, 18).toFixed(1) + 'px');
    heart.style.setProperty('--heart-opacity', random(.30, .42).toFixed(2));
  }
  function mount(section, opening) {
    if (section.closest('.film-hero, #home') || section.querySelector(':scope > .background-hearts')) return;
    var backdrop = document.createElement('div');
    backdrop.className = 'background-hearts' + (opening ? ' is-opening' : '');
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.classList.toggle('is-document-hidden', document.hidden);
    for (var i = 0; i < (opening ? 8 : 10); i++) {
      var heart = document.createElement('span');
      heart.className = 'background-heart';
      var image = document.createElement('img');
      image.src = asset;
      image.alt = '';
      image.width = 512;
      image.height = 512;
      image.draggable = false;
      image.decoding = 'async';
      heart.appendChild(image);
      var duration = random(6.5, 9);
      heart.style.setProperty('--heart-time', duration.toFixed(2) + 's');
      // Several begin at their soft full bloom, so the background is present
      // immediately instead of waiting through an empty first animation cycle.
      heart.style.setProperty('--heart-delay', (-duration * phases[i]).toFixed(2) + 's');
      place(heart, i, opening);
      (function (node, index) {
        node.addEventListener('animationiteration', function (event) {
          if (event.target === node && event.animationName === 'background-heart-bloom') place(node, index, opening);
        });
      }(heart, i));
      backdrop.appendChild(heart);
    }
    section.appendChild(backdrop);
  }
  function mountOpening() {
    var opening = document.querySelector('.ap-opening[data-theme="pocketful"]');
    if (opening) mount(opening, true);
  }
  document.querySelectorAll('[data-love-garden]').forEach(function (section) {
    mount(section, false);
  });
  document.addEventListener('apology:opening-start', mountOpening);
  document.addEventListener('visibilitychange', function () {
    document.querySelectorAll('.background-hearts').forEach(function (backdrop) {
      backdrop.classList.toggle('is-document-hidden', document.hidden);
    });
  });
  mountOpening();
}());
