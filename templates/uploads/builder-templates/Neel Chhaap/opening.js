const instances = new WeakMap();
const RUN = 4900;

export function initOpening({ card = false, onChange = () => {} } = {}) {
  const root = document.documentElement;
  const dialog = document.getElementById('opening');
  if (instances.has(dialog)) return instances.get(dialog);
  const journey = document.getElementById('journey');
  const trigger = dialog.querySelector('.press-trigger');
  const skip = dialog.querySelector('.press-skip');
  const table = dialog.querySelector('.press-worktop');
  const dyeMark = dialog.querySelector('#press-dye-mark');
  const cloth = table.querySelector('.press-cloth');
  const field = cloth.querySelector('.press-field');
  const station = field.querySelector('.press-station');
  const block = dialog.querySelector('.press-block');
  const impression = dialog.querySelector('.press-impression');
  const hero = document.querySelector('.neel-portrait');
  const inkPlate = hero.cloneNode(false);
  inkPlate.className = 'neel-ink-plate';
  inkPlate.alt = '';
  inkPlate.setAttribute('aria-hidden','true');
  hero.after(inkPlate);
  // The press and the portrait are the same customer photo, including its crop.
  const photo = new MutationObserver(() => {
    if (hero.src !== inkPlate.src) inkPlate.src = hero.src;
    for (const key of ['object-fit', 'object-position']) {
      inkPlate.style.setProperty(key, hero.style.getPropertyValue(key), hero.style.getPropertyPriority(key));
    }
  });
  photo.observe(hero, { attributes: true, attributeFilter: ['src', 'style'] });
  const bleed = new Image();
  if (!card) bleed.src = new URL('./assets/lotus-bleed.webp', import.meta.url).href;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = [];
  let state = 'closed';
  let generation = 0;
  let effects = [];
  let focusFrame = 0;
  let resizeFrame = 0;
  let aperture;
  const still = () => reduced.matches || document.body.classList.contains('gentle') || document.body.classList.contains('paused-by-user');
  const blocked = () => document.hidden || document.body.classList.contains('motion-paused');

  function listen(node, event, callback) {
    node.addEventListener(event, callback);
    listeners.push(() => node.removeEventListener(event, callback));
  }
  function setState(next) {
    state = next;
    root.dataset.entry = next;
    journey.inert = next !== 'arrived';
    document.body.classList.toggle('entered', next === 'arrived');
    document.body.classList.toggle('opening-travelling', next === 'travelling');
    onChange(next);
  }
  function clear() {
    generation++;
    cancelAnimationFrame(focusFrame);
    cancelAnimationFrame(resizeFrame);
    aperture = null;
    for (const effect of effects) effect.cancel();
    effects = [];
    dialog.classList.remove('pointer-lift','keyboard-lift');
    dialog.removeAttribute('data-lifting');
    trigger.removeAttribute('aria-disabled');
  }
  function finish() {
    if (state === 'arrived' && !dialog.open) return;
    const restore = dialog.open && dialog.contains(document.activeElement);
    clear();
    if (dialog.open) dialog.close();
    setState('arrived');
    if (restore && !document.hidden) {
      if (!journey.hasAttribute('tabindex')) journey.tabIndex = -1;
      journey.focus({ preventScroll: true });
    }
  }
  function present() {
    clear();
    setState('closed');
    if (!dialog.open) dialog.showModal();
    focusFrame = requestAnimationFrame(() => {
      if (state === 'closed' && dialog.open) trigger.focus({ preventScroll: true });
    });
  }
  function open() { if (state === 'closed' && !dialog.open) present(); }
  function replay() { scrollTo({ top: 0, left: 0, behavior: 'instant' }); present(); }
  function track(actor, keyframes, duration, delay = 0, easing = 'ease-in-out') {
    const animation = actor.animate(keyframes, { duration, delay, endDelay: RUN - delay - duration, easing, fill:'both' });
    effects.push(animation);
    animation.finished.catch(() => {});
    return animation;
  }
  function syncMotion() {
    if (state !== 'travelling') return;
    if (still()) { finish(); return; }
    for (const effect of effects) {
      if (blocked() && effect.playState === 'running') effect.pause();
      else if (!blocked() && effect.playState === 'paused') effect.play();
    }
  }

  // Offset geometry stays in the unscaled cotton plane as the camera moves.
  // A change of orientation or mobile browser chrome can re-register the
  // flower without restarting the playhead.
  function registerStamp() {
    const stampX = field.offsetLeft + field.clientLeft + station.offsetLeft;
    const stampY = field.offsetTop + field.clientTop + station.offsetTop + station.offsetHeight / 2;
    cloth.style.setProperty('--stamp-x', stampX + 'px');
    cloth.style.setProperty('--stamp-y', stampY + 'px');
    const x = cloth.offsetLeft + stampX, y = cloth.offsetTop + stampY;
    const radius = Math.hypot(Math.max(x,table.clientWidth-x), Math.max(y,table.clientHeight-y));
    const print = station.offsetWidth;
    // The mask uses bounding-box units. Convert both axes independently to
    // keep the same round ink mark on a tall phone and a wide landscape.
    const frame = (width,offset) => ({
      transform: `translate(${x/table.clientWidth}px, ${y/table.clientHeight}px) scale(${width/table.clientWidth}, ${width/table.clientHeight})`,
      offset,
    });
    return [
      frame(0,0), frame(print*.55,.18), frame(print*1.25,.34),
      frame(Math.max(print*2.1,radius*.98),.57), frame(radius*2.02,.80), frame(radius*3.3,1),
    ];
  }

  async function start(event) {
    if (state !== 'closed') return;
    if (still() || !table.animate) { finish(); return; }
    const run = ++generation;
    dialog.classList.toggle('pointer-lift', event.detail > 0);
    dialog.setAttribute('data-lifting', '');
    trigger.setAttribute('aria-disabled','true');
    setState('travelling');
    skip.focus({ preventScroll: true });
    // If a first-time visitor taps during decoding, hold the visible cover;
    // Skip and Escape remain available and invalidate the pending run.
    await Promise.allSettled([block,hero,bleed].map(image => image?.decode ? image.decode() : Promise.resolve()));
    if (run !== generation || state !== 'travelling') return;
    try {
      const lift = (x,y,tilt,turn,scale) =>
        `perspective(900px) translate(${x},${y}) rotateX(${tilt}deg) rotateZ(${turn}deg) scale(${scale})`;
      track(block, [
        { transform:lift('0%','0%',0,-12,1), filter:'drop-shadow(0 4px 2px #472d1a5c)' },
        { transform:lift('0%','1%',-4,-13,.99), filter:'drop-shadow(0 2px 1px #472d1a77)',offset:.15 },
        { transform:lift('17%','-14%',-19,-15,1.08),filter:'drop-shadow(-8px 15px 9px #472d1a55)',offset:.43 },
        { transform:lift('calc(75vw + 50%)','calc(-38svh - 60%)',-32,15,1.34),filter:'drop-shadow(-22px 35px 22px #472d1a22)' },
      ], 1800, 0, 'cubic-bezier(.43,.02,.66,1)');
      track(dialog.querySelector('.press-block-shadow'), [
        { opacity:.57,transform:'translate(3.5%,5%) rotate(-12deg) scale(.98)' },
        { opacity:.22,transform:'translate(-7%,14%) rotate(-12deg) scale(.88)',offset:.49 },
        { opacity:0,transform:'translate(6%,21%) rotate(-17deg) scale(.71)' },
      ], 1080, 90);
      track(impression, [
        { opacity:.72, filter:'saturate(.84) blur(.35px)' },
        { opacity:1, filter:'saturate(1.12) blur(0px)' },
      ], 980, 150);
      track(trigger.querySelector('.press-action'),[{opacity:1},{opacity:0}],300);
      track(dialog.querySelector('.press-heading'),[{opacity:1},{opacity:0}],790,610);
      track(cloth,[
        {transform:'scale(1)'}, {transform:'scale(1.10)',offset:.28},
        {transform:'scale(1.52)',offset:.62}, {transform:'scale(2.22)'},
      ],2910,230,'cubic-bezier(.38,0,.56,1)');
      const inkFrames = registerStamp();
      if (dyeMark && bleed.naturalWidth && CSS.supports('mask-image','url("#press-dye-mask")')) {
        aperture = track(dyeMark,inkFrames,2450,995,'cubic-bezier(.31,.06,.55,.99)');
        // As the print reaches the mat, let the cotton fibres lose density.
        track(table,[{opacity:1},{opacity:.88,offset:.32},{opacity:0}],1070,2310);
      } else {
        track(table,[{opacity:1},{opacity:0}],1820,1320);
      }
      track(hero.parentElement,[{transform:'scale(1.24)'},{transform:'scale(1)'}],3190,910,'cubic-bezier(.19,.50,.28,1)');
      track(inkPlate,[{opacity:1},{opacity:.86,offset:.23},{opacity:0}],1610,1940);
      const letters = [
        {opacity:0,transform:'translateY(5px)',filter:'blur(2px)'},
        {opacity:1,transform:'translateY(0)',filter:'blur(0px)'},
      ];
      const dedication = document.querySelector('.neel-dedication');
      for (const [selector,delay] of [['.neel-invocation',2880],['.neel-blessing',3030],['h2',3220],['.neel-dateline',3510]]) {
        track(dedication.querySelector(selector),letters,1050,delay,'cubic-bezier(.25,.4,.25,1)');
      }
      track(document.querySelector('.neel-proceed'),[{opacity:0},{opacity:1}],650,4090);
      syncMotion();
      Promise.all(effects.map(effect=>effect.finished)).then(() => {
        if (generation === run && state === 'travelling') finish();
      }).catch(() => {});
    } catch { finish(); }
  }
  listen(trigger,'click',start);
  listen(skip,'click',finish);
  listen(dialog,'cancel',event => { event.preventDefault(); finish(); });
  listen(dialog,'close',() => { if (!dialog.open && state !== 'arrived') finish(); });
  listen(dialog,'keydown',() => {
    dialog.classList.remove('pointer-lift');
    dialog.classList.add('keyboard-lift');
  });
  listen(window,'resize',() => {
    if (state !== 'travelling') return;
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      const frames = registerStamp();
      aperture?.effect.setKeyframes(frames);
    });
  });
  listen(reduced,'change',syncMotion);
  listen(document,'visibilitychange',syncMotion);
  const observer = new MutationObserver(syncMotion);
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
  function destroy() {
    finish();
    photo.disconnect();
    inkPlate.remove();
    observer.disconnect();
    listeners.forEach(remove=>remove());
    instances.delete(dialog);
  }
  const api = { open, finish, replay, isArrived:() => state === 'arrived', syncMotion, destroy };
  instances.set(dialog,api);
  root.dataset.entry = 'closed';
  journey.inert = true;
  return api;
}
