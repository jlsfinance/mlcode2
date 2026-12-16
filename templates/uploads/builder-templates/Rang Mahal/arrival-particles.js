const instances = new WeakMap();

/** A quiet, continuous shower contained within the Gurdwara arrival scene. */
export function initArrivalParticles() {
  const stage = document.getElementById('beginning');
  const viewport = stage?.querySelector('.cinema-viewport');
  if (!viewport) return () => {};
  if (instances.has(viewport)) return instances.get(viewport);

  const root = document.documentElement;
  const body = document.body;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'arrival-particles';
  canvas.setAttribute('aria-hidden', 'true');
  viewport.append(canvas);
  const context = canvas.getContext('2d');
  if (!context) {
    canvas.remove();
    return () => {};
  }

  const rose = loadImage('./assets/rose-petal.webp');
  const jasmine = loadImage('assets/jasmine-petal-v2.webp');
  const leaf = makeLeaf();
  const bounds = viewport.getBoundingClientRect();
  let visible = bounds.bottom > 0 && bounds.top < innerHeight;
  let width = 0;
  let height = 0;
  let particles = [];
  let frame = 0;
  let previousTime = 0;
  let elapsed = 0;
  let phase = '';
  let destroyed = false;

  function loadImage(path) {
    const image = new Image();
    image.decoding = 'async';
    image.addEventListener('load', () => {
      if (!destroyed && root.dataset.entry === 'arrived') paint();
    }, { once: true });
    image.src = new URL(path, import.meta.url).href;
    return image;
  }

  function makeLeaf() {
    // No detached leaf asset exists in this template. This small translucent
    // sprite keeps the same soft sage colour as the flowers at the corners.
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 96;
    const leafContext = sprite.getContext('2d');
    const colour = leafContext.createLinearGradient(16, 15, 76, 80);
    colour.addColorStop(0, '#c3c08b');
    colour.addColorStop(0.48, '#a5ad7a');
    colour.addColorStop(1, '#788d62');
    leafContext.fillStyle = colour;
    leafContext.beginPath();
    leafContext.moveTo(16, 14);
    leafContext.bezierCurveTo(65, 12, 88, 40, 76, 80);
    leafContext.bezierCurveTo(42, 81, 20, 56, 16, 14);
    leafContext.fill();
    leafContext.strokeStyle = '#e3dab28c';
    leafContext.lineWidth = 1.3;
    leafContext.beginPath();
    leafContext.moveTo(20, 19);
    leafContext.quadraticCurveTo(48, 43, 74, 77);
    leafContext.stroke();
    return sprite;
  }

  function createParticle(index, count, initial = false) {
    const depth = Math.random();
    const kind = index % 7;
    const sprite = kind < 4 ? rose : kind < 6 ? jasmine : leaf;
    // Bias the shower towards the edges; names still have occasional petals
    // passing behind them, without a busy cloud across the centre.
    const side = Math.random();
    const x = side < 0.4 ? 0.04 + Math.random() * 0.24
      : side > 0.6 ? 0.72 + Math.random() * 0.24
      : 0.28 + Math.random() * 0.44;
    return {
      sprite,
      x: width * x,
      y: initial ? height * ((index + Math.random()) / count) : -28,
      size: 9 + depth * 10 + (sprite === leaf ? 2 : 0),
      speed: 19 + depth * 20,
      drift: (Math.random() - 0.5) * 5,
      phase: Math.random() * Math.PI * 2,
      sway: 9 + Math.random() * 13,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() > 0.5 ? 1 : -1) * (0.18 + Math.random() * 0.35),
      opacity: (sprite === jasmine ? 0.73 : 0.62) + depth * 0.18,
    };
  }

  function populate() {
    elapsed = 0;
    const count = Math.max(21, Math.min(32, Math.round(width * height / 18000)));
    particles = Array.from({ length: count }, (_, index) => createParticle(index, count, true));
  }

  function measure() {
    const nextWidth = viewport.clientWidth;
    const nextHeight = viewport.clientHeight;
    if (!nextWidth || !nextHeight) return;
    const oldWidth = width;
    const oldHeight = height;
    width = nextWidth;
    height = nextHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (oldWidth && oldHeight) {
      for (const particle of particles) {
        particle.x *= width / oldWidth;
        particle.y *= height / oldHeight;
      }
    } else if (root.dataset.entry === 'arrived') populate();
    paint();
  }

  function paint() {
    context.clearRect(0, 0, width, height);
    if (root.dataset.entry !== 'arrived') return;
    for (const particle of particles) {
      if (particle.sprite instanceof HTMLImageElement
        && (!particle.sprite.complete || !particle.sprite.naturalWidth)) continue;
      const sway = Math.sin(elapsed * 0.62 + particle.phase) * particle.sway;
      const tumble = 0.45 + Math.abs(Math.cos(elapsed * 0.8 + particle.phase)) * 0.55;
      const edgeFade = Math.min(1, (height - particle.y + 12) / 48);
      context.save();
      context.translate(particle.x + sway, particle.y);
      context.rotate(particle.rotation);
      context.scale(tumble, 1);
      context.globalAlpha = particle.opacity * Math.max(0, edgeFade);
      context.drawImage(particle.sprite, -particle.size / 2, -particle.size / 2,
        particle.size, particle.size);
      context.restore();
    }
  }

  function allowed() {
    return root.dataset.entry === 'arrived' && visible && !document.hidden
      && !reducedMotion.matches && !body.classList.contains('gentle')
      && !body.classList.contains('motion-paused');
  }

  function tick(time) {
    frame = 0;
    if (!allowed() || destroyed) {
      previousTime = 0;
      return;
    }
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;
    elapsed += delta;
    for (let index = 0; index < particles.length; index++) {
      const particle = particles[index];
      particle.y += particle.speed * delta;
      particle.x += particle.drift * delta;
      particle.rotation += particle.spin * delta;
      if (particle.y > height + 28 || particle.x < -40 || particle.x > width + 40) {
        particles[index] = createParticle(index, particles.length);
      }
    }
    paint();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const nextPhase = root.dataset.entry;
    if (nextPhase !== phase) {
      phase = nextPhase;
      previousTime = 0;
      if (phase === 'arrived') populate();
      else particles = [];
      paint();
    }
    if (allowed()) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    }
  }

  const intersection = new IntersectionObserver(records => {
    visible = records[0].isIntersecting;
    sync();
  }, { threshold: 0 });
  intersection.observe(viewport);
  const phaseObserver = new MutationObserver(sync);
  phaseObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });
  const motionObserver = new MutationObserver(sync);
  motionObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(viewport);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);

  function destroy() {
    destroyed = true;
    cancelAnimationFrame(frame);
    intersection.disconnect();
    phaseObserver.disconnect();
    motionObserver.disconnect();
    resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', sync);
    reducedMotion.removeEventListener('change', sync);
    canvas.remove();
    instances.delete(viewport);
  }

  instances.set(viewport, destroy);
  measure();
  sync();
  return destroy;
}
