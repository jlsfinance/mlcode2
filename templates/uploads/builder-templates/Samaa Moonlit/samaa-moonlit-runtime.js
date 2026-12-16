/* Project saved Everafter data onto the authored courtyard scenes. */
(() => {
  'use strict';

  const id = 'samaa-moonlit';
  const root = document.documentElement;
  const $ = (selector, within = document) => within.querySelector(selector);
  const $$ = (selector, within = document) => [...within.querySelectorAll(selector)];
  const M = window.WeddingKeepsakeModel;
  const model = M?.models[id];
  const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const publicRequest = params.has('public') || Object.hasOwn(window, 'EA_PUBLIC_PROJECT');
  const builder = !publicRequest && params.has('builder');
  const demo = !publicRequest && !builder;
  const draftKey = params.get('draftKey');
  const editorSection = params.get('editorSection');
  const initialSection = (editorSection === 'selected-element' ? null : editorSection) || params.get('previewSection');
  const base = new URL(document.baseURI);
  const marker = base.pathname.indexOf('/wedding-invitations/uploads/');
  const productRoot = marker < 0 ? '/wedding-invitations' : base.pathname.slice(0, marker);
  const apiRoot = String(window.API_BASE ?? productRoot).replace(/\/$/, '');
  const ceremonies = ['mehndi', 'nikah', 'walima'];
  const dateFormat = { day: 'numeric', month: 'long', year: 'numeric' };
  const timeFormat = { hour: 'numeric', minute: '2-digit', hour12: true };
  const dayLabel = day => M.formatDay(day, dateFormat);
  const weekday = day => M.formatDay(day, { weekday: 'long' });
  const startOf = (day, time) => M.dateTime(day, time, config.couple.timezone);
  const timeLabel = instant => M.formatInstant(instant, config.couple.timezone, timeFormat);
  const eventButtons = new Map();
  const originalArt = new WeakMap();
  const seeds = new Map(ceremonies.map(key => [key, document.getElementById(key).cloneNode(true)]));
  let config, projection, projectId = '', readySent = false, readyFrame = 0;
  let replyPending = false, replySent = false, lastReply = '', submissionKey = '';

  function fail() {
    if (root.dataset.invitationReady === 'error') return;
    root.dataset.invitationReady = 'error';
    root.classList.remove('samaa-moonlit-loading');
    document.body.classList.remove('sealed');
    const page = document.createElement('main');
    page.className = 'samaa-load-error';
    page.setAttribute('role', 'alert');
    const heading = document.createElement('h1');
    heading.textContent = 'This invitation could not open';
    const message = document.createElement('p');
    message.textContent = 'Check the link with the couple and try again.';
    page.append(heading, message);
    document.body.replaceChildren(page);
    window.EA_PUBLIC_RENDER_FAILED?.();
  }
  window.SamaaMoonlitFail = fail;
  if (root.dataset.invitationReady === 'error') return;

  const enabled = section => model.isSectionEnabled(config, section);
  const byId = id => document.getElementById(id);
  const join = (values, separator) => values.filter(Boolean).join(separator);

  function setText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }

  function fill(node, value) {
    if (!node) return;
    const text = String(value ?? '');
    const head = $('[data-samaa-head]', node);
    const tail = $('[data-samaa-tail]', node);
    if (head && tail) {
      const [first, ...rest] = text.split('\n');
      setText(head, first);
      setText(tail, rest.join('\n'));
      tail.hidden = rest.length === 0;
      const lineBreak = $('[data-samaa-break]', node);
      if (lineBreak) lineBreak.hidden = tail.hidden;
    } else {
      setText(node, text);
    }
    node.hidden = !text;
  }

  function mediaUrl(value) {
    const valid = M.image(value);
    if (!valid) return '';
    try {
      const source = /^\/(?:uploads|api)\//.test(valid) ? (window.EA_APP?.path?.(valid) ?? productRoot + valid) : valid;
      const url = new URL(source, base);
      return !url.username && !url.password && (url.origin === base.origin || url.protocol === 'https:') ? url.href : '';
    } catch (_) { return ''; }
  }

  const directions = (explicit, location) =>
    M.safeUrl(explicit) || (location ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location) : '');

  function setLink(link, href) {
    if (!link) return;
    link.hidden = !href;
    if (href) link.setAttribute('href', href);
    else link.removeAttribute('href');
  }

  function readDraft() {
    if (builder && draftKey?.startsWith(model.key + ':draft:') && draftKey.length <= 500) {
      for (const storage of ['sessionStorage', 'localStorage']) {
        try {
          const draft = JSON.parse(window[storage].getItem(draftKey) || 'null');
          if (draft && typeof draft === 'object' && !Array.isArray(draft)) return draft;
        } catch (_) { /* The editor can still send a draft when storage is unavailable. */ }
      }
    }
    return model.createAuthorDraft();
  }

  function nextDay(day) {
    const date = new Date(day + 'T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + 1);
    return date.toISOString().slice(0, 10);
  }

  function eventEnd(event, start) {
    if (!start) return null;
    if (M.validTime(event.endTime)) {
      const day = event.endTime < event.time ? nextDay(event.date) : event.date;
      const end = startOf(day, event.endTime);
      if (end > start) return end;
    }
    return new Date(+start + 3 * 3600000);
  }

  function eventTime(event, start, end) {
    const from = event.timeWording || timeLabel(start);
    // Older invitations can use the start wording for a complete range or a
    // phrase like "After sunset". Only plain times inherit the calendar end.
    if (event.timeWording) {
      const range = /(?:\p{N}|[ap]\.?m\.?|noon|midnight|\s)\s*(?:[-–—]|to|until|till)\s*(?:\p{N}|[ivx]|noon|midnight)/iu.test(from);
      const plain = /^(?:[\p{N}ivx:.]+(?:\s*[ap]\.?\s*m\.?)?|noon|midday|midnight)(?:\s+[a-z]{2,4})?$/iu.test(from);
      if (range || (!plain && !event.endTimeWording)) return from;
    }
    const until = event.endTimeWording || (start && M.validTime(event.endTime) ? timeLabel(end) : '');
    return join([from, until], ' – ');
  }

  function projectEvent(event, index, key) {
    const start = startOf(event.date, event.time);
    const end = eventEnd(event, start);
    const when = eventTime(event, start, end);
    const date = dayLabel(event.date);
    return {
      key, id: event.id, index, name: event.name, subtitle: event.subtitle, date,
      time: when ? join([weekday(event.date), when], ' · ') : weekday(event.date),
      venue: event.venue, description: event.desc, dress: event.dress,
      map: directions(event.mapsLink, event.venue), calendar: date ? {
        key: event.id, title: join([event.name, projection.names], ' · '), start, end, day: event.date,
        location: event.venue, description: event.desc
      } : null,
      image: mediaUrl(event.image)
    };
  }

  function project() {
    const { bride, groom, date, time } = config.couple;
    const venue = enabled('venue') ? config.venue : {};
    const weddingDay = enabled('date') && M.validDay(date) ? date : '';
    const weddingDate = startOf(weddingDay, time);
    const weddingTime = weddingDay && (config.couple.timeWording || timeLabel(weddingDate));
    const formatted = dayLabel(weddingDay);
    const dayOfWeek = weekday(weddingDay);
    const cityLocation = venue.city || '';
    const wedding = {
      formatted, weekday: dayOfWeek, day: M.formatDay(weddingDay, { day: 'numeric' }),
      month: M.formatDay(weddingDay, { month: 'long' }), year: M.formatDay(weddingDay, { year: 'numeric' }),
      formal: join([dayOfWeek, formatted], ', '), timeLocation: join([weddingTime, cityLocation], ' · '),
      cityLine: join([formatted, cityLocation], ' · '), time: weddingTime
    };
    projection = { names: join([bride, groom], ' & '), wedding, weddingDay, weddingDate, venue, events: [], photos: [] };
    if (enabled('events')) {
      const named = config.events.map((event, index) => ({ event, index })).filter(({ event }) => event.name);
      const reserved = new Set(named.map(({ event }) => event.ceremony).filter(key => ceremonies.includes(key)));
      const counts = new Map();
      for (const { event, index } of named) {
        const theme = ceremonies.includes(event.ceremony) ? event.ceremony :
          ceremonies.find(item => !reserved.has(item) && !counts.has(item)) || ceremonies[index % ceremonies.length];
        const count = (counts.get(theme) || 0) + 1;
        counts.set(theme, count);
        const key = count === 1 ? theme : theme + '-' + count;
        projection.events.push({ ...projectEvent(event, index, key), theme });
      }
    }
    if (enabled('photos')) {
      projection.photos = config.photos.map((photo, index) => ({
        index, src: mediaUrl(photo.src), caption: photo.caption,
        alt: photo.caption || 'Wedding album photo ' + (index + 1)
      })).filter(photo => photo.src);
    }
  }

  function syncEvents() {
    const prelude = byId('celebrations');
    const links = $('.celebration-links', prelude);
    const contents = byId('contents');
    const eventMarker = '[data-ea-event-field]';
    const { events } = projection;
    const keys = new Set(events.map(event => event.key));
    for (const key of ceremonies) {
      const scene = byId(key);
      scene.hidden = !keys.has(key);
      if (!scene.hidden) continue;
      delete scene.dataset.eaEventKey;
      for (const item of $$(eventMarker, scene)) {
        delete item.dataset.eaEventName;
        delete item.dataset.eaEventId;
        delete item.dataset.eaEventKey;
        delete item.dataset.eaEventIndex;
      }
    }
    for (const node of $$('[data-extra-scene]')) {
      if (!keys.has(node.dataset.extraScene)) node.remove();
    }
    const contentsEnd = $('a[href="#our-date"]', contents);
    for (const event of events) {
      const { key, theme } = event;
      let scene = byId(key);
      if (!scene) {
        scene = seeds.get(theme).cloneNode(true);
        scene.id = key;
        scene.dataset.extraScene = key;
        scene.setAttribute('aria-labelledby', key + '-title');
        $('[data-ea-event-field="name"]', scene).id = key + '-title';
        byId('our-date').before(scene);
        for (const nav of [links, contents]) {
          const link = document.createElement('a');
          link.href = '#' + key;
          link.dataset.extraScene = key;
          if (nav === contents) contentsEnd.before(link);
          else links.append(link);
        }
      }
      scene.dataset.eaEventKey = event.id;
      for (const item of $$(eventMarker, scene)) {
        const field = item.dataset.eaEventField;
        item.dataset.eaEventKey = event.id;
        item.dataset.eaEventIndex = String(event.index);
        if (field === 'map') {
          setLink(item, event.map);
          continue;
        }
        if (field === 'photo') {
          if (!originalArt.has(item)) originalArt.set(item, item.getAttribute('src'));
          const src = event.image || originalArt.get(item);
          if (src && item.getAttribute('src') !== src) item.setAttribute('src', src);
        } else if (field === 'mapLabel' && item.tagName === 'A') {
          setLink(item, event.map);
        } else if (field === 'mapLabel') {
          item.hidden = !event.map;
        } else if (field === 'calendarLabel') {
          item.hidden = !event.calendar;
        } else {
          fill(item, event[field]);
          if (field === 'name') {
            item.dataset.eaEventName = String(event.index);
            item.dataset.eaEventId = event.id;
          }
        }
      }
      const calendar = $('[data-calendar]', scene);
      if (calendar) {
        calendar.hidden = !event.calendar;
        calendar.dataset.calendar = key;
      }
      for (const nav of [links, contents]) {
        const link = $('a[href="#' + key + '"]', nav);
        if (link) {
          const label = $('[data-samaa-link-label]', link) || link;
          setText(label, event.name);
        }
      }
    }
    for (let index = events.length - 1; index >= 0; --index) {
      const next = events[index + 1] ? byId(events[index + 1].key) : byId('our-date');
      const scene = byId(events[index].key);
      if (scene.nextElementSibling !== next) next.before(scene);
    }
    // Keep both menus in the same order as the guest's ceremony cards.
    let nextLink = contentsEnd;
    for (let i = events.length - 1; i >= 0; i--) {
      const link = $('a[href="#' + events[i].key + '"]', contents);
      if (link.nextElementSibling !== nextLink) nextLink.before(link);
      nextLink = link;
    }
    const separators = $$(':scope > span', links);
    while (separators.length < events.length - 1) {
      const separator = document.createElement('span');
      separator.textContent = '✦';
      separators.push(separator);
      links.append(separator);
    }
    for (const [index, ornament] of separators.entries()) ornament.hidden = index >= events.length - 1;
    let previous = null;
    events.forEach(({ key }, index) => {
      const link = $('a[href="#' + key + '"]', links);
      const ornament = separators[index - 1];
      if (ornament && previous?.nextElementSibling !== ornament) previous.after(ornament);
      const after = ornament || previous;
      if (after && after.nextElementSibling !== link) after.after(link);
      if (!after && links.firstElementChild !== link) links.prepend(link);
      previous = link;
    });
    const title = $('[data-samaa-moonlit-layer="celebrations-title"]');
    setText(title, config.presentation?.['celebrations-title']?.text ??
      (events.length === 3 ? 'Three celebrations.' : events.length === 2 ? 'Two celebrations.' :
        events.length > 3 ? 'Our celebrations.' : 'Our celebration.'));
  }

  function syncPhotos() {
    for (const button of $$('[data-samaa-gallery-index]')) {
      const item = projection.photos.find(photo => photo.index === Number(button.dataset.samaaGalleryIndex));
      button.hidden = !item;
      if (!item) continue;
      const img = $('[data-samaa-gallery-image]', button) || $('img', button);
      if (img.getAttribute('src') !== item.src) img.setAttribute('src', item.src);
      fill($('span', button), item.caption);
      img.alt = item.alt;
      button.setAttribute('aria-label', 'Enlarge ' + item.alt);
    }
    $('.accordion-album').dataset.photoCount = String(projection.photos.length);
    const caption = $('#memories .section-caption');
    setText(caption, config.presentation?.['album-intro']?.text ?? (projection.photos.length === 3
      ? 'Three settings. A thousand memories to come.' : 'Little glimpses of moments to remember.'));
  }

  function syncAttendance() {
    const decline = byId('attendance').value === 'no';
    byId('guest-count').disabled = decline;
    byId('rsvp-choices').disabled = decline;
  }

  function syncRsvp() {
    const replyNames = globalThis.EA_RSVP_EVENTS?.labels(config.events);
    const fieldset = byId('rsvp-choices');
    const choices = $('[data-samaa-rsvp-choices]', fieldset) || fieldset;
    if (!eventButtons.size) for (const placeholder of $$('input[name="event"]', choices)) placeholder.closest('label')?.remove();
    const current = new Set();
    let previous = $('legend', choices);
    for (const event of projection.events) {
      let row = eventButtons.get(event.id);
      if (!row) {
        const label = document.createElement('label');
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.name = 'event';
        check.checked = true;
        const text = document.createElement('span');
        label.append(check, text);
        row = { label, check, text };
        eventButtons.set(event.id, row);
      }
      row.check.value = replyNames?.[event.index] || event.name;
      setText(row.text, row.check.value);
      if (previous && previous.nextElementSibling !== row.label) previous.after(row.label);
      else if (!previous && choices.firstElementChild !== row.label) choices.prepend(row.label);
      previous = row.label;
      current.add(event.id);
    }
    for (const [key, { label }] of eventButtons) {
      if (!current.has(key)) {
        label.remove();
        eventButtons.delete(key);
      }
    }
    fieldset.hidden = !projection.events.length;
    setText($('[data-samaa-reply-note]'), projectId ? 'Your reply goes privately to the couple.' : 'Guests can send a reply from the published invitation.');
    setText($('#rsvp-form button[type="submit"]'), config.presentation?.['rsvp-submit']?.text ??
      (projectId ? 'Send my reply' : 'Preview my reply'));
    syncAttendance();
  }

  function setVisible(key, shown) {
    const element = byId(key);
    if (element) element.hidden = !shown;
  }

  function sectionTarget(section) {
    if (section instanceof Element) return section;
    const target = model.sections.find(item => item.id === section)?.target || section;
    return target ? byId(target) : null;
  }

  function firstChapter() {
    return $('#invitation-app > :is(section,footer):not(#home):not([hidden])');
  }

  function syncChapters() {
    const { venue, weddingDay, weddingDate, photos, events } = projection;
    const hasVenue = enabled('venue') && Object.values(venue).some(Boolean);
    const hasGuide = window.EAGuestGuide.sync(byId('guest-details'), hasVenue ? venue : null);
    const hasDetails = enabled('details') && (builder || hasGuide);
    const hasInvite = Object.values(config.invite).some(value => typeof value === 'string' && value);
    setVisible('invitation', enabled('invite') && (builder || hasInvite));
    setVisible('celebrations', events.length > 0);
    setVisible('our-date', enabled('date') && (builder || Boolean(weddingDay)));
    setVisible('memories', photos.length > 0);
    setVisible('venue', hasVenue || hasDetails);
    setVisible('guest-details', hasDetails);
    setVisible('rsvp', enabled('rsvp'));
    setVisible('closing', enabled('closing'));
    setVisible('replay', enabled('opening'));
    for (const marker of $$('[data-samaa-demo-only]')) marker.hidden = !demo;
    $('.countdown').hidden = !weddingDate;
    const all = $('[data-calendar="all"]');
    const calendarEvents = getCalendarEntries('all');
    all.hidden = !calendarEvents.length;
    setText(all, config.presentation?.['date-calendar']?.text ??
      (calendarEvents.length > 1 ? 'Keep these dates' : 'Keep this date'));
    for (const target of $$('[data-samaa-venue-only]')) target.hidden = !hasVenue;
    for (const target of $$('.date-join')) {
      const lead = target.previousElementSibling;
      const tail = target.nextElementSibling;
      target.hidden = !lead?.textContent.trim() || lead.hidden || !tail?.textContent.trim() || tail.hidden;
    }
    for (const target of $$('.hero-date,.cover-date,.formal-date')) target.hidden = !weddingDay && !venue.city;
    for (const link of $$('#contents a[href^="#"],.celebration-links a[href^="#"]')) {
      const target = byId(link.hash.slice(1));
      link.hidden = !target || Boolean(target.closest('[hidden]'));
    }
    const next = firstChapter();
    for (const link of $$('.skip-link,.scroll-cue')) {
      link.hidden = !next;
      if (next) link.setAttribute('href', '#' + next.id);
    }
  }

  const nativeArt = {
    'opening-doors': '--samaa-door-art', 'opening-clasp': '--samaa-clasp-art', 'hero-doves': '--samaa-dove-art',
    'invitation-folds': '--samaa-fold-art', 'event-nikah-folds': '--samaa-fold-art',
    'invitation-petals': '--samaa-petal-art', 'event-mehndi-petals': '--samaa-petal-art',
    'event-nikah-petals': '--samaa-petal-art', 'event-walima-petals': '--samaa-petal-art', 'date-petals': '--samaa-petal-art'
  };

  function syncNativeArt() {
    for (const node of $$('[data-samaa-moonlit-art]')) {
      const key = node.dataset.samaaMoonlitArt;
      const layer = config.presentation?.[key];
      const source = mediaUrl(layer?.image);
      const property = nativeArt[key];
      if (property) {
        if (source) node.style.setProperty(property, 'url(' + JSON.stringify(source) + ')');
        else node.style.removeProperty(property);
      } else if (key === 'date-foil') {
        if (source) node.dataset.samaaCustomSrc = source;
        else delete node.dataset.samaaCustomSrc;
      }
      node.toggleAttribute('data-samaa-art-framing', layer?.focusX !== undefined || layer?.focusY !== undefined);
      for (const [axis, value] of [['x', layer?.focusX], ['y', layer?.focusY]]) {
        if (value === undefined) node.style.removeProperty('--samaa-art-' + axis);
        else node.style.setProperty('--samaa-art-' + axis, value + '%');
      }
    }
  }

  function apply(source) {
    config = model.forDisplay(source);
    project();
    const invite = enabled('invite') ? config.invite : {};
    const deadline = dayLabel(config.rsvp.deadline);
    const wording = {
      ...config, invite: {
        ...invite,
        brideFull: join([config.couple.bride, invite.brideSurname], ' '),
        groomFull: join([config.couple.groom, invite.groomSurname], ' ')
      },
      date: projection.wedding, venue: projection.venue,
      rsvp: { ...config.rsvp, formattedDeadline: deadline ? 'Please reply by ' + deadline : '' }
    };
    for (const target of $$('[data-samaa-bind]')) {
      const value = target.dataset.samaaBind.split('.').reduce((group, key) => group?.[key], wording);
      fill(target, value);
    }
    for (const target of $$('[data-samaa-name-join]')) target.hidden = !config.couple.bride || !config.couple.groom;
    const venueMap = directions(projection.venue.mapsLink,
      join([projection.venue.name, projection.venue.address, projection.venue.city], ', '));
    setLink($('[data-samaa-map]'), venueMap);
    syncEvents();
    syncPhotos();
    syncChapters();
    syncRsvp();
    syncNativeArt();
    const title = projection.names ? projection.names + ' — Samaa Moonlit' : 'Samaa Moonlit';
    document.title = title;
    const description = $('meta[name="description"]');
    const label = projection.names ? 'Wedding invitation for ' + projection.names : 'Wedding invitation';
    if (description) description.content = label;
    byId('enter').setAttribute('aria-label', 'Open the ' + label.charAt(0).toLowerCase() + label.slice(1));
    window.EAMusic?.configure(config, { templateId: id, control: byId('music-toggle') });
    window.dispatchEvent(new Event('samaa-moonlit:configuration'));
  }

  function getCalendarEntries(key) {
    const { events, weddingDay, weddingDate, names, venue } = projection;
    if (key !== 'all') return events.filter(event => event.key === key && event.calendar).map(event => event.calendar);
    const dated = events.filter(event => event.calendar).map(event => event.calendar);
    if (dated.length || !weddingDay) return dated;
    return [{
      key: 'wedding', title: names || 'Wedding', start: weddingDate, end: weddingDate ? new Date(+weddingDate + 3 * 3600000) : null,
      day: weddingDay, location: join([venue.name, venue.address, venue.city], ', '), description: venue.note
    }];
  }

  const stamp = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const escapeIcs = value => String(value ?? '').replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  function foldIcs(line, encoder) {
    const lines = [];
    let part = '', bytes = 0;
    for (const character of line) {
      const size = encoder.encode(character).length;
      if (bytes + size > 75) {
        lines.push(part);
        part = ' ';
        bytes = 1;
      }
      part += character;
      bytes += size;
    }
    return [...lines, part].join('\r\n');
  }

  function calendarText(entries) {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Everafter//Samaa Moonlit//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    const created = stamp(new Date());
    for (const event of entries) {
      const uid = [projectId || 'preview', event.key, event.day].map(encodeURIComponent).join('-') + '@everafter';
      lines.push('BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + created);
      if (event.start) lines.push('DTSTART:' + stamp(event.start), 'DTEND:' + stamp(event.end));
      else lines.push('DTSTART;VALUE=DATE:' + event.day.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + nextDay(event.day).replace(/-/g, ''));
      lines.push('SUMMARY:' + escapeIcs(event.title), 'LOCATION:' + escapeIcs(event.location),
        'DESCRIPTION:' + escapeIcs(event.description), 'END:VEVENT');
    }
    const encoder = new TextEncoder();
    return [...lines, 'END:VCALENDAR'].map(line => foldIcs(line, encoder)).join('\r\n') + '\r\n';
  }

  function downloadCalendar(event) {
    const key = event.target.closest('[data-calendar]')?.dataset.calendar;
    if (!key) return;
    const entries = getCalendarEntries(key);
    if (!entries.length) return;
    const href = URL.createObjectURL(new Blob([calendarText(entries)], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = href;
    link.download = 'samaa-moonlit-' + key + '.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 30000);
  }

  async function sendReply(event) {
    event.preventDefault();
    const form = event.currentTarget, status = byId('rsvp-status'), name = byId('guest-name');
    if (replyPending || replySent || !enabled('rsvp') || !form.reportValidity()) return;
    if (!name.value.trim()) {
      name.setCustomValidity('Please enter your name.');
      name.reportValidity();
      return;
    }
    if (!projectId) {
      setText(status, 'Preview complete. Guests can reply from the published invitation.');
      return;
    }
    const response = byId('attendance').value;
    const payload = {
      guest_name: name.value.trim(), response, headcount: response === 'yes' ? Number(byId('guest-count').value) : 0,
      message: byId('wishes').value.trim(), events: response === 'yes'
        ? [...eventButtons.values()].filter(row => row.check.checked).map(row => row.check.value) : []
    };
    const data = JSON.stringify(payload);
    if (!submissionKey || data !== lastReply) {
      lastReply = data;
      submissionKey = crypto.randomUUID?.() || 'samaa-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    }
    const button = $('button[type="submit"]', form);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    replyPending = true;
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    setText(status, 'Sending your reply…');
    try {
      const result = await fetch(new URL(apiRoot + '/api/rsvp/' + encodeURIComponent(projectId), base.origin), {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionKey },
        body: JSON.stringify({ ...payload, submission_key: submissionKey }), signal: controller.signal
      });
      if (!result.ok || (await result.json()).ok !== true) throw new Error('Reply unconfirmed');
      replySent = true;
      setText(status, 'Thank you. Your reply was sent to the couple.');
    } catch (_) {
      setText(status, 'We could not confirm your reply. Check your connection and try again.');
    } finally {
      clearTimeout(timeout);
      replyPending = false;
      button.disabled = replySent;
      form.removeAttribute('aria-busy');
    }
  }

  function watchLayout() {
    const cover = byId('cover-ui');
    const coverBrand = $('.cover-brand');
    const coverPrompt = $('.cover-prompt');
    const claspButton = byId('enter');
    const heroCopy = $('.hero-copy');
    const stories = document.getElementsByClassName('illustrated-stage');
    let frame = 0;

    function fit() {
      frame = 0;
      if (!cover.hidden) {
        cover.classList.remove('samaa-compact-cover');
        cover.style.removeProperty('--samaa-clasp-top');
        const brand = coverBrand.getBoundingClientRect();
        const prompt = coverPrompt.getBoundingClientRect();
        const clasp = claspButton.getBoundingClientRect();
        if (brand.bottom + 12 > clasp.top || prompt.top < clasp.bottom + 12) {
          cover.classList.add('samaa-compact-cover');
          const height = claspButton.offsetHeight;
          const start = coverBrand.getBoundingClientRect().bottom + height / 2 + 12;
          const end = coverPrompt.getBoundingClientRect().top - height / 2 - 12;
          const center = start <= end ? Math.max(start, Math.min(end, cover.clientHeight * .53)) : (start + end) / 2;
          cover.style.setProperty('--samaa-clasp-top', center + 'px');
        }
      }
      document.body.classList.remove('samaa-compact-hero');
      // Animated translations extend scroll overflow without changing the copy's layout.
      document.body.classList.toggle('samaa-compact-hero', heroCopy.offsetHeight > Math.min(310, innerHeight * .5));
      for (const stage of stories) {
        const scene = stage.closest('section'), paper = $('.paper-object', stage);
        if (scene.hidden || !paper) continue;
        const copy = $('.letter-copy,.event-copy', paper);
        scene.classList.remove('samaa-natural-flow');
        const children = [...copy.children].filter(node => node.getClientRects().length);
        const baselineHeight = copy.clientHeight;
        const needed = children.reduce((height, node) => {
          const style = getComputedStyle(node);
          return height + node.getBoundingClientRect().height + (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0);
        }, Math.max(0, children.length - 1) * (parseFloat(getComputedStyle(copy).rowGap) || 0));
        const whisper = $('.scene-whisper', stage);
        const whisperOverflow = whisper && !whisper.hidden && whisper.scrollHeight > 75;
        scene.classList.toggle('samaa-natural-flow', needed > baselineHeight + 3 || Boolean(whisperOverflow));
      }
      const shown = $$('#invitation-app > :is(section,footer):not([hidden])');
      for (const [index, scene] of shown.entries()) {
        const next = shown[index + 1];
        const nextStage = next && ($('.scene-stage', next) || next);
        const background = nextStage && getComputedStyle(nextStage);
        const color = background && (background.getPropertyValue('--samaa-entry-color').trim() || background.backgroundColor);
        if (color && color !== 'rgba(0, 0, 0, 0)') scene.style.setProperty('--samaa-next', color);
        else scene.style.removeProperty('--samaa-next');
      }
    }

    function schedule() { if (!frame) frame = requestAnimationFrame(fit); }
    const observer = new ResizeObserver(schedule);
    const copyObserver = new MutationObserver(schedule);
    function observeCopies() {
      observer.disconnect();
      copyObserver.disconnect();
      for (const node of [coverBrand, coverPrompt, heroCopy, ...$$('.letter-copy > *, .event-copy > *')]) observer.observe(node);
      for (const stage of stories) {
        const copy = $('.letter-copy,.event-copy', stage);
        if (copy) copyObserver.observe(copy, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style', 'hidden'] });
      }
      schedule();
    }
    observeCopies();
    addEventListener('resize', schedule, { passive: true });
    addEventListener('samaa-moonlit:configuration', observeCopies);
    document.fonts?.ready.then(schedule);
    fit();
  }

  function installLayerPreview() {
    const art = {
      'opening-doors': '#cover-ui', 'opening-clasp': '#enter', 'hero-doves': '.bird-layer',
      'invitation-folds': '.formal-paper', 'event-nikah-folds': '#nikah .folded-object'
    };
    function resolve(layer) {
      if (art[layer.dataset.samaaMoonlitArt]) return $(art[layer.dataset.samaaMoonlitArt]) || layer;
      if (layer.matches('.portal-frame,.threshold-plane,.jamb-cover,.door-leaf')) return byId('cover-ui');
      return layer;
    }
    window.EverafterLayerPreviewSurface = resolve;
    window.EverafterRevealLayer = layer => {
      if (!layer || layer.closest('#invitation-app > [hidden]')) return;
      const scenes = window.SamaaMoonlitScenes;
      if (!scenes) return;
      const surface = resolve(layer), contents = byId('contents'), gallery = byId('gallery');
      root.classList.toggle('samaa-preview-music-layer', Boolean(surface.closest('#music-toggle')));
      if (surface.closest('#contents')) {
        if (gallery.open) gallery.close();
        if (!contents.open) {
          scenes.showSection(byId('home'), { instant: true });
          byId('contents-toggle').click();
        }
        return;
      }
      if (surface.closest('#gallery')) {
        if (contents.open) contents.close();
        if (!gallery.open && projection.photos.length) {
          scenes.showSection(byId('memories'), { instant: true });
          $('[data-samaa-gallery-index]:not([hidden])').click();
        }
        return;
      }
      if (contents.open) contents.close();
      if (gallery.open) gallery.close();
      if (surface.closest('#cover-ui')) {
        if (byId('cover-ui').hidden) scenes.replay();
        return;
      }
      const section = surface.closest('#invitation-app > :is(section,footer)') || byId('home');
      const details = surface.closest('details');
      if (details && !surface.closest('summary')) details.open = true;
      const folded = layer.matches('.unfold-cue,.paper-seal,.paper-fold,.roller,.evening-roller') ||
        layer.dataset.samaaMoonlitArt?.endsWith('-folds');
      scenes.showSection(section, { instant: true, unfolded: !folded });
      if (surface.closest('#date-words')) scenes.revealDate();
      if (surface.closest('#scratch,.foil-hint,#reveal-date')) scenes.resetDatePreview?.();
    };
  }

  function notify(type) {
    if (builder && parent !== window) parent.postMessage({ type, templateId: id, draftKey }, base.origin);
  }

  async function ready() {
    const scenes = window.SamaaMoonlitScenes;
    if (!scenes) {
      readyFrame = 0;
      fail();
      return;
    }
    if (!readySent && typeof scenes.whenOpeningArtworkReady === 'function') {
      try { await scenes.whenOpeningArtworkReady(); }
      catch { return fail(); }
      root.dataset.openingArtworkReady = 'true';
    }
    readyFrame = 0;
    if (root.dataset.invitationReady === 'error') return;
    root.dataset.invitationReady = id;
    root.classList.remove('samaa-moonlit-loading');
    if (!readySent) {
      scenes.focusOpening?.();
      if (publicRequest) window.EA_PUBLIC_RENDER_READY?.();
      notify('everafter:keepsake-ready');
    }
    notify('everafter:keepsake-rendered');
    readySent = true;
  }

  function scheduleReady() {
    if (!readyFrame) readyFrame = requestAnimationFrame(() => { readyFrame = requestAnimationFrame(ready); });
  }

  try {
    if (!model) throw new Error('Template unavailable');
    if (publicRequest) {
      const project = window.EA_PUBLIC_PROJECT;
      if (!project?.id || project.status !== 'published' || project.template_id !== id) throw new Error('Invalid guest project');
      const saved = typeof project.config === 'string' ? JSON.parse(project.config) : project.config;
      if (model.validate(saved, { required: true }).length) throw new Error('Invalid guest data');
      projectId = project.id;
      apply(saved);
    } else {
      apply(demo ? model.create() : readDraft());
    }
  } catch (_) { fail(); return; }

  window.SamaaMoonlitTemplate = Object.freeze({
    params, builder, demo, initialSection, sectionTarget, firstChapter,
    openingEnabled: () => enabled('opening'),
    shouldSkipOpening: () => !enabled('opening') || ['skipIntro', 'cardPreview', 'staticPreview'].some(key => params.has(key)) ||
      (builder && initialSection !== 'opening' && params.get('intro') !== '1'),
    getVisibleSectionIds: () => $$('#invitation-app > :is(section,footer):not([hidden])').map(node => node.id),
    getNikahAt: () => projection.weddingDate,
    getDateAnnouncement: () => projection.wedding.formal,
    getGalleryEntries: () => projection.photos,
    getCalendarEntries
  });
  if (builder) installLayerPreview();
  byId('attendance').addEventListener('change', syncAttendance);
  byId('rsvp-form').addEventListener('submit', sendReply);
  byId('guest-name').addEventListener('input', event => event.currentTarget.setCustomValidity(''));
  document.addEventListener('click', downloadCalendar);
  window.addEventListener('message', event => {
    if (!builder || event.source !== parent || event.origin !== base.origin || event.data?.templateId !== id) return;
    if (event.data.type === 'everafter:keepsake-config' && draftKey && event.data.draftKey === draftKey &&
        event.data.config && typeof event.data.config === 'object') {
      apply(event.data.config);
      scheduleReady();
    }
    if (event.data.type === 'everafter:keepsake-section') {
      root.classList.remove('samaa-preview-music-layer');
      const section = event.data.section || event.data.sectionId;
      const node = sectionTarget(section);
      if (node?.closest('#cover-ui')) {
        if (enabled('opening')) window.SamaaMoonlitScenes?.replay();
      } else if (node && !node.closest('[hidden]')) {
        window.SamaaMoonlitScenes?.showSection(node, { instant: true });
      }
    }
  });
  window.addEventListener('samaa-moonlit:scenes-ready', () => {
    if (initialSection && initialSection !== 'opening') {
      const node = sectionTarget(initialSection);
      if (node && !node.closest('[hidden]')) window.SamaaMoonlitScenes?.showSection(node, { instant: true });
    }
  }, { once: true });
  document.addEventListener('DOMContentLoaded', () => {
    if (root.dataset.invitationReady === 'error') return;
    watchLayout();
    scheduleReady();
  }, { once: true });
})();
