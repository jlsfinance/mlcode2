/* Shared invitation content and guest actions. Each template owns its scenes. */
(function (root) {
  'use strict';
  if (root.EverafterGuest) return;
  let initialization;

  function init(options) {
    if (!initialization) initialization = prepare(options || {});
    return initialization;
  }

  async function prepare({ model, onReady }) {
    if (!model || !model.id || typeof model.create !== 'function') throw new Error('An invitation model is required.');
    const $ = id => document.getElementById(id);
    const params = new URLSearchParams(root.EA_RENDER_QUERY || location.search);
    const builder = params.has('builder');
    const cardPreview = params.has('cardPreview');
    const staticPreview = cardPreview && params.has('staticPreview');
    // Gallery cards keep their compact layout and skip the interactive gate,
    // while their opening artwork may move independently of silent audio.
    const livePreview = cardPreview && params.has('livePreview');
    const silentPreview = ['silentPreview', 'cardPreview', 'staticPreview', 'builder', 'preview'].some(key => params.has(key));
    const fullDemo = params.get('demo') === '1' && !silentPreview && !root.EA_PUBLIC_PROJECT;
    const publicRequest = params.has('public') && !builder && !params.has('demo');
    const preview = cardPreview || params.has('preview') || !publicRequest;
    const preference = root.matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = staticPreview ? { matches: true, addEventListener() {}, removeEventListener() {} } : preference;
    const API = String(root.API_BASE || '/wedding-invitations').replace(/\/$/, '');
    let config = model.create(), projectId = null;
    let entered = false, menuOpen = false, menuInertTarget = null, previousInert = false;
    let photos = [], photoIndex = 0, galleryIndex = 0, galleryFrame = 0;
    let calendarUrl = '', countdownTimer = 0;
    let musicAuthorized = fullDemo, musicIntent = false, musicMuted = false, resumeMusic = false, musicEpoch = 0, musicPageHidden = false;
    let openingMusicHome = null;
    let trustedGesture = false, sending = false, submitted = false;
    const dialogOpeners = new Map();
    const on = (target, name, listener, options) => target?.addEventListener(name, listener, options);
    const setText = (id, value) => { if ($(id)) $(id).textContent = String(value == null ? '' : value); };
    const names = () => [config.couple.bride, config.couple.groom].filter(Boolean).join(' & ');
    function element(tag, className, content) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (content != null) node.textContent = String(content);
      return node;
    }
    function identified(tag, id, className, content) {
      const node = element(tag, className, content); node.id = id; return node;
    }
    function button(id, content, label) {
      const node = identified('button', id, '', content); node.type = 'button';
      if (label) node.setAttribute('aria-label', label);
      return node;
    }
    function safeUrl(value, type = 'link') {
      if (typeof value !== 'string' || !value.trim()) return '';
      if (type === 'image' && /^data:image\/(?:png|jpeg|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i.test(value)) return value;
      if (type === 'audio' && /^data:audio\/(?:mpeg|mp3|wav|ogg);base64,[a-z0-9+/=\s]+$/i.test(value)) return value;
      try {
        const url = new URL(value, document.baseURI || location.href);
        return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
      } catch (_) { return ''; }
    }
    function prettyDate(value) {
      const date = model.date(value);
      return date ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : 'Date to be announced';
    }
    function mapUrl(value, venue) {
      const custom = safeUrl(value); if (custom) return custom;
      const destination = venue || config.couple.venue;
      return destination ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(destination) : '';
    }
    function externalLink(node, url) {
      node.hidden = !url;
      if (url) { node.href = url; node.target = '_blank'; node.rel = 'noopener noreferrer'; }
      else node.removeAttribute('href');
    }
    function imageSource(image, source, fallback = '', container = image) {
      container.hidden = !source;
      if (!source) { image.removeAttribute('src'); return; }
      image.src = source;
      on(image, 'error', () => {
        if (fallback && image.src !== fallback) { image.src = fallback; return; }
        image.removeAttribute('src'); container.hidden = true;
      });
    }
    async function request(url, options = {}) {
      const controller = new AbortController();
      const timeout = root.setTimeout(() => controller.abort(), 20000);
      try {
        const response = await root.fetch(url, { ...options, signal: controller.signal });
        let body;
        try { body = await response.json(); }
        catch (error) { if (error.name === 'SyntaxError') body = {}; else throw error; }
        return { response, body };
      }
      finally { root.clearTimeout(timeout); }
    }
    function readSaved() {
      const requested = params.get('draftKey');
      const key = requested?.startsWith(model.key + ':draft:') ? requested : model.key;
      for (const storage of [root.sessionStorage, root.localStorage]) {
        try { const value = JSON.parse(storage?.getItem(key) || 'null'); if (value && typeof value === 'object' && !Array.isArray(value)) return value; } catch (_) {}
      }
      return {};
    }

    function bindContent() {
      const sourceEventIndexes = new Map(config.events.map((event, index) => [event, index]));
      config.events = config.events.filter(event => event && typeof event === 'object' && typeof event.name === 'string' && event.name.trim());
      document.querySelectorAll('[data-bind]').forEach(node => {
        const value = node.dataset.bind.split('.').reduce((object, key) => object && Object.prototype.hasOwnProperty.call(object, key) ? object[key] : undefined, config);
        node.textContent = typeof value === 'string' || typeof value === 'number' ? String(value) : '';
      });
      document.querySelectorAll('[data-date]').forEach(node => { node.textContent = prettyDate(config.couple.date); });
      document.querySelectorAll('[data-parents]').forEach(node => {
        const kind = node.dataset.parents;
        node.textContent = ['bride', 'groom'].includes(kind) ? [config.invite[kind + 'Father'], config.invite[kind + 'Mother']].filter(Boolean).join(' & ') : '';
        if (node.parentElement) node.parentElement.hidden = !node.textContent;
      });
      document.title = [names(), model.name].filter(Boolean).join(' — ');
      document.body.classList.toggle('card-preview', cardPreview);
      document.body.classList.toggle('reduced-motion', reduced.matches);
      document.documentElement.dataset.invitationReady = model.id;
      if (cardPreview) { setupMusic(); return; }
      ['invitation', 'story', 'gallery', 'travel', 'rsvp', 'closing'].forEach(id => {
        if ($(id)) $(id).hidden = (id === 'invitation' ? config.invite : config[id]).show === false;
      });
      if ($('story-photo')) {
        const image = $('story-photo'); image.alt = names();
        imageSource(image, safeUrl(config.story.photo, 'image'), '', image.closest('[data-photo-frame]') || image);
      }
      if ($('story-tags')) $('story-tags').replaceChildren(...config.story.tags.filter(tag => typeof tag === 'string' && tag).map(tag => element('span', '', tag)));
      if ($('guest-guide')) $('guest-guide').replaceChildren(...config.travel.items.filter(item => item && typeof item.label === 'string' && item.label.trim()).map((item, index) => {
        const article = element('article', 'guest-note');
        const number = element('span', 'guest-note-number', String(index + 1).padStart(2, '0'));
        number.setAttribute('aria-hidden', 'true');
        const copy = element('div', 'guest-note-copy');
        copy.append(element('h3', '', item.label), element('p', '', item.value || ''));
        article.append(number, copy); return article;
      }));
      if ($('venue-map')) externalLink($('venue-map'), mapUrl(config.travel.mapsLink, config.travel.address));
      buildEvents(sourceEventIndexes); buildGallery(); buildCalendar(); root.EverafterLegacyOptions?.applyDOM(config,model.id); buildNavigation(); setupDialogs(); setupRsvp(); setupMusic();
      document.body.classList.toggle('card-preview', cardPreview);
      document.body.classList.toggle('reduced-motion', reduced.matches);
      document.documentElement.dataset.invitationReady = model.id;
    }

    function buildEvents(sourceEventIndexes) {
      if ($('events')) $('events').hidden = config.sections?.events === false || !config.events.length;
      if (!$('events-list')) return;
      $('events-list').replaceChildren(...config.events.map((event, index) => {
        const sourceIndex = String(sourceEventIndexes.get(event));
        const mark = (node, field) => {
          node.dataset.eaEventField = field;
          node.dataset.eaEventIndex = sourceIndex;
          if (typeof event.id === 'string' && event.id) node.dataset.eaEventKey = event.id;
          return node;
        };
        const article = element('article', 'ceremony'); article.dataset.scene = event.scene || 'garden'; article.dataset.eventIndex = String(index);
        const art = element('figure', 'ceremony-art'), image = element('img');
        mark(image, 'photo');
        const scene = model.sceneAssets?.[event.scene] || model.sceneAssets?.garden || {};
        const fallback = safeUrl(scene.image, 'image');
        image.alt = event.imageAlt || scene.alt || event.name; image.loading = 'lazy'; image.decoding = 'async';
        imageSource(image, safeUrl(event.image, 'image') || fallback, fallback, art); art.append(image);
        const copy = element('div', 'ceremony-copy');
        const heading = element('h3', '', event.name);
        heading.dataset.eaEventName = sourceIndex;
        if (typeof event.id === 'string' && event.id) heading.dataset.eaEventId = event.id;
        const when = element('p', 'ceremony-date');
        const date = prettyDate(event.date);
        if (model.id === 'neelangan') {
          // Its scene splits the time onto a separate line below the date.
          mark(when, 'date').textContent = [date, event.time].filter(Boolean).join(' · ');
        } else {
          mark(when, 'dateTime');
          when.append(mark(element('span', '', date), 'date'), date && event.time ? ' · ' : '', event.time || '');
        }
        copy.append(when, heading);
        if (event.venue) copy.append(mark(element('p', 'ceremony-venue', event.venue), 'venue'));
        if (event.desc) copy.append(mark(element('p', 'ceremony-description', event.desc), 'description'));
        if (event.dress) {
          const attire = element('p', 'ceremony-attire');
          attire.append(mark(element('span', 'label', 'The mood · '), 'dressLabel'), mark(element('span', '', event.dress), 'dress')); copy.append(attire);
        }
        const url = mapUrl(event.mapsLink, event.venue);
        if (url) { const link = mark(element('a', 'ceremony-map', 'Find your way ↗'), 'mapLabel'); externalLink(link, url); copy.append(link); }
        article.append(art, copy); return article;
      }));
    }

    function buildNavigation() {
      const chapters = [['home', 'Our celebration'], ['invitation', 'The invitation'], ['events', 'The celebrations'], ['story', 'Our story'], ['gallery', 'The photographs'], ['travel', 'Your visit'], ['countdown', 'Save the date'], ['rsvp', 'Your reply']].filter(([id]) => $(id) && !$(id).hidden);
      if ($('menu-button')) { $('menu-button').hidden = !chapters.length; $('menu-button').inert = !chapters.length; }
      if ($('nav-menu')) {
        const heading = element('p', 'nav-heading', 'Inside our celebration');
        $('nav-menu').replaceChildren(heading, ...chapters.map(([id, title], index) => {
          const link = element('a'); link.href = '#' + id;
          const number = element('span', 'nav-number', String(index + 1).padStart(2, '0')); number.setAttribute('aria-hidden', 'true');
          link.append(number, document.createTextNode(title));
          on(link, 'click', () => { closeMenu(false); focusSection(id); }); return link;
        }));
        $('nav-menu').hidden = true;
      }
      document.querySelectorAll('[data-next-section]').forEach(link => {
        const current = link.dataset.nextSection || link.closest('section')?.id || 'home';
        const index = chapters.findIndex(([id]) => id === current);
        const next = chapters.slice(Math.max(0, index + 1)).find(([id]) => id !== current);
        link.hidden = !next; if (next) link.href = '#' + next[0]; else link.removeAttribute('href');
      });
    }
    function focusSection(id) {
      const section = $(id); if (!section || section.hidden) return;
      const target = section.querySelector('h1,h2,h3') || section;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    function closeMenu(restoreFocus = true) {
      if (!menuOpen) return;
      const hadFocus = $('nav-menu')?.contains(document.activeElement);
      menuOpen = false;
      if ($('nav-menu')) $('nav-menu').hidden = true;
      if (menuInertTarget) menuInertTarget.inert = previousInert;
      menuInertTarget = null; document.body.classList.remove('menu-open');
      $('menu-button')?.setAttribute('aria-expanded', 'false'); setText('menu-button', 'Menu +');
      if (restoreFocus && hadFocus) $('menu-button')?.focus({ preventScroll: true });
    }
    function openMenu() {
      if (!$('nav-menu') || ($('gate') && !$('gate').hidden)) return;
      menuOpen = true; $('nav-menu').hidden = false; document.body.classList.add('menu-open');
      const page = $('invitation-page');
      menuInertTarget = page?.matches('main') ? page : page?.querySelector('main');
      if (!menuInertTarget && page && !page.contains($('nav-menu'))) menuInertTarget = page;
      if (menuInertTarget) { previousInert = menuInertTarget.inert; menuInertTarget.inert = true; }
      $('menu-button')?.setAttribute('aria-expanded', 'true'); setText('menu-button', 'Close ×');
      $('nav-menu').querySelector('a')?.focus({ preventScroll: true });
    }

    function cubeGallery() { return $('gallery')?.getAttribute('data-gallery-layout') === 'cube'; }
    function buildGallery() {
      photos = config.gallery.photos.map((photo, index) => {
        const value = typeof photo === 'string' ? { src: photo } : photo || {};
        return { src: safeUrl(value.src, 'image'), sourceIndex: index, caption: typeof value.caption === 'string' ? value.caption : 'Memory ' + String(index + 1).padStart(2, '0'), alt: typeof value.alt === 'string' ? value.alt : names() + ' — memory ' + (index + 1) };
      }).filter(photo => photo.src);
      if ($('gallery')) $('gallery').hidden = config.gallery.show === false || !photos.length;
      if (!$('gallery-list')) return;
      const cube = cubeGallery();
      $('gallery-list').replaceChildren(...photos.map((photo, index) => {
        const memory = element(cube ? 'figure' : 'button', 'memory'), image = element('img');
        memory.dataset.eaGalleryIndex = photo.sourceIndex;
        if (!cube) { memory.type = 'button'; memory.setAttribute('aria-label', 'Open photograph ' + (index + 1)); }
        image.src = photo.src; image.alt = photo.alt; image.loading = 'lazy'; image.decoding = 'async';
        memory.append(image, element('span', 'memory-caption', photo.caption));
        if (!cube) on(memory, 'click', () => { showPhoto(index); openDialog($('photo-dialog')); });
        return memory;
      }));
      galleryState();
    }
    function galleryState() {
      setText('gallery-count', photos.length ? String(galleryIndex + 1).padStart(2, '0') + ' / ' + String(photos.length).padStart(2, '0') : '');
      if ($('gallery-prev')) $('gallery-prev').disabled = !photos.length || galleryIndex === 0;
      if ($('gallery-next')) $('gallery-next').disabled = !photos.length || galleryIndex >= photos.length - 1;
    }
    function turnGallery(index, focus = false) {
      const list = $('gallery-list'); if (cubeGallery() || !list || !photos.length) return;
      galleryIndex = Math.max(0, Math.min(photos.length - 1, index));
      const memory = list.children[galleryIndex], itemRect = memory.getBoundingClientRect(), listRect = list.getBoundingClientRect();
      list.scrollTo({ left: list.scrollLeft + itemRect.left - listRect.left - (list.clientWidth - itemRect.width) / 2, behavior: reduced.matches ? 'auto' : 'smooth' });
      if (focus) memory.focus({ preventScroll: true }); galleryState();
    }
    function syncGallery() {
      galleryFrame = 0; const list = $('gallery-list'); if (cubeGallery() || !list || !photos.length) return;
      const center = list.getBoundingClientRect().left + list.clientWidth / 2;
      let nearest = Infinity;
      Array.from(list.children).forEach((memory, index) => {
        const rect = memory.getBoundingClientRect(), distance = Math.abs(rect.left + rect.width / 2 - center);
        if (distance < nearest) { nearest = distance; galleryIndex = index; }
      });
      galleryState();
    }
    function showPhoto(index) {
      if (!photos.length || !$('lightbox-photo')) return;
      photoIndex = (index + photos.length) % photos.length; const photo = photos[photoIndex];
      $('lightbox-photo').hidden = false; $('lightbox-photo').src = photo.src; $('lightbox-photo').alt = photo.alt;
      setText('photo-counter', (photoIndex + 1) + ' / ' + photos.length); setText('photo-caption', photo.caption); setText('photo-error', '');
      if ($('photo-prev')) $('photo-prev').disabled = photos.length < 2;
      if ($('photo-next')) $('photo-next').disabled = photos.length < 2;
    }

    function buildCalendar() {
      const calendar = model.calendar(config.couple);
      if ($('countdown')) $('countdown').hidden = !calendar;
      if (calendarUrl) { URL.revokeObjectURL(calendarUrl); calendarUrl = ''; }
      if (!calendar) { $('google-calendar')?.removeAttribute('href'); $('apple-calendar')?.removeAttribute('href'); return; }
      if ($('google-calendar')) externalLink($('google-calendar'), calendar.google);
      if ($('apple-calendar')) {
        calendarUrl = URL.createObjectURL(new Blob([calendar.ics], { type: 'text/calendar;charset=utf-8' }));
        $('apple-calendar').href = calendarUrl; $('apple-calendar').download = model.id + '-wedding.ics';
      }
      tick();
    }
    function tick() {
      if (!model.date(config.couple.date)) return;
      const remaining = Math.max(0, new Date(config.couple.date + 'T00:00:00+05:30').getTime() - Date.now());
      const total = Math.floor(remaining / 1000);
      [Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60].forEach((value, index) => setText(['days', 'hours', 'minutes', 'seconds'][index], String(value).padStart(2, '0')));
      if (!remaining) setText('countdown-title', 'Forever has begun.');
    }
    function countdownVisibility() {
      if (countdownTimer) root.clearInterval(countdownTimer); countdownTimer = 0;
      if (!document.hidden && config.sections?.countdown !== false && model.date(config.couple.date)) { tick(); countdownTimer = root.setInterval(tick, 1000); }
    }

    function field(form, labelText, name, type, options = {}) {
      const label = element('label', 'form-field', labelText), input = element(type === 'textarea' ? 'textarea' : 'input');
      if (type !== 'textarea') input.type = type;
      input.name = name; Object.assign(input, options); label.append(input); form.append(label); return { label, input };
    }
    function setupDialogs() {
      if (!$('rsvp-dialog')) {
        const dialog = identified('dialog', 'rsvp-dialog', 'guest-dialog'); dialog.setAttribute('aria-labelledby', 'reply-title');
        const header = element('div', 'dialog-head');
        const close = button('close-rsvp', 'Close ×', 'Close RSVP form'); close.dataset.close = 'rsvp-dialog';
        header.append(identified('h2', 'reply-title', '', 'With love, your reply.'), close);
        const form = identified('form', 'rsvp-form');
        field(form, 'Your name', 'name', 'text', { required: true, maxLength: 100, autocomplete: 'name' });
        const row = element('div', 'form-row'), responseLabel = element('label', 'form-field', 'Will you join us?'), response = element('select'); response.name = 'response';
        [['yes', 'Joyfully accepts'], ['no', 'Regretfully declines'], ['maybe', 'Still making plans']].forEach(([value, title]) => { const option = element('option', '', title); option.value = value; response.append(option); });
        responseLabel.append(response); row.append(responseLabel);
        const count = field(row, 'Guests, including you', 'headcount', 'number', { required: true, min: '1', max: '20', value: '1', inputMode: 'numeric' }); count.label.id = 'headcount-label';
        form.append(row, identified('fieldset', 'rsvp-events'));
        field(form, 'Email (optional)', 'email', 'email', { autocomplete: 'email', maxLength: 254 });
        field(form, 'Dietary needs (optional)', 'dietary', 'text', { maxLength: 300 });
        field(form, 'A little note for the couple (optional)', 'message', 'textarea', { rows: 3, maxLength: 1000 });
        const send = button('send-rsvp', 'Send my reply ↗'); send.className = 'button'; send.type = 'submit';
        const status = identified('p', 'form-status', 'form-status'); status.setAttribute('role', 'status');
        form.append(send, status); dialog.append(header, identified('p', 'form-context', 'small'), form); document.body.append(dialog);
      }
      if (!$('photo-dialog')) {
        const dialog = identified('dialog', 'photo-dialog', 'guest-dialog photo-dialog'); dialog.setAttribute('aria-label', 'Photograph album');
        const header = element('div', 'dialog-head'), close = button('close-photo', 'Close ×', 'Close photograph'); close.dataset.close = 'photo-dialog';
        const counter = identified('span', 'photo-counter'); counter.setAttribute('aria-live', 'polite'); header.append(counter, close);
        const figure = element('figure'), image = identified('img', 'lightbox-photo'), caption = identified('figcaption', 'photo-caption'); figure.append(image, caption);
        const error = identified('p', 'photo-error', 'form-status'); error.setAttribute('role', 'status');
        const controls = element('div', 'photo-controls'); controls.append(button('photo-prev', '← Previous', 'Previous photograph'), button('photo-next', 'Next →', 'Next photograph'));
        dialog.append(header, figure, error, controls); document.body.append(dialog);
      }
      ['rsvp-dialog', 'photo-dialog'].forEach(id => {
        const dialog = $(id); dialog.classList.add('guest-dialog');
        on(dialog, 'close', () => {
          if (!document.querySelector('dialog[open]')) document.body.classList.remove('dialog-open');
          const opener = dialogOpeners.get(dialog); dialogOpeners.delete(dialog);
          if (opener?.isConnected && !opener.closest('[inert],[hidden]')) opener.focus({ preventScroll: true });
        });
        on(dialog, 'click', event => {
          if (event.target !== dialog) return; const rect = dialog.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog(dialog);
        });
      });
      document.querySelectorAll('[data-close]').forEach(control => on(control, 'click', () => closeDialog($(control.dataset.close))));
      on($('lightbox-photo'), 'error', () => { $('lightbox-photo').hidden = true; setText('photo-error', 'This photograph is unavailable. You can continue through the album.'); });
    }
    function openDialog(dialog) {
      if (!dialog || dialog.open) return; closeMenu(false);
      dialogOpeners.set(dialog, document.activeElement);
      if (typeof dialog.showModal === 'function') dialog.showModal(); else { dialog.setAttribute('open', ''); dialog.querySelector('button,input')?.focus(); }
      document.body.classList.add('dialog-open');
    }
    function closeDialog(dialog) {
      if (!dialog?.open) return;
      if (typeof dialog.close === 'function') dialog.close(); else { dialog.removeAttribute('open'); dialog.dispatchEvent(new Event('close')); }
    }

    function setupRsvp() {
      const isPublic = ctx.isPublic;
      setText('rsvp-note', !isPublic ? 'You are viewing a sample invitation. Try the RSVP form to preview the guest experience.' : config.rsvp.mode === 'whatsapp' ? 'Your reply opens in WhatsApp for you to review and send.' : config.rsvp.mode === 'form' ? 'Continue to our RSVP form to share your reply.' : 'Your reply goes directly to the couple.');
      setText('form-context', isPublic ? 'Please send one reply for your party.' : 'Preview only. This reply will not be sent to the couple.');
      const choices = $('rsvp-events'); if (!choices) return;
      const events = config.sections?.events === false ? [] : config.events;
      choices.replaceChildren(element('legend', '', 'Which celebrations will you attend?'), ...(globalThis.EA_RSVP_EVENTS?.choices(events) || events).map(event => {
        const label = element('label', 'event-choice'), input = element('input'); input.type = 'checkbox'; input.name = 'events'; input.value = event.name; input.checked = true;
        label.append(input, document.createTextNode(event.name)); return label;
      }));
      choices.hidden = config.sections?.events === false || !config.events.length;
      choices.disabled = config.sections?.events === false;
    }
    function responseState() {
      const form = $('rsvp-form'); if (!form) return;
      const no = form.elements.namedItem('response').value === 'no';
      if ($('headcount-label')) $('headcount-label').hidden = no;
      form.elements.namedItem('headcount').disabled = no;
      if ($('rsvp-events')) { $('rsvp-events').disabled = no || config.sections?.events === false; $('rsvp-events').hidden = no || config.sections?.events === false || !config.events.length; }
    }
    async function submitRsvp(event) {
      event.preventDefault(); const form = $('rsvp-form');
      if (sending || submitted || !form.reportValidity()) return;
      const data = new FormData(form), name = String(data.get('name') || '').trim(), response = data.get('response');
      if (!name) { setText('form-status', 'Please enter your name.'); form.elements.namedItem('name').focus(); return; }
      if (!['yes', 'no', 'maybe'].includes(response)) { setText('form-status', 'Please choose whether you will be joining us.'); return; }
      const payload = { guest_name: name, guest_email: String(data.get('email') || '').trim(), response, headcount: response === 'no' ? 0 : Number(data.get('headcount')), events: response === 'no' || config.sections?.events === false ? [] : data.getAll('events'), dietary: String(data.get('dietary') || '').trim(), message: String(data.get('message') || '').trim() };
      if (response !== 'no' && (!Number.isInteger(payload.headcount) || payload.headcount < 1 || payload.headcount > 20)) { setText('form-status', 'Please choose between 1 and 20 guests.'); return; }
      if (!ctx.isPublic) { setText('form-status', 'Thank you, ' + name + '. This is a preview; no RSVP has been sent.'); return; }
      if (config.rsvp.mode === 'form') { openExternalForm(); return; }
      if (config.rsvp.mode === 'whatsapp') {
        const phone = String(config.rsvp.whatsapp || config.couple.whatsapp).replace(/\D/g, '');
        if (phone.length < 8 || phone.length > 15) { setText('form-status', 'The couple has not added a WhatsApp number yet. Please contact them directly.'); return; }
        const reply = ['Wedding RSVP · ' + names(), 'From: ' + name, 'Reply: ' + ({ yes: 'Joyfully accepts', no: 'Regretfully declines', maybe: 'Still making plans' }[response]), response !== 'no' ? 'Guests: ' + payload.headcount : '', payload.events.length ? 'Celebrations: ' + payload.events.join(', ') : '', payload.dietary ? 'Dietary needs: ' + payload.dietary : '', payload.message].filter(Boolean).join('\n');
        root.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(reply), '_blank', 'noopener,noreferrer');
        setText('form-status', 'Your reply is ready in WhatsApp. Please review it and tap Send there.'); return;
      }
      if (!projectId) { setText('form-status', 'Please reopen the invitation link shared by the couple.'); return; }
      sending = true; $('send-rsvp').disabled = true; setText('form-status', 'Sending your reply…');
      try {
        const { response: result, body } = await request(API + '/api/rsvp/' + encodeURIComponent(projectId), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!result.ok || !body?.ok) throw new Error(typeof body?.error === 'string' ? body.error : 'Your reply could not be saved. Please try again.');
        submitted = true; setText('send-rsvp', 'Reply received');
        setText('form-status', response === 'no' ? 'Your reply has been received. You will be with us in spirit.' : 'Your reply has been received. Thank you for being part of our story.');
        setText('rsvp-note', 'Your reply has been received. With love and thanks.');
      } catch (error) {
        setText('form-status', ['AbortError', 'TimeoutError'].includes(error.name) ? 'The reply is taking longer than expected. Please try again.' : error instanceof TypeError ? 'We could not send your reply. Please check your connection and try again.' : error.message);
      } finally { sending = false; $('send-rsvp').disabled = submitted; }
    }
    function openExternalForm() {
      if (!ctx.isPublic) { openDialog($('rsvp-dialog')); return; }
      const url = safeUrl(config.rsvp.form_url);
      if (url) root.open(url, '_blank', 'noopener,noreferrer');
      else setText('rsvp-note', 'The RSVP link is not ready yet. Please contact the couple.');
    }

    function positionOpeningMusic(open) {
      const control = $('music-button');
      if (!fullDemo || !control || control.hidden) return;
      if (open && !openingMusicHome) {
        openingMusicHome = {parent:control.parentElement, style:control.style.cssText || ''};
        document.body.append(control);
        // Keep sound opposite the top-right opening skip controls.
        control.style.cssText = 'position:fixed;top:max(14px,env(safe-area-inset-top));right:auto;bottom:auto;left:max(14px,env(safe-area-inset-left));z-index:10000;display:inline-flex;align-items:center;justify-content:center;min-width:100px;min-height:44px;padding:10px 14px;border:1px solid #bda78f;border-radius:24px;background:#fbf6f1;color:#2a2520;font:500 12px/1.2 system-ui;visibility:visible;opacity:1;pointer-events:auto';
      } else if (!open && openingMusicHome) {
        const {parent,style} = openingMusicHome;
        parent.insertBefore(control, $('menu-button')?.parentElement === parent ? $('menu-button') : null);
        control.style.cssText = style; openingMusicHome = null;
      }
    }
    function musicState() {
      if (root.EAMusic?.suppressesNative()) return;
      const audio = $('music'); if (!audio) return;
      const playing = !audio.paused;
      $('music-button')?.setAttribute('aria-pressed', String(playing));
      $('music-button')?.setAttribute('aria-label', playing ? 'Pause wedding music' : 'Play wedding music');
      setText('music-button', playing ? 'Music on ♪' : 'Music off');
    }
    function setupMusic() {
      const audio = $('music'), source = safeUrl(config.music.src, 'audio');
      if (!audio) return;
      audio.autoplay = false; audio.loop = true; audio.preload = 'none'; audio.volume = 0.35;
      if (source && config.music.enabled && !silentPreview && !root.EAMusic?.suppressesNative()) audio.src = source; else audio.removeAttribute('src');
      if ($('music-button') && $('music-button').dataset.eaAdopted === undefined) $('music-button').hidden = !config.music.enabled || !source || silentPreview || Boolean(root.EAMusic?.suppressesNative());
      musicState();
    }
    function playMusic() {
      const audio = $('music');
      if (!audio || !config.music.enabled || !safeUrl(config.music.src, 'audio') || silentPreview || root.EAMusic?.suppressesNative() || document.hidden || musicPageHidden || musicMuted || !musicIntent) return false;
      if (!audio.paused) return true;
      const epoch = ++musicEpoch;
      try {
        Promise.resolve(audio.play()).then(() => {
          if (document.hidden || musicPageHidden || musicMuted || !musicIntent) audio.pause();
          if (epoch === musicEpoch) musicState();
        }).catch(() => { if (epoch === musicEpoch) { musicState(); setText('music-button', 'Retry music'); } });
        return true;
      } catch (_) { musicState(); setText('music-button', 'Retry music'); return false; }
    }
    function startMusic(fromMusicControl = false) {
      if (silentPreview || !musicAuthorized && !fromMusicControl) return false;
      if (!musicAuthorized) {
        const activation = root.navigator?.userActivation;
        if (activation ? !activation.isActive : !trustedGesture) return false;
        musicAuthorized = true;
      }
      if (musicMuted) return false;
      musicIntent = true; return playMusic();
    }
    function musicVisibility() {
      const audio = $('music'); if (!audio) return;
      if (document.hidden) {
        pauseMusicForPage();
      } else { musicPageHidden = false; if (resumeMusic) { resumeMusic = false; playMusic(); } }
    }
    function pauseMusicForPage() {
      const audio = $('music'); if (!audio) return;
      resumeMusic = resumeMusic || musicAuthorized && musicIntent && !musicMuted && !audio.paused;
      ++musicEpoch; audio.pause();
    }

    function enter({ focus = true } = {}) {
      positionOpeningMusic(false);
      closeMenu(false);
      if ($('gate')) $('gate').hidden = true;
      if ($('invitation-page')) { $('invitation-page').inert = false; $('invitation-page').hidden = false; }
      document.body.classList.remove('locked');
      if (focus) {
        const heading = $('hero-title');
        if (heading) { if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
      }
      const firstEntry = !entered; entered = true;
      root.dispatchEvent(new CustomEvent('invitation:entered', { detail: { ...ctx, firstEntry } }));
    }
    const ctx = { model, config, reduced, cardPreview, livePreview, staticPreview, skipIntro: ['skipIntro', 'skipGate', 'cardPreview'].some(key => params.has(key)) || reduced.matches, isPublic: false, enter, startMusic, safeUrl, prettyDate, mapUrl };

    function focusable(container) {
      return Array.from(container?.querySelectorAll('a[href],button,input,select,textarea,[tabindex]') || []).filter(node => !node.disabled && node.tabIndex !== -1 && !node.closest('[hidden],[inert]') && node.getClientRects().length);
    }
    function trap(event, controls) {
      if (event.key !== 'Tab' || !controls.length) return;
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !controls.includes(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !controls.includes(document.activeElement))) { event.preventDefault(); first.focus(); }
    }
    function listen() {
      ['pointerdown', 'keydown', 'click'].forEach(name => on(document, name, event => { if (event.isTrusted) trustedGesture = true; }, true));
      if (!silentPreview && (fullDemo || ctx.isPublic)) {
        if (root.EAMusic?.onGesture) root.EAMusic.onGesture($('music-button'), () => startMusic());
        else {
          // Older standalone invitations can run without the shared gesture helper.
          const retry = event => {
            if (!event.isTrusted || event.repeat || event.target?.closest?.('#music-button')) return;
            if (event.type !== 'keydown' || ['Enter', ' '].includes(event.key)) startMusic();
          };
          on(document, 'click', retry, true);
          on(document, 'keydown', retry, true);
        }
      }
      on($('menu-button'), 'click', () => menuOpen ? closeMenu() : openMenu());
      on(document, 'click', event => { if (menuOpen && !event.target.closest('#nav-menu,#menu-button')) closeMenu(); });
      on($('gallery-prev'), 'click', () => turnGallery(galleryIndex - 1));
      on($('gallery-next'), 'click', () => turnGallery(galleryIndex + 1));
      on($('gallery-list'), 'scroll', () => { if (!cubeGallery() && !galleryFrame) galleryFrame = root.requestAnimationFrame(syncGallery); }, { passive: true });
      on($('gallery-list'), 'keydown', event => {
        if (cubeGallery() || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const current = Array.from($('gallery-list').children).indexOf(document.activeElement);
        turnGallery(event.key === 'Home' ? 0 : event.key === 'End' ? photos.length - 1 : Math.max(0, current) + (event.key === 'ArrowLeft' ? -1 : 1), true);
      });
      on($('photo-prev'), 'click', () => showPhoto(photoIndex - 1)); on($('photo-next'), 'click', () => showPhoto(photoIndex + 1));
      on($('rsvp-button'), 'click', () => ctx.isPublic && config.rsvp.mode === 'form' ? openExternalForm() : openDialog($('rsvp-dialog')));
      on($('rsvp-form')?.elements.namedItem('response'), 'change', responseState);
      on($('rsvp-form'), 'submit', submitRsvp);
      on($('music-button'), 'click', () => {
        if (root.EAMusic?.suppressesNative()) return;
        const audio = $('music'); if (!audio) return;
        resumeMusic = false;
        if (!audio.paused || musicIntent && document.hidden) { musicIntent = false; musicMuted = true; ++musicEpoch; audio.pause(); musicState(); }
        else { musicMuted = false; startMusic(true); }
      });
      on($('music'), 'play', musicState); on($('music'), 'pause', musicState);
      on($('music'), 'error', () => { if (root.EAMusic?.suppressesNative()) return; musicState(); setText('music-button', 'Music unavailable'); });
      on(document, 'visibilitychange', () => { musicVisibility(); countdownVisibility(); });
      on(root, 'pagehide', event => {
        musicPageHidden = true;
        pauseMusicForPage();
        if (countdownTimer) root.clearInterval(countdownTimer); countdownTimer = 0;
        if (!event.persisted && calendarUrl) { URL.revokeObjectURL(calendarUrl); calendarUrl = ''; }
      });
      on(root, 'pageshow', () => { musicVisibility(); countdownVisibility(); });
      on(reduced, 'change', () => {
        document.body.classList.toggle('reduced-motion', reduced.matches);
        if (reduced.matches) { ctx.skipIntro = true; if ($('gate') && !$('gate').hidden) enter({ focus: false }); }
      });
      on($('replay-opening'), 'click', () => {
        closeMenu(false); entered = false;
        root.dispatchEvent(new CustomEvent('invitation:replay', { detail: ctx }));
        if ($('gate') && !$('gate').hidden) positionOpeningMusic(true);
      });
      on(document, 'keydown', event => {
        if ($('photo-dialog')?.open) {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(photoIndex + (event.key === 'ArrowRight' ? 1 : -1)); }
        }
        const dialog = document.querySelector('dialog[open]');
        if (dialog) { if (event.key === 'Escape') { event.preventDefault(); closeDialog(dialog); } else trap(event, focusable(dialog)); return; }
        if (menuOpen) {
          if (event.key === 'Escape') { event.preventDefault(); closeMenu(); }
          else trap(event, [...focusable($('nav-menu')), ...($('menu-button') ? [$('menu-button')] : [])]);
        } else if ($('gate') && !$('gate').hidden) trap(event, [...focusable($('gate')), ...(openingMusicHome ? [$('music-button')] : [])]);
      });
    }
    function showError(error) {
      let message = $('load-message');
      if (!message) { message = identified('section', 'load-message'); document.body.append(message); }
      // Some themes keep their loading copy inside the gate. The retry panel
      // must survive hiding the gate and untrusted invitation content below it.
      document.body.append(message);
      message.hidden = false; message.classList.add('load-error'); message.setAttribute('role', 'alert');
      const heading = element('h1', '', 'A little pause.'); heading.tabIndex = -1;
      const text = ['AbortError', 'TimeoutError', 'TypeError'].includes(error.name) ? 'We could not reach the invitation service. Please try again shortly.' : error.message;
      const retry = button('retry-invitation', 'Try again'); retry.className = 'button'; on(retry, 'click', () => location.reload());
      message.replaceChildren(heading, element('p', '', text), retry);
      if ($('gate')) $('gate').hidden = true;
      if ($('invitation-page')) { $('invitation-page').inert = true; $('invitation-page').hidden = true; }
      document.body.classList.remove('locked'); heading.focus({ preventScroll: true });
    }

    try {
      if ($('load-message')) $('load-message').hidden = false;
      if (publicRequest) {
        const slug = params.get('slug'); if (!slug) throw new Error('This invitation link is incomplete. Please use the link shared by the couple.');
        let project = root.EA_PUBLIC_PROJECT;
        if (!project) {
          const { response, body: data } = await request(API + '/api/p/' + encodeURIComponent(slug));
          if (!response.ok) throw new Error('This invitation is unavailable. Please check the link with the couple.');
          project = data?.project;
        }
        if (!project || project.template_id !== model.id) throw new Error('This link does not belong to a ' + model.name + ' invitation.');
        if (!project.id || project.status !== 'published') throw new Error('This invitation is not available yet. Please check the link with the couple.');
        let source = project.config; if (typeof source === 'string') source = JSON.parse(source);
        config = model.create(source); projectId = project.id;
      } else if (builder) config = model.create(readSaved());
      if (root.EverafterTemplateOptions) config = root.EverafterTemplateOptions.orderCouple(config);
      if (root.EA_APP?.resolveMediaConfig) config = root.EA_APP.resolveMediaConfig(config);
      root.EAMusic?.configure(config, {
        templateId: model.id, control: $('music-button'),
        onState: playing => setText('music-button', playing ? 'Music on \u266A' : 'Music off')
      });
      root.EAMusic?.registerNative(() => { musicIntent = false; musicMuted = true; ++musicEpoch; $('music')?.pause(); });
      ctx.config = config; ctx.isPublic = !preview && Boolean(projectId);
      musicAuthorized = fullDemo || ctx.isPublic;
      ctx.skipIntro = config.sections?.opening === false || ['skipIntro', 'skipGate', 'cardPreview'].some(key => params.has(key)) || reduced.matches;
      bindContent();
      if (!cardPreview) { listen(); countdownVisibility(); }
      if ($('load-message')) $('load-message').hidden = true;
      if (typeof onReady === 'function') await onReady(ctx);
      if (!cardPreview) { root.EverafterLegacyOptions?.applyDOM(config,model.id); if ($('replay-opening')) $('replay-opening').hidden = config.sections?.opening === false; }
      if (ctx.skipIntro) enter({ focus: false });
      else if ($('gate') && !$('gate').hidden) positionOpeningMusic(true);
      if (fullDemo || ctx.isPublic) startMusic();
      if (ctx.isPublic) root.EA_PUBLIC_RENDER_READY?.();
      return ctx;
    } catch (error) {
      if (publicRequest) root.EA_PUBLIC_RENDER_FAILED?.();
      showError(error);
      throw error;
    }
  }
  root.EverafterGuest = { init };
})(window);
