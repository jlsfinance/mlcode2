/* Palace glints and a quiet fall of gold hearts; animation lives only in the visible scene. */
(function () {
  'use strict';
  const layers = Array.from(document.querySelectorAll('[data-gold-dust]'))
    .filter(layer => layer.dataset.dustReady !== 'true');
  layers.forEach(layer => { layer.dataset.active = 'false'; });
  const engine = window.Motion;
  if (!layers.length || !engine || typeof engine.animate !== 'function') return;

  const gate = document.getElementById('gate');
  const hero = document.getElementById('home');
  const menu = document.getElementById('nav-menu');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fields = [];
  let heroVisible = typeof IntersectionObserver !== 'function';
  let pageSuspended = false;

  // Stable variation: the same light field returns after replay, without per-frame random work.
  function randomFrom(seed) {
    let value = seed;
    return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
  }
  layers.forEach(layer => {
    const kind = layer.dataset.goldDust;
    if (kind !== 'gate' && kind !== 'hero') return;
    layer.dataset.dustReady = 'true';
    const random = randomFrom(kind === 'gate' ? 2146 : 6391);
    const controls = [], motes = [];
    let heartLayer = null;
    const count = kind === 'gate' ? 42 : 28;
    try {
      for (let index = 0; index < count; index++) {
        const mote = document.createElement('span');
        const bottom = index % 3 !== 2;
        const soft = index % 11 === 0;
        const size = soft ? 7 + random() : 2.4 + random() * 3.2;
        const left = bottom ? 3 + random() * 94 : (index % 2 ? 83 : 2) + random() * 15;
        const top = bottom ? 88 + random() * 14 : 25 + random() * 65;
        const travel = bottom ? 55 + random() * 70 : 20 + random() * 40;
        const drift = (random() - .5) * (bottom ? 30 : 16);
        const duration = 9 + random() * 6;
        const peak = (soft ? .5 : bottom ? .72 : .6) + random() * (soft ? .2 : .26);
        mote.className = 'gold-mote';
        mote.dataset.sprite = String(index % 3);
        mote.style.left = left.toFixed(2) + '%';
        mote.style.top = top.toFixed(2) + '%';
        mote.style.setProperty('--mote-size', size.toFixed(2) + 'px');
        mote.style.setProperty('--mote-softness', (soft ? .9 : .1 + random() * .25).toFixed(2) + 'px');
        layer.appendChild(mote); motes.push(mote);
        const transform = [0, .18, .55, 1].map(progress =>
          'translate3d(' + (drift * progress).toFixed(2) + 'px,' + (-travel * progress).toFixed(2) + 'px,0)');
        const control = engine.animate(mote, {
          transform, opacity:[0, peak, peak * .72, 0]
        }, {duration, times:[0,.18,.55,1], repeat:Infinity, ease:'linear', autoplay:false});
        controls.push(control);
        control.pause();
        control.time = duration * (.08 + random() * .84);
      }
      // The hearts sit behind the keepsake, so the lid and travelling ring always
      // retain a clean silhouette. Their field shares the motes' pause lifecycle.
      const world = kind === 'gate' && document.getElementById('gate-scene');
      if (world) {
        heartLayer = document.createElement('div');
        heartLayer.className = 'gold-dust gold-heart-field';
        heartLayer.dataset.active = 'false';
        heartLayer.setAttribute('aria-hidden', 'true');
        world.appendChild(heartLayer);
        for (let index = 0; index < 20; index++) {
          const heart = document.createElement('span');
          const size = 13 + random() * 10;
          const drift = 12 + random() * 16;
          const angle = -18 + random() * 36;
          const duration = 18 + random() * 10;
          const peak = .18 + random() * .12;
          heart.className = 'gold-heart';
          heart.style.left = (3 + (index % 10) * 9.5 + random() * 3).toFixed(2) + '%';
          heart.style.setProperty('--heart-size', size.toFixed(2) + 'px');
          heart.style.setProperty('--heart-softness', (index % 3 === 0 ? .7 : .15) + 'px');
          heartLayer.appendChild(heart);
          const control = engine.animate(heart, {
            transform:[
              'translate3d(0,0,0) rotate(' + angle.toFixed(2) + 'deg)',
              'translate3d(' + drift.toFixed(2) + 'px,36svh,0) rotate(' + (angle + 14).toFixed(2) + 'deg)',
              'translate3d(' + (-drift * .4).toFixed(2) + 'px,82svh,0) rotate(' + (angle - 9).toFixed(2) + 'deg)',
              'translate3d(' + (drift * .25).toFixed(2) + 'px,118svh,0) rotate(' + (angle + 7).toFixed(2) + 'deg)'
            ],
            opacity:[0, peak, peak * .85, 0]
          }, {duration, times:[0,.3,.7,1], repeat:Infinity, ease:'linear', autoplay:false});
          controls.push(control);
          control.pause();
          // Distribute depths independently of horizontal lanes, keeping a
          // softly populated field visible from the very first frame.
          control.time = duration * (.08 + ((index * .381966) % .84));
        }
      }
      fields.push({layer, heartLayer, kind, controls, active:null});
    } catch (_) {
      // A missing browser animation feature leaves the existing artwork untouched.
      controls.forEach(control => control.stop());
      motes.forEach(mote => mote.remove());
      if (heartLayer) heartLayer.remove();
    }
  });
  if (!fields.length) return;

  function sync() {
    const allowed = !document.hidden && !reduced.matches && !pageSuspended;
    fields.forEach(field => {
      const sceneVisible = field.kind === 'gate'
        ? gate && !gate.hidden
        : gate && gate.hidden && hero && hero.classList.contains('entered') && heroVisible && (!menu || menu.hidden);
      const active = Boolean(allowed && sceneVisible);
      field.layer.dataset.active = String(active);
      if (field.heartLayer) field.heartLayer.dataset.active = String(active);
      if (field.active === active) return;
      field.active = active;
      field.controls.forEach(control => active ? control.play() : control.pause());
    });
  }
  if (typeof IntersectionObserver === 'function' && hero) {
    new IntersectionObserver(entries => {
      heroVisible = entries.some(entry => entry.target === hero && entry.isIntersecting);
      sync();
    }, {threshold:.05}).observe(hero);
  }
  if (typeof MutationObserver === 'function') {
    const observer = new MutationObserver(sync);
    if (gate) observer.observe(gate, {attributes:true, attributeFilter:['hidden']});
    if (hero) observer.observe(hero, {attributes:true, attributeFilter:['class']});
    if (menu) observer.observe(menu, {attributes:true, attributeFilter:['hidden']});
  }
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  window.addEventListener('pagehide', () => { pageSuspended = true; sync(); });
  window.addEventListener('pageshow', () => { pageSuspended = false; sync(); });
  sync();
})();
