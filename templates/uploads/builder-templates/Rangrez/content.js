// Bind native fields before the motion controllers take their initial snapshots.
const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];

function write(element, value = '') {
  // Retain the original breaks and calligraphy on unchanged lines.
  const original = Array.from(element.childNodes, node => node.nodeName === 'BR' ? ' ' : node.textContent).join('');
  if (original !== value) element.textContent = value;
  element.hidden = !value;
  element.classList.toggle('rangrez-lines', value.includes('\n'));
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
  // Capitals in the calligraphic face need extra room after the initial.
  const long = Math.max(0, ...names.map(name =>
    Array.from(name).length + (name.slice(1).match(/[A-Z]/g) || []).length
  ));
  $('#opening-title').classList.toggle('rangrez-extended', long > 24);
  document.title = [names.join(' & '), 'Rangrez'].filter(Boolean).join(' · ');
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;
  for (const [role, name] of Object.entries({ bride, groom })) {
    for (const field of all('[data-' + role + ']')) write(field, name);
    const initial = segmenter ? segmenter.segment(name).containing(0)?.segment : Array.from(name)[0];
    write($('[data-' + role + '-initial]'), initial?.toUpperCase());
    write($('.family-names [data-' + role + '] + small'), invite[role + 'Surname']);
    const family = $('[data-family-' + role + ']');
    write(family, invite[role + 'Family']);
    family.parentElement.hidden = family.hidden;
  }
  for (const separator of all('[data-join]')) separator.hidden = !bride || !groom;
  $('#hero-title > br').hidden = !bride || !groom;
  for (const group of all('#opening-title, #hero-title, .family-names, .farewell-names, #guide-title')) {
    group.classList.toggle('rangrez-long', long > 5);
    if (long > 5) group.style.setProperty('--name-scale', Math.max(0.25, 5 / long));
  }
  write($('.family-intro'), invite.blessing);
  write($('.family-note'), invite.text);
  $('.parents').hidden = !invite.brideFamily && !invite.groomFamily;
}

function weddingDate({ date, time, timeWording, ceremony, timezone }, { city, address }) {
  const { formatDay, dateTime } = window.WeddingKeepsakeModel;
  const day = formatDay(date, { day: 'numeric', month: 'long', year: 'numeric' });
  const place = address || city;
  for (const row of all('.opening-date, .hero-date, .farewell-date')) {
    setTime($('time', row), day.toUpperCase(), date);
    write($('[data-city]', row), city.toUpperCase());
    const separator = $('[data-separator]', row);
    if (separator) separator.hidden = !day || !city;
    row.hidden = !day && !city;
    row.classList.toggle('rangrez-extended', city.length > 24);
  }

  const ceremonyTime = timeWording || clock(time);
  write($('.date-weekday'), formatDay(date, { weekday: 'long' }).toUpperCase());
  write($('.date-day'), formatDay(date, { day: 'numeric' }));
  write($('.date-month [data-month]'), formatDay(date, { month: 'long' }));
  write($('.date-month em'), formatDay(date, { year: 'numeric' }));
  $('.date-month').hidden = !day;
  $('.date-fold-paper .fine-rule').hidden = !day;
  const line = $('.date-ceremony');
  write($('[data-ceremony]', line), ceremony);
  $('[data-separator]', line).hidden = !ceremony || !ceremonyTime;
  const target = dateTime(date, time, timezone);
  setTime($('time', line), ceremonyTime, target?.toISOString() || time);
  $('br', line).hidden = !place || !(ceremony || ceremonyTime);
  write($('[data-location]', line), place);
  line.hidden = !place && !ceremony && !ceremonyTime;
  const countdown = $('.countdown');
  countdown.hidden = !target;
  countdown.setAttribute('aria-label', 'Time until the ' + (ceremony || 'wedding'));
}

function dressColours(details, signal) {
  const fallback = window.EverafterTemplateEditors['rangrez'].authorDefaults.details;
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
  write($('.guest-colour > p'), details.attire);
  dressColours(details, signal);
  const [respect, arrival, gifts] = all('.practical-notes > article');
  write($('p', respect), details.stay);
  respect.hidden = !details.stay;
  write($('p', gifts), details.gifts);
  gifts.hidden = !details.gifts;
  const arrivalTime = venue.arrivalTimeWording || clock(venue.arrivalTime);
  const ceremonyTime = couple.timeWording || clock(couple.time);
  $('[data-arrival-intro]', arrival).hidden = !arrivalTime;
  write($('[data-arrival-time]', arrival), endSentence(arrivalTime));
  write($('[data-ceremony]', arrival), ceremonyTime && (couple.ceremony || 'The ceremony'));
  $('[data-begins]', arrival).hidden = !ceremonyTime;
  write($('[data-ceremony-time]', arrival), endSentence(ceremonyTime));
  $('br', arrival).hidden = !arrivalTime || !ceremonyTime;
  $('p:first-of-type', arrival).hidden = !arrivalTime && !ceremonyTime;
  write($('[data-arrival-note]', arrival), details.arrival);
  arrival.hidden = !arrivalTime && !ceremonyTime && !details.arrival;
  $('.practical-notes').hidden = arrival.hidden && gifts.hidden && respect.hidden;
}

function venueTime(row, time, couple, timeWording) {
  const display = timeWording || clock(time);
  const instant = window.WeddingKeepsakeModel.dateTime(couple.date, time, couple.timezone);
  row.hidden = !display;
  setTime($('time', row), display, instant?.toISOString() || time);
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
  const { city } = venue;
  write($('#places-heading > em'), city && 'in ' + city + '.');
  $('#places-heading > br').hidden = !city;
  const day = $('.place-anand');
  const night = $('.place-courtyard');
  const date = window.WeddingKeepsakeModel.formatDay(couple.date, {
    day: 'numeric', month: 'long', year: 'numeric'
  }).toUpperCase();
  for (const [place, destination, ceremony, time, timeWording] of [
    [day, venue, couple.ceremony, couple.time, couple.timeWording],
    [night, evening, evening.ceremony, evening.time, evening.timeWording]
  ]) {
    write($('.place-writing .kicker', place), ceremony.toUpperCase());
    write($('.place-writing h3', place), destination.name);
    write($('.venue-city', place), destination.address || destination.city);
    write($('.venue-day', place), date);
    const timing = $('.venue-timing', place);
    venueTime($('p:last-child', timing), time, couple, timeWording);
    if (place === day) {
      venueTime($('p:first-child', timing), venue.arrivalTime, couple, venue.arrivalTimeWording);
      $('i', timing).hidden = Boolean($('p[hidden]', timing));
    }
    timing.hidden = !$('p:not([hidden])', timing);
    $('.venue-detail-rule', place).hidden = !date && timing.hidden;
  }
  write($('[data-venue-note]'), venue.note);
  night.hidden = !Object.values(evening).some(Boolean);
  day.parentElement.classList.toggle('rangrez-single', night.hidden);
  if (!demo) {
    directions($('[data-map="day"]'), venue, city ? 'Explore ' + city : 'Get directions');
    directions($('[data-map="night"]'), evening, evening.name || 'Evening directions');
  }
  $('.places-footer').hidden = !demo && !$('.places-footer > a:not([hidden])');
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
  write($('.farewell-copy h2'), closing.line);
}
