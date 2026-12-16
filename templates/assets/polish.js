(() => {
  'use strict';
  if (!window.SamaaTemplate) return;
  const $ = selector => document.querySelector(selector);
  const clamp = value => Math.max(0, Math.min(1, value));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const presentation = [...document.querySelectorAll('.family-copy > p:not(.arabic), .event-copy > p, .promise-translation, .promise-note, .celebration-intro > p:last-child, .memories-section > p:last-of-type, .rsvp-section > p:not(.chapter-kicker):not(.reply-note), .farewell > p:not(.farewell-names):not(.farewell-date):not(.sample-note)')];
  const groupIndices = new Map();
  presentation.forEach(paragraph => {
    // Keep direct text fields and saved content bindings as leaves for the layer editor.
    if (!paragraph.querySelector('[data-samaa-layer]')) {
      if (!paragraph.closest('.revealed-copy')) paragraph.classList.add('rich-heading');
      return;
    }
    const lines = [[]];
    [...paragraph.childNodes].forEach(node => {
      if (node.nodeName === 'BR') lines.push([]);
      else lines.at(-1).push(node);
    });
    const group = paragraph.closest('.family-copy, .event-copy') || paragraph;
    let index = groupIndices.get(group) || 0;
    lines.forEach(nodes => {
      const mask = document.createElement('span'); mask.className = 'sentence-reveal';
      const ink = document.createElement('span'); ink.className = 'sentence-ink';
      ink.style.setProperty('--sentence-index', index++);
      nodes.forEach(node => ink.append(node)); mask.append(ink); paragraph.append(mask);
    });
    paragraph.querySelectorAll(':scope > br').forEach(node => node.remove());
    paragraph.classList.add('sentence-copy');
    groupIndices.set(group, index);
  });
  const headings = [...document.querySelectorAll('.promise-copy h2, .date-section h2, .celebration-intro h2, .memories-section h2, .venue-copy h2, .rsvp-section h2, .farewell h2')];
  headings.forEach(node => node.classList.add('rich-heading'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const replay = entry.target.closest('.promise-copy');
        if (replay) entry.target.classList.toggle('text-in', entry.isIntersecting);
        else if (entry.isIntersecting) {
          entry.target.classList.add('text-in');
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -7% 0px' });
    [...presentation.filter(node => !node.closest('.motion-section')), ...headings].forEach(node => observer.observe(node));
    document.body.classList.add('text-reveals');
  }

  let chapters = [...document.querySelectorAll('.event-section, .promise-section')];
  document.addEventListener('samaa:configuration', () => {
    chapters = [...document.querySelectorAll('.event-section, .promise-section')];
    lastScroll = -1;
  });
  let lastScroll = -1, lastHeight = -1;
  const canvas = $('#celebration-canvas'), context = canvas.getContext('2d');
  const medallion = $('.date-medallion'), dateSection = $('.date-section');
  const again = $('#celebrate-again');
  const images = ['jasmine-petal-v2', 'gold-ribbon-v3'].map(name => {
    const image = new Image(); image.src = `assets/${name}.webp`; return image;
  });
  let particles = [], age = 0, canvasWidth = 0, canvasHeight = 0;
  let origin = { x: 0, y: 0 }, active = false, celebrationCount = 0;
  const fixedCelebration = window.SamaaTemplate.params.get('celebratePose');
  let fixedStarted = false;
  const imageReady = Promise.allSettled(images.map(image => image.decode()));
  function setRevealedCopy() {
    again.hidden = !medallion.classList.contains('date-revealed');
  }
  function seeded(seed) {
    return () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };
  }
  function sizeCelebration() {
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvasWidth = bounds.width; canvasHeight = bounds.height;
    canvas.width = Math.round(canvasWidth * ratio); canvas.height = Math.round(canvasHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const date = medallion.getBoundingClientRect();
    origin = { x: date.left + date.width / 2 - bounds.left,
      y: Math.max(canvasHeight * .33, Math.min(canvasHeight * .64, date.top + date.height * .45)) };
  }
  async function celebrate() {
    setRevealedCopy();
    dateSection.classList.remove('is-celebrating');
    const count = ++celebrationCount;
    dateSection.dataset.celebrationCount = celebrationCount;
    dateSection.classList.add('is-celebrating');
    await imageReady;
    if (!context || count !== celebrationCount ||
      (fixedCelebration === null && !medallion.classList.contains('date-revealed')) ||
      document.body.classList.contains('gentle') || reduced.matches || images.some(image => !image.naturalWidth)) return;
    canvas.hidden = false; sizeCelebration();
    const random = seeded(42 + celebrationCount), scale = canvasWidth / 390;
    particles = Array.from({ length: 64 }, (_, index) => {
      const angle = -Math.PI + random() * Math.PI;
      const speed = (210 + random() * 265) * scale;
      return { image: images[index % 2], vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 100,
        size: (index % 2 ? 24 : 19) + random() * 18, rotation: random() * Math.PI * 2,
        spin: (random() - .5) * 8, phase: random() * Math.PI * 2, delay: random() * .16 };
    });
    age = 0; active = true;
  }
  function paintCelebration(time) {
    context.clearRect(0, 0, canvasWidth, canvasHeight);
    particles.forEach(particle => {
      const t = time - particle.delay; if (t < 0) return;
      const x = origin.x + particle.vx * t * .69 + Math.sin(t * 4 + particle.phase) * 12;
      const y = origin.y + particle.vy * t + 245 * t * t;
      context.save(); context.translate(x, y); context.rotate(particle.rotation + t * particle.spin);
      context.scale(1, .35 + .65 * Math.abs(Math.cos(t * 5 + particle.phase)));
      context.globalAlpha = clamp((3.4 - t) / .7);
      context.drawImage(particle.image, -particle.size / 2, -particle.size / 2, particle.size, particle.size);
      context.restore();
    });
  }
  function stopCelebration() {
    active = false; canvas.hidden = true; context?.clearRect(0, 0, canvas.width, canvas.height);
    dateSection.classList.remove('is-celebrating');
  }
  document.addEventListener('wedding:date-revealed', celebrate);
  document.addEventListener('wedding:replay', stopCelebration);
  document.addEventListener('samaa:configuration', () => {
    if (!medallion.classList.contains('date-revealed')) stopCelebration();
  });
  again.addEventListener('click', celebrate);
  if (medallion.classList.contains('date-revealed')) setRevealedCopy();
  window.InvitationPolish = {
    update(dt, state) {
      if (state.entered && (scrollY !== lastScroll || innerHeight !== lastHeight)) {
        lastScroll = scrollY; lastHeight = innerHeight;
        const measurements = chapters.map(node => ({ node, rect: node.getBoundingClientRect() }));
        measurements.forEach(({ node, rect }) => {
          node.style.setProperty('--chapter-entry', clamp((innerHeight - rect.top) / (innerHeight * .55)).toFixed(4));
          node.style.setProperty('--chapter-exit', clamp((innerHeight * 1.05 - rect.bottom) / (innerHeight * .9)).toFixed(4));
        });
      }
      if (fixedCelebration !== null && !fixedStarted && state.entered && medallion.getBoundingClientRect().top < innerHeight) {
        fixedStarted = true; celebrate();
      }
      if (!active) return;
      if (state.gentle || reduced.matches) { stopCelebration(); return; }
      age += dt / 1000;
      paintCelebration(fixedCelebration !== null ? Math.max(0, Math.min(3.4, Number(fixedCelebration))) : age);
      if (age > 3.5 && fixedCelebration === null) stopCelebration();
    }
  };
})();
