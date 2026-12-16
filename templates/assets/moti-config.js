/* Bind the authored invitation before opening, guest actions and scroll motion mount. */
(() => {
  'use strict';
  const id = 'moti-jharokha';
  const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const publicRequest = Object.hasOwn(window, 'EA_PUBLIC_PROJECT') || params.has('public');
  const preview = !publicRequest && ['builder', 'preview', 'draftKey'].some(key => params.has(key));
  const staticPreview = !publicRequest && (params.has('staticPreview') || params.has('cardPreview'));
  const dateModel = window.WeddingKeepsakeModel;
  const model = dateModel?.models[id];
  const authorDefaults = model?.createAuthorDraft();
  const templateBase = new URL('../../../', document.currentScript.src);
  const draftKey = params.get('draftKey');
  const stage = document.getElementById('opening-stage');
  const content = document.querySelector('[data-invitation-content]');
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const portrait = $('.scratch-portrait');
  const demoPortrait = portrait?.getAttribute('src');
  const object = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
  const text = value => typeof value === 'string' ? value : '';
  const oneLine = value => text(value).trim();
  const fullDay = day => dateModel.formatDay(day, { day: 'numeric', month: 'long', year: 'numeric' });
  let config, project, manualMusic;
  let currentStory = '', previousPhoto = '', failedPhoto = '';
  const sectionNodes = {
    couple: '#invitation-copy', opening: '#opening-stage', transition: '#opening-stage',
    invite: '#wedding-invitation', date: '#countdown',
    story: '#our-story', photos: '#our-story', venue: '#venue', events: '#celebrations',
    dress: '#dress-code', transport: '#transportation', stay: '#where-to-stay',
    gift: '#wedding-gift', rsvp: '#rsvp', closing: '#closing'
  };
  let editingSection = previewSection(params.get('previewSection'));
  let focusedSection = '';
  let previousGiftNote;

  function previewSection(value) {
    if (!preview || !Object.hasOwn(sectionNodes, value)) return '';
    if (value === 'photos') return 'story';
    return value === 'transition' ? 'opening' : value;
  }

  function showError() {
    if (publicRequest) window.EA_PUBLIC_RENDER_FAILED?.();
    document.documentElement.removeAttribute('data-moti-loading');
    document.documentElement.dataset.invitationReady = 'error';
    const main = document.createElement('main');
    main.className = 'moti-invitation-error';
    const heading = document.createElement('h1');
    heading.textContent = 'This invitation could not open';
    const detail = document.createElement('p');
    detail.textContent = 'Please check the published link or ask the couple for their invitation.';
    main.append(heading, detail);
    document.body.replaceChildren(main);
  }

  function safeLink(value) {
    return dateModel.safeUrl(value);
  }

  function media(value) {
    const source = oneLine(value);
    if (!source || /[\\\u0000-\u001f\u007f]/.test(source) || source.startsWith('//')) return '';
    try {
      const mapped = /^\/(?:uploads|api)\//.test(source)
        ? new URL(source.slice(1), templateBase)
        : new URL(source, document.baseURI);
      return !mapped.username && !mapped.password &&
        (mapped.protocol === 'https:' || mapped.protocol === 'http:' && mapped.origin === templateBase.origin) ? mapped.href : '';
    } catch (_) { return ''; }
  }

  function write(node, value, keepBlank = false) {
    if (!node) return;
    const next = text(value);
    const current = [...node.childNodes].map(child => child.nodeName === 'BR' ? '\n' : child.textContent).join('');
    if (current !== next) {
      const lines = next.split('\n');
      node.replaceChildren(...lines.flatMap((line, index) => index ? [document.createElement('br'), document.createTextNode(line)] : [document.createTextNode(line)]));
    }
    node.hidden = !keepBlank && !next;
  }

  function setTime(node, value, datetime) {
    write(node, value);
    if (datetime) node.dateTime = datetime;
    else node.removeAttribute('datetime');
  }

  function setLink(node, value, label, search = '', editing = false, actionable = true) {
    const href = safeLink(value) || (search ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(search) : '');
    write(node, label);
    node.hidden ||= !href && !editing;
    node.toggleAttribute('data-moti-inline-link', !actionable);
    if (href) node.href = href;
    else node.removeAttribute('href');
  }

  const repeats = [
    { container: $('.day-timeline'), seed: $('.day-event').cloneNode(true), id: entry => entry.item.id, rows: new Map() },
    { container: $('.stay-grid'), seed: $('.stay-card').cloneNode(true), id: item => item.id, rows: new Map() }
  ];
  function repeat(state, items, fill, extraKey = '') {
    const occurrences = new Map();
    const nextRows = new Map();
    for (const [index, item] of items.entries()) {
      const id = state.id(item);
      const occurrence = occurrences.get(id) || 0;
      occurrences.set(id, occurrence + 1);
      const key = JSON.stringify([id, occurrence]);
      const row = state.rows.get(key) || { node: state.seed.cloneNode(true) };
      const revision = JSON.stringify([item, index, extraKey]);
      if (revision !== row.revision) {
        fill(row.node, item, index);
        row.revision = revision;
      }
      nextRows.set(key, row);
    }
    const wanted = new Set([...nextRows.values()].map(row => row.node));
    for (const child of [...state.container.children]) if (!wanted.has(child)) child.remove();
    let next = state.container.firstElementChild;
    for (const { node } of nextRows.values()) {
      if (node !== next) state.container.insertBefore(node, next);
      next = node.nextElementSibling;
    }
    state.rows = nextRows;
  }

  function fillEvent(row, item, index) {
    const { date, time, name, desc, ceremony, id: key } = item;
    row.dataset.ceremony = ceremony || 'reception';
    const timeNode = $('.day-time', row);
    const instant = dateModel.dateTime(date, time, config.couple.timezone);
    const label = instant ? dateModel.formatInstant(instant, config.couple.timezone, { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase() : time;
    const timeValue = $('.day-time-value', timeNode);
    write(timeValue, label);
    timeNode.hidden = !date && !time;
    if (instant || date) timeNode.dateTime = instant?.toISOString() || date;
    else timeNode.removeAttribute('datetime');
    const dateNode = $('.day-date', timeNode);
    write(dateNode, dateModel.formatDay(date, { day: 'numeric', month: 'long' }));
    const title = $('h3', row);
    const description = $('.day-event-copy p', row);
    write(title, name);
    write(description, desc);
    title.dataset.eaEventName = String(index);
    title.dataset.eaEventIndex = String(index);
    title.dataset.eaEventId = key;
    for (const [node, field] of [[timeValue, 'time'], [dateNode, 'date'], [description, 'description']]) {
      node.dataset.eaEventField = field;
      node.dataset.eaEventIndex = String(index);
      node.dataset.eaEventKey = key;
    }
  }

  function hasStayContent(hotel) {
    return Boolean(hotel.name || hotel.area || hotel.address || hotel.note || hotel.mapsLink);
  }

  function fillStay(row, hotel, index, editing = false) {
    row.dataset.motiStayIndex = String(index);
    row.hidden = !(editing ? hasStayContent(hotel) : hotel.name);
    write($('h3', row), hotel.name);
    write($('.stay-details p', row), hotel.area);
    write($('address', row), hotel.address);
    write($('.stay-description', row), hotel.note);
    const link = $('a', row);
    setLink(link, hotel.mapsLink, hotel.linkLabel || 'View Hotel', '', editing, hotel.linkAction);
    if (!link.hidden) link.setAttribute('aria-label', link.textContent + ' ' + hotel.name);
  }

  const heading = $('#invitation-title', stage);
  const nameLayers = $$('[data-moti-cover-name]', heading);
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  function fitCover() {
    if (!config || stage.dataset.motiScene === 'opening') return;
    const card = stage.getBoundingClientRect();
    if (!card.width || !card.height) return;
    const origin = heading.getBoundingClientRect();
    const padding = Math.max(6, card.width * .025);
    const blessing = $('.blessing:not([hidden])', stage);
    const details = $('.wedding-date:not([hidden])', stage) || $('.venue:not([hidden])', stage);
    const templateTop = blessing ? blessing.getBoundingClientRect().bottom + padding : card.top + padding;
    const templateBottom = details ? details.getBoundingClientRect().top - padding : card.bottom - padding;
    const middle = card.top + card.height * model.coverNameAnchors['cover-separator'].y / 100;
    const separatorGap = card.height * .012;
    const hasCoverDetails = Boolean(blessing || details);

    for (const layer of nameLayers) {
      const key = layer.dataset.motiCoverName;
      const authored = config.coverNamePositions?.[key];
      const anchor = authored || model.coverNameAnchors[key];
      const x = card.left + card.width * anchor.x / 100;
      const y = card.top + card.height * anchor.y / 100;
      const property = '--moti-' + key;
      const place = (left, top) => {
        stage.style.setProperty(property + '-x', left - origin.left + 'px');
        stage.style.setProperty(property + '-y', top - origin.top + 'px');
      };
      place(x, y);
      stage.style.setProperty(property + '-scale', '1');
      if (layer.hidden || !layer.textContent.trim()) continue;

      const range = document.createRange();
      range.selectNodeContents(layer);
      const ink = range.getBoundingClientRect();
      const left = card.left + padding;
      const right = card.right - padding;
      const defaultTop = hasCoverDetails && key === 'cover-second-name' ? Math.max(templateTop, middle + separatorGap) : templateTop;
      const defaultBottom = hasCoverDetails && key === 'cover-first-name' ? Math.min(templateBottom, middle - separatorGap) : templateBottom;
      const useTemplateSpace = !authored && defaultBottom > defaultTop;
      const top = useTemplateSpace ? defaultTop : card.top + padding;
      const bottom = useTemplateSpace ? defaultBottom : card.bottom - padding;
      const height = useTemplateSpace ? Math.max(
        Math.min(card.height * .045, bottom - top),
        2 * Math.min(y - top, bottom - y)
      ) : bottom - top;
      // The template reserves room around its own anchors. A moved layer uses the whole card.
      const width = authored ? right - left : Math.min(right - left, card.width * .74);
      const scale = Math.min(1, width / Math.max(1, ink.width), height / Math.max(1, ink.height));
      stage.style.setProperty(property + '-scale', String(scale));
      place(
        clamp(x, left + (x - ink.left) * scale, right - (ink.right - x) * scale),
        clamp(y, top + (y - ink.top) * scale, bottom - (ink.bottom - y) * scale)
      );
    }
  }

  function apply(raw) {
    const previous = config;
    // Chapter navigation and photo retries reapply the already ordered view.
    if (raw !== config) config = model.forDisplay(raw);
    manualMusic = raw?.buttonActions?.music === true;
    const { couple, copy, invite, venue, story, rsvp, transport, closing, stay, gift, dress, presentation, buttonActions } = config;
    const enabled = section => model.isSectionEnabled(config, section);
    const layerText = slot => oneLine(presentation?.[slot]?.text);
    const customHeading = (value, defaultValue, slot) => layerText(slot) || (value && value !== defaultValue);
    const names = [couple.bride, couple.groom].filter(Boolean).join(' & ');
    const initials = [couple.bride, couple.groom].map(name => Array.from(name)[0] || '').filter(Boolean).join(' & ');
    const crystal = couple.crestInitials || initials;
    const [firstValue, separator, lastValue] = crystal.split(/(\s*&\s*)/, 3);
    const [first, last] = $$('.monogram > span', stage);
    write(first, firstValue);
    write(last, lastValue);
    write($('.monogram > i', stage), lastValue ? separator : '');
    const openButton = document.getElementById('open-invitation');
    openButton.setAttribute('aria-label', names ? 'Open the wedding invitation for ' + names : 'Open the wedding invitation');
    document.title = names ? names + ' · Wedding invitation' : 'Moti Jharokha · Wedding invitation';

    const presentationText = node => (window.EA_TEMPLATE_PRESENTATION_SLOTS?.getSlots(id) || []).some(slot =>
      slot.kind === 'text' && node.matches(slot.selector) && layerText(slot.id));
    for (const node of $$('[data-moti-bind]')) {
      const value = node.dataset.motiBind.split('.').reduce((part, key) => object(part) && Object.hasOwn(part, key) ? part[key] : undefined, config);
      write(node, value, presentationText(node));
    }
    const hasFamilyDetails = side => {
      const labelKey = side + 'Label';
      const label = oneLine(presentation?.['invitation-' + side + '-label']?.text ?? invite[labelKey]);
      const parents = oneLine(presentation?.['invitation-' + side + '-family']?.text ?? invite[side + 'Family']);
      return Boolean(parents || (label && label !== authorDefaults.invite[labelKey]));
    };
    const families = { bride: hasFamilyDetails('bride'), groom: hasFamilyDetails('groom') };
    const hasFamily = Boolean(families.bride || families.groom);
    const editingInvite = editingSection === 'invite';
    $('[data-moti-families]').hidden = !hasFamily && !editingInvite;
    for (const [side, family] of Object.entries(families)) {
      $('[data-moti-family="' + side + '"]').hidden = !family && !editingInvite;
    }
    // Keep authoring placeholders generic and leave guest invitations with only saved names.
    write($('.couple > span:first-child', stage), couple.bride || (preview ? 'Bride’s name' : ''));
    write($('.couple > span:last-child', stage), couple.groom || (preview ? 'Groom’s name' : ''));
    write($('.dress-seal > span'), dress.initials || initials.replace(/\s+/g, ''));
    write($('.closing-seal > span'), closing.initials || initials.replace(/\s+/g, ''));
    write($('.invitation-signature'), closing.signature || names);
    const wedding = dateModel.dateTime(couple.date, couple.time, couple.timezone);
    const countdown = $('[data-countdown]');
    countdown.dataset.countdownDate = wedding?.toISOString() || '';
    const weddingDay = enabled('date') && dateModel.validDay(couple.date) ? couple.date : '';
    const coverDate = copy.coverDateLabel || layerText('cover-date') || weddingDay.split('-').reverse().join('.');
    setTime($('.wedding-date', stage), coverDate, weddingDay);
    setTime($('#closing time'), fullDay(weddingDay), weddingDay);
    const coverVenue = $('.venue', stage);
    const venueName = copy.coverVenueLabel || layerText('cover-venue') || (enabled('venue') ? venue.name : '');
    const venueCity = copy.coverCityLabel || layerText('cover-city') || (enabled('venue') ? venue.city : '');
    write($('.venue-name', coverVenue), venueName);
    write($('.venue-city', coverVenue), venueCity);
    coverVenue.hidden = !venueName && !venueCity;

    const scratch = $('[data-scratch]');
    const photo = config.photos?.find(item => item.src);
    const requestedPhoto = media(photo?.src || (!preview && !publicRequest ? demoPortrait : ''));
    const photoSource = requestedPhoto === failedPhoto ? '' : requestedPhoto;
    const caption = text(photo?.caption);
    const storyInitials = story.initials || initials;
    scratch.dataset.scratchInitials = storyInitials;
    write($('.scratch-initials', scratch), storyInitials);
    portrait.alt = caption || (names ? 'Portrait of ' + names : 'Couple portrait');
    write($('[data-moti-photo-caption]'), photoSource ? caption : '');
    if ((portrait.getAttribute('src') ? portrait.src : '') !== photoSource) {
      if (photoSource) portrait.src = photoSource;
      else portrait.removeAttribute('src');
    }
    portrait.hidden = !photoSource;
    scratch.toggleAttribute('data-has-portrait', Boolean(photoSource));
    const storyKey = JSON.stringify([photoSource, storyInitials]);
    if (storyKey !== currentStory) {
      currentStory = storyKey;
      const photoChanged = previousPhoto !== photoSource;
      previousPhoto = photoSource;
      document.dispatchEvent(new CustomEvent('everafter:moti-story-updated', { detail: { hasPortrait: Boolean(photoSource), photoChanged } }));
    }

    setLink($('#venue a.invitation-button'), venue.mapsLink, venue.directionsLabel || 'Get Directions',
      [venue.name, venue.address, venue.city].filter(Boolean).join(', '), editingSection === 'venue', buttonActions.directions);
    const venueArtwork = $('.location-art img');
    venueArtwork.alt = venue.illustrationCaption ? '' : 'Wedding venue illustration';
    setLink($('#transportation a.invitation-button'), transport.mapsLink, transport.linkLabel || 'View Map', '', editingSection === 'transport', buttonActions.transport);
    const events = config.events.map((item, sourceIndex) => ({ item, sourceIndex })).filter(({ item }) =>
      item.name || editingSection === 'events' && (item.date || item.time || item.desc));
    repeat(repeats[0], events, (row, { item, sourceIndex }) => fillEvent(row, item, sourceIndex), couple.timezone);
    const stays = stay.items;
    const editingStay = editingSection === 'stay';
    repeat(repeats[1], stays, (row, item, index) => fillStay(row, item, index, editingStay), editingStay);
    const giftNote = $('.gift-details');
    giftNote.hidden = !gift.note && editingSection !== 'gift';
    if (!buttonActions.gift) giftNote.open = true;
    else if (previous?.buttonActions.gift === false) giftNote.open = false;
    else if (editingSection === 'gift' && gift.note !== previousGiftNote) giftNote.open = Boolean(gift.note);
    previousGiftNote = gift.note;
    const giftTrigger = $('summary', giftNote);
    write(giftTrigger, gift.label || 'Gift Note');
    giftTrigger.hidden = !buttonActions.gift;
    setTime($('#rsvp time'), fullDay(rsvp.deadline), rsvp.deadline);
    $('[data-moti-deadline]').hidden = !rsvp.deadline;

    const sectionContent = {
      invite: invite.text || layerText('invitation-message') || hasFamily ||
        customHeading(invite.heading, authorDefaults.invite.heading, 'invitation-heading'),
      date: Boolean(wedding),
      story: photoSource || story.text || story.ending ||
        customHeading(story.heading, authorDefaults.story.heading, 'portrait-heading'),
      venue: venue.name || venue.city || venue.address || venue.note || venue.illustrationCaption || venue.mapsLink ||
        presentation?.['venue-art']?.image || customHeading(venue.heading, authorDefaults.venue.heading, 'location-heading'),
      events: events.length || copy.eventsIntro || layerText('celebrations-intro') ||
        customHeading(copy.eventsHeading, authorDefaults.copy.eventsHeading, 'celebrations-heading'),
      dress: dress.subtitle || dress.text || dress.initials || presentation?.['dress-art']?.image ||
        customHeading(dress.heading, authorDefaults.dress.heading, 'dress-heading'),
      transport: transport.arrival || transport.departures || transport.mapsLink || presentation?.['transport-art']?.image ||
        customHeading(transport.heading, authorDefaults.transport.heading, 'transport-heading'),
      stay: stays.some(item => item.name) || stay.intro ||
        customHeading(stay.heading, authorDefaults.stay.heading, 'stay-heading'),
      gift: gift.intro || gift.note || customHeading(gift.heading, authorDefaults.gift.heading, 'gift-heading'),
      rsvp: true,
      closing: closing.line || closing.signature || closing.salutation || closing.initials
    };
    for (const [section, hasContent] of Object.entries(sectionContent)) {
      $(sectionNodes[section]).hidden = !enabled(section) || !(hasContent || editingSection === section);
    }
    const rsvpTrigger = $('[data-rsvp-open]');
    if ($('#rsvp').hidden) {
      rsvpTrigger.setAttribute('aria-expanded', 'false');
      $('[data-rsvp-card]').hidden = true;
    }
    write($('[data-rsvp-open-label]', rsvpTrigger), rsvp.openLabel || 'Open RSVP');
    write($('[data-rsvp-close-label]', rsvpTrigger), rsvp.closeLabel || 'Close RSVP');
    write($('.rsvp-submit'), rsvp.submitLabel || 'Send RSVP');

    if (!enabled('opening') || !buttonActions.opening) window.MotiOpening?.finish();
    else if (editingSection === 'opening' && previous?.buttonActions.opening === false) window.MotiOpening?.reset();
    const musicControl = $('#music-control');
    window.EAMusic?.configure(config, {
      templateId: id, autoplay: !manualMusic, control: musicControl,
      onState: playing => musicControl.toggleAttribute('data-muted', !playing)
    });
    document.dispatchEvent(new CustomEvent('everafter:moti-content-updated'));
    document.dispatchEvent(new CustomEvent('apology:config', { detail: config }));
    if (editingSection === 'story' && previous && photoSource &&
      caption !== text(previous.photos.find(item => item.src)?.caption)) {
      window.EverafterRevealLayer?.($('[data-moti-photo-caption]'));
    }
    if (editingSection === 'rsvp' && previous) {
      const controls = { openLabel: '[data-rsvp-open-label]', closeLabel: '[data-rsvp-close-label]', submitLabel: '.rsvp-submit' };
      const changed = Object.keys(controls).find(key => previous.rsvp[key] !== rsvp[key]);
      if (changed) window.EverafterRevealLayer?.($(controls[changed]));
    }
    focusPreviewSection();
  }

  function readDraft() {
    if (draftKey?.startsWith(model.key + ':draft:') && draftKey.length < 500) {
      for (const name of ['sessionStorage', 'localStorage']) {
        try {
          const saved = JSON.parse(window[name].getItem(draftKey) || 'null');
          if (object(saved)) return saved;
        } catch (_) { /* The parent preview channel can still supply the draft. */ }
      }
    }
    return model.createAuthorDraft();
  }

  const notify = type => {
    if (preview && parent !== window && location.origin !== 'null') {
      parent.postMessage({ type: 'everafter:keepsake-' + type, templateId: id }, location.origin);
    }
  };

  function showSection(section) {
    const next = previewSection(section);
    if (!next) return;
    if (next !== editingSection) {
      editingSection = next;
      focusedSection = '';
      apply(config);
    } else focusPreviewSection();
  }

  function focusPreviewSection() {
    if (!editingSection || focusedSection === editingSection || !window.MotiOpening) return;
    // Keep the builder's whole-preview scroll restoration from overriding this section.
    const section = editingSection;
    document.documentElement.dataset.editorPreviewSection = section;
    const node = $(sectionNodes[section]);
    if (node.hidden) return;
    focusedSection = section;
    if (section === 'opening' && model.isSectionEnabled(config, 'opening') && config.buttonActions.opening) window.MotiOpening.reset();
    else window.MotiOpening.finish();
    requestAnimationFrame(() => {
      if (editingSection === section && !node.hidden && !node.closest('[hidden]')) {
        node.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    });
  }

  try {
    if (!model) {
      if (publicRequest || preview) showError();
      return; // The independent opening demo can still run with its original sample.
    }
    if (publicRequest) {
      project = window.EA_PUBLIC_PROJECT;
      if (!object(project) || !project.id || project.template_id !== id || project.status !== 'published') throw new Error('Missing published invitation.');
      const saved = typeof project.config === 'string' ? JSON.parse(project.config) : project.config;
      if (model.validate(saved, { required: true }).length) throw new Error('Published invitation is invalid.');
      apply(saved);
    } else apply(preview ? readDraft() : model.defaults);
  } catch (_) {
    showError();
    return;
  }

  window.MotiInvitation = Object.freeze({
    get projectId() { return project?.id || ''; },
    get rsvp() { return config.rsvp; },
    get buttonActions() { return config.buttonActions; },
    get logos() { return config.logos; },
    get manualMusic() { return manualMusic; },
    get skipIntro() { return staticPreview || !model.isSectionEnabled(config, 'opening') || !config.buttonActions.opening || preview && params.get('intro') !== '1'; },
    editorPreview: preview,
    silent: staticPreview || preview,
    rsvpUrl: project ? new URL('api/rsvp/' + encodeURIComponent(project.id), templateBase).href : ''
  });
  portrait.addEventListener('error', () => {
    if (!previousPhoto || portrait.src !== previousPhoto) return;
    failedPhoto = previousPhoto;
    apply(config);
  });
  let coverFitFrame;
  const scheduleCoverFit = () => {
    if (coverFitFrame) return;
    coverFitFrame = requestAnimationFrame(() => {
      coverFitFrame = undefined;
      fitCover();
    });
  };
  const coverFitObserver = new MutationObserver(scheduleCoverFit);
  coverFitObserver.observe($('#invitation-copy', stage), {
    attributes: true, attributeFilter: ['style', 'hidden'], characterData: true, childList: true, subtree: true
  });
  coverFitObserver.observe(stage, { attributes: true, attributeFilter: ['data-moti-scene'] });
  document.addEventListener('apology:config', scheduleCoverFit);
  window.addEventListener('resize', scheduleCoverFit, { passive: true });
  scheduleCoverFit();
  document.fonts?.ready.then(scheduleCoverFit);
  document.fonts?.addEventListener?.('loadingdone', scheduleCoverFit);
  window.addEventListener('message', event => {
    if (!preview || parent === window || event.source !== parent || event.origin !== location.origin || location.origin === 'null') return;
    const data = event.data;
    if (data?.templateId !== id) return;
    if (data.type === 'everafter:keepsake-config' && draftKey?.startsWith(model.key + ':draft:') && data.draftKey === draftKey) {
      if (!object(data.config)) return;
      apply(data.config);
      notify('rendered');
    }
    if (data.type === 'everafter:keepsake-section') showSection(data.sectionId || data.section);
  });
  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.removeAttribute('data-moti-loading');
    document.documentElement.dataset.invitationReady = 'true';
    if (preview && params.has('previewSection')) showSection(params.get('previewSection'));
    document.dispatchEvent(new CustomEvent('apology:config', { detail: config }));
    if (publicRequest) window.EA_PUBLIC_RENDER_READY?.();
    notify('ready');
    notify('rendered');
  });
})();
