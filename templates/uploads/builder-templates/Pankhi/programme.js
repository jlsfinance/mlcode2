// Silk catches light at a different angle as each panel passes the reader.
export function initProgramme({ signal, inline } = {}) {
  if (inline || signal?.aborted || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  const cloths = document.querySelectorAll('[data-pg-cloth]');
  const visible = new Set();
  let frame = 0;

  function draw() {
    frame = 0;
    if (document.hidden || root.hasAttribute('data-story-paused')) return;
    const viewport = window.innerHeight;
    for (const cloth of visible) {
      const bounds = cloth.getBoundingClientRect();
      const passage = (viewport - bounds.top) / (viewport + bounds.height);
      const highlight = 22 + Math.max(0, Math.min(1, passage)) * 49;
      cloth.style.setProperty('--pg-light', highlight.toFixed(1) + '%');
    }
  }

  function schedule() {
    if (!signal?.aborted && !frame && visible.size) frame = requestAnimationFrame(draw);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.closest('.pg-event').toggleAttribute('data-pg-near', entry.isIntersecting);
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    schedule();
  });
  cloths.forEach(cloth => observer.observe(cloth));
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('resize', schedule, { passive: true, signal });
  document.addEventListener('visibilitychange', schedule, { signal });
  const pause = new MutationObserver(schedule);
  pause.observe(root, { attributes: true, attributeFilter: ['data-story-paused'] });
  signal?.addEventListener('abort', () => {
    observer.disconnect();
    pause.disconnect();
    visible.clear();
    cancelAnimationFrame(frame);
  }, { once: true });
}
