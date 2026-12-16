// Bind native fields before the motion controllers take their initial snapshots.
const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];

function write(element, value = '') {
  // Retain the original breaks and calligraphy on unchanged lines.
  const original = Array.from(element.childNodes, node => node.nodeName === 'BR' ? ' ' : node.textContent).join('');
  if (original !== value) element.textContent = value;
  element.hidden = !value;
  element.classList.toggle('gulbagh-lines', value.includes('\n'));
}

function clock(time) {
  if (!window.WeddingKeepsakeModel.validTime(time)) return '';
  const [hour, minutes] = time.split(':');
  return (hour % 12 || 12) + ':' + minutes + (Number(hour) < 12 ? ' AM' : ' PM');
}

const endSentence = text => text && !/[.!?…।]$/u.test(text) ? text + '.' : text;

function setTime(element, label, datetime) {
  write(element, label);
  if (label && datetime) element.dateTime = datetime;
  else element.removeAttribute('datetime');
}

function namesAndFamilies({ bride, groom }, invite) {
  const names = [bride, groom].filter(Boolean);
  document.title = [names.join(' & '), 'Gulbagh'].filter(Boolean).join(' · ');
  $('#open-letter').setAttribute('aria-label', names.length ? 'Open ' + names.join(' and ') + '’s wedding invitation' : 'Open the wedding invitation');
  $('.garden-portrait').alt = names.length ? names.join(' and ') + ' in the garden' : 'Wedding portrait';

  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;
  for (const [role, name] of Object.entries({ bride, groom })) {
    for (const field of all('[data-' + role + ']')) write(field, name);
    const initial = segmenter ? segmenter.segment(name).containing(0)?.segment : Array.from(name)[0];
    for (const field of all('[data-' + role + '-initial]')) write(field, initial?.toUpperCase());
    const group = $('.dedication-names [data-' + role + ']').closest('div');
    write($('small', group), invite[role + 'Surname']);
    const family = $('[data-family-' + role + ']');
    write(family, invite[role + 'Family']);
    family.parentElement.hidden = family.hidden;
  }
  for (const separator of all('[data-join], .vellum-monogram > i')) separator.hidden = !bride || !groom;
  // Leave the original artwork at its authored size for short names.
  const length = Math.max(0, ...names.map(name =>
    Array.from(name).length + (name.slice(1).match(/[A-Z]/g) || []).length
  ));
  for (const group of all('#opening-title, #hero-title, .dedication-names, .farewell-names, #guide-title')) {
    group.classList.toggle('gulbagh-long', length > 6);
    if (length > 6) group.style.setProperty('--name-scale', Math.max(.25, 6 / length));
  }
  write($('.family-intro'), invite.blessing);
  write($('.family-note'), invite.text);
  $('.parents').hidden = !invite.brideFamily && !invite.groomFamily;
}

function fillMonth(date) {
  const { formatDay, validDay } = window.WeddingKeepsakeModel;
  const table = $('.date-grid table');
  const body = $('tbody', table);
  const month = formatDay(date, { month: 'long' });
  const year = formatDay(date, { year: 'numeric' });
  write($('.date-month h3'), month);
  write($('.date-month span'), year);
  $('.date-month span').setAttribute('aria-label', 'Year ' + year);
  table.setAttribute('aria-label', month + ' ' + year);
  body.replaceChildren();
  $('.date-register').hidden = !validDay(date);
  if (!validDay(date)) return;

  // Work with the local wedding day as a civil date. UTC avoids changes
  // caused by a guest's time zone or a daylight saving transition.
  const selected = new Date(date + 'T12:00:00Z');
  const day = selected.getUTCDate();
  selected.setUTCDate(1);
  const firstColumn = selected.getUTCDay();
  selected.setUTCMonth(selected.getUTCMonth() + 1, 0);
  const days = selected.getUTCDate();
  // The animated ink plane always spans seven columns and six rows.
  for (let week = 0; week < 6; week++) {
    const row = body.insertRow();
    for (let column = 0; column < 7; column++) {
      const cell = row.insertCell();
      const number = 1 + week * 7 + column - firstColumn;
      if (number === day) {
        const time = document.createElement('time');
        time.dateTime = date;
        time.textContent = String(number);
        time.setAttribute('aria-label', number + ' ' + month + ', our wedding day');
        cell.append(time);
      } else if (number >= 1 && number <= days) cell.textContent = String(number);
    }
  }
}

