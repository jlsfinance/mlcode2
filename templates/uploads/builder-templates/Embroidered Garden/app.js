import { InvitationLayout, counterScale } from './responsive.js';
import { GardenOpening } from './opening.js';

const templateId = 'embroidered-garden-duo';
const modelLibrary = window.WeddingKeepsakeModel;
const model = modelLibrary?.models[templateId];
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
const published = Object.hasOwn(window, 'EA_PUBLIC_PROJECT') || params.has('public');
const builder = !published && (params.has('builder') || params.has('draftKey'));
const demo = !published && !builder && (params.has('demo') || params.has('cardPreview'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const staticPreview = !published && params.has('staticPreview');
const offsets = { haldi: -2, mehendi: -2, sangeet: -1, wedding: 0, reception: 1 };
const durations = { haldi: 120, mehendi: 180, sangeet: 240, wedding: 420, reception: 240 };
const eventFields = { date: 'date', time: 'time', venue: 'venue', address: 'eventAddress', note: 'description', dress: 'dress' };
const timelineLabels = ['arrival', 'ceremony', 'reception', 'dinner', 'afterparty'];
const seal = $('#intro .dynamic-monogram');
const sealLetters = document.createElement('span');
sealLetters.className = 'monogram-letters';
let config, layout, opening, projectId;
let visibleEvents = [];
let sending = false, sentBody = '', submissionKey = '';

function readValue(node, value) {
  const wording = typeof value === 'string' ? value : '';
  if (node.textContent !== wording) node.textContent = wording;
  node.hidden = !wording.trim();
}

function hasContent(...values) {
  return values.some(value => typeof value === 'string' && value.trim());
}

function dayLabel(day, long = false) {
  return modelLibrary.formatDay(day, { day: 'numeric', month: long ? 'long' : 'short', year: 'numeric' });
}

function timeLabel(time) {
  if (!modelLibrary.validTime(time)) return '';
  const [hours, minutes] = time.split(':').map(Number);
  return (hours % 12 || 12) + ':' + String(minutes).padStart(2, '0') + (hours < 12 ? ' AM' : ' PM');
}

function eventTime({ timeWording, time, zone }) {
  if (timeWording) return timeWording;
  const label = timeLabel(time);
  return label ? label + ' · ' + (zone === 'Asia/Kolkata' ? 'IST' : zone) : '';
}

function relativeDay(day, offset) {
  if (!modelLibrary.validDay(day)) return '';
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function enabled(section) {
  return model.isSectionEnabled(config, section);
}

function initials(value) {
  if (typeof Intl.Segmenter === 'function') {
    return [...new Intl.Segmenter('en-IN', { granularity: 'grapheme' }).segment(value)][0]?.segment || '';
  }
  return [...value][0] || '';
}

function setSealMonogram({ bride, groom, crestInitials }) {
  const wording = crestInitials || [initials(bride), initials(groom)].filter(Boolean).join('&');
  if (sealLetters.textContent !== wording) {
    sealLetters.replaceChildren(...wording.split(/(&)/).filter(Boolean).map(part => {
      if (part !== '&') return part;
      const separator = document.createElement('i');
      separator.textContent = part;
      return separator;
    }));
  }
  seal.hidden = !wording;
}

function watchSealSize() {
  seal.replaceChildren(sealLetters);
  const fit = new ResizeObserver(() => {
    const width = sealLetters.offsetWidth * 0.88;
    if (!seal.clientWidth || !width) return;
    const scale = Math.min(1, seal.clientWidth * 0.54 / width);
    sealLetters.style.setProperty('--seal-text-fit', scale);
  });
  fit.observe(seal);
  fit.observe(sealLetters);
}

function eventData(event, index) {
  const ceremony = event.ceremony;
  const venueOn = ceremony !== 'wedding' || enabled('venue');
  const fallbackVenue = enabled('venue') ? config.venue : {};
  const venue = venueOn ? (event.venue || fallbackVenue.name || '') : '';
  const address = venueOn ? (event.address || fallbackVenue.address || '') : '';
  const query = [venue, address].filter(Boolean).join(', ');
  const map = venueOn && (modelLibrary.safeUrl(event.mapsLink) ||
    (ceremony === 'wedding' && modelLibrary.safeUrl(fallbackVenue.mapsLink)) ||
    (query && 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query)));
  return {
    ...event, index, venue, address, map,
    name: event.name || model.eventCeremonies?.[ceremony] || '',
    date: event.date || relativeDay(config.couple.date, offsets[ceremony]),
    time: event.time || (ceremony === 'wedding' && !event.timeWording ? config.couple.time : ''),
    timeWording: event.timeWording || (ceremony === 'wedding' && !event.time ? config.couple.timeWording : ''),
    zone: config.couple.timezone || 'Asia/Kolkata'
  };
}

function markEventField(node, event, field) {
  node.dataset.eaEventKey = event.id;
  node.dataset.eaEventIndex = String(event.index);
  node.dataset.eaEventField = field;
  if (field === 'name') {
    node.dataset.eaEventId = event.id;
    node.dataset.eaEventName = String(event.index);
  }
}

// The art supplies five reusable layouts. Each event retains its own card,
// field markers, directions and calendar even when layouts repeat.
const originals = new Map($$('[data-function]').map(card => [card.dataset.function, card.cloneNode(true)]));
let registerReveal = null;
function syncEventCards() {
  const cards = new Map([...originals.keys()].map(kind => [kind, $$('[data-function="' + kind + '"]')]));
  const counts = new Map();
  const festivities = [];
  for (const event of config.events) {
    const kind = event.ceremony;
    if (!cards.has(kind)) continue;
    const group = cards.get(kind), index = counts.get(kind) || 0;
    counts.set(kind, index + 1);
    let card = group[index];
    if (!card) {
      card = originals.get(kind).cloneNode(true);
      if (card.id) card.id += '-' + (index + 1);
      // The additional wedding wording belongs to the main ceremony only.
      $('.ceremony-times', card)?.remove();
      group[index - 1].after(card);
      group.push(card);
      for (const image of $$('img', card)) image.addEventListener('load', () => layout.update());
      if (registerReveal) {
        if (card.matches('[data-reveal]')) registerReveal(card);
        for (const node of $$('[data-reveal]', card)) registerReveal(node);
      }
    }
    if (!model.eventSections[kind]) festivities.push(card);
  }
  for (const [kind, group] of cards) {
    for (const card of group.slice(counts.get(kind) || 1)) card.remove();
  }
  const grid = $('.festivity-grid');
  let position = grid.firstElementChild;
  for (const [index, card] of festivities.entries()) {
    if (position !== card) grid.insertBefore(card, position);
    position = card.nextElementSibling;
    readValue($('.function-medallion > span', card), String(index + 1).padStart(2, '0'));
  }
}

function renderEvents() {
  const records = new Map([...originals.keys()].map(kind => [kind, []]));
  config.events.forEach((event, index) => records.get(event.ceremony)?.push(eventData(event, index)));
  visibleEvents = [];
  for (const card of $$('[data-function]')) {
    const kind = card.dataset.function;
    const section = model.eventSections[kind] || 'events';
    const event = records.get(kind)?.shift();
    const weddingVenue = card.id === 'wedding-events' && enabled('venue') && hasContent(config.venue.name, config.venue.address, config.venue.city);
    const weddingCard = card.id === 'wedding-events' && enabled('wedding') && hasContent(config.wedding.ceremony, config.wedding.rituals);
    const venueOnly = kind === 'wedding' && (!enabled('wedding') || (!event && !weddingCard));
    const show = Boolean((enabled(section) && event) || weddingVenue || weddingCard);
    card.hidden = !show;
    for (const node of $$('[data-ea-event-key]', card)) {
      for (const attribute of ['data-ea-event-key', 'data-ea-event-index', 'data-ea-event-field', 'data-ea-event-name', 'data-ea-event-id']) {
        node.removeAttribute(attribute);
      }
    }
    if (!show) continue;
    const item = event && enabled(section) ? event : eventData({
      id: '', ceremony: 'wedding', name: venueOnly ? 'Venue' : 'Shaadi & Pheras',
      date: config.couple.date, time: config.couple.time, timeWording: config.couple.timeWording
    }, -1);
    if (item.id) visibleEvents.push(item);
    const values = {
      title: item.name, date: venueOnly ? '' : dayLabel(item.date, true),
      time: venueOnly ? '' : eventTime(item),
      venue: item.venue, address: item.address, note: item.desc, dress: item.dress
    };
    for (const node of $$('[data-event-field]', card)) {
      const field = node.dataset.eventField;
      readValue(node, values[field]);
      if (item.id) markEventField(node, item, field === 'title' ? 'name' : eventFields[field]);
    }
    for (const action of $$('[data-action]', card)) {
      const isMap = action.dataset.action === 'map';
      action.hidden = !(isMap ? item.map : !venueOnly && modelLibrary.validDay(item.date));
      action.onclick = isMap ? () => window.open(item.map, '_blank', 'noopener,noreferrer') : () => saveCalendar(item);
      const label = $('[data-copy]', action);
      if (label && item.id) markEventField(label, item, isMap ? 'mapLabel' : 'calendarLabel');
    }
  }
  visibleEvents.sort((a, b) => a.index - b.index);
  for (const subtitle of $$('[data-copy="events.subtitle"]')) {
    subtitle.hidden = !enabled('wedding') || !visibleEvents.some(event => event.ceremony === 'wedding');
  }
  $('#festivities').hidden = !visibleEvents.some(event => !model.eventSections[event.ceremony]);
  renderRsvpEvents();
}

function renderTimeline() {
  let previous = -1, nextDay = false;
  for (const time of $$('[data-time]')) {
    const index = Number(time.dataset.time);
    const item = config.timeline[index];
    const name = $('[data-copy="program.' + timelineLabels[index] + '"]');
    const row = time.closest('.timeline-event');
    const valid = modelLibrary.validTime(item?.time);
    if (valid) {
      const minutes = Number(item.time.slice(0, 2)) * 60 + Number(item.time.slice(3));
      if (previous >= 0 && minutes < previous) nextDay = true;
      previous = minutes;
    }
    row.hidden = !item || !hasContent(item.time, item.timeWording, item.title);
    readValue(time, item?.timeWording || (valid ? timeLabel(item.time) + (nextDay ? ' · next day' : '') : ''));
    if (name) readValue(name, item?.title);
  }
  $('#day-program').hidden = !enabled('timeline') || !config.timeline.some(item => hasContent(item.title, item.time, item.timeWording));
}

function renderCountdown() {
  if (!config || $('#countdown').hidden) return;
  const due = modelLibrary.dateTime(config.couple.date, config.couple.time || '00:00', config.couple.timezone);
  const remaining = due ? Math.max(0, due.valueOf() - Date.now()) : 0;
  const values = [Math.floor(remaining / 86400000), Math.floor(remaining / 3600000) % 24, Math.floor(remaining / 60000) % 60];
  $$('[data-count]').forEach((node, index) => {
    node.textContent = String(values[index]).padStart(2, '0');
    node.style.setProperty('--counter-text-scale', counterScale(node.textContent));
  });
}

function renderPortrait() {
  const photo = config.photos[0];
  const section = $('#couple-photo'), img = $('#uploaded-photo');
  readValue($('#couple-caption'), photo?.caption);
  section.hidden = !enabled('photos') || !photo?.src;
  if (section.hidden) { img.removeAttribute('src'); return; }
  img.src = photo.src;
  img.alt = photo.caption || 'A photograph of the couple';
}

function apply(source) {
  config = model.forDisplay(source);
  syncEventCards();
  const { couple, welcome, blessings, invite, venue, wedding, story, details, rsvp, closing } = config;
  const dateOn = enabled('date') && modelLibrary.validDay(couple.date);
  const bindings = {
    name1: couple.bride, name2: couple.groom,
    fullName1: couple.brideFullName || couple.bride, fullName2: couple.groomFullName || couple.groom,
    family1: invite.brideFamily, family2: invite.groomFamily,
    date: dateOn ? dayLabel(couple.date) : '',
    longDate: dateOn ? [dayLabel(couple.date, true), couple.timeWording].filter(Boolean).join(' · ') : '',
    welcomeTitle: welcome.title, welcomeText: welcome.text, city: enabled('venue') ? venue.city : '',
    ceremony: enabled('wedding') ? wedding.ceremony : '', rituals: enabled('wedding') ? wedding.rituals : '',
    deadline: dayLabel(rsvp.deadline)
  };
  const copy = {
    'blessing.invocation': blessings.invocation, 'blessing.text': blessings.text,
    'welcome.parents': invite.blessing, 'welcome.invitation': invite.text,
    'dress.note': details.attire, 'story.title': story.heading, 'story.text': story.text,
    'hospitality.text': details.stay, 'hospitality.contact': details.contact, 'gifts.text': details.gifts,
    'rsvp.title': rsvp.heading, 'rsvp.plusOne': rsvp.subtext, 'footer.note': closing.line
  };
  for (const node of $$('[data-bind]')) readValue(node, bindings[node.dataset.bind]);
  for (const node of $$('[data-copy]')) {
    if (Object.hasOwn(copy, node.dataset.copy)) readValue(node, copy[node.dataset.copy]);
  }
  if (!demo) {
    for (const [key, slot] of Object.entries({
      'festivities.note': 'festivities-note', 'dress.main': 'dress-feature', 'program.note': 'program-note'
    })) {
      const node = $('[data-copy="' + key + '"]');
      readValue(node, config.presentation?.[slot]?.text);
      node.parentElement.hidden = node.hidden;
    }
  }
  const familyNames = $('#family-names');
  familyNames.hidden = !hasContent(invite.brideFamily, invite.groomFamily);
  const familySeparator = $('#family-separator');
  familySeparator.hidden = !invite.brideFamily || !invite.groomFamily;
  $('#welcome-art').hidden = !enabled('welcome') || !hasContent(welcome.text, demo ? welcome.title : '');
  $('#blessings').hidden = !enabled('blessings') || !hasContent(blessings.text, demo ? blessings.invocation : '');
  $('#welcome').hidden = !enabled('invite') || !hasContent(invite.blessing, invite.text, invite.brideFamily, invite.groomFamily, couple.brideFullName, couple.groomFullName);
  $('#countdown').hidden = !dateOn;
  $('#dress-code').hidden = !enabled('dress') || !hasContent(details.attire);
  $('#our-story').hidden = !enabled('story') || !hasContent(story.text);
  $('#hospitality').hidden = !enabled('details') || !hasContent(details.stay, details.contact);
  $('#hospitality-contact').hidden = !hasContent(details.contact);
  $('#gifts').hidden = !enabled('gifts') || !hasContent(details.gifts);
  $('#rsvp').hidden = !enabled('rsvp');
  $('#invitation-footer').hidden = !enabled('closing') || !hasContent(closing.line);
  const replay = $('#replay');
  if (replay) replay.hidden = !enabled('opening') || staticPreview;
  const deadline = $('[data-bind="deadline"]', $('#rsvp'));
  if (deadline?.parentElement) deadline.parentElement.hidden = deadline.hidden;
  const title = [couple.bride, couple.groom].filter(Boolean).join(' & ');
  document.title = title ? title + ' · Embroidered Garden' : 'Embroidered Garden';
  $('#invitation').setAttribute('aria-label', title ? 'Wedding invitation for ' + title : 'Wedding invitation');
  setSealMonogram(couple);
  renderEvents();
  renderTimeline();
  renderPortrait();
  renderCountdown();
  window.EAMusic?.configure(config, { templateId });
  if (!enabled('opening') && opening.state !== 'complete') opening.skip();
  layout.update();
}

const escapeIcs = value => String(value || '').replaceAll('\\', '\\\\').replace(/\r?\n/g, '\\n').replaceAll(',', '\\,').replaceAll(';', '\\;');
const instantIcs = value => new Date(value).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

function foldIcs(line) {
  const output = [];
  const encoder = new TextEncoder();
  let part = '', bytes = 0;
  for (const char of line) {
    const length = encoder.encode(char).length;
    if (bytes + length > 75) { output.push(part); part = ' '; bytes = 1; }
    part += char;
    bytes += length;
  }
  output.push(part);
  return output.join('\r\n');
}

function saveCalendar(event) {
  const start = event.time ? modelLibrary.dateTime(event.date, event.time, event.zone) : null;
  if (event.time && !start) return;
  const duration = Math.max(1, Math.min(1440, Number(event.durationMinutes) || durations[event.ceremony]));
  const day = event.date.replaceAll('-', '');
  const when = start ? [
    'DTSTART:' + instantIcs(start), 'DTEND:' + instantIcs(start.valueOf() + duration * 60000)
  ] : ['DTSTART;VALUE=DATE:' + day];
  const title = [config.couple.bride, config.couple.groom].filter(Boolean).join(' & ');
  const uid = [projectId || 'preview', event.id || event.ceremony, event.date].join('-').replace(/[^a-zA-Z0-9-]/g, '');
  const lines = [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//EverAfter//Embroidered Garden//EN','CALSCALE:GREGORIAN',
    'BEGIN:VEVENT','UID:' + uid + '@everafter','DTSTAMP:' + instantIcs(Date.now()), ...when,
    'SUMMARY:' + escapeIcs(title ? title + ' · ' + event.name : event.name),
    'LOCATION:' + escapeIcs([event.venue, event.address].filter(Boolean).join(', ')),
    'DESCRIPTION:' + escapeIcs(event.desc), 'END:VEVENT','END:VCALENDAR',''
  ];
  const href = URL.createObjectURL(new Blob([lines.map(foldIcs).join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = href;
  link.download = templateId + '-' + event.ceremony + '.ics';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 10000);
}

function updateAttendance() {
  const going = $('input[name="attendance"]:checked')?.value === 'yes';
  for (const id of ['guest-details', 'dietary-wrap', 'transport-wrap', 'functions-wrap']) {
    const group = $('#' + id);
    group.hidden = !going || (id === 'functions-wrap' && !visibleEvents.length);
    for (const field of $$('input, select, textarea', group)) field.disabled = group.hidden;
  }
}

function renderRsvpEvents() {
  const container = $('#rsvp-functions');
  const selected = new Set($$('input:checked', container).map(input => input.value));
  const choices = globalThis.EA_RSVP_EVENTS?.choices(visibleEvents) || visibleEvents;
  container.replaceChildren(...choices.map(event => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'functions';
    input.value = event.id;
    input.checked = selected.has(event.id);
    label.append(input, document.createTextNode(' ' + event.name));
    return label;
  }));
  readValue($('#rsvp-note'), published ? 'Your reply goes privately to the couple.' : 'Preview only. No reply is sent.');
  const submit = $('#rsvp-form button[type="submit"]');
  const label = $('[data-rsvp-submit]', submit) || submit;
  label.textContent = published ? 'Send my reply' : 'Preview reply';
  updateAttendance();
}

async function submitRsvp(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const status = $('#rsvp-status');
  if (sending || !enabled('rsvp') || !form.reportValidity()) return;
  if (!projectId || !published) {
    readValue(status, 'This is a preview. No reply has been sent.');
    return;
  }
  const data = new FormData(form);
  const field = key => String(data.get(key) || '').trim();
  const yes = field('attendance') === 'yes';
  const selected = new Set(data.getAll('functions'));
  const choices = globalThis.EA_RSVP_EVENTS?.choices(visibleEvents) || visibleEvents;
  const dietary = yes ? [field('meal') && 'Meal: ' + field('meal'), field('dietary')].filter(Boolean).join('\n') : '';
  const logistics = yes ? [
    data.has('stay') && 'Accommodation help requested.',
    field('transportation') && 'Transport: ' + field('transportation')
  ] : [];
  const payload = {
    guest_name: field('fullName').slice(0, 120), guest_phone: field('phone').slice(0, 30),
    response: yes ? 'yes' : 'no', headcount: yes ? Math.max(1, Math.min(12, Math.floor(Number(field('guestCount'))) || 1)) : 0,
    events: yes ? choices.filter(item => selected.has(item.id)).map(item => item.name) : [],
    dietary: dietary.slice(0, 500),
    message: [field('message'), ...logistics].filter(Boolean).join('\n').slice(0, 2000)
  };
  if (!payload.guest_name) { readValue(status, 'Please enter your name.'); return; }
  const encoded = JSON.stringify(payload);
  if (encoded !== sentBody || !submissionKey) {
    sentBody = encoded;
    submissionKey = crypto.randomUUID?.() || 'rsvp-' + Date.now() + '-' + Math.random().toString(36).slice(2);
  }
  sending = true;
  const button = $('button[type="submit"]', form);
  button.disabled = true;
  readValue(status, 'Sending your reply…');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const endpoint = String(window.API_BASE || '/wedding-invitations').replace(/\/$/, '');
    const response = await fetch(endpoint + '/api/rsvp/' + encodeURIComponent(projectId), {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionKey },
      signal: controller.signal, body: encoded
    });
    if (!response.ok || !(await response.json()).ok) throw new Error('Reply unconfirmed');
    form.hidden = true;
    readValue(status, '');
    $('#rsvp-success').hidden = false;
    readValue($('#rsvp-thanks'), 'Your reply has been sent to the couple.');
    $('#another-response').focus();
  } catch {
    readValue(status, 'We could not confirm your reply. Please try again.');
  } finally {
    clearTimeout(timeout);
    sending = false;
    button.disabled = false;
  }
}

function notify(type) {
  if (window.parent !== window && location.origin !== 'null') window.parent.postMessage({ type, templateId }, location.origin);
}

function readDraft() {
  const key = params.get('draftKey');
  if (key?.startsWith(model.key + ':draft:') && key.length < 500) {
    for (const store of ['sessionStorage', 'localStorage']) {
      try {
        const value = JSON.parse(window[store].getItem(key) || 'null');
        if (value && typeof value === 'object' && !Array.isArray(value)) return value;
      } catch {}
    }
  }
  return model.createAuthorDraft();
}

function readProject() {
  const project = window.EA_PUBLIC_PROJECT;
  if (!project || project.template_id !== templateId || project.status !== 'published' || !project.id) throw new Error('Invalid invitation');
  const saved = typeof project.config === 'string' ? JSON.parse(project.config) : project.config;
  if (model.validate(saved, { required: true }).length) throw new Error('Invalid details');
  projectId = project.id;
  return saved;
}

function registerPreview() {
  if (!builder) return;
  window.addEventListener('message', event => {
    if (event.source !== parent || event.origin !== location.origin || location.origin === 'null') return;
    const data = event.data;
    if (data?.templateId !== templateId) return;
    if (data.type === 'everafter:keepsake-config' && data.config && typeof data.config === 'object' && !Array.isArray(data.config)) {
      apply(data.config);
      requestAnimationFrame(() => notify('everafter:keepsake-rendered'));
    }
    if (data.type === 'everafter:keepsake-section') {
      const section = model.sections.find(item => item.id === (data.section || data.sectionId));
      const target = section && document.getElementById(section.target);
      if (target && !target.hidden) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  });
}

function launchSceneMotion() {
  const settle = node => node.classList.add('revealed');
  const nodes = $$('[data-reveal]');
  if (staticPreview || reducedMotion.matches || !('IntersectionObserver' in window)) {
    registerReveal = settle;
    nodes.forEach(settle);
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const node = entry.target;
      const settings = JSON.parse(node.dataset.reveal || '{}');
      node.style.setProperty('--duration', (settings.duration || 0.7) + 's');
      node.style.setProperty('--delay', (settings.delay || 0) + 's');
      settle(node);
      observer.unobserve(node);
    }
  }, { threshold: 0.08 });
  document.body.classList.add('motion-ready');
  registerReveal = node => observer.observe(node);
  nodes.forEach(registerReveal);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      observer.disconnect();
      registerReveal = settle;
      $$('[data-reveal]').forEach(settle);
    }
  });
  const pearl = $('#timeline-pearl');
  if (!pearl) return;
  window.addEventListener('scroll', () => {
    if ($('#day-program').hidden || reducedMotion.matches) return;
    const bounds = pearl.parentElement.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (innerHeight * 0.7 - bounds.top) / (bounds.height + innerHeight * 0.1)));
    pearl.style.top = progress * 100 + '%';
  }, { passive: true });
}

