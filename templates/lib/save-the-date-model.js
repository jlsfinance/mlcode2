/* Shared Save the Date contract. Pure data: no DOM, storage or query overrides. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../../../../shared/lib/music-config.js'), require('../../../../shared/lib/template-options.js'), () => require('../../../../shared/lib/template-presentation.js'));
  else root.SaveTheDateModel = factory(root.EverafterMusicConfig, root.EverafterTemplateOptions, () => root.EA_TEMPLATE_PRESENTATION);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (musicConfig, templateOptions, presentation) {
  'use strict';
  const id = 'save-the-date', name = 'Save the Date', key = 'everafter-save-the-date-config';
  const own = (object, property) => Object.prototype.hasOwnProperty.call(object, property);
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const clone = value => JSON.parse(JSON.stringify(value));
  const limits = Object.freeze({ name: templateOptions.NAME_BUDGET, date: 10, quote: 240, footer: 180, separator: 8, caption: 200, url: 2000, photos: 1 });
  const sectionOptions = Object.freeze([
    { id: 'opening', label: 'Envelope opening' },
    { id: 'words', label: 'Announcement and closing wording' },
    { id: 'photos', label: 'Keepsake photograph' }
  ]);
  const sectionIds = sectionOptions.map(section => section.id);
  const isSectionEnabled = (config, section) => sectionIds.includes(section) && templateOptions.sectionEnabled(config, section, true);
  const validColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  function validDay(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
    const day = new Date(value + 'T12:00:00Z');
    return Number.isFinite(+day) && day.toISOString().slice(0, 10) === value;
  }
  function image(value) {
    if (typeof value !== 'string') return '';
    const source = value.trim();
    if (!source || source.length > limits.url || /[\\\u0000-\u001f\u007f]/.test(source) || source.startsWith('//')) return '';
    try {
      const url = new URL(source, 'https://invitation.invalid');
      if (url.username || url.password) return '';
      if (/^https:\/\//i.test(source)) return url.protocol === 'https:' ? source : '';
      // Only shipped static artwork may use a local path; uploads use owned HTTPS URLs.
      if (!/^(?:\/(?:wedding-invitations\/)?uploads\/|assets\/)/.test(source)) return '';
      const decoded = decodeURIComponent(source);
      return /(?:^|\/)\.\.(?:\/|$)|[\\\u0000-\u001f\u007f]/.test(decoded) ? '' : source;
    } catch (_) { return ''; }
  }
  function createAuthorDraft() {
    return { version: 1, couple: { groom: '', bride: '', date: '' }, quote: '', footer: '', separator: '&', accentColor: '#0e233a', photos: [], sections: { opening: true }, rsvp: { show: false } };
  }
  function normalize(source) {
    const incoming = object(source) ? source : {}, next = createAuthorDraft();
    for (const field of ['groom', 'bride', 'date']) {
      const value = incoming.couple?.[field];
      if (typeof value === 'string') next.couple[field] = value.trim().slice(0, field === 'date' ? limits.date : limits.name);
    }
    for (const field of ['quote', 'footer', 'separator']) if (typeof incoming[field] === 'string') next[field] = incoming[field].trim().slice(0, limits[field]);
    if (validColor(incoming.accentColor)) next.accentColor = incoming.accentColor.toLowerCase();
    next.photos = (Array.isArray(incoming.photos) ? incoming.photos : []).slice(0, 1).filter(object).map(photo => ({ src: image(photo.src), caption: typeof photo.caption === 'string' ? photo.caption.trim().slice(0, limits.caption) : '' }));
    const sections = templateOptions.normalizeSections(incoming.sections, sectionIds);
    if (sections) next.sections = { ...next.sections, ...sections };
    if (incoming.music !== undefined) {
      const music = musicConfig.normalize(incoming.music);
      next.music = music && !music.source && music.enabled === false ? musicConfig.off(music) : music;
    }
    const display = presentation()?.normalize(incoming.presentation, id);
    if (display !== undefined) next.presentation = display;
    return next;
  }
  function validate(source, options) {
    if (!object(source)) return ['Save the Date details must be an object.'];
    const errors = [...musicConfig.validate(source.music), ...templateOptions.validateSections(source.sections, sectionIds)];
    if (source.version !== undefined && source.version !== 1) errors.push('This Save the Date version is not supported.');
    if (own(source, 'couple') && !object(source.couple)) errors.push('Please check the couple details.');
    const couple = object(source.couple) ? source.couple : {};
    for (const field of ['groom', 'bride', 'date']) {
      const max = field === 'date' ? limits.date : limits.name;
      if (own(couple, field) && (typeof couple[field] !== 'string' || couple[field].length > max)) errors.push((field === 'date' ? 'The date' : 'Each name') + ' must be text of at most ' + max + ' characters.');
    }
    if (typeof couple.date === 'string' && couple.date && !validDay(couple.date)) errors.push('Choose a real date in YYYY-MM-DD format.');
    for (const field of ['quote', 'footer', 'separator']) if (own(source, field) && (typeof source[field] !== 'string' || source[field].length > limits[field])) errors.push('The ' + field + ' supports up to ' + limits[field] + ' characters.');
    if (own(source, 'accentColor') && !validColor(source.accentColor)) errors.push('Choose a six-digit colour such as #0e233a.');
    if (source.photos !== undefined) {
      if (!Array.isArray(source.photos) || source.photos.length > 1) errors.push('Choose one keepsake photograph, or leave it out.');
      else source.photos.forEach(photo => {
        if (!object(photo)) { errors.push('Please check the keepsake photograph.'); return; }
        if (photo.src !== undefined && (typeof photo.src !== 'string' || photo.src.length > limits.url || (photo.src.trim() && !image(photo.src)))) errors.push('Please choose a valid uploaded photograph.');
        if (photo.caption !== undefined && (typeof photo.caption !== 'string' || photo.caption.length > limits.caption)) errors.push('The photo caption supports up to ' + limits.caption + ' characters.');
      });
    }
    // This announcement does not collect guest replies, including via direct API calls.
    if (own(source, 'rsvp') && (!object(source.rsvp) || source.rsvp.show !== false)) errors.push('Guest replies are not available in this Save the Date template.');
    if (options?.required) {
      if (typeof couple.groom !== 'string' || !couple.groom.trim()) errors.push('Enter the first partner’s name before publishing.');
      if (typeof couple.bride !== 'string' || !couple.bride.trim()) errors.push('Enter the second partner’s name before publishing.');
      if (typeof couple.date !== 'string' || !couple.date.trim()) errors.push('Choose your date before publishing.');
    }
    return errors;
  }
  function dayParts(value) {
    if (!validDay(value)) return null;
    const [year, , day] = value.split('-');
    return { day: String(Number(day)), month: new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(new Date(value + 'T12:00:00Z')), year };
  }
  function ordinalDay(value) {
    const parts = dayParts(value); if (!parts) return '';
    const day = Number(parts.day), end = day % 100;
    return parts.day + (end >= 11 && end <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[day % 10] || 'th'));
  }
  function calendarRange(value) {
    if (!validDay(value)) return null;
    const next = new Date(value + 'T12:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
    const end = next.toISOString().slice(0, 10);
    return validDay(end) ? { start: value.replace(/-/g, ''), end: end.replace(/-/g, '') } : null;
  }
  function calendarEvent(source) {
    if (validate(source, { required: true }).length) return null;
    const config = normalize(source), range = calendarRange(config.couple.date);
    if (!range) return null;
    const names = [config.couple.groom, config.separator, config.couple.bride].filter(Boolean).join(' ');
    return { ...range, title: names + ' — Save the date', description: isSectionEnabled(config, 'words') ? [config.quote, config.footer].filter(Boolean).join('\n\n') : '' };
  }
  const escapeIcs = value => String(value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  function foldIcsLine(value) {
    const encoder = new TextEncoder(), lines = []; let line = '', bytes = 0;
    for (const character of value) {
      const length = encoder.encode(character).length;
      if (bytes + length > 75) { lines.push(line); line = ' '; bytes = 1; }
      line += character; bytes += length;
    }
    lines.push(line); return lines.join('\r\n');
  }
  function calendarFile(source, options = {}) {
    const event = calendarEvent(source); if (!event) return '';
    let hash = 2166136261;
    for (const character of event.title + event.start) { hash ^= character.codePointAt(0); hash = Math.imul(hash, 16777619); }
    const uid = typeof options.uid === 'string' && /^[a-z0-9._@-]{1,200}$/i.test(options.uid) ? options.uid : 'save-the-date-' + event.start + '-' + (hash >>> 0).toString(16) + '@everafter';
    const now = options.now instanceof Date && Number.isFinite(+options.now) ? options.now : new Date();
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Everafter//Save the Date//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + event.start, 'DTEND;VALUE=DATE:' + event.end, 'SUMMARY:' + escapeIcs(event.title), 'DESCRIPTION:' + escapeIcs(event.description), 'END:VEVENT', 'END:VCALENDAR'].map(foldIcsLine).join('\r\n') + '\r\n';
  }
  const sections = [
    { id: 'couple', label: 'Your names', hint: 'The same names appear on the envelope, seal and invitation.', target: 'invitationLetter', fields: [{ path: 'couple.groom', key: 'groom', label: 'First partner', type: 'text' }, { path: 'couple.bride', key: 'bride', label: 'Second partner', type: 'text' }] },
    { id: 'date', label: 'Your date', hint: 'An all-day date, with no ceremony time added.', target: 'displayDateContainer', fields: [{ path: 'couple.date', key: 'date', label: 'Save the date', type: 'date', maxLength: 10 }] },
    { id: 'words', label: 'Your wording', hint: 'Keep your announcement personal and brief.', target: 'textLayer', fields: [{ path: 'quote', key: 'quote', label: 'Announcement', type: 'textarea', maxLength: 240 }, { path: 'footer', key: 'footer', label: 'Closing line', type: 'textarea', maxLength: 180 }] },
    { id: 'style', label: 'Finishing touches', hint: 'Choose the name separator and date ink.', target: 'textLayer', fields: [{ path: 'separator', key: 'separator', label: 'Name separator', type: 'text', maxLength: 8 }, { path: 'accentColor', key: 'accentColor', label: 'Date ink', type: 'color', maxLength: 7 }] },
    { id: 'photos', label: 'Keepsake photograph', hint: 'Add one optional photograph for guests to open from your names.', target: 'photoModal', core: 'photos' },
    { id: 'opening', label: 'Envelope opening', hint: 'Choose whether to begin with the handmade envelope.', target: 'openingCurtain' }
  ];
  const defaults = normalize({ couple: { groom: 'Sonal', bride: 'Mitesh', date: '2026-11-17' }, quote: 'We are ready to celebrate our forever with our loved ones.', footer: 'Formal Invitation to follow.' });
  const model = Object.freeze({ id, name, key, configKey: key, defaults, limits, maxPhotos: 1, photoCount: 1, optionalPhotos: true, photoHint: 'Choose one keepsake photograph, or leave it out.', sectionOptions, sections, isSectionEnabled, createAuthorDraft, normalize, create: source => source === undefined ? clone(defaults) : normalize(source), validate });
  return Object.freeze({ models: Object.freeze({ [id]: model }), limits, validDay, validColor, image, dayParts, ordinalDay, calendarRange, calendarEvent, calendarFile });
});
