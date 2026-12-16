(() => {
  'use strict';
  const C = window.INVITE_CONFIG;
  const model = window.NoorGarden;
  if (!C || !model) return;

  const root = document.documentElement, body = document.body;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const cover = $('#cover'), main = $('#main'), header = $('#siteHeader'), openButton = $('#openGate');
  const entryStatus = $('#entryStatus'), entryWording = entryStatus.textContent;
  const journey = $('#journey'), wrap = $('#invitation'), folio = $('.invitation-paper'), folioButton = $('#unfoldInvitation');
  const grid = $('#eventGrid'), tabs = $('.ceremony-tabs'), gallery = $('#galleryDialog');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const motionKey = 'everafter-noor-garden-motion';
  const readMotion = () => { try { return localStorage.getItem(motionKey); } catch (_) { return null; } };
  const clamp = value => Math.min(1, Math.max(0, value));
  const smooth = (from, to, value) => { const t = clamp((value - from) / (to - from)); return t * t * (3 - 2 * t); };
  const text = (node, value) => { const next = String(value ?? ''); if (node.textContent !== next) node.textContent = next; };
  const href = (node, value) => { if (value) node.setAttribute('href', value); else node.removeAttribute('href'); node.hidden = !value; };
  const unavailable = node => !node || Boolean(node.closest('[hidden]'));

  root.classList.add('js');
  let state = 'closed', openingToken = 0, fallback, frame = 0, progress = 0, inJourney = true;
  let guestGentle = readMotion() === 'gentle';
  let gentle = guestGentle || preference.matches;
  let pendingFolioFocus = false, lastFocus, galleryItems = [], galleryIndex = 0, galleryEvent = '';
  let initialPreview = Boolean(model.builder && model.initialSection);
  let requestedFolio = null;
  let portal;

  function motion() {
    gentle = guestGentle || preference.matches;
    root.classList.toggle('gentle-motion', gentle);
    const control = $('#motionToggle');
    control.disabled = preference.matches;
    text(control, preference.matches ? 'Motion reduced by device' : gentle ? 'Use full motion' : 'Use gentle motion');
    control.setAttribute('aria-pressed', String(gentle));
    if (gentle && (state === 'preparing' || state === 'opening')) enter(true);
    schedule();
    document.dispatchEvent(new Event('noor:layout'));
  }

  $('#motionToggle').addEventListener('click', () => {
    guestGentle = !guestGentle;
    try { localStorage.setItem(motionKey, guestGentle ? 'gentle' : 'full'); } catch (_) {}
    motion();
  });
  preference.addEventListener('change', motion);

  function preparePortal() {
    if (!portal) {
      portal = new Promise(resolve => {
        const script = document.createElement('script');
        script.src = new URL('portal.js', document.baseURI).href;
        script.onload = () => resolve(window.NoorPortal?.ready);
        script.onerror = () => resolve();
        document.head.append(script);
      });
    }
    return portal;
  }

  main.inert = header.inert = true;
  function finish() {
    clearTimeout(fallback);
    if (state === 'open') return;
    openingToken++;
    state = 'open';
    root.style.setProperty('--intro', '1');
    cover.hidden = true;
    main.inert = header.inert = false;
    body.classList.remove('is-locked');
    body.classList.add('is-open');
    main.focus({ preventScroll: true });
    schedule();
    document.dispatchEvent(new Event('noor:entered'));
  }

  async function enter(skip = false) {
    if (state === 'open') return;
    if (skip || gentle) {
      window.NoorPortal?.seek?.(window.NoorPortal?.duration || 9.2);
      finish();
      return;
    }
    if (state !== 'closed') return;
    state = 'preparing';
    const token = ++openingToken;
    openButton.disabled = true;
    text(entryStatus, 'Preparing the entrance…');
    await preparePortal();
    if (token !== openingToken) return;
    state = 'opening';
    cover.classList.add('is-opening');
    text(entryStatus, 'Our beautiful beginning…');
    if (window.NoorPortal?.available) {
      cover.classList.add('is-model-opening');
      await window.NoorPortal.start();
      if (token === openingToken) finish();
    } else {
      root.style.setProperty('--entry', '1');
      root.style.setProperty('--intro', '1');
      fallback = setTimeout(finish, 4800);
    }
  }

  function replay() {
    if (!model.openingEnabled()) return;
    openingToken++;
    clearTimeout(fallback);
    scrollTo({ top: 0, behavior: 'instant' });
    state = 'closed';
    window.NoorPortal?.reset?.();
    for (const key of ['--intro', '--entry', '--p', '--card']) root.style.setProperty(key, '0');
    progress = 0;
    body.classList.remove('is-open');
    body.classList.add('is-locked');
    main.inert = header.inert = true;
    cover.hidden = false;
    cover.classList.remove('is-opening', 'is-model-opening', 'is-leaving');
    openButton.disabled = false;
    text(entryStatus, entryWording);
    document.dispatchEvent(new Event('noor:replay'));
    openButton.focus({ preventScroll: true });
  }

  openButton.addEventListener('click', () => enter());
  $('#skipOpening').addEventListener('click', () => enter(true));
  $('#replay').addEventListener('click', replay);

  function update() {
    frame = 0;
    const natural = journey.classList.contains('noor-natural-flow');
    const enabled = C.inviteEnabled && !wrap.hidden;
    const travel = Math.max(1, journey.offsetHeight - innerHeight);
    inJourney = !natural && enabled && scrollY >= journey.offsetTop && scrollY <= journey.offsetTop + travel;
    const desired = clamp((scrollY - journey.offsetTop) / travel);
    progress = gentle ? desired : progress + (desired - progress) * .16;
    if (Math.abs(desired - progress) < .0003) progress = desired;
    const pose = requestedFolio ?? progress;
    const card = natural ? 1 : enabled ? smooth(.17, .40, pose) : 0;
    const fold = natural ? 1 : smooth(.38, .70, pose);
    const ink = natural ? 1 : smooth(.60, .70, pose);
    root.style.setProperty('--fold', fold.toFixed(5));
    root.style.setProperty('--letter-ink', ink.toFixed(5));
    root.style.setProperty('--p', (natural || !enabled ? 0 : pose).toFixed(5));
    root.style.setProperty('--card', card.toFixed(5));
    root.style.setProperty('--read', clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(5));
    const readable = enabled && card > .92 && fold > .92 && ink > .94;
    wrap.classList.toggle('is-readable', enabled && card > .9);
    wrap.classList.toggle('is-unfolded', readable);
    wrap.inert = !enabled || card < .9;
    folio.inert = !readable;
    folioButton.tabIndex = enabled && !natural && card > .9 && fold < .23 ? 0 : -1;
    folioButton.disabled = !enabled || natural || fold > .23;
    if (readable && pendingFolioFocus) {
      pendingFolioFocus = false;
      $('.paper-link').focus({ preventScroll: true });
    }
    $('#scrollCue').tabIndex = natural || !enabled || progress < .2 ? 0 : -1;
    if (!natural && enabled && requestedFolio === null && progress !== desired) schedule();
  }

  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', () => {
    if (inJourney && cover.hidden && !journey.classList.contains('noor-natural-flow')) {
      scrollTo({ top: journey.offsetTop + Math.max(1, journey.offsetHeight - innerHeight) * progress, behavior: 'instant' });
    }
    schedule();
  }, { passive: true });
  document.addEventListener('noor:layout', schedule);

  function goToPaper(fraction, instant = false) {
    if (!C.inviteEnabled || wrap.hidden) {
      model.firstChapter()?.scrollIntoView({ behavior: instant || gentle ? 'instant' : 'smooth' });
      return;
    }
    const behavior = instant || gentle ? 'instant' : 'smooth';
    if (journey.classList.contains('noor-natural-flow')) wrap.scrollIntoView({ behavior, block: 'start' });
    else scrollTo({ top: journey.offsetTop + (journey.offsetHeight - innerHeight) * fraction, behavior });
    schedule();
  }
  $('#scrollCue').addEventListener('click', () => goToPaper(.75));
  folioButton.addEventListener('click', event => { pendingFolioFocus = event.detail === 0; goToPaper(.76); });

  function navTo(node, instant = false) {
    if (unavailable(node)) return;
    if (node === wrap) goToPaper(.88, instant);
    else {
      if (node === $('#celebrations')) document.dispatchEvent(new Event('noor:celebrations-request'));
      node.scrollIntoView({ behavior: instant || gentle ? 'instant' : 'smooth', block: 'start' });
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    if ($('#menuDialog').open) $('#menuDialog').close();
    enter(true);
    navTo(target);
  });

  for (let index = 0; index < 15; index++) {
    const dot = document.createElement('span');
    dot.className = 'firefly';
    dot.style.left = (index * 37 + 11) % 98 + '%';
    dot.style.top = (index * 23 + 35) % 95 + '%';
    dot.style.setProperty('--duration', 8 + index % 6 * 1.7 + 's');
    dot.style.setProperty('--delay', -index * 1.3 + 's');
    $('#fireflies').append(dot);
  }

  const seen = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-in'); seen.unobserve(entry.target); }
  }, { threshold: .08, rootMargin: '0px 0px -15px 0px' });
  $$('.reveal').forEach(element => seen.observe(element));
  const sceneAssets = {
    mehndi: ['folio-cover.webp', 'mehndi-scroll.svg', 'mehndi-courtyard.webp'],
    nikah: ['invitation-stationery.webp', 'invitation-stationery.webp', 'nikah-portrait.webp'],
    walima: ['emerald-inlay.svg', 'emerald-inlay.svg', 'walima-portrait.webp']
  };
  const liveRows = new Map();
  tabs.replaceChildren();
  function art(key, filename) {
    const image = document.createElement('img');
    image.dataset.noorGardenArt = key;
    image.loading = 'lazy';
    image.alt = '';
    image.hidden = true;
    image.src = 'assets/' + filename;
    return image;
  }

  function createEvent(ceremony) {
    const card = document.createElement('article');
    card.className = 'event-card reveal';
    card.dataset.chapter = card.dataset.noorScene = ceremony;
    card.innerHTML = '<button type="button" class="event-image"><img data-ea-event-field="photo" loading="lazy" alt=""><svg aria-hidden="true"><use href="#i-eye"/></svg></button>' +
      '<div class="ceremony-scroll"><div class="scroll-paper"><div class="event-body">' +
      '<p class="eyebrow" data-ea-event-field="subtitle"></p><h3 data-ea-event-field="name"></h3>' +
      '<p class="event-description" data-ea-event-field="description"></p><p class="event-date" data-ea-event-field="date"></p>' +
      '<p class="event-time"><span class="event-weekday"></span><span data-ea-event-field="time"></span></p>' +
      '<p class="event-location" data-ea-event-field="venue"></p><p class="dress-code" data-ea-event-field="dress"></p>' +
      '<div class="event-actions"><button class="text-button calendar-button" type="button" data-ea-event-field="calendarLabel">Save to calendar</button>' +
      '<a class="text-button calendar-button" data-ea-event-field="mapLabel" target="_blank" rel="noopener noreferrer">Get directions</a></div></div></div>' +
      '<img class="scroll-pole scroll-pole-left" src="assets/scroll-pole.svg" loading="lazy" alt="" aria-hidden="true">' +
      '<img class="scroll-pole scroll-pole-right" src="assets/scroll-pole.svg" loading="lazy" alt="" aria-hidden="true"></div>';
    const [scroll, paper, backdrop] = sceneAssets[ceremony] || sceneAssets.nikah;
    card.append(art('scroll-paper', scroll), art('event-paper', paper), art('scene-backdrop', backdrop));
    const tab = document.createElement('button');
    tab.type = 'button';
    return { card, tab, ceremony, defaultImage: 'assets/' + backdrop };
  }

  function updateEvent(row, event, index) {
    const { card, tab } = row;
    card.dataset.noorEventId = event.id;
    tab.dataset.ceremony = String(index);
    tab.dataset.noorEventId = event.id;
    tab.dataset.eaEventField = 'tabLabel';
    tab.dataset.eaEventKey = event.id;
    tab.dataset.eaEventIndex = String(event.sourceIndex ?? index);
    tab.setAttribute('aria-pressed', String(index === 0));
    text(tab, event.name);
    for (const field of $$('[data-ea-event-field]', card)) {
      field.dataset.eaEventKey = event.id;
      field.dataset.eaEventIndex = String(event.sourceIndex ?? index);
    }
    const title = $('[data-ea-event-field="name"]', card);
    title.dataset.eaEventName = String(event.sourceIndex ?? index);
    title.dataset.eaEventId = event.id;
    for (const key of ['name', 'subtitle', 'description', 'date', 'time', 'venue', 'dress']) {
      const element = $('[data-ea-event-field="' + key + '"]', card);
      text(element, event[key]);
      element.hidden = !event[key];
    }
    const day = $('.event-weekday', card);
    text(day, event.day && event.time ? event.day + ' · ' : event.day);
    day.hidden = !event.day;
    $('.event-time', card).hidden = !event.day && !event.time;
    const artButton = $('.event-image', card);
    artButton.dataset.eventImage = event.id;
    artButton.setAttribute('aria-label', 'Open the ' + event.name + ' image');
    const image = $('img', artButton);
    const from = event.image || row.defaultImage;
    if (image.dataset.noorSource !== from) {
      image.dataset.noorSource = from;
      image.src = from;
    }
    image.alt = event.name + ' celebration artwork';
    const calendar = $('[data-ea-event-field="calendarLabel"]', card);
    calendar.dataset.calendar = event.id;
    calendar.hidden = !(event.allDay || event.start);
    text(calendar, event.calendarLabel ?? 'Save to calendar');
    const map = $('[data-ea-event-field="mapLabel"]', card);
    text(map, event.mapLabel ?? 'Get directions');
    href(map, event.mapUrl);
    $('.event-actions', card).hidden = calendar.hidden && !event.mapUrl;
  }

  function renderEvents() {
    const active = new Set();
    const oldOrder = [...liveRows.keys()];
    let changed = oldOrder.length !== C.events.length;
    C.events.forEach((event, index) => {
      if (!event.name) return;
      const ceremony = Object.hasOwn(sceneAssets, event.ceremony) ? event.ceremony : 'nikah';
      let row = liveRows.get(event.id);
      if (!row || row.ceremony !== ceremony) {
        row?.card.remove();
        row?.tab.remove();
        row = createEvent(ceremony);
        liveRows.set(event.id, row);
        seen.observe(row.card);
        changed = true;
      }
      active.add(event.id);
      updateEvent(row, event, index);
      if (grid.children[index] !== row.card) { grid.insertBefore(row.card, grid.children[index] ?? null); changed = true; }
      if (tabs.children[index] !== row.tab) tabs.insertBefore(row.tab, tabs.children[index] ?? null);
    });
    for (const [id, row] of liveRows) if (!active.has(id)) {
      seen.unobserve(row.card);
      row.card.remove();
      row.tab.remove();
      liveRows.delete(id);
      changed = true;
    }
    tabs.hidden = active.size < 2;
    if (changed) {
      window.NoorGardenArtwork?.register(grid);
      document.dispatchEvent(new Event('noor:events-changed'));
    }
  }

  const timer = $('.countdown');
  const dateButton = $('#saveDate');
  function countdown() {
    const seconds = C.weddingDate instanceof Date ? Math.max(0, Math.floor((C.weddingDate.getTime() - Date.now()) / 1000)) : null;
    timer.hidden = seconds === null;
    if (seconds === null) return;
    const values = { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
    for (const [key, value] of Object.entries(values)) text($('#' + key), String(value).padStart(key === 'days' ? 3 : 2, '0'));
  }
  setInterval(countdown, 1000);

  const icsEscape = value => String(value ?? '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  const utc = date => new Date(date).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const dayKey = value => value.replace(/-/g, '');
  function exclusiveDay(day) {
    const date = new Date(day + 'T00:00:00Z');
    date.setUTCDate(date.getUTCDate() + 1);
    return date.toISOString().slice(0, 10);
  }
  function saveCalendar(event) {
    if (!event?.allDay && !event?.start) return;
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Everafter//Wedding Invitation//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:' + icsEscape([C.projectId || 'noor-garden-preview', event.id].join('-')) + '@everafter',
      'DTSTAMP:' + utc(new Date())];
    if (!event.start && event.allDay) lines.push('DTSTART;VALUE=DATE:' + dayKey(event.allDay), 'DTEND;VALUE=DATE:' + dayKey(exclusiveDay(event.allDay)));
    else {
      lines.push('DTSTART:' + utc(event.start));
      if (event.end) lines.push('DTEND:' + utc(event.end));
    }
    const couple = [C.bride, C.groom].filter(Boolean).join(' & ');
    lines.push('SUMMARY:' + icsEscape([couple, event.name].filter(Boolean).join(' — ')), 'LOCATION:' + icsEscape(event.venue),
      'DESCRIPTION:' + icsEscape(event.description), 'END:VEVENT', 'END:VCALENDAR', '');
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = (event.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'celebration') + '.ics';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  grid.addEventListener('click', event => {
    const calendar = event.target.closest('[data-calendar]');
    if (calendar) saveCalendar(C.events.find(item => item.id === calendar.dataset.calendar));
  });
  dateButton.addEventListener('click', () => {
    const ceremony = C.events.find(event => event.ceremony === 'nikah') || C.events[0];
    saveCalendar({ id: 'wedding-date', name: ceremony?.name || 'Wedding', venue: C.venue, description: ceremony?.description,
      start: C.weddingDate, end: C.weddingDate && new Date(C.weddingDate.getTime() + 10800000), allDay: !C.weddingDate && C.weddingDay });
  });

  function showDialog(dialog) {
    lastFocus = document.activeElement;
    dialog.showModal();
    body.classList.add('has-dialog');
  }
  for (const dialog of $$('dialog')) {
    $('[data-close]', dialog)?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!$('dialog[open]')) body.classList.remove('has-dialog');
      if (lastFocus?.isConnected && !unavailable(lastFocus)) lastFocus.focus({ preventScroll: true });
    });
  }
  $('#menuButton').addEventListener('click', () => showDialog($('#menuDialog')));

  function renderGallery() {
    const image = galleryItems[galleryIndex];
    if (!image) { gallery.close(); return; }
    $('#galleryImage').src = image.src;
    $('#galleryImage').alt = image.alt;
    text($('#galleryCaption'), image.caption);
    $('#galleryPrev').hidden = $('#galleryNext').hidden = galleryItems.length < 2;
  }
  function albumPhotos() {
    return $$('.gallery-item:not([hidden])').map(card => ({
      index: Number(card.dataset.gallery), src: $('img', card).src,
      alt: $('img', card).alt, caption: $('span', card).textContent
    }));
  }
  function openGallery(items, index) {
    galleryItems = items;
    galleryIndex = Math.max(0, index);
    renderGallery();
    if (items.length && !gallery.open) showDialog(gallery);
  }
  $('.gallery-grid').addEventListener('click', event => {
    const card = event.target.closest('.gallery-item');
    if (!card || card.hidden) return;
    const photos = albumPhotos();
    galleryEvent = '';
    openGallery(photos, photos.findIndex(photo => photo.index === Number(card.dataset.gallery)));
  });
  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-event-image]');
    if (!button) return;
    const image = $('img', button), active = C.events.find(item => item.id === button.dataset.eventImage);
    if (!active || !image?.src) return;
    galleryEvent = active.id;
    openGallery([{ src: image.src, alt: image.alt, caption: active.subtitle || active.name }], 0);
  });
  function turnGallery(step) {
    if (galleryItems.length < 2) return;
    galleryIndex = (galleryIndex + step + galleryItems.length) % galleryItems.length;
    renderGallery();
  }
  $('#galleryPrev').addEventListener('click', () => turnGallery(-1));
  $('#galleryNext').addEventListener('click', () => turnGallery(1));
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    turnGallery(event.key === 'ArrowRight' ? 1 : -1);
  });

  $('#copyAddress').addEventListener('click', async () => {
    const address = [C.venue, C.address].filter(Boolean).join(', ');
    if (!address) return;
    try { await navigator.clipboard.writeText(address); text($('#copyStatus'), 'Address copied.'); }
    catch (_) { text($('#copyStatus'), address); }
  });

  const audio = $('#gardenAudio'), sound = $('#soundToggle');
  audio.volume = .2;
  function syncSound() {
    if (window.EAMusic?.suppressesNative()) return;
    const playing = !audio.paused;
    sound.setAttribute('aria-pressed', String(playing));
    sound.setAttribute('aria-label', playing ? 'Turn garden sound off' : 'Turn garden sound on');
    $('use', sound).setAttribute('href', playing ? '#i-sound' : '#i-muted');
  }
  const stopSound = () => { audio.pause(); syncSound(); };
  window.EAMusic?.registerNative(stopSound);
  audio.addEventListener('play', syncSound);
  audio.addEventListener('pause', syncSound);
  async function startSound(manual = false) {
    if (!audio.paused) return;
    try { await audio.play(); syncSound(); }
    catch (_) {
      if (manual && audio.paused && !window.EAMusic?.suppressesNative()) sound.setAttribute('aria-label', 'Garden sound unavailable. Try again.');
    }
  }
  const stopAutomaticSound = window.EAMusic?.onNativeGesture?.(sound, () => startSound());
  sound.addEventListener('click', () => {
    if (window.EAMusic?.suppressesNative()) return;
    if (!audio.paused) { stopAutomaticSound?.(); stopSound(); return; }
    startSound(true);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSound(); });
  addEventListener('pagehide', stopSound);

  function refresh() {
    renderEvents();
    C.photos.forEach(photo => {
      const index = photo.index;
      const card = $('[data-gallery="' + index + '"]');
      if (!card) return;
      const image = $('img', card);
      if (image.dataset.noorSource !== photo.src) {
        image.dataset.noorSource = photo.src;
        image.src = photo.src;
      }
      image.alt = photo.alt || photo.caption || 'Wedding album photo ' + (index + 1);
      text($('span', card), photo.caption);
      card.hidden = !photo.src;
    });
    $$('.gallery-item').forEach(card => { if (!C.photos.some(photo => photo.index === Number(card.dataset.gallery) && photo.src)) card.hidden = true; });
    if (gallery.open && (galleryEvent ? !liveRows.has(galleryEvent) : !C.photos.some(photo => photo.src))) gallery.close();
    dateButton.hidden = !C.weddingDay;
    countdown();
    if (state !== 'open' && !model.openingEnabled()) enter(true);
    schedule();
  }

  function showSection(section) {
    initialPreview = false;
    requestedFolio = null;
    if (section === 'opening' && model.openingEnabled()) { if (state !== 'closed') replay(); return; }
    enter(true);
    navTo(model.sectionTarget(section), true);
  }
  window.NoorGardenScenes = Object.freeze({ showSection, refresh });
  document.addEventListener('noor:configuration', refresh);

  if (model.builder) {
    document.addEventListener('ea:keepsake-preview-target', event => {
      const node = event.detail?.element;
      if (!(node instanceof Element)) return;
      if (node.closest('#cover')) { showSection('opening'); return; }
      enter(true);
      if (node.closest('#menuDialog')) {
        const dialog = $('#menuDialog');if (!dialog.open) showDialog(dialog);return;
      }
      const card = node.closest('.event-card');
      if (card) { window.NoorGardenCeremonies?.show(card.dataset.noorEventId, true); return; }
      if (node.closest('#invitation')) {
        requestedFolio = node.closest('.paper-flaps') ? .4 : .88;
        goToPaper(requestedFolio, true);
      } else if (node.closest('#date')) {
        document.dispatchEvent(new CustomEvent('noor:date-preview', { detail: { revealed: Boolean(node.closest('.revealed-date,.date-details')) } }));
        navTo($('#date'), true);
      } else {
        const galleryCard = node.closest('.gallery-item');
        if (galleryCard) document.dispatchEvent(new CustomEvent('noor:album-preview', { detail: Number(galleryCard.dataset.gallery) }));
        navTo(node.closest('section,footer'), true);
      }
    });
    for (const action of ['pointerdown', 'wheel']) addEventListener(action, () => { requestedFolio = null; schedule(); }, { passive: true });
  }
  document.addEventListener('DOMContentLoaded', () => {
    if (initialPreview) requestAnimationFrame(() => showSection(model.initialSection));
    else if (model.shouldSkipOpening()) enter(true);
    if (location.hash && !model.builder) { enter(true); requestAnimationFrame(() => navTo(document.getElementById(location.hash.slice(1)), true)); }
  }, { once: true });
  motion();
  refresh();
})();
