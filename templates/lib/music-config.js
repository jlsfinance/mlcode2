/* Optional music contract shared by authoring models, the API and guest pages. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EverafterMusicConfig = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const object = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const textLimits = Object.freeze({ src: 2000, name: 200, uploadId: 100, mime: 100, mode: 40, label: 200 });
  const uploadKeys = ['uploadId', 'mime', 'sizeBytes', 'durationSeconds'];
  function safeSource(value, uploaded = false) {
    if (typeof value !== 'string') return '';
    const source = value.trim();
    if (!source || source.length > textLimits.src || /[\\\u0000-\u001f\u007f]/.test(source) || /^[?#]/.test(source) || source.startsWith('//')) return '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(source)) {
      try { const url = new URL(source); return url.protocol === 'https:' && !url.username && !url.password ? source : ''; } catch (_) { return ''; }
    }
    return uploaded ? '' : source;
  }
  function pick(value) {
    const next = {};
    Object.entries(textLimits).forEach(([key, max]) => {
      if (typeof value[key] === 'string') next[key] = value[key].slice(0, max);
    });
    ['enabled', 'autoplay'].forEach(key => { if (typeof value[key] === 'boolean') next[key] = value[key]; });
    ['sizeBytes', 'durationSeconds'].forEach(key => { if (typeof value[key] === 'number' && Number.isFinite(value[key]) && value[key] >= 0) next[key] = value[key]; });
    if (own(next, 'src')) next.src = safeSource(next.src, Boolean(next.uploadId) || value.source === 'upload');
    return next;
  }
  function template(nativeMusic) {
    const next = object(nativeMusic) ? pick(nativeMusic) : {};
    uploadKeys.forEach(key => delete next[key]);
    // Choosing Original is an explicit opt-in, even when a legacy draft was muted.
    return { ...next, source: 'template', enabled: true };
  }
  function normalize(value, nativeMusic) {
    if (!object(value)) return undefined;
    // Existing projects without a source keep their original URL/mode/toggles.
    if (value.source === 'template') return template(nativeMusic);
    const next = pick(value);
    if (value.source === 'upload' || value.source === 'off') {
      next.source = value.source;
      next.enabled = value.source === 'off' ? false : value.enabled !== false;
    }
    return next;
  }
  function validate(value) {
    if (value === undefined) return [];
    if (!object(value)) return ['Music settings must be an object.'];
    const errors = [];
    if (value.source !== undefined && !['template', 'upload', 'off'].includes(value.source)) errors.push('Choose original music, an uploaded track, or music off.');
    Object.entries(textLimits).forEach(([key, max]) => {
      if (own(value, key) && (typeof value[key] !== 'string' || value[key].length > max)) errors.push('Music ' + key + ' must be text of at most ' + max + ' characters.');
    });
    ['enabled', 'autoplay'].forEach(key => { if (own(value, key) && typeof value[key] !== 'boolean') errors.push('Music ' + key + ' must be true or false.'); });
    ['sizeBytes', 'durationSeconds'].forEach(key => { if (own(value, key) && (typeof value[key] !== 'number' || !Number.isFinite(value[key]) || value[key] < 0)) errors.push('Music ' + key + ' must be a non-negative number.'); });
    if (own(value, 'sizeBytes') && !Number.isSafeInteger(value.sizeBytes)) errors.push('Music size must be a whole number of bytes.');
    if (typeof value.src === 'string' && value.src && !safeSource(value.src, value.source === 'upload' || Boolean(value.uploadId))) errors.push('Choose a valid audio file.');
    if (value.source === 'template' && value.uploadId) errors.push('Original template music cannot reference an uploaded file.');
    if (value.source === 'upload' && (!value.uploadId || !safeSource(value.src, true))) errors.push('Upload a music file before selecting your own track.');
    if (value.uploadId && !safeSource(value.src, true)) errors.push('Uploaded music must include its secure audio URL.');
    return errors;
  }
  function uploaded(response) {
    const file = response && response.upload || {};
    const value = { source: 'upload', enabled: true, src: file.url || response && response.url || '', name: file.name || 'Your music', uploadId: file.id, mime: file.mime, sizeBytes: file.size, durationSeconds: file.duration };
    Object.keys(value).forEach(key => { if (value[key] === undefined || value[key] === null) delete value[key]; });
    const errors = validate(value);
    if (errors.length) throw new Error(errors[0]);
    return value;
  }
  const off = value => ({ ...(object(value) ? pick(value) : {}), source: 'off', enabled: false });
  const selection = value => value && value.source === 'template' ? 'template' : value && (value.source === 'off' || value.enabled === false) ? 'off' : value && value.source === 'upload' ? 'upload' : 'template';
  return Object.freeze({ normalize, validate, template, uploaded, off, selection, safeSource });
});
