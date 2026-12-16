// Bind native fields before the motion controllers take their initial snapshots.
const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];

function write(element, value = '') {
  // Retain the original breaks and calligraphy on unchanged lines.
  const original = Array.from(element.childNodes, node => node.nodeName === 'BR' ? ' ' : node.textContent).join('');
  if (original !== value) element.textContent = value;
  element.hidden = !value;
  element.classList.toggle('chandni-lines', value.includes('\n'));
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
  const long = Math.max(...names.map(name => Array.from(name).length), 0);
  $('#opening-title').classList.toggle('chandni-extended', long > 24);
  document.title = [names.join(' & '), 'Chandni'].filter(Boolean).join(' · ');
  $('#light-lotus').setAttribute('aria-label', names.length ? 'Open ' + names.join(' and ') + '’s invitation' : 'Open the invitation');
  for (const [role, name] of Object.entries({ bride, groom })) {
    for (const field of all('[data-' + role + ']')) write(field, name);
    write($('.family-names [data-' + role + '] + small'), invite[role + 'Surname']);
    const family = $('[data-family-' + role + ']');
    write(family, invite[role + 'Family']);
    family.parentElement.hidden = family.hidden;
  }
  for (const separator of all('[data-join]')) separator.hidden = !bride || !groom;
  for (const group of all('#opening-title, #hero-heading, .family-names, .farewell-names, #guide-title')) {
    group.classList.toggle('chandni-long', long > 6);
    if (long > 6) group.style.setProperty('--name-scale', Math.max(0.25, 6 / long));
  }
  write($('.family-intro'), invite.blessing);
  write($('.family-blessing'), invite.text);
  $('.parents').hidden = !invite.brideFamily && !invite.groomFamily;
}

function weddingDate({ date, time, timeWording, ceremony, timezone }, { city, address }) {
  const { formatDay, dateTime } = window.WeddingKeepsakeModel;
  const day = formatDay(date, { day: 'numeric', month: 'long', year: 'numeric' });
  const place = address || city;
  for (const row of all('.opening-date, .hero-date, .farewell-date')) {
    const location = row.classList.contains('hero-date') ? place : city;
    setTime($('time', row), day.toUpperCase(), date);
    write($('[data-city]', row), location.toUpperCase());
    const separator = $('[data-separator]', row);
    if (separator) separator.hidden = !day || !location;
    row.hidden = !day && !location;
    row.classList.toggle('chandni-extended', location.length > 24);
  }

  const moon = $('.moon-date');
  const ceremonyTime = timeWording || clock(time);
  moon.parentElement.classList.toggle('chandni-extended', ceremony.length + place.length > 42 || place.includes('\n'));
  write($('p:first-child', moon), formatDay(date, { weekday: 'long' }).toUpperCase());
  write($('strong', moon), formatDay(date, { day: 'numeric' }));
  write($('[data-month]', moon), formatDay(date, { month: 'long' }));
  write($('h3 > i', moon), formatDay(date, { year: 'numeric' }));
  $('h3', moon).hidden = !day;
  $('.fine-rule', moon).hidden = !day;
  write($('[data-ceremony]', moon), ceremony);
  $('[data-separator]', moon).hidden = !ceremony || !ceremonyTime;
  setTime($('time', moon), ceremonyTime, time);
  $('br', moon).hidden = !place || !(ceremony || ceremonyTime);
  write($('[data-location]', moon), place);
  $('p:last-child', moon).hidden = !place && !ceremony && !ceremonyTime;
  const countdown = $('.countdown');
  countdown.hidden = !dateTime(date, time, timezone);
  countdown.setAttribute('aria-label', 'Time until the ' + (ceremony || 'wedding'));
}

function dressColours(details, signal) {
  const fallback = window.EverafterTemplateEditors['punjabi-chandni'].authorDefaults.details;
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
  const [respect, arrival, gifts] = all('.guest-notes > article');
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
  $('p:first-of-type', arrival).hidden = !arrivalTime && !ceremonyTime;
  write($('[data-arrival-note]', arrival), details.arrival);
  arrival.hidden = !arrivalTime && !ceremonyTime && !details.arrival;
  $('.guest-notes').hidden = arrival.hidden && gifts.hidden && respect.hidden;
}

function venueTime(row, time, timeWording) {
  const display = timeWording || clock(time);
  row.hidden = !display;
  const value = $('dd', row);
  if (!display || timeWording) {
    value.textContent = display;
    return;
  }
  const [digits, period] = display.split(' ');
  const suffix = document.createElement('small');
  suffix.textContent = period;
  value.replaceChildren(digits + ' ', suffix);
}

function directions(link, destination, label) {
  const query = [destination.name, destination.address || destination.city].filter(Boolean).join(', ');
  const url = window.WeddingKeepsakeModel.safeUrl(destination.mapsLink);
  write(link, query || url ? label : '');
  if (link.hidden) link.removeAttribute('href');
  else link.href = url || 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query });
}

function places(venue, evening, couple, demo) {
  const { city } = venue;
  write($('#places-heading > em'), city && 'in ' + city + '.');
  $('#places-heading > br').hidden = !city;
  const [day, night] = all('#places .place');
  for (const [place, destination, ceremony, time, timeWording] of [
    [day, venue, couple.ceremony, couple.time, couple.timeWording],
    [night, evening, evening.ceremony, evening.time, evening.timeWording]
  ]) {
    const heading = ceremony.toUpperCase();
    write($('.place-writing .kicker', place), heading);
    write($('.place-writing h3', place), destination.name);
    write($('.place-writing h3 + p', place), destination.address || destination.city);
    if (place === day) venueTime($('dl > div:first-child', place), venue.arrivalTime, venue.arrivalTimeWording);
    const slot = $('dl > div:last-child', place);
    write($('dt', slot), heading);
    venueTime(slot, time, timeWording);
    $('dl', place).hidden = !$('dl > div:not([hidden])', place);
  }
  write($('[data-venue-note]'), venue.note);
  const hasEvening = Object.values(evening).some(Boolean);
  night.hidden = !hasEvening;
  $('.place-interlude').hidden = !hasEvening;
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
