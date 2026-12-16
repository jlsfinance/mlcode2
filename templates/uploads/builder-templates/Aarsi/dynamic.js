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
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Aarsi//EN', 'CALSCALE:GREGORIAN',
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
  const link = $('.af-calendar-link');
  link.dataset.saveEvent = 'wedding-day';
  download(link, data);
}

function zoneLabel(zone) {
  if (!window.WeddingKeepsakeModel.validZone(zone)) return '';
  if (zone === 'Asia/Kolkata' || zone === 'Asia/Calcutta') return 'IST';
  return /^[+-]/.test(zone) ? 'UTC' + zone : zone.replaceAll('_', ' ');
}

// Set the range from valid, named occasions. Preserve the authored leaf order.
function programmeDates(events) {
  const { validDay, formatDay } = window.WeddingKeepsakeModel;
  const days = [...new Set(events.map(event => event.date).filter(validDay))].sort();
  if (!days.length) return ['', ''];
  const first = days[0], last = days.at(-1);
  const options = { day: 'numeric', month: 'long' };
  if (first.slice(0, 4) !== last.slice(0, 4)) options.year = 'numeric';
  const end = formatDay(last, options);
  if (first === last) return [end, end];
  const sameMonth = first.slice(0, 7) === last.slice(0, 7);
  const start = sameMonth ? String(Number(first.slice(8))) : formatDay(first, options);
  const range = start + (sameMonth ? '–' : ' – ') + end;
  return [range, days.length === 2 ? start + ' & ' + end : range];
}

function renderLeaf(template, event, index, page, couple, demo) {
  const leaf = template.cloneNode(true);
  const bind = (el, field, text) => bindEvent(el, field, event, index, text);
  leaf.dataset.eventId = event.id;
  leaf.dataset.artwork = $('.ap-engraving', leaf).dataset.etch;
  leaf.dataset.page = String(page);

  const face = $('.ap-page-face', leaf);
  const name = bind($('h3', face), 'name', event.name);
  name.id = 'ap-occasion-' + page;
  leaf.setAttribute('aria-labelledby', name.id);
  const { formatDay, dateTime, safeUrl } = window.WeddingKeepsakeModel;
  const date = [formatDay(event.date, { weekday: 'long' }), formatDay(event.date, { day: 'numeric', month: 'long' })]
    .filter(Boolean).join(', ');
  bind($('.ap-day', face), 'date', date);
  const hour = bind($('time', face), 'time', event.timeWording || displayTime(event.time));
  const start = dateTime(event.date, event.time, couple.timezone);
  hour.dateTime = start ? start.toISOString() : hour.textContent ? event.time : '';
  hour.parentNode.hidden = hour.hidden;
  bind($('.ap-line', face), 'description', event.desc);

  const mark = $('.ap-engraving', face);
  const src = mediaPath(event.image);
  if (src) {
    const photo = node('img');
    photo.className = 'ap-engraving';
    photo.loading = 'lazy';
    photo.decoding = 'async';
    photo.alt = event.name;
    photo.src = src;
    mark.replaceWith(bind(photo, 'photo'));
  } else {
    bind(mark, 'photo');
  }

  // The original demonstration has only the main wedding download. Calendar
  // and directions actions are available for each authored celebration.
  if (!demo) {
    const reading = node('div');
    reading.className = 'ap-reading';
    reading.append(...face.children);
    face.append(reading);
    const venue = bind(node('strong'), 'venue', event.venue);
    const address = bind(node('span'), 'address', event.address);
    const dress = bind(node('p'), 'dress', event.dress);
    const links = node('div');
    links.className = 'ap-links';
    const query = [event.venue, event.address].filter(Boolean).join(', ');
    const url = safeUrl(event.mapsLink) ||
      (query ? 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: '1', query }) : '');
    const map = bind(node('a'), 'mapLabel', 'Get directions');
    map.className = 'ap-event-map';
    map.hidden = !url;
    if (url) map.href = url;
    map.rel = 'noopener noreferrer';
    map.target = '_blank';
    const save = bind(node('a'), 'calendarLabel', 'Add to calendar');
    save.dataset.saveEvent = event.id;
    download(save, calendarData(event, couple));
    links.append(map, save);
    links.hidden = save.hidden && map.hidden;
    reading.append(venue, address, dress, links);
  }
  return leaf;
}

function renderAgenda(leaves, events, zone, city) {
  const agenda = $('.ac-agenda');
  agenda.replaceChildren();
  agenda.hidden = !events.length;
  agenda.setAttribute('aria-label', ['Celebration times', city, zone].filter(Boolean).join(', '));
  let previous, group;
  events.forEach(({ date, name }, page) => {
    if (!group || previous !== date) {
      previous = date;
      group = node('div');
      const day = window.WeddingKeepsakeModel.formatDay(date, { weekday: 'short', day: 'numeric', month: 'short' });
      group.append(node('dt', [day, zone].filter(Boolean).join(' · ')));
      agenda.append(group);
    }
    const detail = node('dd', name);
    const time = $('time', leaves[page]);
    // Agenda labels follow the same event values, without duplicating layer IDs.
    if (!time.hidden) {
      const stamp = node('time', time.textContent);
      stamp.dateTime = time.dateTime;
      detail.append(' ', stamp);
    }
    group.append(detail);
  });
}

function renderEvents({ events, venue, couple }, { enabled, demo }) {
  const section = $('#celebrations');
  const rail = $('.ap-leaves', section);
  const artwork = new Map($$('.ap-leaf', rail).map(el => [$('.ap-engraving', el).dataset.etch, el]));
  const visible = [];
  rail.replaceChildren();
  if (enabled('events')) {
    events.forEach((event, index) => {
      if (!event.name) return;
      const template = artwork.get(event.artwork) || artwork.get('mehndi');
      rail.append(renderLeaf(template, event, index, visible.length, couple, demo));
      visible.push(event);
    });
  }
  section.hidden = !visible.length;
  const zone = zoneLabel(couple.timezone);
  const city = enabled('venue') ? venue.city : '';
  const [dates, coverDates] = programmeDates(visible);
  const line = $('.ap-overline', section);
  line.textContent = [city, dates, zone].filter(Boolean).join(' · ');
  line.hidden = !line.textContent;
  $('.ap-cover-date', section).textContent = coverDates;
  $('.ap-cover-rule', section).hidden = !coverDates;
  renderAgenda(rail.children, visible, zone, city);
}

function createViewer(section) {
  const dialog = node('dialog');
  dialog.id = 'ap-viewer';
  dialog.setAttribute('aria-labelledby', 'ap-view-caption');
  const close = node('button', '×');
  close.type = 'button';
  close.className = 'ac-close';
  close.setAttribute('aria-label', 'Close photograph');
  const figure = node('figure');
  const image = node('img');
  const caption = node('figcaption');
  caption.id = 'ap-view-caption';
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
  const album = $('.ap-prints', section);
  const originals = $$('.ap-print', album);
  album.replaceChildren();
  if (enabled('photos')) {
    photos.forEach((photo, index) => {
      const src = mediaPath(photo.src);
      if (!src) return;
      const at = album.childElementCount;
      const print = originals[at % originals.length].cloneNode(true);
      const image = $('img', print);
      const caption = $('figcaption', print);
      print.dataset.apPhoto = String(index + 1);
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
