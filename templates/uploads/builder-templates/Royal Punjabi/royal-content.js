const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const layer = key => $('[data-punjabi-layer="' + key + '"]');
const order = ['haldi', 'mehndi', 'sangeet', 'wedding', 'reception'];
const eventArt = ['haldi.webp', 'mehndi.webp', 'sangeet.webp', 'courtyard-v2.webp', 'reception.webp'];
const nameSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null;
const eventIcons = ['🌼', '🎨', '🎶', '💍', '🥂'];
const theme = ['oklch(.95 .08 98)', 'oklch(.93 .05 350)', 'oklch(.93 .05 350)', 'oklch(.93 .06 65)', 'oklch(.93 .035 330)'];
const ink = ['oklch(.55 .13 82)', 'oklch(.52 .2 355)', 'oklch(.52 .2 355)', 'oklch(.45 .17 18)', 'oklch(.36 .11 15)'];
const spritePositions = [null, null, '0% 0%', null, '50% 0%', '100% 0%', '0% 50%', '50% 50%', '100% 50%', '0% 100%', '50% 100%', '100% 100%'];

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function set(node, value) {
  if (!node) return;
  const text = typeof value === 'string' ? value : '';
  if (node.textContent !== text) node.textContent = text;
  node.hidden = !text.trim();
}

function template(markup) {
  const holder = document.createElement('template');
  holder.innerHTML = markup;
  return holder.content.firstElementChild;
}

function from(record, path) {
  return path.split('.').reduce((value, key) => value?.[key], record);
}

function timeLabel(value) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value || '')) return '';
  const [hour, minute] = value.split(':');
  return (Number(hour) % 12 || 12) + ':' + minute + (Number(hour) < 12 ? ' AM' : ' PM');
}

const hrefFor = (item, model) => {
  const query = [item.venue || item.name, item.address].filter(Boolean).join(', ');
  return model.safeUrl(item.mapsLink) || (query ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query) : '');
};

function link(node, url) {
  node.hidden = !url;
  if (url) node.href = url;
  else node.removeAttribute('href');
}

function calendarLink(event, names, timezone, model) {
  if (!model.validDay(event.date)) return '';
  const start = model.dateTime(event.date, event.time, timezone);
  const stamp = date => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  let dates;
  if (start) dates = stamp(start) + '/' + stamp(new Date(start.valueOf() + 3 * 3600000));
  else {
    const next = new Date(event.date + 'T00:00:00Z');
    next.setUTCDate(next.getUTCDate() + 1);
    dates = event.date.replaceAll('-', '') + '/' + next.toISOString().slice(0, 10).replaceAll('-', '');
  }
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: [event.name, names].filter(Boolean).join(' · '), dates,
    ctz: timezone, location: [event.venue, event.address].filter(Boolean).join(', '), details: event.desc || ''
  });
}

function itemFields(card, event, index, fields) {
  for (const [field, selector] of Object.entries(fields)) {
    const node = $(selector, card);
    if (!node) continue;
    node.dataset.eaEventKey = event.id;
    node.dataset.eaEventIndex = String(index);
    node.dataset.eaEventField = field;
    if (field === 'name') {
      node.dataset.eaEventId = event.id;
      node.dataset.eaEventName = String(index);
    }
  }
}

const eventCard = template(
  '<article class="event-card reveal"><div class="event-picture"><img loading="lazy" decoding="async" alt="" width="1024" height="1280">' +
  '<span class="event-number"></span><span class="event-punjabi" lang="pa"></span></div><div class="event-copy">' +
  '<h3><span class="event-name"></span> <span class="event-symbol" aria-hidden="true"></span></h3><p class="event-date"></p>' +
  '<div class="event-meta"><span aria-hidden="true">◷</span><span class="event-time"></span><span aria-hidden="true">♧</span>' +
  '<span><span class="event-venue"></span><br><small class="event-address"></small></span></div>' +
  '<div class="event-details" inert><div><p class="event-description"></p><div class="dress-code-panel"><small>DRESS CODE</small><p></p></div>' +
  '<div class="event-links"><a target="_blank" rel="noopener noreferrer"><span>DIRECTIONS</span></a>' +
  '<a target="_blank" rel="noopener noreferrer"><span>ADD TO CALENDAR</span></a></div></div></div>' +
  '<button type="button" class="event-more" aria-expanded="false"><span class="event-more-text">DRESS CODE &amp; MORE</span><span class="event-close-text" hidden>CLOSE</span> <span class="event-chevron" aria-hidden="true">⌄</span></button></div></article>'
);

