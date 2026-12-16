/* Patjhad's tactile chapters enhance the shared guest content without owning scroll. */
(function (root) {
  'use strict';
  let current = null, sequence = 0;
  function init(context = {}) {
    current?.destroy();
    const document = root.document, page = document.getElementById('invitation-page');
    const noop = { sync() {}, reset() {}, destroy() {} };
    if (!page || context.cardPreview) { current = noop; return noop; }
    const reduced = context.reduced || root.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false };
    const gate = document.getElementById('gate'), disposers = [], restorers = [], decorations = [];
    const stages = Array.from(page.querySelectorAll('.ceremony'));
    const chapterLayout = document.getElementById('events')?.getAttribute('data-event-layout') === 'chapters';
    const cubeLayout = document.getElementById('gallery')?.getAttribute('data-gallery-layout') === 'cube';
    const portrait = page.querySelector('.portrait-keepsake'), gallery = cubeLayout ? null : document.getElementById('gallery-list');
    const album = cubeLayout ? null : page.querySelector('.memory-projection') || page.querySelector('.keepsake-album'), memories = Array.from(gallery?.children || []);
    const state = new Map(), classes = new Map(), attributes = new Map();
    const seasonButtons = [], gifs = [], cinemaStages = [], autoplay = [];
    let destroyed = false, suspended = false, observer, readyObserver, revealObserver, preloadObserver, mutation, nav, selected = -1, keyboardInput = true;
    const readyContent = new Map(), readyVisible = new Set(), revealVisible = new Set();
    const nearbyDetails = new Set(), preloads = new Map();
    let seasonIndex = 0, seasonNumber, seasonDate, firstSeasonReveal = false, firstGalleryReveal = false;
    let seasonTransition, outgoingImage, outgoingDate, outgoingTitle, outgoingVenue, conservatoryProps, crossingLeaf;
    let crossingLeafFailed = false;
    let pointerFrame = 0, point = null, galleryTimer = 0, lightTimer = 0, pendingGalleryExposure = null;
    let galleryTurning = false, galleryPosition = gallery?.scrollLeft || 0;
    let seasonTimer = 0, focusTimer = 0, measureFrame = 0, measureWidth = 0, resizeWidth = root.innerWidth;
    const raf = root.requestAnimationFrame?.bind(root) || (fn => root.setTimeout(fn, 16));
    const caf = root.cancelAnimationFrame?.bind(root) || root.clearTimeout.bind(root);
    const prefix = 'patjhad-body-' + (++sequence) + '-';
    const assets = String(context.model?.assets || 'assets/').replace(/\/?$/, '/');
    const now = () => root.performance?.now?.() ?? Date.now();
    function listen(target, type, fn, options) {
      if (!target?.addEventListener) return;
      target.addEventListener(type, fn, options);
      disposers.push(() => target.removeEventListener(type, fn, options));
    }
    function mark(node, name, value) {
      if (!node) return;
      let saved = classes.get(node); if (!saved) classes.set(node, saved = new Map());
      if (!saved.has(name)) saved.set(name, node.classList.contains(name));
      node.classList.toggle(name, value);
    }
    function attribute(node, name, value) {
      let saved = attributes.get(node); if (!saved) attributes.set(node, saved = new Map());
      if (!saved.has(name)) saved.set(name, node.getAttribute(name));
      if (value == null) node.removeAttribute(name); else node.setAttribute(name, value);
    }
    function element(tag, className) {
      const node = document.createElement(tag); if (className) node.className = className; return node;
    }
    function exposed() {
      return !destroyed && !suspended && !document.hidden && (!gate || gate.hidden) &&
        !page.inert && !document.body.classList.contains('menu-open') && !document.body.classList.contains('dialog-open');
    }
    function allowed() { return exposed() && !reduced.matches; }
    function visible(node) { return state.get(node)?.visible === true && !node.closest('[hidden]'); }
    function galleryImage(index = selected) { return memories[index]?.querySelector('img'); }
    function galleryImageReady(index = selected) {
      const image = galleryImage(index);
      return !image || image.complete === true && image.naturalWidth > 0;
    }
    function warmGalleryImages() {
      if (!gallery || !memories.length || !allowed() || gallery.closest('[hidden]') || (!nearbyDetails.has(gallery) && !visible(gallery))) return;
      const index = Math.max(0, selected);
      [index, (index + 1) % memories.length].forEach(next => {
        const image = galleryImage(next); if (image) attribute(image, 'loading', 'eager');
      });
    }
    function clearGalleryExposure() {
      if (lightTimer) root.clearTimeout(lightTimer);
      lightTimer = 0; pendingGalleryExposure = null; mark(album, 'is-projecting', false);
    }
    function clearGalleryMotion() {
      if (galleryTimer) root.clearTimeout(galleryTimer);
      galleryTimer = 0; clearGalleryExposure();
      galleryTurning = false; galleryPosition = gallery?.scrollLeft || 0;
      mark(album, 'is-memory-turning', false);
    }
    function startGalleryMotion() {
      if (!album) return;
      clearGalleryExposure();
      if (!galleryImageReady()) { pendingGalleryExposure = galleryImage(); return; }
      firstGalleryReveal = true;
      // Restart one exposure when a memory actually arrives. The photograph
      // stays on its fixed plane; this clock never advances or moves the rail.
      void album.offsetWidth;
      mark(album, 'is-projecting', true);
      lightTimer = root.setTimeout(() => { lightTimer = 0; mark(album, 'is-projecting', false); }, 2100);
    }
    memories.forEach(memory => {
      const image = memory.querySelector('img'); if (!image) return;
      listen(image, 'load', () => {
        if (pendingGalleryExposure === image && galleryImage() === image && galleryImageReady() && allowed() && visible(gallery)) startGalleryMotion();
      });
      listen(image, 'error', () => { if (pendingGalleryExposure === image) clearGalleryExposure(); });
    });
    const originalTilt = portrait ? ['--portrait-tilt-x', '--portrait-tilt-y'].map(name => ({
      name, value: portrait.style.getPropertyValue(name), priority: portrait.style.getPropertyPriority(name)
    })) : [];
    function neutralPortrait() {
      if (pointerFrame) caf(pointerFrame); pointerFrame = 0; point = null;
      originalTilt.forEach(({ name, value, priority }) => {
        if (value) portrait.style.setProperty(name, value, priority); else portrait.style.removeProperty(name);
      });
    }
    function pointerMove(event) {
      if (!allowed() || !visible(portrait) || event.pointerType === 'touch' || event.isPrimary === false ||
          event.target.closest?.('button,a,input,select,textarea')) return;
      point = { x: event.clientX, y: event.clientY };
      if (pointerFrame) return;
      pointerFrame = raf(() => {
        pointerFrame = 0; if (!point || !allowed() || !visible(portrait)) return;
        const rect = portrait.getBoundingClientRect(); if (!rect.width || !rect.height) return;
        const clamp = value => Math.max(-1, Math.min(1, value));
        portrait.style.setProperty('--portrait-tilt-x', (-clamp((point.y - rect.top) / rect.height * 2 - 1) * 3).toFixed(2) + 'deg');
        portrait.style.setProperty('--portrait-tilt-y', (clamp((point.x - rect.left) / rect.width * 2 - 1) * 3).toFixed(2) + 'deg');
      });
    }
    function selectSeason(index, focus = false) {
      if (!stages.length || !nav) return;
      const nextIndex = Math.max(0, Math.min(stages.length - 1, index)), changed = nextIndex !== seasonIndex;
      const snapshot = changed && allowed() && visible(document.getElementById('events')) ? seasonSnapshot(stages[seasonIndex]) : null;
      if (changed) clearSeasonMotion();
      // Keep the actual outgoing poster in place before switching the one live,
      // accessible panel. This visual layer never clones links or playing media.
      if (snapshot) prepareSeasonMotion(snapshot, stages[nextIndex]);
      seasonIndex = nextIndex;
      stages.forEach((stage, i) => {
        const active = i === seasonIndex; stage.hidden = !active; stage.inert = !active;
        mark(stage, 'is-season-current', active);
        seasonButtons[i].setAttribute('aria-selected', String(active));
        seasonButtons[i].tabIndex = active ? 0 : -1;
      });
      seasonNumber.textContent = String(seasonIndex + 1).padStart(2, '0') + ' / ' + String(stages.length).padStart(2, '0');
      seasonDate.textContent = stages[seasonIndex].querySelector('.ceremony-date')?.textContent || '';
      if (focus) seasonButtons[seasonIndex].focus({ preventScroll: true });
      if (snapshot) startSeasonMotion();
      // Selection changes only the local fixed stage. It never scrolls the page.
      sync();
    }
    function prepareSeasonMotion(snapshot, incoming) {
      if (!seasonTransition) return;
      outgoingImage.setAttribute('src', snapshot.src);
      outgoingDate.textContent = snapshot.date; outgoingTitle.textContent = snapshot.title; outgoingVenue.textContent = snapshot.venue;
      outgoingDate.hidden = !snapshot.date; outgoingVenue.hidden = !snapshot.venue;
      seasonTransition.setAttribute('data-scene', incoming.getAttribute('data-scene') || 'garden');
      seasonTransition.hidden = false;
    }
    function startSeasonMotion() {
      if (!seasonTransition) return;
      firstSeasonReveal = true;
      // One local flush at an entrance or selection restarts the CSS sequence;
      // no geometry is read during scroll or animation frames.
      void seasonTransition.offsetWidth;
      mark(seasonTransition, 'is-crossing', true); mark(eventsList, 'is-season-transitioning', true);
      mark(stages[seasonIndex], 'is-season-entering', true);
      seasonTimer = root.setTimeout(clearSeasonMotion, 1800);
    }
    function clearSeasonMotion() {
      if (seasonTimer) root.clearTimeout(seasonTimer); seasonTimer = 0;
      stages.forEach(stage => mark(stage, 'is-season-entering', false));
      mark(eventsList, 'is-season-transitioning', false); mark(seasonTransition, 'is-crossing', false);
      if (seasonTransition) {
        seasonTransition.hidden = true; seasonTransition.removeAttribute('data-scene'); outgoingImage.removeAttribute('src');
        outgoingDate.textContent = ''; outgoingTitle.textContent = ''; outgoingVenue.textContent = '';
      }
    }
    function seasonSnapshot(stage) {
      const poster = stage?.querySelector('.ceremony-art')?.querySelector('img');
      if (!poster || poster.hidden || (poster.complete === true && poster.naturalWidth === 0)) return null;
      let src = poster.currentSrc || poster.getAttribute('src') || poster.src || '';
      try {
        if (typeof context.safeUrl === 'function') src = context.safeUrl(src, 'image');
        const parsed = new URL(src, document.baseURI);
        if (!src || !['http:', 'https:', 'blob:'].includes(parsed.protocol) && !/^data:image\//i.test(src)) return null;
      } catch (_) { return null; }
      return { src, date: stage.querySelector('.ceremony-date')?.textContent || '', title: stage.querySelector('h3')?.textContent || '', venue: stage.querySelector('.ceremony-venue')?.textContent || '' };
    }
    const eventsList = document.getElementById('events-list');
    if (eventsList && stages.length && !chapterLayout) {
      nav = element('div', 'season-dial'); nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'Wedding celebrations');
      nav.style.setProperty('--season-count', String(stages.length));
      if (stages.length > 6) nav.classList.add('season-dial-many');
      // Only the photographed brass carving turns. Dates and controls are
      // siblings on a steady plane, so the dial never moves a reading target.
      const dialArt = element('span', 'season-dial-art'), dialImage = element('img');
      dialArt.setAttribute('aria-hidden', 'true'); dialImage.src = assets + 'season-dial-v19.webp';
      dialImage.alt = ''; dialImage.decoding = 'async'; dialImage.loading = 'lazy';
      const dialPolish = element('span', 'season-dial-polish');
      dialArt.append(dialImage, dialPolish); nav.append(dialArt);
      listen(dialImage, 'error', () => { dialArt.hidden = true; });
      mark(eventsList, 'has-season-dial', true);
      stages.forEach((stage, index) => {
        const hidden = stage.hidden, inert = stage.inert;
        restorers.push(() => { stage.hidden = hidden; stage.inert = inert; });
        if (!stage.id) attribute(stage, 'id', prefix + 'event-' + index);
        const button = element('button', 'season-stop'), leaf = element('span', 'season-stop-leaf'), name = element('span', 'season-stop-name');
        button.type = 'button'; button.id = prefix + 'season-' + index;
        button.setAttribute('role', 'tab'); button.setAttribute('aria-controls', stage.id);
        button.setAttribute('data-event-index', String(index));
        button.style.setProperty('--season-position', String(index));
        button.style.setProperty('--season-angle', (-90 + index * 360 / stages.length) + 'deg');
        leaf.setAttribute('aria-hidden', 'true');
        name.textContent = stage.querySelector('h3')?.textContent || 'Celebration ' + (index + 1);
        button.append(leaf, name); nav.append(button); seasonButtons.push(button);
        attribute(stage, 'role', 'tabpanel'); attribute(stage, 'aria-labelledby', button.id); attribute(stage, 'tabindex', '0');
        listen(button, 'click', () => selectSeason(index));
        listen(button, 'keydown', event => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const target = event.key === 'Home' ? 0 : event.key === 'End' ? stages.length - 1 : (index + (event.key === 'ArrowLeft' ? -1 : 1) + stages.length) % stages.length;
          selectSeason(target, true);
        });
      });
      const center = element('div', 'season-dial-center'); center.setAttribute('aria-hidden', 'true');
      seasonNumber = element('span', 'season-index'); seasonDate = element('span', 'season-current-date'); center.append(seasonNumber, seasonDate); nav.append(center);
      seasonTransition = element('div', 'season-transition'); seasonTransition.hidden = true; seasonTransition.inert = true;
      seasonTransition.setAttribute('aria-hidden', 'true'); seasonTransition.style.setProperty('pointer-events', 'none');
      const outgoing = element('div', 'season-outgoing'), copy = element('div', 'season-outgoing-copy');
      outgoingImage = element('img', 'season-outgoing-image'); outgoingImage.alt = ''; outgoingImage.decoding = 'async';
      outgoingDate = element('p', 'season-outgoing-date'); outgoingTitle = element('h3', 'season-outgoing-title'); outgoingVenue = element('p', 'season-outgoing-venue');
      copy.append(outgoingDate, outgoingTitle, outgoingVenue); outgoing.append(outgoingImage, copy);
      seasonTransition.append(outgoing, element('span', 'season-light-veil'));
      crossingLeaf = element('img', 'conservatory-crossing-leaf');
      crossingLeaf.alt = ''; crossingLeaf.setAttribute('aria-hidden', 'true');
      crossingLeaf.loading = 'lazy'; crossingLeaf.decoding = 'async';
      listen(crossingLeaf, 'error', () => { crossingLeafFailed = true; crossingLeaf.hidden = true; });
      crossingLeaf.src = assets + 'conservatory-leaf-v46.webp';
      if (crossingLeaf.complete === true && crossingLeaf.naturalWidth === 0) crossingLeafFailed = true;
      crossingLeaf.hidden = crossingLeafFailed; seasonTransition.append(crossingLeaf);
      listen(outgoingImage, 'error', () => { if (!seasonTransition.hidden) clearSeasonMotion(); });
      eventsList.append(seasonTransition); decorations.push(seasonTransition);
      // One persistent foreground belongs to the shared conservatory, rather
      // than being rebuilt with each ceremony or duplicated into the snapshot.
      conservatoryProps = element('div', 'conservatory-props');
      conservatoryProps.setAttribute('aria-hidden', 'true'); conservatoryProps.hidden = true;
      function conservatoryAsset(className, file) {
        const wrapper = element('span', className), image = element('img');
        image.alt = ''; image.loading = 'lazy'; image.decoding = 'async';
        listen(image, 'error', () => { wrapper.hidden = true; });
        image.src = assets + file;
        if (image.complete === true && image.naturalWidth === 0) wrapper.hidden = true;
        wrapper.append(image); conservatoryProps.append(wrapper);
      }
      conservatoryAsset('conservatory-canopy', 'conservatory-canopy-v46.webp');
      conservatoryAsset('conservatory-pendant conservatory-pendant--left', 'conservatory-pendant-v46.webp');
      conservatoryAsset('conservatory-pendant conservatory-pendant--right', 'conservatory-pendant-v46.webp');
      eventsList.append(conservatoryProps); decorations.push(conservatoryProps);
      eventsList.parentNode.insertBefore(nav, eventsList); selectSeason(0);
    }
    // Reserve the tallest real event copy before autoplay can switch panels.
    // Temporary measurement is invisible and restored within this synchronous
    // task; no height or layout is measured on document scrolling.
    const copyHeight = eventsList ? { value: eventsList.style.getPropertyValue('--season-copy-height'), priority: eventsList.style.getPropertyPriority('--season-copy-height') } : null;
    function measureSeasons(force = false) {
      if (destroyed || chapterLayout || !eventsList || !stages.length) return;
      const width = eventsList.getBoundingClientRect().width;
      if (!width || (!force && width === measureWidth)) return;
      measureWidth = width; let height = 0;
      stages.forEach(stage => {
        const copy = stage.querySelector('.ceremony-copy'); if (!copy) return;
        const hidden = stage.hidden;
        const saved = ['position', 'visibility', 'width'].map(name => [name, stage.style.getPropertyValue(name), stage.style.getPropertyPriority(name)]);
        try {
          stage.style.setProperty('position', 'absolute', 'important'); stage.style.setProperty('visibility', 'hidden', 'important'); stage.style.setProperty('width', width + 'px', 'important');
          stage.hidden = false; height = Math.max(height, copy.getBoundingClientRect().height);
        } finally {
          stage.hidden = hidden;
          saved.forEach(([name, value, priority]) => { if (value) stage.style.setProperty(name, value, priority); else stage.style.removeProperty(name); });
        }
      });
      if (height) eventsList.style.setProperty('--season-copy-height', Math.ceil(height) + 'px');
    }
    if (eventsList) restorers.push(() => {
      if (copyHeight.value) eventsList.style.setProperty('--season-copy-height', copyHeight.value, copyHeight.priority); else eventsList.style.removeProperty('--season-copy-height');
    });
    measureSeasons();
    document.fonts?.ready.then(() => measureSeasons(true));
    listen(root, 'resize', () => {
      if (root.innerWidth === resizeWidth) return; resizeWidth = root.innerWidth;
      if (!measureFrame) measureFrame = raf(() => { measureFrame = 0; measureSeasons(); observeReadyContent(); });
    }, { passive: true });
    // Use the actual heading and paragraph nodes so editor content, links and
    // Unicode remain intact. Expanded notes change height only on deliberate taps.
    page.querySelectorAll('.guest-note').forEach((note, index) => {
      if (note.closest('#travel')?.getAttribute('data-guide-layout') === 'cards') return;
      const heading = note.querySelector('h3'), text = note.querySelector('p');
      if (!heading || !text || note.querySelector('.guest-note-toggle')) return;
      const parent = text.parentNode, next = text.nextSibling;
      const button = element('button', 'guest-note-toggle'), panel = element('div', 'guest-note-panel');
      button.type = 'button'; panel.id = prefix + 'note-' + index;
      button.setAttribute('aria-controls', panel.id); button.setAttribute('aria-expanded', String(index === 0));
      button.append(...Array.from(heading.childNodes)); heading.append(button);
      parent.insertBefore(panel, text); panel.append(text); panel.hidden = index !== 0;
      listen(button, 'click', () => {
        panel.hidden = !panel.hidden; button.setAttribute('aria-expanded', String(!panel.hidden));
      });
      restorers.push(() => {
        Array.from(button.childNodes).forEach(node => heading.insertBefore(node, button));
        button.remove(); parent.insertBefore(text, next && next.parentNode === parent ? next : null); panel.remove();
      });
    });
    stages.forEach(stage => {
      const art = stage.querySelector('.ceremony-art'), kind = stage.getAttribute('data-scene');
      if (!art || !['garden', 'music', 'vows', 'evening'].includes(kind)) return;
      const poster = art.querySelector('img'), approved = context.model?.sceneAssets?.[kind]?.image;
      // Light placement and foreground branches belong to the designed scene.
      // An uploaded photograph keeps its own composition, without default props.
      try {
        if (!approved || !poster || new URL(poster.getAttribute('src') || poster.src, document.baseURI).href !== new URL(approved, document.baseURI).href) return;
      } catch (_) { return; }
      mark(stage, 'has-authored-scene', true);
      // Independent chapters own their botanical mount and fan. Do not also
      // allocate the legacy carousel's hidden atmosphere/GIF layers.
      if (chapterLayout) return;
      const atmosphere = element('div', 'chapter-atmosphere chapter-atmosphere--' + kind);
      atmosphere.setAttribute('aria-hidden', 'true');
      function image(className, file) {
        const node = element('img', className); node.src = assets + file; node.alt = ''; node.loading = 'lazy'; node.decoding = 'async';
        listen(node, 'error', () => { node.hidden = true; }); atmosphere.append(node);
      }
      if (kind === 'garden') {
        image('chapter-leaf-sweep', 'entry-maple-russet-v3.webp');
        image('chapter-foreground chapter-foreground--garden', 'keepsake-bough-v18.webp');
      }
      else if (kind === 'vows') {
        image('chapter-bough chapter-bough--left', 'keepsake-bough-v18.webp');
        image('chapter-bough chapter-bough--right', 'keepsake-bough-v18.webp');
      } else {
        atmosphere.append(element('span', kind === 'music' ? 'chapter-lantern-glow' : 'chapter-candle-glow'));
        if (kind === 'music') image('chapter-foreground chapter-foreground--music', 'keepsake-bough-v18.webp');
      }
      // The still-life scenes borrow one real deforming maple bough at the
      // edge of the photograph. The shared visible-only decoder below owns
      // its playback; uploaded event photographs never reach this branch.
      if (kind === 'garden' || kind === 'music') {
        const bough = element('span', 'event-native-bough gif-detail');
        const leaves = element('img');
        bough.setAttribute('data-gif-src', assets + 'bough-motion-v23.webp');
        bough.setAttribute('data-still-src', assets + 'bough-still-v23.webp');
        leaves.src = assets + 'bough-still-v23.webp'; leaves.alt = '';
        leaves.width = 512; leaves.height = 512;
        leaves.loading = 'lazy'; leaves.decoding = 'async';
        bough.append(leaves); atmosphere.append(bough);
      }
      art.append(atmosphere); decorations.push(atmosphere);
    });
    // Section visibility drives the authored compositions. Do not add a second,
    // generic particle scene on top of every photograph and reading surface.
    ['invitation', 'events', 'story', 'gallery', 'travel', 'countdown', 'rsvp'].forEach(id => {
      const stage = document.getElementById(id);
      if (!stage || id === 'invitation' && stage.getAttribute('data-invitation-scene') === 'v40') return;
      cinemaStages.push(stage);
      mark(stage, 'cinema-enhanced', typeof root.IntersectionObserver === 'function');
    });
    function settleGallery(animate = true) {
      if (!gallery || !memories.length) return;
      const wasTurning = animate && galleryTurning;
      if (animate) { galleryTurning = false; mark(album, 'is-memory-turning', false); }
      const rect = gallery.getBoundingClientRect(), center = rect.left + rect.width / 2;
      const positions = memories.map(node => node.getBoundingClientRect());
      let nearest = 0;
      positions.forEach((position, index) => {
        if (Math.abs(position.left + position.width / 2 - center) < Math.abs(positions[nearest].left + positions[nearest].width / 2 - center)) nearest = index;
      });
      const changed = selected >= 0 && selected !== nearest; selected = nearest;
      memories.forEach((node, index) => { mark(node, 'is-current', index === selected); attribute(node, 'aria-current', index === selected ? 'true' : null); });
      warmGalleryImages();
      if ((changed || wasTurning) && animate && allowed() && visible(gallery)) {
        startGalleryMotion();
      }
    }
    listen(gallery, 'scroll', () => {
      const position = gallery.scrollLeft, changed = position !== galleryPosition;
      galleryPosition = position;
      if (!exposed() || !visible(gallery)) return;
      // Close the ornament once while the native rail moves. A scroll event
      // without movement cannot consume an exposure or strand its shutters.
      if (!changed && !galleryTimer) return;
      if (changed && !galleryTurning && allowed()) {
        galleryTurning = true; clearGalleryExposure(); mark(album, 'is-memory-turning', true);
      }
      if (galleryTimer) root.clearTimeout(galleryTimer);
      galleryTimer = root.setTimeout(() => { galleryTimer = 0; settleGallery(); }, 160);
    }, { passive: true });
    listen(portrait, 'pointermove', pointerMove, { passive: true });
    listen(portrait, 'pointerleave', neutralPortrait, { passive: true });
    listen(portrait, 'pointercancel', neutralPortrait, { passive: true });
    page.querySelectorAll('.gif-detail').forEach(wrapper => {
      const image = wrapper.querySelector('img'), motion = wrapper.getAttribute('data-gif-src'), still = wrapper.getAttribute('data-still-src');
      if (!image || !motion || !still) return;
      const original = image.getAttribute('src');
      const record = { wrapper, image, motion, still, playing: false, failed: false }; gifs.push(record);
      image.setAttribute('src', still);
      listen(image, 'error', () => {
        if (!record.playing) return;
        record.failed = true; setGif(record, false);
      });
      restorers.push(() => { if (original == null) image.removeAttribute('src'); else image.setAttribute('src', original); });
    });
    function setGif(record, play) {
      const next = Boolean(play && !record.failed);
      if (record.playing === next) return;
      record.playing = next;
      // Replacing the source stops a GIF decoder; opacity alone would keep it busy.
      record.image.setAttribute('src', next ? record.motion : record.still);
      mark(record.wrapper, 'is-gif-playing', next);
    }
    function preloadDetails() {
      if (!allowed()) return;
      const host = document.head || document.documentElement;
      if (!host) return;
      gifs.forEach(record => {
        if (record.failed || !nearbyDetails.has(record.wrapper) || record.wrapper.closest('[hidden]')) return;
        let href;
        try { href = new URL(record.motion, document.baseURI).href; } catch (_) { return; }
        if (preloads.has(href)) return;
        // A resource hint fetches one shared asset. It does not create an IMG
        // that keeps decoding a multi-megabyte animation outside the viewport.
        const link = element('link');
        link.setAttribute('rel', 'preload'); link.setAttribute('as', 'image');
        link.setAttribute('href', href); link.setAttribute('fetchpriority', 'low');
        preloads.set(href, link); host.append(link);
      });
    }
    function clearAuto(record) {
      if (record.timer) root.clearTimeout(record.timer); record.timer = 0;
      mark(record.indicator, record.playingClass, false);
    }
    function focusBlocks(record) {
      const active = document.activeElement;
      if (!active || active === record.button || !record.stage.contains(active) || !active.closest?.('button,a,input,select,textarea,[tabindex]')) return false;
      if (active.matches?.('input,select,textarea,[contenteditable="true"]')) return true;
      // A clicked tab keeps DOM focus after the guest lets go. Only keyboard
      // focus holds autoplay indefinitely; pointer input uses the 18s cooldown.
      try { return keyboardInput || active.matches?.(':focus-visible'); } catch (_) { return keyboardInput; }
    }
    function canAuto(record) { return record.enabled && record.count > 1 && allowed() && visible(record.stage) && readyVisible.has(record.stage) && !focusBlocks(record); }
    function syncAuto(record) {
      record.button.hidden = reduced.matches || record.count < 2;
      if (record.advancing) return;
      if (!canAuto(record)) { clearAuto(record); return; }
      mark(record.indicator, record.playingClass, now() >= record.cooldown);
      if (record.timer) return;
      record.timer = root.setTimeout(() => {
        record.timer = 0;
        if (!canAuto(record) || now() < record.cooldown) { syncAuto(record); return; }
        record.advancing = true;
        try { record.advance(); } finally { record.advancing = false; }
        syncAuto(record);
      }, Math.max(record.period, record.cooldown - now()));
    }
    function addAutoplay({ stage, indicator, host, before, className, noun, count, period, advance, playingClass }) {
      if (!stage || !host || count < 2) return;
      const button = element('button', className); button.type = 'button';
      const record = { stage, indicator, button, count, period, advance, playingClass, enabled: true, timer: 0, cooldown: 0, advancing: false };
      button.textContent = 'Pause ' + noun; button.setAttribute('aria-pressed', 'true');
      host.insertBefore(button, before || null); decorations.push(button); autoplay.push(record);
      function interact(event) {
        if (record.advancing || event.target === button || button.contains(event.target)) return;
        // Arriving by scrolling must not suppress the scene for eighteen
        // seconds. Only a deliberate control or photograph interaction waits.
        if (!event.target.closest?.('button,a,input,select,textarea,[contenteditable="true"]')) return;
        if (event.type === 'pointerdown') keyboardInput = false;
        else if (event.type === 'keydown') keyboardInput = true;
        record.cooldown = now() + 18000; clearAuto(record); syncAuto(record);
      }
      ['pointerdown', 'keydown', 'click', 'focusin'].forEach(type => listen(stage, type, interact, { passive: type === 'pointerdown' }));
      listen(stage, 'focusout', () => {
        if (focusTimer) root.clearTimeout(focusTimer);
        focusTimer = root.setTimeout(() => { focusTimer = 0; sync(); }, 0);
      });
      listen(button, 'click', () => {
        record.enabled = !record.enabled; record.cooldown = 0; clearAuto(record);
        button.textContent = (record.enabled ? 'Pause ' : 'Play ') + noun; button.setAttribute('aria-pressed', String(record.enabled)); syncAuto(record);
      });
      return record;
    }
    if (nav) {
      nav.style.setProperty('--season-duration', '12s');
      addAutoplay({ stage: document.getElementById('events'), indicator: nav, host: eventsList.parentNode, before: eventsList, className: 'season-playback', noun: 'scenes', count: stages.length, period: 12000, advance: () => selectSeason((seasonIndex + 1) % stages.length), playingClass: 'is-season-playing' });
    }
    if (gallery && album) {
      const duration = album.style.getPropertyValue('--projection-duration'), priority = album.style.getPropertyPriority('--projection-duration');
      album.style.setProperty('--projection-duration', '5.2s');
      restorers.push(() => { if (duration) album.style.setProperty('--projection-duration', duration, priority); else album.style.removeProperty('--projection-duration'); });
      addAutoplay({ stage: document.getElementById('gallery'), indicator: album, host: page.querySelector('.gallery-controls') || album, className: 'projection-playback', noun: 'photographs', count: memories.length, period: 5200, playingClass: 'is-projection-playing', advance: () => {
        const index = (selected + 1) % memories.length, next = document.getElementById('gallery-next');
        // Keep the current memory while its successor loads. The normal next
        // cadence retries; an image load never scrolls or overrides a guest.
        warmGalleryImages(); if (!galleryImageReady(index)) return;
        if (index && next && !next.disabled) { next.click(); return; }
        const target = memories[index].getBoundingClientRect(), rect = gallery.getBoundingClientRect();
        gallery.scrollTo({ left: gallery.scrollLeft + target.left - rect.left - (gallery.clientWidth - target.width) / 2, behavior: 'smooth' });
      } });
    }
    function sync() {
      if (destroyed) return;
      const moving = allowed();
      // Authored-scene classes are established after initial tab construction.
      // Selection and subsequent lifecycle syncs must respect custom uploads.
      const authoredSeason = stages[seasonIndex]?.classList.contains('has-authored-scene') === true;
      if (conservatoryProps) conservatoryProps.hidden = !authoredSeason;
      if (crossingLeaf) crossingLeaf.hidden = crossingLeafFailed || !authoredSeason;
      stages.forEach(stage => {
        const active = moving && visible(stage);
        if (active) mark(stage, 'is-chapter-ready', true);
        mark(stage, 'is-chapter-active', active);
      });
      if (!moving || !visible(portrait)) neutralPortrait();
      if (!moving || !visible(gallery)) clearGalleryMotion();
      // Ambient camera and brass movement do not imply changing a guest's
      // selected photograph or event. No clock or frame loop is needed here.
      mark(nav, 'is-dial-turning', moving && visible(nav));
      mark(album, 'is-projection-living', moving && visible(gallery));
      preloadDetails(); warmGalleryImages();
      gifs.forEach(record => setGif(record, moving && visible(record.wrapper)));
      cinemaStages.forEach(stage => {
        const running = moving && visible(stage);
        const ready = ['invitation', 'story'].includes(stage.id) ? revealVisible.has(stage) : readyVisible.has(stage);
        if (running && ready) mark(stage, 'cinema-ready', true);
        mark(stage, 'cinema-running', running);
      });
      const eventsStage = document.getElementById('events');
      if (!moving || !visible(eventsStage)) clearSeasonMotion();
      else if (!firstSeasonReveal && nav && readyVisible.has(eventsStage)) {
        // The first real scene receives the same reveal without changing its
        // tab. A heading peeking into view cannot start or consume this beat.
        firstSeasonReveal = true;
        const snapshot = seasonSnapshot(stages[seasonIndex]);
        if (snapshot) { prepareSeasonMotion(snapshot, stages[seasonIndex]); startSeasonMotion(); }
      }
      const galleryStage = document.getElementById('gallery');
      if (!firstGalleryReveal && !galleryTurning && album && memories.length && moving && visible(gallery) && readyVisible.has(galleryStage)) {
        startGalleryMotion();
      }
      autoplay.forEach(syncAuto);
    }
    const targets = [...new Set([...stages, nav, portrait, gallery, ...cinemaStages, ...gifs.map(record => record.wrapper)].filter(Boolean))];
    if (typeof root.IntersectionObserver === 'function') {
      observer = new root.IntersectionObserver(entries => {
        if (destroyed) return;
        entries.forEach(entry => state.set(entry.target, { visible: entry.isIntersecting && entry.intersectionRatio > 0, ratio: entry.intersectionRatio || 0 }));
        if (gallery && visible(gallery)) settleGallery(false);
        sync();
      }, { threshold: [0, .01, .1] });
      targets.forEach(target => observer.observe(target));
      const contentSelectors = { invitation: '.grove-joining', events: '#events-list', story: '.portrait-reveal', gallery: cubeLayout ? '.memory-cube-stage' : '#gallery-list', travel: '.travel-content', countdown: '.countdown-values', rsvp: '.rsvp-copy' };
      cinemaStages.forEach(stage => {
        const content = stage.querySelector(contentSelectors[stage.id]) ||
          (stage.id === 'invitation' && (stage.querySelector('#family-grove') || stage.querySelector('#family-letter'))) ||
          (stage.id === 'story' && stage.querySelector('.portrait-keepsake')) || stage;
        readyContent.set(content, stage);
      });
      observeReadyContent();
      preloadObserver = new root.IntersectionObserver(entries => {
        if (destroyed) return;
        entries.forEach(entry => {
          if (entry.isIntersecting) nearbyDetails.add(entry.target); else nearbyDetails.delete(entry.target);
        });
        preloadDetails(); warmGalleryImages();
      }, { rootMargin: '400px 0px 400px 0px', threshold: 0 });
      gifs.forEach(record => preloadObserver.observe(record.wrapper));
      if (gallery) preloadObserver.observe(gallery);
    }
    function observeReadyContent() {
      if (destroyed || typeof root.IntersectionObserver !== 'function' || !readyContent.size) return;
      readyObserver?.disconnect(); revealObserver?.disconnect(); readyVisible.clear(); revealVisible.clear();
      readyObserver = new root.IntersectionObserver(entries => {
        if (destroyed) return;
        entries.forEach(entry => {
          const stage = readyContent.get(entry.target); if (!stage) return;
          if (entry.isIntersecting && entry.intersectionRatio > 0) readyVisible.add(stage); else readyVisible.delete(stage);
        });
        sync();
      // Observe the real artwork, not a percentage of a tall section. Start as
      // soon as that surface is onscreen above the fixed mobile controls.
      }, { rootMargin: '0px 0px -48px 0px', threshold: 0 });
      readyContent.forEach((_stage, content) => readyObserver.observe(content));
      const height = root.innerHeight || document.documentElement?.clientHeight || 800;
      revealObserver = new root.IntersectionObserver(entries => {
        if (destroyed) return;
        entries.forEach(entry => {
          const stage = readyContent.get(entry.target); if (!stage) return;
          if (entry.isIntersecting && entry.intersectionRatio > 0) revealVisible.add(stage); else revealVisible.delete(stage);
        });
        sync();
      }, { rootMargin: '0px 0px -' + Math.round(height * .22) + 'px 0px', threshold: 0 });
      readyContent.forEach((stage, content) => {
        if (stage.id === 'invitation' || stage.id === 'story') revealObserver.observe(content);
      });
    }
    // No observer means functional content, with decorative motion left at rest.
    settleGallery(false);
    function reset() {
      if (destroyed) return;
      neutralPortrait(); clearGalleryMotion();
      mark(nav, 'is-dial-turning', false); mark(album, 'is-projection-living', false);
      clearSeasonMotion(); firstSeasonReveal = false; firstGalleryReveal = false; autoplay.forEach(clearAuto);
      if (focusTimer) root.clearTimeout(focusTimer); focusTimer = 0;
      if (measureFrame) caf(measureFrame); measureFrame = 0;
      stages.forEach(stage => { mark(stage, 'is-chapter-ready', false); mark(stage, 'is-chapter-active', false); });
      gifs.forEach(record => setGif(record, false));
      cinemaStages.forEach(stage => { mark(stage, 'cinema-ready', false); mark(stage, 'cinema-running', false); });
    }
    listen(document, 'visibilitychange', sync); listen(reduced, 'change', sync);
    listen(document, 'keydown', () => { keyboardInput = true; sync(); });
    listen(document, 'pointerdown', () => { keyboardInput = false; sync(); }, { passive: true });
    listen(root, 'invitation:entered', sync); listen(root, 'invitation:replay', reset);
    listen(root, 'pagehide', () => { suspended = true; sync(); });
    listen(root, 'pageshow', () => { suspended = false; sync(); });
    if (typeof root.MutationObserver === 'function') {
      mutation = new root.MutationObserver(sync);
      mutation.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      mutation.observe(page, { attributes: true, attributeFilter: ['inert'] });
      if (gate) mutation.observe(gate, { attributes: true, attributeFilter: ['hidden'] });
      cinemaStages.forEach(stage => mutation.observe(stage, { attributes: true, attributeFilter: ['hidden'] }));
    }
    function destroy() {
      if (destroyed) return;
      reset(); destroyed = true; observer?.disconnect(); readyObserver?.disconnect(); revealObserver?.disconnect(); preloadObserver?.disconnect(); mutation?.disconnect();
      preloads.forEach(link => link.remove()); preloads.clear(); nearbyDetails.clear();
      disposers.splice(0).forEach(dispose => dispose()); restorers.reverse().forEach(restore => restore());
      nav?.remove(); decorations.forEach(node => node.remove());
      classes.forEach((values, node) => values.forEach((value, name) => node.classList.toggle(name, value)));
      attributes.forEach((values, node) => values.forEach((value, name) => { if (value == null) node.removeAttribute(name); else node.setAttribute(name, value); }));
    }
    current = { sync, reset, destroy }; sync(); return current;
  }
  root.PatjhadBody = { init };
})(window);
