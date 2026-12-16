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
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Gulbagh//EN', 'CALSCALE:GREGORIAN',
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

function asLink(original) {
  if (original.tagName === 'A') return original;
  const link = node('a');
  for (const {name, value} of original.attributes) {
    if (name !== 'type') link.setAttribute(name, value);
  }
  link.replaceChildren(...original.childNodes);
  original.replaceWith(link);
  return link;
}

function renderDate(config, {enabled}) {
  const {couple, venue} = config;
  const data = enabled('date') && calendarData({
    id: 'wedding-day', name: couple.ceremony || 'Wedding',
    date: couple.date, time: couple.time,
    venue: enabled('venue') ? venue.name : '',
    address: enabled('venue') ? (venue.address || venue.city) : '',
    mapsLink: enabled('venue') ? venue.mapsLink : ''
  }, couple);
  download(asLink($('#save-date')), data);
}

function renderCard(template, event, index, anchor, couple, demo) {
  const card = template.cloneNode(true);
  const bind = (el, field, text) => bindEvent(el, field, event, index, text);
  const artwork = $('[data-save-occasion]', template).dataset.saveOccasion;
  card.dataset.eventId = event.id;
  card.dataset.artwork = artwork;
  card.id = anchor;
  const name = bind($('.program-writing h3', card), 'name', event.name);
  name.id = anchor + '-title';
  card.setAttribute('aria-labelledby', name.id);

  // Frame, engraved scene and folding leaves stay matched to the selected print.
  const engraving = $('.program-engraving', card);
  const src = mediaPath(event.image);
  if (src) {
    const image = node('img');
    image.className = 'program-engraving';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = event.name;
    image.src = src;
    engraving.replaceWith(image);
    bind(image, 'photo');
  } else {
    bind(engraving, 'photo');
  }

  const when = $('.program-when', card);
  const date = window.WeddingKeepsakeModel.formatDay(event.date, { day:'numeric', month:'long', year:'numeric' });
  const [day, hour] = $$('time', when);
  bind(day, 'date', date);
  bind(hour, 'time', event.timeWording || displayTime(event.time));
  if (date) day.dateTime = event.date;
  else day.removeAttribute('datetime');
  const start = window.WeddingKeepsakeModel.dateTime(event.date, event.time, couple.timezone);
  if (start || event.time) hour.dateTime = start?.toISOString() || event.time;
  else hour.removeAttribute('datetime');
  $('i', when).hidden = day.hidden || hour.hidden;
  when.hidden = day.hidden && hour.hidden;

  const venue = $('.event-venue', card);
  venue.replaceChildren(bind(node('bdi'), 'venue', event.venue), bind(node('small'), 'address', event.address));
  venue.hidden = !event.venue && !event.address;
  const description = bind(node('p'), 'description', event.desc);
  const dress = bind(node('p'), 'dress', event.dress);
  description.className = 'program-description';
  dress.className = 'program-dress';

  const save = asLink($('[data-save-occasion]', card));
  bind(save, 'calendarLabel');
  save.dataset.saveOccasion = demo ? artwork : event.id;
  download(save, calendarData(event, couple));

  const query = [event.venue, event.address].filter(Boolean).join(', ');
  const mapUrl = window.WeddingKeepsakeModel.safeUrl(event.mapsLink)
    || (!demo && query ? 'https://www.google.com/maps/search/?' + new URLSearchParams({ api:'1', query }) : '');
  const map = bind(node('a'), 'mapLabel', 'Get directions');
  map.className = 'event-map';
  map.target = '_blank';
  map.rel = 'noopener noreferrer';
  map.hidden = !mapUrl;
  if (mapUrl) map.href = mapUrl;
  for (const detail of [description, dress, map]) {
    if (detail.hidden) continue;
    detail.dataset.actor = 'ink';
    detail.dataset.delay = '1840';
  }
  save.before(description, dress, map);
  return card;
}

