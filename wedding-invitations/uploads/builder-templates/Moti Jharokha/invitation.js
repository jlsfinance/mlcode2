(() => {
  'use strict';

  const stage = document.getElementById('opening-stage');
  if (!stage) return;
  const page = stage.parentElement;
  const content = document.querySelector('[data-invitation-content]');
  const runtime = window.MotiInvitation;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [stage, ...content.children];
  const tone = (chapter, edge) =>
    'var(--chapter-' + chapter.id + '-' + edge + ', var(--chapter-' + chapter.id + '-tone, var(--invitation-paper)))';
  let lastChapterOrder = '';

  function syncChapterJoins() {
    const order = chapters.filter(chapter => !chapter.hidden);
    const key = order.map(chapter => chapter.id).join(' ');
    if (key === lastChapterOrder) return;
    lastChapterOrder = key;
    for (const chapter of chapters) {
      chapter.style.removeProperty('--chapter-entry');
      chapter.style.removeProperty('--chapter-exit');
    }
    page.style.removeProperty('--opening-seam');
    for (let index = 1; index < order.length; index++) {
      const previous = order[index - 1];
      const current = order[index];
      const seam = 'color-mix(in srgb, ' + tone(previous, 'bottom') + ', ' + tone(current, 'top') + ')';
      previous.style.setProperty('--chapter-exit', seam);
      current.style.setProperty('--chapter-entry', seam);
      if (previous === stage) page.style.setProperty('--opening-seam', seam);
    }
  }

  document.addEventListener('everafter:moti-content-updated', syncChapterJoins);
  syncChapterJoins();

  function syncOpening() {
    const wasHidden = content.hidden;
    content.hidden = stage.dataset.motiScene !== 'open';
    if (wasHidden && !content.hidden) content.querySelector(':target')?.scrollIntoView();
  }

  new MutationObserver(syncOpening).observe(stage, {
    attributes: true, attributeFilter: ['data-moti-scene']
  });
  syncOpening();

  const countdown = content.querySelector('[data-countdown]');
  const units = Object.fromEntries(Array.from(countdown.querySelectorAll('[data-countdown-unit]'), element => [
    element.dataset.countdownUnit, element
  ]));
  let countdownTimer, deadline;
  function updateCountdown() {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    const values = {
      days: Math.floor(left / 86400),
      hours: Math.floor(left / 3600) % 24,
      minutes: Math.floor(left / 60) % 60,
      seconds: left % 60
    };
    for (const [name, value] of Object.entries(values)) units[name].textContent = String(value).padStart(2, '0');
    if (left === 0) clearInterval(countdownTimer);
  }
  function activateCountdown() {
    const next = countdown.closest('section').hidden ? NaN : Date.parse(countdown.dataset.countdownDate);
    if (Object.is(next, deadline)) return;
    clearInterval(countdownTimer);
    deadline = next;
    if (Number.isFinite(deadline)) {
      updateCountdown();
      if (deadline > Date.now()) countdownTimer = setInterval(updateCountdown, 1000);
    } else for (const element of Object.values(units)) element.textContent = '00';
  }
  document.addEventListener('everafter:moti-content-updated', activateCountdown);
  activateCountdown();

  const scratch = content.querySelector('[data-scratch]');
  const canvas = scratch.querySelector('canvas');
  const coverArtwork = scratch.querySelector('[data-scratch-cover-art]');
  const portrait = scratch.querySelector('.scratch-portrait');
  const scratchTools = scratch.querySelector('[data-scratch-tools]');
  const revealButton = scratch.querySelector('[data-scratch-reveal]');
  const brush = canvas.getContext('2d', { willReadFrequently: true });
  let isRevealed = false;
  let pointer;
  let lastPoint;

  function showerPetals() {
    if (reducedMotion.matches) return;
    const { top, bottom } = scratch.getBoundingClientRect();
    const visibleHeight = Math.min(innerHeight, bottom) - Math.max(0, top);
    if (visibleHeight <= 0) return;

    const shower = document.createElement('div');
    shower.className = 'portrait-petals';
    shower.setAttribute('aria-hidden', 'true');
    shower.style.setProperty('--petal-start', Math.max(0, -top) + 'px');
    shower.style.setProperty('--petal-fall', visibleHeight + 48 + 'px');
    for (let index = 0; index < 18; index++) {
      const petal = document.createElement('span');
      petal.style.setProperty('--petal-x', 3 + (index * 37) % 94 + '%');
      petal.style.setProperty('--petal-size', 14 + (index * 11) % 17 + 'px');
      petal.style.setProperty('--petal-delay', 70 * (index % 9) + 'ms');
      petal.style.setProperty('--petal-time', 2260 + 155 * (index % 5) + 'ms');
      petal.style.setProperty('--petal-drift', (index % 2 === 0 ? -1 : 1) * (21 + index % 5 * 9) + 'px');
      shower.append(petal);
    }
    function clearShower(event) {
      if (event.target === shower) shower.remove();
    }
    shower.addEventListener('animationend', clearShower);
    shower.addEventListener('animationcancel', clearShower);
    scratch.append(shower);
  }

  function revealPortrait(celebrate = false) {
    if (isRevealed || !scratch.hasAttribute('data-has-portrait')) return;
    isRevealed = true;
    pointer = undefined;
    scratch.dataset.scratchRevealed = 'true';
    const revealHadFocus = document.activeElement === revealButton;
    scratchTools.inert = true;
    if (revealHadFocus) {
      portrait.tabIndex = -1;
      portrait.focus({ preventScroll: true });
    }
    if (celebrate) showerPetals();
  }

  function resetScratch() {
    isRevealed = false;
    pointer = undefined;
    lastPoint = undefined;
    delete scratch.dataset.scratchRevealed;
    delete scratch.dataset.scratchStarted;
    scratchTools.inert = false;
    scratch.querySelector('.portrait-petals')?.remove();
  }

  function paintCover() {
    if (canvas.dataset.painted) return true;
    const bounds = canvas.getBoundingClientRect();
    if (!brush || isRevealed || bounds.width === 0 || bounds.height === 0 || !coverArtwork.complete || !coverArtwork.naturalWidth) return false;
    const scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(bounds.width * scale);
    canvas.height = Math.round(bounds.height * scale);
    const { width, height } = canvas;
    brush.save();
    brush.drawImage(coverArtwork, 0, 0, width, height);
    brush.restore();
    canvas.dataset.painted = 'true';
    scratch.dataset.scratchPainted = 'true';
    return true;
  }

  function scratchLine(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * canvas.width / bounds.width;
    const y = (event.clientY - bounds.top) * canvas.height / bounds.height;
    const [previousX, previousY] = lastPoint || [x - .1, y];
    brush.globalCompositeOperation = 'destination-out';
    brush.lineCap = 'round';
    brush.lineWidth = Math.max(22, canvas.width * .26);
    brush.beginPath();
    brush.moveTo(previousX, previousY);
    brush.lineTo(x, y);
    brush.stroke();
    lastPoint = [x, y];
  }

  function finishScratch(event) {
    if (pointer !== event.pointerId) return;
    pointer = undefined;
    lastPoint = undefined;
    const { width, height } = canvas;
    const data = brush.getImageData(0, 0, width, height).data;
    let cleared = 0, points = 0;
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 16; x++) {
        if (Math.hypot((x + .5) / 8 - 1, (y + .5) / 12 - 1) > 1) continue;
        const pixel = Math.floor((y + .5) / 24 * height) * width + Math.floor((x + .5) / 16 * width);
        if (data[pixel * 4 + 3] < 64) cleared++;
        points++;
      }
    }
    if (cleared / points > .42) revealPortrait(true);
  }

  if (brush) {
    // The builder scroll fallback must not treat a scratch gesture as a page swipe.
    window.addEventListener('touchmove', event => {
      if (event.target === canvas && document.documentElement.dataset.everafterBuilderPreview === '1') event.stopPropagation();
    }, { capture: true, passive: true });
    new ResizeObserver(paintCover).observe(scratch);
    coverArtwork.addEventListener('load', paintCover);
    paintCover();
    canvas.addEventListener('pointerdown', event => {
      if (isRevealed || pointer !== undefined || event.button !== 0) return;
      if (!paintCover()) return;
      scratch.dataset.scratchStarted = 'true';
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      scratchLine(event);
    });
    canvas.addEventListener('pointermove', event => {
      if (pointer === event.pointerId) scratchLine(event);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      canvas.addEventListener(type, finishScratch);
    }
  } else {
    canvas.hidden = true;
    revealPortrait();
  }
  revealButton.addEventListener('click', () => revealPortrait(true));
  let portraitWasOpenByDefault = false;
  function syncPortraitAction(photoChanged = false) {
    const openByDefault = runtime?.buttonActions?.portrait === false;
    if (photoChanged || (portraitWasOpenByDefault && !openByDefault)) resetScratch();
    portraitWasOpenByDefault = openByDefault;
    if (openByDefault || !brush) revealPortrait();
    if (isRevealed || pointer !== undefined) return;
    delete canvas.dataset.painted;
    delete scratch.dataset.scratchPainted;
    if (brush) paintCover();
  }
  document.addEventListener('everafter:moti-story-updated', event => {
    syncPortraitAction(event.detail?.photoChanged);
  });
  document.addEventListener('everafter:moti-content-updated', () => {
    if ((runtime?.buttonActions?.portrait === false) !== portraitWasOpenByDefault) syncPortraitAction();
  });
  syncPortraitAction();

  const envelope = content.querySelector('[data-rsvp-open]');
  const envelopeOpenLabel = envelope.querySelector('[data-rsvp-open-label]');
  const envelopeCloseLabel = envelope.querySelector('[data-rsvp-close-label]');
  const rsvpCard = content.querySelector('[data-rsvp-card]');
  const form = content.querySelector('[data-invitation-rsvp]');
  const status = content.querySelector('[data-rsvp-status]');
  const confirmation = content.querySelector('[data-rsvp-success]');
  const party = content.querySelector('[data-rsvp-guests]');
  const guests = form.elements.guests;
  const submit = form.querySelector('button[type="submit"]');
  let sending = false, submission = '', previousBody = '';

  function setRsvpExpanded(expanded) {
    envelope.setAttribute('aria-expanded', String(expanded));
    rsvpCard.hidden = !expanded;
    envelopeOpenLabel.hidden = expanded;
    envelopeCloseLabel.hidden = !expanded;
    envelopeOpenLabel.classList.toggle('rsvp-envelope-label', !expanded);
    envelopeCloseLabel.classList.toggle('rsvp-envelope-label', expanded);
  }
  envelope.addEventListener('click', () => setRsvpExpanded(rsvpCard.hidden));
  let rsvpWasOpenByDefault = false;
  const syncRsvp = () => {
    const openByDefault = runtime?.buttonActions?.rsvp === false;
    const sectionVisible = !envelope.closest('section').hidden;
    envelope.hidden = openByDefault;
    setRsvpExpanded(sectionVisible && (openByDefault || (!rsvpWasOpenByDefault && !rsvpCard.hidden)));
    rsvpWasOpenByDefault = openByDefault;
  };
  document.addEventListener('everafter:moti-content-updated', syncRsvp);
  syncRsvp();

  window.EverafterRevealLayer = target => {
    if (!runtime?.editorPreview || target.closest('section')?.hidden) return;
    if (target.matches('.scratch-portrait, .portrait-caption')) revealPortrait();
    if (target.matches('.scratch-initials, .scratch-tools *') && isRevealed && brush && !portraitWasOpenByDefault) {
      resetScratch();
      delete canvas.dataset.painted;
      paintCover();
    }
    const giftNote = target.closest('.gift-details');
    if (giftNote && target.matches('p')) giftNote.open = true;
    if (target === envelopeOpenLabel && !rsvpWasOpenByDefault) setRsvpExpanded(false);
    if (target === envelopeCloseLabel || rsvpCard.contains(target)) setRsvpExpanded(true);
  };

  function syncAttendance() {
    const declining = form.elements.attendance.value === 'no';
    party.hidden = declining;
    guests.disabled = declining;
  }

  form.addEventListener('change', syncAttendance);
  syncAttendance();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || envelope.closest('section').hidden || !form.reportValidity()) return;
    const name = form.elements.name.value.trim();
    const response = form.elements.attendance.value;
    if (!name) {
      status.textContent = 'Enter your name to continue.';
      form.elements.name.focus();
      return;
    }
    if (!['yes', 'no'].includes(response)) return;
    if (runtime?.rsvpUrl) {
      const payload = {
        guest_name: name,
        guest_email: form.elements.email.value.trim(),
        response,
        headcount: response === 'no' ? 0 : Number(guests.value) || 1,
        message: form.elements.note.value.trim()
      };
      const serialized = JSON.stringify(payload);
      if (serialized !== previousBody || !submission) {
        previousBody = serialized;
        submission = crypto.randomUUID?.() || 'moti-' + Date.now() + '-' + Math.random().toString(36).slice(2);
      }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      sending = true;
      submit.disabled = true;
      form.setAttribute('aria-busy', 'true');
      status.textContent = 'Sending your reply…';
      try {
        const request = await fetch(runtime.rsvpUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submission },
          body: JSON.stringify({ ...payload, submission_key: submission }),
          signal: controller.signal
        });
        const result = await request.json();
        if (!request.ok || result.ok !== true) throw new Error('Reply was not confirmed.');
      } catch (_) {
        status.textContent = 'We could not confirm your reply. Please check your connection and try again.';
        return;
      } finally {
        clearTimeout(timer);
        sending = false;
        submit.disabled = false;
        form.removeAttribute('aria-busy');
      }
    }
    status.textContent = '';
    confirmation.textContent = runtime?.rsvpUrl ? 'Thank you. Your reply has been sent to the couple.' : response === 'yes'
      ? 'Thank you for accepting. This RSVP is a preview.'
      : 'Thank you for letting us know. This RSVP is a preview.';
    confirmation.hidden = false;
    form.hidden = true;
    editResponse.hidden = Boolean(runtime?.rsvpUrl);
    confirmation.tabIndex = -1;
    confirmation.focus({ preventScroll: true });
  });

  const editResponse = document.createElement('button');
  editResponse.type = 'button';
  editResponse.className = 'invitation-button rsvp-edit';
  editResponse.textContent = 'Edit response';
  editResponse.hidden = true;
  rsvpCard.append(editResponse);
  editResponse.addEventListener('click', () => {
    form.hidden = false;
    confirmation.hidden = true;
    editResponse.hidden = true;
    form.elements.name.focus({ preventScroll: true });
  });

  const sectionPreview = runtime?.editorPreview &&
    new URLSearchParams(window.EA_RENDER_QUERY || location.search).has('previewSection');
  if (!sectionPreview && !reducedMotion.matches && 'IntersectionObserver' in window) {
    const selector =
      '.invitation-shell > :is(h2, h3, p, address, figure, img, a, .countdown-grid, .gift-details, .rsvp-envelope), ' +
      ':is(.transport-copy, .invitation-closing) > *, .day-event :is(.day-time, h3, p), ' +
      '.stay-card > :is(h3, p, a), .stay-details > :is(p, address), ' +
      '.wedding-invitation-families [data-moti-bind], ' +
      '.portrait-heading, .portrait-copy, .portrait-locket, .scratch-tools, .portrait-ending';
    const watching = new Set();
    const visibleFraction = .12;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (isIntersecting && intersectionRatio >= visibleFraction && !target.hasAttribute('data-revealed')) {
          reveal(target, 'animated');
        }
      }
    }, { threshold: visibleFraction });

    function reveal(piece, mode) {
      piece.dataset.revealed = mode;
      observer.unobserve(piece);
      watching.delete(piece);
    }

    function showLinkedSection() {
      const section = content.querySelector(':target')?.closest('section, footer');
      if (!section) return;
      for (const piece of section.querySelectorAll('[data-reveal]')) reveal(piece, 'immediate');
    }

    function watchNewPieces() {
      for (const piece of watching) {
        if (content.contains(piece)) continue;
        observer.unobserve(piece);
        watching.delete(piece);
      }
      for (const piece of content.querySelectorAll(selector)) {
        if (piece.hasAttribute('data-reveal')) continue;
        piece.dataset.reveal = '';
        watching.add(piece);
        observer.observe(piece);
      }
      showLinkedSection();
    }
    content.addEventListener('focusin', event => {
      const piece = event.target.closest('[data-reveal]');
      if (piece) reveal(piece, 'immediate');
    });
    window.addEventListener('hashchange', showLinkedSection);
    document.addEventListener('everafter:moti-content-updated', watchNewPieces);
    watchNewPieces();
  }
})();
