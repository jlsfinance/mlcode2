// Render into a fresh copy of the invitation before its material controllers start.
// The shared editor styles the same nodes that the guest reads.
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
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
  const requested = Number(event.durationMinutes);
  const minutes = Number.isInteger(requested) && requested > 0 && requested <= 1440 ? requested : 120;
  const end = new Date(start.getTime() + minutes * 60000);
  const names = [couple.bride, couple.groom].filter(Boolean).join(' and ');
  const title = [names, event.name].filter(Boolean).join(' - ');
  const address = [event.venue, event.address].filter(Boolean).join(', ');
  const description = [event.desc, event.dress, event.mapsLink].filter(Boolean).join('\n');
  const uid = [window.EA_PUBLIC_PROJECT?.id || names, event.id, event.date].join('-');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Chandni//EN', 'CALSCALE:GREGORIAN',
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

function renderCard(template, event, index, position, anchor, couple, demo) {
  const card = template.cloneNode(true);
  const bind = (el, field, text) => bindEvent(el, field, event, index, text);
  card.classList.toggle('occasion-alternate', position % 2 === 1);
  card.dataset.eventId = event.id;
  card.id = anchor;
  const name = bind($('.occasion-writing h3', card), 'name', event.name);
  name.id = anchor + '-title';
  card.setAttribute('aria-labelledby', name.id);
  const image = bind($('.occasion-portrait img', card), 'photo');
  const src = mediaPath(event.image);
  if (src) image.src = src;
  if (src || !demo) image.alt = event.name;

  const withSeparator = (selector, left, right) => {
    const row = $(selector, card);
    const dot = node('span', '·');
    dot.setAttribute('aria-hidden', 'true');
    dot.hidden = left.hidden || right.hidden;
    row.replaceChildren(left, ' ', dot, ' ', right);
    row.hidden = left.hidden && right.hidden;
  };
  const date = window.WeddingKeepsakeModel.formatDay(event.date, { day:'numeric', month:'long' });
  const day = bind(node('time'), 'date', date.toUpperCase());
  if (date) day.dateTime = event.date;
  const hour = bind(node('time'), 'time', event.timeWording || displayTime(event.time));
  if (!hour.hidden) hour.dateTime = event.time;
  withSeparator('.occasion-time', day, hour);
  withSeparator('.occasion-location', bind(node('bdi'), 'venue', event.venue), bind(node('bdi'), 'address', event.address));

  // The original stagger counts ink actors. Only authored additions enter the animation.
  const extra = (element, field, text, className) => {
    bind(element, field, text);
    element.className = className;
    if (!element.hidden) element.dataset.actor = 'ink';
    return element;
  };
  name.before(extra(node('p'), 'description', event.desc, 'occasion-intro kicker'));
  const dress = extra(node('p'), 'dress', event.dress, 'occasion-note');
  const save = asLink($('[data-save-occasion]', card));
  bind(save, 'calendarLabel');
  save.dataset.saveOccasion = demo ? template.dataset.occasionScene : event.id;
  download(save, calendarData(event, couple));

  const query = [event.venue, event.address].filter(Boolean).join(', ');
  const mapUrl = window.WeddingKeepsakeModel.safeUrl(event.mapsLink)
    || (!demo && query ? 'https://www.google.com/maps/search/?' + new URLSearchParams({ api:'1', query }) : '');
  const map = extra(node('a'), 'mapLabel', 'Get directions', 'occasion-map');
  map.target = '_blank';
  map.rel = 'noopener noreferrer';
  map.hidden = !mapUrl;
  if (mapUrl) map.href = mapUrl;
  else map.removeAttribute('data-actor');
  save.before(dress, map);
  return card;
}

