/** Visibility hysteresis for the real, stable wrapper of a reveal object. */
export function revealVisibility(bounds, viewport = {}) {
  const width = Number(viewport.width ?? viewport.innerWidth ?? globalThis.innerWidth ?? 0);
  const height = Number(viewport.height ?? viewport.innerHeight ?? globalThis.innerHeight ?? 0);
  const objectHeight = Math.max(0, Number(bounds.height ?? bounds.bottom - bounds.top));
  const pixels = Math.max(0, Math.min(bounds.bottom, height) - Math.max(bounds.top, 0));
  const horizontal = Math.max(0, Math.min(bounds.right, width) - Math.max(bounds.left, 0));
  const visible = pixels > 0 && horizontal > 0 && objectHeight > 0;
  const edge = bounds.bottom <= 0 ? 'above' : bounds.top >= height ? 'below'
    : bounds.bottom <= height - bounds.top ? 'above' : 'below';
  return {
    visible,
    outside: !visible,
    pixels,
    enter: visible && pixels >= Math.min(180, height * .28, objectHeight * .45),
    leave: pixels <= Math.min(72, height * .12, objectHeight * .18),
    edge,
  };
}

/** Read all current poses before the caller cancels effects or changes state. */
export function snapshotReveal(actors, opening) {
  return actors.map(({ element, closed, open }) => {
    const to = { ...(opening ? open : closed) };
    const style = getComputedStyle(element);
    const from = Object.fromEntries(Object.keys(to).map(property => [
      property,
      style[property] || style.getPropertyValue(property.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)),
    ]));
    return { element, from, to };
  });
}

/** Start a zero-delay pose-to-pose transition; callers own its lifecycle. */
export function animateRevealSnapshot(snapshots, { duration = 480, easing = 'cubic-bezier(.4,0,.2,1)' } = {}) {
  const animations = [];
  try {
    for (const { element, from, to } of snapshots) {
      const animation = element.animate([from, to], { duration, easing, fill: 'both', delay: 0 });
      animations.push(animation);
      animation.finished.catch(() => {});
    }
    return animations;
  } catch (error) {
    animations.forEach(animation => animation.cancel());
    throw error;
  }
}
