export function initCelebrationFlow() {
  const scenes = [...document.querySelectorAll('#invitation-chapters > .scene:not([hidden])')];
  const activeScenes = new Set();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let scheduledFrame = 0;
  let destroyed = false;
  const motionPaused = () => document.hidden || document.body.classList.contains('motion-paused');
  const gentle = () => motion.matches || document.body.classList.contains('gentle');

  function updateScenes() {
    scheduledFrame = 0;
    if (motionPaused()) return;
    for (const scene of activeScenes) {
      const rectangle = scene.getBoundingClientRect();
      const progress = gentle() ? .5 : Math.max(0, Math.min(1,
        (innerHeight - rectangle.top) / (innerHeight + rectangle.height)));
      scene.style.setProperty('--scene-progress', progress.toFixed(4));
    }
  }
  function schedule() {
    if (!destroyed && !scheduledFrame) scheduledFrame = requestAnimationFrame(updateScenes);
  }
  const observer = new IntersectionObserver(records => {
    for (const record of records) {
      if (record.isIntersecting) activeScenes.add(record.target);
      else activeScenes.delete(record.target);
    }
    schedule();
  }, { rootMargin: '10% 0px', threshold: 0 });
  scenes.forEach(scene => observer.observe(scene));
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);
  const bodyObserver = new MutationObserver(schedule);
  bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  schedule();
  return () => {
    destroyed = true;
    observer.disconnect();
    bodyObserver.disconnect();
    activeScenes.clear();
    cancelAnimationFrame(scheduledFrame);
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
    document.removeEventListener('visibilitychange', schedule);
    motion.removeEventListener('change', schedule);
  };
}