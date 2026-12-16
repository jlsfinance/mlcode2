// Apply a normalised draft before measuring the thread, calendar or panels.
const $ = (selector, scope = document) => scope.querySelector(selector);
const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function write(node, text = '') {
  if (node.textContent !== text) node.textContent = text;
  node.hidden = !text;
  node.classList.toggle('pk-lines', text.includes('\n'));
}

function names({ bride, groom }, invite) {
  const couple = [bride, groom].filter(Boolean);
  document.title = ['Pankhi', couple.join(' & ')].filter(Boolean).join(' · ');
  const title = couple.length ? 'Pankhi, the wedding invitation of ' + couple.join(' and ') : 'Pankhi wedding invitation';
  $('main').setAttribute('aria-label', title);
  $('meta[name="description"]').content = title;
  for (const [role, name] of Object.entries({ bride, groom })) {
    for (const field of all('[data-' + role + ']')) write(field, name);
    const house = $('[data-household="' + role + '"]');
    const surname = $('[data-' + role + '-surname]', house);
    const relation = $('[data-' + role + '-kinship]', house);
    const first = $('[data-' + role + '-family]', house);
    const second = $('[data-' + role + '-parent2]', house);
    write(surname, invite[role + 'Surname']);
    write(relation, invite[role + 'Kinship']);
    write(first, invite[role + 'Family']);
    write(second, invite[role + 'Parent2']);
    house.classList.toggle('pk-wrap', name.length > 6 || surname.textContent.length > 10);
    $('h3', house).hidden = !name && surname.hidden;
    $('br', house).hidden = $('[data-parent-join]', house).hidden = first.hidden || second.hidden;
    first.parentElement.hidden = first.hidden && second.hidden;
    house.hidden = !name && surname.hidden && relation.hidden && first.parentElement.hidden;
  }
  for (const join of all('[data-join]')) join.hidden = !bride || !groom;
  for (const line of all('.pk-script, .pk-second')) line.hidden = !groom;

  // Keep the original type size for short names, including the sample couple.
  const lengths = couple.map(name => Array.from(name).length + (name.slice(1).match(/[A-Z]/g) || []).length);
  const total = lengths.reduce((sum, count) => sum + count, 0);
  for (const group of all('.pk-cover-names, .pk-names, .prf-parents, #pkguest-farewell-title')) {
    const stacked = group.matches('.pk-cover-names, .prf-parents');
    const scale = stacked ? 6 / Math.max(6, ...lengths) : 10 / Math.max(10, total);
    group.classList.toggle('pk-long', scale < 1);
    group.style.setProperty('--pk-name-scale', scale);
  }
}

function letter(invite, ceremony) {
  write($('.pk-blessing'), invite.blessing);
  write($('.prf-invite [data-intro]'), invite.text);
  for (const node of all('[data-ceremony]')) write(node, ceremony);
  write($('.prf-invite [data-ending]'), invite.ending);
  $('.prf-invite').hidden = !invite.text && !ceremony && !invite.ending;
  write($('.prf-note'), invite.note);
}

function datelines(date, time, timeWording, city, signoff) {
  const { formatDay, validTime } = window.WeddingKeepsakeModel;
  const format = { day: 'numeric', month: 'long', year: 'numeric' };
  const short = formatDay(date, format);
  const full = formatDay(date, { ...format, weekday: 'long' });
  for (const row of all('.pk-date, .pkguest-sign-date')) {
    const day = $('time', row);
    write(day, short);
    if (short) day.dateTime = date;
    else day.removeAttribute('datetime');
    const farewell = $('[data-signoff]', row);
    const suffix = farewell ? signoff || city : city;
    if (farewell) write(farewell, suffix);
    $('[data-separator]', row).hidden = !short || !suffix;
    row.hidden = !short && !suffix;
    if (row.matches('.pk-date')) row.classList.toggle('pk-two-lines', short.length + city.length > 20);
  }
  for (const node of all('[data-city]')) write(node, city);
  const ceremony = $('.prf-dateline time');
  const when = $('.pkguest-tag-when time');
  let hour = full && timeWording || '';
  if (!hour && full && validTime(time)) {
    const [h, m] = time.split(':');
    hour = (h % 12 || 12) + ':' + m + (h < 12 ? ' am' : ' pm');
  }
  write(ceremony, full);
  write($('[data-venue-date]', when), full);
  write($('[data-venue-time]', when), hour);
  $('br', when).hidden = !hour;
  when.parentElement.hidden = !full;
  for (const node of [ceremony, when]) {
    if (full) node.dateTime = validTime(time) ? date + 'T' + time : date;
    else node.removeAttribute('datetime');
  }
}

