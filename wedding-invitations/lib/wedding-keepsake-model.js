/* Shared authoring/public contract. No DOM, storage, demo-query or network access. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../config/wedding-keepsake-defaults.js'), require('./music-config.js'), require('./template-options.js'), () => require('./template-presentation.js'));
  else root.WeddingKeepsakeModel = factory(root.WeddingKeepsakeDefaults, root.EverafterMusicConfig, root.EverafterTemplateOptions, () => root.EA_TEMPLATE_PRESENTATION);
})(typeof window !== 'undefined' ? window : globalThis, function (definitions, musicConfig, templateOptions, presentation) {
  'use strict';
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const clone = v => JSON.parse(JSON.stringify(v));
  const limits = Object.freeze({ name: templateOptions.NAME_BUDGET, short: 180, heading: 180, copy: 2000, family: 240, address: 500, url: 2000, events: 12, storyItems: 8, timeline: 8, photos: templateOptions.MAX_PHOTOS });
  const standardSchema = {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, hashtag: 100, invitationLabel: 180, crestInitials: 12, locketInitials: 12 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000, illustrationCaption: 240 },
    story: { show: true, heading: 180, text: 4000, ending: 500 },
    details: { attire: 2000, arrival: 2000, stay: 2000, gifts: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 },
    brunch: { show: false, date: 10, time: 5, place: 180, address: 500, mapsLink: 2000 }
  };
  const standardLists = {
    events: { max: 12, fields: { id: 80, name: 180, date: 10, time: 80, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } },
    'story.items': { max: 8, fields: { year: 80, title: 180, text: 2000 } },
    timeline: { max: 8, fields: { time: 80, title: 180, note: 2000 } }
  };
  const ceremonies = new Set(['', 'haldi', 'mehendi', 'pheras', 'reception']);
  function safeUrl(v) {
    if (typeof v !== 'string' || !v.trim()) return '';
    try { const url = new URL(v.trim()); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''; } catch (_) { return ''; }
  }
  function image(v) {
    if (typeof v !== 'string') return '';
    const value = v.trim();
    if (!value || /[\\\u0000-\u001f\u007f]/.test(value) || /^(?:\/\/|#|\?)/.test(value)) return '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
      try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? value : ''; } catch (_) { return ''; }
    }
    return value;
  }
  const logoGeometry = {
    x: { min: 0, max: 100, fallback: 50 },
    y: { min: 0, max: 100, fallback: 75 },
    width: { min: 8, max: 70, fallback: 20 }
  };
  const validLogoId = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(value);
  const logoSource = value => typeof value === 'string' && value.length <= limits.url ? image(value) : '';
  function normalizeLogos(source, maximum, sections) {
    if (!Array.isArray(source)) return [];
    const logos = [], ids = new Set();
    source.slice(0, maximum).forEach((logo, index) => {
      if (!object(logo)) return;
      const src = logoSource(logo.src);
      const id = validLogoId(logo.id) ? logo.id : 'logo-' + (index + 1);
      if (!src || ids.has(id)) return;
      ids.add(id);
      const geometry = Object.fromEntries(Object.entries(logoGeometry).map(([field, { min, max, fallback }]) => {
        const value = logo[field];
        return [field, Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback];
      }));
      logos.push({
        id, src,
        alt: typeof logo.alt === 'string' ? logo.alt.trim().slice(0, limits.short) : '',
        section: sections.has(logo.section) ? logo.section : 'couple',
        ...geometry
      });
    });
    return logos;
  }
  function validateLogos(source, maximum, sections) {
    if (source === undefined) return [];
    if (!Array.isArray(source) || source.length > maximum) return ['Choose up to ' + maximum + ' logos.'];
    const errors = [], ids = new Set();
    for (const logo of source) {
      if (!object(logo)) { errors.push('Please check each logo.'); continue; }
      if (!validLogoId(logo.id) || ids.has(logo.id)) errors.push('Each logo needs a unique ID.');
      ids.add(logo.id);
      if (!logoSource(logo.src)) errors.push('Please choose a valid uploaded logo.');
      if (logo.alt !== undefined && (typeof logo.alt !== 'string' || logo.alt.length > limits.short)) errors.push('Logo descriptions support up to ' + limits.short + ' characters.');
      if (logo.section !== undefined && !sections.has(logo.section)) errors.push('Choose an invitation section for the logo.');
      if (Object.entries(logoGeometry).some(([field, { min, max }]) => {
        const value = logo[field];
        return value !== undefined && (!Number.isFinite(value) || value < min || value > max);
      })) errors.push('Choose a valid logo position and size.');
    }
    return errors;
  }
  function normalizeCoverNamePositions(source, anchors) {
    const positions = {};
    if (!object(source)) return positions;
    for (const [id, anchor] of Object.entries(anchors)) {
      if (!own(source, id) || !object(source[id])) continue;
      const position = source[id];
      const axes = ['x', 'y'].filter(axis => own(position, axis) && Number.isFinite(position[axis]));
      if (!axes.length) continue;
      positions[id] = { ...anchor };
      for (const axis of axes) positions[id][axis] = Math.min(100, Math.max(0, position[axis]));
    }
    return positions;
  }
  function validCoverNamePositions(source, anchors) {
    return source === undefined || (object(source) && Object.entries(source).every(([id, position]) =>
      own(anchors, id) && object(position) && Object.entries(position).every(([axis, value]) =>
        (axis === 'x' || axis === 'y') && Number.isFinite(value) && value >= 0 && value <= 100)));
  }
  function validDay(v) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    const d = new Date(v + 'T12:00:00Z'); return Number.isFinite(+d) && d.toISOString().slice(0, 10) === v;
  }
  const validTime = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  // Keep the calendar clock separate from the words shown to a guest. Parse
  // explicit clock times only. "After the ceremony" must never become midnight.
  const timeWordingLimit = 180;
  const romanHours = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  function clockFromWording(value) {
    if (typeof value !== 'string') return '';
    // Normalise a copy for the clock. Guest copy keeps its script and spelling.
    const words = value.normalize('NFKC')
      .replace(/\b(?:UTC|GMT)\s*[+-]\s*\d{1,2}:\d{2}\b/gi, '')
      .replace(/[०-९੦-੯٠-٩۰-۹]/g, digit => String('०१२३४५६७८९੦੧੨੩੪੫੬੭੮੯٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(digit) % 10))
      .replace(/\b([IVX]{1,4})(?=(?:[:.]\d{2})?\s*(?:[ap]\.?\s*m\.?(?![a-z])|(?:to|[-–—])\s*[IVX\d]))/gi, (token, numeral, index, input) => {
        if (numeral.toUpperCase() === 'I' && /^\s+am\s+(?!IST\b)\w/i.test(input.slice(index + 1))) return token;
        const hour = romanHours.indexOf(numeral.toUpperCase());
        return hour > 0 ? String(hour) : token;
      })
      .replace(/(\d)\s*([ap])\.?\s+m\b/gi, '$1 $2m');
    const local = /(?:^|\s)(सुबह|प्रातः?|सवेरे|ਸਵੇਰੇ|subah|दोपहर|दोपहर बाद|ਦੁਪਹਿਰ|dopahar|शाम|शाम को|शाम के|ਸ਼ਾਮ|ਸ਼ਾਮ|shaam|sham|रात|ਰਾਤ|raat)\s+(\d{1,2})(?:[:.](\d{2}))?(?=\s|$)/i.exec(words);
    if (local) {
      const morning = /^(सुबह|प्रातः?|सवेरे|ਸਵੇਰੇ|subah)$/i.test(local[1]);
      const night = /^(रात|ਰਾਤ|raat)$/i.test(local[1]);
      const hour = Number(local[2]);
      const period = morning || (night && (hour === 12 || hour < 5)) ? 'am' : 'pm';
      return parseClock(local[2] + ':' + (local[3] || '00') + period);
    }
    const noon = /^(?:at\s+)?(?:12(?::00)?\s*)?(noon|midday|midnight)(?:\s+IST)?\s*(?=$|to\b|[-–—])/i.exec(words.trim());
    if (noon) return noon[1].toLowerCase() === 'midnight' ? '00:00' : '12:00';
    return parseClock(words);
  }
  function parseClock(value) {
    // "6 to 8 PM" has only one AM/PM suffix. Never take the end as the
    // start. Keep ambiguous ranges (11 to 1 PM) on the explicit picker.
    const range = /(?:^|[^\d:.])(\d{1,2})(?:[:.](\d{2}))?\s*(?:to|[-–—])\s*(\d{1,2})(?:[:.]\d{2})?\s*([ap])\.?m\.?(?![\da-z])/i.exec(value);
    if (range) {
      if (Number(range[1]) % 12 > Number(range[3]) % 12 || Number(range[3]) > 12) return '';
      return parseClock(range[1] + ':' + (range[2] || '00') + ' ' + range[4] + 'm');
    }
    const match = /(?:^|[^\d:.+])(?:(\d{1,2})(?:[:.](\d{2}))?\s*([ap])\.?m\.?|(\d{1,2}):(\d{2}))(?![\da-z:])/i.exec(value);
    if (!match) return '';
    const [, hour, minutes, period, hour24, minutes24] = match;
    let h = Number(hour || hour24);
    if (period) {
      if (!h || h > 12) return '';
      h = h % 12 + (period.toLowerCase() === 'p' ? 12 : 0);
    }
    const result = String(h).padStart(2, '0') + ':' + (minutes || minutes24 || '00');
    return validTime(result) ? result : '';
  }
  const clockKeys = ['time', 'arrivalTime', 'eveningTime', 'secondTime', 'endTime'];
  function timeWords(fields, source, target, errors) {
    if (!object(source)) return;
    for (const key of clockKeys) {
      const field = key + 'Wording';
      if (fields[key] !== 5 || !own(source, field)) continue;
      const value = source[field];
      if (typeof value !== 'string' || value.length > timeWordingLimit) {
        errors?.push('Use up to ' + timeWordingLimit + ' characters for your time wording.');
        continue;
      }
      if (!value.trim()) continue;
      const clock = clockFromWording(value);
      // Previously these scripts could only be saved as a phrase next to
      // a manually chosen clock. Never invalidate those published projects.
      const previous = clock && clock !== source[key] && parseClock(value);
      if (previous && previous !== source[key]) {
        errors?.push('Match the time in your wording to the clock, or clear the custom wording.');
        continue;
      }
      if (target) target[field] = value.trim();
    }
  }
  // These designs use the main time exclusively for the calendar/countdown.
  // Their guests see the individual times in the celebrations instead.
  const calendarOnly = new Set([
    'moti-jharokha', 'samaa', 'chandni', 'rose-mehfil', 'noor-mahal',
    'patang', 'chiraag', 'aarsi', 'pankhuri', 'mayur', 'aangan', 'padma',
    'toran', 'jaimala', 'dori', 'jhoola', 'kaleera'
  ]);
  const validPhone = value => /^\+?[0-9][0-9 .()-]*$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''));
  function validZone(v) {
    if (typeof v !== 'string' || !v) return false;
    if (/^[+-]\d{2}:\d{2}$/.test(v)) { const [h, m] = v.slice(1).split(':').map(Number); return h <= 14 && m < 60 && (h !== 14 || m === 0); }
    try { new Intl.DateTimeFormat('en', { timeZone: v }).format(); return true; } catch (_) { return false; }
  }
  function offsetMinutes(zone) {
    if (!/^[+-]\d{2}:\d{2}$/.test(zone)) return null;
    const [h, m] = zone.slice(1).split(':').map(Number); return (zone[0] === '-' ? -1 : 1) * (h * 60 + m);
  }
  function zonedParts(date, zone) {
    if (!Number.isFinite(+date) || !validZone(zone)) return {};
    const offset = offsetMinutes(zone);
    return Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: offset === null ? zone : 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(offset === null ? date : new Date(+date + offset * 60000)).filter(x => x.type !== 'literal').map(x => [x.type, x.value]));
  }
  // Returns null for DST gaps. During a repeated hour, the earlier occurrence wins.
  function dateTime(day, time, zone) {
    if (!validDay(day) || !validTime(time) || !validZone(zone)) return null;
    const wall = Date.parse(day + 'T' + time + ':00Z'), offset = offsetMinutes(zone);
    if (offset !== null) return new Date(wall - offset * 60000);
    const candidates = new Set();
    for (const delta of [-36, -12, 0, 12, 36]) {
      const sample = new Date(wall + delta * 3600000), p = zonedParts(sample, zone);
      const projected = Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`);
      const instant = wall - (projected - +sample), match = zonedParts(new Date(instant), zone);
      if (`${match.year}-${match.month}-${match.day}` === day && `${match.hour}:${match.minute}` === time) candidates.add(instant);
    }
    return candidates.size ? new Date(Math.min(...candidates)) : null;
  }
  function formatDay(day, options) {
    return validDay(day) ? new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(new Date(day + 'T12:00:00Z')) : '';
  }
  function formatInstant(date, zone, options) {
    if (!date || !Number.isFinite(+date) || !validZone(zone)) return '';
    const offset = offsetMinutes(zone);
    return new Intl.DateTimeFormat('en-GB', { timeZone: offset === null ? zone : 'UTC', ...options }).format(offset === null ? date : new Date(+date + offset * 60000));
  }
  const read = (source, path) => path.split('.').reduce((v, k) => object(v) ? v[k] : undefined, source);
  const labels = { couple: 'Your names', invite: 'Invitation & families', date: 'Wedding date & time', venue: 'Venue & directions', events: 'Celebrations', story: 'Your story', details: 'Guest information', rsvp: 'Guest replies', closing: 'Closing note' };
  const fieldLabels = {
    'couple.bride': "the bride's name", 'couple.groom': "the groom's name", 'couple.date': 'the wedding date', 'couple.time': 'the ceremony time', 'couple.timezone': 'the time zone', 'couple.hashtag': 'the wedding hashtag',
    'invite.blessing': 'the opening blessing', 'invite.heading': 'the invitation heading', 'invite.text': 'the invitation wording',
    'invite.brideLabel': "the bride's family label", 'invite.brideFamily': "the bride's family",
    'invite.groomLabel': "the groom's family label", 'invite.groomFamily': "the groom's family",
    'invite.brideSurname': "the bride's surname", 'invite.groomSurname': "the groom's surname",
    'buttonActions.opening': 'the envelope click setting', 'buttonActions.portrait': 'the portrait click setting',
    'buttonActions.gift': 'the gift note click setting', 'buttonActions.rsvp': 'the RSVP envelope click setting',
    'buttonActions.directions': 'the directions button setting', 'buttonActions.transport': 'the transportation button setting',
    'buttonActions.music': 'the music click setting', 'stay.items.linkAction': 'the stay link button setting',
    'venue.name': 'the venue name', 'venue.city': 'the city or region', 'venue.address': 'the venue address', 'venue.note': 'the venue note', 'venue.mapsLink': 'the directions link', 'venue.illustrationCaption': 'the illustration caption',
    'story.heading': 'the story heading', 'story.text': 'your story', 'story.ending': 'the story ending', 'rsvp.heading': 'the reply heading', 'rsvp.subtext': 'the reply invitation', 'rsvp.deadline': 'the reply deadline',
    'details.attire': 'the attire guidance', 'details.arrival': 'the arrival details', 'details.stay': 'the accommodation details', 'details.gifts': 'the gift and guest notes', 'closing.line': 'the closing note',
    'brunch.date': 'the brunch date', 'brunch.time': 'the brunch time', 'brunch.place': 'the brunch venue', 'brunch.address': 'the brunch address', 'brunch.mapsLink': 'the brunch directions link'
  };
  function make(definition) {
    const fieldLabel = path => definition.fieldLabels?.[path] || fieldLabels[path] || (path.endsWith('.show') ? 'this section visibility option' : path.replace(/^story\.items/, 'story moment').replace(/^events/, 'celebration').replace(/\./g, ' '));
    const previewTargets = definition.previewTargets;
    const rangMahal = definition.ui?.rangMahal === true;
    const isEveningMap = key => rangMahal && key === 'eveningMapsLink';
    const schema = Object.fromEntries(Object.entries(definition.schema || standardSchema)
      .map(([group, fields]) => [group, templateOptions.nameFields([group], fields)]));
    const definitionsForLists = definition.optionalCelebrations ? { events: templateOptions.cardEvents } : definition.lists || standardLists;
    const baseLists = Object.fromEntries(Object.entries(definitionsForLists)
      .map(([key, list]) => [key, { ...list, fields: templateOptions.nameFields([key, 0], list.fields) }]));
    const lists = definition.eventAddress ? {
      ...baseLists, events: { ...baseLists.events, fields: { ...baseLists.events.fields, address: limits.address } }
    } : baseLists;
    const legacyLocation = definition.legacyEventLocation;
    const eventCeremonies = definition.eventCeremonies && Object.freeze({ ...definition.eventCeremonies });
    const ceremonyKeys = eventCeremonies ? new Set(Object.keys(eventCeremonies)) : ceremonies;
    const eventPhotos = definition.eventPhotos === true;
    const eventSections = definition.eventSections;
    const { eventTimeInput, photoLabelLimit } = definition;
    function timeWordingPath(path) {
      if (!path || (path[0] === 'couple' && calendarOnly.has(definition.id))) return;
      const key = path[path.length - 1];
      if (key === 'endTime' && definition.id !== 'samaa-moonlit') return;
      const fields = path.length === 2 ? schema[path[0]] : lists[path[0]]?.fields;
      if (clockKeys.includes(key) && fields?.[key] === 5) return [...path.slice(0, -1), key + 'Wording'];
    }
    const maxPhotos = definition.maxPhotos || limits.photos;
    const maxLogos = definition.maxLogos;
    const coverNameAnchors = definition.coverNameAnchors;
    const logoSections = maxLogos ? definition.sections.map(({ id, label }) => ({ id, label })) : [];
    const logoSectionIds = new Set(logoSections.map(section => section.id));
    const setList = (draft, path, value) => {
      const [group, key] = path.split('.');
      if (key) draft[group][key] = value;
      else draft[group] = value;
    };
    const sectionOptions = definition.sections ? definition.sections.filter(section => section.id !== 'couple').map(({ id, label }) => ({ id, label })) : [
      { id: 'opening', label: 'Opening animation' }, { id: 'invite', label: labels.invite },
      { id: 'date', label: 'Date and countdown' }, { id: 'venue', label: labels.venue },
      { id: 'events', label: labels.events }, { id: 'story', label: labels.story },
      { id: 'photos', label: 'Your photographs' }, { id: 'details', label: labels.details },
      { id: 'rsvp', label: labels.rsvp }, { id: 'closing', label: labels.closing }
    ];
    if (definition.includeProgramme) sectionOptions.splice(5, 0, { id: 'timeline', label: 'Day programme' }, { id: 'brunch', label: 'The morning after', defaultEnabled: false });
    const sectionIds = sectionOptions.map(section => section.id);
    function isSectionEnabled(config, id) {
      const fallback = ['invite', 'story', 'rsvp', 'brunch'].includes(id) ? config?.[id]?.show !== false && (id !== 'brunch' || config?.brunch?.show === true) : true;
      return templateOptions.sectionEnabled(config, id, fallback);
    }
    function createAuthorDraft() {
      const draft = {};
      Object.entries(schema).forEach(([group, fields]) => { draft[group] = {}; Object.entries(fields).forEach(([key, rule]) => { draft[group][key] = typeof rule === 'boolean' ? rule : ''; }); });
      draft.couple.timezone = 'Asia/Kolkata';
      Object.keys(lists).forEach(path => setList(draft, path, []));
      draft.photos = []; draft.sections = {};
      if (maxLogos) draft.logos = [];
      if (definition.authorDefaults) {
        Object.entries(definition.authorDefaults).forEach(([group, fields]) => Object.assign(draft[group], clone(fields)));
        return draft;
      }
      if (definition.blankInvitationLabel) draft.couple.invitationLabel = definition.blankInvitationLabel;
      draft.brunch.show = false;
      // These labels describe the interface, never a sample couple/venue/story.
      draft.story.heading = 'Our story'; draft.rsvp.heading = 'Kindly reply.';
      draft.venue.illustrationCaption = 'Original invitation artwork';
      return draft;
    }
    function normalize(source) {
      const next = createAuthorDraft(), incoming = object(source) ? source : {};
      Object.entries(schema).forEach(([group, fields]) => {
        const values = object(incoming[group]) ? incoming[group] : {};
        timeWords(fields, values, next[group]);
        Object.entries(fields).forEach(([key, rule]) => {
          if (typeof rule === 'boolean') { if (typeof values[key] === 'boolean') next[group][key] = values[key]; }
          else if (typeof values[key] === 'string') next[group][key] = values[key].slice(0, rule).trim();
          if (/mapsLink$/.test(key) || isEveningMap(key)) next[group][key] = safeUrl(next[group][key]);
          if (group === 'contact' && /Phone$/.test(key) && !validPhone(next[group][key])) next[group][key] = '';
        });
      });
      Object.entries(lists).forEach(([path, list]) => {
        const sourceList = read(incoming, path), normalized = [];
        if (Array.isArray(sourceList)) sourceList.slice(0, list.max).forEach((item, index) => {
          if (!object(item)) return;
          const nextItem = {};
          timeWords(list.fields, item, nextItem);
          Object.entries(list.fields).forEach(([key, rule]) => {
            if (typeof rule === 'boolean') nextItem[key] = typeof item[key] === 'boolean' ? item[key] : rule;
            else nextItem[key] = typeof item[key] === 'string' ? item[key].slice(0, rule).trim() : '';
          });
          if (own(nextItem, 'mapsLink')) nextItem.mapsLink = safeUrl(nextItem.mapsLink);
          for (const key of list.imageFields || []) nextItem[key] = image(nextItem[key]);
          if (list.key || path === 'events') nextItem.id = nextItem.id || (list.key || 'event') + '-' + (index + 1);
          if (path === 'events') {
            if (legacyLocation && nextItem.id === legacyLocation.id && nextItem.venue === legacyLocation.previousVenue &&
                !nextItem.address && nextItem.desc === legacyLocation.venue + ' ' + legacyLocation.address) {
              nextItem.venue = legacyLocation.venue;
              nextItem.address = legacyLocation.address;
              nextItem.desc = '';
            }
            if (own(nextItem, 'ceremony') && !ceremonyKeys.has(nextItem.ceremony)) nextItem.ceremony = '';
            if (eventPhotos && typeof item.image === 'string' && item.image.length <= limits.url) {
              const source = image(item.image);
              if (source) nextItem.image = source;
            }
            const style = presentation()?.normalizeTextStyle(item.nameStyle);
            if (style) nextItem.nameStyle = style;
            const fieldStyles = presentation()?.normalizeEventFieldStyles(definition.id, item.fieldStyles);
            if (fieldStyles) nextItem.fieldStyles = fieldStyles;
          }
          normalized.push(nextItem);
        });
        setList(next, path, normalized);
      });
      if (!definition.schema && !definition.includeProgramme) { next.timeline = []; next.brunch = createAuthorDraft().brunch; }
      const choices = templateOptions.normalizeSections(incoming.sections, sectionIds);
      if (choices === undefined) delete next.sections; else next.sections = choices;
      next.photos = (Array.isArray(incoming.photos) ? incoming.photos : []).slice(0, maxPhotos).filter(object).map(photo => ({
        src: image(typeof photo.src === 'string' ? photo.src.slice(0, limits.url) : ''),
        caption: typeof photo.caption === 'string' ? photo.caption.trim().slice(0, 500) : '',
        ...(photoLabelLimit ? { label: typeof photo.label === 'string' ? photo.label.trim().slice(0, photoLabelLimit) : '' } : {})
      }));
      if (maxLogos) next.logos = normalizeLogos(incoming.logos, maxLogos, logoSectionIds);
      if (coverNameAnchors) {
        const positions = normalizeCoverNamePositions(incoming.coverNamePositions, coverNameAnchors);
        if (Object.keys(positions).length) next.coverNamePositions = positions;
      }
      if (incoming.music !== undefined && musicConfig) next.music = musicConfig.normalize(incoming.music);
      const display = presentation()?.normalize(incoming.presentation, definition.id);
      // Earlier drafts could store a portrait upload as artwork without a photo entry.
      const portrait = definition.id === 'moti-jharokha' ? display?.['portrait-photo'] : undefined;
      if (portrait?.image) {
        next.photos[0] = { ...next.photos[0], src: portrait.image, caption: next.photos[0]?.caption || '' };
        delete portrait.image;
        if (!Object.keys(portrait).length) delete display['portrait-photo'];
      }
      if (display !== undefined) next.presentation = display;
      definition.migrateDraft?.(next, incoming);
      return next;
    }
    function validate(source, options) {
      if (!object(source)) return ['Wedding details must be an object.'];
      const errors = [...(musicConfig ? musicConfig.validate(source.music) : []), ...templateOptions.validateSections(source.sections, sectionIds)];
      if (maxLogos) errors.push(...validateLogos(source.logos, maxLogos, logoSectionIds));
      if (coverNameAnchors && !validCoverNamePositions(source.coverNamePositions, coverNameAnchors)) {
        errors.push('Choose valid positions for the first-page names and separator.');
      }
      if (source.photos !== undefined) {
        if (!Array.isArray(source.photos) || source.photos.length > maxPhotos) errors.push(maxPhotos === 1 ? 'Choose one portrait photograph, or leave it out.' : 'Choose up to ' + maxPhotos + ' photographs, or leave photographs out entirely.');
        else source.photos.forEach(photo => {
          if (!object(photo)) { errors.push('Please check each photograph.'); return; }
          if (photo.src !== undefined && (typeof photo.src !== 'string' || photo.src.length > limits.url || (photo.src.trim() && !image(photo.src)))) errors.push('Please choose a valid uploaded photograph.');
          if (photo.caption !== undefined && (typeof photo.caption !== 'string' || photo.caption.length > 500)) errors.push('Photo captions support up to 500 characters.');
          if (photoLabelLimit && photo.label !== undefined && (typeof photo.label !== 'string' || photo.label.length > photoLabelLimit)) errors.push('Photo labels support up to ' + photoLabelLimit + ' characters.');
        });
      }
      Object.entries(schema).forEach(([group, fields]) => {
        if (!own(source, group)) return;
        if (!object(source[group])) { errors.push('Please check the ' + (labels[group] || group).toLowerCase() + ' details.'); return; }
        timeWords(fields, source[group], null, errors);
        Object.entries(fields).forEach(([key, rule]) => {
          if (!own(source[group], key)) return;
          const value = source[group][key], path = group + '.' + key;
          if (typeof rule === 'boolean') { if (typeof value !== 'boolean') errors.push(fieldLabel(path) + ' must be true or false.'); }
          else if (typeof value !== 'string' || value.length > rule) errors.push(fieldLabel(path) + ' must be text of at most ' + rule + ' characters.');
          else if (value && (key === 'mapsLink' || isEveningMap(key)) && !safeUrl(value)) errors.push(fieldLabel(path) + ' must be an absolute HTTP(S) URL without credentials.');
          else if (rangMahal && value && group === 'venue' && ['arrivalTime', 'eveningTime'].includes(key) && !validTime(value)) errors.push('Please enter a valid venue time.');
          else if (rangMahal && value && group === 'venue' && key === 'eveningDate' && !validDay(value)) errors.push('Please enter a valid evening date.');
          else if (rangMahal && value && group === 'details' && /Color$/.test(key) && !/^#[0-9a-f]{6}$/i.test(value)) errors.push('Choose a six-digit colour for the dress guide.');
          else if (value.trim() && group === 'contact' && /Phone$/.test(key) && !validPhone(value.trim())) errors.push('Please enter a valid contact phone number with its country code.');
        });
      });
      Object.entries(lists).forEach(([path, list]) => {
        const value = read(source, path); if (value === undefined) return;
        if (!Array.isArray(value) || value.length > list.max) { errors.push(fieldLabel(path) + ' supports up to ' + list.max + ' entries.'); return; }
        const ids = new Set(), usedCeremonies = new Set();
        value.forEach(item => {
          if (!object(item)) { errors.push('Please check the ' + fieldLabel(path) + ' entries.'); return; }
          timeWords(list.fields, item, null, errors);
          const eventSection = path === 'events' ? eventSections?.[item.ceremony] || 'events' : null;
          const namedEvent = eventSection && typeof item.name === 'string' && item.name.trim();
          const requireEvent = options?.required && eventSection && isSectionEnabled(source, eventSection);
          if (path === 'events' && list.fields.time === 5 && validDay(item.date) && validTime(item.time)
              && validZone(source.couple?.timezone) && !dateTime(item.date, item.time, source.couple.timezone)) {
            errors.push('That local celebration time does not exist because the clocks change. Choose another time.');
          }
          if (path === 'events' && item.nameStyle !== undefined && !presentation()?.validTextStyle(item.nameStyle)) errors.push('Check the formatting of the celebration name.');
          if (path === 'events' && item.fieldStyles !== undefined && !presentation()?.validEventFieldStyles(definition.id, item.fieldStyles)) errors.push('Check the styling of the celebration fields.');
          if (path === 'events' && eventCeremonies) {
            if (item.ceremony) {
              if (!ceremonyKeys.has(item.ceremony)) errors.push('Choose an opening for each celebration.');
              else if (!definition.repeatEventCeremonies && usedCeremonies.has(item.ceremony)) errors.push('Use each celebration opening only once.');
              usedCeremonies.add(item.ceremony);
            } else if (namedEvent && (eventSections || requireEvent)) {
              errors.push('Choose an opening for each celebration.');
            }
            if (item.time && !validTime(item.time)) errors.push('Choose a valid celebration time.');
            if (list.fields.endTime && item.endTime && !validTime(item.endTime)) errors.push('Choose a valid celebration end time.');
          }
          if (path === 'events' && eventPhotos && item.image !== undefined &&
              (typeof item.image !== 'string' || item.image.length > limits.url || (item.image.trim() && !image(item.image)))) {
            errors.push('Please choose a valid celebration photograph.');
          }
          Object.entries(list.fields).forEach(([key, max]) => {
            if (!own(item, key)) return;
            if (typeof max === 'boolean') {
              if (typeof item[key] !== 'boolean') errors.push(fieldLabel(path + '.' + key) + ' must be true or false.');
              return;
            }
            if (typeof item[key] !== 'string' || item[key].length > max) errors.push(fieldLabel(path + '.' + key) + ' must be text of at most ' + max + ' characters.');
            else if (key === 'mapsLink' && item[key] && !safeUrl(item[key])) errors.push(path === 'events'
              ? 'Please use a complete http:// or https:// link for the celebration directions.'
              : 'Please use a complete http:// or https:// link for the recommended stay.');
            else if (key === 'date' && item[key] && !validDay(item[key])) errors.push('Please choose a valid celebration date.');
            else if (list.imageFields?.includes(key) && item[key].trim() && !image(item[key])) errors.push('Please choose a valid uploaded photograph.');
            else if (key === 'time' && max === 5 && item[key] && !validTime(item[key])) errors.push(fieldLabel(path + '.' + key) + ' must be a 24-hour HH:mm time.');
            else if (key === 'durationMinutes' && item[key] && (!/^\d+$/.test(item[key]) || Number(item[key]) < 1 || Number(item[key]) > 1440)) errors.push('Celebration duration must be between 1 and 1440 minutes.');
            else if (key === 'ceremony' && !eventCeremonies && !ceremonyKeys.has(item[key])) errors.push('Choose a ceremony colour available in this design.');
          });
          if ((list.key || path === 'events') && typeof item.id === 'string' && item.id) {
            if (ids.has(item.id)) errors.push(path === 'events' ? 'Event IDs must be unique.' : 'Stay IDs must be unique.');
            ids.add(item.id);
          }
          if (requireEvent && !namedEvent) errors.push('Each celebration needs a name.');
          if (options && options.required && path === 'stay.items' && isSectionEnabled(source, 'stay') && (typeof item.name !== 'string' || !item.name.trim())) errors.push('Each recommended stay needs a name.');
        });
      });
      ['couple.date', 'rsvp.deadline', 'brunch.date'].forEach(path => { const v = read(source, path); if (typeof v === 'string' && v && !validDay(v)) errors.push(fieldLabel(path) + ' must be a real YYYY-MM-DD date.'); });
      ['couple.time', 'brunch.time'].forEach(path => { const v = read(source, path); if (typeof v === 'string' && v && !validTime(v)) errors.push(fieldLabel(path) + ' must be a 24-hour HH:mm time.'); });
      const c = object(source.couple) ? source.couple : {};
      if (c.timezone && !validZone(c.timezone)) errors.push('Choose a valid IANA timezone or UTC offset.');
      if (validDay(c.date) && validTime(c.time) && validZone(c.timezone) && !dateTime(c.date, c.time, c.timezone)) errors.push('That local wedding time does not exist because the clocks change. Choose another time.');
      const b = object(source.brunch) ? source.brunch : {};
      if (b.show && validDay(b.date) && validTime(b.time) && validZone(c.timezone) && !dateTime(b.date, b.time, c.timezone)) errors.push('That local brunch time does not exist because the clocks change. Choose another time.');
      if (options && options.required) {
        const required = definition.requiredFields ?? ['couple.bride', 'couple.groom'];
        if (!definition.requiredFields && isSectionEnabled(source, 'date')) required.push('couple.date', 'couple.time', 'couple.timezone');
        if (!definition.requiredFields && isSectionEnabled(source, 'venue')) required.push('venue.name', 'venue.address');
        required.forEach(path => { const v = read(source, path); if (typeof v !== 'string' || !v.trim()) errors.push('Please enter ' + fieldLabel(path) + ' before publishing.'); });
        if (definition.includeProgramme && isSectionEnabled(source, 'brunch')) ['date', 'time', 'place', 'address'].forEach(key => { if (typeof source.brunch?.[key] !== 'string' || !source.brunch[key].trim()) errors.push('Please enter ' + fieldLabel('brunch.' + key) + ' or hide the brunch.'); });
      }
      definition.validateFields?.(source, errors);
      return errors;
    }
    const sections = definition.sections || Object.keys(labels).map((id, index) => ({ id, label: labels[id], hint: 'Your saved wording appears in the preview and published invitation.', target: previewTargets[index], fields: Object.entries(schema[id] || (id === 'date' ? schema.couple : {})).filter(([key]) => id !== 'date' || ['date','time','timezone'].includes(key)).map(([key, rule]) => ({ key, path: (id === 'date' ? 'couple' : id) + '.' + key, type: typeof rule === 'boolean' ? 'boolean' : /^(date|deadline)$/.test(key) ? 'date' : key === 'time' ? 'time' : key === 'mapsLink' ? 'url' : rule >= 500 && rule !== templateOptions.NAME_BUDGET ? 'textarea' : 'text', maxLength: typeof rule === 'number' && rule !== templateOptions.NAME_BUDGET ? rule : undefined })) }));
    if (!definition.sections) {
      sections.find(section => section.id === 'closing').target = definition.closingTarget || 'keepsake-closing';
      sections.splice(1, 0, { id: 'opening', label: 'Opening animation', hint: 'Choose whether your invitation begins with its original opening animation.', target: previewTargets[0] });
      sections.splice(sections.findIndex(section => section.id === 'story') + 1, 0, { id: 'photos', label: 'Your photographs', hint: 'Add only the photographs you want to share. No photographs are required.', target: 'keepsake-photos', core: 'photos' });
      if (definition.includeProgramme) { sections.splice(5, 0, { id: 'timeline', label: 'Day programme', hint: 'Up to eight moments.', target: 'timeline' }); sections.splice(sections.length - 2, 0, { id: 'brunch', label: 'The morning after', hint: 'Optional next-day gathering.', target: 'morning-after' }); }
    }
    const defaults = normalize(definition.defaults);
    const key = 'everafter-' + definition.id + '-config';
    const listLimits = {
      events: lists.events.max,
      ...(lists['stay.items'] ? { stays: lists['stay.items'].max } : {}),
      ...(lists['story.items'] ? { storyItems: lists['story.items'].max } : {}),
      ...(lists.timeline ? { timeline: lists.timeline.max } : {}),
      ...(lists.wishes ? { wishes: lists.wishes.max } : {}),
      ...(lists['family.groom'] ? { relatives: lists['family.groom'].max } : {})
    };
    return Object.freeze({
      id: definition.id, name: definition.name, key, configKey: key, defaults,
      limits: maxPhotos === limits.photos ? limits : { ...limits, photos: maxPhotos }, schema, maxPhotos,
      optionalPhotos: true, nativeMusic: definition.nativeMusic, eventPhotos,
      eventFields: lists.events.fields,
      optionalCelebrations: definition.optionalCelebrations === true,
      timeWordingPath,
      eventVenueMultiline: definition.eventVenueMultiline === true,
      linkedLayerWording: definition.linkedLayerWording === true,
      liveSectionNavigation: definition.liveSectionNavigation === true,
      ...(eventCeremonies ? { eventCeremonies } : {}),
      ...(definition.repeatEventCeremonies === true ? { repeatEventCeremonies: true } : {}),
      ...(eventSections ? { eventSections } : {}),
      ...(definition.lists?.timeline ? { timelineFields: lists.timeline.fields } : {}),
      ...(eventTimeInput ? { eventTimeInput } : {}),
      ...(photoLabelLimit ? { photoLabelLimit } : {}),
      ...(maxLogos ? { maxLogos, logoSections } : {}),
      ...(coverNameAnchors ? { coverNameAnchors } : {}),
      photoHint: maxPhotos === 1 ? 'Add one optional photograph for the portrait reveal.'
        : 'Share any number of photographs up to ' + maxPhotos + ', or leave this section out. Only chosen photographs appear in your invitation.',
      sectionOptions, isSectionEnabled, listLimits, sections, customSections: Boolean(definition.sections), normalize,
      forDisplay: source => templateOptions.orderCouple(normalize(source)),
      create: source => source === undefined ? clone(defaults) : normalize(source), createAuthorDraft, validate
    });
  }
  const models = {}; Object.values(definitions || {}).forEach(definition => { models[definition.id] = make(definition); });
  return Object.freeze({ models: Object.freeze(models), limits, safeUrl, image, validDay, validTime, validZone, dateTime, zonedParts, formatDay, formatInstant, clockFromWording, timeWordingLimit, timeWords });
});
