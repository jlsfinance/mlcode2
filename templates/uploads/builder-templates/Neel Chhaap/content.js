// Fill the original artwork before the chapter controllers measure it.
const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];

function write(element, value = '') {
  // Leave the original line break and italic words in the family blessing.
  const original = Array.from(element.childNodes, node => node.nodeName === 'BR' ? ' ' : node.textContent).join('');
  if (value !== original) element.textContent = value;
  element.hidden = !value;
  element.classList.toggle('nc-lines', value.includes('\n'));
}

function namesAndFamilies({ bride, groom }, invite, city) {
  const names = [bride, groom].filter(Boolean);
  document.title = [names.join(' & '), 'Neel Chhaap'].filter(Boolean).join(' · ');
  $('.neel-portrait').alt = names.length === 2
    ? names.join(' and ') + ' standing together' + (city ? ' in ' + city : '') : 'Wedding portrait';

  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;
  for (const [role, name] of Object.entries({ bride, groom })) {
    for (const field of all('[data-' + role + ']')) write(field, name);
    const initial = segmenter ? segmenter.segment(name).containing(0)?.segment : Array.from(name)[0];
    write($('[data-' + role + '-initial]'), initial?.toUpperCase());
    const household = $('.nc-spouses [data-' + role + ']').closest('div');
    const surname = invite[role + 'Surname'];
    const family = invite[role + 'Family'];
    write($('small', household), surname);
    write($('[data-family-' + role + ']', household), family);
    $('strong', household).hidden = !name;
    $('p', household).hidden = !family;
    household.hidden = !name && !surname && !family;
  }
  for (const join of all('[data-join]')) join.hidden = !bride || !groom;
  for (const line of all('#press-title > span, #neel-names > span')) line.hidden = !groom;

  // Fit the two fixed-size covers. The letter and colophon can grow vertically.
  const length = Math.max(0, ...names.map(name =>
    Array.from(name).length + (name.slice(1).match(/[A-Z]/g) || []).length
  ));
  if (length > 6) {
    for (const group of all('#press-title, #neel-names, .nc-spouses, .nc-colophon h2')) {
      group.classList.add('nc-long');
      group.style.setProperty('--name-scale', Math.max(.24, 6 / length));
    }
  }
  write($('#nc-family-title'), invite.blessing);
  write($('.nc-dedi-line'), invite.text);
}

function dateWheel(date) {
  const { formatDay, validDay } = window.WeddingKeepsakeModel;
  $('.nc-register').hidden = !validDay(date);
  write($('.nc-dial-reading > span'), formatDay(date, { month: 'long' }));
  write($('.nc-date-year [data-year]'), formatDay(date, { year: 'numeric' }));
  const roll = all('.nc-date-roll i');
  if (!validDay(date)) {
    for (const slot of roll) slot.textContent = '';
    return;
  }

  // Work with the wedding's civil date, independent of the viewer's time zone.
  const selected = new Date(date + 'T12:00:00Z');
  const day = selected.getUTCDate();
  selected.setUTCMonth(selected.getUTCMonth() + 1, 0);
  const days = selected.getUTCDate();
  // Each new stage starts with 31 engraved ticks and matching flower petals.
  const flowers = all('.nc-disc-flower path');
  all('.nc-dial-day').forEach((number, index) => {
    const tick = number.parentElement;
    if (index >= days) {
      tick.remove();
      flowers[index].remove();
      return;
    }
    const angle = (index + 1 - day) * 360 / days;
    tick.setAttribute('transform', 'rotate(' + angle.toFixed(4) + ' 160 160)');
    flowers[index].setAttribute('transform', 'rotate(' + (index * 360 / days).toFixed(3) + ' 160 160)');
  });
  // The strip travels five ticks before settling. Wrap on this dial, even on the first.
  roll.forEach((slot, index) => {
    slot.textContent = String(1 + (day + days - roll.length + index) % days);
  });
}

