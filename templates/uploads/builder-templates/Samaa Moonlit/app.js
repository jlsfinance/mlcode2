(() => {
  'use strict';

  const template = window.SamaaMoonlitTemplate;
  if (!template) return;

  const select = (selector, scope = document) => scope.querySelector(selector);
  const selectAll = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const clamp = value => Math.max(0, Math.min(1, value));
  function smooth(value) {
    const amount = clamp(value);
    return amount * amount * (3 - 2 * amount);
  }

  const root = document.documentElement;
  const app = select('#invitation-app');
  const cover = select('#cover-ui');
  const hero = select('#home');
  const heroCopy = select('.hero-copy');
  const scrollCue = select('.scroll-cue');
  const cornerControls = select('#corner-controls');
  const enterButton = select('#enter');
  const skipButton = select('#skip-entry');
  const entryStatus = select('#entry-status');
  const coupleTitle = select('#couple-title');
  const entryPending = select('#entry-pending');
  const entryError = document.createTextNode('');
  entryPending.after(entryError);
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const motionKey = 'ea.samaa-moonlit.gentle';
  const unfoldingScenes = app.getElementsByClassName('unfolding-section');
  const heroInk = selectAll('.hero-ink', hero);
  const arrivalArtwork = [select('.garden-art'), select('.couple-art')];
  const portalArtwork = select('.portal-frame');
  const sceneNav = {
    opening: 'cover-ui', couple: 'home', invite: 'invitation', events: 'celebrations',
    date: 'our-date', photos: 'memories', details: 'guest-details'
  };
  const contents = select('#contents');
  const gallery = select('#gallery');
  const toast = select('#toast');
  let toastTimer;
  let entered = false;
  let opening = false;
  let openingFrame = 0;
  let openingAttempt = 0;
  let scrollFrame = 0;
  let navigationFrame = 0;
  let guestGentle = false;

  try {
    guestGentle = localStorage.getItem(motionKey) === 'true';
  } catch {}
  let gentle = guestGentle || motionPreference.matches;

  for (const image of [...arrivalArtwork, portalArtwork]) {
    const markMissing = () => image.classList.toggle('arrival-art-missing', image.complete && !image.naturalWidth);
    image.addEventListener('load', markMissing);
    image.addEventListener('error', markMissing);
    markMissing();
  }

  function announce(message) {
    if (!message) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
  }

  function pose(seconds) {
    const doors = smooth((seconds - .35) / 2.6);
    const camera = Math.pow(smooth((seconds - 1.4) / 4.6), 2) * 1040;
    root.style.setProperty('--door-angle', doors * 103 + 'deg');
    root.style.setProperty('--door-open', doors);
    root.style.setProperty('--camera', camera + 'px');
    root.style.setProperty('--env-scale', Math.max(2.3, 3.04 - camera / 1000));
    root.style.setProperty('--near-props', smooth((seconds - 4.5) / 1.2));
    root.style.setProperty('--seam', Math.sin(clamp((seconds - .15) / 2.8) * Math.PI) * .65);
    root.style.setProperty('--birds-show', smooth((seconds - 5.7) / .7));
    for (const element of heroInk) {
      const beat = Number(element.style.getPropertyValue('--beat'));
      element.style.setProperty('--ink-show', smooth((seconds - beat) / .8));
    }
    hero.dataset.shot = seconds.toFixed(2);
  }

  function finish(focus = false) {
    ++openingAttempt;
    cancelAnimationFrame(openingFrame);
    opening = false;
    entered = true;
    cover.hidden = true;
    app.inert = false;
    document.body.classList.remove('sealed');
    cornerControls.hidden = false;
    pose(7);
    if (focus && !hero.hidden) {
      coupleTitle.tabIndex = -1;
      coupleTitle.focus({ preventScroll: true });
    }
    updateScroll();
  }

  async function enter(animate) {
    if (entered) return;
    if (opening && animate) return;
    if (opening && cover.classList.contains('released')) return finish(true);
    const attempt = ++openingAttempt;
    opening = true;
    enterButton.disabled = true;
    skipButton.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
    entryError.textContent = '';
    entryStatus.hidden = true;
    entryPending.hidden = false;

    // Hold the closed doors until both the courtyard and the couple can paint.
    // Skipping the camera move still needs the same final picture.
    try {
      await Promise.all(arrivalArtwork.map(image => {
        if (image.complete && !image.naturalWidth) image.src = image.src;
        return image.decode();
      }));
    } catch {
      if (attempt !== openingAttempt) return;
      opening = false;
      enterButton.disabled = false;
      entryPending.hidden = true;
      entryError.textContent = 'The courtyard could not load. Touch the pearl to try again.';
      enterButton.focus({ preventScroll: true });
      return;
    }
    if (attempt !== openingAttempt) return;
    if (!animate || gentle) return finish(true);

    cover.classList.add('released');
    const started = performance.now();
    function advance(now) {
      const seconds = (now - started) / 1000;
      if (seconds >= 7.05) {
        finish(true);
        return;
      }
      pose(seconds);
      openingFrame = requestAnimationFrame(advance);
    }
    openingFrame = requestAnimationFrame(advance);
  }

  function replay(focus = true) {
    if (!template.openingEnabled()) return;
    ++openingAttempt;
    cancelAnimationFrame(openingFrame);
    stopNavigation();
    opening = false;
    entered = false;
    prepareOpening(focus);
  }

  function prepareOpening(focus = false) {
    document.body.classList.add('sealed');
    cover.hidden = false;
    cover.classList.remove('released');
    app.inert = true;
    cornerControls.hidden = true;
    enterButton.disabled = false;
    entryError.textContent = '';
    entryStatus.hidden = false;
    entryPending.hidden = true;
    heroCopy.style.opacity = '1';
    scrollCue.style.removeProperty('opacity');
    root.style.setProperty('--hero-scroll', '0');
    window.scrollTo({ top: 0, behavior: 'instant' });
    pose(0);
    if (focus) enterButton.focus({ preventScroll: true });
  }

  const nearbyScenes = new Set();
  const preparedScenes = new WeakSet();

  function prepareNearbyScenes() {
    if (!entered) return;
    for (const scene of nearbyScenes) {
      if (preparedScenes.has(scene)) continue;
      for (const image of selectAll('img[loading="lazy"]', scene)) image.loading = 'eager';
      preparedScenes.add(scene);
    }
  }

  function updateScroll() {
    scrollFrame = 0;
    prepareNearbyScenes();
    const height = innerHeight;
    for (const scene of unfoldingScenes) {
      if (scene.hidden) continue;
      const exposure = gentle || scene.classList.contains('samaa-natural-flow') ? 1 : smooth((-scene.getBoundingClientRect().top / height - .07) / .72);
      scene.style.setProperty('--open', exposure.toFixed(4));
      scene.style.setProperty('--paper-ink', smooth((exposure - .57) / .37).toFixed(4));
      scene.dataset.exposure = exposure.toFixed(2);
      const interacted = exposure >= .87;
      for (const control of selectAll('.calendar-link, .album-leaf', scene)) {
        control.tabIndex = interacted || gentle ? 0 : -1;
      }
    }
    if (!entered || opening || hero.hidden) return;
    const rect = hero.getBoundingClientRect();
    const progress = clamp(-rect.top / Math.max(1, rect.height - height));
    root.style.setProperty('--hero-scroll', progress);
    if (gentle) return;
    root.style.setProperty('--camera', 1040 + progress * 110 + 'px');
    heroCopy.style.opacity = 1 - smooth(progress / .7);
    scrollCue.style.opacity = 1 - smooth(progress / .35);
  }

  function stopNavigation() {
    cancelAnimationFrame(navigationFrame);
    navigationFrame = 0;
  }

  function scrollToScene(target, animate, unfolded) {
    stopNavigation();
    const sectionTop = () => window.scrollY + target.getBoundingClientRect().top;
    const unfoldedOffset = () => unfolded && !gentle && target.classList.contains('unfolding-section') &&
      !target.classList.contains('samaa-natural-flow') ? innerHeight * .84 : 0;
    const artworkOffset = unfoldedOffset();
    if (!animate || !artworkOffset) {
      window.scrollTo({ top: sectionTop() + artworkOffset, behavior: animate && !gentle ? 'smooth' : 'instant' });
      if (!animate || gentle) updateScroll();
      return;
    }
    window.scrollTo({ top: sectionTop(), behavior: 'instant' });
    const started = performance.now();
    function travel(now) {
      const elapsed = clamp((now - started) / 1650);
      // Keep the section aligned if a later font or image changes its document position.
      window.scrollTo({ top: sectionTop() + unfoldedOffset() * smooth(elapsed), behavior: 'instant' });
      updateScroll();
      navigationFrame = elapsed < 1 ? requestAnimationFrame(travel) : 0;
    }
    navigationFrame = requestAnimationFrame(travel);
  }

  function showSection(section, options = {}) {
    const target = typeof section === 'string'
      ? document.getElementById(sceneNav[section] || section.replace(/^#/, ''))
      : section;
    if (!target || target !== cover && target.closest('[hidden]')) return;
    if (target === cover) {
      replay(options.focus ?? false);
      return;
    }
    if (!entered) finish();
    if (target.tagName === 'DETAILS') target.open = true;
    scrollToScene(target, options.animate === true, options.unfolded !== false);
    if (options.focus) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }

  enterButton.addEventListener('click', () => enter(true));
  skipButton.addEventListener('click', () => enter(false));
  cover.addEventListener('keydown', event => {
    if (event.key === 'Escape') enter(false);
    if (event.key !== 'Tab') return;
    if (enterButton.disabled) {
      event.preventDefault();
      skipButton.focus({ preventScroll: true });
      return;
    }
    if (event.shiftKey && document.activeElement === enterButton) {
      event.preventDefault();
      skipButton.focus();
    } else if (!event.shiftKey && document.activeElement === skipButton) {
      event.preventDefault();
      enterButton.focus();
    }
  });

  for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(event, stopNavigation, { passive: true });
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    const target = document.getElementById(hash.slice(1));
    if (!target || target.closest('[hidden]')) return;
    event.preventDefault();
    event.stopPropagation();
    if (contents.open) contents.close();
    showSection(target, { animate: link !== select('.skip-link'), focus: true });
    // A guest document may be relayed from /p/<slug> with a different base href.
    const locationHere = new URL(window.location.href);
    locationHere.hash = hash;
    try { history.replaceState(null, '', locationHere); } catch {}
  });

  window.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });

  if (typeof IntersectionObserver === 'function') {
    const sceneObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('offstage', !entry.isIntersecting);
        if (entry.isIntersecting) nearbyScenes.add(entry.target);
        else nearbyScenes.delete(entry.target);
      }
      prepareNearbyScenes();
    }, { rootMargin: '100% 0px' });
    function observeScenes() {
      sceneObserver.disconnect();
      nearbyScenes.clear();
      for (const scene of app.children) sceneObserver.observe(scene);
    }
    observeScenes();
    window.addEventListener('samaa-moonlit:configuration', observeScenes);
  }

  for (let index = 0; index < 16; index++) {
    const particle = document.createElement('i');
    particle.style.cssText = 'left:' + (5 + index * 43 % 90) + '%;top:' + (8 + index * 23 % 85) +
      '%;animation-delay:-' + (index * .7) + 's;animation-duration:' + (8 + index % 5) + 's';
    select('.sun-dust').append(particle);
  }

  function placePetals() {
    for (const [sceneIndex, host] of selectAll('.petals').entries()) {
      if (host.childElementCount) continue;
      for (let index = 0; index < 9; index++) {
        const petal = document.createElement('i');
        const left = index % 2 ? 85 + (index * 3 + sceneIndex) % 10 : 3 + (index * 7 + sceneIndex) % 9;
        petal.style.cssText = 'left:' + left + '%;animation-delay:-' + (index * 2.1 + sceneIndex) +
          's;animation-duration:' + (13 + index * 3 % 10) + 's';
        host.append(petal);
      }
    }
  }
  placePetals();
  window.addEventListener('samaa-moonlit:configuration', placePetals);

  const audio = select('#music');
  const musicButton = select('#music-toggle');
  audio.volume = .25;
  function syncMusic() {
    if (window.EAMusic?.suppressesNative()) return;
    musicButton.setAttribute('aria-pressed', String(!audio.paused));
    musicButton.setAttribute('aria-label', audio.paused ? 'Play music' : 'Pause music');
  }
  window.EAMusic?.registerNative(() => audio.pause());
  for (const event of ['playing', 'pause', 'ended']) audio.addEventListener(event, syncMusic);
  async function startMusic(manual = false) {
    if (!audio.paused) return;
    try { await audio.play(); }
    catch { if (manual && audio.paused) announce('Tap Music again to start the melody.'); }
  }
  const stopAutomaticMusic = window.EAMusic?.onNativeGesture?.(musicButton, () => startMusic());
  musicButton.addEventListener('click', () => {
    if (window.EAMusic?.suppressesNative()) return;
    if (audio.paused) startMusic(true);
    else { stopAutomaticMusic?.(); audio.pause(); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause();
    else updateCountdown();
  });
  window.addEventListener('pagehide', () => audio.pause());

  function showDialog(dialog) {
    if (dialog.open) return;
    dialog.showModal();
    document.body.classList.add('has-dialog');
  }
  for (const dialog of [contents, gallery]) {
    dialog.addEventListener('close', () => {
      document.body.classList.toggle('has-dialog', contents.open || gallery.open);
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
    });
  }
  select('#contents-toggle').addEventListener('click', () => showDialog(contents));
  for (const button of selectAll('[data-close]')) {
    button.addEventListener('click', () => document.getElementById(button.dataset.close)?.close());
  }

  let activeMemory = 0;
  const previousMemory = select('#gallery-previous');
  const nextMemory = select('#gallery-next');
  const galleryImage = select('#gallery-image');
  const galleryCaption = select('#gallery-caption');
  const galleryCounter = select('#gallery-counter');

  function activateMemory(index) {
    const entries = template.getGalleryEntries();
    if (!entries.length) return false;
    const position = (index + entries.length) % entries.length;
    const entry = entries[position];
    activeMemory = position;
    galleryImage.src = entry.src;
    galleryImage.alt = entry.alt || entry.caption || '';
    galleryCaption.textContent = entry.caption || entry.alt || '';
    galleryCounter.textContent = (position + 1) + ' of ' + entries.length;
    previousMemory.hidden = nextMemory.hidden = entries.length < 2;
    return true;
  }
  function showMemory(index) {
    const entries = template.getGalleryEntries();
    const position = entries.findIndex(entry => Number(entry.index) === Number(index));
    if (activateMemory(Math.max(0, position))) showDialog(gallery);
  }
  for (const button of selectAll('[data-samaa-gallery-index]')) {
    button.addEventListener('click', () => showMemory(button.dataset.samaaGalleryIndex));
  }
  previousMemory.addEventListener('click', () => activateMemory(activeMemory - 1));
  nextMemory.addEventListener('click', () => activateMemory(activeMemory + 1));
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') activateMemory(activeMemory - 1);
    if (event.key === 'ArrowRight') activateMemory(activeMemory + 1);
  });

  const dateScene = select('#our-date');
  const dateWords = select('#date-words');
  dateWords.setAttribute('aria-hidden', 'true');
  const dateStatus = select('#date-status');
  const initialDateStatus = dateStatus.textContent;
  const foilHint = select('.foil-hint');
  const revealButton = select('#reveal-date');
  const canvas = select('#scratch');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const erasedPaths = [];
  let dateKnown = false;
  let revealTimer = 0;
  let pointer = null;
  let lastPoint = null;
  let foilArtwork;

  function updateFoilArtwork() {
    const source = canvas.dataset.samaaCustomSrc;
    if (source === foilArtwork?.source) {
      paintFoil();
      return;
    }
    foilArtwork = undefined;
    if (source) {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      foilArtwork = { source, image };
      image.addEventListener('load', paintFoil, { once: true });
      image.src = source;
    }
    paintFoil();
  }

  function erase(x, y, fromX = x, fromY = y) {
    context.globalCompositeOperation = 'destination-out';
    context.lineWidth = canvas.width * .18;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(fromX, fromY);
    context.lineTo(x + .01, y + .01);
    context.stroke();
  }

  function paintFoil() {
    if (!context || dateKnown) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = canvas.width = Math.round(rect.width * ratio);
    const height = canvas.height = Math.round(rect.height * ratio);
    context.globalCompositeOperation = 'source-over';
    const gradient = context.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#bd9650');
    gradient.addColorStop(.22, '#f1d492');
    gradient.addColorStop(.46, '#e8ca82');
    gradient.addColorStop(.62, '#fff0b2');
    gradient.addColorStop(.84, '#d5b069');
    gradient.addColorStop(1, '#b58b43');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
    let seed = 81;
    for (let index = 0; index < 4200; index++) {
      seed = seed * 16807 % 2147483647;
      const x = seed % width;
      seed = seed * 16807 % 2147483647;
      const y = seed % height;
      context.fillStyle = index % 2 ? '#fff8d833' : '#8e6d2c1f';
      context.fillRect(x, y, 1 + ratio, ratio);
    }
    const art = foilArtwork?.image;
    if (art?.complete && art.naturalWidth) {
      const scale = Math.max(width / art.naturalWidth, height / art.naturalHeight);
      const artWidth = art.naturalWidth * scale;
      const artHeight = art.naturalHeight * scale;
      const style = getComputedStyle(canvas);
      const focusX = parseFloat(style.getPropertyValue('--samaa-art-x') || '50');
      const focusY = parseFloat(style.getPropertyValue('--samaa-art-y') || '50');
      const x = (width - artWidth) * focusX / 100;
      const y = (height - artHeight) * focusY / 100;
      context.drawImage(art, x, y, artWidth, artHeight);
    }
    for (const [x, y, fromX, fromY] of erasedPaths) erase(x * width, y * height, fromX * width, fromY * height);
    dateScene.classList.add('date-foil-ready');
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return [
      (event.clientX - rect.left) * canvas.width / rect.width,
      (event.clientY - rect.top) * canvas.height / rect.height
    ];
  }
  function scratch(current, previous) {
    const [x, y] = current;
    const [fromX, fromY] = previous;
    erase(x, y, fromX, fromY);
    erasedPaths.push([x / canvas.width, y / canvas.height, fromX / canvas.width, fromY / canvas.height]);
  }
  function revealDate(announceDate = false) {
    if (dateKnown) return;
    dateKnown = true;
    foilHint.hidden = revealButton.hidden = true;
    dateScene.classList.add('date-revealed');
    dateWords.removeAttribute('aria-hidden');
    const message = template.getDateAnnouncement();
    dateStatus.textContent = message || '';
    canvas.setAttribute('aria-hidden', 'true');
    clearTimeout(revealTimer);
    revealTimer = setTimeout(() => { canvas.hidden = true; }, gentle ? 0 : 1000);
    if (announceDate) announce(message);
  }
  function resetDatePreview() {
    if (!template.builder || dateScene.hidden) return;
    clearTimeout(revealTimer);
    dateKnown = false;
    pointer = lastPoint = null;
    erasedPaths.length = 0;
    foilHint.hidden = revealButton.hidden = canvas.hidden = false;
    canvas.removeAttribute('aria-hidden');
    dateWords.setAttribute('aria-hidden', 'true');
    dateScene.classList.remove('date-revealed', 'date-scratching');
    dateStatus.textContent = initialDateStatus;
    paintFoil();
  }
  function inspectScratch() {
    if (dateKnown || !canvas.width || !canvas.height) return;
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    let total = 0;
    for (let y = 10; y < canvas.height; y += 12) {
      for (let x = 10; x < canvas.width; x += 12) {
        total++;
        if (data[(y * canvas.width + x) * 4 + 3] < 110) clear++;
      }
    }
    if (total && clear / total > .38) revealDate(true);
  }
  if (context) {
    canvas.addEventListener('pointerdown', event => {
      if (dateKnown || pointer !== null || event.button !== 0) return;
      foilHint.hidden = true;
      dateScene.classList.add('date-scratching');
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      lastPoint = point(event);
      scratch(lastPoint, lastPoint);
    });
    canvas.addEventListener('pointermove', event => {
      if (pointer !== event.pointerId || dateKnown) return;
      const current = point(event);
      scratch(current, lastPoint);
      lastPoint = current;
    });
    for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      canvas.addEventListener(eventName, event => {
        if (pointer !== event.pointerId) return;
        pointer = lastPoint = null;
        inspectScratch();
      });
    }
    if (window.ResizeObserver) new ResizeObserver(paintFoil).observe(select('.date-face'));
    if (window.MutationObserver) {
      new MutationObserver(updateFoilArtwork).observe(canvas, { attributes: true, attributeFilter: ['data-samaa-custom-src'] });
    }
    updateFoilArtwork();
    paintFoil();
  }
  revealButton.addEventListener('click', () => revealDate(true));

  const clocks = Object.fromEntries(['days', 'hours', 'minutes', 'seconds'].map(id => [id, document.getElementById(id)]));
  function updateCountdown() {
    const timestamp = new Date(template.getNikahAt() || '').getTime();
    const remaining = Math.max(0, Math.floor((timestamp - Date.now()) / 1000));
    const values = {
      days: Math.floor(remaining / 86400), hours: Math.floor(remaining / 3600) % 24,
      minutes: Math.floor(remaining / 60) % 60, seconds: remaining % 60
    };
    for (const [key, element] of Object.entries(clocks)) {
      const label = Number.isFinite(timestamp) ? String(values[key]).padStart(2, '0') : '—';
      if (element.textContent !== label) element.textContent = label;
    }
  }
  setInterval(() => { if (!document.hidden && !dateScene.hidden) updateCountdown(); }, 1000);

  const motionButton = select('#motion-toggle');
  const replayButton = select('#replay');
  function syncMotion() {
    gentle = guestGentle || motionPreference.matches;
    document.body.classList.toggle('gentle', gentle);
    motionButton.disabled = motionPreference.matches;
    motionButton.textContent = motionPreference.matches ? 'Motion reduced by device'
      : gentle ? 'Use cinematic motion' : 'Use gentle motion';
    motionButton.setAttribute('aria-pressed', String(gentle));
    if (gentle) {
      stopNavigation();
      if (opening) enter(false);
    }
    if (entered) pose(7);
    heroCopy.style.opacity = '1';
    scrollCue.style.removeProperty('opacity');
    updateScroll();
  }
  motionButton.addEventListener('click', () => {
    guestGentle = !guestGentle;
    try { localStorage.setItem(motionKey, String(guestGentle)); } catch {}
    syncMotion();
    motionButton.focus({ preventScroll: true });
    announce(gentle ? 'Gentle motion is on. Every invitation stays open.' : 'Cinematic scroll motion is on.');
  });
  motionPreference.addEventListener('change', syncMotion);
  replayButton.addEventListener('click', () => replay());

  window.addEventListener('samaa-moonlit:configuration', () => {
    if (!entered && !template.openingEnabled()) finish();
    updateFoilArtwork();
    if (dateKnown) dateStatus.textContent = template.getDateAnnouncement() || '';
    if (gallery.open && !activateMemory(activeMemory)) gallery.close();
    updateCountdown();
    updateScroll();
  });

  if (template.shouldSkipOpening()) finish();
  else prepareOpening(true);
  syncMotion();
  updateCountdown();

  function whenOpeningArtworkReady() {
    if (cover.hidden) return Promise.all(arrivalArtwork.map(image => image.decode()));
    const artwork = [portalArtwork.decode()];
    for (const selector of ['.door-leaf', '.pearl-clasp span']) {
      const rendered = getComputedStyle(select(selector)).backgroundImage;
      const source = rendered.match(/^url\([\"']?(.*?)[\"']?\)$/)?.[1];
      if (!source) continue; // The original pearl uses a text ornament.
      const image = new Image();
      image.src = source;
      artwork.push(image.decode());
    }
    const fonts = document.fonts;
    const typography = fonts ? [
      fonts.load('16px Sans'), fonts.load('16px Serif'),
      fonts.load('italic 16px Serif'), fonts.load('32px Wedding')
    ] : [];
    return Promise.all([...artwork, Promise.allSettled(typography)]);
  }

  window.SamaaEntrance = { replay };
  function focusOpening() {
    if (!cover.hidden && !opening) enterButton.focus({ preventScroll: true });
  }
  window.SamaaMoonlitScenes = { showSection, revealDate, resetDatePreview, replay, showMemory, whenOpeningArtworkReady, focusOpening };
  window.dispatchEvent(new Event('samaa-moonlit:scenes-ready'));
})();
