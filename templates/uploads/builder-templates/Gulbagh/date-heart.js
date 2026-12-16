import { revealVisibility } from './reveal-visibility.js?v=1';

const duration = 5550;
const travelStart = .12;
const travelEnd = .795;

function buildChoreography(scene) {
  const leaf = scene.querySelector('.date-leaves');
  const trail = scene.querySelector('.date-ink-trail');
  const path = trail.querySelector('path');
  const carriage = scene.querySelector('.date-ink-carriage');
  const caption = scene.querySelector('.date-caption');
  const flourish = scene.querySelector('.date-flourish');
  const effects = [];
  function track(element, frames) {
    const effect = element.animate(frames, { duration, fill: 'both', easing: 'linear' });
    effect.pause();
    effect.currentTime = 0;
    effects.push(effect);
    return effect;
  }

  // The SVG uses a hundred units per day cell. A full-size transparent
  // carriage converts its coordinates to the actual responsive table.
  // Keep the heart loop and its pace. Only the final stroke points to the
  // chosen wedding day in the six-week grid. The sample keeps its exact tail.
  const day = scene.querySelector('tbody time').closest('td');
  const x = day.cellIndex * 100 + 50;
  const y = day.parentElement.sectionRowIndex * 100 + 50;
  const tail = x === 50 && y === 350
    ? path.dataset.originalTail
    : `C${350 + (x - 350) * .28} 260 ${x} ${y > 202 ? y - 72 : y + 72} ${x} ${y}`;
  path.setAttribute('d', path.getAttribute('d') + ' ' + tail);
  const length = path.getTotalLength();
  const moves = [];
  const strokes = [];
  for (let i = 0; i <= 88; i++) {
    const time = i / 88;
    const distance = time * time * (3 - 2 * time);
    const point = path.getPointAtLength(length * distance);
    const offset = travelStart + time * (travelEnd - travelStart);
    moves.push({ offset, transform: `translate(${point.x / 7}%, ${point.y / 6}%)` });
    strokes.push({ offset, strokeDashoffset: String(1 - distance) });
  }
  track(carriage, [
    { ...moves[0], offset: 0, opacity: 0 },
    { ...moves[0], opacity: 1 },
    ...moves.slice(1),
    { ...moves.at(-1), offset: 1, opacity: 1 },
  ]);
  track(path, [
    { strokeDashoffset: '1', offset: 0 }, ...strokes, { strokeDashoffset: '0', offset: 1 },
  ]);
  track(trail, [
    { opacity: 0 }, { opacity: 0, offset: travelStart },
    { opacity: .57, offset: .22 }, { opacity: .55, offset: .70 },
    { opacity: .23, offset: travelEnd }, { opacity: 0, offset: .91 }, { opacity: 0 },
  ]);

  // Paper gently banks with the two lobes of the heart, then rests flat.
  track(leaf, [
    { transform: 'translate(0, 14px) rotateX(11deg) rotateZ(-2.5deg) scale(.965)', easing: 'ease-out' },
    { transform: 'translate(0, 0) rotateX(0deg) rotateZ(0deg) scale(1)', offset: travelStart, easing: 'ease-in-out' },
    { transform: 'translate(-6px, -5px) rotateY(-3deg) rotateZ(-1.6deg)', offset: .28, easing: 'ease-in-out' },
    { transform: 'translate(0, 5px) rotateX(-2deg) rotateZ(.35deg)', offset: .41, easing: 'ease-in-out' },
    { transform: 'translate(6px, -5px) rotateY(3deg) rotateZ(1.6deg)', offset: .54, easing: 'ease-in-out' },
    { transform: 'translate(0, 0) rotateZ(0deg)', offset: .66, easing: 'ease-in-out' },
    { transform: 'translate(-2px, 1px) rotateZ(-.45deg)', offset: .73, easing: 'ease-out' },
    { transform: 'none', offset: travelEnd }, { transform: 'none' },
  ]);
  track(flourish, [
    { opacity: .84 }, { opacity: .84, offset: .73 },
    { opacity: 0, offset: travelEnd }, { opacity: 0 },
  ]);
  const clock = track(caption, [
    { opacity: 0, transform: 'translateY(6px)' },
    { opacity: 0, transform: 'translateY(6px)', offset: travelEnd, easing: 'ease-out' },
    { opacity: 1, transform: 'translateY(0)', offset: .965 },
    { opacity: 1, transform: 'translateY(0)' },
  ]);
  return { effects, clock };
}

export function initHeartCalendar() {
  const scene = document.querySelector('[data-heart-calendar]');
  if (!scene || scene.hasAttribute('data-heart-state') || !scene.animate) return;
  if (scene.closest('[hidden]') || !scene.querySelector('tbody time')) return;
  const path = scene.querySelector('.date-ink-trail path');
  const loop = path.getAttribute('d');
  const { effects, clock } = buildChoreography(scene);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let state = 'waiting', frame = 0;
  function setState(next) {
    state = next;
    scene.dataset.heartState = next;
  }
  function hold() { for (const effect of effects) effect.pause(); }
  function endpoint(next) {
    if (state === next && scene.dataset.heartState === next) return;
    hold();
    for (const effect of effects) effect.currentTime = next === 'settled' ? duration : 0;
    setState(next);
  }
  function play(open) {
    const next = open ? 'opening' : 'closing';
    if (state === (open ? 'settled' : 'waiting')) return;
    if (state === next && clock.playState === 'running') return;
    // Reverse from the present pose. A full viewport exit resets immediately.
    const time = Math.max(0, Math.min(duration, clock.currentTime ?? 0));
    if (!open && time <= 0) { endpoint('waiting'); return; }
    if (open && time >= duration) { endpoint('settled'); return; }
    for (const effect of effects) {
      effect.playbackRate = open ? 1 : -3.4;
      effect.currentTime = time;
      effect.play();
    }
    setState(next);
  }
  function sync() {
    frame = 0;
    const visibility = revealVisibility(scene.getBoundingClientRect());
    const entry = document.documentElement.dataset.entry;
    const body = document.body.classList;
    const blocked = document.hidden || body.contains('motion-paused');
    const still = reduced.matches || body.contains('gentle') || body.contains('paused-by-user');
    scene.toggleAttribute('data-heart-live', visibility.enter && !blocked && !still && entry === 'arrived');
    if (entry === 'closed' || entry === 'travelling') { endpoint('waiting'); return; }
    if (still) { endpoint('settled'); return; }
    if (visibility.outside) { endpoint('waiting'); return; }
    if (blocked) { hold(); return; }
    if (visibility.leave) play(false);
    else if (visibility.enter) play(true);
    else if (state === 'opening' || state === 'closing') play(state === 'opening');
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(sync); }
  clock.onfinish = () => {
    if (state === 'opening' && clock.currentTime >= duration) endpoint('settled');
    else if (state === 'closing' && clock.currentTime <= 0) endpoint('waiting');
  };
  // Direction and thresholds are based on the untransformed mount.
  const observer = new IntersectionObserver(sync, { threshold: [0, .12, .28, .45, .7, 1] });
  observer.observe(scene);
  const environment = new MutationObserver(sync);
  environment.observe(document.documentElement, { attributes: true, attributeFilter: ['data-entry'] });
  environment.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  setState('waiting');
  sync();
  return () => {
    observer.disconnect();
    environment.disconnect();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    reduced.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
    cancelAnimationFrame(frame);
    clock.onfinish = null;
    for (const effect of effects) effect.cancel();
    path.setAttribute('d', loop);
    scene.removeAttribute('data-heart-live');
    scene.removeAttribute('data-heart-state');
  };
}
