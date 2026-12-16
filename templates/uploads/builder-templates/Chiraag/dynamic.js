// Render into a fresh copy of the invitation before its material controllers start.
// The shared editor styles the same nodes that the guest reads.
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function node(tag, text = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function mediaPath(value) {
  const src = window.WeddingKeepsakeModel.image(value);
  if (!src) return '';
  return /^\/(?:api|uploads)\//.test(src) ? window.EA_APP?.path(src) || src : src;
}

function displayTime(time) {
  if (!window.WeddingKeepsakeModel.validTime(time)) return '';
  const [hours, minutes] = time.split(':');
  return (Number(hours) % 12 || 12) + ':' + minutes + (Number(hours) < 12 ? ' AM' : ' PM');
}

const timestamp = date => date.toISOString().split('.')[0].replace(/[-:]/g, '') + 'Z';
const escapeText = value => value.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/[,;]/g, '\\$&');

// RFC 5545 folds at 75 UTF-8 octets. Keep each Unicode code point intact.
function fold(line) {
  let bytes = 0, result = '';
  for (const character of line) {
    const code = character.codePointAt(0);
    const width = code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4;
    if (bytes + width > 75) {
      result += '\r\n ';
      bytes = 1;
    }
    result += character;
    bytes += width;
  }
  return result;
}

function calendarData(event, couple) {
  const start = window.WeddingKeepsakeModel.dateTime(event.date, event.time, couple.timezone);
  if (!start) return null;
  const requested = Number(event.durationMinutes);
  const minutes = Number.isInteger(requested) && requested > 0 && requested <= 1440 ? requested : 120;
  const end = new Date(start.getTime() + minutes * 60000);
  const names = [couple.bride, couple.groom].filter(Boolean).join(' and ');
  const title = [names, event.name].filter(Boolean).join(' - ');
  const address = [event.venue, event.address].filter(Boolean).join(', ');
  const description = [event.desc, event.dress, event.mapsLink].filter(Boolean).join('\n');
  const uid = [window.EA_PUBLIC_PROJECT?.id || names, event.id, event.date].join('-');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Chiraag//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', 'UID:' + escapeText(uid) + '@everafter.makebiodata.shop',
    'DTSTAMP:' + timestamp(new Date()), 'DTSTART:' + timestamp(start), 'DTEND:' + timestamp(end),
    'SUMMARY:' + escapeText(title), 'LOCATION:' + escapeText(address), 'DESCRIPTION:' + escapeText(description),
    'END:VEVENT', 'END:VCALENDAR', ''
  ];
  const body = lines.map(fold).join('\r\n');
  // Encoding via URLSearchParams also handles an incomplete surrogate during a
  // live text edit. Unlike a Blob URL this link needs no revocation on re-render.
  const encoded = new URLSearchParams([['', body]]).toString().slice(1).replace(/\+/g, '%20');
  return {
    href: 'data:text/calendar;charset=utf-8,' + encoded,
    filename: (title.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').slice(0, 64) || 'Wedding') + '.ics'
  };
}

function download(link, data) {
  link.hidden = !data;
  if (data) {
    link.href = data.href;
    link.download = data.filename;
  } else {
    link.removeAttribute('href');
    link.removeAttribute('download');
  }
}

function bindEvent(element, field, event, index, text) {
  if (text !== undefined) {
    element.textContent = text;
    element.hidden = !text;
  }
  element.dataset.eaEventIndex = String(index);
  element.dataset.eaEventField = field;
  element.dataset.eaEventKey = event.id;
  if (field === 'name') {
    element.dataset.eaEventId = event.id;
    element.dataset.eaEventName = String(index);
  }
  return element;
}

function renderDate({couple, venue}, {enabled}) {
  const data = enabled('date') && calendarData({
    id: 'wedding-day', name: couple.ceremony || 'Wedding',
    date: couple.date, time: couple.time,
    venue: enabled('venue') ? venue.name : '',
    address: enabled('venue') ? (venue.address || venue.city) : '',
    mapsLink: enabled('venue') ? venue.mapsLink : ''
  }, couple);
  download($('#our-day [data-save-event]'), data);
}

