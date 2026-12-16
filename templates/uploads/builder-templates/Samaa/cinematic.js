/* Original artwork is reused as independent physical and ambient layers. */
(() => {
  'use strict';
  if (!window.SamaaTemplate) return;
  const q = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const bounds = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const n = bounds(value); return n * n * (3 - 2 * n); };
  const options = window.SamaaTemplate.params;
  const vow = q('#our-promise');
  const firstWhisper = q('.vow-whisper', vow);
  const controls = all('.guest-controls button');
  const fixedVow = options.has('vowPose') ? bounds(Number(options.get('vowPose')) || 0) : null;
  let vowProgress = 0, vowHold = 0, vowActive = false;

  function image(name) {
    const img = document.createElement('img');
    img.src = `assets/${name}.webp`;
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;
    return img;
  }

  function bird(reverse, index) {
    const flight = document.createElement('div');
    flight.className = `bird-flight${reverse ? ' return-flight' : ''}`;
    flight.dataset.ambientObject = 'bird';
    flight.style.setProperty('--flight-phase', `${-(index * 3.7 + (reverse ? 17 : 2))}s`);
    const sprite = document.createElement('div');
    sprite.className = 'bird-sprite';
    flight.append(sprite);
    return flight;
  }

  function butterfly(reverse, index) {
    const flight = document.createElement('div');
    flight.className = `butterfly-flight${reverse ? ' butterfly-right' : ''}`;
    flight.dataset.ambientObject = 'butterfly';
    flight.style.setProperty('--phase', `${-(index * 1.7 + (reverse ? 13 : 4))}s`);
    const body = document.createElement('div');
    body.className = 'butterfly-body';
    for (const side of ['left', 'right']) {
      const half = document.createElement('div');
      half.className = `butterfly-half butterfly-wing-${side}`;
      half.append(image('garden-butterfly-v2'));
      body.append(half);
    }
    flight.append(body);
    return flight;
  }

  function lantern(right, index) {
    const anchor = document.createElement('div');
    anchor.className = `lantern-anchor${right ? ' right' : ''}`;
    anchor.dataset.ambientObject = 'lantern';
    anchor.style.setProperty('--phase', `${-(index * 1.9 + (right ? 3.2 : 1))}s`);
    anchor.style.setProperty('--sway', `${right ? 6.6 : 5.8}s`);
    anchor.style.setProperty('--glow', `${right ? 5.3 : 4.1}s`);
    const sway = document.createElement('div');
    sway.className = 'lantern-sway';
    const glow = document.createElement('span');
    glow.className = 'lantern-local-glow';
    sway.append(image('brass-lantern-v2'), glow);
    anchor.append(sway);
    return anchor;
  }

  function ambient(root, kind, index, lamps = false) {
    const layer = document.createElement('div');
    layer.className = `ambient-layer ambient-${kind}${lamps ? ' ambient-lanterns' : ''}`;
    layer.setAttribute('aria-hidden', 'true');
    if (kind === 'day') layer.append(bird(false, index), bird(true, index), butterfly(false, index), butterfly(true, index));
    if (kind === 'night') {
      for (let n = 0; n < 7; n++) {
        const glow = document.createElement('i');
        glow.className = 'firefly';
        glow.style.setProperty('--firefly-x', `${n % 2 ? 87 + n % 7 : 3 + n % 7}%`);
        glow.style.setProperty('--firefly-y', `${47 + n * 5}%`);
        glow.style.setProperty('--firefly-time', `${15 + n % 5 * 2}s`);
        glow.style.setProperty('--pulse', `${3.9 + n * .31}s`);
        glow.style.setProperty('--phase', `${-n * 2.3}s`);
        layer.append(glow);
      }
    }
    if (lamps) layer.append(lantern(false, index), lantern(true, index));
    root.append(layer);
    return layer;
  }

  const scenes = [
    [q('.arrival'), 'day', true],
    [q('.letter-stage'), 'day', false],
    [q('.promise-stage'), 'day', true],
    [q('.date-section'), 'day', false],
    [q('.memories-section'), 'day', false],
    [q('.venue-picture'), 'day', false],
    [q('.rsvp-section'), 'day', false],
    [q('.farewell'), 'night', false]
  ];
  scenes.forEach(([root, kind, lamps], index) => { if (root) ambient(root, kind, index, lamps); });
  const portal = ambient(q('.threshold-rig'), 'cover', 12, true);
  portal.classList.add('portal-lanterns');

  const visibleScenes = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.classList.toggle('ambient-active', entry.isIntersecting));
  }, { rootMargin: '80px 0px', threshold: 0 });
  scenes.forEach(([root]) => { if (root) visibleScenes.observe(root); });
  const eventScenes = new Set();
  function connectEventScenes() {
    for (const stage of eventScenes) {
      if (!stage.isConnected) {
        visibleScenes.unobserve(stage);
        eventScenes.delete(stage);
      }
    }
    for (const [index, stage] of all('[data-samaa-ceremony] .scene-stage').entries()) {
      if (eventScenes.has(stage)) continue;
      const evening = stage.closest('[data-samaa-ceremony]').dataset.samaaCeremony === 'walima';
      ambient(stage, evening ? 'night' : 'day', index + 4, evening);
      visibleScenes.observe(stage);
      eventScenes.add(stage);
    }
  }
  connectEventScenes();
  document.addEventListener('samaa:configuration', connectEventScenes);

  function paintVow(value) {
    const p = smooth(value);
    vow.style.setProperty('--vow-progress', p.toFixed(4));
    vow.style.setProperty('--bride-voice', smooth((p - .14) / .35).toFixed(4));
    vow.style.setProperty('--groom-voice', smooth((p - .45) / .36).toFixed(4));
    vow.style.setProperty('--both-voices', smooth((p - .73) / .27).toFixed(4));
    vow.dataset.vowProgress = value.toFixed(3);
  }
  paintVow(fixedVow ?? 0);

  function update(dt, state) {
    if (!state.entered || vow.hidden) return;
    if (fixedVow !== null) { paintVow(fixedVow); return; }
    const { viewportTop, viewportHeight } = state;
    const viewportBottom = viewportTop + viewportHeight;
    const caption = firstWhisper.getBoundingClientRect();
    const visible = Math.min(caption.bottom, viewportBottom) - Math.max(caption.top, viewportTop);
    // The control bar spans the viewport, but only its buttons can cover a caption.
    let readingBottom = viewportBottom;
    for (const button of controls) {
      const box = button.getBoundingClientRect();
      if (box.height && box.left < caption.right && box.right > caption.left) {
        readingBottom = Math.min(readingBottom, box.top);
      }
    }
    const visibleAboveControls = Math.min(caption.bottom, readingBottom) - Math.max(caption.top, viewportTop);
    const inPlace = visibleAboveControls >= Math.min(caption.height, viewportHeight * .6) * .6;
    vowHold = inPlace ? vowHold + dt : 0;
    if (vowHold >= 100) vowActive = true;
    if (caption.top >= viewportBottom || (caption.bottom <= viewportTop && vow.getBoundingClientRect().bottom <= viewportTop)) {
      vowActive = false;
      vowHold = 0;
    }
    let next = vowProgress;
    if (state.gentle) next = 1;
    else if (!vowActive) next = 0;
    else if (visible > 0) next = bounds(next + dt / 2000);
    if (next !== vowProgress) { vowProgress = next; paintVow(next); }
  }
  window.CourtyardMotion = Object.freeze({
    update,
    revealPromise() {
      vowActive = true;
      vowProgress = 1;
      paintVow(1);
    }
  });

  /* Review-only normalized loop snapshots. No audit controls appear to guests. */
  if (options.has('ambientPose')) {
    const pose = Math.min(.999, bounds(Number(options.get('ambientPose')) || 0));
    requestAnimationFrame(() => {
      all('.ambient-layer *, .branch, .letter-branch, .date-floral, .rsvp-branch, .vow-jasmine, .petal, .sun-wash, .water-light').forEach(node => {
        const duration = getComputedStyle(node).animationDuration.split(',').map(Number.parseFloat);
        if (!duration.some(value => value > 0)) return;
        node.style.animationDelay = duration.map(value => `${-value * pose}s`).join(',');
        node.style.animationPlayState = 'paused';
      });
      document.body.dataset.ambientPose = pose;
    });
  }
})();
