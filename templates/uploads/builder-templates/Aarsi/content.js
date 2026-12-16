// Render all linked guest wording in place before measuring the invitation.
const $ = (selector, scope = document) => scope.querySelector(selector);
const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function write(node, text = '') {
  if (node.textContent !== text) node.textContent = text;
  node.hidden = !text;
  node.classList.toggle('aa-lines', text.includes('\n'));
}

function coupleNames({ bride, groom }, invite) {
  const names = [bride, groom].filter(Boolean);
  const joined = names.join(' and ');
  document.title = ['Aarsi', names.join(' & ')].filter(Boolean).join(' · ');
  const title = joined ? 'Aarsi, the wedding invitation of ' + joined : 'Aarsi wedding invitation';
  $('main').setAttribute('aria-label', title);
  $('meta[name="description"]').content = title;
  $('.aa-people img').alt = joined ? joined + ' seen from behind, looking across the sarovar toward the Golden Temple' : 'Wedding portrait';

  const graphemes = typeof Intl.Segmenter === 'function' && new Intl.Segmenter();
  for (const [role, name] of Object.entries({ bride, groom })) {
    const first = graphemes ? graphemes.segment(name).containing(0)?.segment : Array.from(name)[0];
    for (const letter of all('[data-' + role + '-initial]')) write(letter, first?.toUpperCase());
    for (const field of all('[data-' + role + ']')) write(field, name);
    const family = $('[data-' + role + '-family]');
    const second = $('[data-' + role + '-parent2]');
    const relation = $('[data-' + role + '-kinship]');
    write(family, invite[role + 'Family']);
    write(second, invite[role + 'Parent2']);
    write(relation, invite[role + 'Kinship']);
    $('em', family.parentElement).hidden = family.hidden || second.hidden;
    family.parentElement.hidden = family.hidden && second.hidden;
    family.closest('.af-household').hidden = !name && relation.hidden && family.parentElement.hidden;
  }
  for (const join of all('[data-join]')) join.hidden = !bride || !groom;
  for (const line of all('.aa-second')) line.hidden = !groom;
  for (const seal of all('.ap-cartouche > span, .ag-bookplate > span')) seal.hidden = !joined;
  write($('.aa-blessing'), invite.blessing);
  const widths = names.map(name => Array.from(name).length + (name.slice(1).match(/[A-Z]/g) || []).length);
  const total = widths.reduce((a, b) => a + b, 0);
  for (const group of all('.aa-names, .af-households, #ac-farewell-title')) {
    const stacked = group.matches('#aa-cover-title, .af-households');
    const ratio = stacked ? 7 / Math.max(...widths, 7) : 12 / Math.max(12, total);
    group.classList.toggle('aa-long', ratio < 1);
    group.style.setProperty('--aa-name-scale', ratio);
  }
}

