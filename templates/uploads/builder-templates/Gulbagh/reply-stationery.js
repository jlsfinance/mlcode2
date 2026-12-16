import { revealVisibility } from './reveal-visibility.js?v=1';

const instances = new WeakMap();
const DURATION = 2850;

/** The envelope, flap and insert share a playhead, including when scroll reverses mid-fold. */
export function initReplyStationery() {
  const desk = document.querySelector('[data-reply-stationery]');
  if (!desk || typeof desk.animate !== 'function') return () => {};
  if (instances.has(desk)) return instances.get(desk);
  const sheet = desk.querySelector('.correspondence-sheet');
  const head = desk.querySelector('.reply-letterhead');
  const envelope = desk.querySelector('.stationery-envelope');
  const flap = desk.querySelector('.stationery-flap');
  const lining = desk.querySelector('.stationery-lining');
  if (!sheet || !head || !envelope || !flap || !lining) return () => {};

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = [];
  let state, frame = 0;
  function track(element, keyframes) {
    const effect = element.animate(keyframes, { duration: DURATION, fill: 'both' });
    effect.pause();
    effect.currentTime = 0;
    return effect;
  }
  const ease = 'cubic-bezier(.35,.03,.21,1)';
  const flapTrack = track(flap, [
    { transform: 'rotateX(0deg)', offset: 0 },
    { transform: 'rotateX(0deg)', offset: .04, easing: 'ease-in' },
    { transform: 'rotateX(29deg)', offset: .21, easing: ease },
    { transform: 'rotateX(154deg)', offset: .58 },
    { transform: 'rotateX(154deg)', offset: 1 },
  ]);
  const envelopeTrack = track(envelope, [
    { opacity: 1, transform: 'translateY(0) rotate(0deg)', offset: 0 },
    { opacity: 1, transform: 'translateY(0) rotate(0deg)', offset: .37, easing: ease },
    { opacity: 1, transform: 'translateY(38%) rotate(1.5deg)', offset: .64, easing: 'ease-in-out' },
    { opacity: 0, transform: 'translateY(78%) rotate(2.5deg)', offset: .87 },
    { opacity: 0, transform: 'translateY(78%) rotate(2.5deg)', offset: 1 },
  ]);
  // As the insert reaches the envelope mouth it covers the patterned lining,
  // while the folded side gussets and lower pocket stay in front of the paper.
  const liningTrack = track(lining, [
    { opacity: 1, offset: 0 },
    { opacity: 1, offset: .47, easing: ease },
    { opacity: 0, offset: .61 },
    { opacity: 0, offset: 1 },
  ]);
  const sheetTrack = track(sheet, [
    { opacity: 0, transform: 'translateY(45px) scale(.96)', clipPath: 'inset(0px 2% 81% 2%)', offset: 0 },
    { opacity: 0, transform: 'translateY(45px) scale(.96)', clipPath: 'inset(0px 2% 81% 2%)', offset: .22, easing: ease },
    { opacity: 1, transform: 'translateY(15px) scale(.985)', clipPath: 'inset(-4px 0% 67% 0%)', offset: .50, easing: ease },
    { opacity: 1, transform: 'translateY(0) scale(1)', clipPath: 'inset(-22px -24px -35px -24px)', offset: .96 },
    { opacity: 1, transform: 'translateY(0) scale(1)', clipPath: 'inset(-22px -24px -35px -24px)', offset: 1 },
  ]);
  const headTrack = track(head, [
    { opacity: 0, transform: 'translateY(5px)', offset: 0 },
    { opacity: 0, transform: 'translateY(5px)', offset: .45, easing: ease },
    { opacity: 1, transform: 'translateY(0)', offset: .81 },
    { opacity: 1, transform: 'translateY(0)', offset: 1 },
  ]);
  const tracks = [flapTrack, envelopeTrack, liningTrack, sheetTrack, headTrack];
  function setState(next) { state = next; desk.dataset.state = next; }
  function endpoint(open) {
    const next = open ? 'open' : 'closed';
    if (state === next) return;
    for (const effect of tracks) { effect.pause(); effect.currentTime = open ? DURATION : 0; }
    setState(next);
  }
  function play(open) {
    if (state === (open ? 'open' : 'closed')) return;
    const rate = open ? 1 : -2.5;
    setState(open ? 'opening' : 'closing');
    for (const effect of tracks) {
      if (effect.playbackRate !== rate) effect.updatePlaybackRate(rate);
      if (effect.playState !== 'running') effect.play();
    }
  }
  sheetTrack.onfinish = () => {
    if (state === 'opening' && sheetTrack.currentTime >= DURATION - 1) endpoint(true);
    else if (state === 'closing' && sheetTrack.currentTime <= 1) endpoint(false);
  };

  function sync() {
    const body = document.body;
    if (document.documentElement.dataset.entry !== 'arrived') { endpoint(false); return; }
    if (reduced.matches || body.classList.contains('gentle') || body.classList.contains('paused-by-user')) { endpoint(true); return; }
    if (document.hidden || body.classList.contains('motion-paused')) { tracks.forEach(effect => effect.pause()); return; }
    const rect = desk.getBoundingClientRect();
    const visibility = revealVisibility(rect);
    if (visibility.outside) { endpoint(false); return; }
    // On upward entry the guest sees the foot of the long sheet. Expose those
    // controls now; a flap above the viewport cannot introduce them visually.
    const focus = document.activeElement;
    const readingField = desk.contains(focus) && revealVisibility(focus.getBoundingClientRect()).visible;
    if (readingField || (state === 'closed' && rect.top < -120 && visibility.enter)) { endpoint(true); return; }
    if (visibility.leave) play(false);
    else if (visibility.enter) play(true);
    else if (state === 'opening' || state === 'closing') play(state === 'opening');
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; sync(); });
  }
  function listen(target, type, callback, options) {
    target.addEventListener(type, callback, options);
    listeners.push(() => target.removeEventListener(type, callback, options));
  }
  const intersection = new IntersectionObserver(sync, { threshold: [0, .10, .25, .5, 1] });
  const resize = new ResizeObserver(schedule);
  const changes = new MutationObserver(sync);
  intersection.observe(desk);
  resize.observe(desk);
  changes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-entry'] });
  changes.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', schedule, { passive: true });
  listen(desk, 'focusin', () => endpoint(true));
  listen(desk, 'focusout', schedule);
  listen(reduced, 'change', sync);
  listen(document, 'visibilitychange', sync);
  desk.classList.add('is-stationery');
  endpoint(false);
  sync();

  function destroy() {
    cancelAnimationFrame(frame); intersection.disconnect(); resize.disconnect(); changes.disconnect();
    listeners.forEach(remove => remove());
    sheetTrack.onfinish = null;
    tracks.forEach(effect => effect.cancel());
    desk.classList.remove('is-stationery');
    delete desk.dataset.state;
    instances.delete(desk);
  }
  instances.set(desk, destroy);
  return destroy;
}
