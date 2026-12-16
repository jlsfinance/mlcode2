export function initEntry({signal, card, inline, params, published, enabled, demo}) {
  const root = document.documentElement;
  const stage = document.querySelector('.ch-stage');
  const cover = document.getElementById('chiraag-cover');
  const portrait = document.getElementById('chiraag-portrait');
  const trigger = document.getElementById('follow-light');
  const skip = document.getElementById('skip-opening');
  const replay = document.getElementById('replay-opening');
  const alcoveImage = cover.querySelector('.ch-alcove img');
  const portraitImage = portrait.querySelector('.ch-courtyard img');
  const approach = cover.querySelector('.ch-approach');
  const title = cover.querySelector('.ch-cover-ink');
  const label = cover.querySelector('.ch-lamp-label');
  const lamp = cover.querySelector('.ch-lamp-art');
  const flameHolder = lamp.querySelector('.ch-flame');
  const light = cover.querySelector('.ch-distance-light');
  const matte = portrait.querySelector('.ch-portrait-matte');
  const courtyard = portrait.querySelector('.ch-courtyard');
  const blessing = portrait.querySelector('.ch-blessing');
  const heroNames = document.getElementById('portrait-names');
  const date = document.getElementById('wedding-date');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-aspect-ratio:6/5)');

  const still = () => card || inline || params.has('staticPreview') || reducedMotion.matches;
  const duration = 4790;
  let position = 0, direction = 0, frame = 0, lastFrame = 0;
  let wick = {x: .38, y: .70};
  let flameFrame = 0, previousFlameFrame = 0, flameSeconds = 0;

  // The bottom row always meets the cotton. The tip follows the rising air a
  // fraction of a beat later. Warp the luminance and colour of the actual flame.
  const flamePhoto = new Image();
  const film = document.createElement('canvas');
  film.width = 112; film.height = 152;
  const brush = film.getContext('2d');
  function drawFlame(now) {
    flameFrame = 0;
    if (!brush || !flamePhoto.naturalWidth || document.hidden || root.dataset.chiraagState === 'portrait') return;
    if (previousFlameFrame) flameSeconds += Math.min(.055,(now - previousFlameFrame)/1000);
    previousFlameFrame = now;
    const t = flameSeconds;
    const updraft = Math.sin(3.6*t+.6)*.55 + Math.sin(6.7*t+2.2)*.28 + Math.sin(11.1*t)*.17;
    const breeze = Math.sin(2.55*t+.2)*.57 + Math.sin(4.4*t+2)*.29 + Math.sin(8.25*t)*.14;
    const reach = curve(position,0,540)*(1-curve(position,600,1450));
    const width = 51*(1-.10*updraft-.10*reach);
    const height = 112*(1+.09*updraft+.12*reach);
    const rows = 48, base = 151;
    brush.clearRect(0,0,film.width,film.height);
    for (let row=0; row<rows; row++) {
      const u = (row+.5)/rows, rise = 1-u;
      const tipBend = Math.pow(rise,1.7)*(breeze*17 + reach*12);
      const neck = Math.sin(t*6.3-rise*7)*Math.sin(Math.PI*rise)*5.7;
      const span = width*(1 + .09*Math.sin(t*7.8-rise*5)*rise);
      const x = 56 + tipBend + neck - span/2;
      const y = base - Math.round(height*(1-row/rows));
      const end = base - Math.round(height*(1-(row+1)/rows));
      brush.drawImage(flamePhoto,0,flamePhoto.height*row/rows,flamePhoto.width,flamePhoto.height/rows,
        x,y,span,end-y);
    }
    lamp.style.setProperty('--oil-light',(.55+.17*updraft+.15*reach).toFixed(3));
    if (!still()) flameFrame = requestAnimationFrame(drawFlame);
  }
  function syncFlame() {
    const visible = !document.hidden && root.dataset.chiraagState !== 'portrait';
    if (!visible || still()) {
      cancelAnimationFrame(flameFrame); flameFrame = 0; previousFlameFrame = 0;
    }
    if (visible && !flameFrame && brush && flamePhoto.naturalWidth) drawFlame(performance.now());
  }
  flamePhoto.addEventListener('load',()=>{
    if (!brush) return;
    flameHolder.append(film);
    flameHolder.classList.add('has-fluid-wick');
    syncFlame();
  }, {signal});
  if (!card && enabled('opening')) flamePhoto.src = 'assets/flame.webp';

  function curve(value, start, end) {
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  }
  function revealText(element, amount) {
    element.style.opacity = amount;
    element.style.transform = amount === 1 ? 'none' : 'translateY(' + ((1 - amount) * 5.5) + 'px)';
    element.style.filter = amount === 0 || amount === 1 ? 'none' : 'blur(' + ((1 - amount) * 2.8) + 'px)';
  }
  function paint() {
    const time = position;
    const camera = curve(time, 370, 3000);
    const travel = curve(time, 170, 2250);
    const flood = curve(time, 120, 1060) * (1 - curve(time, 1470, 2850));
    const iris = curve(time, 890, 3070);
    const landing = curve(time, 1160, 3280);
    const coverText = 1 - curve(time, 90, 845);
    title.style.opacity = coverText;
    title.style.transform = 'translateY(' + ((1 - coverText) * -4.5) + 'px)';
    label.style.opacity = 1 - curve(time, 15, 490);
    approach.style.transform = 'scale(' + (1 + camera * .205) + ')';
    lamp.style.transform = 'translateY(' + camera * 20 + '%) scale(' + (1 + camera * .18) + ')';
    const targetX = wide.matches ? .72 : .50;
    light.style.setProperty('--light-x', ((wick.x + (targetX - wick.x) * travel) * 100) + '%');
    light.style.setProperty('--light-y', ((wick.y + ((wide.matches ? .55 : .60) - wick.y) * travel) * 100) + '%');
    light.style.opacity = flood * .9;
    matte.style.setProperty('--clear', (-35 + 139 * iris) + '%');
    matte.style.setProperty('--veil', (3 + 147 * iris) + '%');
    matte.style.opacity = curve(time, 755, 1740);
    courtyard.style.transform = landing === 1 ? 'none' : 'scale(' + (1.105 - .105 * landing) + ')';
    revealText(blessing, curve(time, 3175, 3820));
    revealText(heroNames, curve(time, 3330, 4515));
    revealText(date, curve(time, 3770, duration));
  }

  function setState(state) {
    root.dataset.chiraagState = state;
    const arrived = state === 'portrait';
    root.dataset.entry = arrived ? 'arrived' : 'cover';
    // Keep the inactive scene entirely outside the keyboard and accessibility trees.
    cover.inert = arrived;
    portrait.inert = !arrived;
    cover.setAttribute('aria-hidden', String(arrived));
    portrait.setAttribute('aria-hidden', String(!arrived));
    trigger.disabled = state !== 'cover';
    syncFlame();
  }
  function finish(arrived, moveFocus = true) {
    cancelAnimationFrame(frame);
    frame = 0;
    direction = 0;
    lastFrame = 0;
    position = arrived ? duration : 0;
    paint();
    setState(arrived ? 'portrait' : 'cover');
    if (moveFocus) (arrived ? portrait : trigger).focus({preventScroll:true});
  }
  function tick(now) {
    frame = 0;
    if (!direction || document.hidden) return;
    const dt = lastFrame ? Math.min(100, now - lastFrame) : 0;
    lastFrame = now;
    let next = Math.max(0, Math.min(duration, position + direction * dt));
    // Keep the lit alcove on screen while the browser decodes the incoming photograph.
    if (direction > 0 && next > 550 && !portraitImage.complete) {
      next = 550;
    }
    position = next;
    if (position === (direction > 0 ? duration : 0)) return finish(direction > 0);
    paint();
    frame = requestAnimationFrame(tick);
  }
  function play(forward) {
    if (direction || root.dataset.chiraagState !== (forward ? 'cover' : 'portrait')) return;
    if (still()) return finish(forward);
    direction = forward ? 1 : -2.1;
    lastFrame = 0;
    setState(forward ? 'opening' : 'returning');
    skip.focus({preventScroll:true});
    frame = requestAnimationFrame(tick);
  }
  function placeLamp() {
    // Project the photographed stone shelf through the same cover crop as its image.
    // The plate swaps independently of the viewport on rotation, so also remeasure on load.
    const w = stage.clientWidth, h = stage.clientHeight;
    const landscape = wide.matches;
    const iw = alcoveImage.naturalWidth || (landscape ? 1672 : 941);
    const ih = alcoveImage.naturalHeight || (landscape ? 941 : 1672);
    const scale = Math.max(w / iw, h / ih);
    const pw = iw * scale, ph = ih * scale;
    // User photographs have no fixed shelf. Keep the lamp within the frame.
    const custom = alcoveImage.hasAttribute('data-ea-custom-image');
    const x = custom ? w * (landscape ? .72 : .50) : pw * (landscape ? .72 : .5) + (w - pw) * (landscape ? .55 : .5);
    const y = custom ? h * (landscape ? .83 : .81) : ph * (landscape ? .83 : .81) + (h - ph) * (landscape ? .73 : .72);
    stage.style.setProperty('--lamp-x', x + 'px');
    stage.style.setProperty('--lamp-y', y + 'px');
    if (!trigger.offsetWidth) return;
    wick = {x:(x + (.0585 - .5) * trigger.offsetWidth) / w, y:(y - .979 * trigger.offsetHeight) / h};
    if (direction) paint();
  }
  trigger.addEventListener('click', () => play(true));
  skip.addEventListener('click', () => finish(true));
  replay.addEventListener('click', () => { play(false); placeLamp(); });
  document.addEventListener('visibilitychange', () => {
    root.toggleAttribute('data-page-hidden', document.hidden);
    syncFlame();
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    if (!document.hidden && direction) frame = requestAnimationFrame(tick);
  }, {signal});
  reducedMotion.addEventListener('change', () => {
    if (direction && still()) finish(direction > 0);
    syncFlame();
  }, {signal});
  const resize = new ResizeObserver(placeLamp);
  const changes = new MutationObserver(placeLamp);
  resize.observe(stage);
  changes.observe(alcoveImage,{attributes:true,attributeFilter:['style','data-ea-custom-image']});
  alcoveImage.addEventListener('load', placeLamp, {signal});
  wide.addEventListener('change', placeLamp, {signal});
  function hasChapterHash() {
    const target = document.getElementById(location.hash.slice(1));
    return Boolean(demo && target?.closest('#ch-story') && !target.closest('[hidden]'));
  }
  addEventListener('hashchange', () => {
    if (hasChapterHash() && root.dataset.chiraagState !== 'portrait') finish(true, false);
  }, {signal});
  finish(card || params.has('skipIntro') || !enabled('opening') ||
    (published && reducedMotion.matches) || hasChapterHash(), false);
  placeLamp();
  root.toggleAttribute('data-page-hidden', document.hidden);
  root.setAttribute('data-chiraag-ready', '');
  const pending = root.dataset.earlyLamp;
  delete root.dataset.earlyLamp;
  if (pending === trigger.id) play(true);
  if (pending === skip.id) finish(true);

  return {
    isArrived: () => root.dataset.chiraagState === 'portrait',
    finish() {
      if (root.dataset.chiraagState !== 'portrait') finish(true, false);
    },
    replay() {
      window.scrollTo({top:0,behavior:'instant'});
      finish(false, false);
      placeLamp();
    },
    destroy() {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(flameFrame);
      resize.disconnect();
      changes.disconnect();
    }
  };
}