const storyCard = template(
  '<li class="reveal"><article class="story-card"><div class="story-year"><div><span>♥</span><strong></strong></div>' +
  '<img src="./assets/jewel-frame-v2.webp" alt="" loading="lazy" width="1113" height="1414"></div>' +
  '<div class="story-copy"><small class="story-chapter"></small><h3></h3><p></p></div></article></li>'
);

const relativeCard = template(
  '<article class="family-member reveal"><div class="family-photo"><div class="family-image"><img data-punjabi-relative-image loading="lazy" alt=""></div>' +
  '<img data-punjabi-relative-frame src="./assets/jewel-frame-v2.webp" alt="" loading="lazy" width="1113" height="1414"></div><div><small></small><h4></h4></div></article>'
);

const photoTile = template(
  '<button type="button" class="gallery-tile reveal"><span class="gallery-art"><img data-punjabi-gallery-image loading="lazy" decoding="async" alt=""></span>' +
  '<span class="gallery-label"></span><span class="gallery-caption"></span><span class="gallery-heart" aria-hidden="true">♡</span></button>'
);

const venueCard = template(
  '<article class="venue-card reveal"><div class="venue-content"><div class="venue-copy"><p class="eyebrow"></p><span class="venue-tags"></span><h3></h3>' +
  '<div class="ornament" aria-hidden="true">❖</div><div class="venue-line venue-address-line"><span class="venue-icon" aria-hidden="true">♧</span><span><small data-venue-address-label>ADDRESS</small>' +
  '<span class="venue-address" data-venue-address></span></span></div><div class="venue-line venue-schedules"><span class="venue-icon" aria-hidden="true">◷</span><span><small data-venue-schedule-label>SCHEDULE</small>' +
  '<span class="venue-schedule" data-venue-schedule></span></span></div>' +
  '<div class="venue-actions"><img class="venue-flower venue-flower-top" src="./assets/map-flower.svg" width="28" height="28" alt="">' +
  '<a class="outline-button" data-venue-directions target="_blank" rel="noopener noreferrer">Get Directions</a>' +
  '<img class="venue-flower venue-flower-bottom" src="./assets/map-flower.svg" width="28" height="28" alt=""></div></div></div></article>'
);

function renderEvents(config, enabled, model, names, dateLabel) {
  const listing = $('#events-grid');
  $$('.event-card', listing).forEach(card => card.remove());
  const visible = enabled('events') ? config.events : [];
  for (const [index, event] of visible.entries()) {
    const kind = Math.max(0, order.indexOf(event.ceremony));
    const card = eventCard.cloneNode(true);
    card.dataset.event = String(index);
    card.dataset.theme = theme[kind];
    card.style.setProperty('--event-accent', kind === 4 ? 'color-mix(in oklab, ' + ink[kind] + ' 50%, white)' : ink[kind]);
    card.style.setProperty('--event-card', kind === 4 ? 'color-mix(in oklab, ' + theme[kind] + ' 75%, black)' : 'color-mix(in oklab, ' + ink[kind] + ' 9%, var(--paper))');
    card.classList.toggle('event-dark', kind === 4);
    const photo = $('.event-picture img', card);
    photo.src = event.image || './assets/' + eventArt[kind];
    photo.alt = event.name ? event.name + ' celebration artwork' : 'Wedding celebration artwork';
    set($('.event-number', card), 'EVENT ' + String(index + 1).padStart(2, '0'));
    set($('.event-punjabi', card), event.punjabi);
    set($('.event-name', card), event.name);
    set($('.event-symbol', card), eventIcons[kind]);
    set($('.event-date', card), dateLabel(event.date));
    set($('.event-time', card), event.timeWording || timeLabel(event.time));
    set($('.event-venue', card), event.venue);
    set($('.event-address', card), event.address);
    set($('.event-description', card), event.desc);
    set($('.dress-code-panel p', card), event.dress);
    $('.dress-code-panel', card).hidden = !event.dress;
    const [map, calendar] = $$('.event-links a', card);
    link(map, hrefFor(event, model));
    link(calendar, calendarLink(event, names, config.couple.timezone, model));
    const panel = $('.event-details', card);
    const button = $('.event-more', card);
    panel.id = 'event-details-' + index;
    button.setAttribute('aria-controls', panel.id);
    button.hidden = !(event.desc || event.dress || !map.hidden || !calendar.hidden);
    itemFields(card, event, index, {
      name: '.event-name', eventLabel: '.event-number', punjabi: '.event-punjabi', date: '.event-date', time: '.event-time',
      venue: '.event-venue', address: '.event-address', description: '.event-description', dress: '.dress-code-panel p',
      dressLabel: '.dress-code-panel small', moreLabel: '.event-more-text', closeLabel: '.event-close-text', mapLabel: '.event-links a:first-child > span',
      calendarLabel: '.event-links a:last-child > span', photo: '.event-picture img'
    });
    listing.append(card);
  }
  return visible;
}

