/* Render the saved invitation before mogra.js measures the envelope and scenes.
   All editable values are plain text here. The shared Layers renderer owns styling. */
(function (root) {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const { validDay, validTime, formatDay, safeUrl } = root.WeddingKeepsakeModel;

  function write(node, value = '') {
    node.textContent = value;
    node.hidden = !value;
    node.classList.toggle('mg-lines', value.includes('\n'));
    return node;
  }

  function field(key, value, tag = 'span') {
    const node = document.createElement(tag);
    node.setAttribute('data-' + key, '');
    return write(node, value);
  }

  function pair(parent, key1, first, glue, key2, second) {
    parent.replaceChildren(field(key1, first), first && second ? glue : '', field(key2, second));
    parent.hidden = !first && !second;
  }

  function wrapText(selector, key) {
    const node = $(selector);
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.TEXT_NODE && child.textContent.trim()) {
        child.replaceWith(field(key, child.textContent.trim(), 'bdi'), key === 'lead' ? ' ' : '');
      }
    }
  }

  function heading(node, value = '', emphasis) {
    // Keep the script accent on the approved copy and the final word of a custom line.
    const split = value.endsWith(' ' + emphasis) ? value.length - emphasis.length - 1 : value.lastIndexOf(' ');
    if (split > 0 && !value.includes('\n')) {
      node.replaceChildren(value.slice(0, split + 1), Object.assign(document.createElement('em'), {
        textContent: value.slice(split + 1)
      }));
      node.hidden = false;
    } else write(node, value);
  }

  function coupleNames({ bride, groom }, invite) {
    const people = [bride, groom].filter(Boolean);
    const names = people.join(' & ');
    document.title = [names, 'Mogra', 'EverAfter'].filter(Boolean).join(' · ');
    const description = people.length ? 'The wedding invitation of ' + people.join(' and ') : 'Wedding invitation';
    $('meta[name="description"]').content = description;
    $('main').setAttribute('aria-label', description);
    $('#home picture img').alt = (people.join(' and ') || 'A couple') + ' walking hand in hand to the mandap at sunset.';
    write($('#menu [href="#home"]'), names || 'Our wedding');

    for (const el of all('#flap h1, #card .names, #title h2, #farewell .names')) {
      const gap = bride && groom ? ' ' : '';
      el.replaceChildren(field('bride', bride), gap, field('join', gap ? '&' : '', 'i'), gap, field('groom', groom));
      el.hidden = !names;
    }
    const letterNames = all('#invite .names');
    const parents = all('#invite .parents');
    for (const [index, role] of ['bride', 'groom'].entries()) {
      pair(letterNames[index], role, index ? groom : bride, ' ', role + '-surname', invite[role + 'Surname']);
      parents[index].setAttribute('data-' + role + '-family', '');
      write(parents[index], invite[role + 'Family']);
    }
    $('#invite .divider').hidden = letterNames.some((node, i) => node.hidden && parents[i].hidden);
  }

  // Preserve the unscaled calligraphy for short names. Give longer names more
  // room before wrapping. Combining marks in Indic names do not add a column.
  function fitPaper(couple) {
    const length = name => [...name.replace(/\p{Mark}/gu, '')].length;
    const longest = Math.max(length(couple.bride), length(couple.groom));
    const together = length(couple.bride) + length(couple.groom);
    function fit(selector, used, budget, floor) {
      const node = $(selector);
      if (used > budget) node.style.setProperty('--mg-fit', Math.max(floor, budget / used));
      else node.style.removeProperty('--mg-fit');
    }
    const devanagari = /[\u0900-\u097f]/.test(couple.bride + couple.groom);
    for (const el of all('#flap h1,#card .names,#title .names,#invite .names,#farewell .names')) {
      el.classList.toggle('mg-spaced', devanagari || longest > 16);
    }
    fit('#flap h1', longest, devanagari ? 6 : 10, .22);
    fit('#flap .address .caps', length($('#flap .address .caps').textContent), 25, .72);
    fit('#card .names', together, 14, .38);
    fit('#title .names', longest, devanagari ? 6 : 10, .22);
    fit('#title .place', length($('#title .place').textContent), 24, .60);
    fit('#farewell .names', together, 14, .5);
    const extended = $('#card .dev').textContent.length + $('#card .wish').textContent.length +
      $('#card .caps').textContent.length + together;
    $('#card').classList.toggle('mg-compact', extended > 175);
    const portrait = $('#title');
    const space = length(portrait.textContent);
    portrait.classList.toggle('mg-compact', space > 110);
    portrait.classList.toggle('mg-dense', space > 240);
  }

  function invitation({ couple, invite, closing }, city, state) {
    coupleNames(couple, invite);
    write($('#flap .address .caps'), invite.coverLabel);
    write($('#card .dev'), invite.invocation);
    write($('#card .wish'), invite.blessing);
    write($('#card .caps'), invite.openingLine);
    write($('#title .caps'), couple.tagline);
    pair($('#title .place'), 'city', city, ', ', 'state', state);
    write($('#invite .dev'), invite.invocation);
    write($('#invite .intro'), invite.text);
    write($('#invite .welcome'), invite.note);
    write($('#farewell .caps'), closing.line);
    write($('#farewell .dev'), closing.invocation);
  }

  const dayMonth = { day: 'numeric', month: 'long' };
  const fullDate = { ...dayMonth, year: 'numeric' };

  function programmeDates(events) {
    const days = [...new Set(events.map(item => item.date).filter(validDay))].sort();
    if (!days.length) return '';
    const first = days[0], last = days[days.length - 1];
    const format = first.slice(0, 4) === last.slice(0, 4) ? dayMonth : fullDate;
    if (days.length === 1) return formatDay(first, format);
    const firstFormat = first.slice(0, 7) === last.slice(0, 7) ? { day: 'numeric' } : format;
    return formatDay(first, firstFormat) + (days.length === 2 ? ' & ' : ' – ') + formatDay(last, format);
  }

  function dates(date, events, city, rsvp) {
    write($('#hiddenDate span'), formatDay(date, { weekday: 'long' }));
    write($('#hiddenDate strong'), formatDay(date, { day: 'numeric' }));
    write($('#hiddenDate em'), formatDay(date, { month: 'long', year: 'numeric' }));
    write($('#events header .caps'), [programmeDates(events), city].filter(Boolean).join(' · '));
    heading($('#reply-heading'), rsvp.heading, 'join us?');
    const until = formatDay(rsvp.deadline, fullDate);
    pair($('#rsvp header p:last-child'), 'subtext', rsvp.subtext, ' ', 'deadline', until ? 'Kindly reply by ' + until + '.' : '');
  }

  function timeLabel(time) {
    if (!validTime(time)) return '';
    const [hour, minutes] = time.split(':');
    return String(hour % 12 || 12) + (minutes === '00' ? '' : '.' + minutes) + (hour < 12 ? ' am' : ' pm');
  }

  function guestGuide(details, date, time, timeWording) {
    const arrival = timeWording || timeLabel(time), when = formatDay(date, dayMonth);
    const auto = arrival || when ? 'Join us' + (arrival ? ' by ' + arrival : '') + (when ? '\non ' + when : '') + '.' : '';
    const boxes = all('#attire dl > div');
    for (const [i, key] of ['day', 'evening', 'footwear', 'arrival'].entries()) {
      const box = boxes[i];
      const note = details[key + 'Note'] || (key === 'arrival' ? auto : '');
      const dt = write($('dt', box), details[key + 'Label']);
      const dd = write($('dd', box), note);
      dt.dataset.title = dd.dataset.note = key;
      box.hidden = !note;
    }
    const notes = $('#attire .guest-notes');
    const count = boxes.filter(box => !box.hidden).length;
    notes.hidden = !count;
    notes.dataset.notes = count;
  }

  function destination(venue, ceremony, date, time, timeWording) {
    pair($('#venue .caps'), 'area', venue.area, ' · ', 'city', venue.city);
    heading($('#venue h2'), venue.heading, 'by the sea');
    write($('#venue h3'), venue.name);
    write($('#venue h3 + p'), venue.address);
    const when = validDay(date) ? [ceremony, formatDay(date, fullDate), timeWording || timeLabel(time)].filter(Boolean) : [];
    write($('#venue .arrival'), venue.note || when.join(' · '));
    const link = $('#venue .action');
    const supplied = safeUrl(venue.mapsLink);
    const destination = [venue.name, venue.address, venue.city, venue.state].filter(Boolean).join(', ');
    link.hidden = !supplied && !destination;
    if (link.hidden) link.removeAttribute('href');
    else link.href = supplied || 'https://www.google.com/maps/dir/?' + new URLSearchParams({ api: 1, destination });
  }

  function visibility({ enabled, card, model }, events, photos) {
    const outfits = events.some(row => row.dress || row.palette || row.color1 || row.color2 || row.color3);
    for (const { id, target } of model.sections) {
      if (id === 'opening' || id === 'couple') continue;
      const el = document.getElementById(target);
      const empty = (id === 'events' && !events.length) ||
        (id === 'photos' && !photos.some(photo => photo.src)) ||
        (id === 'details' && $('#attire .guest-notes').hidden && !outfits);
      el.hidden = !!card || !enabled(id) || empty;
      el.toggleAttribute('data-ea-section-hidden', el.hidden);
    }
    for (const a of all('#menu nav a')) {
      const target = document.getElementById(a.hash.slice(1));
      a.hidden = !target || target.hidden;
    }
    for (const button of all('#again, #repeat')) button.hidden = !!card || !enabled('opening');
    const next = $('main > .scene:not(#home):not([hidden])');
    const scroll = $('#home .scroll');
    scroll.hidden = !next;
    if (next) scroll.setAttribute('href', '#' + next.id);
    else scroll.removeAttribute('href');
  }

  function render(config, context) {
    const { couple, venue, details, photos, rsvp } = config;
    const { enabled } = context;
    const city = enabled('venue') ? venue.city : '';
    const state = enabled('venue') ? venue.state : '';
    const date = enabled('date') ? couple.date : '';
    const time = enabled('date') ? couple.time : '';
    const events = enabled('events') ? config.events.filter(event => event.name) : [];
    invitation(config, city, state);
    fitPaper(couple);
    dates(date, events, city, rsvp);
    write($('#album header .caps'), config.album.kicker);
    write($('#album > .quiet'), config.album.hint);
    const timeWording = enabled('date') ? couple.timeWording : '';
    destination(venue, couple.ceremony, date, time, timeWording);
    guestGuide(details, date, time, timeWording);
    for (const id of ['date','events','album','attire']) wrapText('#' + id + ' h2', 'lead');
    $('#keep > span').setAttribute('data-calendar-label', '');
    wrapText('#home .scroll', 'scroll-label');
    visibility(context, events, photos);
  }

  root.MograContent = Object.freeze({ render });
})(window);