function letter(invite, ceremony, city, state, date) {
  const line = $('.af-invitation-line');
  write($('[data-intro]', line), invite.text);
  write($('em', line), ceremony);
  write($('[data-ending]', line), invite.ending);
  line.hidden = !invite.text && !ceremony && !invite.ending;

  const foot = $('.af-letter-foot');
  const day = window.WeddingKeepsakeModel.formatDay(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  setTime($('time', foot), date, day);
  write($('[data-state]', foot), state);
  $('[data-comma]', foot).hidden = !city || !state;
  $('p', foot).hidden = !city && !state;
  foot.hidden = !day && !city && !state;
}

function setTime(time, date, text) {
  write(time, text);
  if (text) time.dateTime = date;
  else time.removeAttribute('datetime');
}

function datelines(date, city) {
  const full = window.WeddingKeepsakeModel.formatDay(date, { day: 'numeric', month: 'long', year: 'numeric' });
  for (const row of all('.aa-date, .ac-home-date')) {
    setTime($('time', row), date, full);
    $('[data-separator]', row).hidden = !full || !city;
    row.hidden = !full && !city;
  }
  for (const label of all('[data-city]')) write(label, city);
  const months = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const mark = $('.ag-postmark');
  const [year, month, day] = date.split('-');
  write($('small', mark), full ? [Number(day), months[Number(month) - 1], year.slice(-2)].join(' · ') : '');
  mark.hidden = !city && !full;
}

function calendar(date, ceremony) {
  const { formatDay, validDay } = window.WeddingKeepsakeModel;
  const book = $('.af-almanac');
  const table = $('table', book);
  const days = table.tBodies[0];
  const heart = $('.af-fixed-heart', book);
  const month = formatDay(date, { month: 'long' });
  const year = formatDay(date, { year: 'numeric' });
  write($('.af-month span:first-child'), month);
  write($('.af-month span:last-child'), year);
  $('.af-countdown').setAttribute('aria-label', 'Time until the ' + (ceremony || 'wedding'));
  days.replaceChildren();
  book.hidden = !validDay(date);
  if (book.hidden) {
    table.removeAttribute('aria-label');
    book.append(heart);
    return;
  }

  // Sunday-first civil dates. UTC keeps the selected day independent of the viewer.
  const cursor = new Date(date + 'T12:00:00Z');
  const selected = cursor.getUTCDate();
  cursor.setUTCDate(1);
  const first = cursor.getUTCDay();
  cursor.setUTCMonth(cursor.getUTCMonth() + 1, 0);
  const count = cursor.getUTCDate();
  const rows = Math.ceil((first + count) / 7);
  table.setAttribute('aria-label', month + ' ' + year + ' wedding calendar');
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
      const weekday = formatDay(date, { weekday: 'long' });
      time.setAttribute('aria-label', weekday + ' ' + day + ' ' + month + ' ' + year + ', our wedding day');
      cell.className = 'af-wedding-day';
      cell.append(time, heart);
      positionThread(column, week, rows);
    }
  }
}

function positionThread(column, week, rows) {
  // Keep the original embroidered outline. Only the trailing stitch bends to
  // reach the centre of the date cell in the 700 × 500 drawing.
  const x = 100 * column + 50;
  const y = 500 * (week + .5) / rows;
  const side = column <= 3 ? 1 : -1;
  const span = Math.min(1, (490 - y) / 167);
  const route = $('.af-thread path');
  const outline = route.getAttribute('d').split('C').slice(0, -2).join('C');
  route.setAttribute('d', outline +
    'C' + (359 - side * 84) + ' 488 ' + (x + side * 59) + ' ' + (y + span * 167) + ' ' + (x + side * 26) + ' ' + (y + span * 76) +
    'C' + (x + side * 18) + ' ' + (y + span * 47) + ' ' + (x + side * 12) + ' ' + (y + span * 18) + ' ' + x + ' ' + y);
}

function postcard(venue, demo) {
  $('#ag-venue-heading').hidden = !venue.city;
  write($('[data-location-name]'), venue.name);
  write($('[data-location-address]'), venue.address);
  write($('[data-venue-note]'), venue.note);
  const link = $('[data-map="venue"]');
  const url = window.WeddingKeepsakeModel.safeUrl(venue.mapsLink);
  const query = [venue.name, venue.address, venue.city, venue.state].filter(Boolean).join(', ');
  link.hidden = !url && !query;
  if (link.hidden) link.removeAttribute('href');
  else link.href = url || 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query });
  if (!demo) write($('[data-map-label]', link), 'Directions');
}

function guide(details) {
  write($('.ag-style-layout .ag-intro p'), details.stay);
  for (const period of ['day', 'night']) {
    const sample = $('.ag-' + period);
    write($('figcaption span', sample), period === 'day' ? details.attire : details.eveningAttire);
    all('.ag-fabrics i', sample).forEach((fabric, index) => {
      const color = details[period + 'Color' + (index + 1)];
      if (/^#[0-9a-f]{6}$/i.test(color)) fabric.style.setProperty('--ag-thread', color);
      else fabric.style.removeProperty('--ag-thread');
    });
  }
}

export function renderContent(config, { enabled, demo }) {
  const { couple, invite, details, venue, closing } = config;
  const date = enabled('date') ? couple.date : '';
  const city = enabled('venue') ? venue.city : '';
  coupleNames(couple, invite);
  datelines(date, city);
  letter(invite, couple.ceremony, city, enabled('venue') ? venue.state : '', date);
  calendar(date, couple.ceremony);
  write($('.ap-venue-note'), details.programmeNote);
  guide(details);
  postcard(venue, demo);
  write($('.ac-farewell-inner p:first-of-type'), closing.line);
}
