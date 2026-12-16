/* Scene-specific keepsakes reuse existing artwork. No animation clock or scroll measurement. */
(() => {
  'use strict';
  if (window.LightPersonalization.isCardPreview) return;
  const root = document.querySelector('.after-memories');
  if (!root) return;
  const heart = '<svg viewBox="0 0 40 42" focusable="false"><path d="M20 32C-2 17 7 3 20 14 33 2 43 18 20 32Z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M18 35Q23 37 20 41" fill="none" stroke="currentColor" stroke-width=".7"/></svg>';
  const photo = (id, side) => `<span class="ma-keepsake ma-photo ma-photo-${side}"><img data-photo="${Number(id) - 1}" src="assets/photo-placeholder.svg" width="128" height="192" alt="" loading="lazy" decoding="async" draggable="false"></span>`;
  const wash = '<span class="ma-keepsake ma-watercolor"><img src="assets/romantic-watercolor-heart.webp" width="640" height="640" alt="" loading="lazy" decoding="async" draggable="false"></span>';
  const littleHeart = side => `<span class="ma-keepsake ma-heart ma-heart-${side}">${heart}</span>`;
  const petals = '<span class="ma-keepsake ma-petal ma-petal-one"></span><span class="ma-keepsake ma-petal ma-petal-two"></span>';
  const flower = '<span class="ma-keepsake ma-flower"><img src="assets/after-pressed-flower.webp" width="1024" height="1536" alt="" loading="lazy" decoding="async" draggable="false"></span>';
  const lights = '<span class="ma-keepsake ma-light ma-light-one"></span><span class="ma-keepsake ma-light ma-light-two"></span><span class="ma-keepsake ma-light ma-light-three"></span>';
  // The phone and box already have their own four small memory prints.
  // Each later scene has a distinct palette and a bounded set of edge motifs.
  const scenes = [
    { selector: '.pw-photo-weather', name: 'phone', art: wash + littleHeart('one') },
    { selector: '.am-memory-weather-pin', name: 'keepsakes', art: wash + petals },
    { selector: '.am-writing-world-pin', name: 'letter', art: photo('04', 'one') + photo('07', 'two') + littleHeart('one') + littleHeart('two') + petals },
    { selector: '.am-promise-world-pin', name: 'promises', art: photo('05', 'one') + photo('09', 'two') + wash + littleHeart('one') + '<span class="ma-keepsake ma-petal ma-petal-one"></span>' },
    { selector: '.am-plan-world-pin', name: 'plans', art: photo('05', 'one') + photo('07', 'two') + flower + littleHeart('one') + petals },
    { selector: '.am-evening-room', name: 'ending', art: photo('09', 'one') + littleHeart('one') + lights }
  ];
  scenes.forEach(({ selector, name, art }) => {
    const target = document.querySelector(selector);
    if (!target || target.querySelector('.memory-atmosphere')) return;
    const layer = document.createElement('div');
    layer.className = 'memory-atmosphere';
    layer.setAttribute('aria-hidden', 'true');
    layer.dataset.atmosphere = name;
    layer.innerHTML = art;
    // Only authored markup is parsed above. Customer URLs are assigned through
    // the DOM, and every generated edge print follows its original album slot.
    layer.querySelectorAll('[data-photo]').forEach(image => {
      if(!window.LightPersonalization.getConfig().photos[Number(image.dataset.photo)]?.src){image.parentElement.remove();return;}
      image.src = window.LightPersonalization.photo(Number(image.dataset.photo));
      image.onerror = () => { image.onerror = null; image.src = 'assets/photo-placeholder.svg'; };
    });
    target.append(layer);
  });
})();
