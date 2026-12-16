/* The letter and celebrations follow the guest's reading position.
   Existing photographs and films remain the source of every scene. */
(function () {
  'use strict';
  let current;
  const wideQuery = '(min-width:900px), (min-width:700px) and (orientation:landscape)';

  function init(options) {
    current?.destroy();
    const {events, assets, safeUrl, prettyDate, mapUrl, venue, startMusic} = options;
    const $ = id => document.getElementById(id);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wide = window.matchMedia(wideQuery);
    const container = $('event-chapters');
    const letter = $('letter-scene'), card = $('invitation-card');
    const gate = $('gate'), menu = $('nav-menu');
    const disposers = [], films = [], effects = new Set();
    const guide = Array.from(document.querySelectorAll('#travel .guest-note'))
      .map(element => ({element, visible:false, revealed:false, effect:null}));
    let destroyed = false, suspended = false, scrollFrame = 0;
    let letterOpen = Boolean(letter?.classList.contains('is-open')), manuallyFolded = false;
    let letterFocusTimer = 0;

    function listen(target, name, callback, settings) {
      target?.addEventListener(name, callback, settings);
      disposers.push(() => target?.removeEventListener(name, callback, settings));
    }
    function node(tag, className, value) {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (value != null) element.textContent = String(value);
      return element;
    }
    function exposed() {
      return !destroyed && !suspended && !document.hidden &&
        (!gate || gate.hidden) && (!menu || menu.hidden);
    }
    function allowed() { return exposed() && !reduced.matches; }
    function syncFilm(state) {
      const {video} = state;
      const file = wide.matches ? state.wide : state.mobile;
      if (video.dataset.loaded !== file) video.classList.remove('ready');
      if (!allowed() || !state.visible || !file) { video.pause(); return; }
      if (video.dataset.loaded !== file) {
        video.dataset.loaded = file;
        video.src = assets + file;
      }
      if (!video.paused) return;
      video.play().catch(() => video.classList.remove('ready'));
    }
    function syncFilms() { films.forEach(syncFilm); }
    function clearGuideStyle(element) {
      element.style.removeProperty('opacity'); element.style.removeProperty('transform');
    }
    function syncGuide() {
      if (!exposed()) return;
      guide.forEach(state => {
        if (!state.visible || state.revealed) return;
        state.revealed = true;
        state.onReveal?.();
        guideObserver?.unobserve(state.element);
        if (reduced.matches || typeof window.Motion?.animate !== 'function') return;
        try {
          const effect = window.Motion.animate(state.element,
            {opacity:[.3,1], transform:['translateY(12px)','translateY(0px)']},
            {duration:.8, ease:[.2,.7,.25,1]});
          state.effect = effect; effects.add(effect);
          effect.then(() => {
            effects.delete(effect);
            if (destroyed || state.effect !== effect) return;
            state.effect = null; clearGuideStyle(state.element);
          });
        } catch (_) { clearGuideStyle(state.element); }
      });
    }
    const guideObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      if (destroyed) return;
      entries.forEach(entry => {
        const state = guide.find(item => item.element === entry.target);
        if (state) state.visible = entry.isIntersecting && entry.intersectionRatio >= .15;
      });
      syncGuide();
    }, {threshold:.15}) : null;
    guide.forEach(state => { if (guideObserver) guideObserver.observe(state.element); else state.visible = true; });
    function syncEffects() { effects.forEach(effect => exposed() ? effect.play() : effect.pause()); }
    const filmObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      if (destroyed) return;
      entries.forEach(entry => {
        const state = films.find(item => item.article === entry.target);
        if (!state) return;
        state.visible = entry.isIntersecting;
        syncFilm(state);
      });
    }, {threshold:.08}) : null;

    const articles = (events || []).map((event, index) => {
      const sourceIndex = String(options.sourceEventIndexes?.get(event) ?? index);
      const mark = (element, field) => {
        element.dataset.eaEventField = field;
        element.dataset.eaEventIndex = sourceIndex;
        if (typeof event.id === 'string' && event.id) element.dataset.eaEventKey = event.id;
        return element;
      };
      const scenes = ['mehendi','sangeet','vows'];
      const scene = scenes.includes(event.scene) ? event.scene : scenes[index % scenes.length];
      const custom = safeUrl(event.image, 'image');
      const article = node('article', 'event-chapter');
      article.id = 'celebration-' + (index + 1);
      article.dataset.scene = scene;
      article.setAttribute('aria-labelledby', article.id + '-title');
      const media = node('div', 'event-media');
      media.dataset.hinge = index % 2 ? 'right' : 'left';
      // The observed footprint stays still while the complete framed scene opens.
      const panel = node('div', 'event-frame-panel');
      // One window clips both layers, keeping the fallback and playing film in
      // the same fixed-size opening throughout the frame reveal.
      const mediaWindow = node('div', 'event-media-window'), picture = node('picture');
      const source = node('source'); source.media = wideQuery;
      // The ceremonial mount has one portrait aperture at every screen size.
      source.srcset = custom || assets + scene + '-live.webp';
      const image = node('img', 'event-chapter-image');
      mark(image, 'photo');
      image.src = custom || assets + scene + '-live.webp';
      image.alt = event.name + ' celebration setting'; image.loading = 'lazy';
      image.width = 1248; image.height = 1664;
      picture.append(source, image); mediaWindow.append(picture);
      const video = node('video', 'event-chapter-film');
      video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'none';
      video.setAttribute('aria-hidden', 'true');
      video.poster = image.src;
      if (!custom) mediaWindow.append(video);
      const frame = node('img', 'event-frame-art');
      frame.src = assets + 'ruby-ceremonial-frame.webp';
      frame.alt = ''; frame.setAttribute('aria-hidden', 'true');
      frame.width = 768; frame.height = 1152; frame.loading = 'lazy';
      panel.append(mediaWindow, frame);
      const hinge = node('span', 'event-frame-hinge');
      hinge.setAttribute('aria-hidden', 'true');
      media.append(panel, hinge);
      const copy = node('div', 'event-copy');
      const ornament = node('div', (index % 2 ? 'event-camel' : 'event-peacock') + ' scroll-ornament');
      ornament.setAttribute('aria-hidden','true');
      const animal = node('img'); animal.src = assets + (index % 2 ? 'camel-miniature.webp' : 'peacock-cutout.webp');
      animal.alt = ''; animal.loading = 'lazy'; animal.width = animal.height = index % 2 ? 320 : 512;
      ornament.append(animal);
      const count = node('p', 'event-chapter-number', String(index + 1).padStart(2, '0'));
      count.setAttribute('aria-hidden', 'true');
      const date = node('p', 'event-chapter-date');
      const day = node('time', '', prettyDate(event.date));
      if (/^\d{4}-\d{2}-\d{2}$/.test(event.date || '')) day.dateTime = event.date;
      date.append(mark(day, 'date'));
      if (event.time) date.append(mark(node('span', 'event-chapter-time', event.time), 'time'));
      const heading = node('h3', 'event-chapter-title', event.name); heading.id = article.id + '-title';
      heading.dataset.eaEventName = sourceIndex;
      if (typeof event.id === 'string' && event.id.trim()) heading.dataset.eaEventId = event.id;
      copy.append(count, heading, date);
      if (event.venue) copy.append(mark(node('p', 'event-chapter-venue', event.venue), 'venue'));
      if (event.desc) copy.append(mark(node('p', 'event-chapter-description', event.desc), 'description'));
      if (event.dress) {
        const attire = node('div', 'event-attire');
        attire.append(mark(node('span', 'event-attire-label', 'Dress for the occasion'), 'dressLabel'), mark(node('p', '', event.dress), 'dress'));
        copy.append(attire);
      }
      const map = mark(node('a', 'event-chapter-map', 'View location'), 'mapLabel');
      map.href = mapUrl(event.mapsLink, [event.venue, venue].filter(Boolean).join(', '));
      map.target = '_blank'; map.rel = 'noopener noreferrer'; copy.append(map);
      article.append(media, copy, ornament);
      const state = {article, copy, video, visible:!filmObserver,
        mobile:custom ? '' : scene + '-live.mp4', wide:custom ? '' : scene + '-live.mp4'};
      films.push(state);
      // The film may be a full reading beat ahead of its copy on a phone.
      // Observe the text itself so its entrance happens while the guest can see it.
      const reveal = {element:copy, visible:!guideObserver, revealed:false, effect:null,
        onReveal:() => article.classList.add('is-revealed')};
      guide.push(reveal);
      if (guideObserver) guideObserver.observe(copy);
      listen(video, 'playing', () => {
        if (!allowed() || !state.visible) { video.pause(); return; }
        video.classList.add('ready');
      });
      listen(video, 'error', () => video.classList.remove('ready'));
      return article;
    });
    container?.replaceChildren(...articles);
    films.forEach(state => {
      if (filmObserver) filmObserver.observe(state.article);
      else syncFilm(state);
    });

    function setLetter(open, {animate = true, manual = false} = {}) {
      if (!letter || !card) return;
      clearTimeout(letterFocusTimer); letterFocusTimer = 0;
      const instant = !animate || reduced.matches;
      letter.classList.toggle('instant', instant);
      letter.classList.toggle('is-open', open);
      letterOpen = open;
      card.inert = !open;
      ['open-letter','skip-letter'].forEach(id => { if ($(id)) $(id).hidden = open; });
      if ($('replay-letter')) $('replay-letter').hidden = !open;
      $('seal-touch')?.setAttribute('aria-expanded', String(open));
      if ($('letter-status')) $('letter-status').textContent = open
        ? 'Together with our families, we invite you to celebrate.' : 'A letter from our hearts.';
      if (!manual) return;
      if (open) {
        // Only a deliberate control press can move keyboard focus. Scrolling never does.
        letterFocusTimer = setTimeout(() => {
          if (exposed() && letterOpen) card.focus({preventScroll:true});
          letterFocusTimer = 0;
        }, instant ? 0 : 1500);
      } else $('open-letter')?.focus({preventScroll:true});
    }
    function syncLetter() {
      scrollFrame = 0;
      if (destroyed || !letter || !card || suspended || document.hidden || (gate && !gate.hidden)) return;
      const rect = letter.getBoundingClientRect();
      const height = window.innerHeight || document.documentElement.clientHeight;
      const visible = rect.bottom > 0 && rect.top < height && !letter.closest('[hidden]');
      if (!visible) {
        manuallyFolded = false;
        // A focused link remains usable until the guest moves focus elsewhere.
        if (letterOpen && !card.contains(document.activeElement)) setLetter(false);
        return;
      }
      const inReadingBand = rect.top < height * .65 && rect.bottom > height * .25;
      if (inReadingBand && !letterOpen && !manuallyFolded) setLetter(true);
    }
    function scheduleLetter() {
      if (!scrollFrame && !destroyed) scrollFrame = requestAnimationFrame(syncLetter);
    }
    function manualOpen(animate) {
      manuallyFolded = false; startMusic?.(); setLetter(true, {animate, manual:true});
    }
    listen($('open-letter'), 'click', () => manualOpen(true));
    listen($('seal-touch'), 'click', () => manualOpen(true));
    listen($('skip-letter'), 'click', () => manualOpen(false));
    listen($('replay-letter'), 'click', () => { manuallyFolded = true; setLetter(false, {manual:true}); });
    listen(letter, 'focusout', scheduleLetter);
    listen(window, 'scroll', scheduleLetter, {passive:true});
    listen(window, 'resize', scheduleLetter, {passive:true});
    listen(document, 'visibilitychange', () => {
      syncFilms(); syncGuide(); scheduleLetter(); syncEffects();
    });
    listen(wide, 'change', syncFilms);
    listen(reduced, 'change', () => {
      syncFilms();
      if (reduced.matches) {
        effects.forEach(effect => effect.stop()); effects.clear();
        films.forEach(state => state.copy.style.removeProperty('opacity'));
        guide.forEach(state => { state.effect = null; clearGuideStyle(state.element); });
        if (letterOpen) setLetter(true, {animate:false});
      }
      syncGuide(); scheduleLetter();
    });
    listen(window, 'pagehide', () => {
      suspended = true; syncFilms(); effects.forEach(effect => effect.pause());
      clearTimeout(letterFocusTimer); letterFocusTimer = 0;
    });
    listen(window, 'pageshow', () => {
      suspended = false; syncFilms(); syncGuide(); scheduleLetter(); syncEffects();
    });
    const visibilityObserver = typeof MutationObserver === 'function' ? new MutationObserver(() => {
      syncFilms(); syncGuide(); scheduleLetter(); syncEffects();
    }) : null;
    [gate, menu].filter(Boolean).forEach(element => visibilityObserver?.observe(element, {attributes:true, attributeFilter:['hidden']}));
    document.documentElement.dataset.sargamChapters = 'ready';
    syncGuide(); scheduleLetter();

    current = {destroy() {
      if (destroyed) return;
      destroyed = true;
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
      clearTimeout(letterFocusTimer);
      filmObserver?.disconnect(); guideObserver?.disconnect(); visibilityObserver?.disconnect();
      disposers.forEach(dispose => dispose());
      films.forEach(state => state.video.pause());
      effects.forEach(effect => effect.stop()); effects.clear();
      guide.forEach(state => { state.effect = null; clearGuideStyle(state.element); });
    }};
    return current;
  }
  window.SargamChapters = {init};
})();
