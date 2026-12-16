(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, value));
  const ease = value => { const x = clamp(value); return x * x * (3 - 2 * x); };
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
  const announce = message => { $('#announcement').textContent = message; };
  const template = window.ChandniTemplate;
  if (!template) return;
  const parameters = template.params;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  const hero = $('.hero'), opening = $('.opening'), contents = $('#contents'), photo = $('#photo-dialog');
  const duration = 6800;
  const fixedPose = parameters.has('pose') ? clamp(Number(parameters.get('pose')) || 0) : null;
  const fixedBook = parameters.has('bookPose') ? clamp(Number(parameters.get('bookPose')) || 0) : null;
  const fixedLid = parameters.has('lidPose') ? clamp(Number(parameters.get('lidPose')) || 0) : null;
  let dateKey = template.dateStateKey();
  let entered = false, playing = false, pendingOpening = null, time = 0, lastTime = 0, paused = false, pulled = 0;
  const motionSetting = $('#gentle-motion');
  let preferredGentle = read('chandni-gentle') === 'true';
  let gentle = reduced.matches || preferredGentle;
  let bookProgress = 0, bookHold = 0, promiseTime = 0, dateRevealed = false;
  let selectedEvent = Math.round(clamp(Number(parameters.get('event')) || 0, 0, 2));
  let selectedEventId = '';
  let editorLayer;
  let soundOn = false, audio;
  history.scrollRestoration = 'manual';
  if (!location.hash) scrollTo({ top: 0, behavior: 'instant' });

  function lock(value) {
    $$('.invitation>section:not(.hero), .invitation>footer, .guest-controls, .hero-reading').forEach(node => { node.inert = value; });
  }
  function setGentle(value) {
    const anchor = entered && gentle !== value ? $$('.invitation>[id]').find(node => {
      const rect = node.getBoundingClientRect(); return rect.top <= innerHeight * .4 && rect.bottom > innerHeight * .4;
    }) : null;
    gentle = value; document.body.classList.toggle('gentle', value); motionSetting.checked = preferredGentle;
    if (playing && value) finish();
    if (anchor) requestAnimationFrame(() => anchor.scrollIntoView({ block: 'start', behavior: 'instant' }));
  }
  setGentle(gentle); lock(true);
  function paintOpening(progress) {
    const seconds = progress * duration / 1000;
    const cloth = ease((seconds - .5) / 2.95), camera = ease((seconds - 1.45) / 4.1);
    hero.style.setProperty('--cloth-open', cloth.toFixed(5));
    hero.style.setProperty('--camera', camera.toFixed(5));
    hero.style.setProperty('--opening-alpha', (1 - ease((seconds - 5.4) / .4)).toFixed(5));
    hero.style.setProperty('--cover-alpha', (1 - ease(seconds / .55)).toFixed(5));
    hero.style.setProperty('--light', ease(seconds / .5).toFixed(5));
    hero.style.setProperty('--pull', `${pulled * (1 - ease(seconds / 1.1))}px`);
    window.ChandniCloth?.render(cloth);
    $$('.hero-ink').forEach((node, index) => {
      const portrait = node.classList.contains('hero-portrait');
      const ink = progress === 1 ? 1 : ease((seconds - (portrait ? 3.6 : 4.45 + index * .19)) / (portrait ? 1 : .8));
      node.style.opacity = ink;
      node.style.transform = portrait ? `translateY(${(1 - camera) * 16}px) scale(${.86 + camera * .14})` : `translateY(${(1 - ink) * 13}px)`;
    });
    hero.dataset.progress = progress.toFixed(4);
  }
  paintOpening(fixedPose ?? 0);
  function finish() {
    pendingOpening = null;
    entered = true; playing = false; time = duration; paintOpening(1);
    opening.hidden = true; document.body.classList.remove('waiting', 'revealing'); document.body.classList.add('entered');
    $('.hero-reading').setAttribute('aria-hidden', 'false'); lock(false);
  }
  const prepared = Promise.allSettled([
    ...$$('.hero img').map(image => image.decode?.() || Promise.resolve()),
    document.fonts.ready, window.ChandniCloth?.loaded || Promise.resolve()
  ]).then(() => { hero.dataset.ready = 'true'; $('#loading-status').textContent = ''; });
  async function begin(skip = false) {
    if (entered) return;
    if (!skip && (playing || pendingOpening)) return;
    // A tall dedication can move the viewport while the guest reaches Skip.
    // Both paths into the invitation must land on the complete first page.
    scrollTo({ top: 0, behavior: 'instant' });
    if (skip) { finish(); return; }
    $('#pull-lantern').disabled = true; hero.classList.add('gesture-used');
    const attempt = pendingOpening = {};
    await prepared;
    if (pendingOpening !== attempt || entered) return;
    pendingOpening = null;
    if (gentle) { finish(); return; }
    playing = true; time = 0; lastTime = 0;
    document.body.classList.add('revealing'); opening.setAttribute('aria-label', 'The silk is opening into our moonlit garden');
  }
  const heroCopy = $('.hero-copy'), heroNames = $('.hero-names'), heroLine = $('.hero-line');
  const coverCopy = $('.cover-copy'), coverIdentity = $('.cover-identity'), coverNames = $('.cover-names');
  const openingInstruction = $('.opening-instruction');
  const namePieces = [...heroNames.children], coverPieces = [...coverNames.children];
  function fitNameBlock(block, heading, minimum = 12) {
    const property = '--chandni-wrapped-fit';
    block.style.removeProperty(property);
    const available = block.clientHeight;
    if (!available || block.scrollHeight <= available + 1) return 0;
    const baseSize = parseFloat(getComputedStyle(heading).fontSize) || 24;
    let low = Math.min(1, minimum / baseSize), high = 1;
    for (let pass = 0; pass < 7; pass++) {
      const scale = (low + high) / 2;
      block.style.setProperty(property, String(scale));
      if (block.scrollHeight <= available + 1) low = scale;
      else high = scale;
    }
    block.style.setProperty(property, String(low));
    return Math.max(0, block.scrollHeight - available);
  }
  function fitNames() {
    hero.style.removeProperty('--chandni-hero-min-height');
    hero.classList.remove('more-name-room');
    heroCopy.classList.remove('long-names');
    heroNames.style.removeProperty('--chandni-hero-fit');
    const pieces = namePieces.filter(node => !node.hidden);
    const separator = pieces.find(node => node.tagName === 'I');
    const names = pieces.filter(node => node !== separator);
    const gap = parseFloat(getComputedStyle(heroNames).columnGap) || 0;
    const reserved = (separator?.getBoundingClientRect().width || 0) + gap * Math.max(0, pieces.length - 1) + 20;
    const nameWidth = () => names.reduce((width, node) => width + node.getBoundingClientRect().width, 0);
    const letters = nameWidth();
    const availableHeight = heroLine.offsetTop - heroNames.offsetTop - 5;
    const fit = Math.min(1, (heroNames.clientWidth - reserved) / Math.max(1, letters), availableHeight / Math.max(1, heroNames.clientHeight));
    if (fit >= .64) heroNames.style.setProperty('--chandni-hero-fit', String(fit));
    const long = fit < .64 || nameWidth() + reserved > heroNames.clientWidth + 1;
    heroCopy.classList.toggle('long-names', long);
    if (long) {
      heroNames.style.removeProperty('--chandni-hero-fit');
      const missing = fitNameBlock(heroCopy, heroNames);
      if (missing > 1) {
        const height = hero.clientHeight;
        const added = Math.ceil((missing + 5) / Math.max(.4, 1 - heroCopy.offsetTop / height));
        hero.style.setProperty('--chandni-hero-min-height', (height + added) + 'px');
        hero.classList.add('more-name-room');
        fitNameBlock(heroCopy, heroNames);
      }
    }

    if (opening.hidden) return;
    opening.classList.remove('compact-identity');
    coverCopy.classList.remove('long-names');
    coverNames.style.removeProperty('--chandni-cover-fit');
    const coverWidth = Math.max(0, ...coverPieces.map(node => node.getBoundingClientRect().width));
    const coverFit = Math.min(1, (coverNames.clientWidth - 14) / Math.max(1, coverWidth));
    coverCopy.classList.toggle('long-names', coverFit < .52);
    if (coverFit >= .52) coverNames.style.setProperty('--chandni-cover-fit', String(coverFit));
    else {
      const missing = fitNameBlock(coverIdentity, coverNames);
      const gap = openingInstruction.offsetTop - coverIdentity.offsetTop - coverIdentity.scrollHeight;
      if (missing > 1 || gap < 5) {
        opening.classList.add('compact-identity');
        fitNameBlock(coverIdentity, coverNames, 11);
      }
    }
  }
  let fitFrame = 0;
  function scheduleNameFit() {
    if (fitFrame) return;
    fitFrame = requestAnimationFrame(() => { fitFrame = 0; fitNames(); });
  }
  const nameObserver = new MutationObserver(scheduleNameFit);
  for (const piece of [...namePieces, ...coverPieces]) {
    nameObserver.observe(piece, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'hidden'] });
  }
  new ResizeObserver(scheduleNameFit).observe(hero);
  document.fonts.ready.then(scheduleNameFit);
  fitNames();
  const lantern = $('#pull-lantern'); let pullStart = null, suppressPullClick = 0;
  lantern.addEventListener('pointerdown', event => {
    if (playing || entered || event.button !== 0) return;
    pullStart = { id: event.pointerId, y: event.clientY, moved: 0 };
    lantern.setPointerCapture(event.pointerId); lantern.classList.add('dragging'); hero.classList.add('gesture-used');
  });
  lantern.addEventListener('pointermove', event => {
    if (!pullStart || event.pointerId !== pullStart.id) return;
    pullStart.moved = clamp(event.clientY - pullStart.y, 0, 95);
    hero.style.setProperty('--pull', `${pullStart.moved}px`); hero.style.setProperty('--light', clamp(pullStart.moved / 50));
  });
  function endPull(event) {
    if (!pullStart || event.pointerId !== pullStart.id) return;
    const movement = pullStart.moved; pullStart = null; lantern.classList.remove('dragging');
    if (movement > 8) suppressPullClick = performance.now() + 450;
    if (movement >= 42) { pulled = movement; begin(); }
    else { hero.style.setProperty('--pull', '0px'); hero.style.setProperty('--light', '0'); }
  }
  lantern.addEventListener('pointerup', endPull);
  lantern.addEventListener('pointercancel', () => { pullStart = null; lantern.classList.remove('dragging'); if (!playing) hero.style.setProperty('--pull', '0px'); });
  lantern.addEventListener('click', () => { if (performance.now() >= suppressPullClick) begin(); });
  $('#skip-opening').addEventListener('click', () => begin(true));
  $('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    begin(true).then(() => jumpTo($('.explore').hash));
  });
  window.addEventListener('pageshow', () => { if (!entered && !location.hash) scrollTo({ top: 0, behavior: 'instant' }); });

  /* Live typography retains its semantic emphasis and Arabic letter shaping. */
  const lineGroups = new Map();
  $$('[data-reveal]').forEach(node => {
    if (node.matches('.script-heading, [data-chandni-bind], [data-chandni-layer]')) return;
    const lines = [[]]; [...node.childNodes].forEach(child => child.nodeName === 'BR' ? lines.push([]) : lines.at(-1).push(child));
    const group = node.closest('.family-copy') || node; let index = lineGroups.get(group) || 0;
    lines.forEach(children => {
      const mask = document.createElement('span'); mask.className = 'reveal-line';
      const ink = document.createElement('span'); ink.className = 'reveal-ink'; ink.style.setProperty('--line-index', index++);
      children.forEach(child => ink.append(child)); mask.append(ink); node.append(mask);
    });
    $$(':scope>br', node).forEach(child => child.remove()); lineGroups.set(group, index);
  });
  const textObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    const longPromise = entry.target.closest('.promise-section.long-copy');
    if (entry.isIntersecting && (longPromise || entry.intersectionRatio >= .18)) entry.target.classList.add('revealed-text');
    if (!entry.isIntersecting && entry.target.closest('.promise-section')) entry.target.classList.remove('revealed-text');
  }), { threshold: [0,.18], rootMargin: '0px 0px -5% 0px' });
  const revealTargets = $$('[data-reveal]').filter(node => !node.closest('.family-copy'));
  revealTargets.forEach(node => textObserver.observe(node));
  const ambientRoots = $$('.hero, .family-stage, .promise-section, .date-section, .celebrations, .memories, .venue, .reply');
  ambientRoots.forEach((node, sceneIndex) => {
    const layer = document.createElement('div'); layer.className = 'ambient ambient-night'; layer.setAttribute('aria-hidden', 'true');
    for (let index = 0; index < 9; index++) {
      const point = document.createElement('i');
      point.style.setProperty('--x', `${index % 2 ? 87 + index % 7 : 2 + index % 8}%`);
      point.style.setProperty('--y', `${57 + index * 5 % 36}%`);
      point.style.setProperty('--delay', `${-(index * 1.3 + sceneIndex)}s`);
      point.style.setProperty('--period', `${6 + index % 5}s`); layer.append(point);
    }
    const moth = document.createElement('span'); moth.className = 'flower-moth';
    const body = document.createElement('span'); body.className = 'moth-body';
    ['left', 'right'].forEach(side => { const wing = document.createElement('span'); wing.className = `moth-wing moth-${side}`; const art = document.createElement('img'); art.src = 'assets/garden-butterfly-v2.webp'; art.alt = ''; wing.append(art); body.append(wing); });
    moth.append(body); layer.append(moth); node.append(layer);
  });
  const sceneObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('in-view', entry.isIntersecting)), { threshold: .12 });
  ambientRoots.forEach(node => sceneObserver.observe(node));

  const family = $('#family'), book = $('.keepsake'), familyCopy = $('.family-copy');
  const promise = $('#promise'), promiseWords = $('.promise-words'), voices = $('.vow-voices');
  const vowLines = $$('.voice', voices), controls = $('.guest-controls');
  function letterOverflow() {
    const lastLine = [...familyCopy.children].findLast(line => line.offsetHeight);
    return lastLine ? lastLine.offsetTop + lastLine.offsetHeight - familyCopy.clientHeight : 0;
  }
  function fitChapters() {
    family.classList.remove('compact-copy', 'long-copy');
    if (!family.hidden) {
      const surplus = letterOverflow();
      if (surplus > 3 && surplus < 80) family.classList.add('compact-copy');
      if (letterOverflow() > 3) {
        family.classList.remove('compact-copy');
        family.classList.add('long-copy');
      }
    }

    promise.classList.remove('long-copy');
    if (!promise.hidden && (promiseWords.offsetTop + promiseWords.offsetHeight + 18 > voices.offsetTop ||
        voices.offsetTop + voices.offsetHeight + 24 > promise.clientHeight)) promise.classList.add('long-copy');
  }
  let chapterFrame = 0;
  function scheduleChapterFit() {
    if (chapterFrame) return;
    chapterFrame = requestAnimationFrame(() => { chapterFrame = 0; fitChapters(); });
  }
  const chapterObserver = new MutationObserver(scheduleChapterFit);
  for (const copy of [familyCopy, promiseWords, voices]) {
    chapterObserver.observe(copy, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'hidden'] });
  }
  window.addEventListener('resize', scheduleChapterFit);
  document.fonts.ready.then(scheduleChapterFit);
  document.addEventListener('chandni:configuration', scheduleChapterFit);
  fitChapters();

  function paintBook(value) {
    const p = ease(value);
    family.style.setProperty('--book-open', p.toFixed(5)); family.style.setProperty('--book-copy', ease((p - .79) / .21).toFixed(5));
    family.classList.toggle('book-ready', p > .85); family.dataset.progress = value.toFixed(4);
  }
  paintBook(fixedBook ?? 0);
  function updateBook(dt, top, bottom) {
    if (family.hidden) return;
    if (editorLayer?.closest('.keepsake')) return;
    let next = bookProgress;
    if (gentle || fixedBook !== null) next = gentle ? 1 : fixedBook;
    else {
      const chapter = family.getBoundingClientRect(), object = book.getBoundingClientRect();
      const viewportHeight = bottom - top;
      const visible = Math.min(bottom, object.bottom) - Math.max(top, object.top);
      const inReadingArea = object.top < top + viewportHeight * .43 &&
        visible >= Math.min(object.height * .58, viewportHeight * .5);
      if (object.top >= bottom || chapter.bottom <= top + 1) bookHold = 0;
      else if (inReadingArea) bookHold += dt;
      else if (bookHold < 280) bookHold = 0;
      if (bookHold < 280) next = 0;
      else if (visible > 0) next = clamp(next + dt / 1850);
    }
    if (next !== bookProgress) {
      bookProgress = next;
      paintBook(next);
    }
  }
  function updatePromise(dt, top, bottom) {
    if (promise.hidden) return;
    const box = voices.getBoundingClientRect(), controlBounds = controls.getBoundingClientRect();
    const readingBottom = controlBounds.height ? Math.min(bottom, controlBounds.top) : bottom;
    const visible = Math.min(readingBottom, box.bottom) - Math.max(top, box.top);
    if (box.top >= bottom || (box.bottom <= top && promise.getBoundingClientRect().bottom <= top + 1)) promiseTime = 0;
    else if (visible >= Math.min(box.height * .6, (bottom - top) * .45)) promiseTime += dt;
    vowLines.forEach((voice, index) =>
      voice.classList.toggle('spoken', gentle || (editorLayer && voice.contains(editorLayer)) || promiseTime > 450 + index * 1250)
    );
  }

  /* The moon stays open while guests read this visit. */
  const date = $('#date'), lid = $('#moon-lid'); let dateDrag = null, suppressDateClick = 0;
  const dateWish = $('.date-wish');
  function fitDateWish() {
    dateWish.style.setProperty('--chandni-date-wish-height', dateWish.scrollHeight + 'px');
  }
  const dateWishObserver = new ResizeObserver(fitDateWish);
  [...dateWish.children].forEach(node => dateWishObserver.observe(node));
  document.fonts.ready.then(fitDateWish);
  const dateInstruction = $('[data-chandni-layer="date-instruction"]');
  const discoveredDate = $('[data-chandni-layer="date-discovered"]');
  const discoveredNote = $('[data-chandni-layer="date-discovered-note"]');
  function reflectDate(revealed) {
    if (revealed) fitDateWish();
    dateRevealed = revealed;
    date.style.setProperty('--lid-drag', '0px');
    date.style.setProperty('--lid-open', revealed ? '1' : '0');
    date.classList.toggle('revealed', revealed);
    lid.tabIndex = revealed ? -1 : 0;
    lid.setAttribute('aria-hidden', String(revealed));
    $('#reveal-date').disabled = revealed;
    $('#celebrate-again').hidden = !revealed;
    dateInstruction.hidden = revealed;
    discoveredDate.hidden = !revealed || !discoveredDate.textContent;
    discoveredNote.hidden = !revealed;
  }
  function showDate() {
    if (dateRevealed || date.hidden) return;
    reflectDate(true);
    const announcement = template.dateAnnouncement();
    if (announcement) announce(announcement);
    startCelebration();
  }
  lid.addEventListener('pointerdown', event => {
    if (dateRevealed || event.button !== 0) return;
    dateDrag = { id: event.pointerId, x: event.clientX, delta: 0 }; lid.setPointerCapture(event.pointerId); lid.classList.add('dragging'); date.classList.add('drag-used');
  });
  lid.addEventListener('pointermove', event => {
    if (!dateDrag || event.pointerId !== dateDrag.id) return;
    dateDrag.delta = clamp(event.clientX - dateDrag.x, -140, 0); date.style.setProperty('--lid-drag', `${dateDrag.delta}px`);
  });
  function endDate(event) {
    if (!dateDrag || event.pointerId !== dateDrag.id) return;
    const delta = dateDrag.delta; dateDrag = null; lid.classList.remove('dragging');
    if (Math.abs(delta) > 8) suppressDateClick = performance.now() + 450;
    if (delta < -55) showDate(); else date.style.setProperty('--lid-drag', '0px');
  }
  lid.addEventListener('pointerup', endDate);
  lid.addEventListener('pointercancel', () => { dateDrag = null; lid.classList.remove('dragging'); date.style.setProperty('--lid-drag', '0px'); });
  lid.addEventListener('click', () => { if (performance.now() >= suppressDateClick) showDate(); });
  $('#reveal-date').addEventListener('click', () => showDate()); $('#celebrate-again').addEventListener('click', startCelebration);

  const burst = $('#celebration'), burstContext = burst.getContext('2d');
  const petalImages = ['assets/jasmine-petal-v2.webp', 'assets/gold-ribbon-v3.webp'].map(src => { const img = new Image(); img.src = src; return img; });
  const petalsReady = Promise.allSettled(petalImages.map(image => image.decode()));
  let celebrationAge = 0, celebrationActive = false, pieces = [], burstWidth = 0, burstHeight = 0, burstTop = 0, celebrationCount = 0;
  let celebrationAttempt = 0;
  const fixedCelebration = parameters.has('celebratePose') ? clamp(Number(parameters.get('celebratePose')) || 0, 0, 4) : null;
  let fixedCelebrationStarted = false;
  async function startCelebration() {
    const attempt = ++celebrationAttempt;
    date.dataset.celebrations = ++celebrationCount;
    if (gentle || reduced.matches) return;
    await petalsReady;
    if (attempt !== celebrationAttempt || gentle || !burstContext ||
      (fixedCelebration === null && !dateRevealed) || petalImages.some(image => !image.naturalWidth)) return;
    burst.hidden = false;
    const rect = burst.getBoundingClientRect(), dateRect = $('.moon-case').getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
    burstWidth = rect.width; burstHeight = rect.height; burstTop = clamp(dateRect.top, burstHeight * .12, burstHeight * .4);
    burst.width = Math.round(burstWidth * ratio); burst.height = Math.round(burstHeight * ratio); burstContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    let seed = 91 + celebrationCount;
    const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    pieces = Array.from({ length: 50 }, (_, index) => ({
      image: petalImages[index % 2], x: (index % 2 ? .83 : .17) * burstWidth,
      vx: (index % 2 ? -1 : 1) * (25 + random() * 65), vy: -45 + random() * 80,
      size: 20 + random() * 19, delay: random() * .8, spin: (random() - .5) * 6, phase: random() * 6.28
    }));
    celebrationAge = 0; celebrationActive = true;
  }
  function paintCelebration(seconds) {
    burstContext.clearRect(0, 0, burstWidth, burstHeight);
    pieces.forEach(piece => {
      const t = seconds - piece.delay; if (t < 0) return;
      burstContext.save(); burstContext.translate(piece.x + piece.vx * t + Math.sin(t * 3 + piece.phase) * 10, burstTop + piece.vy * t + 83 * t * t);
      burstContext.rotate(piece.phase + t * piece.spin); burstContext.scale(1, .35 + .65 * Math.abs(Math.cos(t * 4 + piece.phase)));
      burstContext.globalAlpha = clamp((4 - t) / .8) * .9; burstContext.drawImage(piece.image, -piece.size / 2, -piece.size / 2, piece.size, piece.size); burstContext.restore();
    });
  }
  function resetDate() {
    dateDrag = null;
    suppressDateClick = 0;
    lid.classList.remove('dragging');
    date.classList.remove('drag-used');
    celebrationAttempt++;
    celebrationActive = false;
    burst.hidden = true;
    reflectDate(false);
  }
  reflectDate(false);
  if (fixedLid !== null) {
    if (fixedLid === 1) reflectDate(true);
    else { date.style.setProperty('--lid-open', fixedLid); }
  }

  const track = $('.celebration-track'), eventWindow = $('.celebration-window');
  const tabs = $('.event-tabs');
  function syncEventHeight() {
    const active = $('.event-panel.current', track);
    if (eventWindow.classList.contains('has-long-caption') && active) {
      eventWindow.style.setProperty('--chandni-active-event-height', active.offsetHeight + 'px');
    } else eventWindow.style.removeProperty('--chandni-active-event-height');
  }
  const eventHeightObserver = new ResizeObserver(syncEventHeight);
  let captionFrame = 0;
  function scheduleCaptionFit() {
    if (captionFrame) return;
    captionFrame = requestAnimationFrame(() => {
      captionFrame = 0;
      let hasLongCaption = false;
      for (const panel of $$('.event-panel', track)) {
        panel.classList.remove('long-caption');
        const artwork = $('.event-image', panel), caption = $('.event-image-caption', panel);
        const height = artwork.clientHeight;
        if (!height || caption.offsetHeight <= height * .55) continue;
        artwork.style.setProperty('--chandni-event-art-height', height + 'px');
        panel.classList.add('long-caption');
        hasLongCaption = true;
      }
      eventWindow.classList.toggle('has-long-caption', hasLongCaption);
      syncEventHeight();
    });
  }
  new MutationObserver(records => {
    if (records.some(record => record.target.closest?.('.event-image-caption') || record.target.parentElement?.closest('.event-image-caption'))) scheduleCaptionFit();
  }).observe(track, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'hidden'] });
  window.addEventListener('resize', scheduleCaptionFit);
  document.fonts.ready.then(scheduleCaptionFit);

  new IntersectionObserver(entries => entries.forEach(entry => {
    const visible = entry.isIntersecting && (entry.intersectionRatio >= .08 || eventWindow.classList.contains('has-long-caption'));
    entry.target.classList.toggle('events-inview', visible);
  }), { threshold: [0, .08] }).observe($('#celebrations'));
  function syncEvents() {
    const panels = $$('.event-panel', track);
    const selectedIndex = panels.findIndex(panel => panel.dataset.eventId === selectedEventId);
    selectEvent(selectedIndex < 0 ? Math.min(selectedEvent, Math.max(0, panels.length - 1)) : selectedIndex);
    scheduleCaptionFit();
  }
  function selectEvent(index, focus = false, instant = false) {
    const panels = $$('.event-panel', track), count = panels.length;
    selectedEvent = count ? (index % count + count) % count : 0;
    selectedEventId = panels[selectedEvent]?.dataset.eventId || '';
    if (instant) eventWindow.classList.add('layer-jump');
    track.style.setProperty('--event-index', selectedEvent);
    track.style.setProperty('--event-drag', '0px');
    panels.forEach((panel, i) => {
      const active = i === selectedEvent;
      panel.classList.toggle('current', active);
      panel.inert = !active;
      panel.setAttribute('aria-hidden', String(!active));
    });
    $$('[role=tab]', tabs).forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === selectedEvent));
      tab.tabIndex = i === selectedEvent ? 0 : -1;
      if (i !== selectedEvent) return;
      if (focus) tab.focus({ preventScroll: true });
      if (tabs.scrollWidth > tabs.clientWidth) {
        const target = tab.getBoundingClientRect(), viewport = tabs.getBoundingClientRect();
        tabs.scrollLeft += target.left - viewport.left + (target.width - viewport.width) / 2;
      }
    });
    $('#event-position').textContent = count ? `${selectedEvent + 1} of ${count}` : '';
    eventHeightObserver.disconnect();
    if (panels[selectedEvent]) eventHeightObserver.observe(panels[selectedEvent]);
    syncEventHeight();
    if (instant) {
      eventWindow.getBoundingClientRect();
      eventWindow.classList.remove('layer-jump');
    }
  }
  syncEvents();
  function useEvents() { $('#celebrations').classList.add('used'); }
  tabs.addEventListener('click', event => {
    const button = event.target.closest('[data-event]');
    if (button) { selectEvent(Number(button.dataset.event)); useEvents(); }
  });
  $('#event-previous').addEventListener('click', () => { selectEvent(selectedEvent - 1); useEvents(); });
  $('#event-next').addEventListener('click', () => { selectEvent(selectedEvent + 1); useEvents(); });
  function eventKeys(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const count = track.childElementCount;
    if (!count) return;
    event.preventDefault(); selectEvent(event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : selectedEvent + (event.key === 'ArrowRight' ? 1 : -1), event.target.getAttribute('role') === 'tab'); useEvents();
  }
  $('.event-tabs').addEventListener('keydown', eventKeys); eventWindow.addEventListener('keydown', eventKeys);
  let eventDrag = null, eventClickUntil = 0;
  eventWindow.addEventListener('pointerdown', event => {
    if (track.childElementCount < 2 || event.button !== 0 || event.target.closest('button,a')) return;
    eventDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, delta: 0, captured: false };
  });
  eventWindow.addEventListener('pointermove', event => {
    if (!eventDrag || event.pointerId !== eventDrag.id) return;
    const dx = event.clientX - eventDrag.x, dy = event.clientY - eventDrag.y;
    if (!eventDrag.captured && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { eventDrag = null; return; }
    if (!eventDrag.captured && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      eventDrag.captured = true; eventWindow.setPointerCapture(event.pointerId); eventWindow.classList.add('dragging');
    }
    if (!eventDrag.captured) return;
    event.preventDefault(); eventDrag.delta = clamp(dx, -eventWindow.clientWidth * .7, eventWindow.clientWidth * .7); track.style.setProperty('--event-drag', `${eventDrag.delta}px`);
  });
  function finishEventDrag(event) {
    if (!eventDrag || event.pointerId !== eventDrag.id) return;
    const drag = eventDrag; eventDrag = null; eventWindow.classList.remove('dragging');
    if (drag.captured) { eventClickUntil = performance.now() + 450; selectEvent(Math.abs(drag.delta) > 45 ? selectedEvent + (drag.delta < 0 ? 1 : -1) : selectedEvent); useEvents(); }
  }
  eventWindow.addEventListener('pointerup', finishEventDrag); eventWindow.addEventListener('pointercancel', () => { eventDrag = null; eventWindow.classList.remove('dragging'); track.style.setProperty('--event-drag', '0px'); });
  eventWindow.addEventListener('dragstart', event => event.preventDefault());
  eventWindow.addEventListener('click', event => { if (performance.now() < eventClickUntil) { event.preventDefault(); event.stopPropagation(); } }, true);

  const strip = $('.memory-strip'); let memoryDrag = null, memoryClickUntil = 0;
  strip.addEventListener('pointerdown', event => {
    // Touch already pans the scroll-snap gallery natively.
    if (event.button !== 0 || event.pointerType === 'touch') return;
    memoryDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, scroll: strip.scrollLeft, captured: false };
  });
  strip.addEventListener('pointermove', event => {
    if (!memoryDrag || event.pointerId !== memoryDrag.id) return;
    const dx = event.clientX - memoryDrag.x, dy = event.clientY - memoryDrag.y;
    if (!memoryDrag.captured && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { memoryDrag = null; return; }
    if (!memoryDrag.captured && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) { memoryDrag.captured = true; strip.setPointerCapture(event.pointerId); strip.classList.add('dragging'); }
    if (memoryDrag.captured) { event.preventDefault(); strip.scrollLeft = memoryDrag.scroll - dx; }
  });
  function finishMemory() { if (memoryDrag?.captured) memoryClickUntil = performance.now() + 450; memoryDrag = null; strip.classList.remove('dragging'); }
  strip.addEventListener('pointerup', finishMemory); strip.addEventListener('pointercancel', finishMemory); strip.addEventListener('dragstart', event => event.preventDefault());
  $$('[data-chandni-photo]').forEach(button => button.addEventListener('click', event => {
    if (button.hidden || performance.now() < memoryClickUntil) { event.preventDefault(); return; }
    const image = $('img', button);
    $('#large-photo').src = image.currentSrc || image.src;
    $('#large-photo').alt = image.alt;
    $('#photo-caption').textContent = $('span', button).textContent;
    photo.showModal();
    syncPause();
  }));

  function countdown() {
    const weddingDate = template.weddingDate();
    const remaining = weddingDate ? Math.max(0, +weddingDate - Date.now()) : 0;
    $('#days').textContent = String(Math.floor(remaining / 86400000)).padStart(2, '0'); $('#hours').textContent = String(Math.floor(remaining / 3600000) % 24).padStart(2, '0'); $('#minutes').textContent = String(Math.floor(remaining / 60000) % 60).padStart(2, '0');
  }
  countdown(); setInterval(countdown, 60000);

  function syncPause() {
    lastTime = 0; paused = document.hidden || contents.open || photo.open; document.body.classList.toggle('motion-paused', paused);
    if (audio) { if (paused || !soundOn) audio.pause(); else startSound(); }
  }
  function jumpTo(hash) {
    const target = hash && document.getElementById(hash.slice(1));
    if (!target || target.hidden) return;
    target.scrollIntoView({ block: 'start', behavior: gentle ? 'instant' : 'smooth' });
    try { history.replaceState(null, '', location.pathname + location.search + hash); } catch { /* An embedded renderer may not rewrite its URL. */ }
  }
  $('#contents-open').addEventListener('click', () => { contents.showModal(); syncPause(); });
  $$('.dialog-close').forEach(button => button.addEventListener('click', () => { button.closest('dialog').close(); syncPause(); }));
  [contents, photo].forEach(dialog => { dialog.addEventListener('close', syncPause); dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) { dialog.close(); syncPause(); } } }); });
  $$('nav a', contents).forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); contents.close(); syncPause(); jumpTo(link.hash);
  }));
  motionSetting.addEventListener('change', () => {
    preferredGentle = motionSetting.checked;
    save('chandni-gentle', String(preferredGentle));
    setGentle(reduced.matches || preferredGentle);
  });
  reduced.addEventListener('change', () => setGentle(reduced.matches || preferredGentle));
  document.addEventListener('visibilitychange', syncPause);
  const sound = $('#sound');
  function reflectSound() {
    if (window.EAMusic?.suppressesNative()) return;
    sound.setAttribute('aria-pressed', String(soundOn));
    sound.setAttribute('aria-label', soundOn ? 'Mute soft ambience' : 'Turn on soft ambience');
    $('.sound-label').textContent = soundOn ? 'Sound on' : 'Sound';
  }
  function stopSound() {
    soundOn = false;
    audio?.pause();
    reflectSound();
  }
  window.EAMusic?.registerNative(stopSound);
  window.addEventListener('pagehide', stopSound);
  async function startSound(manual = false) {
    if (!audio) { audio = new Audio('assets/moonlight-chimes.wav'); audio.loop = true; audio.volume = .38; }
    if (!audio.paused) return;
    soundOn = true;
    reflectSound();
    try { await audio.play(); }
    catch {
      if (paused || !soundOn || !audio.paused) return;
      stopSound();
      if (manual) announce('Your browser could not start the ambience. You can continue reading.');
    }
  }
  const stopAutomaticSound = window.EAMusic?.onNativeGesture?.(sound, () => {
    if (!paused && !soundOn) startSound();
  });
  sound.addEventListener('click', () => {
    if (window.EAMusic?.suppressesNative()) return;
    if (soundOn) { stopAutomaticSound?.(); stopSound(); }
    else startSound(true);
  });
  function replay() {
    if (!template.openingEnabled()) return;
    contents.close(); photo.close(); syncPause(); entered = false; playing = false; time = 0; pulled = 0; bookProgress = 0; bookHold = 0; promiseTime = 0;
    opening.hidden = false; lantern.disabled = false; opening.setAttribute('aria-label', 'Light the lantern to open our wedding invitation'); $('.hero-reading').setAttribute('aria-hidden', 'true'); document.body.classList.remove('entered', 'revealing'); document.body.classList.add('waiting'); hero.classList.remove('gesture-used'); lock(true); paintOpening(0); paintBook(0);
    vowLines.forEach(voice => voice.classList.remove('spoken'));
    resetDate();
    editorLayer = undefined;
    revealTargets.forEach(node => {
      node.classList.remove('revealed-text');
      textObserver.unobserve(node);
      textObserver.observe(node);
    });
    scheduleNameFit();
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* An embedded renderer may not rewrite its URL. */ }
    scrollTo({ top: 0, behavior: 'instant' }); lantern.focus({ preventScroll: true });
    document.dispatchEvent(new Event('invitation:replay'));
  }
  $$('.replay').forEach(button => button.addEventListener('click', replay));
  function gesture(node, wording) {
    if (!node?.hasAttribute('data-ea-custom-text') && node && node.textContent !== wording) node.textContent = wording;
  }
  function language() {
    gesture($('.opening-instruction>span'), fine.matches ? 'or click it to begin' : 'or tap it to begin');
    const compact = hero.clientWidth < 376;
    gesture($('.explore>span'), fine.matches ? (compact ? 'Scroll down' : 'Scroll to wander') : (compact ? 'Swipe up' : 'Swipe up to wander'));
    if (!dateRevealed) gesture(dateInstruction, fine.matches ? 'Drag the moon to the left\nto discover our wedding date.' : 'Slide the moon to the left\nto discover our wedding date.');
    gesture($('#reveal-date'), fine.matches ? 'Or click to reveal' : 'Or tap to reveal');
    gesture($('.swipe-instruction>p'), fine.matches ? 'Drag to explore each celebration' : 'Swipe to explore each celebration');
    const singlePhoto = $$('[data-chandni-photo]:not([hidden])').length < 2;
    gesture($('.memory-hint'), fine.matches ? (singlePhoto ? 'Click to look closer' : 'Drag the photographs · Click to look closer') : (singlePhoto ? 'Tap to look closer' : 'Swipe the photographs · Tap to look closer'));
  }
  language(); fine.addEventListener('change', language); addEventListener('resize', language);
  $('.explore').addEventListener('click', event => { event.preventDefault(); jumpTo(event.currentTarget.hash); event.currentTarget.classList.add('used'); });
  addEventListener('scroll', () => { $('.explore').classList.toggle('used',entered&&scrollY>50); }, { passive: true });
  let visibleEditorSection;
  window.ChandniScenes = {
    showSection(section) {
      if (!section || section === visibleEditorSection) return;
      const behavior = visibleEditorSection && !gentle ? 'smooth' : 'instant';
      visibleEditorSection = section;
      editorLayer = undefined;
      if (section === 'opening' && entered) replay();
      else if (section !== 'opening' && !entered) finish();
      template.showSection(section, behavior);
    }
  };
  if (template.builder) {
    window.EverafterRevealLayer = node => {
      if (!node || node.closest('.invitation > [hidden]')) return;
      if (node.closest('.opening')) { if (entered) replay(); return; }
      if (!entered) finish();
      editorLayer = node;
      const eventPanel = node.closest('.event-panel');
      const eventTab = node.closest('.event-tabs [data-event]');
      if (eventPanel || eventTab) {
        const index = eventPanel ? $$('.event-panel', track).indexOf(eventPanel) : Number(eventTab.dataset.event);
        if (index >= 0 && index !== selectedEvent) selectEvent(index, false, true);
        $('#celebrations').classList.add('events-inview');
      }
      if (node.closest('.keepsake')) {
        bookProgress = node.closest('.book-cover') ? 0 : 1;
        bookHold = bookProgress ? 300 : 0;
        paintBook(bookProgress);
      }
      if (node.closest('.date-paper, .date-wish, #celebrate-again, [data-chandni-layer="date-discovered"], [data-chandni-layer="date-discovered-note"]')) {
        date.classList.add('layer-jump');
        reflectDate(true);
        date.getBoundingClientRect();
        date.classList.remove('layer-jump');
      } else if (node.closest('#moon-lid, #reveal-date, [data-chandni-layer="date-instruction"]')) reflectDate(false);
      node.closest('[data-reveal]')?.classList.add('revealed-text');
      node.closest('.voice')?.classList.add('spoken');
    };
    const releaseEditorLayer = () => { editorLayer = undefined; };
    ['pointerdown', 'wheel', 'keydown'].forEach(type => document.addEventListener(type, releaseEditorLayer, { passive: true }));
  }
  document.addEventListener('chandni:configuration', () => {
    const nextKey = template.dateStateKey();
    if (dateKey !== nextKey) {
      dateKey = nextKey;
      resetDate();
    } else discoveredDate.hidden = !dateRevealed || !discoveredDate.textContent;
    if (!template.openingEnabled() && !entered) finish();
    if (photo.open && $('#moments').hidden) photo.close();
    syncEvents();
    countdown();
    language();
  });
  if (fixedPose !== null) {
    document.body.classList.add('review-pose');
    if (fixedPose === 1) finish(); else { paintOpening(fixedPose); prepared.then(() => paintOpening(fixedPose)); }
  } else if (template.shouldSkipOpening() || location.hash) {
    finish();
    if (location.hash) requestAnimationFrame(() => jumpTo(location.hash));
  }
  if (template.builder && template.sectionId) requestAnimationFrame(() => window.ChandniScenes.showSection(template.sectionId));
  function frame(now) {
    const dt = lastTime ? clamp(now - lastTime, 0, 80) : 0; lastTime = now;
    if (!paused) {
      if (playing) { time = Math.min(duration, time + dt); paintOpening(time / duration); if (time >= duration) finish(); }
      if (entered) {
        const top = window.visualViewport?.offsetTop || 0;
        const bottom = top + (window.visualViewport?.height || innerHeight);
        updateBook(dt, top, bottom);
        updatePromise(dt, top, bottom);
      }
      if (fixedCelebration !== null && entered && !fixedCelebrationStarted && date.getBoundingClientRect().top < innerHeight) { fixedCelebrationStarted = true; startCelebration(); }
      if (celebrationActive) {
        if (gentle || reduced.matches) { celebrationActive = false; burst.hidden = true; }
        else { celebrationAge += dt / 1000; paintCelebration(fixedCelebration ?? celebrationAge); if (fixedCelebration === null && celebrationAge > 4.6) { celebrationActive = false; burst.hidden = true; } }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame); syncPause();
})();