function renderEvents(config, {enabled, demo}) {
  const section = $('#celebrations');
  const journey = $('.programs', section);
  const guide = $('#guide a[href="#celebrations"]');
  const cards = $$('.program', journey);
  const art = new Map(cards.map(card => [$('[data-save-occasion]', card).dataset.saveOccasion, card]));
  const ids = new Set(cards.map(card => card.id));
  const slots = config.events.map((event, index) => ({event, index})).filter(({event}) => event.name);
  for (const link of $$('#guide nav a')) {
    if (ids.has(link.hash.slice(1))) link.remove();
  }
  journey.replaceChildren();
  const show = enabled('events') && slots.length > 0;
  section.hidden = !show;
  if (guide) guide.hidden = !show;
  if (!show) return;

  const links = document.createDocumentFragment();
  for (const [position, {event, index}] of slots.entries()) {
    const template = art.get(event.artwork) || cards[position % cards.length];
    let anchor = ids.has(event.id) ? event.id : 'celebration-' + event.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    while (document.getElementById(anchor) || document.getElementById(anchor + '-title')) anchor += '-next';
    const card = renderCard(template, event, index, anchor, config.couple, demo);
    journey.append(card);
    const link = node('a', event.name);
    link.href = '#' + anchor;
    link.dataset.eventId = event.id;
    links.append(link);
  }
  guide?.after(links);
}

function renderPhotos(config, {enabled, signal, sync}) {
  const section = $('#moments');
  const guide = $('#guide a[href="#moments"]');
  const album = $('.prints', section);
  const originals = $$('.memory-leaf', album);
  const dialog = $('#photo-dialog');
  const large = $('#large-photo', dialog);
  const caption = $('#photo-caption', dialog);
  const position = $('#photo-position', dialog);
  const photos = config.photos.map((photo, index) => ({ ...photo, index, src: mediaPath(photo.src) })).filter(photo => photo.src);
  const count = photos.length;
  const show = enabled('photos') && count > 0;
  section.hidden = !show;
  if (guide) guide.hidden = !show;
  album.replaceChildren();
  large.removeAttribute('src');
  large.alt = '';
  caption.textContent = '';
  caption.setAttribute('aria-live', 'polite');
  position.textContent = '';
  $('nav', dialog).hidden = count < 2;
  if (!show) return;

  const listen = (target, type, action) => target.addEventListener(type, action, {signal});
  const wrap = at => (at + count) % count;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let enlarged = 0, trigger;
  const leaves = photos.map((photo, at) => {
    // Repeat the two mounted prints, keeping original photo indexes across empty rows.
    const leaf = originals[at % originals.length].cloneNode(true);
    const print = $('.memory-photo', leaf);
    const image = $('img', print);
    const label = $('figcaption > span', leaf);
    const description = photo.label || photo.caption || 'Photograph ' + (at + 1);
    leaf.dataset.gulbaghPhoto = String(photo.index + 1);
    print.dataset.photo = photo.src;
    print.dataset.caption = photo.caption;
    print.setAttribute('aria-label', 'View larger photograph: ' + (photo.caption || description));
    image.alt = description;
    image.src = photo.src;
    label.textContent = photo.caption;
    label.parentElement.hidden = !photo.caption;
    album.append(leaf);
    return {leaf, print, image, label};
  });

  function reveal(at, instant = false) {
    const still = instant || reduced.matches || document.body.matches('.gentle,.motion-paused,.paused-by-user');
    leaves[at].leaf.scrollIntoView({block:'center', behavior:still ? 'instant' : 'smooth'});
  }
  function paint(at) {
    enlarged = wrap(at);
    const {image, label} = leaves[enlarged];
    large.alt = image.alt;
    large.src = image.currentSrc || image.src;
    caption.textContent = label.textContent || image.alt;
    position.textContent = (enlarged + 1) + ' / ' + count;
  }
  function navigate(event, at, go) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    go(event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : wrap(at + (event.key === 'ArrowRight' ? 1 : -1)));
  }
  for (const [at, {leaf, print}] of leaves.entries()) {
    listen(leaf, 'gulbagh:select', () => reveal(at, true));
    listen(print, 'keydown', event => navigate(event, at, next => {
      reveal(next);
      leaves[next].print.focus({preventScroll: true});
    }));
    listen(print, 'click', () => {
      trigger = print;
      paint(at);
      if (!dialog.open) dialog.showModal();
      sync();
    });
  }
  listen($('#photo-prev'), 'click', () => paint(enlarged - 1));
  listen($('#photo-next'), 'click', () => paint(enlarged + 1));
  listen(dialog, 'keydown', event => navigate(event, enlarged, paint));
  listen(dialog, 'close', () => {
    large.removeAttribute('src');
    large.alt = '';
    caption.textContent = '';
    if (trigger?.isConnected) trigger.focus({preventScroll: true});
    trigger = null;
  });
}

export function renderDynamic(config, context) {
  renderDate(config, context);
  renderEvents(config, context);
  renderPhotos(config, context);
}
