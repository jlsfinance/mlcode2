import { revealVisibility } from './reveal-visibility.js';

// Measure the stationary mount, even when its fabric or printing plates move.
export function initScenes({eventSelector = '[data-print="swatch"]'} = {}) {
  const scenes = [...document.querySelectorAll('[data-scene]')].map(element => ({
    element, isEvent: element.matches(eventSelector), target: false, progress: 0, duration: Number(element.dataset.sceneDuration) || 2000,
    returnDuration: Number(element.dataset.returnDuration) || Number(element.dataset.sceneDuration) || 2000,
  }));
  const headings = [...document.querySelectorAll('[data-chapter-heading]')];
  const held = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, deadline = 0, previous = performance.now(), clockRunning = false;
  function sync(now = performance.now()) {
    cancelAnimationFrame(frame); frame = 0;
    clearTimeout(deadline);
    const elapsed = clockRunning ? Math.max(0, now - previous) : 0;
    previous = now;
    const arrived = document.documentElement.dataset.entry === 'arrived';
    const still = reduced.matches || document.body.classList.contains('gentle') || document.body.classList.contains('paused-by-user');
    const blocked = document.hidden || document.body.classList.contains('motion-paused');
    clockRunning = arrived && !blocked && !still;
    let nextEndpoint = Infinity;
    const rectangles = scenes.map(({ element }) => element.getBoundingClientRect());
    const bounds = rectangles.map(rect => revealVisibility(rect));
    const headingBounds = headings.map(element => element.getBoundingClientRect());
    const focus = document.activeElement;
    const focusedScene = focus?.closest('[data-scene]');
    const focusOnScreen = focusedScene && revealVisibility(focus.getBoundingClientRect()).visible;
    // The heading's ink develops during its first few centimetres on screen.
    // Measure the stationary header so its child's motion cannot drive itself.
    if (!blocked || still) headings.forEach((element, index) => {
      const rect = headingBounds[index];
      const exposed = Math.min(innerHeight - rect.top, rect.bottom);
      const interval = Math.max(1, Math.min(82, rect.height * .88));
      const fraction = still ? 1 : Math.min(1, Math.max(0, exposed / interval));
      const ink = 1 - (1 - fraction) ** 2;
      const opacity = (.4 + .6 * ink).toFixed(3);
      const offset = ((rect.top < 0 ? -1 : 1) * (1 - ink) * 10).toFixed(2) + 'px';
      if (element.style.getPropertyValue('--heading-ink') !== opacity) {
        element.style.setProperty('--heading-ink',opacity);
      }
      if (element.style.getPropertyValue('--heading-shift') !== offset) {
        element.style.setProperty('--heading-shift',offset);
      }
    });
    // A phone shows one length of printed cotton at a time. On a wide
    // screen the two swatches mounted on the same horizontal rail unfold together.
    const readingLine = Math.min(310, innerHeight * .38);
    let activeRail = null, nearest = Infinity;
    for (const [index, scene] of scenes.entries()) {
      if (scene.element === focusedScene && focusOnScreen && scene.isEvent) {
        activeRail = rectangles[index].top; break;
      }
      if (!scene.isEvent || !bounds[index].enter) continue;
      const rect = rectangles[index];
      const distance = Math.abs(rect.top + rect.height / 2 - readingLine) - (scene.target ? 18 : 0);
      if (distance < nearest) { nearest = distance; activeRail = rect.top; }
    }
    for (const [index, scene] of scenes.entries()) {
      const { element } = scene, geometry = bounds[index];
      element.toggleAttribute('data-visible', arrived && geometry.visible);
      element.toggleAttribute('data-scene-focus', Boolean(arrived && element === focusedScene && focusOnScreen));
      // Advance the previous direction up to this event before changing its target.
      scene.progress = scene.target ? Math.min(1, scene.progress + elapsed / scene.duration)
        : Math.max(0, scene.progress - elapsed / scene.returnDuration);
      if (!arrived || geometry.outside) {
        scene.progress = 0; scene.target = false;
      } else if (still || (element === focusedScene && focusOnScreen)) {
        scene.progress = 1; scene.target = true;
      } else if (!blocked) {
        if (scene.isEvent && activeRail !== null) scene.target = Math.abs(rectangles[index].top - activeRail) < 5;
        else if (geometry.enter) scene.target = true;
        else if (geometry.leave) scene.target = false;
      }
      const state = scene.target ? (scene.progress >= 1 ? 'open' : 'opening') : (scene.progress <= 0 ? 'closed' : 'closing');
      if (element.dataset.sceneState !== state) element.dataset.sceneState = state;
      if (state === 'opening') nextEndpoint = Math.min(nextEndpoint,(1 - scene.progress) * scene.duration);
      if (state === 'closing') nextEndpoint = Math.min(nextEndpoint,scene.progress * scene.returnDuration);
    }
    // The animation tracks interpolate independently. Geometry only changes
    // on a scroll, resize or focus event, or needs checking at an endpoint.
    if (clockRunning && Number.isFinite(nextEndpoint)) deadline = setTimeout(schedule,Math.ceil(nextEndpoint) + 1);
  }
  function schedule() { if (!frame && !document.hidden) frame = requestAnimationFrame(sync); }
  function environment() {
    // A modal pauses both JavaScript effects and any running CSS folds.
    const paused = document.hidden || document.body.classList.contains('motion-paused');
    if (paused) {
      for (const scene of scenes) for (const effect of scene.element.getAnimations({subtree:true})) {
        if (typeof effect.transitionProperty === 'string' && effect.playState === 'running') { effect.pause(); held.add(effect); }
      }
    } else {
      for (const effect of held) if (effect.playState === 'paused') effect.play();
      held.clear();
    }
    sync();
  }
  const resize = new ResizeObserver(schedule);
  scenes.forEach(({ element }) => resize.observe(element));
  const observer = new MutationObserver(environment);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-entry']});
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  document.addEventListener('focusin',schedule);
  document.addEventListener('focusout',schedule);
  document.addEventListener('visibilitychange',environment);
  reduced.addEventListener('change',environment);
  sync();
  return () => {
    resize.disconnect();
    observer.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(deadline);
    held.clear();
    window.removeEventListener('scroll',schedule);
    window.removeEventListener('resize',schedule);
    document.removeEventListener('focusin',schedule);
    document.removeEventListener('focusout',schedule);
    document.removeEventListener('visibilitychange',environment);
    reduced.removeEventListener('change',environment);
  };
}
