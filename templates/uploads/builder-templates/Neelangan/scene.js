/* Neelangan: the living garden entrance and invitation chapter lifecycle. */
(function (root) {
  'use strict';
  let current;

  function init(ctx) {
    current?.destroy();
    const $ = id => document.getElementById(id);
    const gate = $('gate'), film = $('opening-film'), enterButton = $('gate-enter');
    const gardenOpening = gate?.dataset.opening === 'garden';
    const peacockOpening = gardenOpening && gate?.dataset.story === 'peacock';
    const portalOpening = gardenOpening && gate?.dataset.story === 'feather-portal';
    const skipButton = $('skip-opening'), status = $('gate-status'), page = $('invitation-page');
    const hero = $('hero-film'), home = $('home'), menu = $('nav-menu');
    const gardenChapters = page?.dataset.chapters === 'garden-v37';
    const reduced = ctx.reduced || root.matchMedia('(prefers-reduced-motion: reduce)');
    const listeners = [], cards = [], reveals = [], eventDetails = [];
    const now = () => root.performance?.now() ?? Date.now();
    let destroyed = false, suspended = false, phase = 'idle', announced = false;
    let openingEpoch = 0, openingTimer = 0, activeSince = null, remaining = 14000;
    let boundaryTimer = 0, boundarySince = null, boundaryRemaining = null;
    let openingStart = 0, openingRate = 1, openingEnd = null, startPending = false;
    let frame = 0, heroEpoch = 0, heroPending = false, heroFailed = false;
    let album, atmosphere, garden, story, chapters, rituals, finale;
    const storyTiming = (name, fallback) => {
      const value = Number(gate?.dataset[name]);
      return Number.isFinite(value) && value >= 300 && value <= 10000 ? value : fallback;
    };

    function on(target, type, callback, options) {
      target?.addEventListener(type, callback, options);
      listeners.push(() => target?.removeEventListener(type, callback, options));
    }
    function say(text) { if (status) status.textContent = text; }
    function hidden() { return destroyed || suspended || document.hidden; }
    function exposed() {
      return !hidden() && (!gate || gate.hidden) && (!menu || menu.hidden) && !page?.inert &&
        !document.body.classList.contains('dialog-open') && !document.querySelector('dialog[open]');
    }
    function clearOpeningClock() {
      if (activeSince !== null) remaining = Math.max(0, remaining - (now() - activeSince));
      activeSince = null;
      if (openingTimer) root.clearTimeout(openingTimer);
      openingTimer = 0;
    }
    function clearBoundaryClock() {
      if (boundarySince !== null) boundaryRemaining = Math.max(0, boundaryRemaining - (now() - boundarySince));
      boundarySince = null;
      if (boundaryTimer) root.clearTimeout(boundaryTimer);
      boundaryTimer = 0;
    }
    function stopOpening() {
      ++openingEpoch;
      clearOpeningClock(); clearBoundaryClock();
      film?.pause();
    }
    function announce() {
      if (announced || destroyed) return;
      announced = true;
      root.dispatchEvent(new CustomEvent('invitation:revealed', { detail: ctx }));
    }
    function enter(focus = true) {
      if (destroyed || phase === 'done') return;
      stopOpening(); phase = 'done'; story?.finish();
      gate?.classList.remove('is-opening', 'is-leaving', 'neel-motion-paused');
      ctx.enter({ focus });
    }
    function scheduleOpeningClock() {
      if (hidden() || !['opening', 'leaving'].includes(phase) || openingTimer) return;
      const token = openingEpoch;
      activeSince = now();
      openingTimer = root.setTimeout(() => {
        openingTimer = 0; activeSince = null; remaining = 0;
        if (destroyed || token !== openingEpoch || hidden()) return;
        if (gardenOpening && phase === 'opening') completeFilm(); else enter();
      }, remaining);
    }
    function scheduleBoundaryClock() {
      if (gardenOpening || hidden() || phase !== 'opening' || startPending || openingEnd === null || boundaryTimer || film?.paused) return;
      const token = openingEpoch;
      boundarySince = now();
      boundaryTimer = root.setTimeout(() => {
        boundaryTimer = 0; boundarySince = null; boundaryRemaining = 0;
        if (token === openingEpoch && phase === 'opening' && !hidden()) completeFilm();
      }, Math.max(0, boundaryRemaining));
    }
    function prepareOpeningStart() {
      if (!startPending) return !film.seeking;
      if (!(film.readyState >= 1) && !Number.isFinite(film.duration)) return false;
      if (Number.isFinite(film.duration) && film.duration > 0) {
        if (openingStart >= film.duration) openingStart = 0;
        if (openingEnd !== null) openingEnd = Math.min(openingEnd, film.duration);
        if (openingEnd !== null && openingEnd <= openingStart) openingEnd = null;
      }
      try { film.currentTime = openingStart; } catch (_) { return false; }
      startPending = false;
      boundaryRemaining = openingEnd === null ? null : Math.round((openingEnd - openingStart) / openingRate * 1000);
      return !film.seeking;
    }
    function playOpening() {
      if (gardenOpening || phase !== 'opening' || hidden() || !film) return;
      if (!prepareOpeningStart()) return;
      const token = openingEpoch;
      try {
        Promise.resolve(film.play()).then(() => {
          // A delayed autoplay resolution must not revive an old entrance.
          if (token !== openingEpoch) return;
          if (destroyed || hidden() || phase !== 'opening') film.pause();
        }).catch(() => { if (token === openingEpoch && phase === 'opening') enter(); });
      } catch (_) { enter(); }
    }
    function startOpening() {
      if (destroyed || phase !== 'idle') return;
      // A disabled feather must not bypass the peacock's arrival, even if a
      // synthetic click is dispatched by an old view or an accessibility tool.
      if ((peacockOpening || portalOpening) && story && !story.awaken()) return;
      // Browsers can restore a previous reading position after initial setup.
      // Reset only an explicit gate gesture, while its artwork still covers
      // the page; direct section links and skipIntro keep their reading place.
      root.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      ctx.startMusic?.();
      if (reduced.matches || ctx.cardPreview) { enter(); return; }
      if (gardenOpening) {
        phase = 'opening'; remaining = storyTiming('awakeningMs', peacockOpening ? 3200 : 1800); ++openingEpoch;
        if (enterButton) enterButton.disabled = true;
        gate.classList.add('is-opening');
        say(portalOpening ? 'The feather opens a window into our celebration.' : 'The feather rises. Our garden comes to life.');
        openingVisibility(); garden?.sync();
        return;
      }
      if (!film || !film.dataset.src) { enter(); return; }
      phase = 'opening'; remaining = 14000; ++openingEpoch;
      const start = Number(film.dataset.startTime), rate = Number(film.dataset.playbackRate), end = Number(film.dataset.endTime);
      openingStart = Number.isFinite(start) && start >= 0 ? start : 0;
      openingRate = Number.isFinite(rate) && rate >= .5 && rate <= 3 ? rate : 1;
      openingEnd = Number.isFinite(end) && end > openingStart ? end : null;
      startPending = openingStart > 0;
      boundaryRemaining = openingEnd === null ? null : Math.round((openingEnd - openingStart) / openingRate * 1000);
      if (enterButton) enterButton.disabled = true;
      gate?.classList.add('is-opening');
      say('The celebration is about to begin.');
      film.muted = true; film.loop = false; film.playsInline = true;
      film.playbackRate = openingRate;
      if (!film.getAttribute('src')) { film.src = film.dataset.src; film.load(); }
      if (!startPending) { try { film.currentTime = 0; } catch (_) { /* Metadata may still be loading. */ } }
      scheduleOpeningClock(); playOpening();
    }
    function completeFilm() {
      if (destroyed || phase !== 'opening') return;
      stopOpening();
      // The iris has already revealed the invitation by its final frame.
      // Hand over focus and interaction now instead of holding a clear gate.
      if (reduced.matches || portalOpening) { enter(); return; }
      phase = 'leaving'; remaining = gardenOpening ? storyTiming('revealMs', peacockOpening ? 1200 : 1000) : 900;
      story?.leave();
      // Begin decoding the fountain beneath the opaque first half of the veil.
      // Its existing poster always covers it if playback is unavailable.
      syncHero();
      gate?.classList.add('is-leaving');
      say('Welcome to our celebration.');
      openingVisibility(); garden?.sync();
    }
    function openingVisibility() {
      gate?.classList[hidden() ? 'add' : 'remove']('neel-motion-paused');
      if (hidden()) { clearOpeningClock(); clearBoundaryClock(); film?.pause(); return; }
      if (phase === 'opening') playOpening();
      scheduleOpeningClock();
    }
    function rectState(node) {
      const box = node.getBoundingClientRect();
      const viewport = root.visualViewport;
      const top = viewport?.offsetTop || 0, left = viewport?.offsetLeft || 0;
      const height = viewport?.height || root.innerHeight, width = viewport?.width || root.innerWidth;
      const shown = Math.max(0, Math.min(box.bottom, top + height) - Math.max(box.top, top));
      const intersects = box.width > 0 && box.height > 0 && shown > 0 && box.right > left && box.left < left + width;
      return { intersects, ready: intersects && shown >= Math.min(box.height, height) * .22 };
    }
    function holdsFocus(node) { return Boolean(document.activeElement && node.contains?.(document.activeElement)); }
    function settleCard(card) {
      if (card.timer) root.clearTimeout(card.timer);
      card.timer = 0; card.phase = 'settled';
      card.article.classList.remove('card-entering', 'card-folded');
      card.article.classList.add('card-settled');
    }
    function foldCard(card) {
      if (card.timer) root.clearTimeout(card.timer);
      card.timer = 0; card.phase = 'waiting';
      card.article.classList.remove('card-entering', 'card-settled');
      card.article.classList.add('card-folded');
    }
    function enterCard(card) {
      card.phase = 'entering';
      card.article.classList.remove('card-settled', 'card-folded');
      card.article.classList.add('card-entering');
      card.timer = root.setTimeout(() => {
        card.timer = 0;
        if (destroyed) return;
        settleCard(card);
      }, 1300);
    }
    function syncCards() {
      if (destroyed) return;
      if (reduced.matches || ctx.cardPreview) { cards.forEach(settleCard); return; }
      if (!exposed()) {
        cards.forEach(card => { if (card.phase === 'entering') settleCard(card); });
        return;
      }
      cards.forEach(card => {
        const state = rectState(card.article);
        if (holdsFocus(card.article)) { settleCard(card); return; }
        if (card.phase === 'new') {
          // A direct section link does not move a card already being read.
          if (state.intersects) settleCard(card); else foldCard(card);
        } else if (!state.intersects && card.phase !== 'waiting') foldCard(card);
        else if (card.phase === 'waiting' && state.ready) enterCard(card);
      });
    }
    function syncReveals() {
      if (destroyed) return;
      reveals.forEach(reveal => {
        if (reduced.matches || ctx.cardPreview) {
          reveal.node.setAttribute('data-neel-reveal', 'open');
          reveal.node.classList.remove('neel-reveal-ready');
          reveal.phase = 'open';
          return;
        }
        if (!exposed()) return;
        const state = rectState(reveal.node);
        const open = holdsFocus(reveal.node) || (reveal.phase === 'new' ? state.intersects : state.ready || (reveal.phase === 'open' && state.intersects));
        reveal.phase = open ? 'open' : 'closed';
        reveal.node.setAttribute('data-neel-reveal', reveal.phase);
        reveal.node.classList.add('neel-reveal-ready');
      });
    }
    function pauseHero() {
      ++heroEpoch; heroPending = false;
      hero?.pause(); hero?.classList.remove('is-playing');
    }
    function heroAllowed() {
      const warming = phase === 'leaving' && !hidden() && (!ctx.cardPreview || ctx.livePreview) && !reduced.matches;
      return Boolean(hero && !heroFailed && (warming || gardenAllowed()));
    }
    function gardenAllowed() {
      return Boolean(home && (!ctx.cardPreview || ctx.livePreview) && !reduced.matches && exposed() && rectState(home).intersects);
    }
    function syncGarden() {
      home?.classList[gardenAllowed() ? 'add' : 'remove']('garden-active');
    }
    function syncHero() {
      if (!heroAllowed()) { pauseHero(); return; }
      if (!hero.dataset.src || heroPending || !hero.paused) return;
      if (!hero.getAttribute('src')) { hero.src = hero.dataset.src; hero.load(); }
      hero.muted = true; hero.loop = true; hero.playsInline = true;
      const token = ++heroEpoch; heroPending = true;
      try {
        Promise.resolve(hero.play()).then(() => {
          if (token !== heroEpoch) return;
          if (!heroAllowed()) hero.pause();
          heroPending = false;
        }).catch(() => {
          if (token !== heroEpoch) return;
          heroPending = false; heroFailed = true;
          hero.classList.remove('is-playing'); hero.classList.add('is-unavailable');
        });
      } catch (_) { heroPending = false; heroFailed = true; pauseHero(); }
    }
    function fitNames() {
      const title = $('hero-title');
      if (title) {
        const parts = Array.from(title.querySelectorAll(':scope > span'));
        parts.forEach(part => { part.style.fontSize = ''; part.style.whiteSpace = 'nowrap'; });
        const available = title.clientWidth;
        if (available) {
          const size = parseFloat(root.getComputedStyle(title).fontSize);
          let ratio = 1;
          parts.forEach(part => { if (part.scrollWidth > available) ratio = Math.min(ratio, available / part.scrollWidth); });
          if (ratio < 1) parts.forEach(part => {
            part.style.fontSize = Math.max(27, Math.floor(size * ratio)) + 'px';
          });
        }
        parts.forEach(part => {
          const wraps = available && part.scrollWidth > available;
          part.style.whiteSpace = wraps ? 'normal' : '';
          part.style.overflowWrap = wraps ? 'anywhere' : '';
        });
      }
      document.querySelectorAll('.letter-name').forEach(name => {
        // Fit complete words, rather than shrinking a whole multi-word name
        // onto one line or letting the last letters wrap away on their own.
        name.style.fontSize = ''; name.style.whiteSpace = 'normal';
        const available = name.clientWidth - 2;
        const base = parseFloat(root.getComputedStyle(name).fontSize);
        const words = String(name.textContent || '').trim().split(/\s+/u).filter(Boolean);
        if (available <= 0 || !Number.isFinite(base) || !words.length) return;
        const measure = document.createElement('span'); measure.setAttribute('aria-hidden', 'true');
        Object.assign(measure.style, { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', whiteSpace: 'nowrap', width: 'max-content', maxWidth: 'none', font: 'inherit', letterSpacing: 'inherit' });
        name.append(measure);
        try {
          const longest = () => Math.max(...words.map(word => { measure.textContent = word; return measure.getBoundingClientRect().width; }));
          const width = longest();
          if (width > available) {
            let size = Math.max(24, Math.floor(base * available / width));
            name.style.fontSize = size + 'px';
            // Recheck real glyph metrics after resizing, including ligatures.
            while (size > 24 && longest() > available) name.style.fontSize = --size + 'px';
          }
        } finally { measure.remove(); }
      });
    }
    function sync() { if (!destroyed) { syncCards(); syncReveals(); syncGarden(); syncHero(); album?.sync(); atmosphere?.sync(); garden?.sync(); story?.sync(); chapters?.sync(exposed()); rituals?.sync(exposed()); finale?.sync(exposed()); } }
    function schedule() {
      if (frame || destroyed) return;
      frame = root.requestAnimationFrame(() => { frame = 0; sync(); });
    }
    function reset() {
      stopOpening(); announced = false; phase = 'idle';
      gate?.classList.remove('is-opening', 'is-leaving', 'neel-motion-paused');
      if (enterButton) enterButton.disabled = false;
      if (film) { try { film.currentTime = 0; } catch (_) { /* Not loaded yet. */ } }
      cards.forEach(card => { settleCard(card); card.phase = 'new'; card.article.classList.remove('card-settled'); });
      reveals.forEach(reveal => { reveal.phase = 'new'; reveal.node.removeAttribute('data-neel-reveal'); reveal.node.classList.remove('neel-reveal-ready'); });
      chapters?.reset();
      rituals?.reset();
      finale?.reset();
      pauseHero(); home?.classList.remove('garden-active');
      if (ctx.cardPreview || reduced.matches || !gate) { enter(false); return; }
      gate.hidden = false;
      if (page) { page.hidden = false; page.inert = true; }
      document.body.classList.add('locked');
      root.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      say(portalOpening ? 'Touch the feather to open the invitation.' : gardenOpening ? 'Touch the feather to awaken the garden.' : 'Touch to begin the celebration.');
      story?.reset();
      if (story?.focusInitial) story.focusInitial();
      else if (peacockOpening) skipButton?.focus({ preventScroll: true }); else enterButton?.focus({ preventScroll: true });
      garden?.sync();
    }

    function arrangeNavigation() {
      const labels = { home: 'Home', invitation: 'Invitation', events: 'Events', story: 'Meet the Couple', gallery: 'Gallery', travel: 'Things to Know', rsvp: 'RSVP', countdown: 'Countdown' };
      const sections = Array.from(document.querySelectorAll('#invitation-page main > section'))
        .filter(section => !section.hidden && Object.hasOwn(labels, section.id));
      const order = new Map(sections.map((section, index) => [section.id, index]));
      const skipLink = document.querySelector('.skip-link');
      const firstDetails = sections.find(section => section.id !== 'home');
      if (skipLink) {
        skipLink.hidden = !firstDetails;
        if (firstDetails) {
          skipLink.href = '#' + firstDetails.id;
          on(skipLink, 'click', () => {
            if (!exposed() || firstDetails.hidden) return;
            // Preserve native fragment scrolling while moving keyboard focus
            // into the visible chapter, even when Invitation is disabled.
            firstDetails.setAttribute('tabindex', '-1');
            firstDetails.focus({ preventScroll: true });
          });
        } else skipLink.removeAttribute('href');
      }
      const links = Array.from(menu?.querySelectorAll('a[href^="#"]') || []);
      links.sort((left, right) => (order.get(left.getAttribute('href').slice(1)) ?? sections.length) - (order.get(right.getAttribute('href').slice(1)) ?? sections.length));
      let number = 0;
      links.forEach(link => {
        const id = link.getAttribute('href').slice(1);
        link.hidden = !order.has(id);
        if (!link.hidden) {
          ++number;
          const digit = link.querySelector('.nav-number');
          if (digit) digit.textContent = String(number).padStart(2, '0');
          const text = Array.from(link.childNodes).filter(node => node.nodeType === 3);
          if (text.length) text.forEach((node, index) => { node.nodeValue = index ? '' : labels[id]; });
          else link.append(document.createTextNode(labels[id]));
        }
        // Move the existing anchors so the shared close-menu/focus handlers stay.
        menu.append(link);
      });
      document.querySelectorAll('[data-next-section]').forEach(link => {
        const index = order.get(link.dataset.nextSection);
        const next = index === undefined ? null : sections[index + 1];
        link.hidden = !next;
        if (next) link.href = '#' + next.id; else link.removeAttribute('href');
      });
    }

    const calendarActions = document.querySelector('.calendar-actions');
    if (calendarActions) {
      calendarActions.hidden = !ctx.model?.date?.(ctx.config?.couple?.date);
      // The shared runtime owns both URLs. Keep its live anchors reachable
      // when this theme's usual calendar host, RSVP, is disabled.
      if ($('rsvp')?.hidden && $('countdown')) $('countdown').append(calendarActions);
    }
    arrangeNavigation();
    const eventDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    document.querySelectorAll('#events-list .ceremony').forEach((article, position) => {
      const copy = article.querySelector('.ceremony-copy'), art = article.querySelector('.ceremony-art');
      const heading = copy?.querySelector('h3');
      if (!copy || !heading) return;
      const configuredIndex = Number(article.dataset.eventIndex);
      const index = Number.isInteger(configuredIndex) && configuredIndex >= 0 ? configuredIndex : position;
      const event = ctx.config?.events?.[index] || {};
      const originalCustomArt = article.getAttribute('data-custom-art');
      const customArt = ctx.safeUrl?.(event.image, 'image');
      if (customArt) article.setAttribute('data-custom-art', 'true');
      else article.removeAttribute('data-custom-art');
      const date = copy.querySelector('.ceremony-date');
      const created = [];
      if (art && !gardenChapters) copy.insertBefore(art, heading);
      if (date) {
        const parsed = ctx.model?.date?.(event.date);
        date.textContent = parsed ? eventDate.format(parsed) : 'Date to be announced';
        copy.insertBefore(date, heading.nextSibling);
      }
      let time = copy.querySelector('.ceremony-time');
      if (!time) { time = document.createElement('p'); time.className = 'ceremony-time'; created.push(time); }
      if (date?.getAttribute('data-ea-event-index') != null) {
        time.setAttribute('data-ea-event-field', 'time');
        time.setAttribute('data-ea-event-index', date.getAttribute('data-ea-event-index'));
        const eventKey = date.getAttribute('data-ea-event-key');
        if (eventKey) time.setAttribute('data-ea-event-key', eventKey);
      }
      time.textContent = typeof event.time === 'string' ? event.time.trim() : '';
      time.hidden = !time.textContent;
      copy.insertBefore(time, (date || heading).nextSibling);
      if (gardenChapters) {
        eventDetails.push({ article, created, originalCustomArt });
        return;
      }
      const frame = document.createElement('span'); frame.className = 'event-card-frame'; frame.setAttribute('aria-hidden', 'true');
      const tassels = document.createElement('span'); tassels.className = 'event-card-tassels'; tassels.setAttribute('aria-hidden', 'true');
      article.insertBefore(frame, article.firstChild); article.append(tassels); created.push(frame, tassels);
      article.setAttribute('data-event-card', '');
      cards.push({ article, created, phase: 'new', timer: 0 });
    });
    document.querySelectorAll('.family-folio,.story-folio,.album-stage,.venue-note,.palace-panorama').forEach(node => {
      if (gardenChapters && (node.classList.contains('family-folio') || node.classList.contains('story-folio'))) return;
      reveals.push({ node, phase: 'new', original: node.getAttribute('data-neel-reveal'), ready: node.classList.contains('neel-reveal-ready') });
    });
    if (!ctx.cardPreview) {
      if (gardenChapters) chapters = root.NeelanganChapters?.init(ctx);
      if (page?.dataset.rituals === 'lotus-v38') rituals = root.NeelanganRituals?.init(ctx);
      finale = root.NeelanganFinale?.init(ctx);
    }

    on(enterButton, 'click', startOpening);
    on(skipButton, 'click', () => {
      if (phase === 'done') return;
      root.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      if (phase === 'idle') ctx.startMusic?.();
      enter();
    });
    on(film, 'ended', () => { if (!gardenOpening) completeFilm(); });
    on(film, 'loadedmetadata', playOpening);
    on(film, 'canplay', playOpening);
    on(film, 'seeked', playOpening);
    on(film, 'playing', scheduleBoundaryClock);
    ['waiting', 'stalled', 'pause'].forEach(type => on(film, type, clearBoundaryClock));
    on(film, 'timeupdate', () => { if (!gardenOpening && phase === 'opening' && !startPending && openingEnd !== null && film.currentTime >= openingEnd) completeFilm(); });
    on(film, 'error', () => { if (!gardenOpening && phase === 'opening') enter(); });
    on(hero, 'playing', () => { if (heroAllowed()) hero.classList.add('is-playing'); else pauseHero(); });
    on(hero, 'error', () => { heroFailed = true; pauseHero(); hero?.classList.add('is-unavailable'); });
    on(root, 'invitation:entered', () => {
      stopOpening(); phase = 'done'; story?.finish();
      gate?.classList.remove('is-opening', 'is-leaving', 'neel-motion-paused');
      fitNames(); announce(); sync();
    });
    on(root, 'invitation:replay', reset);
    on(root, 'scroll', schedule, { passive: true });
    on(document, 'focusin', schedule);
    on(document, 'focusout', schedule);
    on(root, 'resize', () => { fitNames(); schedule(); });
    on(root.visualViewport, 'resize', schedule);
    on(root.visualViewport, 'scroll', schedule);
    on(document, 'visibilitychange', () => { openingVisibility(); sync(); });
    on(root, 'pagehide', () => { suspended = true; openingVisibility(); sync(); });
    on(root, 'pageshow', () => { suspended = false; openingVisibility(); sync(); });
    on(reduced, 'change', () => {
      if (reduced.matches && phase !== 'done') enter(false);
      sync();
    });
    const observer = typeof root.IntersectionObserver === 'function' ? new root.IntersectionObserver(schedule, { threshold: [0, .15, .22, .6, 1] }) : null;
    cards.forEach(card => observer?.observe(card.article));
    reveals.forEach(reveal => observer?.observe(reveal.node));
    chapters?.nodes.forEach(node => observer?.observe(node));
    rituals?.nodes.forEach(node => observer?.observe(node));
    finale?.nodes.forEach(node => observer?.observe(node));
    if (home) observer?.observe(home);
    const mutation = typeof root.MutationObserver === 'function' ? new root.MutationObserver(schedule) : null;
    [gate, menu, page].filter(Boolean).forEach(node => mutation?.observe(node, { attributes: true, attributeFilter: ['hidden', 'inert'] }));
    mutation?.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.querySelectorAll('dialog').forEach(dialog => mutation?.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
    if (!ctx.cardPreview) {
      album = root.NeelanganAlbum?.init(ctx);
      atmosphere = root.NeelanganAtmosphere?.init(ctx);
    }
    garden = root.NeelanganGarden?.init(ctx);
    if (portalOpening && gate.dataset.prelude === 'peacock' && !root.NeelanganPeacockPrelude) {
      // If the optional encounter script fails to load, retain a usable portal.
      gate.dataset.preludePhase = 'portal';
      const aperture = gate.querySelector?.('.portal-aperture');
      if (aperture) aperture.inert = false;
      if (enterButton) enterButton.disabled = false;
    }
    story = ctx.cardPreview ? null : portalOpening
      ? (gate.dataset.prelude === 'peacock' && root.NeelanganPeacockPrelude ? root.NeelanganPeacockPrelude.init(ctx) : root.NeelanganFeatherPortal?.init(ctx))
      : peacockOpening ? root.NeelanganPeacockStory?.init(ctx) : null;
    fitNames(); document.fonts?.ready.then(() => { if (!destroyed) fitNames(); });
    if (ctx.skipIntro || ctx.cardPreview || reduced.matches) {
      // The shared guest runtime calls enter after onReady for these modes.
      phase = 'done';
      if (ctx.cardPreview || reduced.matches) cards.forEach(settleCard);
    } else if (!gate) enter(false);
    sync();

    current = {
      sync, reset,
      destroy() {
        if (destroyed) return;
        destroyed = true; stopOpening(); pauseHero(); home?.classList.remove('garden-active');
        if (frame) root.cancelAnimationFrame(frame); frame = 0;
        chapters?.destroy();
        rituals?.destroy();
        finale?.destroy();
        eventDetails.forEach(detail => {
          detail.created.forEach(node => node.remove());
          if (detail.originalCustomArt === null) detail.article.removeAttribute('data-custom-art');
          else detail.article.setAttribute('data-custom-art', detail.originalCustomArt);
        });
        cards.forEach(card => { settleCard(card); card.article.classList.remove('card-settled'); card.article.removeAttribute('data-event-card'); card.article.removeAttribute('data-custom-art'); card.created.forEach(node => node.remove()); });
        reveals.forEach(reveal => {
          if (reveal.original === null) reveal.node.removeAttribute('data-neel-reveal'); else reveal.node.setAttribute('data-neel-reveal', reveal.original);
          if (!reveal.ready) reveal.node.classList.remove('neel-reveal-ready');
        });
        gate?.classList.remove('is-opening', 'is-leaving', 'neel-motion-paused');
        observer?.disconnect(); mutation?.disconnect();
        listeners.forEach(dispose => dispose()); album?.destroy(); atmosphere?.destroy(); garden?.destroy(); story?.destroy();
      }
    };
    return current;
  }
  root.NeelanganScene = { init };
  root.EverafterGuest.init({ model: root.NeelanganModel, onReady: init }).catch(() => {
    // The shared guest runtime owns the visible retry message.
  });
})(window);
