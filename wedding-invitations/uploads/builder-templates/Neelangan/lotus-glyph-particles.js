(function (root) {
  'use strict';

  // A decorative projection of the live names. The original DOM is always the
  // reading/editing surface; these points bridge the flower to its ink, then
  // keep a little of that same light alive inside the letter strokes.
  const CAPACITY = 560;
  const STREAM_CAPACITY = 18;
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const number = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const random = seed => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const hash = text => { let value = 7; for (const character of text) value = (value * 31 + character.codePointAt(0)) >>> 0; return value; };
  const bezier = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };

  function create(stage) {
    if (!stage || typeof stage.append !== 'function') return null;
    const doc = stage.ownerDocument || root.document;
    let canvas, context, sprite, spriteContext;
    try {
      canvas = doc.createElement('canvas');
      context = canvas.getContext('2d', { alpha: true });
      sprite = doc.createElement('canvas');
      sprite.width = sprite.height = 24;
      spriteContext = sprite.getContext('2d');
      if (!context || !spriteContext) return null;
      const light = spriteContext.createRadialGradient(12, 12, 0, 12, 12, 12);
      light.addColorStop(0, '#fffde9');
      light.addColorStop(.13, '#fff5c6');
      light.addColorStop(.28, '#ffd675cf');
      light.addColorStop(.58, '#e9ad3935');
      light.addColorStop(1, '#d99a2100');
      spriteContext.fillStyle = light;
      spriteContext.fillRect(0, 0, 24, 24);
    } catch (_) { return null; }

    canvas.className = 'lotus-glyph-particles';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('inert', '');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;';
    stage.append(canvas);

    let destroyed = false, failed = false, active = false;
    let width = 1, height = 1, density = 1, lastPose = null;
    let cache = new Map();

    function clear() {
      if (destroyed) return;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(density, 0, 0, density, 0, 0);
    }

    function resize(nextWidth, nextHeight) {
      if (destroyed || failed) return;
      // The host also calls resize when fonts settle; invalidate raster shapes
      // even if the CSS box has not changed since its fallback font was used.
      cache.clear();
      const rect = stage.getBoundingClientRect();
      width = Math.max(1, Math.min(8192, number(nextWidth, rect.width)));
      height = Math.max(1, Math.min(8192, number(nextHeight, rect.height)));
      // This layer remains under one million pixels, even on a retina desktop.
      density = Math.min(1.5, Math.max(.25, number(root.devicePixelRatio, 1)), Math.sqrt(1000000 / (width * height)));
      const pixelWidth = Math.max(1, Math.round(width * density));
      const pixelHeight = Math.max(1, Math.round(height * density));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(density, 0, 0, density, 0, 0);
      if (active && lastPose) setPose(lastPose);
    }

    function sample(target, budget) {
      const text = String(target.text || '').trim();
      const targetWidth = Math.max(1, number(target.layoutWidth, number(target.width, 1)));
      const targetHeight = Math.max(1, number(target.layoutHeight, number(target.height, 1)));
      const size = Math.max(8, Math.min(180, number(target.fontSize, 40)));
      const spacing = number(target.letterSpacing, 0);
      const font = `${target.fontStyle || 'normal'} ${target.fontWeight || 600} ${size}px ${target.fontFamily || 'serif'}`;
      const key = JSON.stringify([text, targetWidth, targetHeight, font, spacing, target.lineHeight, budget]);
      if (cache.has(key)) return { key, points: cache.get(key) };
      if (!text || budget < 1) return { key, points: [] };

      const sheet = doc.createElement('canvas');
      const ratio = Math.min(1, 960 / targetWidth, 256 / targetHeight);
      sheet.width = Math.max(1, Math.ceil(targetWidth * ratio));
      sheet.height = Math.max(1, Math.ceil(targetHeight * ratio));
      const ink = sheet.getContext('2d', { willReadFrequently: true });
      if (!ink) return { key, points: [] };
      ink.scale(ratio, ratio);
      ink.font = font;
      ink.fillStyle = '#fff';
      ink.textBaseline = 'alphabetic';
      if ('fontKerning' in ink) ink.fontKerning = 'normal';
      // Modern Canvas shapes the entire run with the same spacing and kerning
      // as CSS. Drawing one character at a time shifts the final glyphs.
      const nativeSpacing = 'letterSpacing' in ink;
      if (nativeSpacing) ink.letterSpacing = `${spacing}px`;

      const measure = line => ink.measureText(line).width + (nativeSpacing ? 0 : Math.max(0, Array.from(line).length - 1) * spacing);
      const lines = [];
      text.split(/\n/).forEach(paragraph => {
        let line = '';
        paragraph.split(/\s+/).forEach(word => {
          const next = line ? line + ' ' + word : word;
          if (line && measure(next) > targetWidth - 2) { lines.push(line); line = word; }
          else line = next;
        });
        lines.push(line);
      });
      const lineHeight = Math.max(1, number(target.lineHeight, size * 1.12));
      const metrics = ink.measureText(text);
      const ascent = number(metrics.fontBoundingBoxAscent, number(metrics.actualBoundingBoxAscent, size * .76));
      const descent = number(metrics.fontBoundingBoxDescent, number(metrics.actualBoundingBoxDescent, size * .20));
      // CSS centers the font's em line box, not each name's visible ink bounds.
      // Retain negative leading when the supplied lineHeight is tighter than
      // the font metrics, exactly as the original DOM line does.
      const top = (targetHeight - lines.length * lineHeight) / 2;
      const baseline = (lineHeight - ascent - descent) / 2 + ascent;
      lines.forEach((line, index) => {
        const measured = measure(line), fit = Math.min(1, (targetWidth - 2) / Math.max(1, measured));
        ink.save();
        ink.translate(targetWidth / 2, top + baseline + index * lineHeight);
        ink.scale(fit, 1);
        let cursor = -measured / 2;
        if (nativeSpacing || spacing === 0) ink.fillText(line, cursor, 0);
        else Array.from(line).forEach(character => { ink.fillText(character, cursor, 0); cursor += ink.measureText(character).width + spacing; });
        ink.restore();
      });

      const pixels = ink.getImageData(0, 0, sheet.width, sheet.height).data;
      const candidates = [];
      const step = Math.max(1, Math.round(size * ratio / 22));
      for (let y = 0; y < sheet.height; y += step) {
        for (let x = 0; x < sheet.width; x += step) {
          if (pixels[(y * sheet.width + x) * 4 + 3] > 92) candidates.push({ x: x / ratio, y: y / ratio });
        }
      }
      const seed = hash(text);
      // Stratified selection retains every letter instead of filling the first
      // few glyphs when an edited long name reaches the particle budget.
      const count = Math.min(budget, candidates.length), points = [];
      for (let index = 0; index < count; index++) {
        const point = candidates[Math.min(candidates.length - 1, Math.floor((index + random(seed + index)) * candidates.length / count))];
        points.push({ ...point, seed: seed + index * 13.17 });
      }
      sheet.width = sheet.height = 1;
      return { key, points };
    }

    function position(point, target, sourceX, sourceY, flight) {
      const matrix = target.matrix;
      const affine = Array.isArray(matrix) && matrix.length === 6 && matrix.every(value => Number.isFinite(value));
      const tx = affine ? matrix[0] * point.x + matrix[2] * point.y + matrix[4]
        : number(target.x, 0) + point.x * number(target.width, 1) / Math.max(1, number(target.layoutWidth, number(target.width, 1)));
      const ty = affine ? matrix[1] * point.x + matrix[3] * point.y + matrix[5]
        : number(target.y, 0) + point.y * number(target.height, 1) / Math.max(1, number(target.layoutHeight, number(target.height, 1)));
      // Flowing stems curl out of the flower while each tip still lands exactly
      // on the live glyph. Their handedness is stable as the seedpod moves.
      const side = random(point.seed + 3) < .5 ? -1 : 1;
      const sourceSpread = (random(point.seed + 4) - .5) * 5;
      const rise = Math.max(35, sourceY - ty);
      const bend = Math.min(width * .15, 62) * side * (.55 + random(point.seed + 5) * .45);
      return {
        x: bezier(sourceX + sourceSpread, sourceX + bend * .62, tx + bend, tx, flight),
        y: bezier(sourceY + (random(point.seed + 6) - .5) * 3, sourceY - rise * .44, ty + rise * .16, ty, flight)
      };
    }

    function paint(pose) {
      clear();
      const progress = clamp(number(pose.progress, 0));
      const light = clamp(number(pose.light, 1));
      const time = Math.max(0, number(pose.time, 0));
      if (!active || progress <= 0 || light <= 0 || failed) return;
      const sourceX = number(pose.sourceX, width / 2), sourceY = number(pose.sourceY, height * .68);
      const targets = Array.isArray(pose.targets) ? pose.targets.slice(0, 6).filter(target =>
        target && String(target.text || '').trim() &&
        number(target.layoutWidth, number(target.width, 0)) > 0 &&
        number(target.layoutHeight, number(target.height, 0)) > 0) : [];
      if (!targets.length) { failed = true; cache.clear(); return; }
      const handoff = 1 - smooth((progress - .86) / .14);
      const settled = smooth((progress - .86) / .14);
      const birth = smooth(progress / .08);
      const budget = Math.floor(CAPACITY / targets.length);
      const nextCache = new Map();
      let sampledCount = 0;
      const shapes = [];
      context.globalCompositeOperation = 'lighter';
      context.lineCap = 'round';
      targets.forEach((target, targetIndex) => {
        const sampled = sample(target, budget);
        nextCache.set(sampled.key, sampled.points);
        shapes.push({target, points: sampled.points});
        sampledCount += sampled.points.length;
        sampled.points.forEach(point => {
          const launch = .025 + random(point.seed + 1) * .20 + targetIndex * .025;
          const arrival = .66 + random(point.seed + 2) * .19;
          const flight = smooth((progress - launch) / (arrival - launch));
          if (progress < launch) return;
          const here = position(point, target, sourceX, sourceY, flight);
          const shimmer = Math.pow(Math.max(0, Math.sin(time * (1.05 + random(point.seed + 11) * .7) + random(point.seed + 12) * Math.PI * 2)), 14);
          const fleck = random(point.seed + 10) > .30 ? .25 + random(point.seed + 13) * .30 : 0;
          const glint = random(point.seed + 14) > .80 ? shimmer * .56 : 0;
          const intensity = clamp(light * birth * (handoff * (.55 + random(point.seed + 7) * .4) + settled * (fleck + glint)));
          if (intensity < .002) return;
          // The short gold tail follows the same path. It shrinks at the glyph,
          // so arriving points resolve as typography rather than confetti.
          if (flight > .025 && flight < .995) {
            const previous = position(point, target, sourceX, sourceY, Math.max(0, flight - .022));
            context.globalAlpha = intensity * .45;
            context.strokeStyle = '#f8ca72';
            context.lineWidth = .55;
            context.beginPath();
            context.moveTo(previous.x, previous.y);
            context.lineTo(here.x, here.y);
            context.stroke();
          }
          const formingSize = (2.9 + random(point.seed + 8) * 2.2) * (1 - flight * .13);
          const restingSize = 1.1 + random(point.seed + 15) * .8 + shimmer * .35;
          const size = formingSize * handoff + restingSize * settled;
          context.globalAlpha = intensity;
          context.drawImage(sprite, here.x - size / 2, here.y - size / 2, size, size);
          // A real, sharp grain is legible at phone size. The soft sprite alone
          // has too little bright area at this scale to read as textured gold.
          if (settled > 0 && fleck > 0) {
            const grain = .55 + random(point.seed + 17) * .5;
            context.globalAlpha = light * birth * settled * fleck;
            context.fillStyle = random(point.seed + 18) > .8 ? '#fff4cd' : '#f4d77d';
            context.fillRect(here.x - grain / 2, here.y - grain / 2, grain, grain);
          }
          // A few restrained, four-point glints keep the stream incandescent.
          if (random(point.seed + 9) > .978 && flight > .1 && flight < .94) {
            const radius = 1.4 + Math.sin(flight * Math.PI) * 1.7;
            context.globalAlpha = intensity * .68;
            context.lineWidth = .6;
            context.strokeStyle = '#fff5cf';
            context.beginPath();
            context.moveTo(here.x - radius, here.y); context.lineTo(here.x + radius, here.y);
            context.moveTo(here.x, here.y - radius); context.lineTo(here.x, here.y + radius);
            context.stroke();
          }
          // These sharp glints are anchored to ink, not floating near the text.
          // Only a few selected grains can sparkle; most remain fine dust.
          if (settled > 0 && random(point.seed + 16) > .98 && shimmer > .58) {
            const radius = 2 + shimmer;
            context.globalAlpha = light * settled * shimmer * .7;
            context.lineWidth = .45;
            context.strokeStyle = '#fff5d2';
            context.beginPath();
            context.moveTo(here.x - radius, here.y); context.lineTo(here.x + radius, here.y);
            context.moveTo(here.x, here.y - radius * 1.35); context.lineTo(here.x, here.y + radius * 1.35);
            context.stroke();
          }
        });
      });
      // The lettering remains fed by the seedpod after it resolves. Eighteen
      // staggered grains travel along the same curved paths, with zero opacity
      // at either endpoint so their cycling never introduces a visible jump.
      if (settled > 0 && sampledCount > 0) {
        for (let index = 0; index < STREAM_CAPACITY; index++) {
          const shape = shapes[index % shapes.length];
          if (!shape.points.length) continue;
          const seed = index * 37.31 + 73;
          const cycle = time / (3.8 + random(seed) * 2.4) + random(seed + 1);
          const travel = cycle - Math.floor(cycle);
          const point = shape.points[Math.floor(random(seed + 2) * shape.points.length)];
          const flight = smooth(travel);
          const here = position(point, shape.target, sourceX, sourceY, flight);
          const intensity = light * settled * Math.pow(Math.sin(travel * Math.PI), 1.3) * (.30 + random(seed + 3) * .20);
          const size = 2.0 + random(seed + 4) * 1.1;
          const previous = position(point, shape.target, sourceX, sourceY, Math.max(0, flight - .017));
          context.globalAlpha = intensity * .55;
          context.strokeStyle = '#f8d68e';
          context.lineWidth = .45;
          context.beginPath();
          context.moveTo(previous.x, previous.y); context.lineTo(here.x, here.y);
          context.stroke();
          context.globalAlpha = intensity;
          context.drawImage(sprite, here.x - size / 2, here.y - size / 2, size, size);
        }
      }
      cache = nextCache;
      if (sampledCount === 0) { failed = true; cache.clear(); }
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
    }

    function setPose(pose) {
      if (destroyed || failed || !pose) return;
      lastPose = pose;
      if (!active) return;
      try { paint(pose); }
      catch (_) { failed = true; cache.clear(); clear(); }
    }

    try { resize(); } catch (_) { canvas.remove(); return null; }
    return {
      node: canvas,
      isAvailable() { return !failed && !destroyed; },
      setPose,
      setActive(value) {
        if (destroyed || failed) return;
        const next = Boolean(value);
        if (next === active) return;
        active = next;
        if (active && lastPose) setPose(lastPose);
        else clear();
      },
      resize,
      destroy() {
        if (destroyed) return;
        clear();
        destroyed = true;
        active = false;
        lastPose = null;
        cache.clear();
        canvas.remove();
        canvas.width = canvas.height = sprite.width = sprite.height = 1;
      }
    };
  }

  root.NeelanganLotusGlyphs = { create };
})(window);
