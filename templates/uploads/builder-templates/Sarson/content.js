// Resolve the shared invitation fields before measuring the scroll and calendar.
const $ = (selector, scope = document) => scope.querySelector(selector);
const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function write(node, text = '') {
  if (node.textContent !== text) node.textContent = text;
  node.hidden = !text;
  node.classList.toggle('sa-lines', text.includes('\n'));
}

function initial(name) {
  if (!name) return '';
  // Retain dependent vowel signs in Punjabi monograms.
  const first = Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(name).containing(0).segment
    : name.match(/^.\p{M}*/u)?.[0];
  return (first || '').toUpperCase();
}

function names({ bride, groom }, invite) {
  const couple = [bride, groom].filter(Boolean);
  document.title = ['Sarson', couple.join(' & ')].filter(Boolean).join(' · ');
  const title = couple.length ? 'Sarson, the wedding invitation of ' + couple.join(' and ') : 'Sarson wedding invitation';
  $('#sa-stage').setAttribute('aria-label', title);
  $('meta[name="description"]').content = title;
  $('#sa-portrait').alt = couple.length ? couple.join(' and ') + ' in a mustard field' : 'Embroidered wedding portrait in a mustard field';
  for (const [role, name] of Object.entries({ bride, groom })) {
    for (const field of all('[data-' + role + ']')) write(field, name);
    write($('[data-initial="' + role + '"]'), initial(name));
    const house = $('[data-household="' + role + '"]');
    const surname = $('[data-' + role + '-surname]', house);
    const relation = $('[data-' + role + '-kinship]', house);
    const first = $('[data-' + role + '-family]', house);
    const second = $('[data-' + role + '-parent2]', house);
    write(surname, invite[role + 'Surname']);
    write(relation, invite[role + 'Kinship']);
    write(first, invite[role + 'Family']);
    write(second, invite[role + 'Parent2']);
    $('h3', house).hidden = !name && surname.hidden;
    $('br', house).hidden = $('[data-parent-join]', house).hidden = first.hidden || second.hidden;
    first.parentElement.hidden = first.hidden && second.hidden;
    house.hidden = !name && surname.hidden && relation.hidden && first.parentElement.hidden;
  }
  for (const join of all('[data-join]')) join.hidden = !bride || !groom;
  const lengths = couple.map(name => Array.from(name).length + (name.slice(1).match(/[A-Z]/g) || []).length);
  const scale = 11 / Math.max(11, lengths.reduce((a, b) => a + b, 0));
  for (const group of all('#sa-names h1,.sa-kin,#sg-signature')) {
    group.classList.toggle('sa-long', scale < 1);
    group.style.setProperty('--sa-name-scale', scale);
  }
}

function letter(invite, city) {
  write($('#sa-names [data-blessing]'), invite.blessing);
  write($('.sa-letter-salute'), invite.salute);
  write($('.sa-letter-invite [data-intro]'), !city && invite.text === 'Please join us in' ? 'Please join us' : invite.text);
  write($('.sa-letter-invite [data-ending]'), invite.ending);
  $('.sa-letter-invite').hidden = !invite.text && !city && !invite.ending;
  write($('.sa-letter-sign'), invite.signoff);
}

function datelines(date, city, state) {
  const { formatDay } = window.WeddingKeepsakeModel;
  const format = { day: 'numeric', month: 'long', year: 'numeric' };
  const standard = formatDay(date, format);
  const weekday = formatDay(date, { weekday: 'long' });
  const short = formatDay(date, { day: 'numeric', month: 'long' });
  write($('.sa-cover-date'), standard);
  for (const row of all('.sa-date, .sg-signature-date, .sa-calendar-hem')) {
    const day = $('time', row);
    write(day, row.matches('.sa-calendar-hem') && standard ? weekday + ', ' + short : standard);
    if (standard) day.dateTime = date;
    else day.removeAttribute('datetime');
    const separator = $('[data-separator]', row);
    if (separator) separator.hidden = !standard || !city;
    row.hidden = !standard && !city;
  }
  for (const node of all('[data-city]')) write(node, city);
  write($('.sa-date-intro [data-state]'), state);
  $('.sa-date-intro [data-separator]').hidden = !state || !city;
  $('.sa-date-intro p').hidden = !state && !city;
  write($('.sg-date-line'), standard ? weekday + ', ' + standard : '');
}