function calendar(date, ceremony) {
  const { formatDay, validDay } = window.WeddingKeepsakeModel;
  const hoop = $('.prf-calendar');
  const table = $('table', hoop);
  const days = table.tBodies[0];
  const month = formatDay(date, { month: 'long' });
  const year = formatDay(date, { year: 'numeric' });
  write($('.prf-month span'), month);
  write($('.prf-month i'), year);
  $('.prf-count').setAttribute('aria-label', 'Countdown to the ' + (ceremony || 'wedding'));
  days.replaceChildren();
  hoop.hidden = !validDay(date);
  if (hoop.hidden) {
    table.removeAttribute('aria-label');
    return;
  }

  // Use a civil date throughout. A guest in another zone sees the same grid.
  const cursor = new Date(date + 'T12:00:00Z');
  const selected = cursor.getUTCDate();
  cursor.setUTCDate(1);
  const first = cursor.getUTCDay();
  cursor.setUTCMonth(cursor.getUTCMonth() + 1, 0);
  const count = cursor.getUTCDate();
  table.setAttribute('aria-label', month + ' ' + year + ' wedding calendar');
  for (let week = 0; week < Math.ceil((first + count) / 7); week++) {
    const row = days.insertRow();
    for (let column = 0; column < 7; column++) {
      const day = week * 7 + column - first + 1;
      const cell = row.insertCell();
      if (day < 1 || day > count) continue;
      cell.dataset.day = day;
      if (day !== selected) {
        cell.textContent = day;
        continue;
      }
      cell.className = 'prf-wedding-day';
      const number = document.createElement('span');
      number.textContent = day;
      number.setAttribute('aria-label', day + ' ' + month + ', wedding day');
      cell.append(number);
    }
  }
}

function locationTag(venue, demo) {
  $('#pkguest-place-title').hidden = !venue.city;
  const name = $('[data-location-name]');
  if (!demo || !venue.name) write(name, venue.name);
  write($('[data-location-address]'), venue.address);
  write($('[data-location-state]'), venue.state);
  write($('[data-venue-note]'), venue.note);
  const link = $('[data-map="venue"]');
  const url = window.WeddingKeepsakeModel.safeUrl(venue.mapsLink);
  const destination = [venue.name, venue.address, venue.city, venue.state].filter(Boolean).join(', ');
  link.hidden = !url && !destination;
  if (link.hidden) link.removeAttribute('href');
  else link.href = url || 'https://www.google.com/maps/dir/?' + new URLSearchParams({ api: 1, destination });
}

function attire(details, palette) {
  write($('.pkguest-tip'), details.stay);
  for (const period of ['day', 'night']) {
    const swatch = $('.pkguest-' + period);
    write($('figcaption span', swatch), period === 'day' ? details.attire : details.eveningAttire);
    const fields = [$('.pkguest-shade', swatch), $('.pkguest-print', swatch), swatch];
    fields.forEach((node, index) => {
      const property = node === swatch ? '--pkguest-fringe' : '--pkguest-color';
      const key = period + 'Color' + (index + 1);
      const color = details[key];
      const custom = color && color.toLowerCase() !== palette[key];
      node.toggleAttribute('data-dyed', Boolean(custom));
      if (/^#[0-9a-f]{6}$/i.test(color)) node.style.setProperty(property, color);
      else node.style.removeProperty(property);
    });
  }
}

export function renderContent(config, { enabled, demo }) {
  const { couple, invite, venue, details, closing } = config;
  const date = enabled('date') ? couple.date : '';
  names(couple, invite);
  letter(invite, couple.ceremony);
  datelines(date, couple.time, couple.timeWording, enabled('venue') ? venue.city : '', closing.signoff);
  calendar(date, couple.ceremony);
  locationTag(venue, demo);
  attire(details, window.WeddingKeepsakeModel.models.pankhi.defaults.details);
  write($('.pkguest-signoff p:first-child'), closing.line);
}
