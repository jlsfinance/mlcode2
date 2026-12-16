/* Adapt saved Everafter invitations to the authored garden scenes. */
(() => {
  'use strict';

  const id = 'noor-garden';
  const $ = (selector, node = document) => node.querySelector(selector);
  const $$ = (selector, node = document) => [...node.querySelectorAll(selector)];
  const root = document.documentElement;
  const M = window.WeddingKeepsakeModel;
  const model = M?.models[id];
  const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const publicRequest = params.has('public') || Object.hasOwn(window, 'EA_PUBLIC_PROJECT');
  const builder = !publicRequest && params.has('builder');
  const demo = !publicRequest && !builder && (params.get('demo') === '1' || params.has('cardPreview'));
  const draftKey = params.get('draftKey');
  const editorSection = params.get('editorSection');
  const initialSection = (editorSection === 'selected-element' ? null : editorSection) || params.get('previewSection');
  const base = new URL(document.baseURI);
  const path = base.pathname.split('/');
  const uploads = path.indexOf('uploads');
  const productRoot = uploads < 0 ? '/wedding-invitations' : path.slice(0, uploads).join('/');
  const apiRoot = String(window.API_BASE ?? productRoot).replace(/\/$/, '');
  const nativeConfig = {};
  const defaultArt = {
    mehndi: 'assets/mehndi-courtyard.webp', nikah: 'assets/nikah-portrait.webp', walima: 'assets/walima-portrait.webp'
  };
  let config, projectId = '', coverPrepared = false, readySent = false;
  let replyPending = false, replySent = false, lastReply = '', submissionKey = '';

  window.NoorGardenFail = fail;
  if (root.dataset.invitationReady === 'error') return;

  function fail() {
    if (root.dataset.invitationReady === 'error') return;
    root.dataset.invitationReady = 'error';
    root.classList.remove('noor-garden-loading');
    document.body.classList.remove('is-locked');
    const heading = document.createElement('h1');
    heading.textContent = 'This invitation could not open';
    const message = document.createElement('p');
    message.textContent = 'Check the link with the couple and try again.';
    const page = document.createElement('main');
    page.className = 'noor-load-error';
    page.setAttribute('role', 'alert');
    page.append(heading, message);
    document.body.replaceChildren(page);
    window.EA_PUBLIC_RENDER_FAILED?.();
  }

  const enabled = section => model.isSectionEnabled(config, section);
  const dayOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  const dayLabel = value => M.formatDay(value, dayOptions);
  const weekday = value => M.formatDay(value, { weekday: 'long' });
  const instant = (day, time) => M.dateTime(day, time, config.couple.timezone);
  const timeLabel = date => M.formatInstant(date, config.couple.timezone, { hour: 'numeric', minute: '2-digit', hour12: true });
  const joinNames = separator => [config.couple.bride, config.couple.groom].filter(Boolean).join(separator);

  function setText(node, value) {
    const wording = String(value ?? '');
    if (node.textContent !== wording) node.textContent = wording;
  }

  function fill(node, value) {
    const first = $('[data-noor-head]', node);
    if (first) {
      const [start, ...rest] = String(value ?? '').split('\n');
      const second = $('[data-noor-tail]', node), lineBreak = $('[data-noor-break]', node);
      const continuation = rest.join('\n').trim();
      setText(first, start);
      setText(second, continuation);
      second.hidden = !continuation;
      if (lineBreak) lineBreak.hidden = !continuation;
    } else setText(node, value);
    node.hidden = value == null || value === '';
  }

  function mediaUrl(value) {
    if (!M.image(value)) return '';
    try {
      const source = /^\/(?:uploads|api)\//.test(value) ? (window.EA_APP?.path?.(value) ?? productRoot + value) : value;
      const url = new URL(source, base);
      return url.origin === base.origin || url.protocol === 'https:' ? url.href : '';
    } catch (_) { return ''; }
  }

  function directions(explicit, location) {
    return M.safeUrl(explicit) || (location ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location) : '');
  }

  function readDraft() {
    if (builder && draftKey?.startsWith(model.key + ':draft:') && draftKey.length <= 500) {
      for (const storage of ['sessionStorage', 'localStorage']) {
        try {
          const draft = JSON.parse(window[storage].getItem(draftKey) || 'null');
          if (draft && typeof draft === 'object' && !Array.isArray(draft)) return draft;
        } catch (_) { /* Preview also works with browser storage unavailable. */ }
      }
    }
    return model.createAuthorDraft();
  }

  function endFor(day, time, endTime, start) {
    if (!start) return null;
    if (!M.validTime(endTime)) return new Date(+start + 3 * 3600000);
    let endDay = day;
    if (endTime < time) {
      const next = new Date(day + 'T12:00:00Z');
      next.setUTCDate(next.getUTCDate() + 1);
      endDay = next.toISOString().slice(0, 10);
    }
    const end = instant(endDay, endTime);
    return end > start ? end : new Date(+start + 3 * 3600000);
  }

  function projectEvent(event, sourceIndex) {
    const start = instant(event.date, event.time);
    return {
      id: event.id, sourceIndex, name: event.name, ceremony: event.ceremony, subtitle: event.subtitle,
      date: dayLabel(event.date), day: weekday(event.date), time: event.timeWording || timeLabel(start),
      start, end: endFor(event.date, event.time, event.endTime, start), allDay: M.validDay(event.date) ? event.date : '',
      venue: event.venue, description: event.desc, dress: event.dress,
      image: mediaUrl(event.image || defaultArt[event.ceremony] || defaultArt.nikah),
      mapUrl: directions(event.mapsLink, event.venue), calendarLabel: event.fieldStyles?.calendarLabel?.text,
      mapLabel: event.fieldStyles?.mapLabel?.text
    };
  }

  function projectNative() {
    const { bride, groom, crestInitials, date, time, timezone } = config.couple;
    const weddingDay = enabled('date') ? date : '';
    const venue = enabled('venue') ? config.venue : {};
    const events = enabled('events') ? config.events.map(projectEvent).filter(event => event.name) : [];
    const photos = enabled('photos') ? config.photos.map((photo, index) => ({
      index, src: mediaUrl(photo.src), caption: photo.caption, alt: photo.caption || 'Wedding album photo ' + (index + 1)
    })).filter(photo => photo.src) : [];
    const featured = events.find(event => event.ceremony === 'nikah');
    const weddingDate = instant(weddingDay, time);
    const monogram = crestInitials || [bride, groom].map(name => Array.from(name)[0] || '').join('').toUpperCase();
    const venueTime = featured?.date ? [featured.name, featured.day + ', ' + featured.date, featured.time].filter(Boolean).join(' · ') :
      [dayLabel(weddingDay), weddingDay && (config.couple.timeWording || timeLabel(weddingDate))].filter(Boolean).join(' · ');
    Object.assign(nativeConfig, {
      bride, groom, monogram, dateLabel: [dayLabel(weddingDay), weddingDay && config.couple.timeWording].filter(Boolean).join(' · '), weddingDate, weddingDay, timeZone: timezone,
      city: venue.city || '', venue: venue.name || '', address: venue.address || '',
      mapUrl: directions(venue.mapsLink, [venue.name, venue.address, venue.city].filter(Boolean).join(', ')), venueTime,
      dateParts: { day: M.formatDay(weddingDay, { day: 'numeric' }), month: M.formatDay(weddingDay, { month: 'long' }),
        year: M.formatDay(weddingDay, { year: 'numeric' }), weekday: weekday(weddingDay) },
      demo, builder, projectId, inviteEnabled: enabled('invite'), events, photos,
      forceStaticEvents: events.some(event => event.description.length > 280 || event.name.length > 36 ||
        event.venue.length > 100 || event.dress.length > 85 || event.subtitle.length > 75)
    });
  }

  function syncRsvp() {
    const replyNames = globalThis.EA_RSVP_EVENTS?.labels(config.events);
    const choices = $('#rsvp-choices-list');
    const selected = new Set($$('input:checked', choices).map(input => input.dataset.eventId));
    choices.replaceChildren();
    for (const event of nativeConfig.events) {
      const label = document.createElement('label'), check = document.createElement('input'), copy = document.createElement('span');
      check.type = 'checkbox'; check.name = 'events'; check.value = replyNames?.[event.sourceIndex] || event.name;
      check.dataset.eventId = event.id; check.checked = selected.has(event.id);
      copy.textContent = check.value;
      label.append(check, copy);
      choices.append(label);
    }
    $('#rsvp-choices').hidden = !nativeConfig.events.length;
    setText($('#rsvpNote'), publicRequest ? 'Your reply goes privately to the couple.' : 'Preview only. Guests can reply from the published invitation.');
    setText($('[data-noor-submit]') || $('#rsvpForm button[type="submit"]'),
      config.presentation?.['rsvp-submit']?.text ?? (publicRequest ? 'Send my reply' : 'Preview my reply'));
    syncAttendance();
  }

  function syncAttendance() {
    const decline = $('#rsvpForm').elements.attendance.value === 'no';
    $('#guestCount').disabled = decline;
    $('#rsvp-choices').disabled = decline;
  }

  function setVisibility(id, shown) {
    const element = document.getElementById(id);
    if (element) element.hidden = !shown;
  }

  function syncChapters() {
    const showStory = enabled('story');
    const showFamily = nativeConfig.inviteEnabled && Boolean(config.invite.brideFamily || config.invite.groomFamily);
    const sections = {
      invitation: nativeConfig.inviteEnabled, families: showStory || showFamily, celebrations: !!nativeConfig.events.length,
      date: enabled('date') && (builder || !!nativeConfig.weddingDay), gallery: !!nativeConfig.photos.length,
      rsvp: enabled('rsvp'), closing: enabled('closing')
    };
    const detailNodes = $$('[data-noor-detail]');
    for (const detail of detailNodes) detail.hidden = !enabled('details') || !config.details[detail.dataset.noorDetail];
    const showVenue = enabled('venue');
    const guide = $('#guest-details');
    const hasGuide = window.EAGuestGuide.sync(guide, showVenue ? config.venue : null);
    const hasDetails = enabled('details') && (builder || hasGuide);
    setVisibility('guest-details', hasDetails);
    sections.venue = showVenue || hasDetails;
    for (const [target, shown] of Object.entries(sections)) setVisibility(target, shown);
    $('#families').classList.toggle('noor-family-only', !showStory && showFamily);
    $('#venue').classList.toggle('noor-details-only', !showVenue);
    $('#journey').classList.toggle('noor-hero-only', !nativeConfig.inviteEnabled);
    document.body.classList.toggle('noor-long-events', nativeConfig.forceStaticEvents);
    $('#replay').hidden = !enabled('opening');
    $('.sample-note').hidden = !demo;
    for (const dateline of $$('.hero-date')) dateline.hidden = !nativeConfig.dateLabel && !nativeConfig.city;
    $('.countdown').hidden = !nativeConfig.weddingDate;
    $('#saveDate').hidden = !nativeConfig.weddingDay;
    $('#copyAddress').hidden = !nativeConfig.address;
    const map = $('#mapLink');
    map.hidden = !nativeConfig.mapUrl;
    if (nativeConfig.mapUrl) map.href = nativeConfig.mapUrl;
    else map.removeAttribute('href');
    for (const link of $$('#menuDialog nav a[href^="#"]')) {
      const targetId = link.hash.slice(1);
      link.hidden = document.getElementById(targetId)?.hidden !== false || (targetId === 'venue' && !showVenue);
    }
    const next = firstChapter();
    const skip = $('.skip-link');
    skip.hidden = !next && !nativeConfig.inviteEnabled;
    skip.href = next ? '#' + next.id : '#invitation';
    const paper = $('.paper-link');
    paper.hidden = !next;
    if (next) paper.href = '#' + next.id;
    $('#scrollCue').hidden = !nativeConfig.inviteEnabled && !next;
  }

  function firstChapter() {
    return $$('#main > :is(section,footer)').find(node => node.id !== 'journey' && !node.hidden) || null;
  }

  function apply(source) {
    config = model.forDisplay(source);
    projectNative();
    const fields = { bride: nativeConfig.bride, groom: nativeConfig.groom, monogram: nativeConfig.monogram,
      date: nativeConfig.dateLabel, city: nativeConfig.city, venue: nativeConfig.venue, address: nativeConfig.address };
    for (const [key, wording] of Object.entries(fields)) {
      for (const target of $$('[data-' + key + ']')) if (!target.matches('.revealed-date')) fill(target, wording);
    }
    for (const target of $$('[data-noor-join]')) target.hidden = !nativeConfig.bride || !nativeConfig.groom;
    for (const target of $$('[data-noor-date-join]')) target.hidden = !nativeConfig.dateLabel || !nativeConfig.city;
    const deadline = dayLabel(config.rsvp.deadline);
    const bound = {
      ...config,
      invite: nativeConfig.inviteEnabled ? config.invite : {},
      rsvp: { ...config.rsvp, formattedDeadline: deadline ? 'Please reply by ' + deadline : '' }
    };
    for (const target of $$('[data-noor-bind]')) fill(target, target.dataset.noorBind.split('.').reduce((obj, key) => obj?.[key], bound));
    fill($('.venue-time'), nativeConfig.venueTime);
    syncChapters();
    syncRsvp();
    const names = joinNames(' & ');
    document.title = names ? names + ' — A Garden of Forever' : 'Noor — A Garden of Forever';
    const label = names ? 'Wedding invitation for ' + names : 'Wedding invitation';
    $('#cover').setAttribute('aria-label', label);
    $('#openGate').setAttribute('aria-label', 'Open the ' + label.charAt(0).toLowerCase() + label.slice(1));
    const description = $('meta[name="description"]');
    if (description) description.content = label;
    const sound = $('#soundToggle');
    window.EAMusic?.configure(config, {
      templateId: id,
      control: sound,
      onState(playing) { $('use', sound).setAttribute('href', playing ? '#i-sound' : '#i-muted'); }
    });
    document.dispatchEvent(new Event('noor:configuration'));
  }

  async function sendReply(event) {
    event.preventDefault();
    const form = event.currentTarget, status = $('#formStatus'), name = $('#guestName');
    if (replyPending || replySent || !enabled('rsvp') || !form.reportValidity()) return;
    if (!name.value.trim()) {
      name.setCustomValidity('Please enter your name.');
      name.reportValidity();
      return;
    }
    if (!projectId) {
      setText(status, 'Preview complete. Guests can reply from the published invitation.');
      return;
    }
    const response = form.elements.attendance.value;
    const payload = {
      guest_name: name.value.trim(), response, headcount: response === 'yes' ? Number($('#guestCount').value) : 0,
      message: $('#guestMessage').value.trim(), events: response === 'yes' ? $$('#rsvp-choices-list input:checked').map(input => input.value) : []
    };
    const data = JSON.stringify(payload);
    if (!submissionKey || data !== lastReply) {
      lastReply = data;
      submissionKey = crypto.randomUUID?.() || 'noor-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    }
    const button = $('button[type="submit"]', form);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    replyPending = true;
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    setText(status, 'Sending your reply…');
    try {
      const result = await fetch(new URL(apiRoot + '/api/rsvp/' + encodeURIComponent(projectId), base.origin), {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionKey },
        body: JSON.stringify({ ...payload, submission_key: submissionKey }), signal: controller.signal
      });
      if (!result.ok || (await result.json()).ok !== true) throw new Error('Reply unconfirmed');
      replySent = true;
      setText(status, 'Thank you. Your reply was sent to the couple.');
    } catch (_) {
      setText(status, 'We could not confirm your reply. Check your connection and try again.');
    } finally {
      clearTimeout(timer);
      replyPending = false;
      button.disabled = replySent;
      form.removeAttribute('aria-busy');
    }
  }

  function watchLayout() {
    const cover = $('#cover'), coverHeading = $('.cover-heading', cover), caption = $('.cover-caption', cover);
    const journey = $('#journey'), stage = $('.journey-stage', journey), hero = $('.hero-copy', stage), paper = $('#invitation');
    const scenes = $$('#main > :is(section,footer)');
    let frame = 0;

    function fit() {
      frame = 0;
      if (!cover.hidden) {
        cover.classList.remove('noor-compact-copy');
        const seal = $('#openGate', cover).getBoundingClientRect();
        cover.classList.toggle('noor-compact-copy', coverHeading.offsetTop + coverHeading.offsetHeight + 12 > seal.top || caption.offsetHeight > innerHeight * .18);
      }
      if (cover.hidden || cover.classList.contains('is-opening')) {
        const wasFlowing = journey.classList.contains('noor-natural-flow');
        journey.classList.remove('noor-natural-flow');
        const stageHeight = stage.clientHeight;
        const overlong = hero.offsetTop + hero.offsetHeight + 64 > stageHeight || (!paper.hidden && paper.offsetHeight + 70 > stageHeight);
        journey.classList.toggle('noor-natural-flow', overlong);
        if (overlong !== wasFlowing) document.dispatchEvent(new Event('noor:layout'));
      }

      const visible = scenes.filter(scene => !scene.hidden);
      for (const scene of scenes) {
        const tail = $('.portrait-tail', scene);
        if (!tail) continue;
        const at = visible.indexOf(scene), next = at >= 0 ? visible[at + 1] : null;
        tail.hidden = !next;
        if (next) tail.style.setProperty('--noor-next-background', getComputedStyle(next).backgroundColor);
      }
    }

    function schedule() { if (!frame) frame = requestAnimationFrame(fit); }
    const observer = new MutationObserver(schedule);
    for (const node of [coverHeading, caption, hero, paper]) {
      observer.observe(node, { subtree: true, characterData: true, childList: true, attributes: true, attributeFilter: ['style', 'hidden'] });
    }
    observer.observe(cover, { attributes: true, attributeFilter: ['hidden'] });
    addEventListener('resize', schedule, { passive: true });
    document.addEventListener('noor:configuration', schedule);
    document.fonts?.ready.then(schedule);
    document.fonts?.addEventListener('loadingdone', schedule);
    fit();
  }

  function notify(type) {
    if (builder && parent !== window) parent.postMessage({ type, templateId: id, draftKey }, base.origin);
  }

  function installLayerPreview() {
    const surfaces = {
      'opening-pattern': '#cover .cover-wall', 'opening-seal': '#openGate',
      'portal-wall': '#cover .portal-renderer .marble-wall', 'portal-floor': '#cover .portal-renderer .passage-floor',
      'portal-inlay': '#cover .portal-renderer .portal-inlay', 'portal-jasmine': '#cover .entry-botanical',
      'portal-canopy': '#cover .entry-floor-florals', 'hero-portrait': '.palace-backdrop > img',
      'hero-landscape': '.palace-backdrop > img', 'hero-firefly': '#fireflies',
      'folio-cover': '.paper-leaf', 'folio-flap-back': '.paper-leaf-back', 'folio-paper': '.invitation-paper',
      'family-backdrop': '#families', 'celebrations-pattern': '#celebrations',
      'date-foil': '#dateFoil', 'date-paper': '.revealed-date', 'date-calendar-paper': '#saveDate',
      'album-paper': '.album-shell', 'album-pattern': '#gallery', 'album-card-paper': '.gallery-item:not([hidden])',
      'venue-pattern': '#venue', 'venue-card-paper': '.venue-art', 'reply-pattern': '#rsvp', 'reply-paper': '#rsvpForm',
      'closing-backdrop': '#closing', 'music-medallion': '#soundToggle', 'menu-medallion': '#menuButton',
      'menu-paper': '#menuDialog', 'menu-close-medallion': '#menuDialog .dialog-close'
    };

    function resolve(layer) {
      const key = layer.dataset.noorGardenArt;
      if (!key) {
        if (layer.matches('.ceremony-tabs button') && !layer.getClientRects().length) {
          return $$('.event-card').find(card => card.dataset.noorEventId === layer.dataset.eaEventKey) || layer;
        }
        return layer;
      }
      const card = layer.closest('.event-card');
      if (card && key === 'scroll-paper') return $('.scroll-paper', card);
      if (card && key === 'event-paper') return $('.event-body', card);
      if (key === 'opening-doors') {
        return $('.entry-artwork');
      }
      return (surfaces[key] && $(surfaces[key])) || (key.startsWith('portal-') ? $('#cover') : layer);
    }

    window.EverafterLayerPreviewSurface = resolve;
    window.EverafterRevealLayer = layer => {
      if (!layer) return;
      const element = resolve(layer);
      if (!element || element.closest('main section[hidden], main footer[hidden]')) return;
      const menu = $('#menuDialog'), gallery = $('#galleryDialog');
      if (element.closest('#menuDialog')) {
        if (gallery.open) gallery.close();
        if (!menu.open) {
          window.NoorGardenScenes?.showSection('couple');
          $('#menuButton').click();
        }
      } else if (element.closest('#galleryDialog')) {
        if (menu.open) menu.close();
        if (!gallery.open && !$('#gallery').hidden) {
          window.NoorGardenScenes?.showSection('photos');
          $('.gallery-item.album-current:not([hidden])')?.click();
        }
      } else {
        if (menu.open) menu.close();
        if (gallery.open) gallery.close();
        document.dispatchEvent(new CustomEvent('ea:keepsake-preview-target', { detail: { element } }));
      }
    };
  }

  function ready() {
    if (!coverPrepared || root.dataset.invitationReady === 'error') return;
    if (!window.NoorGardenScenes) { fail(); return; }
    root.dataset.invitationReady = id;
    root.classList.remove('noor-garden-loading');
    if (!readySent) {
      if (publicRequest) window.EA_PUBLIC_RENDER_READY?.();
      notify('everafter:keepsake-ready');
    }
    notify('everafter:keepsake-rendered');
    readySent = true;
  }

  try {
    if (!model) throw new Error('Template unavailable');
    if (publicRequest) {
      const project = window.EA_PUBLIC_PROJECT;
      if (!project?.id || project.status !== 'published' || project.template_id !== id) throw new Error('Invalid guest project');
      const saved = typeof project.config === 'string' ? JSON.parse(project.config) : project.config;
      if (model.validate(saved, { required: true }).length) throw new Error('Invalid guest data');
      projectId = project.id;
      apply(saved);
    } else apply(demo ? model.create() : readDraft());
  } catch (_) { fail(); return; }

  window.INVITE_CONFIG = nativeConfig;
  window.NoorGarden = Object.freeze({
    params, builder, demo, initialSection, firstChapter, openingEnabled: () => enabled('opening'),
    shouldSkipOpening: () => !enabled('opening') || params.has('skipIntro') || params.has('cardPreview') || params.has('staticPreview') ||
      (builder && initialSection !== 'opening' && params.get('intro') !== '1'),
    sectionTarget(section) {
      const target = model.sections.find(item => item.id === section)?.target;
      return target ? document.getElementById(target) : null;
    }
  });
  if (builder) installLayerPreview();

  $('#rsvpForm').addEventListener('change', syncAttendance);
  $('#rsvpForm').addEventListener('submit', sendReply);
  $('#guestName').addEventListener('input', event => event.currentTarget.setCustomValidity(''));
  window.addEventListener('message', event => {
    if (!builder || event.source !== parent || event.origin !== base.origin || event.data?.templateId !== id) return;
    if (event.data.type === 'everafter:keepsake-config' && draftKey && event.data.draftKey === draftKey &&
        event.data.config && typeof event.data.config === 'object') {
      apply(event.data.config);
      requestAnimationFrame(ready);
    }
    if (event.data.type === 'everafter:keepsake-section') window.NoorGardenScenes?.showSection(event.data.section || event.data.sectionId);
  });
  document.addEventListener('DOMContentLoaded', () => {
    if (root.dataset.invitationReady === 'error') return;
    watchLayout();
    requestAnimationFrame(() => requestAnimationFrame(async () => {
      const showCover = !$('#cover').hidden;
      try {
        const [doorsReady] = await Promise.all([
          !showCover || window.NoorGardenArtwork?.prepareDoors(),
          showCover && $('#openGate > img').decode(),
          $('.palace-backdrop > img').decode()
        ]);
        if (!doorsReady) return fail();
      } catch { return fail(); }
      coverPrepared = true;
      ready();
    }));
  }, { once: true });
})();
