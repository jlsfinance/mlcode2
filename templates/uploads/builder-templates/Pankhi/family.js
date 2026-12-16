import { initCountdown } from './countdown.js';

// Adjacent stitches are small hops. Crossing from Saturday to Sunday takes
// a longer, raised arc, as if the dyer were lifting the thread over the row.
function planStitches(calendar) {
  const grid = calendar.querySelector('.prf-grid-wrap').getBoundingClientRect();
  const last = Number(calendar.querySelector('.prf-wedding-day').dataset.day);
  const stops = Array.from(calendar.querySelectorAll('[data-day]')).slice(0,last).map(cell => {
    const box = cell.getBoundingClientRect();
    return {x:box.left + box.width / 2 - grid.left, y:box.top + box.height / 2 - grid.top};
  });
  let time = 420;
  return stops.map((point,index) => {
    if (!index) return {point, time:0, arrives:0};
    const nextRow = point.y > stops[index - 1].y + 3;
    const starts = time;
    time += nextRow ? 465 : 175;
    const arrives = time;
    time += (index === stops.length - 1 ? 0 : 46);
    return {point, time:starts, arrives, lift:nextRow ? 14 : 3};
  });
}

export function initFamily({ config, enabled, signal, inline, params }) {
  const calendar = document.querySelector('.prf-calendar');
  if (!calendar || !enabled('date') || calendar.hidden || calendar.hasAttribute('data-family-ready')) return;
  calendar.setAttribute('data-family-ready','');
  const heart = calendar.querySelector('.prf-thread-heart');
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stops = [];
  let elapsed = 0;
  let previous = null;
  let frame = 0;
  const countdown = initCountdown(calendar, config.couple);
  const still = inline || params?.has('staticPreview');

  function renderHeart() {
    if (!stops.length) return;
    let point = stops[0].point;
    let bank = 0;
    for (let i = 1; i < stops.length; i++) {
      const step = stops[i];
      if (elapsed < step.time) break;
      if (elapsed >= step.arrives) {
        point = step.point;
        continue;
      }
      const progress = (elapsed - step.time) / (step.arrives - step.time);
      const ease = progress * progress * (3 - 2 * progress);
      const arc = Math.sin(Math.PI * progress);
      const direction = Math.sign(step.point.x - stops[i - 1].point.x);
      point = {
        x:stops[i - 1].point.x + (step.point.x - stops[i - 1].point.x) * ease,
        y:stops[i - 1].point.y + (step.point.y - stops[i - 1].point.y) * ease - arc * step.lift
      };
      bank = direction * arc * 6;
      break;
    }
    heart.style.transform = 'translate3d(' + point.x.toFixed(2) + 'px,' + point.y.toFixed(2) + 'px,0)';
    heart.style.setProperty('--prf-bank',bank.toFixed(2) + 'deg');
  }
  function tick(now) {
    if (previous !== null) elapsed += Math.min(80,now - previous);
    previous = now;
    renderHeart();
    if (elapsed >= stops.at(-1).arrives) {
      calendar.setAttribute('data-settled','');
      calendar.removeAttribute('data-tracing');
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  function stopMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = null;
  }
  function measure() {
    if (!calendar.hasAttribute('data-open') || reduced.matches || still) return;
    stops = planStitches(calendar);
    renderHeart();
  }
  function sync() {
    const opened = calendar.hasAttribute('data-open');
    const paused = document.hidden || root.hasAttribute('data-story-paused');
    const staticHeart = reduced.matches || still;
    calendar.toggleAttribute('data-heart-motion', !staticHeart);
    if (!opened || paused || staticHeart) stopMotion();
    if (!opened || paused) countdown.pause();
    if (!opened || staticHeart) {
      elapsed = 0;
      calendar.removeAttribute('data-settled');
      calendar.removeAttribute('data-tracing');
    }
    if (!opened || paused) return;
    countdown.update(true);
    if (staticHeart) return;
    measure();
    if (!frame && !calendar.hasAttribute('data-settled')) {
      calendar.setAttribute('data-tracing','');
      frame = requestAnimationFrame(tick);
    }
  }
  const watch = new MutationObserver(sync);
  watch.observe(calendar,{attributes:true,attributeFilter:['data-open']});
  watch.observe(root,{attributes:true,attributeFilter:['data-story-paused']});
  const resize = window.ResizeObserver && new ResizeObserver(measure);
  if (resize) resize.observe(calendar.querySelector('.prf-grid-wrap'));
  else window.addEventListener('resize', measure, { passive:true, signal });
  reduced.addEventListener('change', sync, { signal });
  document.addEventListener('visibilitychange', sync, { signal });
  signal.addEventListener('abort', () => {
    watch.disconnect();
    resize?.disconnect();
    stopMotion();
    countdown.pause();
    for (const attr of ['data-family-ready', 'data-heart-motion', 'data-settled', 'data-tracing']) {
      calendar.removeAttribute(attr);
    }
  }, { once:true });
  sync();
}
