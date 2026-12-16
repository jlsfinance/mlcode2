// Render into a fresh copy of the invitation before its material controllers start.
// The shared editor styles the same nodes that the guest reads.
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const dayOptions = { day: 'numeric', month: 'long', year: 'numeric' };
const countWords = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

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
  const minutes = Number(event.durationMinutes) || 90;
  const end = new Date(start.getTime() + minutes * 60000);
  const names = [couple.bride, couple.groom].filter(Boolean).join(' and ');
  const title = [names, event.name].filter(Boolean).join(' - ');
  const address = [event.venue, event.address].filter(Boolean).join(', ');
  const description = [event.desc, event.dress, event.mapsLink].filter(Boolean).join('\n');
  const dates = timestamp(start) + '/' + timestamp(end);
  const google = new URLSearchParams({ action:'TEMPLATE', text:title, dates, location:address, details:description });
  if (!/^[+-]/.test(couple.timezone)) google.set('ctz', couple.timezone);

  const uid = [window.EA_PUBLIC_PROJECT?.id || names, event.id, event.date].join('-');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Rang Mahal//EN', 'CALSCALE:GREGORIAN',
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
    google: 'https://calendar.google.com/calendar/render?' + google,
    href: 'data:text/calendar;charset=utf-8,' + encoded,
    filename: (title.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').slice(0, 64) || 'Wedding') + '.ics',
    start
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

function renderDateCalendar(config, enabled) {
  const { couple, venue } = config;
  const data = enabled('date') && calendarData({
    id: 'wedding-day', name: couple.ceremony || 'Wedding',
    date: couple.date, time: couple.time,
    venue: enabled('venue') ? venue.name : '',
    address: enabled('venue') ? (venue.address || venue.city) : ''
  }, couple);
  $('.date-actions').hidden = !data;
  download($('.date-download'), data);
  const google = $('.date-google');
  if (data) google.href = data.google;
  else google.removeAttribute('href');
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

function renderCard(template, event, index, anchor, couple, demo) {
  const card = template.cloneNode(true);
  const bind = (selector, field, text) => bindEvent($(selector, card), field, event, index, text);
  const name = bind('.occasion-heading h3', 'name', event.name);
  name.id = anchor + '-title';
  card.id = anchor;
  card.dataset.eventId = event.id;
  card.setAttribute('aria-labelledby', name.id);
  bind('.occasion-kicker', 'description', event.desc);
  bind('.occasion-note', 'dress', event.dress);

  const image = bind('.occasion-motif img', 'photo');
  const photo = mediaPath(event.image);
  if (photo) {
    image.src = photo;
    image.alt = event.name;
    image.parentElement.removeAttribute('aria-hidden');
  }
  const calendar = calendarData(event, couple);
  const day = window.WeddingKeepsakeModel.formatDay(event.date, { day:'numeric', month:'long' }).toUpperCase();
  const hour = event.timeWording || displayTime(event.time);
  const when = $('.occasion-datetime time', card);
  const dot = node('span', '·');
  dot.setAttribute('aria-hidden', 'true');
  dot.hidden = !(day && hour);
  when.replaceChildren(
    bindEvent(node('bdi'), 'date', event, index, day),
    ' ', dot, ' ',
    bindEvent(node('bdi'), 'time', event, index, hour)
  );
  when.parentElement.hidden = !day && !hour;
  when.removeAttribute('datetime');
  if (day || hour) when.dateTime = calendar ? calendar.start.toISOString() : day ? event.date : event.time;

  const venue = $('.occasion-venue', card);
  venue.replaceChildren(
    bindEvent(node('bdi'), 'venue', event, index, event.venue),
    bindEvent(node('span'), 'address', event, index, event.address)
  );
  venue.hidden = !event.venue && !event.address;

  const save = $('.occasion-calendar', card);
  const label = bindEvent(node('span'), 'calendarLabel', event, index, 'Save this occasion');
  save.replaceChildren($('svg', save), label);
  save.dataset.calendar = event.id;
  save.setAttribute('aria-label', 'Save ' + event.name + ' to your calendar');
  download(save, calendar);

  const query = [event.venue, event.address].filter(Boolean).join(', ');
  const mapUrl = window.WeddingKeepsakeModel.safeUrl(event.mapsLink)
    || (!demo && query ? 'https://www.google.com/maps/search/?' + new URLSearchParams({api:'1',query}) : '');
  const map = node('a');
  map.className = 'occasion-map';
  map.dataset.occasionInk = '';
  map.dataset.delay = '1490';
  map.target = '_blank';
  map.rel = 'noopener noreferrer';
  map.hidden = !mapUrl;
  if (mapUrl) map.href = mapUrl;
  map.append(bindEvent(node('span'), 'mapLabel', event, index, 'Get directions'));
  save.before(map);
  return card;
}

function renderEvents(config, {enabled, demo}) {
  const section = $('#celebrations');
  const guide = $('#guide a[href="#celebrations"]');
  const cards = $$('.occasion-scene', section);
  const byCeremony = new Map(cards.map(card => [card.dataset.occasion, card]));
  const dayPattern = $('.occasion-day', section);
  const heading = $('.occasion-day-label', dayPattern);
  const slots = config.events.map((event, index) => ({event, index})).filter(({event}) => event.name);
  const show = enabled('events') && slots.length > 0;
  for (const item of $$('#guide nav a')) {
    if (byCeremony.has(item.getAttribute('href').slice(1))) item.remove();
  }
  for (const day of $$('.occasion-day', section)) day.remove();
  section.hidden = !show;
  if (guide) guide.hidden = !show;
  const total = $('.occasion-total', section);
  if (total) total.textContent = countWords[slots.length] + (slots.length === 1 ? ' celebration.' : ' celebrations.');
  if (!show) return;

  // Keep the authored order. Adjacent celebrations on the same date share
  // their heading, which follows the first card in that group after reordering.
  const days = document.createDocumentFragment();
  const links = document.createDocumentFragment();
  const anchors = new Set();
  let previous, pair;
  for (const {event, index} of slots) {
    if (!pair || previous !== event.date) {
      const day = dayPattern.cloneNode(false);
      day.removeAttribute('aria-labelledby');
      if (window.WeddingKeepsakeModel.validDay(event.date)) {
        const title = heading.cloneNode(true);
        title.id = 'occasion-day-' + index;
        const format = options => window.WeddingKeepsakeModel.formatDay(event.date, options);
        bindEvent($('span', title), 'dayWeekday', event, index, format({weekday:'long'}));
        bindEvent($('time', title), 'dayDate', event, index, format(dayOptions)).dateTime = event.date;
        day.setAttribute('aria-labelledby', title.id);
        day.append(title);
      }
      pair = node('div');
      pair.className = 'occasion-pair';
      day.append(pair);
      days.append(day);
      previous = event.date;
    }
    const template = byCeremony.get(event.ceremony) || cards[index % cards.length];
    let anchor = byCeremony.has(event.id) ? event.id : 'celebration-' + event.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    while (anchors.has(anchor) || anchors.has(anchor + '-title') || document.getElementById(anchor)
        || document.getElementById(anchor + '-title')) anchor += '-next';
    anchors.add(anchor);
    anchors.add(anchor + '-title');
    const card = renderCard(template, event, index, anchor, config.couple, demo);
    pair.append(card);
    const link = node('a', event.name);
    link.href = '#' + anchor;
    link.dataset.eventId = event.id;
    links.append(link);
  }
  $('.occasion-closing', section).before(days);
  guide?.after(links);
}

function renderPhotos(config, { enabled }) {
  const section = $('#memories');
  const guide = $('#guide a[href="#memories"]');
  const deck = $('.memory-deck', section);
  const strip = $('.memory-thumbnails', section);
  const slidePattern = $('[data-memory-slide]', deck);
  const thumbPattern = $('[data-memory-select]', strip);
  const photos = config.photos.map((photo, index) => ({ ...photo, index, src: mediaPath(photo.src) })).filter(photo => photo.src);
  const show = enabled('photos') && photos.length > 0;
  section.hidden = !show;
  if (guide) guide.hidden = !show;
  deck.replaceChildren();
  strip.replaceChildren();
  strip.classList.toggle('many-photos', photos.length > 3);
  $('[data-memory-position]', section).textContent = show ? '1 / ' + photos.length : '';
  $('[data-memory-lightbox-position]').textContent = '';
  $('#photo-dialog nav').hidden = photos.length < 2;
  $('.memory-navigation', section).hidden = photos.length < 2;
  if (!show) return;

  for (const [at, photo] of photos.entries()) {
    const slide = slidePattern.cloneNode(true);
    const thumb = thumbPattern.cloneNode(true);
    const description = photo.caption || photo.label || 'Photograph ' + (at + 1);
    // Use original editor positions for bindings even when blank upload rows
    // are omitted from the visible album.
    slide.dataset.rangPhoto = String(photo.index + 1);
    slide.setAttribute('aria-label', 'Enlarge photograph ' + (at + 1) + '. ' + description);
    const caption = $('figcaption', slide);
    $('small', caption).textContent = photo.label || '';
    $('span', caption).textContent = photo.caption || '';
    const image = $('img', slide);
    image.alt = description;
    image.src = photo.src;
    thumb.dataset.memorySelect = String(at);
    thumb.setAttribute('aria-pressed', String(at === 0));
    thumb.setAttribute('aria-label', 'Show photograph ' + (at + 1) + '. ' + description);
    $('img', thumb).src = photo.src;
    deck.append(slide);
    strip.append(thumb);
  }
}

export function renderDynamic(config, context) {
  renderDateCalendar(config, context.enabled);
  renderEvents(config, context);
  renderPhotos(config, context);
}