function weddingDate({ date, time, timeWording, ceremony, timezone }, city) {
  const { formatDay, validTime, dateTime } = window.WeddingKeepsakeModel;
  const full = formatDay(date, { day: 'numeric', month: 'long', year: 'numeric' });
  for (const row of all('.press-dateline, .neel-dateline, .nc-colophon time')) {
    const closing = row.matches('time');
    const stamp = closing ? row : $('time', row);
    write(closing ? $('[data-date]', row) : stamp, full);
    if (full) stamp.dateTime = date;
    else stamp.removeAttribute('datetime');
    write($('[data-city]', row), city);
    $('[data-separator]', row).hidden = !full || !city;
    row.hidden = !full && !city;
  }

  dateWheel(date);
  const target = dateTime(date, time, timezone);
  const result = $('.nc-date-result');
  const caption = $('time', result);
  const day = formatDay(date, { day: 'numeric', month: 'long' });
  write(caption, day && formatDay(date, { weekday: 'long' }) + ', ' + day);
  if (full) caption.dateTime = target?.toISOString() || date;
  else caption.removeAttribute('datetime');
  let clock = timeWording || '';
  if (!clock && validTime(time)) {
    const [hour, minutes] = time.split(':');
    clock = (hour % 12 || 12) + ':' + minutes + (Number(hour) < 12 ? ' AM' : ' PM');
  }
  write($('[data-ceremony]', result), ceremony);
  write($('[data-ceremony-time]', result), clock);
  $('[data-separator]', result).hidden = !ceremony || !clock;
  $('br', result).hidden = $('span', result).hidden = !ceremony && !clock;
  const countdown = $('.nc-countdown');
  countdown.hidden = !target;
  countdown.setAttribute('aria-label', 'Time until ' + (ceremony || 'the wedding'));
}

function guestNotes(details) {
  for (const [tone, note] of [['day', details.attire], ['night', details.eveningAttire]]) {
    const swatch = $('.nc-fabric-' + tone);
    const color = details[tone + 'Color'];
    // Keep the original print, weave, fringe and folding motion above the base colour.
    if (/^#[0-9a-f]{6}$/i.test(color)) swatch.style.backgroundColor = color;
    write($('p', swatch.parentElement), note);
  }
  write($('.nc-ceremony-note'), details.stay);
}

function directions(key, place, city, ceremony, demo) {
  const link = $('[data-map="' + key + '"]');
  const url = window.WeddingKeepsakeModel.safeUrl(place.mapsLink);
  const query = [place.name, place.address || city].filter(Boolean).join(', ');
  const available = url || (!demo && query);
  const label = (demo && city) || place.name || ceremony || city;
  write(link, available ? (label ? 'View ' + label + ' on the map' : 'Get directions') : '');
  if (available) link.href = url || 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query });
  else link.removeAttribute('href');
}

function places({ venue, prelude, evening, couple }, demo) {
  write($('.nc-places h2 [data-city]'), venue.city);
  $('.nc-places header').hidden = !venue.city;
  const rows = all('.nc-route > div');
  for (const [index, key, place, ceremony] of [
    [0, 'prelude', prelude, prelude.ceremony],
    [1, 'venue', venue, couple.ceremony],
    [2, 'evening', evening, evening.ceremony]
  ]) {
    const row = rows[index];
    write($('dt', row), ceremony);
    write($('[data-location-name]', row), place.name);
    write($('[data-location-address]', row), place.address);
    row.hidden = !place.name && !place.address;
    directions(key, place, key === 'venue' ? venue.city : '', ceremony, demo);
  }
  $('.nc-route').hidden = rows.every(row => row.hidden);
  write($('[data-venue-note]'), venue.note);
}

export function renderContent(config, { enabled, demo }) {
  const { invite, details, closing } = config;
  const couple = enabled('date') ? config.couple : { ...config.couple, date: '', time: '', timeWording: '' };
  const city = enabled('venue') ? config.venue.city : '';
  namesAndFamilies(couple, invite, city);
  weddingDate(couple, city);
  guestNotes(details);
  places(config, demo);
  write($('.nc-colophon > p'), closing.line);
}