function renderEvents(config, {enabled, demo}) {
  const section = $('#celebrations');
  const journey = $('.occasion-journey', section);
  const guide = $('#guide a[href="#celebrations"]');
  const cards = $$('.occasion-bloom', journey);
  const art = new Map(cards.map(card => [card.dataset.occasionScene, card]));
  const ids = new Set(cards.map(card => card.id));
  const thread = $('.occasion-thread', journey);
  const slots = config.events.map((event, index) => ({event, index})).filter(({event}) => event.name);
  for (const link of $$('#guide nav a')) {
    if (ids.has(link.hash.slice(1))) link.remove();
  }
  journey.replaceChildren();
  const show = enabled('events') && slots.length > 0;
  section.hidden = !show;
  if (guide) guide.hidden = !show;
  const lead = $('#celebrations-heading [data-lead]', section);
  if (lead) lead.textContent = countWords[slots.length] + (slots.length === 1 ? ' moment.' : ' moments.');
  if (!show) return;

  const links = document.createDocumentFragment();
  for (const [position, {event, index}] of slots.entries()) {
    const template = art.get(event.artwork) || cards[position % cards.length];
    let anchor = ids.has(event.id) ? event.id : 'celebration-' + event.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    while (document.getElementById(anchor) || document.getElementById(anchor + '-title')) anchor += '-next';
    const card = renderCard(template, event, index, position, anchor, config.couple, demo);
    if (position) journey.append(thread.cloneNode(true));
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
  const track = $('#memory-track', section);
  const originals = $$('.memory-photo', track);
  const dialog = $('#photo-dialog');
  const large = $('#large-photo', dialog);
  const caption = $('#photo-caption', dialog);
  const position = $('#photo-position', dialog);
  const photos = config.photos.map((photo, index) => ({ ...photo, index, src: mediaPath(photo.src) })).filter(photo => photo.src);
  const count = photos.length;
  const show = enabled('photos') && count > 0;
  section.hidden = !show;
  if (guide) guide.hidden = !show;
  track.replaceChildren();
  large.removeAttribute('src');
  large.alt = '';
  caption.textContent = '';
  caption.setAttribute('aria-live', 'polite');
  position.textContent = '';
  $('#memory-prev').hidden = $('#memory-next').hidden = count < 2;
  $('nav', dialog).hidden = count < 2;
  if (!show) return;

  const slides = photos.map((photo, at) => {
    const print = (originals[at] || originals[0]).cloneNode(true);
    const image = $('img', print);
    const description = photo.label || photo.caption || 'Photograph ' + (at + 1);
    // Bind uploads to their original positions even when some editor rows are blank.
    print.dataset.chandniPhoto = String(photo.index + 1);
    print.dataset.photo = photo.src;
    print.dataset.caption = photo.caption;
    print.setAttribute('aria-haspopup', 'dialog');
    print.setAttribute('aria-label', 'Open photograph ' + (at + 1) + '. ' + (photo.caption || description));
    image.alt = description;
    image.src = photo.src;
    $('span', print).textContent = photo.caption;
    track.append(print);
    return print;
  });
  track.classList.toggle('short-album', count < 3);
  const listen = (target, type, action) => target.addEventListener(type, action, {signal});
  const wrap = at => (at + count) % count;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0, enlarged = 0, trigger;

  function reveal(at, instant = false) {
    selected = wrap(at);
    const print = slides[selected];
    const still = instant || reduced.matches || document.body.matches('.gentle,.motion-paused,.paused-by-user');
    // Only pan the print strip. Vertical focus belongs to the section controller.
    const target = print.offsetLeft + (print.offsetWidth - track.clientWidth) / 2;
    track.scrollTo({left: target, behavior: still ? 'instant' : 'smooth'});
    slides.forEach(slide => slide.toggleAttribute('data-photo-current', slide === print));
  }
  function step(direction) {
    const max = track.scrollWidth - track.clientWidth;
    if (max < 4) {
      reveal(selected + direction);
      slides[selected].focus({preventScroll: true});
      return;
    }
    // Native swipes and the timed pan also change scrollLeft. Read the actual
    // snap points so a subsequent arrow press continues where the reader is.
    const points = slides.map((slide, at) => ({
      at, x: Math.min(max, Math.max(0, slide.offsetLeft + (slide.offsetWidth - track.clientWidth) / 2))
    }));
    if (direction < 0) points.reverse();
    const next = points.find(({x}) => (x - track.scrollLeft) * direction > 4);
    reveal(next ? next.at : direction > 0 ? 0 : count - 1);
  }

  function paint(at) {
    enlarged = wrap(at);
    const print = slides[enlarged];
    const image = $('img', print);
    large.alt = image.alt;
    large.src = image.currentSrc || image.src;
    caption.textContent = $('span', print).textContent || image.alt;
    position.textContent = (enlarged + 1) + ' / ' + count;
  }
  function navigate(event, at, go) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    go(event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : wrap(at + (event.key === 'ArrowRight' ? 1 : -1)));
  }
  for (const [at, print] of slides.entries()) {
    listen(print, 'chandni:select', () => reveal(at, true));
    listen(print, 'keydown', event => navigate(event, at, next => {
      reveal(next);
      slides[next].focus({preventScroll: true});
    }));
    listen(print, 'click', () => {
      trigger = print;
      paint(at);
      if (!dialog.open) dialog.showModal();
      sync();
    });
  }
  listen($('#memory-prev'), 'click', () => step(-1));
  listen($('#memory-next'), 'click', () => step(1));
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
