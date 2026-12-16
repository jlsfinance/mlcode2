/* Sargam: data binding, navigation and media playback; no generated visual effects. */
(async function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const model = window.SargamModel;
  const A = model.assets;
  const API = String(window.API_BASE || '/wedding-invitations').replace(/\/$/, '');
  const isBuilder = params.has('builder');
  const isPublic = params.has('public') && !isBuilder && !params.has('demo');
  const cardPreview = params.has('cardPreview');
  const staticPreview = cardPreview && params.has('staticPreview');
  const silentPreview = ['silentPreview', 'cardPreview', 'staticPreview', 'builder', 'preview'].some(key => params.has(key));
  const fullDemo = params.get('demo') === '1' && !silentPreview && !window.EA_PUBLIC_PROJECT;
  const skipGate = ['skipIntro', 'skipGate', 'cardPreview'].some(key => params.has(key));
  const reducedMotion = staticPreview ? {matches:true,addEventListener(){}} : window.matchMedia('(prefers-reduced-motion: reduce)');
  let config = model.create(), projectId = null, photoIndex = 0, galleryIndex = 0, calendarObjectUrl;
  let motionPaused = reducedMotion.matches, preparingHero = false, focusHeroOnReveal = false;
  const wideScreen = window.matchMedia('(min-width: 760px)');
  const landscapeScreen = window.matchMedia('(orientation: landscape)');
  const ambient = new Map();
  const jobs = new Map();
  function text(id, value) { $(id).textContent = String(value == null ? '' : value); }
  function readSaved() {
    const requested = params.get('draftKey');
    const key = requested?.startsWith(model.key + ':draft:') ? requested : model.key;
    for (const storage of [window.sessionStorage, window.localStorage || localStorage]) {
      try { const value = JSON.parse(storage?.getItem(key) || 'null'); if (value && typeof value === 'object' && !Array.isArray(value)) return value; } catch (_) {}
    }
    return {};
  }
  function safeUrl(value, type = 'link') {
    if (!value || typeof value !== 'string') return '';
    if (type === 'image' && /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(value)) return value;
    if (type === 'audio' && /^data:audio\/(?:mpeg|mp3|wav|ogg);base64,/i.test(value)) return value;
    try { const u = new URL(value, document.baseURI || location.href); return ['https:', 'http:'].includes(u.protocol) ? u.href : ''; } catch (_) { return ''; }
  }
  function photoSource(photo) { return safeUrl(typeof photo === 'string' ? photo : photo?.src, 'image'); }
  const dateValue = model.date;
  function prettyDate(value) { const d = dateValue(value); return d ? d.toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric', timeZone:'UTC' }) : 'Date to be announced'; }
  function mapUrl(value, venue) { return safeUrl(value) || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(venue || config.couple.venue); }
  function bind() {
    document.querySelectorAll('[data-bind]').forEach(el => {
      const value = el.dataset.bind.split('.').reduce((o, k) => o && o[k], config);
      el.textContent = typeof value === 'string' ? value : '';
    });
    const guestTitle = config.presentation?.['travel-title']?.text;
    if (typeof guestTitle === 'string') text('travel-title', guestTitle);
    document.querySelectorAll('[data-date]').forEach(el => { el.textContent = prettyDate(config.couple.date); });
    document.querySelectorAll('[data-parents]').forEach(el => {
      const kind = el.dataset.parents;
      el.textContent = [config.invite[kind + 'Father'], config.invite[kind + 'Mother']].filter(Boolean).join(' & ');
      el.parentElement.hidden = !el.textContent;
    });
    document.title = [config.couple.bride, config.couple.groom].filter(Boolean).join(' & ') + ' — Sargam';
    if (cardPreview) {
      document.body.classList.add('card-preview');
      $('music').removeAttribute('src'); $('music-button').hidden = true;
      fitHeroNames(); document.fonts?.ready.then(fitHeroNames);
      document.documentElement.dataset.sargamReady = 'true';
      return;
    }
    ['invitation', 'story', 'gallery', 'travel', 'rsvp'].forEach(id => { $(id).hidden = (id === 'invitation' ? config.invite : config[id]).show === false; });
    ['countdown', 'wishes'].forEach(id => { $(id).hidden = true; $(id).inert = true; });
    $('closing-message').hidden = config.closing.show === false;
    $('closing-date').hidden = config.sections?.closing === false;
    buildCalendar();
    $('closing').hidden = $('closing-message').hidden && $('rsvp').hidden && $('closing-calendar').hidden;
    const sourceEventIndexes = new Map(config.events.map((event, index) => [event, index]));
    config.events = config.events.filter(e => e && typeof e === 'object' && String(e.name || '').trim());
    $('events').hidden = config.sections?.events === false || !config.events.length;
    window.EverafterLegacyOptions?.applyDOM(config,'sargam');
    $('gallery').hidden = config.gallery.show === false || !config.gallery.photos.some(photoSource);
    const chapters = [['home','Our celebration'],['invitation','The invitation'],['events','The events'],['story','Our story'],['gallery','The photographs'],['travel','Your visit'],['closing', $('rsvp').hidden ? 'With love' : 'Your reply']].filter(([id]) => !$(id).hidden);
    $('menu-button').hidden = !chapters.length;
    $('menu-button').inert = !chapters.length;
    document.querySelectorAll('[data-navigation]').forEach(nav => {
      const heading=document.createElement('p'); heading.className='nav-heading'; heading.textContent='Inside our celebration';
      nav.replaceChildren(heading,...chapters.map(([id, name], i) => {
        const a = document.createElement('a'); a.href = '#' + id;
        const n = document.createElement('span'); n.textContent = String(i + 1).padStart(2, '0');
        a.append(n, document.createTextNode(' ' + name)); a.addEventListener('click', closeMenu); return a;
      }));
    });
    const nextChapter = (link, excluded) => {
      const next = chapters.find(([id]) => !excluded.includes(id));
      link.hidden = !next;
      link.href = next ? '#' + next[0] : '#home';
    };
    nextChapter(document.querySelector('.hero-bottom a'), ['home']);
    nextChapter(document.querySelector('#invitation-card a'), ['home', 'invitation']);
    const storyPhoto = safeUrl(config.story.photo, 'image');
    $('story-photo').hidden = !storyPhoto;
    if (storyPhoto) $('story-photo').src = storyPhoto;
    $('story-photo').alt = [config.couple.bride, config.couple.groom].join(' & ');
    $('story-tags').replaceChildren(...config.story.tags.filter(t => typeof t === 'string').map(tag => { const span = document.createElement('span'); span.textContent = tag; return span; }));
    $('guest-details').replaceChildren(...config.travel.items.filter(t => t && t.label).map((item,index) => {
      const article = document.createElement('article'), number = document.createElement('span');
      const copy = document.createElement('div'), heading = document.createElement('h3'), p = document.createElement('p');
      article.className = 'guest-note'; copy.className = 'guest-note-copy'; number.className = 'guest-note-number';
      number.textContent = String(index + 1).padStart(2,'0'); number.setAttribute('aria-hidden','true');
      heading.textContent = item.label; p.textContent = item.value || '';
      // Artwork follows the content, including when a family reorders its guide.
      if (/\b(?:wear|dress|attire|outfits?|clothing)\b/i.test(item.label)) {
        article.classList.add('guest-note-attire');
        const art = document.createElement('img'); art.className = 'guest-attire-art';
        art.src = A + 'guest-attire.png'; art.alt = ''; art.loading = 'lazy'; art.width = 1254; art.height = 1254;
        article.append(art);
      }
      copy.append(heading,p); article.append(number,copy); return article;
    }));
    $('venue-map').href = mapUrl(config.travel.mapsLink, config.travel.address || config.couple.venue);
    if (config.music.enabled && !silentPreview && !window.EAMusic?.suppressesNative()) $('music').src = safeUrl(config.music.src, 'audio') || A + 'music.mp3';
    else $('music').removeAttribute('src');
    $('music').volume = .35;
    if ($('music-button').dataset.eaAdopted === undefined) $('music-button').hidden = !config.music.enabled || silentPreview || Boolean(window.EAMusic?.suppressesNative());
    window.SargamChapters.init({events:config.events, sourceEventIndexes, assets:A, safeUrl, prettyDate, mapUrl, venue:config.couple.venue, startMusic});
    window.SargamGarden?.init();
    buildGallery(); setupRsvp();
    window.SargamOrnaments?.init({reduced:reducedMotion,cardPreview});
    window.SargamJourney?.init({cardPreview, presentation:config.presentation});
    if (cardPreview) document.body.classList.add('card-preview');
    $('skip-opening').disabled = false;
    text('gate-status','');
    fitHeroNames();
    document.fonts?.ready.then(fitHeroNames);
    document.documentElement.dataset.sargamReady = 'true';
  }
  function fitHeroNames() {
    const heading=$('hero-title'), names=Array.from(heading.querySelectorAll('.hero-name'));
    if(!names.length || !heading.clientWidth)return;
    // Fit both partners as a unit. The editor's individual sizes remain
    // relative to this heading, even when a custom font arrives late.
    heading.style.fontSize='';
    const style=getComputedStyle(heading), base=parseFloat(style.fontSize);
    const available=style.flexDirection==='row' ? (heading.clientWidth-heading.querySelector('em').getBoundingClientRect().width-2*(parseFloat(style.columnGap)||0))/2 : heading.clientWidth;
    const ratio=Math.min(1,...names.map(name=>Math.max(1,available)/Math.max(1,name.getBoundingClientRect().width)));
    heading.style.fontSize=(base*ratio).toFixed(2)+'px';
  }
  const nameSizes = new ResizeObserver(fitHeroNames);
  nameSizes.observe($('home'));
  $('hero-title').querySelectorAll('.hero-name').forEach(name => nameSizes.observe(name));
  let menuOpen = false, menuEpoch = 0;
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen=false; const epoch=++menuEpoch;
    const hadFocus=$('nav-menu').contains(document.activeElement);
    $('menu-button').setAttribute('aria-expanded','false'); text('menu-button','Menu +');
    if(hadFocus) $('menu-button').focus({preventScroll:true});
    const finish=() => {
      if(epoch!==menuEpoch)return;
      $('nav-menu').hidden=true; document.body.classList.remove('menu-open');
      $('invitation-page').querySelector('main').inert=false;
    };
    if(window.SargamMotion) window.SargamMotion.menu(false,finish); else finish();
  }
  $('menu-button').addEventListener('click', () => {
    if(menuOpen){closeMenu();return;}
    menuOpen=true; ++menuEpoch; $('nav-menu').hidden=false;
    document.body.classList.add('menu-open'); $('invitation-page').querySelector('main').inert=true;
    $('menu-button').setAttribute('aria-expanded','true'); text('menu-button','Close −');
    window.SargamMotion?.menu(true,() => {});
    $('nav-menu').querySelector('a')?.focus({preventScroll:true});
  });
  document.addEventListener('click', event => { if (!event.target.closest('#nav-menu, #menu-button')) closeMenu(); });
  function stopFilm(name, reset = false) {
    const job = jobs.get(name); if (job) { job.cancel(); jobs.delete(name); }
    const video = $(name + '-film'); video.pause();
    if (reset) { video.currentTime = 0; const scene = name === 'opening' ? $('gate-scene') : $(name + '-scene') || $('wishes'); scene.classList.remove('is-playing','has-played'); }
  }
  function playFilm(name, onDone, onFallback) {
    if (jobs.has(name)) return;
    if (reducedMotion.matches || motionPaused) { onFallback(); return; }
    const video = $(name + '-film');
    const scene = name === 'opening' ? $('gate-scene') : name === 'letter' ? $('letter-scene') : $('wishes');
    const status = name === 'opening' ? $('gate-status') : name === 'letter' ? $('letter-status') : $('wish-status');
    let cancelled = false, timer;
    function cleanup() { clearTimeout(timer); video.removeEventListener('ended', ended); video.removeEventListener('error', failed); video.removeEventListener('playing', playing); video.removeEventListener('waiting', waiting); }
    function failed() { if (cancelled) return; cleanup(); jobs.delete(name); video.pause(); scene.classList.remove('is-playing','has-played'); status.textContent = 'The film could not load. Your invitation is still here.'; onFallback(); }
    function ended() { if (cancelled) return; cleanup(); jobs.delete(name); scene.classList.remove('is-playing'); scene.classList.add('has-played'); status.textContent = ''; onDone(); }
    function playing() { clearTimeout(timer); scene.classList.add('is-playing'); status.textContent = ''; }
    function waiting() { status.textContent = 'A little moment…'; clearTimeout(timer); timer = setTimeout(failed, 20000); }
    jobs.set(name, {
      cancel() { cancelled = true; cleanup(); },
      finishStill() {
        if (cancelled) return;
        cancelled = true; cleanup(); jobs.delete(name); video.pause();
        scene.classList.remove('is-playing','has-played'); status.textContent = '';
        delete video.dataset.resume; delete video.dataset.manualPaused;
        onFallback();
      }
    });
    video.addEventListener('ended', ended); video.addEventListener('error', failed); video.addEventListener('playing', playing); video.addEventListener('waiting', waiting);
    scene.classList.remove('has-played');
    const filmFile = name === 'wishes' && wideScreen.matches ? 'wishes-wide.mp4' : name + '.mp4';
    if (video.dataset.filmFile !== filmFile) { video.dataset.filmFile = filmFile; video.src = A + filmFile; }
    video.currentTime = 0; status.textContent = 'Opening this little moment…';
    timer = setTimeout(failed, 20000);
    video.play().catch(failed);
  }
  let openingMusicHome = null;
  function positionOpeningMusic(open) {
    const control = $('music-button');
    if (!fullDemo || control.hidden) return;
    if (open && !openingMusicHome) {
      openingMusicHome = {parent:control.parentElement,style:control.style.cssText || ''};
      document.body.append(control);
      // Keep this touch target opposite the top-right Enter invitation button.
      control.style.cssText = 'position:fixed;top:max(14px,env(safe-area-inset-top));right:auto;bottom:auto;left:max(14px,env(safe-area-inset-left));z-index:10000;display:inline-flex;align-items:center;justify-content:center;min-width:100px;min-height:44px;padding:10px 14px;border:1px solid #bda78f;border-radius:24px;background:#fbf6f1;color:#2a2520;font:500 12px/1.2 system-ui;visibility:visible;opacity:1;pointer-events:auto';
    } else if (!open && openingMusicHome) {
      const {parent,style} = openingMusicHome;
      parent.insertBefore(control, $('menu-button').parentElement === parent ? $('menu-button') : null);
      control.style.cssText = style; openingMusicHome = null;
    }
  }
  function musicState() { if (window.EAMusic?.suppressesNative()) return; const on = !$('music').paused; $('music-button').setAttribute('aria-pressed', String(on)); $('music-button').setAttribute('aria-label', on ? 'Pause wedding music' : 'Play wedding music'); text('music-button', on ? 'Music on ♪' : 'Music off'); }
  let musicMutedByGuest = false, resumeMusicOnVisible = false, musicAuthorized = fullDemo, musicPageHidden = false, musicEpoch = 0;
  window.EAMusic?.registerNative(() => { musicMutedByGuest = true; resumeMusicOnVisible = false; ++musicEpoch; $('music').pause(); });
  function startMusic() {
    const audio = $('music');
    if (!config.music.enabled || silentPreview || window.EAMusic?.suppressesNative() || !musicAuthorized || musicMutedByGuest || document.hidden || musicPageHidden) return false;
    if (!audio.paused) return true;
    const epoch = ++musicEpoch;
    try {
      Promise.resolve(audio.play()).then(() => {
        if (musicMutedByGuest || document.hidden || musicPageHidden) audio.pause();
        if (epoch === musicEpoch) musicState();
      }).catch(() => { if (epoch === musicEpoch) musicState(); });
      return true;
    } catch (_) { musicState(); return false; }
  }
  function pauseMusicForPage() {
    resumeMusicOnVisible = resumeMusicOnVisible || musicAuthorized && !musicMutedByGuest && !$('music').paused;
    ++musicEpoch; $('music').pause();
  }
  function musicVisibility() {
    if (document.hidden) pauseMusicForPage();
    else { musicPageHidden = false; if (resumeMusicOnVisible) { resumeMusicOnVisible=false; startMusic(); } }
  }
  if (window.EAMusic?.onGesture) window.EAMusic.onGesture($('music-button'), startMusic);
  else {
    const retry = event => {
      if (!event.isTrusted || event.repeat || event.target?.closest?.('#music-button') || event.target === $('music-button')) return;
      if (event.type !== 'keydown' || ['Enter', ' '].includes(event.key)) startMusic();
    };
    document.addEventListener('click', retry, true);
    document.addEventListener('keydown', retry, true);
  }
  window.addEventListener('pagehide', () => { musicPageHidden = true; pauseMusicForPage(); });
  window.addEventListener('pageshow', musicVisibility);
  $('music-button').addEventListener('click', () => { if (silentPreview || !config.music.enabled || window.EAMusic?.suppressesNative()) return; const audio = $('music'); resumeMusicOnVisible=false; if (audio.paused) { musicAuthorized=true; musicMutedByGuest=false; startMusic(); } else { musicMutedByGuest=true; audio.pause(); } });
  $('music').addEventListener('play', musicState); $('music').addEventListener('pause', musicState); $('music').addEventListener('error', () => { if (!window.EAMusic?.suppressesNative()) text('music-button','Music unavailable'); });
  function enterInvitation(focus = true) {
    positionOpeningMusic(false);
    preparingHero = false;
    stopFilm('opening'); $('gate').hidden = true; $('invitation-page').inert = false; document.body.classList.remove('locked');
    focusHeroOnReveal=focus;
    if(document.documentElement.dataset.entryActive) $('home').classList.add('awaiting-copy');
    else revealHero();
    refreshAmbient();
    if (focus) window.scrollTo({top:0,behavior:'instant'});
  }
  function revealHero() {
    if(!$('gate').hidden || $('home').classList.contains('entered'))return;
    fitHeroNames(); $('home').classList.remove('awaiting-copy'); $('home').classList.add('entered');
    if (staticPreview) window.SargamMotion?.resetHero();
    else window.SargamMotion?.revealHero();
    if(focusHeroOnReveal){$('hero-title').focus({preventScroll:true});focusHeroOnReveal=false;}
  }
  $('replay-opening').addEventListener('click', () => { preparingHero=false; focusHeroOnReveal=false; window.SargamMotion?.resetHero(); window.SargamGate.reset(); $('invitation-page').inert = true; document.body.classList.add('locked'); window.scrollTo({top:0,behavior:'instant'}); $('home').classList.remove('entered','awaiting-copy'); refreshAmbient(); $('keepsake-touch').focus({preventScroll:true}); positionOpeningMusic(true); });
  function wishDone(still = false) { if (still) { $('wishes').classList.remove('is-playing','has-played'); $('wish-image').src = A + 'wishes-end.webp'; $('wish-wide-image').srcset = A + 'wishes-wide-end.webp'; } text('wish-message', 'May love always find its way home. Thank you for being part of our forever.'); text('light-wish','Light it again ↗'); text('wish-status','Your little light is part of our story.'); }
  function lightWish() { if ($('wishes').hidden) return; startMusic(); playFilm('wishes', () => wishDone(), () => wishDone(true)); }
  $('light-wish').addEventListener('click', lightWish); $('wish-touch').addEventListener('click', lightWish);
  function syncAmbient(video) {
    const state = ambient.get(video);
    const priming = preparingHero && video.id === 'palace-film';
    const useWide = video.id === 'palace-film' ? landscapeScreen.matches : wideScreen.matches;
    const file = useWide ? video.dataset.wide : video.dataset.mobile;
    if (!file) { video.pause(); video.classList.remove('ready'); return; }
    if (video.dataset.loaded !== file) video.classList.remove('ready');
    if (!state || (!state.visible && !priming) || motionPaused || reducedMotion.matches || document.hidden || (!$('gate').hidden && !priming)) { video.pause(); return; }
    if (video.dataset.loaded !== file) { video.classList.remove('ready'); video.dataset.loaded = file; video.src = A + file; }
    video.play().catch(() => video.classList.remove('ready'));
  }
  function refreshAmbient() { ambient.forEach((_, video) => syncAmbient(video)); }
  const ambientObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => { ambient.get(entry.target).visible = entry.isIntersecting; syncAmbient(entry.target); });
  }, {threshold:0.08});
  document.querySelectorAll('.ambient-film').forEach(video => {
    if (cardPreview && video.id !== 'palace-film') return;
    ambient.set(video,{visible:false}); ambientObserver.observe(video);
    video.addEventListener('playing', () => video.classList.add('ready'));
    video.addEventListener('error', () => video.classList.remove('ready'));
  });
  function updateMotion() {
    document.body.classList.toggle('motion-paused',motionPaused);
    if (motionPaused) jobs.forEach(job => job.finishStill());
    refreshAmbient();
  }
  reducedMotion.addEventListener('change', () => { motionPaused = reducedMotion.matches; updateMotion(); });
  wideScreen.addEventListener('change', () => { refreshAmbient(); if(jobs.has('wishes') || $('wishes').classList.contains('has-played')) { stopFilm('wishes'); wishDone(true); } });
  landscapeScreen.addEventListener('change', refreshAmbient);
  document.addEventListener('visibilitychange',refreshAmbient);
  // Only adapt the control contrast on scroll. The scene itself stays stationary.
  let controlsFrame=0;
  function updateControlsTone() {
    controlsFrame=0;
    const darkScene=['wishes'].some(id => {
      const section=$(id), rect=section.getBoundingClientRect();
      return !section.hidden && rect.top<innerHeight-24 && rect.bottom>innerHeight-24;
    });
    $('invitation-page').dataset.controlsTone=darkScene ? 'dark' : 'light';
  }
  function scheduleControlsTone() { if(!controlsFrame)controlsFrame=requestAnimationFrame(updateControlsTone); }
  window.addEventListener('scroll',scheduleControlsTone,{passive:true});
  window.addEventListener('resize',scheduleControlsTone,{passive:true});
  updateMotion();
  const chapterTargets = new Map();
  const chapterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const chapter = chapterTargets.get(entry.target);
      if (!chapter || !entry.isIntersecting || entry.intersectionRatio < .45) return;
      chapter.classList.add('arrived');
      window.SargamMotion?.revealSection(chapter);
      chapterObserver.unobserve(entry.target);
      chapterTargets.delete(entry.target);
    });
  }, {threshold:.45});
  document.querySelectorAll('.story-portrait,.section-heading:not(.guest-heading),.closing').forEach(chapter => {
    chapter.classList.add('arriving');
    // Artwork above a title can appear much earlier. Observe the actual ink,
    // while the motion controller still choreographs its complete heading.
    // The closing message may be hidden independently of its RSVP/calendar actions.
    const target = chapter.id === 'closing' ? chapter : chapter.querySelector('h2') || chapter;
    chapterTargets.set(target, chapter);
    chapterObserver.observe(target);
  });
  document.addEventListener('visibilitychange', () => {
    musicVisibility();
    if (document.hidden) {
      jobs.forEach((_, name) => { const video = $(name + '-film'); video.pause(); video.dataset.resume = '1'; });
    } else {
      jobs.forEach((_, name) => { const video = $(name + '-film'); if (video.dataset.resume && !motionPaused) { delete video.dataset.resume; video.play().catch(() => {}); } });
    }
  });
  let photos = [];
  function buildGallery() {
    photos = config.gallery.photos.map((photo, sourceIndex) => ({
      src: photoSource(photo), sourceIndex, caption: typeof photo === 'object' && typeof photo?.caption === 'string' ? photo.caption : ''
    })).filter(photo => photo.src).slice(0,20);
    $('gallery').hidden = config.gallery.show === false || !photos.length;
    $('gallery-grid').replaceChildren(...photos.map((photo, i) => {
      const button = document.createElement('button'), img = document.createElement('img'), label = document.createElement('span');
      button.className = 'photo-button'; button.type = 'button'; button.dataset.eaGalleryIndex = photo.sourceIndex;
      button.setAttribute('aria-label','Open photograph ' + (i + 1));
      img.src = photo.src; img.alt = [config.couple.bride,config.couple.groom].join(' & ') + ' — memory ' + (i + 1); img.loading = 'lazy'; img.width = 600; img.height = 800;
      label.className = 'label'; label.textContent = photo.caption || 'Memory ' + String(i + 1).padStart(2,'0'); button.append(img,label); button.addEventListener('click', () => { if (Date.now() < suppressPhotoClick) return; if (i !== galleryIndex) { turnGallery(i); return; } showPhoto(i); $('photo-dialog').showModal(); }); return button;
    }));
    turnGallery(0);
  }
  let suppressPhotoClick = 0, swipeStart = null;
  function turnGallery(index) {
    if (!photos.length) return;
    galleryIndex = (index + photos.length) % photos.length;
    Array.from($('gallery-grid').children).forEach((button, i) => {
      let offset = (i - galleryIndex + photos.length) % photos.length;
      if (offset > photos.length / 2) offset -= photos.length;
      const distance = Math.abs(offset);
      button.style.setProperty('--offset',offset); button.style.setProperty('--photo-scale',distance === 0 ? '1' : '.85');
      button.style.setProperty('--photo-opacity',distance > 1 ? '0' : '1'); button.style.setProperty('--photo-z',String(10-distance));
      button.inert = distance > 1; button.tabIndex = distance > 1 ? -1 : 0;
      button.setAttribute('aria-label',(distance === 0 ? 'Open photograph ' : 'Turn to photograph ') + (i+1));
    });
    text('gallery-count',String(galleryIndex+1).padStart(2,'0') + ' / ' + String(photos.length).padStart(2,'0'));
    $('gallery-prev').disabled = $('gallery-next').disabled = photos.length < 2;
  }
  $('gallery-prev').addEventListener('click', () => turnGallery(galleryIndex-1)); $('gallery-next').addEventListener('click', () => turnGallery(galleryIndex+1));
  $('gallery-grid').addEventListener('pointerdown',e => { if (e.isPrimary && (e.pointerType !== 'mouse' || e.button === 0)) swipeStart={x:e.clientX,y:e.clientY,id:e.pointerId}; });
  $('gallery-grid').addEventListener('pointerup',e => { if(!swipeStart || swipeStart.id!==e.pointerId)return; const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y; swipeStart=null; if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.3){suppressPhotoClick=Date.now()+350;turnGallery(galleryIndex+(dx<0?1:-1));} });
  $('gallery-grid').addEventListener('pointercancel',()=>{swipeStart=null;});
  function showPhoto(index) { if (!photos.length) return; photoIndex = (index + photos.length) % photos.length; $('lightbox-photo').src = photos[photoIndex].src; $('lightbox-photo').alt = 'Memory ' + (photoIndex + 1) + ' of ' + [config.couple.bride,config.couple.groom].join(' & '); text('photo-counter',(photoIndex + 1) + ' / ' + photos.length); text('photo-caption',photos[photoIndex].caption || [config.couple.bride,config.couple.groom].join(' & ')); }
  $('photo-prev').addEventListener('click', () => showPhoto(photoIndex - 1)); $('photo-next').addEventListener('click', () => showPhoto(photoIndex + 1));
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => $(button.dataset.close).close()));
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => { if (event.target !== dialog) return; const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); }));
  document.addEventListener('keydown', event => {
    if (!$('gate').hidden) {
      if (event.key === 'Tab') { const buttons = Array.from($('gate').querySelectorAll('button,[role="button"]')).filter(el => !el.disabled && el.getAttribute('aria-disabled') !== 'true' && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'); if (openingMusicHome) buttons.push($('music-button')); const first = buttons[0], last = buttons[buttons.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } }
    }
    if ($('photo-dialog').open) { if (event.key === 'ArrowRight') showPhoto(photoIndex + 1); if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1); }
    if (!$('nav-menu').hidden && event.key === 'Tab') {
      const first=$('nav-menu').querySelector('a'), last=$('menu-button');
      if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first?.focus();}
    }
    if (event.key === 'Escape') closeMenu();
  });
  function buildCalendar() {
    const calendar = config.sections?.closing === false ? null : model.calendar(config.couple);
    $('closing-calendar').hidden = !calendar;
    if (calendarObjectUrl) { URL.revokeObjectURL(calendarObjectUrl); calendarObjectUrl = null; }
    if (!calendar) return;
    $('google-calendar').href = calendar.google;
    calendarObjectUrl = URL.createObjectURL(new Blob([calendar.ics],{type:'text/calendar;charset=utf-8'})); $('apple-calendar').href = calendarObjectUrl;
  }
  function setupRsvp() {
    const note = !isPublic ? 'You are viewing a sample invitation. Try the RSVP form to preview the guest experience.' : config.rsvp.mode === 'whatsapp' ? 'Your reply opens in WhatsApp for you to review and send.' : config.rsvp.mode === 'form' ? 'Continue to our RSVP form to share your reply.' : 'Your reply goes directly to the couple.';
    text('rsvp-note',note); text('form-context',isPublic ? 'Please send one reply for your party.' : 'Preview only. This reply will not be sent to the couple.');
    $('rsvp-events').replaceChildren(); const legend = document.createElement('legend'); legend.textContent = 'Which celebrations will you attend?'; $('rsvp-events').append(legend);
    const events = config.sections?.events === false ? [] : config.events;
    (globalThis.EA_RSVP_EVENTS?.choices(events) || events).forEach(event => { const label = document.createElement('label'), input = document.createElement('input'); input.type = 'checkbox'; input.name = 'events'; input.value = event.name; input.checked = true; label.append(input, document.createTextNode(event.name)); $('rsvp-events').append(label); });
    $('rsvp-events').hidden = config.sections?.events === false || !config.events.length;
    $('rsvp-events').disabled = config.sections?.events === false;
  }
  $('rsvp-button').addEventListener('click', () => {
    if (isPublic && config.rsvp.mode === 'form') { const url = safeUrl(config.rsvp.form_url); if (url) { window.open(url,'_blank','noopener,noreferrer'); return; } text('rsvp-note','The RSVP link is not ready yet. Please contact the couple.'); return; }
    $('rsvp-dialog').showModal();
  });
  const form = $('rsvp-form');
  form.elements.response.addEventListener('change', () => { const no = form.elements.response.value === 'no'; $('headcount-label').hidden = no; form.elements.headcount.disabled = no; $('rsvp-events').disabled = no || config.sections?.events === false; $('rsvp-events').hidden = no || config.sections?.events === false || !config.events.length; });
  form.addEventListener('submit', async event => {
    event.preventDefault(); if (!form.reportValidity()) return;
    const data = new FormData(form); const name = String(data.get('name') || '').trim(); if (!name) { text('form-status','Please enter your name.'); form.elements.name.focus(); return; }
    const response = data.get('response'); const payload = { guest_name:name, guest_email:String(data.get('email') || '').trim(), response, headcount:response === 'no' ? 0 : Number(data.get('headcount')), events:response === 'no' || config.sections?.events === false ? [] : data.getAll('events'), dietary:String(data.get('dietary') || '').trim(), message:String(data.get('message') || '').trim() };
    if (response !== 'no' && (!Number.isInteger(payload.headcount) || payload.headcount < 1 || payload.headcount > 20)) { text('form-status','Please choose between 1 and 20 guests.'); return; }
    if (!isPublic) { text('form-status','Thank you, ' + name + '. This is a preview; no RSVP has been sent. On your published invitation, replies go to the couple.'); return; }
    if (config.rsvp.mode === 'whatsapp') {
      const phone = String(config.rsvp.whatsapp || config.couple.whatsapp).replace(/\D/g,''); if (phone.length < 8 || phone.length > 15) { text('form-status','The couple has not added a WhatsApp number yet. Please contact them directly.'); return; }
      const reply = ['Wedding RSVP · ' + [config.couple.bride,config.couple.groom].join(' & '), 'From: ' + name,'Reply: ' + ({yes:'Joyfully accepts',no:'Regretfully declines',maybe:'Still making plans'}[response]),response !== 'no' ? 'Guests: ' + payload.headcount : '',payload.events.length ? 'Celebrations: ' + payload.events.join(', ') : '',payload.dietary ? 'Dietary needs: ' + payload.dietary : '',payload.message].filter(Boolean).join('\n');
      window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(reply),'_blank','noopener,noreferrer'); text('form-status','Your reply is ready in WhatsApp. Please review it and tap Send there.'); return;
    }
    if (!projectId) { text('form-status','We could not find this invitation. Please reopen the link from the couple.'); return; }
    $('send-rsvp').disabled = true; text('form-status','Sending your reply…');
    try {
      const res = await fetch(API + '/api/rsvp/' + encodeURIComponent(projectId),{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
      const result = await res.json().catch(() => ({})); if (!res.ok || !result.ok) throw new Error(result.error || 'Your reply could not be saved.');
      text('form-status',response === 'no' ? 'Your reply has been received. You will be with us in spirit.' : 'Your reply has been received. Thank you for being part of our story.');
      text('rsvp-note','Your reply has been received. With love and thanks.'); text('send-rsvp','Reply received');
    } catch (err) { text('form-status', err.name === 'TimeoutError' ? 'The reply is taking longer than expected. Please try again.' : (err.message === 'Failed to fetch' ? 'We could not send your reply. Please check your connection and try again.' : err.message)); $('send-rsvp').disabled = false; }
  });
  try {
    if (isPublic) {
      $('load-message').hidden = false;
      const slug = params.get('slug'); if (!slug) throw new Error('This invitation link is incomplete. Please use the link shared by the couple.');
      let project = window.EA_PUBLIC_PROJECT;
      if (!project) {
        const res = await fetch(API + '/api/p/' + encodeURIComponent(slug),{credentials:'omit',signal:AbortSignal.timeout(20000)});
        if (!res.ok) throw new Error('This invitation is unavailable. Please check the link with the couple.');
        project = (await res.json())?.project;
      }
      if (!project || project.template_id !== 'sargam') throw new Error('This link does not belong to a Sargam invitation.');
      if (!project.id || project.status !== 'published' || (project.slug && project.slug !== slug)) throw new Error('This invitation is unavailable. Please check the link with the couple.');
      config = model.create(typeof project.config === 'string' ? JSON.parse(project.config) : project.config); projectId = project.id;
    } else if (isBuilder) config = model.create(readSaved());
    if (window.EverafterTemplateOptions) config = window.EverafterTemplateOptions.orderCouple(config);
    if (window.EA_APP?.resolveMediaConfig) config = window.EA_APP.resolveMediaConfig(config);
    window.EAMusic?.configure(config, {
      templateId: 'sargam', control: $('music-button'),
      onState: playing => text('music-button', playing ? 'Music on \u266A' : 'Music off')
    });
    musicAuthorized = fullDemo || Boolean(projectId);
    bind(); $('load-message').hidden = true;
    // The first palace frame must also be ready if the guest skips the box
    // or the ambient movie cannot play.
    if (!cardPreview) window.EA_REQUIRE_OPENING_ARTWORK?.(document.querySelector('#home img.scene-art').decode());
    if (!cardPreview) window.SargamGate.init({
      requireArtwork: !skipGate && config.sections?.opening !== false && window.EA_REQUIRE_OPENING_ARTWORK,
      onStart() { startMusic(); window.SargamEntry.prepare(); preparingHero=true; refreshAmbient(); },
      onTransition: (finish,onFrame) => window.SargamEntry.play({onCovered:finish,onReveal:revealHero,onComplete:revealHero,onFrame}),
      onOpen:enterInvitation
    });
    if (skipGate || config.sections?.opening === false) enterInvitation(false); else { window.scrollTo({top:0,behavior:'instant'}); $('keepsake-touch').focus({preventScroll:true}); }
    if (!skipGate && config.sections?.opening !== false) positionOpeningMusic(true);
    $('replay-opening').hidden = config.sections?.opening === false;
    if (musicAuthorized) startMusic();
    if (isPublic) window.EA_PUBLIC_RENDER_READY?.();
  } catch (err) {
    if (isPublic) window.EA_PUBLIC_RENDER_FAILED?.();
    if (err.name === 'TypeError' || err.name === 'TimeoutError') err = new Error('We could not reach the invitation service. Please try again shortly.');
    $('load-message').hidden = false; $('load-message').replaceChildren(); const title = document.createElement('h1'), p = document.createElement('p'), retry = document.createElement('button'); title.textContent = 'A little pause.'; p.textContent = err.message; retry.className = 'button'; retry.textContent = 'Try again'; retry.addEventListener('click', () => location.reload()); $('load-message').append(title,p,retry);
  }
})();
