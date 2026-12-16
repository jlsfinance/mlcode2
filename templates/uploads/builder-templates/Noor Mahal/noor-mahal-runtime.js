/* Saved invitation content and guest actions. The template's scene scripts own motion. */
(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const M = window.WeddingKeepsakeModel;
  const model = M?.models['noor-mahal'];
  const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const publicRequest = params.has('public') || Object.hasOwn(window, 'EA_PUBLIC_PROJECT');
  const demo = !publicRequest && (params.get('demo') === '1' || params.has('cardPreview')) && !params.has('builder');
  const builder = !publicRequest && params.has('builder');
  const draftKey = params.get('draftKey');
  const editorSection = params.get('editorSection');
  const sectionId = (editorSection === 'selected-element' ? null : editorSection) || params.get('previewSection');
  const project = window.EA_PUBLIC_PROJECT;
  const parts = document.documentElement;
  if (parts.dataset.invitationReady === 'error') return;
  const eventContainer = $('.palace-celebrations');
  const eventShapes = new Map($$('.palace-occasion', eventContainer).map(scene => [$('[data-noor-ceremony]', scene).dataset.noorCeremony, scene]));
  const originals = new Map([...eventShapes].map(([key, scene]) => [key, scene.cloneNode(true)]));
  const activeScenes = new Map();
  const eventsById = new Map();
  const photoCards = $$('[data-noor-photo]');
  const form = $('#reply-form');
  const replyStatus = $('#reply-status');
  const base = new URL(document.baseURI);
  const apiRoot = String(window.API_BASE || '/wedding-invitations').replace(/\/$/, '');
  const pathParts = base.pathname.split('/');
  const uploads = pathParts.indexOf('uploads');
  const productRoot = uploads < 0 ? '/wedding-invitations' : pathParts.slice(0, uploads).join('/');
  let config, photoIndices = [];
  let projectId = '';
  let sending = false;
  let submitted = false;
  let readySent = false;
  let previousReply = '';
  let submissionKey = '';

  const enabled = id => model.isSectionEnabled(config, id);
  const shortDay = day => M.formatDay(day, { day: 'numeric', month: 'long', year: 'numeric' });
  const fullDay = day => M.formatDay(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const names = () => [config?.couple.bride, config?.couple.groom].filter(Boolean).join(' & ');
  const clock = (day, time) => M.dateTime(day, time, config.couple.timezone);
  const shouldSkipOpening = () => !enabled('opening') || params.has('cardPreview') || params.has('staticPreview') ||
    (builder && sectionId !== 'opening' && params.get('intro') !== '1');

  function setText(node, value) {
    const text = String(value ?? '');
    if (node.textContent !== text) node.textContent = text;
  }

  function setImage(node, value) {
    if (!value) { node.removeAttribute('src'); return; }
    if (node.getAttribute('src') !== value) node.src = value;
  }

  function mediaUrl(value) {
    if (!M.image(value)) return '';
    try {
      const productMedia = /^\/(?:uploads|api)\//.test(value);
      const href = productMedia ? (window.EA_APP?.path?.(value) ?? productRoot + value) : value;
      const url = new URL(href, base);
      return url.origin === base.origin || url.protocol === 'https:' ? url.href : '';
    } catch (_) { return ''; }
  }

  function mapUrl(url, address) {
    return M.safeUrl(url) || (address ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address) : '');
  }

  function setMap(node, url) {
    node.hidden = !url;
    if (url) node.href = url;
    else node.removeAttribute('href');
  }

  function displayTime(event) {
    if (event.timeWording) return event.timeWording;
    const value = clock(event.date || config.couple.date, event.time);
    if (value) return M.formatInstant(value, config.couple.timezone, { hour: 'numeric', minute: '2-digit', hour12: true });
    return event.time;
  }

  function node(tag, text) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    return element;
  }

  function readSaved() {
    if (!draftKey?.startsWith(model.key + ':draft:') || draftKey.length > 500) return model.createAuthorDraft();
    for (const storage of ['sessionStorage', 'localStorage']) {
      try {
        const saved = JSON.parse(window[storage].getItem(draftKey) || 'null');
        if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
      } catch (_) { /* The same page works with browser storage disabled. */ }
    }
    return model.createAuthorDraft();
  }



  function syncEvents() {
    const replyNames = globalThis.EA_RSVP_EVENTS?.labels(config.events);
    const configured = enabled('events') ? config.events.map((event, index) => ({ event, index })).filter(({ event }) => event.name) : [];
    const nextScenes = new Map(), counts = new Map();
    const attendance = $('#reply-event-choices');
    const checked = new Set($$('input:checked', attendance).map(input => input.dataset.eventId));
    attendance.replaceChildren();
    eventsById.clear();
    for (const scene of eventShapes.values()) scene.remove();
    let nextNode = eventContainer.firstElementChild;
    for (const { event, index } of configured) {
      const ceremony = originals.has(event.ceremony) ? event.ceremony : 'nikah';
      const count = (counts.get(ceremony) || 0) + 1;
      counts.set(ceremony, count);
      const existing = activeScenes.get(event.id);
      const scene = existing?.dataset.noorProfile === ceremony ? existing : originals.get(ceremony).cloneNode(true);
      const identifier = ceremony + (count === 1 ? '' : '-' + count);
      const titleId = identifier + '-celebration-title', detailsId = identifier + '-celebration-details';
      scene.id = 'occasion-' + identifier;
      scene.dataset.noorProfile = ceremony;
      scene.dataset.eventId = event.id;
      scene.setAttribute('aria-labelledby', titleId);
      const heading = $('[data-ea-event-name]', scene);
      heading.id = titleId;
      heading.dataset.eaEventName = String(index);
      heading.dataset.eaEventId = event.id;
      setText(heading, event.name);
      const details = $('.ceremony-details', scene);
      details.id = detailsId;
      const button = $('.palace-open', scene);
      button.setAttribute('aria-controls', detailsId);
      button.setAttribute('aria-label', 'Open ' + event.name + ' invitation');
      for (const field of $$('[data-ea-event-field]', scene)) {
        field.dataset.eaEventKey = event.id;
        field.dataset.eaEventIndex = String(index);
      }
      const values = {
        doorLabel: event.name, date: fullDay(event.date), time: displayTime(event),
        venue: event.venue, description: event.desc, dress: event.dress
      };
      for (const [key, value] of Object.entries(values)) {
        const field = $('[data-ea-event-field="' + key + '"]', scene);
        setText(field, value);
        field.hidden = !value;
      }
      const eventDay = $('[data-ea-event-field="date"]', scene);
      if (M.validDay(event.date)) eventDay.dateTime = event.date;
      else eventDay.removeAttribute('datetime');
      $('.ceremony-when', scene).hidden = !values.date && !values.time;
      const picture = $('[data-ea-event-field="photo"]', scene);
      const artwork = $('[data-ea-event-field="photo"]', originals.get(ceremony));
      const source = mediaUrl(event.image);
      setImage(picture, source || artwork.getAttribute('src'));
      picture.classList.toggle('custom-ceremony-photo', Boolean(source));
      picture.alt = source ? event.name + ' photograph' : String(artwork.alt).replace('Aaliyah and Zayaan', 'The wedding couple');
      const calendar = $('[data-calendar]', scene);
      calendar.dataset.calendar = event.id;
      calendar.hidden = !M.validDay(event.date);
      setText(calendar, event.fieldStyles?.calendarLabel?.text ?? 'Save ' + event.name);
      setMap($('[data-ea-event-field="mapLabel"]', scene), mapUrl(event.mapsLink, event.venue));
      nextScenes.set(event.id, scene);
      eventsById.set(event.id, event);
      if (scene !== nextNode) eventContainer.insertBefore(scene, nextNode);
      nextNode = scene.nextElementSibling;
      const choice = node('input');
      choice.type = 'checkbox';
      choice.name = 'events';
      choice.value = replyNames?.[index] || event.name;
      choice.dataset.eventId = event.id;
      choice.checked = checked.has(event.id);
      const label = node('label');
      label.append(choice, node('span', choice.value));
      attendance.append(label);
    }
    for (const [id, scene] of activeScenes) if (nextScenes.get(id) !== scene) scene.remove();
    activeScenes.clear();
    for (const [id, scene] of nextScenes) activeScenes.set(id, scene);
    $('#celebrations').hidden = !configured.length;
    $('#reply-events').hidden = !configured.length;
  }


  function syncGallery() {
    photoIndices = [];
    for (const [index, picture] of photoCards.entries()) {
      const photo = config.photos[index];
      const source = enabled('photos') ? mediaUrl(photo?.src) : '';
      if (source) photoIndices.push(index);
      setImage(picture, source);
      picture.alt = photo?.caption || 'Wedding photograph ' + (index + 1);
      setText($('[data-noor-caption="' + index + '"]'), photo?.caption);
      $('[data-photo="' + index + '"]').hidden = !source;
    }
    $('#moments').hidden = !photoIndices.length;
    $('.photo-choices').hidden = photoIndices.length < 2;
  }

  function splitWording(path, emphasisId, wording, pattern) {
    const head = $('[data-noor-split="' + path + '"]');
    const tail = $('[data-noor-layer="' + emphasisId + '"]');
    const full = String(wording || '');
    const emphasis = full.match(pattern);
    setText(head, emphasis ? full.slice(0, emphasis.index) : full);
    setText(tail, emphasis?.[0]);
    tail.hidden = !emphasis;
  }

  function apply(source) {
    config = model.forDisplay(source);
    syncEvents();
    syncGallery();
    const { bride, groom, date } = config.couple;
    const city = enabled('venue') ? config.venue.city : '';
    const inviteDate = enabled('date') ? date : '';
    const rsvpDate = shortDay(config.rsvp.deadline);
    const data = {
      ...config,
      venue: enabled('venue') ? config.venue : {},
      details: enabled('details') ? config.details : {},
      date: {
        cover: shortDay(inviteDate).toUpperCase(),
        month: M.formatDay(inviteDate, { month: 'long' }),
        day: M.formatDay(inviteDate, { day: 'numeric' }), year: M.formatDay(inviteDate, { year: 'numeric' }),
        place: [M.formatDay(inviteDate, { weekday: 'long' }), city].filter(Boolean).join(' · ').toUpperCase(),
        celebrations: [M.formatDay(inviteDate, { month: 'long', year: 'numeric' }), city].filter(Boolean).join(' · ').toUpperCase(),
        farewell: inviteDate && inviteDate.split('-').reverse().join(' · ')
      },
      rsvp: { ...config.rsvp, formattedDeadline: rsvpDate && 'Please reply by ' + rsvpDate }
    };
    for (const current of $$('[data-noor-bind]')) {
      const value = current.dataset.noorBind.split('.').reduce((object, key) => object?.[key], data);
      setText(current, value);
      current.hidden = value === undefined || value === '';
    }
    for (const marker of $$('.hero-names > i, .opening-names > i, .farewell-names > i, .contents-names > i, .vow-whispers > i')) marker.hidden = !bride || !groom;
    $('[data-noor-layer="cover-dateline-separator"]').hidden = !inviteDate || !city;
    splitWording('invite.blessing', 'letter-blessing-emphasis', config.invite.blessing, /Allah[,.!]?$/iu);
    splitWording('story.heading', 'promise-heading-emphasis', config.story.heading, /hai[.!?]?$/iu);
    splitWording('venue.name', 'venue-name-emphasis', config.venue.name, /(?<=\s)\S+$/u);
    splitWording('rsvp.heading', 'rsvp-heading-emphasis', config.rsvp.heading, /Stay for the joy[.!?]?$/iu);
    const byId = {
      invitation: enabled('invite'), promise: enabled('story'), date: enabled('date') && (builder || Boolean(date)),
      venue: enabled('venue'), reply: enabled('rsvp'), 'with-love': enabled('closing')
    };
    for (const [id, show] of Object.entries(byId)) document.getElementById(id).hidden = !show;
    for (const row of $$('[data-noor-family]')) row.hidden = !config.invite[row.dataset.noorFamily + 'Family'];
    for (const item of $$('[data-noor-detail]')) {
      const key = item.dataset.noorDetail;
      const wording = key === 'family' ? demo || config.presentation?.['venue-family-note']?.text : config.details[key];
      item.hidden = !enabled('details') || !wording;
    }
    $('.guest-notes').hidden = $$('[data-noor-detail]').every(item => item.hidden);
    const guide = $('#attire');
    const hasGuide = window.EAGuestGuide.sync(guide, data.venue);
    guide.hidden = !enabled('details') || (!builder && !hasGuide);
    $('.hero-date').hidden = !inviteDate && !city;
    $('.countdown').hidden = !clock(date, config.couple.time);
    $('[data-calendar="wedding"]').hidden = !M.validDay(date);
    $('.sample-notice').hidden = !demo;
    $$('.replay').forEach(button => { button.hidden = !enabled('opening'); });
    const address = [config.venue.name, config.venue.address, city].filter(Boolean).join(', ');
    const map = mapUrl(config.venue.mapsLink, address);
    setMap($('#venue-map'), map);
    $('.arrival-note').hidden = !map && !config.venue.note && !config.venue.address;
    setText($('.preview-notice'), publicRequest ? 'Your reply goes privately to the couple.' : 'Preview only. This reply is not sent to the couple.');
    setText($('button[type="submit"]', form), config.presentation?.['rsvp-submit']?.text ??
      (publicRequest ? 'Send my reply' : 'Preview reply'));
    for (const link of $$('#contents nav a[href^="#"]')) link.hidden = document.getElementById(link.hash.slice(1))?.hidden !== false;
    const firstChapter = ['invitation', 'promise', 'date', 'celebrations', 'moments', 'venue', 'attire', 'reply', 'with-love']
      .find(id => !document.getElementById(id).hidden);
    $('.scroll-cue').hidden = !firstChapter;
    $('.scroll-cue').href = firstChapter ? '#' + firstChapter : '#welcome';
    $('.skip-link').href = $('.scroll-cue').getAttribute('href');
    $('#welcome').setAttribute('aria-label', names() ? 'Wedding invitation for ' + names() : 'Wedding invitation');
    $('meta[name="description"]').content = names() ? 'Wedding invitation for ' + names() : 'An EverAfter wedding invitation.';
    document.title = [names(), 'Noor Mahal'].filter(Boolean).join(' — ');
    window.EAMusic?.configure(config, { templateId: 'noor-mahal' });
    syncAttendance();
    refreshArtwork();
    document.dispatchEvent(new Event('noor:configuration'));
  }

  function syncAttendance() {
    const decline = form.elements.attendance.value === 'no';
    $('#guest-count').disabled = decline;
    $('#reply-events').disabled = decline;
  }

  async function reply(event) {
    event.preventDefault();
    if (sending || submitted || !enabled('rsvp') || !form.reportValidity()) return;
    const guest_name = $('#guest-name').value.trim();
    if (!guest_name) {
      $('#guest-name').setCustomValidity('Please enter your name.');
      $('#guest-name').reportValidity();
      return;
    }
    if (!projectId) {
      setText(replyStatus, 'Preview only. No reply has been sent to the couple.');
      return;
    }
    const response = form.elements.attendance.value;
    const payload = {
      guest_name, response, headcount: response === 'yes' ? Number($('#guest-count').value) : 0,
      message: $('#guest-note').value.trim(), events: response === 'yes' ? $$('#reply-event-choices input:checked').map(input => input.value) : []
    };
    const encoded = JSON.stringify(payload);
    if (encoded !== previousReply || !submissionKey) {
      previousReply = encoded;
      submissionKey = crypto.randomUUID?.() || 'noor-mahal-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    }
    const button = $('button[type="submit"]', form);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    sending = true;
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    setText(replyStatus, 'Sending your reply…');
    try {
      const response = await fetch(new URL(apiRoot + '/api/rsvp/' + encodeURIComponent(projectId), base.origin), {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionKey },
        body: JSON.stringify({ ...payload, submission_key: submissionKey }), signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error('Reply was not confirmed.');
      submitted = true;
      setText(replyStatus, 'Thank you. Your reply was sent to the couple.');
      document.dispatchEvent(new Event('noor:rsvp-sent'));
    } catch (_) {
      setText(replyStatus, 'We could not confirm your reply. Check your connection and try again.');
    } finally {
      clearTimeout(timer);
      sending = false;
      button.disabled = submitted;
      form.removeAttribute('aria-busy');
    }
  }

  const icsValue = input => String(input || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[;,]/g, '\\$&');
  const isoStamp = date => date.toISOString().replace(/[:-]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const dayStamp = date => date.replace(/-/g, '');

  function icsLine(value) {
    const encoder = new TextEncoder();
    const lines = [];
    let line = '', bytes = 0;
    for (const character of value) {
      const size = encoder.encode(character).length;
      if (bytes + size > 75) { lines.push(line); line = ' '; bytes = 1; }
      line += character;
      bytes += size;
    }
    return [...lines, line].join('\r\n');
  }

  function downloadCalendar(key) {
    const main = key === 'wedding';
    if (main && !enabled('date')) return;
    const event = main ? { name: 'Wedding', date: config.couple.date, time: config.couple.time,
      venue: enabled('venue') ? [config.venue.name, config.venue.address, config.venue.city].filter(Boolean).join(', ') : '' } : eventsById.get(key);
    if (!event || !M.validDay(event.date)) return;
    const start = clock(event.date, event.time);
    const nextDay = new Date(event.date + 'T12:00:00Z');
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    const when = start
      ? ['DTSTART:' + isoStamp(start), 'DTEND:' + isoStamp(new Date(+start + 3600000))]
      : ['DTSTART;VALUE=DATE:' + dayStamp(event.date), 'DTEND;VALUE=DATE:' + dayStamp(nextDay.toISOString().slice(0, 10))];
    const uid = [projectId || 'noor-mahal-preview', key, event.date].join('-').replace(/[^a-z0-9._-]/gi, '-');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Noor Mahal//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:' + uid + '@everafter', 'DTSTAMP:' + isoStamp(new Date()), ...when,
      'SUMMARY:' + icsValue([names(), event.name].filter(Boolean).join(' · ')), 'LOCATION:' + icsValue(event.venue),
      'DESCRIPTION:' + icsValue(event.desc), 'END:VEVENT', 'END:VCALENDAR', ''];
    const url = URL.createObjectURL(new Blob([lines.map(icsLine).join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    const link = node('a');
    link.href = url;
    link.download = 'noor-mahal-' + key.replace(/[^a-z0-9_-]/gi, '-') + '.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    setText($('#announcement'), event.name + ' calendar file downloaded.');
  }


  function refreshArtwork() {
    for (const image of $$('[data-noor-art]')) {
      image.parentElement.style.setProperty('--noor-' + image.dataset.noorArt, 'url(' + JSON.stringify(image.src) + ')');
    }
    const poster = $('#opening-poster').src;
    $('#opening-film').poster = poster;
    $('#opening').style.setProperty('--noor-poster', 'url(' + JSON.stringify(poster) + ')');
  }

  function ready() {
    if (parts.dataset.invitationReady === 'error') return;
    if (!window.NoorMahalScenes) { fail(); return; }
    parts.dataset.invitationReady = 'noor-mahal';
    parts.classList.remove('noor-mahal-loading');
    if (!readySent && publicRequest) window.EA_PUBLIC_RENDER_READY?.();
    if (builder && window.parent !== window) {
      const types = readySent ? ['everafter:keepsake-rendered'] : ['everafter:keepsake-ready', 'everafter:keepsake-rendered'];
      for (const type of types) {
        window.parent.postMessage({ type, templateId: model.id, draftKey }, base.origin);
      }
    }
    readySent = true;
  }

  function fail() {
    parts.dataset.invitationReady = 'error';
    parts.classList.remove('noor-mahal-loading');
    const message = $('.noor-boot-status') || node('p');
    setText(message, 'This invitation could not open. Check the link with the couple.');
    message.setAttribute('role', 'alert');
    document.body.replaceChildren(message);
    window.EA_PUBLIC_RENDER_FAILED?.();
  }

  try {
    if (!model) throw new Error('Template model unavailable');
    if (publicRequest) {
      if (!project?.id || project.status !== 'published' || project.template_id !== model.id) throw new Error('Invalid guest project');
      const saved = typeof project.config === 'string' ? JSON.parse(project.config) : project.config;
      if (model.validate(saved, { required: true }).length) throw new Error('Invalid published template data');
      projectId = project.id;
      apply(saved);
    } else apply(demo ? model.create() : readSaved());
  } catch (_) {
    fail();
    return;
  }

  form.addEventListener('change', syncAttendance);
  form.addEventListener('submit', reply);
  $('#guest-name').addEventListener('input', () => $('#guest-name').setCustomValidity(''));
  document.addEventListener('click', event => {
    const calendar = event.target.closest('button[data-calendar]');
    if (calendar && !calendar.hidden) downloadCalendar(calendar.dataset.calendar);
  });
  const artworkChanges = new MutationObserver(records => {
    if (records.some(record => record.target.matches('[data-noor-art], #opening-poster'))) refreshArtwork();
  });
  artworkChanges.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['src'] });
  refreshArtwork();
  window.addEventListener('message', event => {
    if (!builder || event.source !== parent || event.origin !== base.origin || event.data?.templateId !== model.id) return;
    if (event.data.type === 'everafter:keepsake-config' && draftKey && event.data.draftKey === draftKey &&
        event.data.config && typeof event.data.config === 'object') {
      apply(event.data.config);
      requestAnimationFrame(ready);
    }
    if (event.data.type === 'everafter:keepsake-section') window.NoorMahalScenes?.showSection(event.data.section || event.data.sectionId);
  });
  document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => requestAnimationFrame(ready)), { once: true });

  window.NoorMahalTemplate = Object.freeze({
    params, builder, sectionId, shouldSkipOpening, names, openingEnabled: () => enabled('opening'),
    photoIndices: () => photoIndices.slice(),
    dateStateKey: () => ['noor-mahal-date-revealed', projectId || (builder ? draftKey || 'builder' : 'demo'), config.couple.date].join(':'),
    weddingDate: () => clock(config.couple.date, config.couple.time),
    dateAnnouncement: () => [fullDay(config.couple.date), enabled('venue') ? config.venue.city : ''].filter(Boolean).join(' · '),
    showSection(id, behavior = 'instant') {
      const target = model.sections.find(section => section.id === id)?.target;
      const chapter = target && document.getElementById(target);
      if (chapter && !chapter.hidden) chapter.scrollIntoView({ block: 'start', behavior });
    }
  });
})();
