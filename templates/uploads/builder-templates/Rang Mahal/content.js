// Bind each copy of a field before the animated scene controllers take snapshots.
// Keep the designed line breaks when the original copy has not changed.
const $ = (selector, root = document) => root.querySelector(selector);

function write(element, value) {
  const text = value?.trim() || '';
  const original = Array.from(element.childNodes, node => node.nodeName === 'BR' ? ' ' : node.textContent).join('');
  if (original !== text) element.textContent = text;
  element.hidden = !text;
  element.classList.toggle('rm-multiline', text.includes('\n'));
}

function timeText(time) {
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

function renderNames({ bride, groom }) {
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;
  for (const [person, name] of Object.entries({ bride, groom })) {
    const initial = segmenter ? segmenter.segment(name).containing(0)?.segment : [...name][0];
    for (const element of document.querySelectorAll('[data-rm-field="couple.' + person + '"]')) {
      if (!element.closest('#reply')) write(element, name);
    }
    for (const element of document.querySelectorAll('[data-' + person + '-initial]')) {
      if (!element.closest('#reply')) write(element, initial?.toUpperCase());
    }
  }
  const longest = Math.max([...bride].length, [...groom].length);
  const selectors = '.gate-names, #arrival h1, .family-names, .envelope-address, .farewell-names, .guide-names';
  for (const group of document.querySelectorAll(selectors + ', .blessing-seal, .cover-monogram')) {
    $('i', group).hidden = !bride || !groom;
    if (longest > 6) group.style.setProperty('--rm-name-scale', Math.max(0.3, 6 / longest));
    group.classList.toggle('rm-long-names', longest > 6);
  }
  document.title = [bride, groom].filter(Boolean).join(' & ') || 'Rang Mahal · Everafter';
}

function renderInvitation(invite) {
  write($('.family-greeting'), invite.blessing);
  write($('.blessing-note > p:nth-child(2)'), invite.text);
  $('.family-blessing').hidden = !invite.text;
  for (const person of ['bride', 'groom']) {
    write($('.family-person > [data-' + person + '] + small'), invite[person + 'Surname']);
    const family = $('[data-family-' + person + ']');
    write(family, invite[person + 'Family']);
    family.parentElement.hidden = family.hidden;
  }
  $('.family-parentage').hidden = !invite.brideFamily && !invite.groomFamily;
}

const dayFormat = { day: 'numeric', month: 'long', year: 'numeric' };

function renderCalendar({ date, time, timeWording, timezone, ceremony }, { city, address }) {
  const { dateTime, formatDay } = window.WeddingKeepsakeModel;
  const day = formatDay(date, dayFormat).toUpperCase();
  const fullDay = formatDay(date, { ...dayFormat, weekday: 'long' });
  const place = address || city;
  for (const line of document.querySelectorAll('.gate-date, .cinema-date')) {
    setTime($('time', line), day, date);
    write($('[data-city]', line), city.toUpperCase());
    $('[data-date-separator]', line).hidden = !day || !city;
    line.hidden = !day && !city;
  }
  for (const line of document.querySelectorAll('.family-wedding-day, .farewell-date')) {
    const farewell = line.classList.contains('farewell-date');
    setTime($('time', line), farewell ? day : fullDay, date);
    write($('span', line), farewell ? place.toUpperCase() : place);
    line.hidden = !day && !place;
  }

  const instant = dateTime(date, time, timezone);
  const clock = timeWording || timeText(time);
  write($('.calendar-month > span'), formatDay(date, { month: 'long' }).toUpperCase());
  write($('.calendar-month > i'), formatDay(date, { year: 'numeric' }));
  setTime($('.calendar-day'), formatDay(date, { day: 'numeric' }), date);
  write($('.calendar-weekday'), formatDay(date, { weekday: 'long' }));
  write($('.calendar-ceremony > p'), ceremony.toUpperCase());
  setTime($('.calendar-ceremony > time'), clock, instant?.toISOString() || time);
  write($('.calendar-ceremony > span'), place);
  $('.date-book').setAttribute('aria-label', [ceremony, fullDay, clock, place].filter(Boolean).join(', ') || 'Wedding date');
  const counter = $('.calendar-countdown');
  counter.setAttribute('aria-label', 'Time until our ' + (ceremony || 'wedding'));
  counter.hidden = !instant;
  if (instant) counter.dataset.target = String(instant.getTime());
  else delete counter.dataset.target;
}

function renderDetails(details, couple, venue) {
  write($('[data-guest-leaf="dress"] .guest-reading'), details.attire);
  const place = $('[data-guest-leaf="venue"]');
  const venues = [venue.name, venue.eveningName].filter(Boolean).join(' & ');
  const location = [venues, venue.address || venue.city].filter(Boolean).join(', ');
  write($('.guest-title > p', place), venue.city ? 'MEET US IN ' + venue.city.toUpperCase() : 'MEET US');
  write($('.guest-reading', place), location && !location.endsWith('.') ? location + '.' : location);
  write($('.guest-extra', place), details.stay);
  place.hidden = !location && !details.stay;

  const arrival = $('[data-guest-leaf="arrival"]');
  const arrivalTime = venue.arrivalTimeWording || timeText(venue.arrivalTime);
  const ceremonyTime = couple.timeWording || timeText(couple.time);
  $('[data-arrival-intro]', arrival).hidden = !arrivalTime;
  write($('[data-arrival-time]', arrival), endSentence(arrivalTime));
  $('.guest-reading > br', arrival).hidden = !arrivalTime || !ceremonyTime;
  write($('[data-ceremony]', arrival), ceremonyTime && (couple.ceremony || 'The ceremony'));
  $('[data-arrival-begins]', arrival).hidden = !ceremonyTime;
  write($('[data-ceremony-time]', arrival), endSentence(ceremonyTime));
  $('.guest-reading', arrival).hidden = !arrivalTime && !ceremonyTime;
  write($('.guest-extra', arrival), details.arrival);
  arrival.hidden = !arrivalTime && !ceremonyTime && !details.arrival;
  write($('.guest-presence'), details.gifts);
}

function venueTime(slot, day, time, zone, timeWording) {
  const clock = timeWording || timeText(time);
  const element = $('time', slot);
  const instant = window.WeddingKeepsakeModel.dateTime(day, time, zone);
  setTime(element, clock, instant?.toISOString() || time);
  slot.hidden = !clock;
  if (!clock || timeWording) return;
  const [value, period] = clock.split(' ');
  const suffix = document.createElement('small');
  suffix.textContent = period;
  element.replaceChildren(value + ' ', suffix);
}

function mapLink(link, url, query) {
  const safe = window.WeddingKeepsakeModel.safeUrl(url);
  link.hidden = !safe && !query;
  if (link.hidden) link.removeAttribute('href');
  else link.href = safe || 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query });
}