async function start() {
  if (!model) throw new Error('Missing invitation model');
  if (document.documentElement.dataset.invitationReady === 'error') return;
  const source = published ? readProject() : demo ? model.defaults : readDraft();
  layout = new InvitationLayout($('#invitation'));
  opening = new GardenOpening($('#intro'));
  watchSealSize();
  const form = $('#rsvp-form');
  form.addEventListener('submit', submitRsvp);
  $$('input[name="attendance"]', form).forEach(node => node.addEventListener('change', updateAttendance));
  $('#another-response').addEventListener('click', () => {
    form.reset();
    form.hidden = false;
    $('#rsvp-success').hidden = true;
    sentBody = '';
    submissionKey = '';
    updateAttendance();
    form.elements.fullName.focus();
  });
  $('#replay')?.addEventListener('click', () => opening.reset());
  registerPreview();
  apply(source);
  launchSceneMotion();
  // The app has started. The guest loader keeps retry available while the
  // curtain textures decode, even if the connection takes over 15 seconds.
  if (window.EA_REQUIRE_OPENING_ARTWORK) clearTimeout(window.__gardenLoadTimeout);
  await opening.ready;
  const marker = $('#timeline-pearl');
  if (marker && opening.cloth.pearlStamp) marker.src = opening.cloth.pearlStamp.toDataURL('image/png');
  if (staticPreview || reducedMotion.matches || params.has('skipIntro') || (builder && params.get('intro') !== '1') || !enabled('opening')) opening.skip();
  clearTimeout(window.__gardenLoadTimeout);
  document.documentElement.classList.remove('garden-pending');
  document.documentElement.dataset.invitationReady = templateId;
  document.dispatchEvent(new Event('everafter:embroidered-config'));
  if (published) window.EA_PUBLIC_RENDER_READY?.();
  notify('everafter:keepsake-ready');
  notify('everafter:keepsake-rendered');
  setInterval(renderCountdown, 1000);
}

start().catch(() => {
  clearTimeout(window.__gardenLoadTimeout);
  document.documentElement.classList.remove('garden-pending', 'opening-locked');
  document.documentElement.dataset.invitationReady = 'error';
  const message = document.createElement('p');
  message.setAttribute('role', 'alert');
  message.textContent = 'This invitation could not be opened. Please refresh or check the link with the couple.';
  document.body.replaceChildren(message);
  if (published) window.EA_PUBLIC_RENDER_FAILED?.();
});
