// The cover, letter, calendar and itinerary share the same civil date and names.
const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];

function write(element, value = '') {
  const original = Array.from(element.childNodes, node => node.nodeName === 'BR' ? '\n' : node.textContent).join('');
  if (value !== original) element.textContent = value;
  element.hidden = !value;
  element.classList.toggle('ch-lines', value.includes('\n'));
}

function namesAndFamilies({ bride, groom }, invite, city) {
  const names = [bride, groom].filter(Boolean);
  const joined = names.join(' and ');
  document.title = ['Chiraag', names.join(' & ')].filter(Boolean).join(' · ');
  const label = joined ? joined + '’s wedding invitation' : 'Wedding invitation';
  $('main').setAttribute('aria-label', label);
  const description = $('meta[name="description"]');
  if (description) description.content = label;
  $('.ch-courtyard img').alt = names.length === 2
    ? joined + ' together in a lamplit ' + (city ? city + ' ' : '') + 'courtyard at twilight' : 'Wedding portrait';

  const segmenter = typeof Intl.Segmenter === 'function' && new Intl.Segmenter();
  for (const [role, name] of Object.entries({ bride, groom })) {
    const first = segmenter ? segmenter.segment(name).containing(0)?.segment : Array.from(name)[0];
    write($('[data-' + role + '-initial]'), first?.toUpperCase());
    for (const field of all('[data-' + role + ']')) write(field, name);
    const last = $('[data-' + role + '-last]');
    const family = $('[data-' + role + '-family]');
    write(last, invite[role + 'Surname']);
    write(family, invite[role + 'Family']);
    last.parentElement.hidden = !name && last.hidden;
    family.parentElement.hidden = last.parentElement.hidden && family.hidden;
  }
  for (const join of all('[data-join]')) join.hidden = !bride || !groom;
  $('.cg-salutation').hidden = !joined;
  $('.cg-binding b').hidden = !joined;
  write($('.cf-greeting'), invite.blessing);
  write($('.cf-letter-copy'), invite.text);

  // Reserve the same space above the lamp for longer names.
  const width = names.reduce((sum, name) => sum + Array.from(name).length
    + (name.slice(1).match(/[A-Z]/g) || []).length, 0);
  for (const group of all('.ch-names, .cf-families, #cg-farewell-title')) {
    group.classList.toggle('ch-long', width > 8);
    group.style.setProperty('--ch-name-scale', Math.min(1, 8 / Math.max(1, width)));
  }
}

const ordinals = [
  'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
  'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth',
  'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third',
  'twenty-fourth', 'twenty-fifth', 'twenty-sixth', 'twenty-seventh', 'twenty-eighth',
  'twenty-ninth', 'thirtieth', 'thirty-first'
];

function calendar(date, city) {
  const { formatDay, validDay } = window.WeddingKeepsakeModel;
  const valid = validDay(date);
  const table = $('.cf-grid');
  const days = table.tBodies[0];
  const heart = $('.cf-heart-traveller');
  const month = formatDay(date, { month: 'long' });
  const year = formatDay(date, { year: 'numeric' });
  const weekday = formatDay(date, { weekday: 'long' });
  $('.cf-almanac').hidden = !valid;
  write($('.cf-month span:first-child'), month);
  write($('.cf-month span:last-child'), year);
  write($('.cf-chosen [data-city]'), city);
  $('.cf-chosen [data-separator]').hidden = !valid || !city;
  days.replaceChildren();
  if (!valid) {
    table.removeAttribute('aria-label');
    write($('.cf-chosen [data-date]'));
    $('.cf-calendar-leaf').append(heart);
    return;
  }

  // Monday is column zero. Use UTC throughout to keep the selected date
  // independent of the guest's time zone and daylight saving transitions.
  const cursor = new Date(date + 'T12:00:00Z');
  const selected = cursor.getUTCDate();
  cursor.setUTCDate(1);
  const first = (cursor.getUTCDay() + 6) % 7;
  cursor.setUTCMonth(cursor.getUTCMonth() + 1, 0);
  const count = cursor.getUTCDate();
  const rows = Math.ceil((first + count) / 7);
  table.setAttribute('aria-label', month + ' ' + year + ', wedding calendar');
  write($('.cf-chosen [data-date]'), weekday + ', the ' + ordinals[selected - 1]);
  for (let week = 0; week < rows; week++) {
    const row = days.insertRow();
    for (let column = 0; column < 7; column++) {
      const day = week * 7 + column - first + 1;
      const cell = row.insertCell();
      if (day < 1 || day > count) continue;
      if (day !== selected) {
        cell.textContent = day;
        continue;
      }
      const time = document.createElement('time');
      time.dateTime = date;
      time.textContent = day;
      time.setAttribute('aria-label', weekday + ', ' + day + ' ' + month + ' ' + year + ', wedding day');
      cell.className = 'cf-wedding-day';
      cell.append(time, heart);
    }
  }
}

