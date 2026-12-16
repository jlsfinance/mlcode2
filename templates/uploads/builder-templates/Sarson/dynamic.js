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
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Sarson//EN', 'CALSCALE:GREGORIAN',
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
    address: enabled('venue') ? (venue.address || [venue.city, venue.state].filter(Boolean).join(', ')) : '',
    mapsLink: enabled('venue') ? venue.mapsLink : ''
  }, couple);
  const link = $('.sa-date-download');
  link.dataset.saveEvent = 'wedding-day';
  download(link, data);
}

// Set the range from valid, named occasions. Preserve the authored panel order.
function programmeDates(events) {
  const { validDay, formatDay } = window.WeddingKeepsakeModel;
  const days = [...new Set(events.map(event => event.date).filter(validDay))].sort();
  if (!days.length) return '';
  const first = days[0], last = days.at(-1);
  const options = { day: 'numeric', month: 'long' };
  if (first.slice(0, 4) !== last.slice(0, 4)) options.year = 'numeric';
  const end = formatDay(last, options);
  if (first === last) return end;
  const sameMonth = first.slice(0, 7) === last.slice(0, 7);
  const start = sameMonth ? String(Number(first.slice(8))) : formatDay(first, options);
  const range = start + (sameMonth ? '–' : ' – ') + end;
  return days.length === 2 ? start + ' & ' + end : range;
}

function renderPanel(template, artwork, event, index, couple, city, demo) {
  // Each cloth has its own seam, fold direction and emblem. Clone the entire
  // track so that the scroll controller can measure its actual reading height.
  const panel = template.cloneNode(true);
  panel.dataset.eventId = event.id;
  panel.dataset.artwork = artwork;
  const bind = (element, field, text) => bindEvent(element, field, event, index, text);
  const reading = $('.sa-rasam-reading', panel);
  const name = bind($('h3', reading), 'name', event.name);
  name.id = 'sa-event-' + index;
  $('.sa-rasam', panel).setAttribute('aria-labelledby', name.id);

  const { formatDay, dateTime, safeUrl } = window.WeddingKeepsakeModel;
  const stamp = $('time', reading);
  const day = bind(node('span'), 'date', formatDay(event.date, { day: 'numeric', month: 'long' }));
  const hour = bind(node('span'), 'time', event.timeWording || displayTime(event.time));
  const dot = node('span', '·');
  dot.setAttribute('aria-hidden', 'true');
  dot.hidden = day.hidden || hour.hidden;
  stamp.replaceChildren(day, ' ', dot, ' ', hour);
  stamp.hidden = day.hidden && hour.hidden;
  const start = dateTime(event.date, event.time, couple.timezone);
  stamp.dateTime = start ? start.toISOString() : event.date || event.time;

  bind($('p', reading), 'venue', event.venue);
  const image = bind($('.sa-rasam-emblem', reading), 'photo');
  const src = mediaPath(event.image);
  if (src) {
    image.src = src;
    image.alt = event.name;
    image.dataset.photo = '';
    image.decoding = 'async';
  }
  const venue = event.venue.replace(/\s*\n\s*/g, ' ');
  const suffix = venue.endsWith(', ' + city) ? '' : city;
  const save = bind($('a', reading), 'calendarLabel');
  save.dataset.saveEvent = event.id;
  save.setAttribute('aria-label', 'Save ' + event.name + ' to your calendar');
  download(save, calendarData({ ...event, venue, address: event.address || suffix }, couple));

  if (!demo) {
    const address = bind(node('div'), 'address', event.address);
    const description = bind(node('div'), 'description', event.desc);
    const dress = bind(node('div'), 'dress', event.dress);
    const links = node('div');
    links.className = 'sa-event-actions';
    const map = bind(node('a'), 'mapLabel', 'Get directions');
    map.className = 'sa-event-map';
    const query = [venue, event.address || (venue && suffix)].filter(Boolean).join(', ');
    const url = safeUrl(event.mapsLink) ||
      (query ? 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: '1', query }) : '');
    map.hidden = !url;
    if (url) map.href = url;
    map.target = '_blank';
    map.rel = 'noopener noreferrer';
    links.append(map, save);
    links.hidden = map.hidden && save.hidden;
    reading.append(address, description, dress, links);
  }
  return panel;
}

function renderEvents({ events, venue, couple, details }, { enabled, demo }) {
  const section = $('#celebrations');
  const list = $('.sa-rasams', section);
  const designs = new Map(['mehndi', 'jaggo', 'anand', 'reception'].map(key =>
    [key, $('.sa-' + key, list).closest('.sa-event-run')]));
  const keys = [...designs.keys()];
  const visible = [];
  list.replaceChildren();
  const city = enabled('venue') ? venue.city : '';
  if (enabled('events')) {
    events.forEach((event, index) => {
      if (!event.name) return;
      const artwork = designs.has(event.artwork) ? event.artwork : keys[index % keys.length];
      list.append(renderPanel(designs.get(artwork), artwork, event, index, couple, city, demo));
      visible.push(event);
    });
  }
  section.hidden = !visible.length;
  const dates = programmeDates(visible);
  const line = $('.sa-programme-heading p', section);
  const separator = $('span', line);
  separator.hidden = !city || !dates;
  line.replaceChildren(dates, ' ', separator, ' ', city);
  line.hidden = !dates && !city;
  const note = $('.sa-programme-note', section);
  note.textContent = details.programmeNote;
  note.hidden = !note.textContent;
}

function renderPhotos({ photos }, { enabled, demo }) {
  const section = $('#keepsakes');
  const album = $('.sa-keepsake-leaves', section);
  const originals = $$('.sa-keepsake-track', album);
  album.replaceChildren();
  if (enabled('photos')) {
    photos.forEach((photo, index) => {
      const src = mediaPath(photo.src);
      if (!src) return;
      const at = album.childElementCount;
      const track = originals[at % originals.length].cloneNode(true);
      const print = $('.sa-keepsake', track);
      const image = $('img', print);
      const caption = $('figcaption', print);
      const label = $('span', caption);
      const line = $('strong', caption);
      print.dataset.saPhoto = String(index + 1);
      if (!demo) image.alt = photo.label || photo.caption || 'Photograph ' + (at + 1);
      image.src = src;
      label.textContent = photo.label;
      line.textContent = photo.caption;
      label.hidden = !photo.label;
      line.hidden = !photo.caption;
      caption.hidden = label.hidden && line.hidden;
      album.append(track);
    });
  }
  section.hidden = !album.childElementCount;
  section.toggleAttribute('data-multiple-rows', album.childElementCount > originals.length);
}

export function renderDynamic(config, context) {
  renderDate(config, context);
  renderEvents(config, context);
  renderPhotos(config, context);
}
