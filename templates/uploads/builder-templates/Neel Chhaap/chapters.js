const instances = new WeakMap();
const lengths = { family: 2920, wheel: 4300, swatch: 2700 };
const ease = 'cubic-bezier(.28,.04,.19,1)';

function makePrintTracks(el, kind) {
  const effects = [];
  // Each chapter is one playhead. Paper, the first dye and the overprint keep
  // their relative timing across a reversal or a pause in a background tab.
  function add(selector, frames) {
    for (const actor of el.querySelectorAll(selector)) {
      const effect = actor.animate(frames, { duration: lengths[kind], fill: 'both' });
      effect.pause();
      effect.currentTime = 0;
      effects.push(effect);
    }
  }
  if (kind === 'wheel') {
    // The date strip and the numbered dial are geared together: 19 starts
    // beneath the index and each full figure advances the dial by one tick.
    const days = el.querySelectorAll('.nc-date-roll i').length;
    const ticks = el.querySelectorAll('.nc-dial-day').length;
    const travel = [
      { offset:0, progress:0, easing:'cubic-bezier(.32,.12,.22,1)' },
      { offset:.78, progress:1.009, easing:'ease-out' },
      { offset:.88, progress:1 }, { offset:1, progress:1 },
    ];
    add('.nc-chakri', travel.map(({ offset, progress, easing }) => ({
      offset, easing, transform:`rotate(${(1 - progress) * (days - 1) * 360 / ticks}deg)`,
    })));
    add('.nc-date-roll', travel.map(({ offset, progress, easing }) => ({
      offset, easing, transform:`translateY(${-100 * progress * (days - 1) / days}%)`,
    })));
    add('.nc-ringed-day', [
      { opacity:0 }, { opacity:0, offset:.69, easing:ease },
      { opacity:1, offset:.89 }, { opacity:1 },
    ]);
    add('.nc-date-result', [
      { opacity:0, transform:'translateY(4px)' },
      { opacity:0, transform:'translateY(4px)', offset:.72, easing:ease },
      { opacity:1, transform:'translateY(0)' },
    ]);
  } else if (kind === 'family') {
    for (const [side, sign] of [['left',-1],['right',1]]) {
      add('.nc-ribbon-' + side, [
        { transform:'translate(0, 0) rotate(0deg)', easing:'ease-out' },
        { transform:`translate(${-sign * 1.4}%, -1px) rotate(${sign * .55}deg)`,
          offset:side === 'left' ? .13 : .16, easing:'cubic-bezier(.38,.02,.24,1)' },
        { transform:`translate(${sign * 105}%, -4px) rotate(${sign * -3}deg)`, offset:.86 },
        { transform:`translate(${sign * 109}%, -4px) rotate(${sign * -3}deg)` },
      ]);
    }
    add('.nc-tie-mark', [
      { opacity:1, transform:'rotate(0deg) scale(1)', easing:'ease-out' },
      { opacity:1, transform:'rotate(-8deg) scale(.96)', offset:.14, easing:ease },
      { opacity:0, transform:'rotate(8deg) scale(.84)', offset:.37 },
      { opacity:0, transform:'rotate(8deg) scale(.84)' },
    ]);
    // The invocation and family heading are already printed on the cloth.
    // The two names appear outward from the knot as the selvedges withdraw.
    // The ribbon reveals horizontally; the script's capital loop rises above its line box.
    const tied = 'inset(-2rem 50% -1rem 50%)';
    const untied = 'inset(-2rem -1rem -1rem -1rem)';
    add('.nc-spouses', [
      { clipPath:tied },
      { clipPath:tied, offset:.17, easing:'cubic-bezier(.33,.04,.24,1)' },
      { clipPath:untied, offset:.79 },
      { clipPath:untied },
    ]);
    add('.nc-dedi-line', [
      { opacity:0, transform:'translateY(4px)' },
      { opacity:0, transform:'translateY(4px)', offset:.38, easing:ease },
      { opacity:1, transform:'translateY(0)', offset:.95 }, { opacity:1, transform:'translateY(0)' },
    ]);
  } else {
    // A concertina has one moving ridge. The two leaves turn by equal,
    // opposite angles in world space, keeping the free hem on the cloth.
    const fold = [
      { offset:0, angle:0, lift:0, easing:'cubic-bezier(.39,.16,.37,.97)' },
      { offset:.80, angle:87, lift:-1, easing:'ease-out' },
      { offset:.96, angle:90, lift:-3 }, { offset:1, angle:90, lift:-3 },
    ];
    add('.nc-proof-screen', fold.map(({ offset, angle, lift, easing }) => ({
      offset, easing, transform:`translateY(${-lift}px) rotateX(${-angle}deg)`,
    })));
    add('.nc-proof-top', fold.map(({ offset, angle, easing }) => ({
      offset, easing, transform:`rotateX(${2 * angle}deg)`,
    })));
    add('.nc-proof-top, .nc-proof-tail', [
      { opacity:1 }, { opacity:1, offset:.77, easing:'ease-in-out' },
      { opacity:0, offset:.95 }, { opacity:0 },
    ]);
    // The programme is inked underneath the cover. It stays readable right
    // up to the retreating hem, including halfway through a reverse fold.
    add('.nc-second-dye', [
      { opacity:.76, transform:'translate(5px, -2px)' },
      { opacity:.76, transform:'translate(5px, -2px)', offset:.48, easing:ease },
      { opacity:1, transform:'translate(0, 0)', offset:.93 }, { opacity:1, transform:'translate(0, 0)' },
    ]);
  }
  return effects;
}

