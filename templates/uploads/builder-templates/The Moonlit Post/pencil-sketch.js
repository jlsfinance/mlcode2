/* One-time local graphite study for an uploaded photograph. No upload or AI
   service is used: contours and soft shading are derived from its own pixels. */
(function (root, factory) {
  'use strict';
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MoonlitPencil = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const MAX_SIDE = 630, MAX_PIXELS = 450 * 630;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  function validSize(width, height) {
    return Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0 && width <= MAX_SIDE && height <= MAX_SIDE && width * height <= MAX_PIXELS;
  }
  // Sliding sums keep the blur linear in pixel count, independent of its radius.
  function blur(input, width, height, radius) {
    const horizontal = new Float32Array(input.length), result = new Float32Array(input.length);
    const diameter = radius * 2 + 1;
    for (let y = 0; y < height; y++) {
      const row = y * width;
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += input[row + clamp(i, 0, width - 1)];
      for (let x = 0; x < width; x++) {
        horizontal[row + x] = sum / diameter;
        sum += input[row + clamp(x + radius + 1, 0, width - 1)] - input[row + clamp(x - radius, 0, width - 1)];
      }
    }
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += horizontal[clamp(i, 0, height - 1) * width + x];
      for (let y = 0; y < height; y++) {
        result[y * width + x] = sum / diameter;
        sum += horizontal[clamp(y + radius + 1, 0, height - 1) * width + x] - horizontal[clamp(y - radius, 0, height - 1) * width + x];
      }
    }
    return result;
  }
  function transform(rgba, width, height) {
    if (!validSize(width, height) || !rgba || rgba.length !== width * height * 4) return null;
    const gray = new Float32Array(width * height);
    for (let i = 0; i < gray.length; i++) {
      const at = i * 4, alpha = rgba[at + 3] / 255;
      gray[i] = (rgba[at] * .2126 + rgba[at + 1] * .7152 + rgba[at + 2] * .0722) * alpha + 255 * (1 - alpha);
    }
    const radius = clamp(Math.round(Math.min(width, height) / 110), 1, 4);
    const softened = blur(gray, width, height, 1);
    const broad = blur(blur(gray, width, height, radius), width, height, radius);
    const result = new Uint8ClampedArray(rgba.length);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const i = y * width + x, value = gray[i];
      // Dodge lifts flat regions toward paper; darker local detail forms pencil
      // contours. Uniform black regions retain soft graphite rather than ink.
      const outline = broad[i] < 1 ? 0 : clamp(1 - value / broad[i], 0, 1);
      const left = softened[y * width + Math.max(0, x - 1)], right = softened[y * width + Math.min(width - 1, x + 1)];
      const above = softened[Math.max(0, y - 1) * width + x], below = softened[Math.min(height - 1, y + 1) * width + x];
      const edge = clamp(Math.hypot(right - left, below - above) / 180, 0, 1);
      const shade = Math.pow(1 - value / 255, 1.25);
      // A restrained directional tooth breaks up smooth photographic shading.
      // Coordinate noise is deterministic, so replay does not shimmer.
      let hash = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263);
      hash = Math.imul(hash ^ hash >>> 13, 1274126177);
      const grain = ((hash ^ hash >>> 16) >>> 0) / 4294967295;
      const tooth = ((x + y * 2) % 5 === 0 ? .012 : 0) * shade;
      const graphite = clamp(outline * 1.28 + edge * .20 + shade * .16 + tooth, 0, .91);
      const level = clamp(255 - graphite * 255 - grain * (1 + graphite * 3), 0, 255);
      const at = i * 4;
      result[at] = result[at + 1] = result[at + 2] = level;
      result[at + 3] = 255;
    }
    return result;
  }
  function create(image, width = 450, height = 630) {
    const naturalWidth = image?.naturalWidth || image?.width, naturalHeight = image?.naturalHeight || image?.height;
    if (!Number.isFinite(naturalWidth) || !Number.isFinite(naturalHeight) || naturalWidth <= 0 || naturalHeight <= 0 || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;
    const bound = Math.min(1, MAX_SIDE / width, MAX_SIDE / height, Math.sqrt(MAX_PIXELS / (width * height)));
    width = Math.floor(width * bound); height = Math.floor(height * bound);
    if (!validSize(width, height)) return null;
    try {
      const canvas = root.document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) return null;
      context.fillStyle = '#fff'; context.fillRect(0, 0, width, height);
      const scale = Math.min(width / naturalWidth, height / naturalHeight);
      const fittedWidth = Math.max(1, Math.round(naturalWidth * scale)), fittedHeight = Math.max(1, Math.round(naturalHeight * scale));
      const x = Math.floor((width - fittedWidth) / 2), y = Math.floor((height - fittedHeight) / 2);
      context.drawImage(image, x, y, fittedWidth, fittedHeight);
      // Process only photo pixels. Blurring across letterbox paper would invent
      // a dark outline along the top/bottom of a landscape photograph.
      const pixels = context.getImageData(x, y, fittedWidth, fittedHeight);
      const sketch = transform(pixels.data, fittedWidth, fittedHeight);
      if (!sketch) return null;
      pixels.data.set(sketch); context.putImageData(pixels, x, y);
      return canvas;
    } catch (_) {
      // A displayable cross-origin image may deny pixel access. The portrait
      // renderer keeps its separate monochrome layer as the graceful fallback.
      return null;
    }
  }
  return Object.freeze({ create, transform, MAX_PIXELS, MAX_SIDE });
});
