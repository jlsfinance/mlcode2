import { createChanwarPair } from './chanwar-pair.js';
export function initOpeningOrnaments() {
  const stage = document.getElementById('beginning');
  const root = document.documentElement;
  const body = document.body;
  const images = [...stage.querySelectorAll('[data-ornament-motion]')];
  const pair = createChanwarPair(stage, sync);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = stage.getBoundingClientRect().bottom > 0;
  let frame = 0;

  function motionAllowed() {
    return visible && !document.hidden && !reducedMotion.matches
      && !body.classList.contains('gentle') && !body.classList.contains('motion-paused');
  }

  function sync() {
    const state = root.dataset.entry;
    for (const image of images) {
      if (image.hasAttribute('data-ea-custom-image')) continue;
      const inScene = image.dataset.ornamentPhase === 'door'
        ? state === 'closed' : state === 'arrived';
      const source = inScene && motionAllowed()
        ? pair.sourceFor(image) : image.dataset.ornamentRest;
      if (image.getAttribute('src') !== source) image.src = source;
    }
    schedule();
  }

  function paintScroll() {
    frame = 0;
    if (document.hidden || body.classList.contains('motion-paused')) return;
    const rectangle = stage.getBoundingClientRect();
    const progress = motionAllowed()
      ? Math.max(0, Math.min(1, -rectangle.top / Math.max(1, rectangle.height))) : 0;
    stage.style.setProperty('--opening-scroll', progress.toFixed(4));
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paintScroll);
  }

  const viewport = new IntersectionObserver(records => {
    visible = records[0].isIntersecting;
    sync();
  }, { threshold: 0 });
  viewport.observe(stage);
  const mutation = new MutationObserver(sync);
  mutation.observe(root, { attributes: true, attributeFilter: ['data-entry'] });
  mutation.observe(body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  sync();
  for (const image of images) mutation.observe(image, { attributes: true, attributeFilter: ['data-ea-custom-image'] });
  return () => {
    viewport.disconnect();
    mutation.disconnect();
    cancelAnimationFrame(frame);
    pair.destroy();
    document.removeEventListener('visibilitychange', sync);
    reducedMotion.removeEventListener('change', sync);
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
  };
}
