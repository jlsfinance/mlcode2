// Bind the letter and its calendar before the paper animations sample the path.
const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];

function write(element, value = '') {
  const original = Array.from(element.childNodes, node => node.nodeName === 'BR' ? '\n' : node.textContent).join('');
  if (value !== original) element.textContent = value;
  element.hidden = !value;
  element.classList.toggle('pg-lines', value.includes('\n'));
}

function namesAndFamilies({ bride, groom }, invite, city) {
  const names = [bride, groom].filter(Boolean);
  document.title = [names.join(' & '), 'Patang'].filter(Boolean).join(' · ');
  $('.pk-portrait').alt = names.length === 2
    ? names.join(' and ') + ' together on ' + (city ? 'a rooftop in ' + city : 'a rooftop') : 'Wedding portrait';
  for (const [role, name] of Object.entries({ bride, groom })) {
    for (const element of all('[data-' + role + ']')) write(element, name);
    const household = $('.pg-family-names [data-' + role + ']').closest('div');
    const surname = invite[role + 'Surname'];
    const family = invite[role + 'Family'];
    write($('span', household), surname);
    write($('p', household), family);
    household.hidden = !name && !surname && !family;
  }
  for (const join of all('[data-join]')) join.hidden = !bride || !groom;
  for (const second of all('.pk-second')) second.hidden = !groom;
  $('.pg-letterhead p').hidden = !names.length;
  write($('.pg-letter-address'), invite.blessing);
  write($('.pg-letter-address + p'), invite.text);

  // The cover text has to leave room for the kite even in landscape.
  const length = Math.max(0, ...names.map(name =>
    Array.from(name).length + (name.slice(1).match(/[A-Z]/g) || []).length
  ));
  for (const group of all('.pk-names, .pg-family-names, .pg-top b, .pg-signoff h2')) {
    group.classList.toggle('pg-long', length > 6);
    group.style.setProperty('--name-scale', Math.max(.24, Math.min(1, 6 / Math.max(1, length))));
  }
}

// Keep the original curves, reflected toward the open space on the page.
// The printed heart in the source artwork rests at (35,145) on the third row.
function dateThread(x, y) {
  const scale = (x <= 245 ? 455 - x : 35 - x) / 420;
  const point = (u, v) => [x + (u - 35) * scale, y + (v - 145) * (y < 145 ? -1 : 1)]
    .map(value => Math.round(value * 100) / 100).join(' ');
  return 'M' + point(175,29) + 'C' + point(232,4) + ' ' + point(318,7) + ' ' + point(385,29)
    + 'S' + point(298,65) + ' ' + point(175,87) + 'C' + point(218,112) + ' ' + point(322,65) + ' ' + point(385,87)
    + 'S' + point(272,121) + ' ' + point(176,125) + 'S' + point(74,115) + ' ' + point(35,145);
}

