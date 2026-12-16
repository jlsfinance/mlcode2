/* A little swaying heart; a jar of light that keeps the recipient's name. */
(function () {
  'use strict';
  const story = (key, fallback) => window.ApologyExperience?.copy ? window.ApologyExperience.copy(key, fallback) : fallback;
  function storyText(node, key, fallback) { node.dataset.story = key; node.textContent = story(key, fallback); node.toggleAttribute('data-story-empty', !node.textContent.trim()); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = new URLSearchParams(location.search).has('cardPreview');
  const chime = document.querySelector('.archive-side-chime');
  const night = document.querySelector('.fireflies-section');
  if (!chime || !night) return;
  document.body.classList.add('sensory-ready');
  const catcher = chime.querySelector('.chime-catcher');
  const tubes = Array.from(chime.querySelectorAll('[data-chime-tube]'));
  const release = night.querySelector('.jar-release');
  const glass = night.querySelector('.jar-glass');
  const message = night.querySelector('.firefly-message');
  const canvas = night.querySelector('.firefly-canvas');
  const heartSpace = night.querySelector('.firefly-heart-space');
  const heartName = night.querySelector('.firefly-heart-name');
  const recipient = heartName.querySelector('[data-copy="to"]');
  const fullName = document.createElement('p');
  fullName.className = 'firefly-full-name';
  fullName.hidden = true;
  night.appendChild(fullName);
  const context = canvas.getContext('2d');
  // Reuse the soft glow instead of building 72 new radial gradients per frame.
  const glowSprite = document.createElement('canvas');
  glowSprite.width = glowSprite.height = 64;
  const glowContext = glowSprite.getContext('2d');
  if (glowContext) {
    const glow = glowContext.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, 'rgba(255,239,154,.66)');
    glow.addColorStop(.18, 'rgba(255,214,98,.24)');
    glow.addColorStop(1, 'rgba(244,186,66,0)');
    glowContext.fillStyle = glow; glowContext.fillRect(0, 0, 64, 64);
  }
  const music = document.getElementById('pocketful-music');
  const soundButton = document.querySelector('.pocketful-sound');
  const visible = new Map([[chime, false], [night, false]]);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const smooth = value => { const x = clamp(value, 0, 1); return x * x * (3 - 2 * x); };
  let leaving = false, raf = 0, previousTime = 0, clock = 0;
  let motionTime = 99, chimeTime = 0, drag = null, skipClickUntil = 0;
  const pendulums = [...tubes, catcher].map(() => ({ angle: 0, velocity: 0 }));
  const corkDuration = 6, lightReleaseDelay = 1.25, heartFormedAt = 6.25;
  let opened = false, lightTime = 0, audioContext = null, audioNodes = [];
  let geometry = null;
  const seeds = Array.from({ length: 72 }, (_, index) => ({
    phase: index * 2.39996323, seed: ((index * 73 + 19) % 101) / 101,
    side: index % 2 ? -1 : 1, trail: []
  }));
  const blocked = () => leaving || document.hidden || document.documentElement.classList.contains('ap-opening-active') || document.documentElement.classList.contains('ap-opening-pending');
  const moving = () => !preview && !reduce.matches && !blocked();
  const soundAllowed = () => !window.EAMusic?.suppressesNative() && !blocked() && visible.get(chime) && music && !music.paused;

  function stopTones() {
    audioNodes.forEach(node => { try { node.stop(); } catch (_) {} });
    audioNodes = [];
  }
  window.EAMusic?.registerNative(() => { stopTones(); if (audioContext?.state === 'running') audioContext.suspend().catch(() => {}); });
  function ring(amount) {
    if (!soundAllowed() || preview) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!audioContext) audioContext = new Audio();
      const play = () => {
        if (!soundAllowed()) return;
        stopTones();
        const now = audioContext.currentTime;
        [659.25, 783.99, 987.77].forEach((frequency, index) => {
          [1, 2.01].forEach((partial, harmonic) => {
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();
            const at = now + index * .14;
            oscillator.type = 'sine'; oscillator.frequency.value = frequency * partial;
            gain.gain.setValueAtTime(.0001, at);
            gain.gain.exponentialRampToValueAtTime((harmonic ? .004 : .024) * amount, at + .009);
            gain.gain.exponentialRampToValueAtTime(.0001, at + 1.8);
            oscillator.connect(gain); gain.connect(audioContext.destination);
            oscillator.start(at); oscillator.stop(at + 1.9);
            audioNodes.push(oscillator);
            oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); audioNodes = audioNodes.filter(node => node !== oscillator); };
          });
        });
      };
      if (audioContext.state === 'suspended') audioContext.resume().then(play).catch(() => {});
      else play();
    } catch (_) { /* The visual chime is complete with sound off. */ }
  }
  function breeze(amount = 1, releasedDrag = null) {
    if (preview || blocked()) return;
    const strength = clamp(amount, .45, 1.35);
    motionTime = 0;
    // Add energy to the motion already in progress. Never restart its phase.
    pendulums.forEach((pendulum, index) => {
      if (index === tubes.length && releasedDrag) {
        pendulum.angle = releasedDrag.angle;
        pendulum.velocity = clamp(releasedDrag.velocity, -40, 40);
      } else pendulum.velocity += strength * (index === tubes.length ? 18 : 11 - index);
    });
    chime.classList.add('has-been-touched');
    chime.classList.toggle('is-chiming', !reduce.matches);
    chime.dataset.chimeState = reduce.matches ? 'settled' : 'ringing';
    ring(strength * .75);
    sync();
  }
  catcher.addEventListener('pointerdown', event => {
    if (event.button !== 0 || preview || blocked()) return;
    const angle = pendulums[tubes.length].angle;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, angle, startAngle: angle, velocity: 0, at: performance.now(), moved: false };
    try { catcher.setPointerCapture(event.pointerId); } catch (_) {}
  });
  catcher.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
    if (Math.abs(dx) > 6) drag.moved = true;
    if (!drag.moved) return;
    if (event.cancelable) event.preventDefault();
    const angle = clamp(drag.startAngle + dx / Math.max(120, chime.querySelector('.chime-instrument').clientWidth) * 38, -18, 18);
    const now = performance.now();
    drag.velocity = (angle - drag.angle) / Math.max(.016, (now - drag.at) / 1000);
    drag.angle = angle; drag.at = now;
    if (!reduce.matches) {
      pendulums[tubes.length].angle = angle;
      pendulums[tubes.length].velocity = 0;
      catcher.style.setProperty('--chime-angle', `${angle}deg`);
    }
  });
  catcher.addEventListener('pointerup', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const last = drag; drag = null;
    if (last.moved) {
      if (performance.now() - last.at > 100) last.velocity = 0;
      skipClickUntil = performance.now() + 400;
      breeze(.65 + Math.abs(last.angle) / 20, last);
    }
  });
  catcher.addEventListener('pointercancel', () => { drag = null; });
  catcher.addEventListener('dragstart', event => event.preventDefault());
  catcher.addEventListener('click', () => { if (performance.now() >= skipClickUntil) breeze(); });
  catcher.disabled = preview;

  function drawChime(dt) {
    if (!visible.get(chime)) return;
    if (reduce.matches || preview) {
      pendulums.forEach(pendulum => { pendulum.angle = 0; pendulum.velocity = 0; });
      tubes.forEach(tube => tube.style.setProperty('--chime-angle', '0deg'));
      catcher.style.setProperty('--chime-angle', '0deg');
      chime.classList.remove('is-chiming');
      return;
    }
    motionTime += dt;
    // A continuous breeze drives real damped pendulums, including between taps.
    // This local clock pauses offscreen so re-entering never jumps to a new pose.
    const steps = Math.max(1, Math.ceil(dt / (1 / 120))), step = dt / steps;
    for (let i = 0; i < steps; i++) {
      chimeTime += step;
      pendulums.forEach((pendulum, index) => {
        if (index === tubes.length && drag && drag.moved) return;
        const heart = index === tubes.length;
        const frequency = heart ? 2.15 : 2.5 + index * .16;
        const wind = (heart ? 7.1 : 6.4 - index * .2) * Math.sin(chimeTime * 1.33 + index * .24)
          + 1.1 * Math.sin(chimeTime * .71 + index * .46);
        const acceleration = frequency * frequency * (wind - pendulum.angle) - .88 * pendulum.velocity;
        pendulum.velocity += acceleration * step;
        pendulum.angle += pendulum.velocity * step;
      });
    }
    tubes.forEach((tube, index) => tube.style.setProperty('--chime-angle', `${pendulums[index].angle.toFixed(3)}deg`));
    if (!drag || !drag.moved) catcher.style.setProperty('--chime-angle', `${pendulums[tubes.length].angle.toFixed(3)}deg`);
    if (motionTime >= 11) { chime.classList.remove('is-chiming'); chime.dataset.chimeState = 'breezing'; }
  }

  function fitName() {
    recipient.style.removeProperty('font-size');
    const value = recipient.textContent.trim() || 'You';
    const long = value.length > 90;
    night.classList.toggle('has-long-name', long);
    night.classList.toggle('has-wide-name', value.length > 35);
    fullName.hidden = !long;
    fullName.textContent = long ? story('jarFullName', `With all my love, for ${value}.`) : '';
    if (!long) {
      let size = parseFloat(getComputedStyle(recipient).fontSize);
      const limit = heartName.clientHeight - (value.length > 35 ? 4 : 42);
      while (size > 18 && (recipient.scrollHeight > limit || recipient.scrollWidth > heartName.clientWidth)) {
        size -= 1;
        recipient.style.fontSize = `${size}px`;
      }
    }
  }
  function measure() {
    const copyHeight = night.querySelector('.firefly-copy').offsetHeight;
    const extra = Math.max(0, Math.ceil(copyHeight - (innerWidth <= 700 ? 315 : 410)));
    const extraValue = extra + 'px';
    if (night.style.getPropertyValue('--story-extra') !== extraValue) night.style.setProperty('--story-extra', extraValue);
    // Reserve the tallest message before the recipient opens the jar. Its
    // changing words must not cover the glass or move the scene during flight.
    const messageHeight = reserveCopyHeight(message, ['jarInitialMessage', 'jarFlyingMessage', 'jarRevealedMessage']);
    const hintHeight = reserveCopyHeight(night.querySelector('.jar-hint'), ['jarInitialHint', 'jarOpenHint']);
    const lowerExtra = innerWidth <= 700 ? Math.max(0, messageHeight + hintHeight - 58) : Math.max(0, messageHeight - 70);
    const lowerValue = Math.ceil(lowerExtra) + 'px';
    if (night.style.getPropertyValue('--story-lower-extra') !== lowerValue) night.style.setProperty('--story-lower-extra', lowerValue);
    fitName();
    const bounds = night.getBoundingClientRect(), jar = glass.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const canvasWidth = Math.round(bounds.width * ratio), canvasHeight = Math.round(bounds.height * ratio);
    if (canvas.width !== canvasWidth) canvas.width = canvasWidth;
    if (canvas.height !== canvasHeight) canvas.height = canvasHeight;
    if (context) context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const obstacles = Array.from(night.querySelectorAll('.firefly-copy,.firefly-message,.jar-hint')).map(node => {
      const r = node.getBoundingClientRect();
      return { left: r.left - bounds.left - 10, right: r.right - bounds.left + 10, top: r.top - bounds.top - 8, bottom: r.bottom - bounds.top + 8 };
    });
    const heart = heartSpace.getBoundingClientRect();
    geometry = { width: bounds.width, height: bounds.height, jar: { x: jar.left - bounds.left, y: jar.top - bounds.top, width: jar.width, height: jar.height }, heart: { x:heart.left-bounds.left, y:heart.top-bounds.top, width:heart.width, height:heart.height }, obstacles };
    seeds.forEach(seed => { seed.trail = []; });
    renderLights();
  }
  function reserveCopyHeight(node, keys) {
    const probe = node.cloneNode(false);
    probe.removeAttribute('data-story');
    probe.removeAttribute('data-story-empty');
    probe.removeAttribute('role');
    probe.removeAttribute('aria-live');
    probe.setAttribute('aria-hidden', 'true');
    Object.assign(probe.style, { position: 'fixed', left: '-10000px', top: '0', bottom: 'auto', width: node.getBoundingClientRect().width + 'px', height: 'auto', visibility: 'hidden', pointerEvents: 'none' });
    night.appendChild(probe);
    let height = 0;
    keys.forEach(key => { probe.textContent = story(key, ''); height = Math.max(height, probe.offsetHeight); });
    probe.remove();
    return height;
  }
  function openJar() {
    if (preview || blocked() || opened) return;
    opened = true; lightTime = 0;
    night.classList.add('is-open');
    release.setAttribute('aria-expanded', 'true');
    release.setAttribute('aria-disabled', 'true');
    personalizeJarAction();
    storyText(night.querySelector('.jar-hint'), 'jarOpenHint', 'A little light. A lot of love.');
    storyText(message, 'jarFlyingMessage', 'Watch where all this love goes…');
    if (reduce.matches) { lightTime = heartFormedAt + 1; revealName(); }
    measure(); sync();
  }
  function revealName() {
    if (night.classList.contains('name-revealed')) return;
    night.classList.add('lights-released', 'name-revealed');
    storyText(message, 'jarRevealedMessage', 'Mere dil mein tum the. Tum ho.');
    personalizeJarAction();
    heartSpace.setAttribute('aria-hidden', 'false');
  }
  release.setAttribute('aria-expanded', 'false');
  release.disabled = preview;
  release.addEventListener('click', openJar);
  let jarPointer = null;
  release.addEventListener('pointerdown', event => {
    if (event.button !== 0 || preview || blocked() || opened) return;
    jarPointer = { x: event.clientX, y: event.clientY, id: event.pointerId };
    try { release.setPointerCapture(event.pointerId); } catch (_) {}
  });
  release.addEventListener('pointerup', event => {
    if (jarPointer && event.pointerId === jarPointer.id && jarPointer.y - event.clientY > 18 && Math.abs(jarPointer.x - event.clientX) < 65) openJar();
    jarPointer = null;
  });
  release.addEventListener('pointercancel', () => { jarPointer = null; });

  function inside(seed, time) {
    const j = geometry.jar;
    return { x: j.x + j.width * (.5 + Math.sin(seed.phase + time * .55) * (.10 + seed.seed * .17)), y: j.y + j.height * (.39 + seed.seed * .4 + Math.cos(seed.phase + time * .45) * .035) };
  }
  function heartPoint(seed, index) {
    const h = geometry.heart;
    const t = index / seeds.length * Math.PI * 2;
    const cx = h.x+h.width*.5, cy=h.y+h.height*.43;
    const rx=h.width*.46, ry=h.height*.48;
    return { x:cx+rx*Math.pow(Math.sin(t),3), y:cy-ry*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/17 };
  }
  function flight(seed, index) {
    const j = geometry.jar, t = lightTime - lightReleaseDelay - index * .012;
    const start = inside(seed, 0);
    const neck = { x: j.x + j.width * .499, y: j.y + j.height * .038 };
    if (t < .45) return inside(seed, clock);
    if (t < 1.12) { const f = smooth((t - .45) / .67); return { x: start.x + (neck.x - start.x) * f, y: start.y + (neck.y - start.y) * f }; }
    const target = heartPoint(seed, index);
    if (t < 4.0) {
      const f = smooth((t - 1.12) / 2.88), inv = 1 - f;
      const control = { x: neck.x + seed.side * (65 + seed.seed * 100), y: Math.min(neck.y, target.y) - 70 };
      return { x: inv * inv * neck.x + 2 * inv * f * control.x + f * f * target.x, y: inv * inv * neck.y + 2 * inv * f * control.y + f * f * target.y };
    }
    // They keep the heart. Only a tiny living shimmer remains after the name appears.
    return { x:target.x+Math.sin(clock*.8+seed.phase)*1.3, y:target.y+Math.cos(clock*.7+seed.phase)*1.3 };
  }
  function shine(x, y, radius, alpha, star) {
    if (glowContext) {
      context.globalAlpha = alpha;
      context.drawImage(glowSprite, x - radius * 8, y - radius * 8, radius * 16, radius * 16);
      context.globalAlpha = 1;
    }
    context.fillStyle = `rgba(255,249,205,${alpha})`; context.beginPath(); context.arc(x, y, radius, 0, Math.PI * 2); context.fill();
    if (star) { context.strokeStyle = `rgba(255,239,170,${alpha * .6})`; context.lineWidth = .65; context.beginPath(); context.moveTo(x - radius * 3, y); context.lineTo(x + radius * 3, y); context.moveTo(x, y - radius * 3); context.lineTo(x, y + radius * 3); context.stroke(); }
  }
  function renderLights() {
    if (!geometry || !context) return;
    const { width, height, obstacles } = geometry;
    context.clearRect(0, 0, width, height);
    // The sky has its own quieter clock; the fireflies remain the bright subject.
    for (let i = 0; i < 22; i++) {
      const x = (i * 179.37 % width), y = (i * 67.71 % (height * .55));
      context.fillStyle = `rgba(212,224,234,${.12 + .07 * Math.sin(clock * .6 + i)})`;
      context.fillRect(x, y, .8, .8);
    }
    if(opened && lightTime>heartFormedAt-.35) {
      // A faint continuous filament makes the silhouette legible between the lights.
      context.strokeStyle=`rgba(247,219,136,${Math.min(.22,(lightTime-(heartFormedAt-.35))*.11)})`;
      context.lineWidth=1;
      context.beginPath();
      seeds.forEach((seed,index)=>{ const p=heartPoint(seed,index); index?context.lineTo(p.x,p.y):context.moveTo(p.x,p.y); });
      context.closePath(); context.stroke();
    }
    seeds.forEach((seed, index) => {
      const point = opened ? flight(seed, index) : inside(seed, clock);
      const obstructed = opened && obstacles.some(r => point.x > r.left && point.x < r.right && point.y > r.top && point.y < r.bottom);
      const alpha = (.52 + .42 * Math.sin(clock * (1.6 + seed.seed) + seed.phase) ** 2) * (obstructed ? .07 : 1);
      if (opened && lightTime < heartFormedAt + 1 && !reduce.matches && !obstructed) {
        seed.trail.push(point); if (seed.trail.length > 6) seed.trail.shift();
        context.strokeStyle = `rgba(241,211,132,${alpha * .16})`; context.lineWidth = .8;
        context.beginPath(); seed.trail.forEach((p, i) => i ? context.lineTo(p.x, p.y) : context.moveTo(p.x, p.y)); context.stroke();
      }
      shine(point.x, point.y, .9 + seed.seed * .8, alpha, index % 7 === 0 && alpha > .9);
    });
  }
  function tick(time) {
    raf = 0;
    if (!moving()) return;
    const dt = previousTime ? Math.min(.05, (time - previousTime) / 1000) : 0;
    previousTime = time; clock += dt;
    if (visible.get(chime)) drawChime(dt);
    if (visible.get(night)) {
      if (opened) {
        lightTime += dt;
        if (lightTime > lightReleaseDelay + .45) night.classList.add('lights-released');
        if (lightTime > heartFormedAt) revealName();
        night.classList.toggle('cork-resting', lightTime >= corkDuration);
      }
      renderLights();
    }
    if (visible.get(chime) || visible.get(night)) raf = requestAnimationFrame(tick);
  }
  function sync() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    previousTime = 0;
    night.classList.toggle('sensory-moving', moving() && visible.get(night));
    if (!soundAllowed()) stopTones();
    if (blocked()) return;
    if (reduce.matches || preview) {
      drag = null; drawChime(0);
      if (opened) { lightTime = heartFormedAt + 1; night.classList.add('cork-resting'); revealName(); }
      renderLights();
    } else if (visible.get(chime) || visible.get(night)) raf = requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { entries.forEach(entry => visible.set(entry.target, entry.isIntersecting)); sync(); }, { threshold: 0 });
    observer.observe(chime); observer.observe(night);
  } else { visible.set(chime, true); visible.set(night, true); }
  let layoutFrame = 0;
  function scheduleMeasure() {
    if (layoutFrame) return;
    layoutFrame = requestAnimationFrame(() => { layoutFrame = 0; measure(); });
  }
  if ('ResizeObserver' in window) { const observer = new ResizeObserver(scheduleMeasure); observer.observe(night); observer.observe(glass); }
  glass.addEventListener('load', measure);
  window.addEventListener('resize', measure, { passive: true });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('apology:opening-start', sync);
  document.addEventListener('apology:opened', sync);
  document.addEventListener('apology:config', measure);
  function personalizeJarAction() {
    const label = release.querySelector('.sr-only');
    if (night.classList.contains('name-revealed')) {
      const name = recipient.textContent.trim() || 'you';
      storyText(label, 'jarRevealedAction', `The jar is open. A heart of light holds ${name.length <= 90 ? name : 'your name'}.`);
    } else if (opened) {
      storyText(label, 'jarOpeningAction', 'The jar is open. A heart of light is forming for you.');
    } else storyText(label, 'jarActionLabel', 'Lift the little cork');
    release.setAttribute('aria-label', label.textContent);
  }
  function personalizeActions() {
    catcher.setAttribute('aria-label', story('chimeActionLabel', 'Give the little heart a gentle breeze'));
    personalizeJarAction();
  }
  document.addEventListener('apology:config', personalizeActions);
  personalizeActions();
  new MutationObserver(()=>{ measure(); }).observe(recipient,{childList:true,subtree:true,characterData:true});
  if(document.fonts) document.fonts.ready.then(measure);
  reduce.addEventListener('change', sync);
  if (music) { music.addEventListener('pause', stopTones); music.addEventListener('error', stopTones); }
  if (soundButton) soundButton.addEventListener('click', () => { if (!soundAllowed()) stopTones(); });
  window.addEventListener('pagehide', () => { leaving = true; drag = null; sync(); if (audioContext) audioContext.suspend().catch(() => {}); });
  window.addEventListener('pageshow', () => { leaving = false; sync(); });
  measure(); sync();
}());
