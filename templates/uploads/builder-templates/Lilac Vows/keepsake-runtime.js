/* SaaS bridge; the original template owns artwork and motion. Keep sibling copies identical. */
(function (root) {
  'use strict';
  const M = root.WeddingKeepsakeModel;
  let staticMode = false;
  const stillPreference = Object.freeze({ matches: true, addEventListener() {}, removeEventListener() {} });
  const motionPreference = () => staticMode ? stillPreference : root.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (selector, scope = document) => scope?.querySelector(selector);
  const $$ = (selector, scope = document) => scope ? [...scope.querySelectorAll(selector)] : [];
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const text = value => typeof value === 'string' ? value : '';
  function set(selector, value, scope = document) {
    $$(selector, scope).forEach(node => { const next = text(value); if (node.textContent !== next) { if (!root.WovenDateMotion?.update(node, next)) node.textContent = next; } });
  }
  function element(tag, className, value) { const node = document.createElement(tag); node.className = className || ''; if (value !== undefined) node.textContent = value; return node; }
  function visible(selector, show) { $$(selector).forEach(node => { node.hidden = !show; }); }
  function link(node, url) { if (!node) return; node.hidden = !url; if (url) { node.href = url; node.target = '_blank'; node.rel = 'noopener noreferrer'; } else node.removeAttribute('href'); }
  const map = (url, address) => M.safeUrl(url) || (address.trim() ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address) : '');
  const longDay = day => M.formatDay(day, { day: 'numeric', month: 'long', year: 'numeric' });
  function mount(templateId) {
    if (!M?.models[templateId]) throw new Error('Wedding template model unavailable.');
    const model = M.models[templateId], params = new URLSearchParams(root.EA_RENDER_QUERY || location.search);
    const publicRequest = !!root.EA_PUBLIC_PROJECT || params.has('public');
    staticMode = !publicRequest && (params.has('staticPreview') || (params.has('cardPreview') && (root.navigator?.connection?.saveData || root.matchMedia('(prefers-reduced-motion: reduce)').matches)));
    document.documentElement.classList.toggle('keepsake-static-preview', staticMode);
    if (staticMode) {
      params.set('skipIntro', '1');
      $$('video, audio').forEach(media => { media.pause(); media.muted = true; media.removeAttribute('autoplay'); media.preload = 'none'; });
    }
    const preview = !publicRequest && (params.has('builder') || params.has('preview') || params.has('draftKey'));
    if (params.has('builder') && params.get('intro') !== '1') params.set('skipIntro', '1');
    const ctx = { model, params, config: model.createAuthorDraft(), weddingDate: new Date(NaN), dateParts: {}, projectId: null, publicRequest, preview, onChange: null };
    const templates = {};
    const closingSection = $('footer.closing');
    if (closingSection) closingSection.id = 'keepsake-closing';
    // Customer photos are a variable collection, separate from the design's
    // ornamental illustrations. No chosen photos means no empty gallery.
    const photoSection = element('section', 'section scene keepsake-photo-section');
    photoSection.id = 'keepsake-photos'; photoSection.hidden = true;
    photoSection.setAttribute('aria-labelledby', 'keepsake-photos-heading');
    const photoHeading = element('h2', '', 'The moments we keep.'); photoHeading.id = 'keepsake-photos-heading';
    const photoList = element('div', 'keepsake-photo-list');
    photoSection.append(element('p', 'eyebrow', 'A little of our story'), photoHeading, photoList);
    const galleryBefore = $('#guest-folio, #guest-notes, #guest-guide, #rsvp');
    if (galleryBefore) galleryBefore.before(photoSection); else $('main')?.append(photoSection);
    function applySections(c) {
      const enabled = id => model.isSectionEnabled(c, id);
      const filled = values => values.some(value => typeof value === 'string' && value.trim());
      const wording = id => c.presentation?.[id]?.text;
      const show = {
        invite: enabled('invite') && filled([c.invite.blessing, c.invite.text, c.invite.brideFamily, c.invite.groomFamily,
          wording('invitation-heading'), wording('invitation-wording'), wording('invitation-families')]),
        date: enabled('date') && !!c.couple.date,
        venue: enabled('venue') && filled([c.venue.name, c.venue.address, c.venue.city, c.venue.note]),
        events: enabled('events') && c.events.some(event => filled([event.name, event.venue, event.desc])),
        story: enabled('story') && (filled([c.story.text, c.story.ending, wording('story-heading'), wording('story-wording'), wording('story-ending')]) || c.story.items.some(item => filled([item.title, item.text, item.year]))),
        details: enabled('details') && filled([...Object.values(c.details), wording('details-intro'), ...Object.keys(c.details).map(key => wording(key + '-wording'))]),
        rsvp: enabled('rsvp'), closing: enabled('closing') && filled([c.closing.line, wording('closing-message')]),
        timeline: enabled('timeline') && c.timeline.some(item => filled([item.time, item.title, item.note])),
        brunch: enabled('brunch')
      };
      visible('#our-invitation, #welcome', show.invite);
      visible('#the-date, #save-our-date, #countdown', show.date);
      visible('#the-place, #venue', show.venue);
      visible('#celebrations', show.events);
      visible('#our-story, #story', show.story);
      visible('#guest-folio, #guest-notes, #guest-guide', show.details);
      visible('#timeline', show.timeline); visible('#morning-after', show.brunch);
      visible('footer.closing', show.closing);
      // The two content choices share one ornamental scene in these designs.
      if (templateId === 'woven-garden') {
        visible('#celebration', show.venue || show.events);
        visible('#celebration > .venue-keepsake, #celebration > .venue-details, #celebration > .demo-note, #keepsake-venue-note', show.venue);
        visible('#celebration > .celebration-events', show.events);
      }
      if (templateId === 'lilac-vows') {
        visible('#rsvp', show.rsvp || show.closing);
        visible('#rsvp > :not(.closing):not(.chapter-botany)', show.rsvp);
        visible('#rsvp > .closing', show.closing);
      } else visible('#rsvp', show.rsvp);
      visible('.rsvp-deadline', show.rsvp && !!c.rsvp.deadline);
      if (!show.rsvp) $('#reply-dialog')?.close?.();
      ['attire', 'arrival', 'stay', 'gifts'].forEach(key => {
        const copy = $('[data-' + key + '], #guest-' + key + '-text');
        const card = copy?.closest('article, .guest-item, .guest-note'); if (card) card.hidden = !filled([c.details[key], wording(key + '-wording')]);
      });
      // Keep the hero identity, while optional facts follow their section choice.
      visible('.hero-date, [data-date-numeric], .invitation-date', show.date);
      visible('.hero-venue, .hero-place', show.venue);
      $$('[data-calendar], #save-date').forEach(node => { if (!show.date && !node.closest('#morning-after')) node.hidden = true; });
      $$('[data-map], [data-directions], #map-link').forEach(node => { if (!show.venue && !node.closest('#morning-after')) node.hidden = true; });
      $$('.direct-event-choice').forEach(node => { node.hidden = !$$('a', node).some(link => !link.hidden); });
      $$('.direct-event-actions').forEach(node => { node.hidden = !$$('.direct-event-choice', node).some(choice => !choice.hidden); });
      const photos = enabled('photos') ? c.photos.map((photo, sourceIndex) => ({ photo, sourceIndex })).filter(({ photo }) => photo.src) : [];
      photoList.replaceChildren(...photos.map(({ photo, sourceIndex }, index) => {
        const figure = element('figure', 'keepsake-photo');
        figure.dataset.eaKeepsakePhotoIndex = String(sourceIndex + 1);
        const img = element('img'); img.src = photo.src; img.alt = photo.caption || 'Our photograph ' + (index + 1); img.loading = 'lazy'; img.decoding = 'async';
        img.addEventListener('error', () => { figure.hidden = true; if (![...photoList.children].some(item => !item.hidden)) photoSection.hidden = true; });
        figure.append(img); if (photo.caption) figure.append(element('figcaption', '', photo.caption)); return figure;
      }));
      photoSection.hidden = photos.length === 0;
      photoSection.classList.add('is-visible', 'has-entered', 'is-in-view');
      // Hide links to omitted chapters and retarget the opening cue to the first
      // chapter actually present, including the minimal names-only invitation.
      const firstChapter = $$('main > section[id], main > footer[id]').find(node => !['invitation', 'opening'].includes(node.id) && !node.hidden);
      $$('a[href^="#"]').forEach(node => {
        if (node.matches('.hero-scroll, .scroll-cue, .skip-link')) {
          node.hidden = !firstChapter; if (firstChapter) node.href = '#' + firstChapter.id; return;
        }
        const target = document.getElementById(node.getAttribute('href').slice(1));
        if (target) node.hidden = !!target.closest('[hidden]');
      });
      if (!enabled('opening')) {
        params.set('skipIntro', '1');
        root.WovenOpening?.finish('section-disabled'); root.__ivoryOpeningFailOpen?.();
      }
    }
    function repeat(selector, items, fill) {
      const nodes = $$(selector); if (!templates[selector] && nodes[0]) templates[selector] = nodes[0].cloneNode(true);
      const base = templates[selector]; if (!base || !nodes[0]?.parentNode) return;
      const parent = nodes[0].parentNode;
      while (nodes.length < items.length) { const node = base.cloneNode(true); node.removeAttribute('id'); $$('[id]', node).forEach(x => x.removeAttribute('id')); if (preview) node.classList.add('has-entered', 'is-in-view', 'revealed', 'is-visible'); parent.append(node); nodes.push(node); }
      nodes.forEach((node, i) => {
        node.hidden = !items[i];
        if (items[i]) fill(node, items[i], i);
        else if (selector === '.event') {
          for (const el of node.querySelectorAll('[data-ea-event-name], [data-ea-event-index]')) {
            for (const key of ['eaEventName', 'eaEventId', 'eaEventIndex', 'eaEventKey', 'eaEventField']) delete el.dataset[key];
            if (el.tagName === 'A') el.removeAttribute('href');
            else el.textContent = '';
          }
        }
      });
    }
    function extra(parent, id, value, className) {
      if (!parent) return; let node = document.getElementById(id);
      if (!node) { node = element('p', className || 'keepsake-copy'); node.id = id; parent.append(node); }
      const slot = {
        'keepsake-families': 'invitation-families', 'keepsake-hashtag': 'closing-hashtag',
        'keepsake-venue-note': 'venue-note', 'keepsake-story-ending': 'story-ending',
        'keepsake-story-text': 'story-wording', 'keepsake-rsvp-subtext': 'reply-note',
        'keepsake-ceremony-time': 'venue-ceremony-time', 'keepsake-gifts': 'gifts-wording'
      }[id];
      set('#' + id, value); node.hidden = !value && !ctx.config.presentation?.[slot]?.text;
    }
    function apply(source) {
      ctx.config = model.forDisplay(source);
      if (root.EA_APP?.resolveMediaConfig) ctx.config = root.EA_APP.resolveMediaConfig(ctx.config);
      root.EAMusic?.configure(ctx.config, {templateId});
      const c = ctx.config, { couple, invite, venue, story, details, rsvp, closing } = c;
      const instant = M.dateTime(couple.date, couple.time, couple.timezone);
      ctx.weddingDate.setTime(instant ? +instant : NaN);
      Object.keys(ctx.dateParts).forEach(k => delete ctx.dateParts[k]); Object.assign(ctx.dateParts, M.zonedParts(ctx.weddingDate, couple.timezone));
      const date = options => M.formatDay(couple.date, options);
      const time = couple.timeWording || M.formatInstant(instant, couple.timezone, { hour: 'numeric', minute: '2-digit', hour12: true });
      const names = [couple.bride, couple.groom].filter(Boolean).join(' & ');
      const initials = [couple.bride, couple.groom].map(n => Array.from(n)[0] || '').filter(Boolean).join(' & ');
      const flat = { bride: couple.bride, groom: couple.groom, city: venue.city, venueName: venue.name, venueAddress: venue.address, families: invite.blessing, welcomeMessage: invite.text, storyText: story.text };
      $$('[data-config]').forEach(node => { if (Object.prototype.hasOwnProperty.call(flat, node.dataset.config)) set('[data-config="' + node.dataset.config + '"]', flat[node.dataset.config]); });
      set('[data-bride]', couple.bride); set('[data-groom]', couple.groom);
      set('[data-initials], [data-monogram]', initials);
      // Ivory's crest uses separate spans for its original typography.
      if (templateId === 'ivory-reverie' && $('[data-initials]')) $('[data-initials]').replaceChildren(...[[Array.from(couple.bride)[0] || '', 'monogram-bride'], ['&', 'monogram-and'], [Array.from(couple.groom)[0] || '', 'monogram-groom']].map(([v, cls]) => element('span', cls, v)));
      if (templateId === 'ivory-reverie') {
        if (couple.crestInitials && couple.crestInitials.trim() && $('[data-initials]')) {
          const custom = couple.crestInitials.trim();
          const parts = custom.includes('&') ? custom.split('&').map(value => value.trim()) : Array.from(custom.replace(/\s/g, ''));
          $('[data-initials]').replaceChildren(...[[parts[0] || '', 'monogram-bride'], ['&', 'monogram-and'], [parts[1] || '', 'monogram-groom']].map(([value, cls]) => element('span', cls, value)));
        }
        set('.locket-initials', couple.locketInitials && couple.locketInitials.trim() ? couple.locketInitials.trim() : initials);
        set('.hero-inside .scroll-cue > span:first-child', couple.invitationLabel);
      }
      set('[data-month], #date-month', date({ month: 'long' })); set('[data-day], #date-day', date({ day: 'numeric' }));
      set('[data-year], #date-year, #date-year-number', date({ year: 'numeric' }));
      set('#date-weekday', date({ weekday: 'long' })); set('#date-time', time);
      set('[data-date-numeric]', M.validDay(couple.date) ? couple.date.split('-').reverse().join('.') : '');
      set('[data-date-long], [data-date="long"]', longDay(couple.date));
      if (couple.timeWording) set('#scratch-date-content [data-date-long]', [longDay(couple.date), couple.timeWording].filter(Boolean).join(' · '));
      set('[data-weekday]', [date({ weekday: 'long' }), time].filter(Boolean).join(' · '));
      set('[data-city]', venue.city); set('[data-city-heading]', venue.city.split(',')[0]);
      set('[data-blessing]', invite.blessing); set('[data-invite-text]', invite.text);
      set('[data-bride-family]', invite.brideFamily); set('[data-groom-family]', invite.groomFamily);
      set('[data-venue-name]', venue.name); set('[data-venue-note]', venue.note); set('[data-venue-address]', venue.address);
      set('[data-illustration-caption], .demo-note', venue.illustrationCaption);
      set('.venue-region', venue.city ? 'Celebrating in ' + venue.city : '');
      set('[data-story-heading], #story-title', story.heading); set('[data-story-text], #story-text', story.text);
      set('[data-story-ending]', story.ending);
      Object.entries(details).forEach(([key, value]) => set('[data-' + key + '], #guest-' + key + '-text', value));
      set('[data-rsvp-heading], #rsvp-title, #reply-dialog-title', rsvp.heading);
      set('[data-rsvp-subtext], #rsvp > .section-intro, .rsvp-intro', rsvp.subtext);
      set('[data-closing], #closing-line, .closing > .script', closing.line);
      set('[data-hashtag]', couple.hashtag); visible('[data-guest-hashtag]', !!couple.hashtag);
      set('#rsvp-deadline', rsvp.deadline ? 'Kindly reply by ' + longDay(rsvp.deadline) : '');
      set('#reply-date', longDay(rsvp.deadline)); visible('.rsvp-deadline', model.isSectionEnabled(c, 'rsvp') && !!rsvp.deadline);
      const venueMap = map(venue.mapsLink, [venue.name, venue.address, venue.city].filter(Boolean).join(', '));
      $$('[data-directions], #map-link').forEach(node => link(node, venueMap));
      const family = [invite.brideFamily, invite.groomFamily].filter(Boolean).join(' · ');
      if (templateId !== 'ivory-reverie') {
        extra($('#welcome .welcome-copy') || $('#welcome .section-inner') || $('#welcome'), 'keepsake-families', family);
        extra($('#rsvp .closing') || $('#rsvp'), 'keepsake-hashtag', couple.hashtag);
        extra($('#venue .venue-copy') || $('#venue') || $('#celebration .garden-reading') || $('#celebration'), 'keepsake-venue-note', venue.note);
        extra($('#our-story .story-copy') || $('#our-story') || $('#story'), 'keepsake-story-ending', story.ending);
      }
      const markEventField = (node, field, event, index) => {
        if (!node) return node;
        node.dataset.eaEventField = field;
        node.dataset.eaEventIndex = String(index);
        if (event.id) node.dataset.eaEventKey = event.id;
        return node;
      };
      if (templateId === 'ivory-reverie') {
        const list = $('#event-list'); list.replaceChildren();
        c.events.forEach((event, i) => {
          if (!event.name && !event.venue && !event.desc && !event.time && !event.date) return;
          const expandable = Boolean(event.dress || event.mapsLink);
          const item = element(expandable ? 'details' : 'article', 'event'); item.dataset.scrollSurface = '';
          const summary = element(expandable ? 'summary' : 'div', 'event-overview'), when = element('span', 'event-when');
          const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); icon.setAttribute('class', 'event-icon'); icon.setAttribute('aria-hidden', 'true');
          const use = document.createElementNS('http://www.w3.org/2000/svg', 'use'); use.setAttribute('href', ['#ceremony-flower','#ceremony-rings','#ceremony-glasses'][i % 3]); icon.append(use);
          const mark = (node, field) => markEventField(node, field, event, i);
          when.append(mark(element('span', 'event-date', longDay(event.date)), 'date'),
            mark(element('span', 'event-time', event.time), 'time'), icon);
          const title = element('span', 'event-name', event.name); title.dataset.eaEventName = String(i); title.dataset.eaEventId = event.id;
          const info = element('span', 'event-information');
          info.append(title, mark(element('span', 'event-venue', event.venue), 'venue'),
            mark(element('span', 'event-description', event.desc), 'description'));
          const more = mark(element('span', 'event-more', 'Attire & details'), 'dressLabel');
          const toggle = element('span', 'event-toggle', '+');
          toggle.setAttribute('aria-hidden', 'true');
          more.prepend(toggle); if (expandable) info.append(more);
          const body = element('div', 'event-details'); body.append(mark(element('p', 'event-dress', event.dress), 'dress'));
          if (event.mapsLink) { const a = mark(element('a', 'event-maps', 'View this location'), 'mapLabel'); link(a, event.mapsLink); body.append(a); }
          summary.append(when, info); item.append(summary); if (expandable) item.append(body); list.append(item);
        });
        extra($('#guest-folio .guest-copy') || $('#guest-folio'), 'keepsake-gifts', details.gifts);
      } else {
        repeat('.event', c.events, (node, event, index) => {
          set('.event-number, .event-mark', String(index + 1).padStart(2, '0'), node);
          const title = $('.event-name', node); title.dataset.eaEventName = String(index); title.dataset.eaEventId = event.id; title.textContent = event.name;
          set('.event-summary-date', [longDay(event.date), event.time].filter(Boolean).join(' · '), node);
          set('.event-time', [longDay(event.date), event.time].filter(Boolean).join(' · '), node);
          set('.event-place', event.venue, node); set('.event-note', event.desc, node); set('.event-dress', event.dress, node);
          if (!$('.event-dress', node)) node.append(element('p', 'event-dress', event.dress));
          const locationDetails = $('.event-location', node);
          const address = $('.event-address', locationDetails);
          if (address) {
            set('.event-address', event.address, locationDetails);
            address.hidden = !event.address;
          }
          const directions = locationDetails && event.address
            ? map(event.mapsLink, [event.venue, event.address].filter(Boolean).join(', '))
            : event.mapsLink;
          let a = $('.keepsake-event-map', node);
          if (!a) {
            a = element('a', 'keepsake-event-map', 'View this location');
            (locationDetails || node).append(a);
          }
          link(a, directions);
          if (locationDetails) locationDetails.hidden = !event.address && !directions;
          for (const [selector, field] of [
            ['.event-summary-date, .event-time', 'dateTime'], ['.event-place', 'venue'],
            ['.event-address', 'address'], ['.event-note', 'description'], ['.event-dress', 'dress'],
            ['.keepsake-event-map', 'mapLabel']
          ]) $$(selector, node).forEach(element => markEventField(element, field, event, index));
        });
      }
      if (templateId === 'lilac-vows') {
        extra($('#story .story-ledger') || $('#story'), 'keepsake-story-text', story.text);
        repeat('.story-moment', story.items, (node, item) => { set('.story-year', item.year, node); set('h3', item.title, node); set('p', item.text, node); });
      } else {
        const parent = $('#our-story .story-copy') || $('#our-story');
        if (parent) { let list = $('#keepsake-story-items'); if (!list) { list = element('div', 'keepsake-story-items'); list.id = 'keepsake-story-items'; parent.append(list); } list.replaceChildren(...story.items.map(item => { const article = element('article'); article.append(element('p', 'eyebrow', item.year), element('h3', '', item.title), element('p', '', item.text)); return article; })); }
      }
      if (templateId === 'woven-garden') {
        $$('.story-section').forEach(node => node.classList.toggle('story-expanded', story.text.length > 220 || story.items.length > 0));
        repeat('#timeline .timeline-row', c.timeline, (node, item) => { set('.timeline-time', item.time, node); set('.timeline-title', item.title, node); set('.timeline-note', item.note, node); });
        extra($('#rsvp > .garden-reading'), 'keepsake-rsvp-subtext', rsvp.subtext);
        const zone = couple.timeWording ? '' : ' (' + couple.timezone + ')';
        extra($('#celebration .venue-details'), 'keepsake-ceremony-time', time ? 'Ceremony · ' + time + zone : '');
        const b = c.brunch, brunchInstant = M.dateTime(b.date, b.time, couple.timezone);
        set('#brunch-place', b.place); set('#brunch-address', b.address); set('#brunch-date', longDay(b.date));
        set('#brunch-time', b.timeWording || M.formatInstant(brunchInstant, couple.timezone, { hour: 'numeric', minute: '2-digit', hour12: true })); visible('#morning-after', b.show);
      }
      document.title = [names, model.name].filter(Boolean).join(' · ');
      $('#untie')?.setAttribute('aria-label', 'Open ' + (names ? names + "'s " : 'the ') + 'wedding invitation');
      $('#open-invitation')?.setAttribute('aria-label', 'Open ' + (names ? names + "'s " : 'the ') + 'wedding invitation');
      root.__WEDDING_CONFIG__ = c; document.documentElement.dataset.invitationReady = templateId;
      document.documentElement.classList.remove('keepsake-pending'); clearTimeout(root.__keepsakeLoadTimeout);
      updateGuestEvents(); updateCalendarLinks(); applySections(c); ctx.onChange?.();
      // Newly repeated copy in an already-running preview is readable without restarting its film.
      if (preview) $$('[data-scroll-text], [data-scroll-surface]').forEach(node => { node.style.setProperty('--scroll-ink', '1'); node.style.setProperty('--scroll-lift', '0px'); });
      notify('everafter:keepsake-rendered');
    }
    function calendarEvent(key) {
      const c = ctx.config, b = c.brunch, isBrunch = key === 'brunch';
      const date = M.dateTime(isBrunch ? b.date : c.couple.date, isBrunch ? b.time : c.couple.time, c.couple.timezone);
      const address = isBrunch ? [b.place,b.address].filter(Boolean).join(', ') : [c.venue.name,c.venue.address].filter(Boolean).join(', ');
      return { date, address, map: map(isBrunch ? b.mapsLink : c.venue.mapsLink, address), title: [c.couple.bride,c.couple.groom].filter(Boolean).join(' & ') + (isBrunch ? ' — the morning after' : ' — wedding'), duration: isBrunch ? 3 : 6 };
    }
    const stamp = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const escapeICS = v => String(v).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
    function calendar(event, key) {
      const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Everafter//Wedding Keepsake//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT', 'UID:' + templateId + '-' + key + '-' + +event.date + '@makebiodata.shop','DTSTAMP:' + stamp(new Date()),'DTSTART:' + stamp(event.date),'DTEND:' + stamp(new Date(+event.date + event.duration * 3600000)), 'SUMMARY:' + escapeICS(event.title),'LOCATION:' + escapeICS(event.address),'DESCRIPTION:' + escapeICS(event.map),'END:VEVENT','END:VCALENDAR',''];
      return lines.map(line => { let result = '', bytes = 0; for (const char of line) { const length = new TextEncoder().encode(char).length; if (bytes + length > 75) { result += '\r\n '; bytes = 1; } result += char; bytes += length; } return result; }).join('\r\n');
    }
    function updateCalendarLinks() {
      $$('[data-map], [data-calendar]').forEach(node => {
        const key = node.closest('[data-event]')?.dataset.event === 'brunch' ? 'brunch' : 'wedding', event = calendarEvent(key);
        let url = '', download = '';
        if (node.dataset.map) url = node.dataset.map === 'apple' && event.address ? 'https://maps.apple.com/?q=' + encodeURIComponent(event.address) : event.map;
        else if (event.date && node.dataset.calendar === 'google') url = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: event.title, dates: stamp(event.date) + '/' + stamp(new Date(+event.date + event.duration * 3600000)), location: event.address });
        else if (event.date && node.dataset.calendar === 'ics') { url = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendar(event, key)); download = templateId + '-' + key + '.ics'; }
        if (node.tagName === 'A') { link(node, url); if (download) { node.download = download; node.removeAttribute('target'); } }
        else { node.disabled = !url; node.onclick = () => { if (!url) return; const a = element('a'); a.href = url; if (download) a.download = download; else { a.target = '_blank'; a.rel = 'noopener noreferrer'; } document.body.append(a); a.click(); a.remove(); }; }
      });
      const save = $('#save-date'); if (save) save.disabled = !calendarEvent('wedding').date;
    }
    $('#save-date')?.addEventListener('click', () => {
      const event = calendarEvent('wedding'); if (!event.date) return;
      const url = URL.createObjectURL(new Blob([calendar(event, 'wedding')], { type: 'text/calendar;charset=utf-8' }));
      const a = element('a'); a.href = url; a.download = templateId + '-wedding.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 3000);
      set('#calendar-status', 'Calendar file ready. Open it to add the day.');
    });
    const form = $('#rsvp-form');
    let eventField, sending = false, previousBody = '', submissionKey = '';
    if (form) {
      eventField = element('fieldset', 'keepsake-rsvp-events'); eventField.append(element('legend', '', 'Which celebrations will you join? (optional)')); form.insertBefore(eventField, $('button[type="submit"]', form));
      if (!$('#guest-email', form)) { const label = element('label', '', 'Email (optional)'); const input = element('input'); input.type = 'email'; input.id = 'guest-email'; input.name = 'email'; input.maxLength = 254; input.autocomplete = 'email'; label.append(input); form.insertBefore(label, eventField); }
      function attendanceChange() {
        const no = ($('#attendance')?.value || $('input[name="attendance"]:checked', form)?.value) === 'no';
        ['#guest-count-wrap','#guest-count-field','#dietary-wrap'].forEach(selector => visible(selector, !no));
        if ($('#guest-count')) $('#guest-count').disabled = no; eventField.disabled = no;
      }
      form.addEventListener('change', attendanceChange); attendanceChange();
      $('#guest-name')?.addEventListener('input', () => $('#guest-name').setCustomValidity(''));
      form.addEventListener('submit', async event => {
        event.preventDefault(); if (sending || !model.isSectionEnabled(ctx.config, 'rsvp') || !form.reportValidity()) return;
        if (!ctx.projectId || !publicRequest) { set('#rsvp-status', 'This is a preview. No reply has been sent to the couple.'); return; }
        const name = $('#guest-name').value.trim(), response = $('#attendance')?.value || $('input[name="attendance"]:checked', form)?.value;
        if (!name || !['yes','no'].includes(response)) { set('#rsvp-status', 'Please enter your name and choose an attendance option.'); return; }
        const payload = { guest_name: name.slice(0,100), response, headcount: response === 'no' ? 0 : Math.min(20, Math.max(1, Number($('#guest-count')?.value) || 1)), guest_email: $('#guest-email')?.value.trim() || '', dietary: response === 'no' ? '' : ($('#dietary')?.value || '').slice(0,500), message: ($('#guest-message')?.value || '').slice(0,2000), events: response === 'no' ? [] : $$('input:checked', eventField).map(input => input.value) };
        const encoded = JSON.stringify(payload);
        if (encoded !== previousBody || !submissionKey) { previousBody = encoded; submissionKey = root.crypto?.randomUUID?.() || 'reply-' + Date.now() + '-' + Math.random().toString(36).slice(2); }
        payload.submission_key = submissionKey; sending = true;
        const button = $('button[type="submit"]', form); button.disabled = true; set('#rsvp-status', 'Sending your reply…');
        const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 20000);
        try {
          const response = await root.fetch(String(root.API_BASE || '/wedding-invitations').replace(/\/$/, '') + '/api/rsvp/' + encodeURIComponent(ctx.projectId), { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionKey }, body: JSON.stringify(payload), signal: controller.signal });
          const result = await response.json(); if (!response.ok || result.ok !== true) throw new Error('not-confirmed');
          set('#rsvp-status', 'Thank you. Your reply has been sent to the couple.');
        } catch (_) { set('#rsvp-status', 'We could not confirm your reply. Please check your connection and try again. Retrying the same reply will not create a duplicate.'); }
        finally { clearTimeout(timer); sending = false; button.disabled = false; }
      });
    }
    function updateGuestEvents() {
      if (!form) return;
      const selected = new Set($$('input:checked', eventField).map(n => n.value));
      const availableEvents = model.isSectionEnabled(ctx.config, 'events') ? ctx.config.events.filter(e => e.name) : [];
      eventField.replaceChildren(element('legend', '', 'Which celebrations will you join? (optional)'), ...(globalThis.EA_RSVP_EVENTS?.choices(availableEvents) || availableEvents).map(event => { const label = element('label', 'keepsake-rsvp-event'); const input = element('input'); input.type = 'checkbox'; input.value = event.name; input.checked = selected.has(event.name); label.append(input, document.createTextNode(event.name)); return label; }));
      eventField.hidden = availableEvents.length === 0;
      const submit = $('button[type="submit"]', form), label = $('#rsvp-action') || $('[data-submit-label]', submit);
      const value = ctx.projectId ? 'Send my reply' : 'Preview reply';
      if (label) label.textContent = value; else if (submit) { const node = [...submit.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (node) node.textContent = value + ' '; else submit.textContent = value; }
      set('#rsvp-demo-note, .demo-disclosure', ctx.projectId ? 'Your reply is sent privately to the couple.' : 'Preview only. No response is sent to the couple.');
    }
    function notify(type) { if (root.parent !== root && location.origin !== 'null') root.parent.postMessage({ type, templateId }, location.origin); }
    function acceptProject(project) {
      if (!object(project) || project.template_id !== templateId || project.status !== 'published' || !project.id) throw new Error('This invitation is unavailable.');
      let source = project.config; if (typeof source === 'string') source = JSON.parse(source);
      if (model.validate(source, { required: true }).length) throw new Error('This invitation is incomplete. Please contact the couple.');
      ctx.projectId = project.id; apply(source);
    }
    function fail(error) {
      if (publicRequest) root.EA_PUBLIC_RENDER_FAILED?.();
      ctx.projectId = null; document.body.replaceChildren();
      document.documentElement.classList.remove('keepsake-pending', 'opening-locked'); clearTimeout(root.__keepsakeLoadTimeout); document.documentElement.dataset.invitationReady = 'error';
      const main = element('main', 'keepsake-error'); main.append(element('h1', '', 'Invitation unavailable'), element('p', '', error.message || 'Please check the link with the couple.')); document.body.append(main);
    }
    if (publicRequest) {
      if (root.EA_PUBLIC_PROJECT) { try { acceptProject(root.EA_PUBLIC_PROJECT); } catch (error) { fail(error); throw error; } }
      else { fail(new Error('Open the published invitation link shared by the couple.')); throw new Error('Missing public project bootstrap.'); }
    } else if (preview) {
      let source = model.createAuthorDraft(); const key = params.get('draftKey');
      if (key?.startsWith(model.key + ':draft:') && key.length < 500) {
        for (const storageName of ['sessionStorage', 'localStorage']) { try { const saved = JSON.parse(root[storageName].getItem(key) || 'null'); if (object(saved)) { source = saved; break; } } catch (_) {} }
      }
      apply(source);
    } else apply(model.defaults);
    root.addEventListener('message', event => {
      if (publicRequest || !preview || event.source !== root.parent || event.origin !== location.origin || location.origin === 'null') return;
      const data = event.data; if (!object(data) || data.templateId !== templateId) return;
      if (data.type === 'everafter:keepsake-config' && object(data.config)) apply(data.config);
      if (data.type === 'everafter:keepsake-section') {
        const section = model.sections.find(s => s.id === (data.section || data.sectionId));
        const node = section && document.getElementById(section.target); if (node && !node.hidden) node.scrollIntoView({ behavior: motionPreference().matches ? 'auto' : 'smooth', block: 'start' });
      }
    });
    ctx.ready = () => {
      if (publicRequest) root.EA_PUBLIC_RENDER_READY?.();
      notify('everafter:keepsake-ready'); notify('everafter:keepsake-rendered');
    };
    ctx.zonedParts = date => M.zonedParts(date, ctx.config.couple.timezone);
    ctx.localDateTime = (day, time) => M.dateTime(day, time, ctx.config.couple.timezone)?.toISOString() || '';
    return ctx;
  }
  root.EverafterKeepsake = Object.freeze({ mount, motionPreference, isStaticPreview: () => staticMode });
})(window);