function calendar(date) {
  const { formatDay, validDay } = window.WeddingKeepsakeModel;
  const card = $('.sa-calendar');
  const list = $('.sa-calendar-days');
  const month = formatDay(date, { month: 'long' });
  const year = formatDay(date, { year: 'numeric' });
  write($('.sa-calendar-month [data-month]'), month);
  write($('.sa-calendar-month [data-year]'), year);
  list.replaceChildren();
  card.hidden = !validDay(date);
  if (card.hidden) {
    list.removeAttribute('aria-label');
    card.removeAttribute('aria-label');
    delete card.dataset.day;
    return;
  }
  card.setAttribute('aria-label', month + ' ' + year + ' calendar');
  list.setAttribute('aria-label', 'Days in ' + month);
  // Use the civil date for every guest, independent of their local time zone.
  const cursor = new Date(date + 'T12:00:00Z');
  const selected = cursor.getUTCDate();
  card.dataset.day = selected;
  cursor.setUTCDate(1);
  const first = cursor.getUTCDay();
  cursor.setUTCMonth(cursor.getUTCMonth() + 1, 0);
  const count = cursor.getUTCDate();
  for (let day = 1; day <= count; day++) {
    const cell = document.createElement('li');
    cell.dataset.day = day;
    if (day === 1) cell.style.gridColumnStart = first + 1;
    if (day === selected) {
      const number = document.createElement('time');
      number.textContent = day;
      number.dateTime = date;
      number.setAttribute('aria-label', $('.sa-calendar-hem time').textContent + ' ' + year + ', our wedding day');
      cell.append(number);
    } else {
      cell.textContent = day;
    }
    list.append(cell);
  }
}

function clock(time) {
  if (!window.WeddingKeepsakeModel.validTime(time)) return '';
  const [h, m] = time.split(':');
  return (h % 12 || 12) + ':' + m + (h < 12 ? ' am' : ' pm');
}

function stops(venue, couple, date) {
  $('#sg-visit-title').hidden = !venue.city;
  write($('.sg-address-note'), venue.note);
  const locations = [
    { label: couple.ceremony, name: venue.name, time: couple.time, timeWording: couple.timeWording, address: venue.address, mapsLink: venue.mapsLink },
    {
      label: venue.secondLabel, name: venue.secondName, time: venue.secondTime, timeWording: venue.secondTimeWording,
      address: venue.secondAddress, note: venue.secondNote, mapsLink: venue.secondMapsLink
    }
  ];
  all('.sg-address').forEach((stop, index) => {
    const { label, time, name, address, note, mapsLink } = locations[index];
    const hour = locations[index].timeWording || clock(time);
    const when = $('time', stop);
    write(when, hour);
    if (hour && time) when.dateTime = date ? date + 'T' + time : time;
    else when.removeAttribute('datetime');
    write($('[data-stop-label]', stop), label);
    $('[data-separator]', stop).hidden = !hour || !label;
    when.parentElement.hidden = !hour && !label;
    write($('h3', stop), name);
    write($('[data-location-address]', stop), address);
    if (index === 1) write($('[data-venue-note]', stop), note);
    const link = $('[data-map]', stop);
    const url = window.WeddingKeepsakeModel.safeUrl(mapsLink);
    // Do not direct guests to an approximate location for a private reception.
    const destination = [name, address, venue.city, venue.state].filter(Boolean).join(', ');
    link.hidden = !url && (!destination || (index === 1 && !address));
    if (link.hidden) link.removeAttribute('href');
    else link.href = url || 'https://www.google.com/maps/dir/?' + new URLSearchParams({ api: 1, destination });
    stop.hidden = !name && !address && !note && !url && !label && !hour;
  });
}

function guestDetails(details) {
  write($('.sg-notes [data-day]'), details.attire);
  write($('.sg-notes [data-night]'), details.eveningAttire);
  write($('[data-arrival-lead]'), details.arrivalLead);
  write($('[data-arrival-time]'), details.arrivalTimeWording || clock(details.arrivalTime));
  write($('[data-guidance]'), details.stay);
  const colors = [details.dayColor1, details.dayColor2, details.nightColor1, details.nightColor2];
  all('.sg-samples i, .sg-kerchief b').forEach((node, index) => {
    const shade = colors[index];
    if (/^#[0-9a-f]{6}$/i.test(shade)) node.style.setProperty('--swatch', shade);
    else node.style.removeProperty('--swatch');
  });
}

export function renderContent(config, { enabled }) {
  const { couple, invite, venue, details, closing } = config;
  const date = enabled('date') ? couple.date : '';
  const city = enabled('venue') ? venue.city : '';
  const state = enabled('venue') ? venue.state : '';
  names(couple, invite);
  letter(invite, city);
  datelines(date, city, state);
  calendar(date);
  stops(venue, couple, date);
  guestDetails(details);
  write($('.sg-signature > p:first-child'), closing.line);
}
