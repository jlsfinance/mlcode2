// The photographed loop and brass cap pivot as one piece. From the silk
// binding down, adjacent bands of the original fringe follow a softer arc.
export function createTassel(button, reduced, still = false) {
  const photo = button.querySelector('img');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  canvas.className = 'sa-tassel-silk';
  canvas.setAttribute('aria-hidden', 'true');
  button.prepend(canvas);

  let height = 0, bodyWidth = 0, gutter = 0, displayHeight = 0;
  let frame = 0, last = 0, time = 0;
  let angle = 0, silkAngle = 0, gripAngle = 0, dragX = null;
  let progress = 0, visible = true, onRoll = true;

  function draw() {
    if (!height || !photo.naturalHeight) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const binding = Math.round(height * .334);
    const ratio = photo.naturalHeight / height;
    const flex = height * Math.sin(silkAngle - angle) * .50;
    ctx.drawImage(photo, 0, 0, photo.naturalWidth, binding * ratio, gutter, 0, bodyWidth, binding);

    let offset = 0, row = binding;
    const bands = 24;
    for (let i = 1; i <= bands; i++) {
      const fraction = i / bands;
      const end = Math.round(binding + (height - binding) * fraction);
      const nextOffset = flex * fraction * fraction;
      const slope = (nextOffset - offset) / (end - row);
      ctx.setTransform(1, 0, slope, 1, gutter + offset - slope * row, 0);
      ctx.drawImage(photo, 0, row * ratio, photo.naturalWidth, (end - row) * ratio,
        0, row, bodyWidth, end - row);
      row = end;
      offset = nextOffset;
    }

    // A small reflection follows the ridges of the original brass dome.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const x = canvas.width / 2 + bodyWidth * (.04 + .40 * Math.sin(angle));
    const y = height * .206, glow = height * .042;
    const sheen = ctx.createRadialGradient(x, y, 0, x, y, glow);
    sheen.addColorStop(0, 'rgba(255,244,194,.46)');
    sheen.addColorStop(.34, 'rgba(255,231,161,.22)');
    sheen.addColorStop(1, 'rgba(255,231,161,0)');
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = sheen;
    ctx.fillRect(x - glow, y - glow, glow * 2, glow * 2);
    ctx.globalCompositeOperation = 'source-over';
    canvas.style.transform = 'translateX(-50%) rotate(' + -angle + 'rad)';
  }

  function measure() {
    if (!photo.naturalWidth || !photo.naturalHeight) return;
    displayHeight = button.clientHeight || 100;
    height = Math.min(photo.naturalHeight, Math.round(displayHeight * Math.min(2.5, window.devicePixelRatio || 1)));
    // Bound unusually wide uploads to the hanging fixture.
    bodyWidth = Math.min(Math.round(height * photo.naturalWidth / photo.naturalHeight),Math.round(height * .78));
    gutter = Math.ceil(height * .21);
    canvas.width = bodyWidth + gutter * 2;
    canvas.height = height;
    draw();
  }
  function tick(now) {
    frame = 0;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now;
    time += dt;
    const breeze = .278 * Math.sin(time * 1.42) + .031 * Math.sin(time * 2.14);
    const handAngle = dragX === null ? 0 : gripAngle + Math.atan2(dragX, displayHeight * .8);
    const target = dragX === null
      ? breeze * (1 - progress) + .065 * Math.sin(progress * 19) * Math.sin(Math.PI * progress)
      : Math.max(-.43, Math.min(.43, handAngle));
    angle += (target - angle) * (1 - Math.exp(-dt * (dragX === null ? 7.8 : 15)));
    silkAngle += (angle - silkAngle) * (1 - Math.exp(-dt * 4.3));
    draw();
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    if (!still && visible && onRoll && !document.hidden && !reduced.matches) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = last = 0;
      if (reduced.matches) { angle = silkAngle = 0; draw(); }
    }
  }
  measure();
  button.setAttribute('data-silk', '');
  const size = new ResizeObserver(measure);
  size.observe(button);
  photo.addEventListener('load', measure);
  const sight = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; refresh(); });
  sight.observe(button);
  document.addEventListener('visibilitychange', refresh);
  reduced.addEventListener('change', refresh);
  refresh();
  return {
    dispose() {
      cancelAnimationFrame(frame);
      size.disconnect();
      sight.disconnect();
      photo.removeEventListener('load', measure);
      document.removeEventListener('visibilitychange', refresh);
      reduced.removeEventListener('change', refresh);
      canvas.width = canvas.height = 1;
      canvas.remove();
      button.removeAttribute('data-silk');
    },
    update(p, dx) {
      if (dx !== null && dragX === null) gripAngle = angle;
      dragX = dx;
      progress = p;
      onRoll = p < .995;
      refresh();
    }
  };
}
