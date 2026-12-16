/* Shared content contract for the two original apology experiences. */
(function (root, factory) {
  'use strict';
  var node = typeof module === 'object' && module.exports;
  var api = factory(node ? require('../config/apology-defaults.js') : root.EA_APOLOGY_DEFAULTS, {
    'pocketful-of-sorry': node ? require('../config/apology-pocketful-copy.js') : root.EA_APOLOGY_POCKETFUL_COPY,
    'the-us-archive': node ? require('../config/apology-archive-copy.js') : root.EA_APOLOGY_ARCHIVE_COPY,
    'the-light-i-left-on': node ? require('../config/apology-light-copy.js') : root.EA_APOLOGY_LIGHT_COPY,
    'the-moonlit-post': node ? require('../config/apology-moonlit-copy.js') : root.EA_APOLOGY_MOONLIT_COPY
  }, node ? require('./music-config.js') : root.EverafterMusicConfig, node ? require('./template-options.js') : root.EverafterTemplateOptions,
    () => node ? require('./template-presentation.js') : root.EA_TEMPLATE_PRESENTATION);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.EverafterApologyModel = api; root.ApologyModels = api.models; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (definitions, schemas, musicConfig, templateOptions, presentation) {
  'use strict';
  // The standalone story runtime can be embedded without the studio options.
  var nameBudget = templateOptions?.NAME_BUDGET ?? 1024 * 1024;
  var limits = Object.freeze({ from: nameBudget, to: nameBudget, headline: 1200, message: 8000, closing: 1200, promise: 1500, caption: 500, memoryNote: 800 });
  var fields = ['from', 'to', 'headline', 'message', 'closing'];
  function object(value) { return Boolean(value && typeof value === 'object' && !Array.isArray(value)); }
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function image(value) {
    if (typeof value !== 'string') return '';
    var source = value.trim();
    if (!source || /[\\\u0000-\u001f\u007f]/.test(source) || source.indexOf('//') === 0) return '';
    if (/^data:/i.test(source)) return /^data:image\/(?:png|jpeg|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i.test(source) ? source : '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(source)) {
      try {
        var url = new URL(source);
        if (url.protocol !== 'https:' || url.username || url.password) return '';
        return source;
      } catch (_) { return ''; }
    }
    // Relative media endpoints and bundled assets resolve against the renderer's
    // own base URL, including when it is delivered through an iframe srcdoc.
    if (source[0] === '#' || source[0] === '?') return '';
    return source;
  }
  function make(options) {
    var defaults = clone(options.defaults);
    var filmPhotoCount = Number.isInteger(options.filmPhotoCount) ? options.filmPhotoCount : 3;
    var optionalPhotos = true;
    var maxPhotos = templateOptions ? templateOptions.MAX_PHOTOS : 20;
    // Preserve upload-slot indexes while editing. The renderer skips empty
    // slots; with no film photos, the original film remains in place.
    defaults.filmPhotos = Array.from({ length: filmPhotoCount }, function () { return { src: '' }; });
    var storySections = clone(schemas[options.id] || []);
    var storyFields = {};
    defaults.copy = {};
    storySections.forEach(function (section) {
      (section.fields || []).forEach(function (field) {
        if (!/^[a-z][a-zA-Z0-9]*$/.test(field.key) || Object.prototype.hasOwnProperty.call(storyFields, field.key)) throw new Error('Invalid story field: ' + field.key);
        if (typeof field.defaultValue !== 'string') throw new Error('Missing story example: ' + field.key);
        storyFields[field.key] = field;
        defaults.copy[field.key] = field.defaultValue;
      });
    });
    var photoCount = defaults.photos.length;
    var photoSlots = Array.isArray(options.photoSlots) ? clone(options.photoSlots) : [];
    var sectionKeys = storySections.map(function (section) { return section.id; });
    var paintingPhotoCount = options.paintingPhotoCount;
    function enabled(source, id) { return !source.sections || source.sections[id] !== false; }
    function coreEnabled(source, key) {
      var requiredSection = options.requiredCoreSections?.[key];
      if (requiredSection && !enabled(source, requiredSection)) return false;
      return storySections.some(function (section) { return (Array.isArray(section.core) ? section.core : [section.core]).includes(key) && enabled(source, section.id); });
    }
    function create(source) {
      var incoming = object(source) ? source : {};
      var next = clone(defaults);
      fields.forEach(function (key) {
        if (typeof incoming[key] === 'string') next[key] = incoming[key].slice(0, limits[key]);
        if (key === 'from' || key === 'to') next[key] = next[key].trim();
      });
      next.promises = defaults.promises.map(function (text, index) {
        return Array.isArray(incoming.promises) && typeof incoming.promises[index] === 'string' ? incoming.promises[index].slice(0, limits.promise) : text;
      });
      var sourcePhotos = Array.isArray(incoming.photos) ? incoming.photos : source === undefined ? defaults.photos : [];
      next.photos = Array.from(sourcePhotos).slice(0, maxPhotos).map(function (photo, index) {
        var item = object(photo) ? photo : {};
        var result = { src: image(item.src), caption: typeof item.caption === 'string' ? item.caption.slice(0, limits.caption) : '' };
        if (paintingPhotoCount) {
          result.role = item.role === 'postcard' || item.role === 'painting' ? item.role : index < paintingPhotoCount ? 'painting' : 'postcard';
          var oldNote = incoming.copy && incoming.copy['memoryNote' + (index - paintingPhotoCount + 1)];
          result.note = typeof item.note === 'string' ? item.note.slice(0, limits.memoryNote) : result.role === 'postcard' && typeof oldNote === 'string' ? oldNote.slice(0, limits.memoryNote) : '';
          var oldLabel = incoming.copy && incoming.copy['memoryLabel' + (index - paintingPhotoCount + 1)];
          result.label = typeof item.label === 'string' ? item.label.slice(0,140) : result.role === 'postcard' && typeof oldLabel === 'string' ? oldLabel.slice(0,140) : '';
        }
        return result;
      });
      var film = Array.isArray(incoming.filmPhotos) ? incoming.filmPhotos : source === undefined ? defaults.filmPhotos : [];
      next.filmPhotos = Array.from(film).slice(0, filmPhotoCount ? maxPhotos : 0).map(function (photo) {
        var item = object(photo) ? photo : {};
        return { src: image(item.src) };
      });
      if (defaults.memoryNotes) next.memoryNotes = next.photos.map(function (_, index) {
        return Array.isArray(incoming.memoryNotes) && typeof incoming.memoryNotes[index] === 'string' ? incoming.memoryNotes[index].slice(0, limits.memoryNote) : source === undefined ? defaults.memoryNotes[index] || '' : '';
      });
      Object.keys(storyFields).forEach(function (key) {
        if (object(incoming.copy) && typeof incoming.copy[key] === 'string') next.copy[key] = incoming.copy[key].slice(0, storyFields[key].maxLength || 500);
      });
      if (incoming.music !== undefined && musicConfig) next.music = musicConfig.normalize(incoming.music);
      if (incoming.presentation !== undefined) next.presentation = presentation()?.normalize(incoming.presentation, options.id);
      if (incoming.sections !== undefined) next.sections = templateOptions ? templateOptions.normalizeSections(incoming.sections, sectionKeys) : Object.fromEntries(sectionKeys.filter(function (id) { return typeof incoming.sections?.[id] === 'boolean'; }).map(function (id) { return [id, incoming.sections[id]]; }));
      return next;
    }
    function createAuthorDraft() {
      var next = create();
      fields.forEach(function (key) { next[key] = ''; });
      next.promises = next.promises.map(function () { return ''; });
      next.photos = [];
      next.filmPhotos = [];
      if (next.memoryNotes) next.memoryNotes = [];
      Object.keys(storyFields).forEach(function (key) {
        if (!storyFields[key].secondary) next.copy[key] = '';
      });
      return next;
    }
    function validate(source, options) {
      if (!object(source)) return ['Apology details must be an object.'];
      var errors = musicConfig ? musicConfig.validate(source.music) : [];
      if (templateOptions) errors = errors.concat(templateOptions.validateSections(source.sections, sectionKeys));
      fields.forEach(function (key) {
        if (!Object.prototype.hasOwnProperty.call(source, key)) return;
        if (typeof source[key] !== 'string' || source[key].length > limits[key]) errors.push(key + ' must be text of at most ' + limits[key] + ' characters.');
      });
      function textList(key, count, max) {
        if (!Object.prototype.hasOwnProperty.call(source, key)) return;
        if (!Array.isArray(source[key]) || source[key].length > count || source[key].some(function (value) { return typeof value !== 'string' || value.length > max; })) errors.push(key + ' must contain up to ' + count + ' text entries of at most ' + max + ' characters.');
      }
      textList('promises', 3, limits.promise);
      if (defaults.memoryNotes) textList('memoryNotes', maxPhotos, limits.memoryNote);
      if (Object.prototype.hasOwnProperty.call(source, 'photos')) {
        if (!Array.isArray(source.photos) || source.photos.length > maxPhotos) errors.push('Choose up to ' + maxPhotos + ' optional photographs.');
        else source.photos.forEach(function (photo) {
          if (!object(photo)) { errors.push('Each photograph must include its image and caption.'); return; }
          if (photo.src !== undefined && (typeof photo.src !== 'string' || (!(optionalPhotos && photo.src === '') && !image(photo.src)))) errors.push('Choose a valid photograph.');
          if (photo.caption !== undefined && (typeof photo.caption !== 'string' || photo.caption.length > limits.caption)) errors.push('Keep photograph captions within ' + limits.caption + ' characters.');
          if (paintingPhotoCount && photo.role !== undefined && !['painting','postcard'].includes(photo.role)) errors.push('Choose painting or postcard for each photo.');
          if (photo.note !== undefined && (typeof photo.note !== 'string' || photo.note.length > limits.memoryNote)) errors.push('Keep photo notes within ' + limits.memoryNote + ' characters.');
          if (photo.label !== undefined && (typeof photo.label !== 'string' || photo.label.length > 140)) errors.push('Keep photo labels within 140 characters.');
        });
      }
      if (Object.prototype.hasOwnProperty.call(source, 'filmPhotos')) {
        if (!Array.isArray(source.filmPhotos) || source.filmPhotos.length > (filmPhotoCount ? maxPhotos : 0)) errors.push('Choose up to ' + (filmPhotoCount ? maxPhotos : 0) + ' optional film photographs.');
        else source.filmPhotos.forEach(function (photo) {
          if (!object(photo)) { errors.push('Each film photograph must be an image slot.'); return; }
          if (photo.src !== undefined && (typeof photo.src !== 'string' || (photo.src.trim() && !image(photo.src)))) errors.push('Choose a valid film photograph.');
        });
      }
      if (Object.prototype.hasOwnProperty.call(source, 'copy')) {
        if (!object(source.copy)) errors.push('Your section wording must be an object.');
        else Object.keys(storyFields).forEach(function (key) {
          if (!Object.prototype.hasOwnProperty.call(source.copy, key)) return;
          var field = storyFields[key], value = source.copy[key];
          if (typeof value !== 'string' || value.length > (field.maxLength || 500)) errors.push(field.label + ' must be text of at most ' + (field.maxLength || 500) + ' characters.');
        });
      }
      if (options && options.required) {
        if (['from', 'to'].some(function (key) { return !Object.prototype.hasOwnProperty.call(source, key) || typeof source[key] !== 'string' || !source[key].trim(); })) errors.push('Please enter both names.');
        ['headline', 'message', 'closing'].forEach(function (key) {
          if (coreEnabled(source, key) && (!Object.prototype.hasOwnProperty.call(source, key) || typeof source[key] !== 'string' || !source[key].trim())) errors.push('Write your ' + ({headline:'main headline',message:'personal message',closing:'closing note'})[key] + ' before publishing.');
        });
        if (enabled(source, 'opening') && (!object(source.copy) || !Object.prototype.hasOwnProperty.call(source.copy, 'openingTitle') || typeof source.copy.openingTitle !== 'string' || !source.copy.openingTitle.trim())) errors.push('Write an opening title before publishing.');
      }
      return errors;
    }
    return Object.freeze({ id: options.id, name: options.name, key: 'everafter-' + options.id + '-config', photoCount: photoCount, maxPhotos: maxPhotos, photoSlots: photoSlots, filmPhotoCount: filmPhotoCount, optionalPhotos: optionalPhotos, sectionKeys: sectionKeys, sectionOptions: storySections.map(function(section){return {id:section.id,label:section.label};}), isSectionEnabled: enabled, scopedPreview: options.scopedPreview === true, photoHint: options.photoHint || '', memoryNoteCount: defaults.memoryNotes ? defaults.memoryNotes.length : 0, limits: limits, defaults: defaults, storySections: storySections, storyFields: storyFields, create: create, createAuthorDraft: createAuthorDraft, validate: validate });
  }
  var models = {};
  Object.keys(definitions || {}).forEach(function (id) { models[id] = make(definitions[id]); });
  return Object.freeze({ make: make, image: image, limits: limits, models: Object.freeze(models) });
});