function weddingDate({ date, time, timeWording, ceremony, timezone }, { city, address }) {
  const { formatDay, dateTime } = window.WeddingKeepsakeModel;
  const day = formatDay(date, { day: 'numeric', month: 'long', year: 'numeric' });
  const place = address || city;
  write($('[data-leaf-place]'), place);
  for (const row of all('.cover-dateline, .spread-date, .farewell-date')) {
    const upper = row.matches('.farewell-date');
    setTime($('time', row), upper ? day.toUpperCase() : day, date);
    write($('[data-city]', row), upper ? city.toUpperCase() : city);
    $('[data-separator]', row).hidden = !day || !city;
    row.hidden = !day && !city;
    row.classList.toggle('gulbagh-extended', day.length + city.length > 20);
  }
  fillMonth(date);
  const ceremonyTime = timeWording || clock(time);
  const target = dateTime(date, time, timezone);
  const caption = day && formatDay(date, { weekday: 'long' }) + ', ' + formatDay(date, { day: 'numeric', month: 'long' });
  setTime($('.date-caption > time'), caption, target?.toISOString() || date);
  const line = $('.date-caption p');
  write($('[data-ceremony]', line), ceremony);
  $('[data-separator]', line).hidden = !ceremony || !ceremonyTime;
  setTime($('[data-ceremony-time]', line), ceremonyTime, target?.toISOString() || time);
  $('br', line).hidden = !place || !(ceremony || ceremonyTime);
  write($('[data-location]', line), place);
  line.hidden = !place && !ceremony && !ceremonyTime;
  const countdown = $('.countdown');
  countdown.hidden = !target;
  countdown.setAttribute('aria-label', 'Time until ' + (ceremony || 'the wedding'));
}

function dressColours(details, signal) {
  const fallback = window.EverafterTemplateEditors['gulbagh'].authorDefaults.details;
  const buttons = all('.tone-buttons [data-tone]');
  const labels = all('[data-swatch-label]');
  const swatches = all('[data-swatch]');
  function select(tone) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.tone === tone));
    swatches.forEach((swatch, index) => {
      const key = tone + (index + 1);
      const color = details[key + 'Color'];
      swatch.style.setProperty('--swatch', /^#[0-9a-f]{6}$/i.test(color) ? color : fallback[key + 'Color']);
      write(labels[index], details[key]);
    });
  }
  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.tone), { signal });
  select('day');
}

function guestNotes(details, couple, venue, signal) {
  write($('.colour-note > p'), details.attire);
  dressColours(details, signal);
  const [respect, arrival, gifts] = all('.bookmarks > article');
  write($('p', respect), details.stay);
  respect.hidden = !details.stay;
  write($('p', gifts), details.gifts);
  gifts.hidden = !details.gifts;
  const arrive = venue.arrivalTimeWording || clock(venue.arrivalTime);
  const start = couple.timeWording || clock(couple.time);
  $('[data-arrival-intro]', arrival).hidden = !arrive;
  write($('[data-arrival-time]', arrival), start ? arrive : endSentence(arrive));
  $('[data-begins]', arrival).hidden = !arrive || !start;
  write($('[data-ceremony-time]', arrival), start);
  write($('[data-ceremony]', arrival), start && (couple.ceremony || 'ceremony') + '.');
  $('p:first-of-type', arrival).hidden = !arrive && !start;
  write($('[data-arrival-note]', arrival), details.arrival);
  arrival.hidden = !arrive && !start && !details.arrival;
  $('.bookmarks').hidden = arrival.hidden && gifts.hidden && respect.hidden;
}

function directions(link, destination, label) {
  const query = [destination.name, destination.address || destination.city].filter(Boolean).join(', ');
  const url = window.WeddingKeepsakeModel.safeUrl(destination.mapsLink);
  link.hidden = !query && !url;
  write($('span', link), link.hidden ? '' : label);
  if (link.hidden) link.removeAttribute('href');
  else link.href = url || 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query });
}

function places(venue, evening, couple, demo) {
  const [day, night] = all('.venue-addresses article');
  const date = window.WeddingKeepsakeModel.formatDay(couple.date, {
    day: 'numeric', month: 'long'
  }).toUpperCase();
  for (const [place, destination, ceremony, time, timeWording] of [
    [day, venue, couple.ceremony, couple.time, couple.timeWording],
    [night, evening, evening.ceremony, evening.time, evening.timeWording]
  ]) {
    write($('.kicker', place), ceremony.toUpperCase());
    write($('h3', place), destination.name);
    write($('.venue-city', place), destination.address || destination.city);
    const timing = $('.venue-time', place);
    const label = timeWording || clock(time);
    setTime($('[data-day]', timing), date, couple.date);
    setTime($('[data-time]', timing), label, time);
    $('[data-separator]', timing).hidden = !date || !label;
    timing.hidden = !date && !label;
  }
  write($('[data-venue-note]'), venue.note);
  night.hidden = !Object.values(evening).some(Boolean);
  if (!demo) {
    directions($('[data-map="day"]'), venue, venue.city ? 'Explore ' + venue.city : 'Get directions');
    directions($('[data-map="night"]'), evening, evening.name || 'Evening directions');
  }
  $('.places-footer').hidden = !demo && !venue.note && !$('.places-footer > a:not([hidden])');
}

export function renderContent(config, { enabled, demo, signal }) {
  const { invite, details, closing } = config;
  const couple = enabled('date') ? config.couple : { ...config.couple, date: '', time: '', timeWording: '' };
  const venue = enabled('venue') ? config.venue : { city: '', address: '' };
  const evening = enabled('venue') ? config.evening : { ceremony: '' };
  namesAndFamilies(couple, invite);
  weddingDate(couple, venue);
  guestNotes(details, couple, venue, signal);
  places(venue, evening, couple, demo);
  write($('.farewell-copy > .kicker'), closing.line);
}