function renderStory(config) {
  $('.story-timeline').replaceChildren(...config.story.items.map((story, index) => {
    const card = storyCard.cloneNode(true);
    card.dataset.punjabiStory = String(index + 1);
    card.style.setProperty('--reveal-x', index % 2 ? '50px' : '-50px');
    card.style.setProperty('--reveal-delay', index * 0.08 + 's');
    set($('.story-year strong', card), story.year.match(/\b\d{4}\b/)?.[0] || '');
    set($('.story-chapter', card), story.year);
    set($('h3', card), story.title);
    set($('p', card), story.text);
    return card;
  }));
}

function renderRelatives(config, demo) {
  for (const side of ['groom', 'bride']) {
    const container = $('#' + side + '-family');
    const relatives = config.family[side];
    container.previousElementSibling.hidden = !relatives.length;
    container.replaceChildren(...relatives.map((person, index) => {
      const card = relativeCard.cloneNode(true);
      card.dataset.punjabiRelative = side + '-' + (index + 1);
      const image = $('[data-punjabi-relative-image]', card);
      const portrait = person.image || (demo ? './assets/family-' + side + '-' + (index + 1) + '.webp' : '');
      if (portrait) image.src = portrait;
      else $('.family-photo', card).hidden = true;
      image.alt = person.name ? 'Portrait of ' + person.name : 'Family portrait';
      set($('small', card), person.role);
      set($('h4', card), person.name);
      card.style.setProperty('--reveal-delay', index * 0.12 + 's');
      return card;
    }));
  }
}

function renderGallery(config, demo) {
  const records = config.photos.flatMap((photo, index) => photo.src ? [{
    ...photo, sourceIndex: index, position: demo && photo.src.endsWith('gallery-scenes-v3.webp') ? spritePositions[index] : null
  }] : []);
  $('#gallery-grid').classList.remove('more');
  const button = $('#gallery-more');
  button.hidden = records.length <= 5;
  button.setAttribute('aria-expanded', 'false');
  const moreLabel = layer('gallery-more-label');
  delete moreLabel.dataset.collapsedLabel;
  set(moreLabel, 'VIEW ' + Math.max(0, records.length - 5) + ' MORE');
  $('span', button).textContent = '⌄';
  $('#gallery-grid').replaceChildren(...records.map((photo, index) => {
    const tile = photoTile.cloneNode(true);
    tile.dataset.gallery = String(index);
    tile.dataset.punjabiPhoto = String(photo.sourceIndex + 1);
    tile.classList.toggle('extra', index >= 5);
    tile.hidden = index >= 5;
    tile.setAttribute('aria-label', photo.caption ? 'Open ' + photo.caption : 'Open photo ' + (index + 1));
    tile.style.setProperty('--reveal-delay', index % 4 * 0.07 + 's');
    const art = $('.gallery-art', tile);
    const image = $('img', art);
    image.src = photo.src;
    if (photo.position) {
      art.classList.add('sprite-art');
      art.style.backgroundImage = 'url(' + JSON.stringify(photo.src) + ')';
      art.style.backgroundPosition = photo.position;
      image.classList.add('punjabi-sprite-source');
    }
    set($('.gallery-label', tile), photo.label);
    set($('.gallery-caption', tile), photo.caption);
    return tile;
  }));
  return records;
}