function renderPanel(template, event, index, anchor, couple, demo) {
  const card = template.cloneNode(true);
  const bind = (el, field, text) => bindEvent(el, field, event, index, text);
  card.dataset.eventId = event.id;
  card.dataset.artwork = template.id;
  card.id = anchor;
  const name = bind($('.cl-vellum h3', card), 'name', event.name);
  name.id = 'cl-' + anchor + '-name';
  card.setAttribute('aria-labelledby', name.id);

  // Keep the original crown, palette and hinged shutters of the chosen panel.
  const mark = $('.cl-occasion-art', card);
  const src = mediaPath(event.image);
  if (src) {
    const image = node('img');
    image.className = 'cl-occasion-art';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = event.name;
    image.src = src;
    mark.replaceWith(bind(image, 'photo'));
  } else {
    bind(mark, 'photo');
  }

  const when = $('.cl-vellum time', card);
  const { formatDay } = window.WeddingKeepsakeModel;
  const date = [formatDay(event.date, { weekday: 'long' }), formatDay(event.date, { day: 'numeric', month: 'long' })]
    .filter(Boolean).join(', ');
  const day = bind(node('bdi'), 'date', date);
  const hour = bind(node('span'), 'time', event.timeWording || displayTime(event.time));
  when.replaceChildren(day, ' ', hour);
  when.hidden = day.hidden && hour.hidden;
  when.dateTime = [day.hidden ? '' : event.date, hour.hidden ? '' : event.time].filter(Boolean).join('T');

  const venue = $('.cl-vellum p', card);
  venue.replaceChildren(bind(node('bdi'), 'venue', event.venue), ' ', bind(node('small'), 'address', event.address));
  venue.hidden = !event.venue && !event.address;
  const description = bind(node('p'), 'description', event.desc);
  const dress = bind(node('p'), 'dress', event.dress);
  description.className = 'cl-event-description';
  dress.className = 'cl-event-dress';

  const save = bind($('[data-save-event]', card), 'calendarLabel');
  save.dataset.saveEvent = event.id;
  save.setAttribute('aria-label', 'Add ' + event.name + ' to calendar');
  download(save, calendarData(event, couple));
  const query = [event.venue, event.address].filter(Boolean).join(', ');
  const mapUrl = window.WeddingKeepsakeModel.safeUrl(event.mapsLink)
    || (!demo && query ? 'https://www.google.com/maps/search/?' + new URLSearchParams({ api:'1', query }) : '');
  const map = bind(node('a'), 'mapLabel', 'Get directions');
  map.className = 'cl-event-map';
  map.target = '_blank';
  map.rel = 'noopener noreferrer';
  map.hidden = !mapUrl;
  if (mapUrl) map.href = mapUrl;
  save.before(description, dress, map);
  return card;
}

function renderEvents({events, couple}, {enabled, demo}) {
  const section = $('#celebrations');
  const rail = $('.cl-program-rail', section);
  const originals = $$('.cl-mount', rail);
  const artwork = new Map(originals.map(card => [card.id, card]));
  rail.replaceChildren();
  if (enabled('events')) {
    events.forEach((event, index) => {
      if (!event.name) return;
      const template = artwork.get(event.artwork) || originals[rail.childElementCount % originals.length];
      let anchor = artwork.has(event.id) ? event.id : 'celebration-' + event.id.replace(/[^a-zA-Z0-9_-]/g, '-');
      while (document.getElementById(anchor) || document.getElementById('cl-' + anchor + '-name')) anchor += '-next';
      rail.append(renderPanel(template, event, index, anchor, couple, demo));
    });
  }
  section.hidden = !rail.childElementCount;
}

function renderPhotos({photos}, {enabled}) {
  const section = $('#moments');
  const album = $('.ck-prints', section);
  const originals = $$('.ck-print', album);
  album.replaceChildren();
  if (enabled('photos')) {
    photos.forEach((photo, index) => {
      const src = mediaPath(photo.src);
      if (!src) return;
      // Blank upload slots must not shift the linked caption and crop controls.
      const at = album.childElementCount;
      const mount = originals[at % originals.length].cloneNode(true);
      const link = $('[data-enlarge]', mount);
      const image = $('img', link);
      const caption = $('figcaption', mount);
      mount.dataset.ckPhoto = String(index + 1);
      image.alt = photo.label || photo.caption || 'Photograph ' + (at + 1);
      image.src = link.href = src;
      if (caption.textContent !== photo.caption) caption.textContent = photo.caption;
      caption.hidden = !photo.caption;
      link.setAttribute('aria-label', 'Enlarge ' + (photo.caption || image.alt));
      album.append(mount);
    });
  }
  section.hidden = !album.childElementCount;
}

export function renderDynamic(config, context) {
  renderDate(config, context);
  renderEvents(config, context);
  renderPhotos(config, context);
}