export function initPrintChapters() {
  if (instances.has(document)) return instances.get(document);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [...document.querySelectorAll('[data-print]')].filter(el =>
    el.animate && !el.closest('[hidden]') && lengths[el.dataset.print] &&
    (el.dataset.print !== 'wheel' || el.querySelector('.nc-dial-day')))
    .map(el => ({ el, kind:el.dataset.print, effects:makePrintTracks(el, el.dataset.print), goal:null, ramp:0 }));
  if (!scenes.length) return () => {};
  function stopRamp(scene) {
    cancelAnimationFrame(scene.ramp);
    scene.ramp = 0;
  }
  function position(scene, end) {
    stopRamp(scene);
    for (const effect of scene.effects) { effect.pause(); effect.currentTime = end ? lengths[scene.kind] : 0; }
    scene.goal = end;
    scene.el.toggleAttribute('data-ink-settled', end);
  }
  function sync(scene) {
    const el = scene.el, state = el.dataset.sceneState, clock = scene.effects[0];
    if (!state) { position(scene,true); return; }
    if (reduced.matches || document.body.classList.contains('gentle') || document.body.classList.contains('paused-by-user')) {
      position(scene,true); return;
    }
    if (document.hidden || document.body.classList.contains('motion-paused')) {
      stopRamp(scene);
      for (const track of scene.effects) track.pause();
      return;
    }
    const end = state === 'open' || state === 'opening';
    if (!end && !el.hasAttribute('data-visible') && state === 'closed') { position(scene,false); return; }
    if (end && el.hasAttribute('data-scene-focus')) { position(scene,true); return; }
    const time = Math.min(lengths[scene.kind], Math.max(0, clock.currentTime ?? 0));
    if (end && time >= lengths[scene.kind] - .5 || !end && time <= .5) { position(scene,end); return; }
    if (scene.goal === end && clock.playState === 'running') return;
    const turning = scene.goal !== end && time > 1 && time < lengths[scene.kind] - 1;
    const targetRate = end ? 1 : -1.65;
    const startRate = turning ? Math.sign(targetRate) * .22 : targetRate;
    stopRamp(scene);
    scene.goal = end;
    el.removeAttribute('data-ink-settled');
    for (const track of scene.effects) {
      track.playbackRate = startRate;
      track.currentTime = time;
      track.play();
    }
    if (turning) {
      const start = performance.now();
      function accelerate(now) {
        const progress = Math.min(1, (now - start) / 175);
        const rate = startRate + (targetRate - startRate) * progress * (2 - progress);
        for (const track of scene.effects) track.updatePlaybackRate(rate);
        scene.ramp = progress < 1 ? requestAnimationFrame(accelerate) : 0;
      }
      scene.ramp = requestAnimationFrame(accelerate);
    }
  }
  function syncAll() { scenes.forEach(sync); }
  const environment = new MutationObserver(syncAll);
  environment.observe(document.body, { attributes:true, attributeFilter:['class'] });
  for (const scene of scenes) {
    scene.el.setAttribute('data-print-ready','');
    scene.watcher = new MutationObserver(() => sync(scene));
    scene.watcher.observe(scene.el, { attributes:true, attributeFilter:['data-scene-state','data-visible','data-scene-focus'] });
    scene.effects[0].onfinish = () => sync(scene);
    scene.el.addEventListener('focusin',syncAll);
    sync(scene);
  }
  reduced.addEventListener('change',syncAll);
  document.addEventListener('visibilitychange',syncAll);
  function destroy() {
    environment.disconnect(); reduced.removeEventListener('change',syncAll); document.removeEventListener('visibilitychange',syncAll);
    for (const scene of scenes) {
      stopRamp(scene);
      scene.watcher.disconnect(); scene.el.removeEventListener('focusin',syncAll); scene.effects[0].onfinish=null;
      scene.effects.forEach(effect => effect.cancel()); scene.el.removeAttribute('data-print-ready');scene.el.removeAttribute('data-ink-settled');
    }
    instances.delete(document);
  }
  instances.set(document,destroy);
  return destroy;
}
