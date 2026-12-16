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
  return (Number(hours) % 12 || 12) + ':' + minutes + (Number(hours) < 12 ? ' am' : ' pm');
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
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Pankhi//EN', 'CALSCALE:GREGORIAN',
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
  const link = $('.prf-calendar-link');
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
  // Clone the whole folio. Each illustration travels with its dyed cloth,
  // hinges and light sweep when the author reorders the celebrations.
  const panel = template.cloneNode(true);
  const bind = (element, field, text) => bindEvent(element, field, event, index, text);
  panel.dataset.eventId = event.id;
  panel.dataset.artwork = artwork;
  const reading = $('.pg-reading', panel);
  const name = bind($('h3', reading), 'name', event.name);
  name.id = 'pg-occasion-' + index;
  panel.setAttribute('aria-labelledby', name.id);
  const { formatDay, dateTime, safeUrl } = window.WeddingKeepsakeModel;
  const stamp = $('time', reading);
  const day = bind(node('span'), 'date', formatDay(event.date, { day: 'numeric', month: 'long' }));
  day.className = 'pg-day';
  const hour = bind(node('span'), 'time', event.timeWording || displayTime(event.time));
  hour.className = 'pg-hour';
  const dot = $('span', stamp);
  dot.hidden = day.hidden || hour.hidden;
  stamp.replaceChildren(day, ' ', dot, ' ', hour);
  stamp.hidden = day.hidden && hour.hidden;
  const start = dateTime(event.date, event.time, couple.timezone);
  stamp.dateTime = start ? start.toISOString() : event.date || event.time;
  bind($('p', reading), 'venue', event.venue);
  const illustration = bind($('.pg-embroidery', panel), 'photo');
  const src = mediaPath(event.image);
  if (src) {
    illustration.src = src;
    illustration.alt = event.name;
    illustration.dataset.photo = '';
    illustration.decoding = 'async';
  }
  const save = bind($('.pg-save', reading), 'calendarLabel');
  save.dataset.saveEvent = event.id;
  save.setAttribute('aria-label', 'Save ' + event.name + ' to your calendar');
  download(save, calendarData({ ...event, address: event.address || city }, couple));
  if (!demo) {
    // Project only the moving cloth. A perspective transform around an entire
    // long schedule card can break link hit testing far below its top edge.
    const folds = node('div');
    folds.className = 'pg-folds';
    folds.append(...$$('.pg-lid', panel));
    $('.pg-folio', panel).append(folds);
    const address = bind(node('div'), 'address', event.address);
    const description = bind(node('div'), 'description', event.desc);
    const dress = bind(node('div'), 'dress', event.dress);
    const links = node('div');
    links.className = 'pg-actions';
    const map = bind(node('a'), 'mapLabel', 'Get directions');
    map.className = 'pg-event-map';
    const query = [event.venue, event.address || (event.venue && city)].filter(Boolean).join(', ');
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
  const list = $('.pg-events', section);
  const designs = new Map([
    ['mehndi', $('.pg-mehndi', list)], ['jaggo', $('.pg-jaggo', list)],
    ['anand', $('.pg-anand', list)], ['reception', $('.pg-orchard', list)]
  ]);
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
  const line = $('.pg-chapter p', section);
  const separator = $('span', line);
  separator.hidden = !city || !dates;
  line.replaceChildren(dates, ' ', separator, ' ', city);
  line.hidden = !dates && !city;
  const note = $('.pg-programme-note', section);
  note.textContent = details.programmeNote;
  note.hidden = !note.textContent;
}

function createViewer(section) {
  const dialog = node('dialog');
  dialog.id = 'pg-viewer';
  dialog.setAttribute('aria-labelledby', 'pg-view-caption');
  const close = node('button', '×');
  close.type = 'button';
  close.className = 'pf-close';
  close.setAttribute('aria-label', 'Close photograph');
  const figure = node('figure');
  const image = node('img');
  const caption = node('figcaption');
  caption.id = 'pg-view-caption';
  figure.append(image, caption);
  dialog.append(close, figure);
  section.append(dialog);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => image.removeAttribute('src'));
  section.addEventListener('click', event => {
    const link = event.target.closest('a[data-enlarge]');
    if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    const thumb = $('img', link);
    image.src = thumb.currentSrc || thumb.src;
    image.alt = thumb.alt;
    caption.textContent = $('figcaption', link.closest('figure')).textContent || image.alt;
    dialog.showModal();
  });
}

function renderPhotos({ photos }, { enabled }) {
  const section = $('#moments');
  const album = $('.pg-album-pages', section);
  const originals = $$('.pg-print', album);
  album.replaceChildren();
  if (enabled('photos')) {
    photos.forEach((photo, index) => {
      const src = mediaPath(photo.src);
      if (!src) return;
      const at = album.childElementCount;
      const print = originals[at % originals.length].cloneNode(true);
      const image = $('img', print);
      const caption = $('figcaption', print);
      print.dataset.pgPhoto = String(index + 1);
      const link = node('a');
      link.dataset.enlarge = '';
      image.alt = photo.label || photo.caption || 'Photograph ' + (at + 1);
      image.src = link.href = src;
      image.replaceWith(link);
      link.append(image);
      caption.textContent = photo.caption;
      caption.hidden = !photo.caption;
      link.setAttribute('aria-label', 'Enlarge ' + (photo.caption || image.alt));
      album.append(print);
    });
  }
  section.hidden = !album.childElementCount;
  if (!section.hidden) createViewer(section);
}

export function renderDynamic(config, context) {
  renderDate(config, context);
  renderEvents(config, context);
  renderPhotos(config, context);
}