function renderVenues(venue, couple, demo) {
  const { city, name, address, eveningName, eveningAddress, eveningDate, eveningTime } = venue;
  const { date, time, ceremony, timezone } = couple;
  const hasEvening = Boolean(eveningName || eveningAddress || venue.eveningMapsLink || eveningTime || venue.eveningTimeWording || eveningDate || venue.eveningNote);
  write($('#venue-heading > em'), city && 'in ' + city + '.');
  $('#venue-heading > br').hidden = !city;
  write($('.venue-moment-link[href="#venue-morning"] strong'), ceremony || 'Ceremony');
  write($('#venue-morning .venue-cinema-times > div:last-child > dt'), (ceremony || 'Ceremony').toUpperCase());
  for (const [id, title, location, day, hour, note] of [
    ['morning', name, address, date, time, venue.note],
    ['evening', eveningName, eveningAddress, eveningDate, eveningTime, venue.eveningNote]
  ]) {
    const article = $('#venue-' + id);
    write($('h3', article), title);
    write($('[data-address]', article), location);
    const dateLine = $('.venue-cinema-location time', article);
    const dateLabel = window.WeddingKeepsakeModel.formatDay(day, dayFormat).toUpperCase();
    setTime(dateLine, dateLabel, day);
    dateLine.parentElement.hidden = !dateLabel;
    $('.venue-cinema-location', article).hidden = !location && !dateLabel;
    write($('[data-note]', article), note);
    const times = $('.venue-cinema-times', article);
    if (id === 'morning') venueTime($('div:first-child', times), day, venue.arrivalTime, timezone, venue.arrivalTimeWording);
    venueTime($('div:last-child', times), day, hour, timezone, id === 'morning' ? couple.timeWording : venue.eveningTimeWording);
    times.hidden = !$('div:not([hidden])', times);
  }

  $('#venue-evening').hidden = !hasEvening;
  $('.venue-moment-link[href="#venue-evening"]').hidden = !hasEvening;
  $('.venue-cinema-interlude').hidden = !hasEvening;
  const signature = $('.venue-cinema-footer > p:first-child');
  $('[data-lead]', signature).hidden = !hasEvening;
  $('br', signature).hidden = !hasEvening;
  const link = $('.venue-city-link');
  write($('[data-venue-link]', link), city ? 'Explore ' + city : 'Get directions');
  if (!demo || venue.mapsLink) mapLink(link, venue.mapsLink, [name, address || city].filter(Boolean).join(', '));
  if (hasEvening && (!demo || venue.eveningMapsLink)) {
    const secondLink = link.cloneNode(true);
    const label = $('[data-venue-link]', secondLink);
    label.removeAttribute('data-venue-link');
    label.textContent = eveningName || 'Evening directions';
    secondLink.classList.add('rm-evening-map');
    mapLink(secondLink, venue.eveningMapsLink, [eveningName, eveningAddress || city].filter(Boolean).join(', '));
    link.after(secondLink);
  }
}

export function renderContent(config, { enabled, demo }) {
  const { couple, invite, details, closing } = config;
  const wedding = enabled('date') ? couple : { ...couple, date: '', time: '', timeWording: '' };
  const venue = enabled('venue') ? config.venue : { city: '', name: '', address: '' };
  renderNames(couple);
  renderInvitation(invite);
  renderCalendar(wedding, venue);
  renderDetails(details, wedding, venue);
  renderVenues(venue, wedding, demo);
  write($('.farewell-picture-caption'), closing.line);
  for (const element of document.querySelectorAll('.small-note, .collection-link, .venue-address-note')) {
    element.hidden = !demo;
  }
}
