// The selvage, then the lettering, comes into view as the new cloth enters.
// Scroll sets the destination. The seam and ink have their own travel times,
// even when a wheel notch or guide link moves a chapter a long way in one frame.
export function mountChapterPassages(book, signal, staticView) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = new Map();
  let pending = 0, previousTime = 0, geometryChanged = true;
  function track(anchor, surface, kind) {
    targets.set(anchor, {surface, kind, position:0, goal:0, lastTarget:0, direction:0, painted:-1});
  }

  for (const section of book.children) {
    if (section.hidden) continue;
    const title = section.querySelector('h2');
    if (!title) continue;
    const hem = document.createElement('span');
    hem.setAttribute('aria-hidden', 'true');
    hem.className = 'sa-chapter-hem';
    const fabric = document.createElement('i');
    hem.append(fabric);
    section.prepend(hem);
    track(hem, fabric, 'hem');

    // The farewell signature already has its own scroll-bound reveal.
    if (section.id === 'farewell') continue;
    const ink = document.createElement('span');
    ink.className = 'sa-passage-ink';
    ink.append(...title.childNodes);
    title.append(ink);
    track(title, ink, 'title');
  }

  function settle(fraction) {
    const t = Math.min(1, Math.max(0, fraction));
    return t * t * (3 - 2 * t);
  }

  function measure() {
    const viewport = window.visualViewport;
    const start = viewport?.offsetTop || 0;
    const height = viewport?.height || document.documentElement.clientHeight;
    const edge = start + height;
    for (const [target, data] of targets) {
      const box = target.getBoundingClientRect();
      const raw = data.kind === 'hem'
        ? (edge - box.top) / Math.min(310, height * .45)
        : Math.min((edge - box.top - box.height * .2) / Math.min(265, height * .34),
                   (box.bottom - start) / Math.min(112, height * .18));
      const fraction = Math.max(0, Math.min(1, raw));
      const delta = fraction - data.lastTarget;
      if (box.top >= edge || box.bottom <= start || !box.height || (staticView || reduced.matches)) {
        data.goal = data.position = (staticView || reduced.matches) ? 1 : fraction;
        data.direction = 0;
      } else if (delta) {
        // A reversal starts from the visible pose, including mid-stroke.
        const direction = Math.sign(delta);
        if (direction !== data.direction) data.goal = data.position;
        data.goal = fraction === 1 || fraction === 0 ? fraction : Math.max(0, Math.min(1, data.goal + delta));
        data.direction = direction;
      }
      data.lastTarget = fraction;
    }
  }
  function render(now) {
    pending = 0;
    if (document.hidden) { previousTime = 0; return; }
    if (geometryChanged) { measure(); geometryChanged = false; }
    const dt = previousTime ? Math.min(50, now - previousTime) : 0;
    let moving = false;
    for (const data of targets.values()) {
      const delta = data.goal - data.position;
      const duration = data.kind === 'hem' ? 1800 : 1550;
      data.position += Math.sign(delta) * Math.min(Math.abs(delta), dt / (delta < 0 ? duration * .74 : duration));
      moving ||= Math.abs(data.goal - data.position) > .0001;
      const part = +settle(data.position).toFixed(4);
      if (part !== data.painted) {
        data.painted = part;
        if (data.kind === 'hem') data.surface.style.setProperty('--sa-seam-y', (-88 * part).toFixed(2) + '%');
        else {
          data.surface.style.setProperty('--sa-title-ink', (.70 + .30 * part).toFixed(3));
          data.surface.style.setProperty('--sa-title-lift', (8 * (1 - part)).toFixed(2) + 'px');
        }
      }
    }
    previousTime = moving ? now : 0;
    if (moving) pending = requestAnimationFrame(render);
  }
  function schedule() {
    geometryChanged = true;
    if (!signal.aborted && !pending && !document.hidden) pending = requestAnimationFrame(render);
  }
  // Reading the short list in the scroll frame also covers a fast guide jump;
  // waiting for intersection delivery can leave the previous fabric pose visible.
  const sizes = new ResizeObserver(schedule);
  sizes.observe(book);
  signal.addEventListener('abort', () => {
    sizes.disconnect();
    cancelAnimationFrame(pending);
  }, {once:true,signal});
  window.addEventListener('scroll', schedule, {passive:true,signal});
  window.addEventListener('resize', schedule, {passive:true,signal});
  window.visualViewport?.addEventListener('resize', schedule, {passive:true,signal});
  reduced.addEventListener('change', schedule, {signal});
  document.addEventListener('visibilitychange', schedule, {signal});
  schedule();
}
