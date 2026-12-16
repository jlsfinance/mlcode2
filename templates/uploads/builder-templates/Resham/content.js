// Fill the invitation before measuring the ribbon, letter and calendar.
const $ = (selector, scope = document) => scope.querySelector(selector);
const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function write(node, text = '') {
  if (node.textContent !== text) node.textContent = text;
  node.hidden = !text;
  node.classList.toggle('rs-lines', text.includes('\n'));
}

function initial(name) {
  if (!name) return '';
  const letter = Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(name).containing(0).segment
    : Array.from(name)[0];
  return letter.toUpperCase();
}

function names({ bride, groom }, invite) {
  const couple = [bride, groom].filter(Boolean);
  document.title = ['Resham', couple.join(' & ')].filter(Boolean).join(' · ');
  const title = couple.length ? 'Resham, the wedding invitation of ' + couple.join(' and ') : 'Resham wedding invitation';
  $('main').setAttribute('aria-label', title);
  $('meta[name="description"]').content = title;
  $('#rs-art').alt = couple.length ? couple.join(' and ') + ' in an embroidered courtyard' : 'An embroidered wedding courtyard';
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
  const scale = 12 / Math.max(12, lengths.reduce((a, b) => a + b, 0));
  for (const group of all('#rs-names h1, .rsf-parents, .rs-response-slip i, #rs-farewell-names')) {
    group.classList.toggle('rs-long', scale < 1);
    group.style.setProperty('--rs-name-scale', scale);
  }
}

function letter(invite, ceremony, city) {
  write($('.rs-blessing'), invite.blessing);
  write($('.rsf-invite [data-intro]'), !city && invite.text === 'Please join us in' ? 'Please join us' : invite.text);
  write($('.rsf-invite [data-for]'), ceremony ? invite.connector : '');
  write($('.rsf-invite [data-ceremony]'), ceremony);
  write($('.rsf-invite [data-ending]'), invite.ending);
  $('.rsf-invite').hidden = !invite.text && !city && !ceremony && !invite.ending;
  write($('.rsf-signoff [data-signoff]'), invite.signoff);
  write($('.rsf-signoff em'), invite.note);
  $('.rsf-signoff').hidden = !invite.signoff && !invite.note;
}

function datelines(date, city) {
  const { formatDay } = window.WeddingKeepsakeModel;
  const format = { day: 'numeric', month: 'long', year: 'numeric' };
  const standard = formatDay(date, format);
  const short = formatDay(date, { weekday: 'long', day: 'numeric', month: 'long' });
  for (const row of all('.rs-date, .rsd-caption, .rs-signature-date')) {
    const day = $('time', row);
    write(day, row.matches('.rsd-caption') ? short : standard);
    if (standard) day.dateTime = date;
    else day.removeAttribute('datetime');
    $('[data-separator]', row).hidden = !standard || !city;
    row.hidden = !standard && !city;
  }
  for (const node of all('[data-city]')) write(node, city);
  write($('.rs-arrival-date'), formatDay(date, { ...format, weekday: 'long' }));
}

function calendar(date, ceremony) {
  const { formatDay, validDay } = window.WeddingKeepsakeModel;
  const sampler = $('.rsd-sampler');
  const list = $('.rsd-days');
  const month = formatDay(date, { month: 'long' });
  const year = formatDay(date, { year: 'numeric' });
  write($('.rsd-month span:first-child'), month);
  write($('.rsd-month span:last-child'), year);
  const counter = $('.rsd-count');
  counter.setAttribute('aria-label', 'Time until our ' + (ceremony || 'wedding'));
  list.replaceChildren();
  sampler.hidden = !validDay(date);
  if (sampler.hidden) {
    list.removeAttribute('aria-label');
    delete sampler.dataset.firstDay;
    delete sampler.dataset.day;
    counter.hidden = true;
    return;
  }
  list.setAttribute('aria-label', month + ' ' + year);

  // Use a civil date so the first weekday never changes with a guest's local timezone.
  const cursor = new Date(date + 'T12:00:00Z');
  const selected = cursor.getUTCDate();
  cursor.setUTCDate(1);
  const first = cursor.getUTCDay();
  cursor.setUTCMonth(cursor.getUTCMonth() + 1, 0);
  const count = cursor.getUTCDate();
  const rows = Math.ceil((first + count) / 7);
  sampler.dataset.firstDay = first;
  sampler.dataset.day = selected;
  $('.rsd-heart').style.height = 100 / rows + '%';
  for (let day = 1; day <= count; day++) {
    const cell = document.createElement('li');
    if (day === 1) cell.style.gridColumnStart = first + 1;
    if (day === selected) {
      cell.className = 'rsd-wedding-day';
      const number = document.createElement('time');
      number.textContent = day;
      number.dateTime = date;
      number.setAttribute('aria-label', formatDay(date, { weekday: 'long' }) + ', ' + month + ' ' + day + ', wedding day');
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
  $('#rs-place-title').hidden = !venue.city;
  const locations = [
    { ...venue, label: couple.ceremony, time: couple.time, timeWording: couple.timeWording },
    {
      label: venue.secondLabel, name: venue.secondName, time: venue.secondTime, timeWording: venue.secondTimeWording,
      address: venue.secondAddress, note: venue.secondNote, mapsLink: venue.secondMapsLink
    }
  ];
  all('.rs-stop').forEach((stop, index) => {
    const { label, time, name, address, state, note, mapsLink } = locations[index];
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
    if (!index) write($('[data-location-state]', stop), state);
    write($('[data-venue-note]', stop), note);
    const link = $('[data-map]', stop);
    const url = window.WeddingKeepsakeModel.safeUrl(mapsLink);
    // A private reception stays unlinked until its own directions or address are supplied.
    const destination = [name, address, venue.city, venue.state].filter(Boolean).join(', ');
    link.hidden = !url && (!destination || (index === 1 && !address));
    if (link.hidden) link.removeAttribute('href');
    else link.href = url || 'https://www.google.com/maps/dir/?' + new URLSearchParams({ api: 1, destination });
    stop.hidden = !name && !address && !note && !url && !label && !hour;
  });
}

function guestDetails(details) {
  write($('.rs-attire [data-day]'), details.attire);
  write($('.rs-attire [data-night]'), details.eveningAttire);
  write($('[data-arrival-lead]'), details.arrivalLead);
  const arrival = details.arrivalTimeWording || clock(details.arrivalTime).toUpperCase();
  write($('.rs-ceremony-note strong'), arrival);
  write($('[data-guidance]'), details.stay);
  $('.rs-ceremony-note').hidden = !details.arrivalLead && !arrival && !details.stay;
  const colors = [details.dayColor1, details.dayColor2, details.nightColor1, details.nightColor2];
  all('.rs-swatch-fan i').forEach((node, index) => {
    const shade = colors[index];
    if (/^#[0-9a-f]{6}$/i.test(shade)) node.style.setProperty('--swatch', shade);
    else node.style.removeProperty('--swatch');
  });
}

export function renderContent(config, { enabled }) {
  const { couple, invite, venue, details, closing } = config;
  const date = enabled('date') ? couple.date : '';
  const city = enabled('venue') ? venue.city : '';
  names(couple, invite);
  letter(invite, couple.ceremony, city);
  datelines(date, city);
  calendar(date, couple.ceremony);
  stops(venue, couple, date);
  guestDetails(details);
  write($('.rs-signature-panel > p:first-of-type'), closing.line);
}
