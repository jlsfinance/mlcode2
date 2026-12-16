/* Patjhad's invitation chapters; the autumn opening has its own controller. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const engine = window.Motion;
  let context, entry = null, scrollFrame = 0, entered = false;
  let nameFrame = 0, fittedWidth = 0;
  let heroVisible = true, heroSuspended = false;
  let observers = [], animations = [], leafAnimations = [];
  const heroCanopies = [];
  let ambience = null;
  const settledStages = new WeakSet();
  function animate(node, keyframes, options) {
    if (!node || !engine?.animate || context?.reduced.matches) return null;
    const control = engine.animate(node, keyframes, options);
    animations.push(control);
    Promise.resolve(control).then(() => { animations = animations.filter(item => item !== control); }, () => {});
    return control;
  }
  function stopOpening() {
    entry?.stop();
    animations.forEach(control => control.stop()); animations = [];
    $('opening-veil').hidden = true; $('opening-veil').style.opacity = '';
    document.body.classList.remove('opening');
    if (!entry) $('open-letter').disabled = false;
  }
  function enterDirect() {
    context.startMusic(); stopOpening(); enterAtHome();
  }
  function enterAtHome() {
    window.scrollTo({ top: 0, behavior: 'instant' });
    context.enter();
  }
  function open() {
    if (entry) { entry.open(); return; }
    if ($('gate').hidden) return;
    context.startMusic();
    enterAtHome();
  }
  function setLetter(opened) {
    const letter = $('family-letter'), cover = $('unfold-letter');
    if (!letter || !cover) return;
    letter.classList.toggle('is-open', opened);
    cover.setAttribute('aria-expanded', String(opened));
    cover.tabIndex = opened ? -1 : 0;
    // A single CSS plane owns the turn; never fade the live copy independently.
    cover.setAttribute('aria-hidden', String(opened));
  }
  function matchesArtwork(image, source) {
    if (!image || !source) return false;
    try { return new URL(image.getAttribute('src') || image.src, document.baseURI).href === new URL(source, document.baseURI).href; }
    catch (_) { return false; }
  }
  function bindHeroArtwork() {
    const hero = $('home'), image = document.querySelector('.hero-art')?.querySelector('img');
    if (!hero || !image) return;
    const props = hero.querySelector('.hero-lantern-scene'), canopy = hero.querySelector('.hero-canopy-scene'), wide = hero.querySelector('.hero-wide-source');
    const assets = String(context.model?.assets || 'assets/').replace(/\/?$/, '/');
    const terrace = assets + 'terrace-hero-v29.webp', clearing = assets + 'autumn-clearing-mobile-v32.webp';
    const configured = context.config?.hero?.image;
    let source = typeof configured === 'string' ? configured.trim() : '';
    if (context.safeUrl) source = context.safeUrl(source, 'image');
    try {
      const protocol = new URL(source, document.baseURI).protocol;
      if (!['http:', 'https:', 'blob:'].includes(protocol) && !/^data:image\/(?:png|jpeg|webp|gif|avif);base64,/i.test(source)) source = '';
    } catch (_) { source = ''; }
    // Bind only the invitation hero. The approved gate has its own old garden
    // image; already-uploaded markup also wins over an untouched default config.
    const authored = matchesArtwork(image, clearing) || matchesArtwork(image, terrace) || matchesArtwork(image, assets + 'hero.webp');
    const custom = source && new URL(source, document.baseURI).href !== new URL(clearing, document.baseURI).href;
    if (source && (custom || authored || !image.getAttribute('src'))) image.setAttribute('src', source);
    function syncProps() {
      const matching = matchesArtwork(image, terrace), autumn = matchesArtwork(image, clearing);
      hero.classList.toggle('has-terrace-scene', matching);
      hero.classList.toggle('has-autumn-scene', autumn);
      if (props) props.hidden = !(matching || autumn);
      if (canopy) canopy.hidden = !autumn;
      if (wide) {
        const source = autumn ? assets + 'autumn-clearing-desktop-v32.webp' : matching ? assets + 'terrace-hero-desktop-v29.webp' : '';
        if (!source) wide.removeAttribute('srcset');
        else if (wide.getAttribute('srcset') !== source) wide.setAttribute('srcset', source);
      }
      syncHeroCanopies(hero.classList.contains('is-hero-living'));
    }
    image.addEventListener('load', syncProps);
    image.addEventListener('error', () => {
      hero.classList.remove('has-terrace-scene', 'has-autumn-scene');
      if (props) props.hidden = true;
      if (canopy) canopy.hidden = true;
      syncHeroCanopies(false);
    });
    props?.querySelectorAll('.hero-lantern').forEach(lantern => {
      const art = lantern.querySelector('img');
      if (!art) { lantern.hidden = true; return; }
      const hide = () => { lantern.hidden = true; };
      art.addEventListener('error', hide);
      if (art.complete === true && art.naturalWidth === 0) hide();
    });
    function botanicalSource(value) {
      const source = typeof value === 'string' ? value.trim() : '';
      if (!source) return '';
      try {
        const resolved = new URL(source, document.baseURI), origin = new URL(document.baseURI).origin;
        return ['http:', 'https:'].includes(resolved.protocol) && resolved.origin === origin ? source : '';
      } catch (_) { return ''; }
    }
    function registerBotanical(branch, defaults = {}) {
      const art = branch.querySelector('img');
      if (!art) { branch.hidden = true; return; }
      const still = botanicalSource(branch.getAttribute('data-still-src') || defaults.still || art.getAttribute('src'));
      const motion = botanicalSource(branch.getAttribute('data-motion-src') || defaults.motion);
      if (!still) { branch.hidden = true; return; }
      const film = { image: art, branch, still, motion, playing: false, failed: !motion };
      heroCanopies.push(film);
      art.addEventListener('error', () => {
        // Keep a healthy still if only the motion asset is unavailable. A failed
        // still hides its own cutout instead of leaving a broken-image symbol.
        if (film.playing) { film.failed = true; setCanopyFilm(film, false); }
        else branch.hidden = true;
      });
      if (art.complete === true && art.naturalWidth === 0) branch.hidden = true;
    }
    canopy?.querySelectorAll('.hero-canopy').forEach(branch => registerBotanical(branch, {
      still: assets + 'canopy-still-v32.webp', motion: assets + 'canopy-motion-v32.webp'
    }));
    canopy?.querySelectorAll('.hero-flowers').forEach(branch => registerBotanical(branch));
    syncProps();
  }
  function setCanopyFilm(film, play) {
    const next = Boolean(play && !film.failed && !film.branch.hidden);
    if (film.playing === next) return;
    film.playing = next;
    const source = next ? film.motion : film.still;
    if (film.image.getAttribute('src') !== source) film.image.setAttribute('src', source);
  }
  function syncHeroCanopies(play) {
    const autumn = $('home')?.classList.contains('has-autumn-scene');
    heroCanopies.forEach(film => setCanopyFilm(film, play && autumn));
  }
  function attachSceneFilms() {
    if (!window.EverafterSceneVideo?.init) return;
    const assets = context.model?.assets || '/wedding-invitations/uploads/builder-templates/Patjhad/assets/';
    const scenes = [];
    function add(target, image, poster, clip, previewMotion = false) {
      if (target && matchesArtwork(image, poster)) scenes.push({ target, poster, src: assets + clip, previewMotion });
    }
    const hero = document.querySelector('.hero-art');
    add(hero, hero?.querySelector('img'), assets + 'hero.webp', 'hero-motion-loop-v18.mp4', true);
    // RSVP is a static garden plate with independent rigid lantern assets.
    const countdown = document.querySelector('.countdown-art');
    add(countdown, countdown?.querySelector('img'), assets + 'celebration-garden.webp', 'garden-motion-loop-v18.mp4');
    document.querySelectorAll('.ceremony-art').forEach(stage => {
      const image = stage.querySelector('img');
      add(stage, image, assets + 'celebration-garden.webp', 'garden-motion-loop-v18.mp4');
      add(stage, image, assets + 'celebration-evening.webp', 'evening-motion-loop-v18.mp4');
    });
    ambience = window.EverafterSceneVideo.init(context, { scenes });
  }
  function illustrateGuestNotes() {
    document.querySelectorAll('.guest-note').forEach(note => {
      if (note.querySelector('.guest-illustration')) return;
      const label = note.querySelector('h3')?.textContent || '';
      let kind = 'leaf';
      if (/getting|travel|arriv|journey|venue|direction/i.test(label)) kind = 'travel';
      else if (/stay|hotel|room|accommodation/i.test(label)) kind = 'stay';
      else if (/wear|bring|dress|attire|weather/i.test(label)) kind = 'attire';
      else if (/request|gift|wish|note/i.test(label)) kind = 'wishes';
      const art = document.createElement('span');
      art.className = 'guest-illustration guest-illustration--' + kind;
      art.setAttribute('aria-hidden', 'true');
      note.prepend(art);
    });
  }
  function settleStage(stage) {
    if (!entered || context.reduced.matches || context.cardPreview || settledStages.has(stage)) return;
    settledStages.add(stage);
    if (stage.classList.contains('ceremony')) {
      // The enhanced event theatre owns its complete outgoing/incoming timeline.
      // A second opacity animation here would dim its independently timed text.
      if ($('events-list')?.classList.contains('has-season-dial') || $('events')?.getAttribute('data-event-layout') === 'chapters') return;
      animate(stage.querySelector('.ceremony-copy'), {
        opacity: [.45, 1]
      }, { duration: 1.8, ease: [.2,.65,.2,1] });
    } else if (stage.id === 'story') {
      // Its photograph, boughs and silk share the content-triggered CSS timeline.
      // Observing the whole padded section would consume this reveal too early.
      return;
    } else if (stage.id === 'gallery') {
      // The cabinet's shutters and light share the body controller's reveal.
      if (stage.classList.contains('memory-cabinet-section')) return;
      animate(stage.querySelector('.keepsake-album'), { opacity: [.4, 1] }, { duration: 1.8, ease: [.18,.75,.2,1] });
    }
  }
  function observeStages() {
    if (typeof IntersectionObserver !== 'function' || context.cardPreview) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle('is-in-view', entry.isIntersecting);
        if (entry.isIntersecting) settleStage(entry.target);
      });
    }, { threshold: .2 });
    document.querySelectorAll('.ceremony,#story,#gallery').forEach(stage => observer.observe(stage));
    observers.push(observer);
  }
  function makeLeaves() {
    const layer = $('falling-leaves');
    if (!layer || layer.children.length || !engine?.animate || context.reduced.matches || (context.cardPreview && !context.livePreview)) return;
    const positions = [8, 89, 19, 78, 96];
    const sizes = [30, 22, 35, 26, 19];
    const delays = [0, 1.7, 3.4, 5.2, 7.1];
    const durations = [18, 21.4, 19.8, 23.2, 20.6];
    const assets = String(context.model?.assets || 'assets/').replace(/\/?$/, '/');
    const sources = ['entry-maple-russet-v3.webp', 'entry-oak-v3.webp', 'entry-leaf-v2.webp'];
    const landscape = $('home')?.classList.contains('has-terrace-scene') || $('home')?.classList.contains('has-autumn-scene');
    const height = Math.max(window.innerHeight, $('home')?.offsetHeight || 0, $('home')?.clientHeight || 0);
    const inward = [.16, .14, .18, .18, .14];
    positions.forEach((left,index) => {
      const leaf = document.createElement('img'); leaf.src = assets + sources[index % sources.length]; leaf.alt = ''; leaf.className = 'drifting-leaf'; leaf.draggable = false;
      leaf.style.left = left + '%'; leaf.style.width = sizes[index] + 'px';
      layer.append(leaf);
      const duration = durations[index], transforms = [], opacity = [];
      // Upper paths keep the names clear. A late cross-breeze carries leaves
      // into the lower clearing. The complete hero height owns the fall path.
      for (let step = 0; step <= 40; step++) {
        const t = step / 40, phase = index * 2.399;
        const cross = landscape ? Math.min(1, Math.max(0, (t - .55) / .3)) : 0;
        const drift = (left < 50 ? 1 : -1) * window.innerWidth * inward[index] * cross * cross * (3 - 2 * cross);
        const x = Math.sin(t * Math.PI * 2.1 + phase) * (9 + index % 2 * 4) + Math.sin(t * Math.PI * 3.4) * 4 + drift;
        const y = -sizes[index] - 30 + (height + sizes[index] * 2 + 90) * t;
        const turn = index * 37 - 28 + t * (index % 2 ? -115 : 130) + Math.sin(t * Math.PI * 3 + phase) * 16;
        const tilt = Math.sin(t * Math.PI * 4 + phase) * 32;
        transforms.push('translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + turn.toFixed(2) + 'deg) rotateY(' + tilt.toFixed(2) + 'deg)');
        opacity.push(Math.min(1, t / .1, (1 - t) / .16) * (index % 2 === 0 ? .56 : .42));
      }
      const control = engine.animate(leaf, {
        transform: transforms, opacity
      }, { duration, delay:delays[index], repeat: Infinity, ease:'linear' });
      control.pause();
      leafAnimations.push(control);
    });
  }
  function syncLeaves() {
    entry?.sync();
    document.body.classList.toggle('is-backgrounded', document.hidden);
    const present = entered && heroVisible && !heroSuspended && !document.hidden;
    const visible = present && !context.reduced.matches && (!context.cardPreview || context.livePreview) && !document.body.classList.contains('menu-open') && !document.body.classList.contains('dialog-open');
    $('home')?.classList.toggle('is-hero-present', present);
    $('home')?.classList.toggle('is-hero-living', visible);
    syncHeroCanopies(visible);
    leafAnimations.forEach(control => visible ? control.play() : control.pause());
    $('falling-leaves').style.visibility = visible ? 'visible' : 'hidden';
  }
  function observeHeroLeaves() {
    const hero = $('home'); if (!hero) return;
    // Falling leaves belong to the garden entrance, never the readable letter
    // or uploaded portraits. Observation pauses existing loops without rewinding.
    if (typeof IntersectionObserver !== 'function') { heroVisible = false; return; }
    // A zero threshold can remain intersecting at the shared section edge.
    // Clear hero-only styling before that edge so the next section gets controls.
    const minimumVisible = .01;
    const observer = new IntersectionObserver(entries => {
      const item = entries.find(value => value.target === hero); if (!item) return;
      heroVisible = item.isIntersecting && item.intersectionRatio >= minimumVisible;
      syncLeaves();
    }, { threshold: minimumVisible });
    observer.observe(hero); observers.push(observer);
  }
  function revealHero() {
    entered = true;
    document.body.classList.add('has-entered');
    fitNames();
    const cinematic = document.body.classList.contains('opening');
    if (!context.reduced.matches && !context.cardPreview) {
      const title = $('hero-title'), names = title?.querySelectorAll('span') || [];
      // Entry fires when the heart STARTS expanding. Let its veil dissolve
      // before the names rise, so their entrance is seen in the open garden.
      const base = cinematic ? 1.6 : .12;
      const nameRise = Math.min(60, Math.max(34, parseFloat(getComputedStyle(title).fontSize) * .48));
      function arrive(node, offset, duration, rise) {
        animate(node, {
          opacity: [0, 1],
          transform: ['translateY(' + rise + 'px)', 'translateY(0px)']
        }, { duration, delay: base + offset, ease: [.22,.72,.18,1] });
      }
      // One flowing bottom-to-top arrival, with a soft landing and no bounce.
      // Individual names keep their existing fitting and editable text intact.
      arrive(document.querySelector('.hero-blessing'), 0, cinematic ? 1.25 : .9, 24);
      arrive(names[0], .16, cinematic ? 1.7 : 1.3, nameRise);
      arrive(title?.querySelector('em'), .3, cinematic ? 1.4 : 1.1, 28);
      arrive(names[1], .42, cinematic ? 1.7 : 1.3, nameRise);
      arrive(document.querySelector('.hero-date'), .8, cinematic ? 1.2 : .95, 26);
      arrive(document.querySelector('.hero-venue'), .98, cinematic ? 1.2 : .95, 22);
      arrive(document.querySelector('.hero-scroll'), 1.38, .9, 12);
    }
    syncLeaves(); checkLetter(); ambience?.sync();
  }
  function fitNames() {
    const title = $('hero-title'); if (!title) return;
    fittedWidth = document.documentElement.clientWidth || window.innerWidth;
    title.style.removeProperty('font-size');
    const names = title.querySelectorAll('span');
    const landscape = matchMedia('(min-width:760px), (orientation:landscape)').matches;
    if (landscape) {
      let size = parseFloat(getComputedStyle(title).fontSize);
      while (title.scrollWidth > title.clientWidth + 1 && size > 22) { size -= 1; title.style.fontSize = size + 'px'; }
    } else {
      const available = title.clientWidth; let size = parseFloat(getComputedStyle(title).fontSize);
      names.forEach(name => { name.style.whiteSpace = 'nowrap'; });
      const width = Math.max(...[...names].map(name => name.scrollWidth));
      if (width > available) title.style.fontSize = Math.max(28, size * available / width) + 'px';
      names.forEach(name => { name.style.removeProperty('white-space'); });
    }
    // Keep long family names on natural word boundaries without shrinking short names.
    if (typeof document.createRange === 'function') document.querySelectorAll('.letter-person h3,.grove-person h3').forEach(name => {
      name.style.removeProperty('font-size');
      const text = name.firstChild, available = name.clientWidth;
      if (!text || text.nodeType !== 3 || !available) return;
      const size = parseFloat(getComputedStyle(name).fontSize);
      const range = document.createRange(); let widest = 0;
      name.style.whiteSpace = 'nowrap';
      for (const word of name.textContent.matchAll(/\S+/g)) {
        range.setStart(text, word.index); range.setEnd(text, word.index + word[0].length);
        widest = Math.max(widest, range.getBoundingClientRect().width);
      }
      name.style.removeProperty('white-space');
      if (widest > available) name.style.fontSize = Math.max(24, size * (available - 2) / widest) + 'px';
    });
  }
  function requestNameFit() {
    const width = document.documentElement.clientWidth || window.innerWidth;
    // Browser chrome changes the mobile viewport height while scrolling. Keep
    // the fitted names steady; only a real width change needs new measurements.
    if (document.hidden || width === fittedWidth || nameFrame) return;
    nameFrame = requestAnimationFrame(() => {
      nameFrame = 0;
      if (!document.hidden && (document.documentElement.clientWidth || window.innerWidth) !== fittedWidth) fitNames();
    });
  }
  function checkLetter() {
    scrollFrame = 0;
    const section = $('invitation'), letter = $('family-letter');
    if (!entered || !section || section.hidden || !letter) return;
    if (context.reduced.matches) { setLetter(true); return; }
    const rect = letter.getBoundingClientRect(), height = window.innerHeight;
    if (rect.top < height * .65 && rect.bottom > height * .25) setLetter(true);
    // It stays readable on return. Only an explicit opening replay resets it.
  }
  function requestCheck() { if (!scrollFrame) scrollFrame = requestAnimationFrame(checkLetter); }
  function reset() {
    stopOpening(); entered = false;
    leafAnimations.forEach(control => { control.pause(); control.time = 0; });
    $('gate').hidden = false; $('invitation-page').inert = true;
    document.body.classList.add('locked'); document.body.classList.remove('has-entered');
    document.querySelectorAll('.hero-copy [style],.hero-scroll[style]').forEach(node => { node.style.removeProperty('opacity'); node.style.removeProperty('transform'); });
    setLetter(false); window.scrollTo({ top: 0, behavior: 'instant' });
    entry?.sync();
    const firstControl = $('gate').getAttribute('data-entry-state') === 'covered' ? $('clear-leaves') : $('open-letter');
    (firstControl || $('open-letter')).focus({ preventScroll: true }); syncLeaves();
  }
  function prepare(ctx) {
    context = ctx;
    document.documentElement.dataset.patjhadReady = 'true';
    if (ctx.cardPreview) {
      bindHeroArtwork(); attachSceneFilms(); observeHeroLeaves(); makeLeaves(); fitNames();
      window.addEventListener('invitation:entered',revealHero);
      window.addEventListener('resize',requestNameFit,{passive:true});
      document.addEventListener('visibilitychange',syncLeaves);
      window.addEventListener('pagehide',()=>{heroSuspended=true;syncLeaves();});
      window.addEventListener('pageshow',()=>{heroSuspended=false;syncLeaves();});
      ctx.reduced.addEventListener('change',syncLeaves);
      document.fonts?.ready.then(fitNames);
      return;
    }
    entry = window.PatjhadEntry?.init?.(ctx, { onEnter: enterAtHome }) || null;
    if (!entry) $('open-letter').addEventListener('click', open);
    $('enter-direct').addEventListener('click', enterDirect);
    $('unfold-letter')?.addEventListener('click', () => {
      const content = document.querySelector('.letter-content') || $('family-letter');
      if (!content) return;
      content.setAttribute('tabindex', '-1');
      content.focus({ preventScroll: true });
      setLetter(true);
    });
    document.querySelector('.skip-link').addEventListener('click', () => { if (!$('gate').hidden) { stopOpening(); ctx.enter({focus:false}); } });
    window.addEventListener('invitation:entered', revealHero);
    window.addEventListener('invitation:replay', reset);
    window.addEventListener('scroll', requestCheck, { passive: true });
    window.addEventListener('resize', () => { requestNameFit(); requestCheck(); }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      syncLeaves();
      if (document.hidden) { if (nameFrame) cancelAnimationFrame(nameFrame); nameFrame = 0; }
      else requestNameFit();
    });
    window.addEventListener('pagehide', () => {
      heroSuspended = true; syncLeaves();
      if (nameFrame) cancelAnimationFrame(nameFrame); nameFrame = 0;
    });
    window.addEventListener('pageshow', () => { heroSuspended = false; syncLeaves(); requestNameFit(); });
    const state = new MutationObserver(syncLeaves); state.observe(document.body,{attributes:true,attributeFilter:['class']}); observers.push(state);
    ctx.reduced.addEventListener('change', () => {
      if (ctx.reduced.matches) {
        animations.forEach(control => control.stop()); animations = [];
        document.querySelectorAll('.letter-content,.ceremony-copy,.story-copy,.story-portrait,.keepsake-album,.memory,.hero-blessing,#hero-title>span,#hero-title>em,.hero-date,.hero-venue,.hero-scroll').forEach(node => {
          node.style.removeProperty('transform'); node.style.removeProperty('opacity');
        });
        setLetter(true);
      } else { makeLeaves(); requestCheck(); }
      syncLeaves();
    });
    document.fonts?.ready.then(fitNames);
    illustrateGuestNotes(); bindHeroArtwork(); attachSceneFilms(); observeStages();
    window.PatjhadBody?.init?.(ctx);
    window.PatjhadGalleryCube?.init?.(ctx);
    window.PatjhadEventOpeningV48?.init?.(ctx);
    window.PatjhadInvitationV40?.init?.(ctx);
    window.PatjhadFinale?.init?.(ctx);
    observeHeroLeaves(); makeLeaves(); syncLeaves(); fitNames();
    if (ctx.reduced.matches) setLetter(true);
  }
  window.EverafterGuest.init({ model: window.PatjhadModel, onReady: prepare }).catch(() => {});
})();