function calendar(date) {
  const { validDay, formatDay } = window.WeddingKeepsakeModel;
  const valid = validDay(date);
  const caption = $('.pg-date-final time');
  const days = $('.pg-days');
  $('.pg-calendar').hidden = !valid;
  write($('.pg-calendar-top h3'), formatDay(date, { month: 'long' }));
  write($('.pg-calendar-top span'), formatDay(date, { year: 'numeric' }));
  write(caption, formatDay(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
  days.replaceChildren();
  if (!valid) {
    caption.removeAttribute('datetime');
    return;
  }
  caption.dateTime = date;
  // All coordinates are computed in the wedding's civil calendar. A visitor's
  // local time zone must never shift the heart by a day.
  const month = new Date(date + 'T12:00:00Z');
  const selected = month.getUTCDate();
  month.setUTCDate(1);
  const first = month.getUTCDay();
  month.setUTCMonth(month.getUTCMonth() + 1, 0);
  const count = month.getUTCDate();
  const rows = Math.ceil((first + count) / 7);
  $('.pg-month').setAttribute('viewBox', '0 0 490 ' + 58 * rows);
  $('.pg-month-lines').setAttribute('d', Array.from({ length: rows - 1 }, (_, i) => 'M0 ' + (57 + i * 58) + 'H490').join(' '));
  for (let day = 1; day <= count; day++) {
    const index = first + day - 1;
    const x = 35 + (index % 7) * 70;
    const y = 29 + Math.floor(index / 7) * 58;
    const cell = document.createElementNS(days.namespaceURI, 'text');
    cell.setAttribute('x', x);
    cell.setAttribute('y', y);
    cell.textContent = day;
    if (day === selected) {
      cell.classList.add('pg-wedding-day');
      $('.pg-heart-traveller').setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      $('.pg-date-thread').setAttribute('d', dateThread(x, y));
    }
    days.append(cell);
  }
}

function datelines(date, city, state) {
  const { formatDay } = window.WeddingKeepsakeModel;
  const full = formatDay(date, { day: 'numeric', month: 'long', year: 'numeric' });
  const short = formatDay(date, { day: 'numeric', month: 'short', year: 'numeric' });
  for (const row of all('.pk-dateline, .pg-air-mark, .pg-signoff time')) {
    const closing = row.matches('time');
    const stamp = closing ? row : $('time', row);
    write(closing ? $('[data-date]', row) : stamp, row.matches('.pg-air-mark') ? short : full);
    if (full) stamp.dateTime = date;
    else stamp.removeAttribute('datetime');
    write($('[data-city]', row), city);
    const separator = $('[data-separator]', row);
    if (separator) separator.hidden = !full || !city;
    row.hidden = !full && !city;
  }
  write($('.pg-date-city [data-city]'), city);
  write($('.pg-date-city [data-state]'), state);
  $('.pg-date-city [data-separator]').hidden = !city || !state;
  $('.pg-date-city').hidden = !city && !state;
}

function wardrobe(details) {
  for (const [period, className, text] of [['day', 'day', details.attire], ['night', 'evening', details.eveningAttire]]) {
    const swatch = $('.pg-' + className + ' .pg-fan');
    ['one', 'two', 'three'].forEach((suffix, i) => {
      const color = details[period + 'Color' + (i + 1)];
      if (/^#[0-9a-f]{6}$/i.test(color)) swatch.style.setProperty('--swatch-' + suffix, color);
    });
    write($('p', swatch.parentElement), text);
  }
  write($('.pg-scarf'), details.stay);
}

function directions(key, place, city, state, ceremony, demo) {
  const link = $('[data-map="' + key + '"]');
  const url = window.WeddingKeepsakeModel.safeUrl(place.mapsLink);
  const query = [place.name, place.address || [city, state].filter(Boolean).join(', ')].filter(Boolean).join(', ');
  const available = url || (!demo && query && (key === 'venue' || place.name || place.address));
  const label = (demo && city) || place.name || ceremony || city;
  write(link, available ? (label ? 'View ' + label + ' on the map' : 'Get directions') : '');
  if (available) link.href = url || 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query });
  else link.removeAttribute('href');
}

function hours(items) {
  const { formatDay, validTime } = window.WeddingKeepsakeModel;
  const schedule = new Map();
  for (const { date, time, timeWording } of items) {
    const day = formatDay(date, { day: 'numeric', month: 'long' });
    if (!schedule.has(day)) schedule.set(day, new Set());
    if (timeWording) schedule.get(day).add(timeWording);
    else if (validTime(time)) {
      const [hour, minutes] = time.split(':');
      const label = (hour % 12 || 12) + (minutes === '00' ? '' : ':' + minutes) + (hour < 12 ? ' AM' : ' PM');
      schedule.get(day).add(label);
    }
  }
  return [...schedule].map(([day, times]) => [day, [...times].join(' & ')].filter(Boolean).join(' · ')).filter(Boolean).join('\n');
}

function places({ venue, prelude, evening }, couple, events, demo) {
  write($('#pg-places-title [data-city]'), venue.city);
  $('.pg-places header').hidden = !venue.city;
  const rows = all('.pg-route > div');
  for (const [index, key, place, ceremony] of [
    [0, 'prelude', prelude, prelude.ceremony],
    [1, 'venue', venue, couple.ceremony],
    [2, 'evening', evening, evening.ceremony]
  ]) {
    const row = rows[index];
    const matching = key === 'venue' ? [couple] : events.filter(event => event.name && event.venue &&
      event.venue.toLowerCase() === place.name.toLowerCase());
    write($('dt', row), ceremony);
    write($('[data-location-name]', row), place.name);
    write($('[data-location-address]', row), place.address);
    write($('.pg-hours', row), place.hours || hours(matching));
    row.hidden = !place.name && !place.address && !place.hours;
    directions(key, place, venue.city, venue.state, ceremony, demo);
  }
  $('.pg-route').hidden = rows.every(row => row.hidden);
  write($('[data-venue-note]'), venue.note);
}

export function renderContent(config, { enabled, demo }) {
  const couple = enabled('date') ? config.couple : { ...config.couple, date: '', time: '' };
  const { city, state } = enabled('venue') ? config.venue : { city: '', state: '' };
  namesAndFamilies(couple, config.invite, city);
  datelines(couple.date, city, state);
  calendar(couple.date);
  wardrobe(config.details);
  places(config, couple, enabled('events') ? config.events : [], demo);
  write($('.pg-signoff > p'), config.closing.line);
}
