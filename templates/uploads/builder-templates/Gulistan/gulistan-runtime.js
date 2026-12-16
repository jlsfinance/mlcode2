/* Apply saved invitation data. The scene scripts own the opening and guest motion. */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const M = window.WeddingKeepsakeModel;
  const model = M?.models.gulistan;
  const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const publicRequest = params.has('public') || Object.hasOwn(window, 'EA_PUBLIC_PROJECT');
  const builder = !publicRequest && params.has('builder');
  const demo = !publicRequest && !builder && (params.get('demo') === '1' || params.has('cardPreview'));
  const project = window.EA_PUBLIC_PROJECT;
  const draftKey = params.get('draftKey');
  const editorSection = params.get('editorSection');
  const initialSection = (editorSection === 'selected-element' ? null : editorSection) || params.get('previewSection');
  const root = document.documentElement;
  if (root.dataset.invitationReady === 'error') return;

  const base = new URL(document.baseURI);
  const apiRoot = String(window.API_BASE || '/wedding-invitations').replace(/\/$/, '');
  const pathParts = base.pathname.split('/');
  const uploads = pathParts.indexOf('uploads');
  const productRoot = uploads < 0 ? apiRoot : pathParts.slice(0, uploads).join('/');
  const form = $('#reply-form');
  const replyStatus = $('#reply-status');
  const eventPath = $('.celebration-path');
  const originals = new Map($$('.ceremony-stop', eventPath).map(scene => [$('[data-ceremony]', scene).dataset.ceremony, scene.cloneNode(true)]));
  $$('.ceremony-stop', eventPath).forEach(scene => scene.remove());
  const activeScenes = new Map();
  const events = new Map();
  const photoCards = $$('[data-gulistan-photo]');
  let config, photoIndices = [], projectId = '', readySent = false;
  let sending = false, submitted = false, lastReply = '', submissionKey = '';

  const enabled = id => model.isSectionEnabled(config, id);
  const shortDay = day => M.formatDay(day, { day: 'numeric', month: 'long', year: 'numeric' });
  const fullDay = day => M.formatDay(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const clock = (day, time) => M.dateTime(day, time, config.couple.timezone);
  const names = () => [config.couple.bride, config.couple.groom].filter(Boolean).join(' & ');
  const shouldSkipOpening = () => !enabled('opening') || params.has('cardPreview') || params.has('staticPreview') ||
    (builder && initialSection !== 'opening' && params.get('intro') !== '1');

  function setText(element, value) {
    const wording = String(value ?? '');
    if (element.textContent !== wording) element.textContent = wording;
  }

  function setImage(image, src) {
    if (!src) image.removeAttribute('src');
    else if (src !== image.getAttribute('src')) image.src = src;
  }

  function element(tag, text) {
    const result = document.createElement(tag);
    if (text) result.textContent = text;
    return result;
  }

  function mediaUrl(value) {
    if (!M.image(value)) return '';
    try {
      const source = /^\/(?:uploads|api)\//.test(value) ? (window.EA_APP?.path?.(value) ?? productRoot + value) : value;
      const url = new URL(source, base);
      return url.origin === base.origin || url.protocol === 'https:' ? url.href : '';
    } catch (_) { return ''; }
  }

  function mapUrl(explicit, place) {
    return M.safeUrl(explicit) || (place ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place) : '');
  }

  function setMap(link, url) {
    link.hidden = !url;
    if (url) link.href = url;
    else link.removeAttribute('href');
  }

  function timeLabel(day, time) {
    const value = clock(day || config.couple.date, time);
    return value ? M.formatInstant(value, config.couple.timezone, { hour: 'numeric', minute: '2-digit', hour12: true }) : time;
  }

  function readSaved() {
    if (draftKey?.startsWith(model.key + ':draft:') && draftKey.length < 501) {
      for (const storage of ['sessionStorage', 'localStorage']) {
        try {
          const saved = JSON.parse(window[storage].getItem(draftKey) || 'null');
          if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
        } catch (_) { /* The preview also supports storage-disabled browsing. */ }
      }
    }
    return model.createAuthorDraft();
  }

  function fillEvent(scene, seed, event, index) {
    const identifier = 'occasion-' + event.id.replace(/[^a-z0-9_-]/gi, '-') + '-' + index;
    const titleId = identifier + '-title', detailsId = identifier + '-details';
    scene.id = identifier;
    scene.dataset.eventId = event.id;
    scene.setAttribute('aria-labelledby', titleId);
    const title = $('[data-ea-event-name]', scene);
    title.id = titleId;
    title.dataset.eaEventName = String(index);
    title.dataset.eaEventId = event.id;
    $('.scroll-content', scene).id = detailsId;
    const button = $('.scroll-open', scene);
    button.setAttribute('aria-label', 'Unroll ' + event.name + ' invitation');
    button.setAttribute('aria-controls', detailsId);
    for (const field of $$('[data-ea-event-field]', scene)) {
      field.dataset.eaEventKey = event.id;
      field.dataset.eaEventIndex = String(index);
    }
    const values = {
      name: event.name, doorLabel: event.fieldStyles?.doorLabel?.text ?? event.name,
      date: fullDay(event.date), time: event.timeWording || timeLabel(event.date, event.time), venue: event.venue,
      description: event.desc, dress: event.dress
    };
    for (const [key, value] of Object.entries(values)) {
      const field = $('[data-ea-event-field="' + key + '"]', scene);
      setText(field, value);
      // Preserve the demo's short original scroll while keeping dress previews and paid wording editable.
      field.hidden = !value || (key === 'dress' && demo && enabled('details'));
    }
    $('.scroll-when', scene).hidden = !values.date && !values.time;
    const day = $('[data-ea-event-field="date"]', scene);
    if (M.validDay(event.date)) day.dateTime = event.date;
    else day.removeAttribute('datetime');
    const picture = $('[data-ea-event-field="photo"]', scene);
    const motif = $('[data-ea-event-field="photo"]', seed);
    const source = mediaUrl(event.image);
    setImage(picture, source || motif.getAttribute('src'));
    picture.alt = source ? event.name + ' photograph' : motif.alt.replace('Inayah and Rayyan', 'The wedding couple');
    picture.classList.toggle('custom-ceremony-photo', Boolean(source));

    const calendar = $('[data-calendar]', scene);
    calendar.dataset.calendar = event.id;
    calendar.hidden = !M.validDay(event.date);
    setText(calendar, event.fieldStyles?.calendarLabel?.text ?? 'Save ' + event.name);
    const map = $('[data-ea-event-field="mapLabel"]', scene);
    setText(map, event.fieldStyles?.mapLabel?.text ?? 'Directions');
    setMap(map, mapUrl(event.mapsLink, event.venue));
    $('.scroll-actions', scene).hidden = calendar.hidden && map.hidden;
  }

  function syncEvents() {
    const replyNames = globalThis.EA_RSVP_EVENTS?.labels(config.events);
    const attendance = $('#reply-event-choices');
    const checked = new Set($$('input:checked', attendance).map(input => input.dataset.eventId));
    const nav = $('#guide nav');
    const anchor = $('#guide a[href="#celebrations"]');
    $$('[data-gulistan-event-link]', nav).forEach(link => link.remove());
    attendance.replaceChildren();
    const next = new Map();
    events.clear();
    if (enabled('events')) {
      for (const [index, event] of config.events.entries()) {
        if (!event.name) continue;
        const ceremony = originals.has(event.ceremony) ? event.ceremony : 'nikah';
        const seed = originals.get(ceremony);
        const existing = activeScenes.get(event.id);
        const scene = existing?.dataset.gulistanCeremony === ceremony ? existing : seed.cloneNode(true);
        scene.dataset.gulistanCeremony = ceremony;
        fillEvent(scene, seed, event, index);
        const position = eventPath.children[next.size];
        if (scene !== position) eventPath.insertBefore(scene, position || null);
        next.set(event.id, scene);
        events.set(event.id, event);

        const link = element('a', event.name);
        link.href = '#' + scene.id;
        link.dataset.gulistanEventLink = event.id;
        nav.insertBefore(link, $('#guide a[href="#memories"]'));
        const choice = element('input');
        choice.type = 'checkbox'; choice.name = 'events'; choice.value = replyNames?.[index] || event.name;
        choice.dataset.eventId = event.id; choice.checked = checked.has(event.id);
        const label = element('label');
        label.append(choice, element('span', choice.value));
        attendance.append(label);
      }
    }
    for (const [id, scene] of activeScenes) if (next.get(id) !== scene) scene.remove();
    activeScenes.clear();
    for (const [id, scene] of next) activeScenes.set(id, scene);
    $('#celebrations').hidden = !next.size;
    $('#reply-events').hidden = !next.size;
    anchor.hidden = !next.size;
  }

  function syncGallery() {
    photoIndices = [];
    for (const [index, picture] of photoCards.entries()) {
      const photo = config.photos[index];
      const source = enabled('photos') ? mediaUrl(photo?.src) : '';
      if (source) photoIndices.push(index);
      setImage(picture, source);
      picture.alt = photo?.caption || 'Wedding photograph ' + (index + 1);
      setText($('[data-gulistan-caption="' + index + '"]'), photo?.caption);
      $('[data-gallery-choice="' + index + '"]').hidden = !source;
    }
    $('#memories').hidden = !photoIndices.length;
    $('.postcard-choices').hidden = photoIndices.length < 2;
    $('#gallery-gesture').hidden = photoIndices.length < 2;
  }

  function fillBinding(target, value) {
    const head = $('[data-gulistan-split="head"]', target);
    if (head) {
      const match = value?.match(/^(.*?)(\n+| (?=tomorrows\.\s*$|Stay for the stories\.\s*$|Pavilion\s*$))(.+)$/is);
      const tail = $('[data-gulistan-split="tail"]', target);
      const br = $('br', target);
      // Preserve the original separator for word-range offsets. The section
      // animation replaces its line break with two independent masks.
      const keepBreak = br && !target.closest('.section-heading') && match?.[2] === '\n';
      setText(head, match ? match[1] + (keepBreak ? '' : match[2]) : value);
      setText(tail, match?.[3]);
      if (br) {
        br.hidden = !match;
        if (keepBreak) br.removeAttribute('aria-hidden');
        else br.setAttribute('aria-hidden', 'true');
      }
      // The native controller wraps both parts in their own line mask on startup.
      (tail.closest('.title-line') || tail).hidden = !match;
    } else setText(target, value);
    target.hidden = value == null || value === '';
  }

  function apply(source) {
    config = model.forDisplay(source);
    syncEvents();
    syncGallery();
    const { bride, groom, date } = config.couple;
    const weddingDay = enabled('date') ? date : '';
    const city = enabled('venue') ? config.venue.city : '';
    const place = [M.formatDay(weddingDay, { weekday: 'long' }), city].filter(Boolean).join(' · ');
    const monthAndYear = M.formatDay(weddingDay, { month: 'long', year: 'numeric' });
    const deadline = shortDay(config.rsvp.deadline);
    const data = {
      ...config,
      venue: { ...config.venue, address: config.venue.address || city },
      details: { ...config.details, family: config.presentation?.['venue-family-note']?.text ??
        (demo ? 'The Rahman and Mirza families look forward to welcoming you.' : '') },
      date: {
        day: M.formatDay(weddingDay, { day: 'numeric' }), month: M.formatDay(weddingDay, { month: 'long' }),
        year: M.formatDay(weddingDay, { year: 'numeric' }), monthAndYear: monthAndYear.toUpperCase(), place,
        upperPlace: [place.toUpperCase(), config.couple.timeWording].filter(Boolean).join(' · '), celebrations: [monthAndYear, city].filter(Boolean).join(' · ').toUpperCase(),
        farewell: weddingDay && weddingDay.split('-').reverse().join(' · ')
      },
      rsvp: { ...config.rsvp, formattedDeadline: deadline ? 'Please reply by ' + deadline : '' }
    };
    for (const target of $$('[data-gulistan-bind]')) {
      fillBinding(target, target.dataset.gulistanBind.split('.').reduce((obj, key) => obj?.[key], data));
    }
    for (const join of $$('[data-name-join]')) join.hidden = !bride || !groom;
    for (const role of $$('[data-gulistan-family]')) role.hidden = !config.invite[role.dataset.gulistanFamily + 'Family'];
    const sections = {
      invitation: enabled('invite'), promise: enabled('story'), 'our-date': enabled('date') && (builder || !!date),
      venue: enabled('venue'), reply: enabled('rsvp'), 'with-love': enabled('closing')
    };
    for (const [id, show] of Object.entries(sections)) document.getElementById(id).hidden = !show;
    $('.hero-date').hidden = !weddingDay && !city;
    $('.countdown').hidden = !clock(date, config.couple.time);
    $('[data-calendar="wedding"]').hidden = !M.validDay(date);
    $('.sample-notice').hidden = !demo;
    for (const button of $$('.replay')) button.hidden = !enabled('opening');
    const map = mapUrl(config.venue.mapsLink, [config.venue.name, config.venue.address, city].filter(Boolean).join(', '));
    setMap($('#venue-map'), map);
    $('[data-gulistan-bind="details.arrival"]').hidden = !enabled('details') || !config.details.arrival;
    $('.arrival-note').hidden = !map && !config.venue.note;
    const notes = $$('[data-gulistan-detail]');
    for (const note of notes) note.hidden = !enabled('details') || !data.details[note.dataset.gulistanDetail];
    $('.guest-notes').hidden = notes.every(note => note.hidden);
    const guide = $('#attire');
    const hasGuide = window.EAGuestGuide.sync(guide, enabled('venue') ? data.venue : null);
    guide.hidden = !enabled('details') || (!builder && !hasGuide);
    setText($('.preview-notice'), publicRequest ? 'Your reply goes privately to the couple.' : 'Preview only. This reply is not sent to the couple.');
    setText($('.reply-save'), config.presentation?.['rsvp-submit']?.text ?? (publicRequest ? 'Send my reply' : 'Preview reply'));

    for (const link of $$('#guide nav a[href^="#"]')) link.hidden = document.getElementById(link.hash.slice(1))?.hidden !== false;
    const firstChapter = $$('#journey > .chapter').find(chapter => !chapter.hidden && chapter.id !== 'beginning');
    $('#discover').hidden = !firstChapter;
    $('#discover').href = firstChapter ? '#' + firstChapter.id : '#beginning';
    $('.skip-link').href = $('#discover').getAttribute('href');
    const label = names() ? 'Wedding invitation for ' + names() : 'Wedding invitation';
    $('#beginning').setAttribute('aria-label', label);
    $('meta[name="description"]').content = label;
    document.title = [names(), 'Gulistan'].filter(Boolean).join(' — ');
    window.EAMusic?.configure(config, { templateId: 'gulistan' });
    syncAttendance();
    refreshArtwork();
    document.dispatchEvent(new Event('gulistan:configuration'));
  }

  function syncAttendance() {
    const decline = form.elements.attendance.value === 'no';
    $('#guest-count').disabled = decline;
    $('#reply-events').disabled = decline;
  }

  async function reply(event) {
    event.preventDefault();
    if (sending || submitted || !enabled('rsvp') || !form.reportValidity()) return;
    const guest_name = $('#guest-name').value.trim();
    if (!guest_name) {
      $('#guest-name').setCustomValidity('Please enter your name.');
      $('#guest-name').reportValidity();
      return;
    }
    if (!projectId) {
      setText(replyStatus, 'Preview only. No reply has been sent to the couple.');
      return;
    }
    const response = form.elements.attendance.value;
    const payload = {
      guest_name, response, headcount: response === 'yes' ? Number($('#guest-count').value) : 0,
      message: $('#guest-note').value.trim(), events: response === 'yes' ? $$('#reply-event-choices input:checked').map(input => input.value) : []
    };
    const encoded = JSON.stringify(payload);
    if (encoded !== lastReply || !submissionKey) {
      lastReply = encoded;
      submissionKey = crypto.randomUUID?.() || 'gulistan-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    }
    const button = $('.reply-save');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    sending = true;
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    setText(replyStatus, 'Sending your reply…');
    try {
      const reply = await fetch(new URL(apiRoot + '/api/rsvp/' + encodeURIComponent(projectId), base.origin), {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionKey },
        body: JSON.stringify({ ...payload, submission_key: submissionKey }), signal: controller.signal
      });
      if (!reply.ok || (await reply.json()).ok !== true) throw new Error('Reply was not confirmed');
      submitted = true;
      form.classList.add('reply-saved');
      setText(replyStatus, 'Thank you. Your reply was sent to the couple.');
    } catch (_) {
      setText(replyStatus, 'We could not confirm your reply. Check your connection and try again.');
    } finally {
      clearTimeout(timer);
      sending = false;
      button.disabled = submitted;
      form.removeAttribute('aria-busy');
    }
  }

  const icsValue = value => String(value || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[;,]/g, '\\$&');
  const stamp = date => date.toISOString().replace(/[:-]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const dayStamp = date => date.replace(/-/g, '');
  const encoder = new TextEncoder();

  function foldLine(value) {
    const lines = [];
    let line = '', bytes = 0;
    for (const character of value) {
      const size = encoder.encode(character).length;
      if (bytes + size > 75) { lines.push(line); line = ' '; bytes = 1; }
      line += character;
      bytes += size;
    }
    return [...lines, line].join('\r\n');
  }

  function downloadCalendar(key) {
    const event = key === 'wedding' ? {
      name: 'Wedding', date: config.couple.date, time: config.couple.time,
      venue: enabled('venue') ? [config.venue.name, config.venue.address, config.venue.city].filter(Boolean).join(', ') : ''
    } : events.get(key);
    if (!event || !M.validDay(event.date) || (key === 'wedding' && !enabled('date'))) return;
    const start = clock(event.date, event.time);
    const nextDay = new Date(event.date + 'T12:00:00Z');
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    const when = start ? ['DTSTART:' + stamp(start), 'DTEND:' + stamp(new Date(+start + 3600000))] :
      ['DTSTART;VALUE=DATE:' + dayStamp(event.date), 'DTEND;VALUE=DATE:' + dayStamp(nextDay.toISOString().slice(0, 10))];
    const uid = [projectId || 'gulistan-preview', key, event.date].join('-').replace(/[^a-z0-9._-]/gi, '-');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Gulistan//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:' + uid + '@everafter', 'DTSTAMP:' + stamp(new Date()), ...when,
      'SUMMARY:' + icsValue([names(), event.name].filter(Boolean).join(' · ')), 'LOCATION:' + icsValue(event.venue),
      'DESCRIPTION:' + icsValue(event.desc), 'END:VEVENT', 'END:VCALENDAR', ''];
    const url = URL.createObjectURL(new Blob([lines.map(foldLine).join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    const link = element('a');
    link.href = url; link.download = 'gulistan-' + key.replace(/[^a-z0-9_-]/gi, '-') + '.ics';
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    setText($('#announcement'), event.name + ' calendar file downloaded.');
  }

  function refreshArtwork() {
    for (const image of $$('[data-gulistan-art]')) {
      const key = '--gulistan-' + image.dataset.gulistanArt;
      const owner = image.closest('.ambient-artwork') ? root : image.parentElement;
      owner.style.setProperty(key, 'url(' + JSON.stringify(image.src) + ')');
      if (image.style.objectPosition) owner.style.setProperty(key + '-position', image.style.objectPosition);
      else owner.style.removeProperty(key + '-position');
    }
    $('#opening-film').poster = $('[data-gulistan-art="opening-poster"]').src;
    document.dispatchEvent(new Event('gulistan:artwork'));
  }

  function ready() {
    if (root.dataset.invitationReady === 'error') return;
    if (!window.GulistanScenes) { fail(); return; }
    root.dataset.invitationReady = 'gulistan';
    root.classList.remove('gulistan-loading');
    if (builder) document.body.dataset.gulistanBuilder = '';
    if (!readySent && publicRequest) window.EA_PUBLIC_RENDER_READY?.();
    if (builder && window.parent !== window) {
      const types = readySent ? ['everafter:keepsake-rendered'] : ['everafter:keepsake-ready', 'everafter:keepsake-rendered'];
      for (const type of types) window.parent.postMessage({ type, templateId: model.id, draftKey }, base.origin);
    }
    readySent = true;
  }

  function fail() {
    root.dataset.invitationReady = 'error';
    root.classList.remove('gulistan-loading');
    document.body.classList.remove('opening-locked');
    const message = $('.gulistan-boot-status') || element('p');
    setText(message, 'This invitation could not open. Check the link with the couple.');
    message.setAttribute('role', 'alert');
    document.body.replaceChildren(message);
    window.EA_PUBLIC_RENDER_FAILED?.();
  }

  function watchContentLayout() {
    const opening = $('#opening'), brand = $('.opening-brand'), openingNames = $('.opening-names');
    const hero = $('#beginning'), heroNames = $('#hero-heading');
    const heroControls = [$('.hero-date'), $('#discover')];
    const stage = $('#gallery-stage'), postcard = $('#postcard');
    const venue = $('.venue-image'), venueTitle = $('.venue-title');
    let frame = 0;

    function fit() {
      frame = 0;
      if (!opening.hidden) {
        opening.classList.remove('long-copy');
        const instruction = $('.opening-instruction');
        const crowded = brand.offsetTop + brand.offsetHeight + 8 > instruction.offsetTop;
        opening.classList.toggle('long-copy', crowded || openingNames.offsetHeight > Math.min(96, innerHeight * .22));
      }

      hero.classList.remove('long-copy');
      const firstControl = Math.min(hero.clientHeight, ...heroControls.filter(node => !node.hidden).map(node => node.offsetTop));
      hero.classList.toggle('long-copy', heroNames.offsetTop + heroNames.offsetHeight + 14 > firstControl);

      stage.classList.remove('long-copy');
      const caption = $('#gallery-caption');
      stage.classList.toggle('long-copy', Boolean(caption?.offsetHeight && caption.offsetTop + caption.offsetHeight + 10 > postcard.clientHeight));

      venue.classList.remove('long-copy');
      venue.classList.toggle('long-copy', venueTitle.offsetHeight + 88 > venue.clientHeight);
      document.dispatchEvent(new Event('gulistan:layout'));
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(fit);
    }

    const observers = new MutationObserver(schedule);
    for (const part of [brand, heroNames, ...heroControls, postcard, venueTitle]) {
      observers.observe(part, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'hidden'] });
    }
    observers.observe(opening, { attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', schedule);
    document.addEventListener('gulistan:configuration', schedule);
    document.fonts?.ready.then(schedule);
    document.fonts?.addEventListener('loadingdone', schedule);
    fit();
  }

  try {
    if (!model) throw new Error('Template model unavailable');
    if (publicRequest) {
      if (!project?.id || project.status !== 'published' || project.template_id !== model.id) throw new Error('Invalid guest project');
      const saved = typeof project.config === 'string' ? JSON.parse(project.config) : project.config;
      if (model.validate(saved, { required: true }).length) throw new Error('Invalid published template data');
      projectId = project.id;
      apply(saved);
    } else apply(demo ? model.create() : readSaved());
  } catch (_) {
    fail();
    return;
  }

  form.addEventListener('change', syncAttendance);
  form.addEventListener('submit', reply);
  $('#guest-name').addEventListener('input', () => $('#guest-name').setCustomValidity(''));
  document.addEventListener('click', event => {
    const calendar = event.target.closest('button[data-calendar]');
    if (calendar && !calendar.hidden) downloadCalendar(calendar.dataset.calendar);
  });
  new MutationObserver(records => {
    if (records.some(({ target }) => target.matches('[data-gulistan-art]'))) refreshArtwork();
  }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['src', 'style'] });
  window.addEventListener('message', event => {
    if (!builder || event.source !== parent || event.origin !== base.origin || event.data?.templateId !== model.id) return;
    if (event.data.type === 'everafter:keepsake-config' && draftKey && event.data.draftKey === draftKey &&
        event.data.config && typeof event.data.config === 'object') {
      apply(event.data.config);
      requestAnimationFrame(ready);
    }
    if (event.data.type === 'everafter:keepsake-section') window.GulistanScenes?.showSection(event.data.section || event.data.sectionId);
  });
  document.addEventListener('DOMContentLoaded', () => {
    if (root.dataset.invitationReady === 'error') return;
    watchContentLayout();
    requestAnimationFrame(() => requestAnimationFrame(ready));
  }, { once: true });

  window.GulistanTemplate = Object.freeze({
    params, builder, initialSection, shouldSkipOpening, openingEnabled: () => enabled('opening'),
    photoIndices: () => photoIndices.slice(), weddingDate: () => clock(config.couple.date, config.couple.time),
    dateAnnouncement: () => [fullDay(config.couple.date), config.couple.timeWording || timeLabel(config.couple.date, config.couple.time),
      enabled('venue') ? config.venue.city : ''].filter(Boolean).join(' · '),
    sectionTarget(id) {
      const target = model.sections.find(section => section.id === id)?.target;
      return target ? document.getElementById(target) : null;
    }
  });
})();
