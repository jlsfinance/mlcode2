(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
  const ease = n => { n = clamp(n); return n * n * (3 - 2 * n); };
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
  const announce = text => { $('#announcement').textContent = text; };
  const template = window.RoseMehfilTemplate;
  if (!template) return;
  const parameters = template.params;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(pointer: fine)');
  const intro = $('.opening'), film = $('#opening-film'), hero = $('.hero');
  const openingSource = $('source', film);
  const menu = $('#contents'), photo = $('#photo-dialog'), opener = $('#open-jaali');
  const openingStatus = $('#opening-status');
  let entered = false, begun = false, paused = false, lastTime = 0;
  let guestGentle = read('rose-mehfil-gentle') === 'true', gentle = false;
  let openingToken = 0;
  let soundOn = false, audio = null, pull = null, suppressOpeningClick = 0;
  const fixedPose = parameters.has('pose') ? clamp(Number(parameters.get('pose')) || 0) : null;
  const fixedDate = parameters.has('datePose') ? clamp(Number(parameters.get('datePose')) || 0) : null;
  let dateRevealed = false;
  let dateKey = template.dateStateKey();
  history.scrollRestoration = 'manual';

  function lock(value) {
    $$('.experience>section:not(.hero), .experience>footer, .guest-controls, .hero-type, .hero-dateline, .scroll-invitation').forEach(node => { node.inert = value; });
  }
  function showFilmLoading(loading) {
    intro.classList.toggle('opening-buffering', loading);
    openingStatus.textContent = loading ? 'Preparing the wedding scene…' : '';
  }
  function paintOpening(p) {
    p = clamp(p); const seconds = p * 6;
    intro.style.setProperty('--opening-ui', (1 - ease(p / .13)).toFixed(5));
    intro.style.setProperty('--opening-alpha', (1 - ease((p - .73) / .17)).toFixed(5));
    $$('.arrival').forEach((node, index) => {
      const ink = p === 1 ? 1 : ease((p - .70 - index * .023) / .085);
      node.style.opacity = ink; node.style.transform = `translateY(${(1 - ink) * 13}px)`;
    });
    hero.dataset.openingProgress = p.toFixed(4);
  }
  function finish() {
    openingToken++;
    entered = true; begun = false; film.pause(); paintOpening(1); intro.hidden = true;
    document.body.classList.remove('opening-locked','opening-playing'); document.body.classList.add('entered');
    scrollTo({top:0,behavior:'instant'});
    $('.hero-type').setAttribute('aria-hidden','false'); lock(false); showFilmLoading(false);
  }
  function syncGentle() {
    gentle = guestGentle || reduced.matches;
    document.body.classList.toggle('gentle', gentle);
    $('#gentle-motion').checked = gentle;
    if (gentle && begun) finish();
  }
  syncGentle(); lock(true); paintOpening(0);
  function playOpening() {
    const request = openingToken;
    film.play().catch(error => {
      if (request === openingToken && begun && !entered && !paused && error.name !== 'AbortError') finish();
    });
  }
  function begin() {
    if (begun || entered) return;
    begun = true; opener.disabled = true; hero.classList.add('gesture-used');
    if (gentle) { finish(); return; }
    showFilmLoading(true);
    ++openingToken;
    if (film.error || film.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) film.load();
    if (!paused) playOpening();
  }
  film.addEventListener('playing', () => {
    if (!begun || entered) return;
    document.body.classList.add('opening-playing');
    showFilmLoading(false);
  });
  film.addEventListener('waiting', () => {
    if (begun && !entered) showFilmLoading(true);
  });
  for (const event of ['ended', 'error']) {
    film.addEventListener(event, () => { if (begun && !entered) finish(); });
  }
  openingSource.addEventListener('error', () => {
    if (begun && !entered && film.readyState < 2) finish();
  });
  opener.addEventListener('dragstart', event => event.preventDefault());
  opener.addEventListener('pointerdown', event => {
    if (begun || entered || event.button !== 0) return;
    pull = {id:event.pointerId,x:event.clientX,delta:0}; opener.setPointerCapture(event.pointerId); hero.classList.add('gesture-used');
  });
  opener.addEventListener('pointermove', event => {
    if (!pull || pull.id !== event.pointerId) return;
    pull.delta = clamp(event.clientX - pull.x, 0, 115);
    if (film.readyState >= 2 && !gentle) { film.currentTime = pull.delta / 115 * 1.7; paintOpening(film.currentTime / (film.duration || 6)); }
  });
  function endPull(event) {
    if (!pull || pull.id !== event.pointerId) return;
    const delta = pull.delta; pull = null;
    if (delta > 8) suppressOpeningClick = performance.now() + 450;
    if (delta >= 48) begin();
    else { if (film.readyState >= 1) film.currentTime = 0; paintOpening(0); }
  }
  opener.addEventListener('pointerup',endPull); opener.addEventListener('pointercancel',() => { pull=null; if (!begun) { if(film.readyState>=1)film.currentTime=0; paintOpening(0); } });
  opener.addEventListener('click',event => { if (event.detail === 0 || performance.now() >= suppressOpeningClick) begin(); });
  $('#skip-opening').addEventListener('click',finish);
  $('.skip-link').addEventListener('click', event => { event.preventDefault(); finish(); jumpTo(event.currentTarget.hash); });
  function replay() {
    if (!template.openingEnabled()) return;
    openingToken++;
    menu.close(); photo.close(); entered=false; begun=false; pull=null; opener.disabled=false;
    intro.hidden=false; film.pause(); if(film.readyState>=1)film.currentTime=0;
    document.body.classList.remove('entered','opening-playing'); document.body.classList.add('opening-locked');
    $('.hero-type').setAttribute('aria-hidden','true'); hero.classList.remove('gesture-used'); $('.scroll-invitation').classList.remove('used');
    resetDate(); document.dispatchEvent(new Event('invitation:replay'));
    paintOpening(0); lock(true);
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* A guest iframe may not rewrite its URL. */ }
    scrollTo({top:0,behavior:'instant'}); syncMedia(); opener.focus({preventScroll:true});
  }
  $$('.replay').forEach(button => button.addEventListener('click',replay));

  // Text and atmosphere each start when their own content arrives.
  const promise = $('#promise'), whispers = $('.vow-whispers', promise), controls = $('.guest-controls');
  $(':scope > i', whispers).dataset.reveal = '';
  const vows = $$(':scope > [data-reveal]', whispers);
  vows.forEach((node, index) => node.style.setProperty('--reveal-delay', `${index * 525}ms`));
  let whispersVisible = false;
  function updateWhispers(top, bottom) {
    if (promise.hidden) return;
    const box = whispers.getBoundingClientRect(), controlBounds = controls.getBoundingClientRect();
    const readingBottom = controlBounds.height ? Math.min(bottom, controlBounds.top) : bottom;
    const visible = Math.min(readingBottom, box.bottom) - Math.max(top, box.top);
    const inReadingArea = visible >= Math.min(box.height * .6, (bottom - top) * .45) && visible > 0;
    const offscreen = box.top >= bottom || (box.bottom <= top && promise.getBoundingClientRect().bottom <= top + 1);
    if (inReadingArea && !whispersVisible) {
      whispersVisible = true;
      vows.forEach(node => node.classList.add('visible'));
    } else if (offscreen && whispersVisible) {
      whispersVisible = false;
      vows.forEach(node => node.classList.remove('visible'));
    }
  }
  $$('.section-intro, .blessings, .vows-heading').forEach(group => $$(':scope>[data-reveal]',group).forEach((node,i)=>node.style.setProperty('--reveal-delay',`${i*130}ms`)));
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
    else if (promise.contains(entry.target)) entry.target.classList.remove('visible');
  }),{threshold:[0,.18],rootMargin:'0px 0px -5% 0px'});
  $$('[data-reveal]').filter(node => !whispers.contains(node)).forEach(node => revealObserver.observe(node));
  $$('.chapter').forEach((node, scene) => {
    if (node.matches('.lower-chapter')) return;
    const layer=document.createElement('div');layer.className='ambient';layer.setAttribute('aria-hidden','true');
    for(let i=0;i<4;i++){const petal=document.createElement('i');petal.className='petal';petal.style.setProperty('--left',`${i%2?92+i:2+i}%`);petal.style.setProperty('--period',`${20+i*4}s`);petal.style.setProperty('--delay',`${-i*6-scene*3}s`);layer.append(petal);}
    if(node.matches('.hero')){const bird=document.createElement('span');bird.className='dove';bird.innerHTML='<span></span>';layer.append(bird);}
    if(node.matches('.hero,.blessings,.date-section')){const butterfly=document.createElement('span');butterfly.className='butterfly';['left','right'].forEach(side=>{const wing=document.createElement('span');wing.className='wing-'+side;const img=document.createElement('img');img.src='assets/garden-butterfly-v2.webp';img.alt='';wing.append(img);butterfly.append(wing);});layer.append(butterfly);}
    node.append(layer);
  });
  const sceneObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('in-view',e.isIntersecting)),{threshold:.12});$$('.chapter').forEach(node=>sceneObserver.observe(node));

  $$('[data-rose-photo]').forEach(button => button.addEventListener('click', () => {
    const image = $('.framed-photo img', button);
    $('#large-photo').src = image.currentSrc || image.src;
    $('#large-photo').alt = image.alt;
    $('#photo-caption').textContent = $('.frame-caption', button).textContent;
    photo.showModal();
    syncMedia();
  }));

  // The approved rose-envelope interaction is inserted here without its former layout system.
  const date = $('#date'), card = $('#date-card'); let liftDrag = null, suppressLift = 0;
  const dateInstruction = $('[data-rose-layer="date-instruction"]');
  const discovered = $('[data-rose-layer="date-discovered"]');
  const discoveredNote = $('[data-rose-layer="date-discovered-note"]');
  const dateWish = $('.date-wish');
  function fitDateWish() { dateWish.style.setProperty('--rose-wish-height', dateWish.scrollHeight + 'px'); }
  const dateWishObserver = new ResizeObserver(() => requestAnimationFrame(fitDateWish));
  [...dateWish.children].forEach(node => dateWishObserver.observe(node));
  function reflectDate(revealed) {
    if (revealed) fitDateWish();
    dateRevealed = revealed;
    date.classList.toggle('revealed', revealed);
    date.style.setProperty('--drag-lift', '0px');
    date.style.setProperty('--lift', revealed ? '1' : '0');
    card.disabled = revealed;
    card.setAttribute('aria-label', revealed && template.dateAnnouncement() || 'Pull the card up or activate to reveal our wedding date');
    $('#reveal-date').disabled = revealed;
    $('#celebrate-again').hidden = !revealed;
    dateInstruction.hidden = revealed;
    discovered.hidden = !revealed || !discovered.textContent;
    discoveredNote.hidden = !revealed;
  }
  function showDate() {
    if (dateRevealed || date.hidden) return;
    reflectDate(true);
    const announcement = template.dateAnnouncement();
    if (announcement) announce(announcement);
    celebrateDate();
  }
  function resetDate() {
    liftDrag = null; suppressLift = 0; card.classList.remove('dragging');
    reflectDate(false); date.classList.remove('drag-used'); language();
    activeBurst=false; burst.hidden=true; burstAge=0;
  }
  card.addEventListener('pointerdown', event => { if (dateRevealed || event.button !== 0) return; liftDrag = { id: event.pointerId, y: event.clientY, delta: 0 }; card.setPointerCapture(event.pointerId); card.classList.add('dragging'); date.classList.add('drag-used'); });
  card.addEventListener('pointermove', event => { if (!liftDrag || event.pointerId !== liftDrag.id) return; liftDrag.delta = clamp(liftDrag.y - event.clientY, 0, 130); date.style.setProperty('--drag-lift', `${liftDrag.delta}px`); });
  function endLift(event) { if (!liftDrag || event.pointerId !== liftDrag.id) return; const delta = liftDrag.delta; liftDrag = null; card.classList.remove('dragging'); if (delta > 8) suppressLift = performance.now() + 450; if (delta > 50) showDate(); else date.style.setProperty('--drag-lift', '0px'); }
  card.addEventListener('pointerup', endLift); card.addEventListener('pointercancel', () => { liftDrag = null; card.classList.remove('dragging'); date.style.setProperty('--drag-lift', '0px'); });
  card.addEventListener('click', () => { if (performance.now() >= suppressLift) showDate(); }); $('#reveal-date').addEventListener('click', () => showDate()); $('#celebrate-again').addEventListener('click', celebrateDate);
  const burst = $('#celebration'), context = burst.getContext('2d');
  const particlesArt = ['assets/jasmine-petal-v2.webp','assets/gold-ribbon-v3.webp'].map(src => { const img = new Image(); img.src = src; return img; });
  const particlesReady = Promise.allSettled(particlesArt.map(img => img.decode()));
  let activeBurst = false, burstAge = 0, pieces = [], width = 0, height = 0, burstOrigin = 0, celebrationCount = 0;
  const fixedCelebration = parameters.has('celebratePose') ? clamp(Number(parameters.get('celebratePose')) || 0, 0, 4) : null; let fixedCelebrationStarted = false;
  async function celebrateDate() {
    const count = ++celebrationCount;
    date.dataset.celebrations = count;
    if (gentle) return;
    await particlesReady;
    if (!context || gentle || count !== celebrationCount ||
      (fixedCelebration === null && !dateRevealed) || particlesArt.some(img => !img.naturalWidth)) return;
    burst.hidden = false; const r = burst.getBoundingClientRect(), d = $('.date-envelope').getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
    width = r.width; height = r.height; burstOrigin = clamp(d.top, height * .18, height * .53); burst.width = Math.round(width * ratio); burst.height = Math.round(height * ratio); context.setTransform(ratio, 0, 0, ratio, 0, 0);
    let seed = 109 + celebrationCount; const random = () => { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    pieces = Array.from({ length: 60 }, (_, index) => ({ image: particlesArt[index % 2], x: width * .5, vx: (random() - .5) * 330, vy: -170 - random() * 180, size: 18 + random() * 20, spin: (random() - .5) * 7, phase: random() * 6.28, delay: random() * .3 })); burstAge = 0; activeBurst = true;
  }
  function paintBurst(seconds) { context.clearRect(0, 0, width, height); pieces.forEach(piece => { const t = seconds - piece.delay; if (t < 0) return; context.save(); context.translate(piece.x + piece.vx * t * .7 + Math.sin(t * 3 + piece.phase) * 9, burstOrigin + piece.vy * t + 180 * t * t); context.rotate(piece.phase + t * piece.spin); context.scale(1, .35 + .65 * Math.abs(Math.cos(t * 4 + piece.phase))); context.globalAlpha = clamp((3.8 - t) / .8); context.drawImage(piece.image, -piece.size / 2, -piece.size / 2, piece.size, piece.size); context.restore(); }); }
  reflectDate(fixedDate === 1);
  if (fixedDate !== null && fixedDate < 1) date.style.setProperty('--lift', fixedDate);


  function countdown() {
    const weddingDate = template.weddingDate();
    const remaining = weddingDate ? Math.max(0, +weddingDate - Date.now()) : 0;
    $('#days').textContent = String(Math.floor(remaining / 86400000)).padStart(2, '0');
    $('#hours').textContent = String(Math.floor(remaining / 3600000) % 24).padStart(2, '0');
    $('#minutes').textContent = String(Math.floor(remaining / 60000) % 60).padStart(2, '0');
  }
  countdown();
  setInterval(countdown, 60000);

  function syncMedia() {
    lastTime = 0;
    paused = document.hidden || menu.open || photo.open;
    document.body.classList.toggle('motion-paused', paused);
    if (begun && !entered) {
      if (paused) film.pause();
      else playOpening();
    }
    if (audio) {
      if (paused || !soundOn) audio.pause();
      else startSound();
    }
  }
  function jumpTo(hash, behavior = gentle ? 'instant' : 'smooth') {
    const target = hash && document.getElementById(hash.slice(1));
    if (!target || target.hidden) return;
    target.scrollIntoView({ block: 'start', behavior });
    try { history.replaceState(null, '', location.pathname + location.search + hash); } catch { /* A guest iframe may not rewrite its URL. */ }
  }
  $('#contents-open').addEventListener('click', () => { menu.showModal(); syncMedia(); });
  $$('.dialog-close').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  for (const dialog of [menu, photo]) {
    dialog.addEventListener('close', syncMedia);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  }
  document.addEventListener('visibilitychange', syncMedia);
  $$('nav a', menu).forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    menu.close();
    syncMedia();
    jumpTo(link.hash);
  }));
  $('.celebration-links').addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    jumpTo(link.hash);
  });
  $('.scroll-invitation').addEventListener('click', event => {
    event.preventDefault();
    jumpTo(event.currentTarget.hash);
  });
  $('#gentle-motion').addEventListener('change', event => {
    guestGentle = event.target.checked;
    save('rose-mehfil-gentle', String(guestGentle));
    syncGentle();
  });
  reduced.addEventListener('change', syncGentle);
  const sound = $('#sound');
  function reflectSound() {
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
    if (!audio) { audio = new Audio('assets/rose-garden-chimes.wav'); audio.loop = true; audio.volume = .30; }
    if (!audio.paused) return;
    soundOn = true;
    reflectSound();
    try { await audio.play(); }
    catch {
      if (paused || !soundOn || !audio.paused) return;
      stopSound();
      if (manual) announce('This browser could not start the ambience.');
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

  function gesture(node, value) {
    if (node && !node.hasAttribute('data-ea-custom-text') && node.textContent !== value) node.textContent = value;
  }
  function language() {
    if (!dateRevealed) gesture(dateInstruction, fine.matches ? 'Drag the little card up\nto discover our wedding date.' : 'Pull the little card up\nto discover our wedding date.');
    gesture($('#reveal-date'), fine.matches ? 'Or click to reveal' : 'Or tap to reveal');
    gesture($('.scroll-invitation>span'), fine.matches ? 'Scroll' : 'Swipe up');
    gesture($('.photo-note'), fine.matches ? 'Click a photograph to look a little closer.' : 'Tap a photograph to look a little closer.');
  }
  language();
  fine.addEventListener('change', language);
  addEventListener('scroll', () => $('.scroll-invitation').classList.toggle('used', entered && scrollY > 60), { passive: true });
  let visibleEditorSection;
  window.RoseMehfilScenes = {
    showSection(section) {
      if (!section || section === visibleEditorSection) return;
      const behavior = visibleEditorSection && !gentle ? 'smooth' : 'instant';
      visibleEditorSection = section;
      window.RoseMaterials?.release();
      if (section === 'opening' && entered) replay();
      else if (section !== 'opening' && !entered) finish();
      template.showSection(section, behavior);
    }
  };
  if (template.builder) {
    window.EverafterRevealLayer = node => {
      if (!node || node.closest('.experience > [hidden]')) return;
      if (node.closest('.opening')) { if (entered) replay(); return; }
      if (!entered) finish();
      window.RoseMaterials?.reveal(node);
      node.closest('[data-reveal]')?.classList.add('visible');
      node.closest('[data-ink]')?.classList.add('ink-visible');
      const opposite = node.closest('#reveal-date, #date-card .card-tab, .envelope-back, .envelope-pocket, [data-rose-layer="date-instruction"]');
      const revealed = node.closest('.date-card-words, .date-wish, #celebrate-again, [data-rose-layer="date-discovered"], [data-rose-layer="date-discovered-note"]');
      if (opposite || revealed) {
        date.classList.add('layer-jump');
        reflectDate(Boolean(revealed));
        date.getBoundingClientRect();
        date.classList.remove('layer-jump');
      }
    };
    ['pointerdown', 'wheel', 'keydown'].forEach(type => document.addEventListener(type, () => window.RoseMaterials?.release(), { passive: true }));
  }
  document.addEventListener('rose:configuration', () => {
    const nextKey = template.dateStateKey();
    if (dateKey !== nextKey) {
      dateKey = nextKey;
      resetDate();
    }
    if (!template.openingEnabled() && !entered) finish();
    if (photo.open && $('#moments').hidden) photo.close();
    countdown();
    language();
  });
  if (fixedPose !== null) {
    document.body.classList.add('review-pose');
    if (fixedPose === 1) finish();
    else {
      paintOpening(fixedPose);
      const seek = () => { film.currentTime = fixedPose * (film.duration || 6); film.pause(); };
      if (film.readyState >= 2) seek();
      else film.addEventListener('loadeddata', seek, { once: true });
    }
  } else if (template.shouldSkipOpening() || location.hash) {
    finish();
    if (location.hash) requestAnimationFrame(() => jumpTo(location.hash, 'instant'));
  }
  if (template.builder && template.sectionId) requestAnimationFrame(() => window.RoseMehfilScenes.showSection(template.sectionId));

  function frame(now) {
    const dt = lastTime ? clamp(now - lastTime, 0, 80) : 0;
    lastTime = now;
    if (!paused) {
      if (begun && !entered) paintOpening(film.currentTime / (film.duration || 6));
      if (entered) {
        const top = window.visualViewport?.offsetTop || 0;
        const bottom = top + (window.visualViewport?.height || innerHeight);
        updateWhispers(top, bottom);
        if (fixedCelebration !== null && !fixedCelebrationStarted && date.getBoundingClientRect().top < bottom) {
          fixedCelebrationStarted = true;
          celebrateDate();
        }
      }
      if (activeBurst) {
        if (!gentle) {
          burstAge += dt / 1000;
          paintBurst(fixedCelebration ?? burstAge);
        }
        if (gentle || (fixedCelebration === null && burstAge > 4.2)) {
          activeBurst = false;
          burst.hidden = true;
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  syncMedia();
})();