function datelines(date, city) {
  const full = window.WeddingKeepsakeModel.formatDay(date, { day: 'numeric', month: 'long', year: 'numeric' });
  for (const row of all('.ch-dateline, .cg-final-date')) {
    const stamp = $('time', row);
    write(stamp, full);
    if (full) stamp.dateTime = date;
    else stamp.removeAttribute('datetime');
    write($('[data-city]', row), city);
    $('[data-separator]', row).hidden = !full || !city;
    row.hidden = !full && !city;
  }
}

function directions(row, place, city, state, demo) {
  const link = $('[data-map]', row);
  const url = window.WeddingKeepsakeModel.safeUrl(place.mapsLink);
  const query = [place.name, place.address || [city, state].filter(Boolean).join(', ')].filter(Boolean).join(', ');
  link.hidden = !url && (demo || !query || !(place.name || place.address));
  if (link.hidden) link.removeAttribute('href');
  else link.href = url || 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query });
  if (!demo) write($('[data-map-label]', link), 'Directions');
  const name = $('[data-location-name]', row);
  name.id = 'cg-place-' + row.dataset.location;
  if (place.name) link.setAttribute('aria-describedby', name.id);
  else link.removeAttribute('aria-describedby');
}

// Multiple celebrations can share a location and a date, e.g. “3 & 7 PM”.
function hours(items) {
  const { formatDay, validTime } = window.WeddingKeepsakeModel;
  const schedule = new Map();
  for (const { date, time, timeWording } of items) {
    const day = [formatDay(date, { weekday: 'short' }), formatDay(date, { day: 'numeric', month: 'short' })]
      .filter(Boolean).join(', ');
    if (!schedule.has(day)) schedule.set(day, new Map());
    if (timeWording || validTime(time)) schedule.get(day).set(time + '|' + (timeWording || ''), { time, timeWording });
  }
  return [...schedule].map(([day, times]) => {
    const labels = [...times.values()].sort((a, b) => a.time.localeCompare(b.time)).map(({ time, timeWording }) => {
      if (timeWording) return timeWording;
      const [hour, minutes] = time.split(':');
      return (hour % 12 || 12) + (minutes === '00' ? '' : ':' + minutes) + (hour < 12 ? ' AM' : ' PM');
    });
    const compact = labels.map((label, i) => / [AP]M$/.test(label) && label.slice(-3) === labels[i + 1]?.slice(-3) ? label.slice(0, -3) : label);
    return [day, compact.join(' & ')].filter(Boolean).join(' · ');
  }).filter(Boolean).join('\n');
}

function places({ venue, prelude, evening }, couple, events, demo) {
  write($('#cg-places-title [data-city]'), venue.city);
  $('.cg-arrival .cg-head').hidden = !venue.city;
  write($('.cg-route-face span'), venue.city);
  write($('.cg-route-face small'), venue.state);
  for (const [key, place, ceremony] of [
    ['prelude', prelude, prelude.ceremony],
    ['venue', venue, couple.ceremony],
    ['evening', evening, evening.ceremony]
  ]) {
    const row = $('[data-location="' + key + '"]');
    const matching = key === 'venue' ? [couple] : events.filter(event => event.name && event.venue &&
      event.venue.toLowerCase() === place.name.toLowerCase());
    const when = $('.cg-when', row);
    // A custom schedule can have the sample's wording but a different year.
    // Never inherit the sample's machine-readable timestamps in that case.
    if (!demo) when.replaceChildren();
    write(when, place.hours || hours(matching));
    write($('[data-location-name]', row), place.name);
    write($('[data-location-address]', row), place.address);
    write($('[data-location-ceremony]', row), ceremony);
    directions(row, place, venue.city, venue.state, demo);
    row.hidden = !place.name && !place.address && !place.hours && !place.mapsLink;
  }
  $('.cg-itinerary').hidden = !$('.cg-itinerary li:not([hidden])');
  write($('[data-venue-note]'), venue.note);
}

export function renderContent(config, { enabled, demo }) {
  const couple = enabled('date') ? config.couple : { ...config.couple, date: '', time: '' };
  const city = enabled('venue') ? config.venue.city : '';
  namesAndFamilies(couple, config.invite, city);
  datelines(couple.date, city);
  calendar(couple.date, city);
  const swatches = all('.cg-swatch figcaption span');
  write(swatches[0], config.details.attire);
  write(swatches[1], config.details.eveningAttire);
  write($('.cg-ceremony-note'), config.details.stay);
  places(config, couple, enabled('events') ? config.events : [], demo);
  write($('.cg-final > p'), config.closing.line);
}