function renderVenues(main, events, dateLabel, model) {
  const grouped = new Map();
  const add = (name, address, mapsLink, event) => {
    const url = model.safeUrl(mapsLink);
    if (!name && !address && !url) return;
    const id = name || address ? JSON.stringify([name, address].map(value => (value || '').trim().toLowerCase())) : url;
    if (!grouped.has(id)) grouped.set(id, { name, address, mapsLink: url, primary: !event, events: [] });
    const venue = grouped.get(id);
    if (!venue.mapsLink) venue.mapsLink = url;
    if (event) venue.events.push(event);
  };
  add(main.name, main.address, main.mapsLink);
  for (const event of events) add(event.venue, event.address, event.mapsLink, event);
  $('#venue-list').replaceChildren(...Array.from(grouped.values(), (venue, index) => {
    const card = venueCard.cloneNode(true);
    card.dataset.punjabiVenue = String(index + 1);
    card.style.setProperty('--reveal-delay', index * 0.08 + 's');
    const weddingVenue = venue.primary || venue.events.some(event => event.ceremony === 'wedding');
    set($('.venue-copy .eyebrow', card), weddingVenue ? 'WEDDING VENUE' : 'CELEBRATION VENUE');
    set($('.venue-tags', card), venue.events.map(event => event.name).filter(Boolean).join(', '));
    set($('h3', card), venue.name || venue.address);
    set($('.venue-address', card), venue.address);
    $('.venue-address-line', card).hidden = !venue.address;
    const schedule = $('.venue-schedule', card);
    const lines = venue.events.map(event => [dateLabel(event.date), event.timeWording || timeLabel(event.time)].filter(Boolean).join(' · ')).filter(Boolean);
    schedule.replaceChildren(...lines.map(line => make('span', 'venue-schedule-entry', line)));
    $('.venue-schedules', card).hidden = !lines.length;
    link($('.outline-button', card), hrefFor({ venue: venue.name, address: venue.address, mapsLink: venue.mapsLink }, model));
    return card;
  }));
  return grouped.size > 0;
}

function renderWishes(list) {
  $('#wishes-list').replaceChildren(...list.map((wish, index) => {
    const card = make('article', 'wish-card reveal gentle-reveal');
    card.dataset.punjabiWish = String(index + 1);
    card.style.setProperty('--reveal-delay', index * 0.05 + 's');
    const cite = make('cite');
    cite.append(make('span', '', wish.name));
    card.append(make('p', '', wish.message), cite, make('small', '', wish.role));
    $('small', card).hidden = !wish.role;
    return card;
  }));
}

function renderContacts(config) {
  for (const side of ['groom', 'bride']) {
    const card = $('[data-punjabi-contact="' + side + '"]');
    const name = config.contact[side + 'Name'], role = config.contact[side + 'Role'], phone = config.contact[side + 'Phone'];
    const digits = phone.replace(/[^\d]/g, '');
    const valid = digits.length >= 8 && digits.length <= 15;
    card.hidden = !name && !role && !valid;
    set($('.contact-avatar', card), name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0] || '').join(''));
    const display = $('.contact-person-copy a', card);
    set(display, valid ? phone : '');
    link(display, valid ? 'tel:+' + digits : '');
    for (const action of $$('[data-punjabi-phone-action]', card)) {
      const call = action.dataset.punjabiPhoneAction === 'call';
      link(action, valid ? (call ? 'tel:+' : 'https://wa.me/') + digits : '');
      if (valid) action.setAttribute('aria-label', (call ? 'Call ' : 'WhatsApp ') + (name || role || 'the family'));
    }
  }
  return $$('[data-punjabi-contact]').some(card => !card.hidden);
}

function showSection(id, show) {
  const node = document.getElementById(id);
  if (!node) return;
  node.hidden = !show;
  const wrapper = node.closest('.section-motion, .date-shell, .wishes-shell');
  if (wrapper && (wrapper.firstElementChild === node || wrapper.matches('.date-shell, .wishes-shell'))) wrapper.hidden = !show;
}

function splitHeroName(node, text) {
  if (node.getAttribute('aria-label') === text) return;
  node.setAttribute('aria-label', text);
  // Keep long dedications intact without creating thousands of animated nodes.
  if (text.length > 80) {
    node.textContent = text;
    return;
  }
  let index = 0;
  const words = (text.match(/\S+|\s+/g) || []).map(word => {
    if (!word.trim()) return document.createTextNode(word);
    const group = make('span', 'hero-word');
    const segments = nameSegmenter ? [...nameSegmenter.segment(word)].map(item => item.segment) : Array.from(word);
    group.append(...segments.map(letter => {
      const shape = make('b', 'hero-letter', letter);
      shape.setAttribute('aria-hidden', 'true');
      shape.dataset.eaPaintedText = '';
      shape.style.setProperty('--letter-index', index++);
      return shape;
    }));
    return group;
  });
  node.replaceChildren(...words);
}

export function createRoyalContent({ params, modelLibrary, model, templateId, published, builder, demo }) {
  const state = { config: null, projectId: '', gallery: [], date: null, onChange: () => {} };
  const longDay = day => modelLibrary.formatDay(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const readDraft = () => {
    const key = params.get('draftKey');
    if (key?.startsWith(model.key + ':draft:') && key.length < 500) {
      for (const store of ['sessionStorage', 'localStorage']) {
        try {
          const value = JSON.parse(window[store].getItem(key) || 'null');
          if (value && typeof value === 'object' && !Array.isArray(value)) return value;
        } catch {}
      }
    }
    return model.createAuthorDraft();
  };
  const readProject = () => {
    const project = window.EA_PUBLIC_PROJECT;
    if (!project || project.template_id !== templateId || project.status !== 'published' || !project.id) throw new Error('Invalid invitation');
    const saved = typeof project.config === 'string' ? JSON.parse(project.config) : project.config;
    if (model.validate(saved, { required: true }).length) throw new Error('Invalid invitation details');
    state.projectId = project.id;
    return saved;
  };

  state.enabled = section => model.isSectionEnabled(state.config, section);
  state.render = source => {
    const config = state.config = model.forDisplay(source);
    const enabled = state.enabled;
    const { couple, invite, venue, story, family, rsvp, closing } = config;
    const names = [couple.groom, couple.bride].filter(Boolean).join(' & ');
    document.title = names ? names + ' · Royal Punjabi' : 'Royal Punjabi';
    $('#open-gate').setAttribute('aria-label', names ? 'Open the wedding invitation of ' + names : 'Open the wedding invitation');
    $('#home').setAttribute('aria-label', names ? 'The wedding of ' + names : 'Wedding invitation');
    for (const node of $$('[data-punjabi-bind]')) set(node, from(config, node.dataset.punjabiBind));
    const groom = $('.hero-names h1>span:first-child'), bride = $('.hero-names h1>span:last-child');
    splitHeroName(groom, couple.groom);
    splitHeroName(bride, couple.bride);
    $('.hero-names h1>i').hidden = !couple.groom || !couple.bride;
    for (const key of ['gate-mobile-separator', 'rsvp-names-separator', 'closing-separator']) {
      layer(key).hidden = !couple.groom || !couple.bride;
    }
    for (const selectors of ['.paper-couple h2', '.cover-names strong', '.couple-portrait h3', '.gate-name>span']) {
      $$(selectors).forEach((node, index) => set(node, index ? couple.bride : couple.groom));
    }
    const book = $('#book');
    const longestName = Math.max(couple.bride.length, couple.groom.length);
    groom.parentElement.classList.toggle('long-couple-names', longestName > 22);
    book.classList.toggle('long-couple-names', longestName > 22);
    const compactNameSize = Math.max(4.35, 5.4 - Math.max(0, longestName - 42) * 0.044);
    book.style.setProperty('--compact-paper-name-size', compactNameSize + 'cqw');
    $$('.portrait-window img').forEach((node, index) => {
      node.alt = (index ? couple.bride : couple.groom) || 'Wedding portrait';
      const side = Boolean(index) !== Boolean(config.presentation?.nameOrder?.reversed) ? 'bride' : 'groom';
      if (!config.presentation?.['portrait-' + side + '-image']?.image) node.setAttribute('src', './assets/' + side + '-v2.webp');
    });
    for (const selectors of ['.paper-couple .parent-line', '.couple-portrait>p:last-child']) {
      $$(selectors).forEach((node, index) => set(node, index ? invite.brideFamily : invite.groomFamily));
    }
    set($('.blessing-copy>.script'), invite.blessing);
    set($('.word-reveal'), invite.text);
    set($('.paper-venue'), enabled('venue') ? venue.name : '');
    set($('#story h2'), story.heading);
    set($('.rsvp-form-title'), rsvp.heading);
    set($('#closing .made-with'), closing.line);
    const composed = $('#copy-hashtag');
    set(layer('hashtag-text'), couple.hashtag);
    composed.hidden = !couple.hashtag;
    composed.setAttribute('aria-label', 'Copy wedding hashtag');
    const date = enabled('date') ? longDay(couple.date) : '';
    $$('.scratch-date-label, .date-content h3, #closing .eyebrow').forEach(node => set(node, date));
    for (const node of $$('.scratch-date-label')) node.hidden = !date || $('#scratch-card').dataset.scratchState !== 'revealed';
    const time = enabled('date') ? couple.timeWording || timeLabel(couple.time) : '';
    set(layer('date-time'), time);
    // Custom time wording stands alone unless the author wrote a distinct suffix.
    const suffix = config.presentation?.['date-time-suffix']?.text?.trim();
    layer('date-time-suffix').hidden = !time || Boolean(couple.timeWording &&
      (!suffix || time.toLowerCase().endsWith(suffix.toLowerCase())));
    set($('#rsvp-deadline'), longDay(rsvp.deadline));
    set($('#rsvp-description'), rsvp.subtext);
    state.date = enabled('blessing') && modelLibrary.validDay(couple.date)
      ? modelLibrary.dateTime(couple.date, couple.time || '00:00', couple.timezone) : null;
    $('#countdown').hidden = !state.date;
    const countdownLabel = $('.blessing-copy>.eyebrow');
    if (countdownLabel) countdownLabel.hidden = !state.date;
    renderStory(config);
    renderRelatives(config, demo);
    const events = renderEvents(config, enabled, modelLibrary, names, longDay);
    state.gallery = renderGallery(config, demo);
    const hasVenues = renderVenues(venue, events, longDay, modelLibrary);
    renderWishes(config.wishes);
    const hasContacts = renderContacts(config);
    const closingVisible = enabled('closing') && Boolean(closing.line || couple.hashtag);
    const contactsVisible = enabled('contact') && hasContacts;
    $$('[data-punjabi-contact-part]').forEach(node => { node.hidden = !contactsVisible; });
    showSection('royal-card', enabled('invite') && Boolean(invite.text || invite.blessing || invite.groomFamily || invite.brideFamily));
    showSection('blessing', enabled('blessing') && Boolean(state.date || invite.blessing || invite.text));
    showSection('date', Boolean(date));
    showSection('couple', enabled('portraits'));
    showSection('story', enabled('story') && story.items.length > 0);
    showSection('family', enabled('family') && family.groom.length + family.bride.length > 0);
    showSection('festivities', events.length > 0);
    showSection('gallery', enabled('photos') && state.gallery.length > 0);
    showSection('venues', enabled('venue') && hasVenues);
    showSection('rsvp', enabled('rsvp'));
    showSection('wishes', enabled('wishes') && config.wishes.length > 0);
    showSection('contact', contactsVisible || closingVisible);
    showSection('closing', closingVisible);
    $('#replay').hidden = !enabled('opening');
    set($('#rsvp-submit-label'), published ? 'SEND RSVP' : 'PREVIEW RSVP');
    set($('#rsvp-preview-note'), published ? 'Your reply goes privately to the couple.' : 'This preview does not send a reply.');
    window.EAMusic?.configure(config, { templateId });
    state.onChange();
  };

  state.render(published ? readProject() : demo ? model.defaults : readDraft());
  return state;
}
