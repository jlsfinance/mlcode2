// Only a published invitation can send replies. Builder and demo responses
// stay on this page, even when the URL includes a project identifier.
window.doriReply = function doriReply(config, context) {
  'use strict';
  const { signal, projectId, params } = context;
  if (signal?.aborted || context.card || !context.enabled('rsvp')) return;
  const section = document.querySelector('#reply');
  const $ = selector => section.querySelector(selector);
  const { formatDay } = window.WeddingKeepsakeModel;
  const live = Boolean(context.published && projectId && !context.builder && !context.demo && !context.inline &&
    !['demo', 'builder', 'preview', 'silentPreview', 'cardPreview', 'staticPreview', 'draftKey'].some(key => params?.has(key)));

  // The strands have the same end points. As they drop, the eyelet carries
  // the same pearl pendant the guest pulled on the silk cover.
  const strand = (id, curve, size) => `
    <g fill="none" stroke-linecap="round" stroke="#a6713a" stroke-width="1.25">
      <path id="dr-${id}" d="${curve}"/>
      <g stroke-dasharray=".1 ${size}" stroke-width="${size - .3}">
        <use href="#dr-${id}" stroke="#966035"/>
        <use href="#dr-${id}" stroke="#fff1d9" transform="translate(0 -.65)" stroke-width="${size - 1}"/>
        <use href="#dr-${id}" stroke="#fff" transform="translate(-.5 -1.2)" stroke-width="${size / 3}"/>
      </g>
    </g>`;
  const necklace = `
    <div class="reply-necklace" aria-hidden="true">
      <div class="reply-chains">
        <svg viewBox="0 0 340 80" width="340" height="80">
          ${strand('upper', 'M0 6 Q95 63 170 43 Q245 63 340 6', 4.1)}
          ${strand('lower', 'M0 6 Q89 99 170 43 Q251 99 340 6', 6)}
        </svg>
      </div>
      <div class="reply-jewel"><i></i></div>
    </div>`;

  // Only static artwork and controls go in this string. All personal copy
  // (including the guest's reply) is inserted as text.
  section.innerHTML = `
    <header class="reply-heading">
      <h2 id="reply-title"></h2>
      <p data-reply-subtext></p>
      <p data-deadline></p>
    </header>
    <div class="reply-folio" data-reveal="3550">
      <div class="reply-page">
        <div class="reply-frontispiece" data-anchor>
          ${necklace}
          <div class="reply-sash"><p data-reply-greeting></p></div>
        </div>
        <form id="reply-form" novalidate>
          <label for="reply-name">Your name</label>
          <input id="reply-name" name="guest" autocomplete="name" maxlength="80" required>
          <fieldset>
            <legend>Will you join us?</legend>
            <div class="reply-choices">
              <label><input type="radio" name="attendance" value="yes" checked required><span>Yes, gladly</span></label>
              <label><input type="radio" name="attendance" value="no"><span>No, with love</span></label>
            </div>
          </fieldset>
          <div class="reply-attend">
            <div class="reply-total">
              <label for="reply-count">Guests <small>(including you)</small></label>
              <div class="reply-count">
                <button type="button" aria-label="One fewer guest" data-change="-1" disabled>−</button>
                <input id="reply-count" name="count" type="number" inputmode="numeric" min="1" max="20" step="1" value="1" required>
                <button type="button" aria-label="One more guest" data-change="1">+</button>
              </div>
            </div>
            <fieldset class="reply-events">
              <legend>Which celebrations?</legend>
              <div class="reply-list"></div>
            </fieldset>
          </div>
          <label for="reply-message">A wish for us <small>(optional)</small></label>
          <textarea rows="2" name="note" id="reply-message" maxlength="500"></textarea>
          <button type="submit" aria-describedby="reply-status"></button>
          <p role="status" id="reply-status" class="reply-instructions"></p>
        </form>
        <div id="reply-review" hidden role="status" tabindex="-1">
          <div class="reply-knot" aria-hidden="true"></div>
          <p class="reply-text"></p>
          <p class="reply-instructions"></p>
          <button id="reply-edit" type="button">Edit reply</button>
        </div>
      </div>
    </div>`;

  const form = $('#reply-form'), guest = $('#reply-name'), count = $('#reply-count'), note = $('#reply-message');
  const party = $('.reply-attend'), events = $('.reply-events');
  const submit = $('button[type=submit]'), status = $('#reply-status');
  const review = $('#reply-review'), edit = $('#reply-edit');
  const action = live ? 'Send my reply' : 'Preview reply';
  const prompt = live ? 'Your reply goes privately to the couple.' : 'Preview only. Your reply will not be sent.';
  const stepButtons = [...party.querySelectorAll('[data-change]')];
  let pending, previous, sent = false;

  function write(node, value) {
    node.textContent = value;
    node.hidden = !value;
  }
  const { heading, subtext, deadline } = config.rsvp;
  const title = $('#reply-title');
  const last = heading.lastIndexOf(' ');
  write(title, heading);
  if (last > 0 && !heading.includes('\n')) {
    const accent = document.createElement('em');
    accent.textContent = heading.slice(last + 1);
    title.replaceChildren(heading.slice(0, last + 1), accent);
  }
  const until = formatDay(deadline, { day: 'numeric', month: 'long', year: 'numeric' });
  write($('[data-reply-subtext]'), subtext);
  write($('[data-deadline]'), until ? 'Kindly reply by ' + until : '');
  $('.reply-heading').hidden = !heading && !subtext && !until;
  const names = [config.couple.bride, config.couple.groom].filter(Boolean).join(' & ');
  write($('[data-reply-greeting]'), names ? 'Dear ' + names + ',' : '');
  $('.reply-sash').hidden = !names;

  // Keep each celebration and its date together, in the host's programme order.
  const programme = context.enabled('events') ? config.events.filter(event => event.name.trim()) : [];
  const options = (globalThis.EA_RSVP_EVENTS?.choices(programme) || programme).map(event => {
    const label = document.createElement('label'), box = document.createElement('input');
    box.type = 'checkbox';
    box.name = 'event';
    box.value = event.id;
    const name = document.createElement('span');
    name.textContent = event.name;
    label.append(box, name);
    const day = formatDay(event.date, { day: 'numeric', month: 'short' });
    if (day) {
      const date = document.createElement('time');
      date.dateTime = event.date;
      date.textContent = day;
      label.append(date);
    }
    $('.reply-list').append(label);
    return { box, name: event.name };
  });
  events.hidden = !options.length;

  function sync() {
    const joining = form.elements.attendance.value === 'yes';
    party.hidden = !joining;
    events.disabled = !joining || !options.length;
    count.disabled = !joining;
    count.required = joining;
    guest.setCustomValidity(guest.value.trim() ? '' : 'Please enter your name.');
    stepButtons[0].disabled = !joining || count.valueAsNumber <= +count.min;
    stepButtons[1].disabled = !joining || count.valueAsNumber >= +count.max;
    options[0]?.box.setCustomValidity(joining && !options.some(({ box }) => box.checked)
      ? 'Please choose at least one celebration.' : '');
    if (status.textContent !== prompt) status.textContent = prompt;
  }
  for (const button of stepButtons) button.addEventListener('click', () => {
    const next = (count.valueAsNumber || 0) + Number(button.dataset.change);
    count.value = Math.max(+count.min, Math.min(+count.max, Math.round(next)));
    sync();
  }, { signal });

  function confirm(reply) {
    const total = reply.headcount;
    $('.reply-text').textContent = [
      reply.guest_name,
      total ? 'Attending · ' + total + (total === 1 ? ' guest' : ' guests') : 'Unable to attend',
      reply.events.join(', '), reply.message
    ].filter(Boolean).join('\n');
    $('#reply-review .reply-instructions').textContent = live
      ? 'Thank you. Your reply has been sent to the couple.' : 'This is a preview. No reply was sent.';
    edit.hidden = live;
    form.hidden = true;
    review.hidden = false;
    $('.reply-folio').setAttribute('data-tied', '');
    review.focus({ preventScroll: true });
    review.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  async function send(reply) {
    const body = JSON.stringify(reply);
    // A retry with identical content must not add a second guest-list entry.
    if (previous?.body !== body) previous = {
      body, key: window.crypto?.randomUUID?.() || 'dori-' + Date.now() + '-' + Math.random().toString(36).slice(2)
    };
    const controller = pending = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    const active = [...form.elements].filter(el => !el.disabled);
    const focus = document.activeElement;
    active.forEach(el => { el.disabled = true; });
    form.setAttribute('aria-busy', 'true');
    submit.textContent = 'Sending…';
    status.textContent = 'Sending your reply…';
    try {
      const base = String(window.API_BASE || '/wedding-invitations').replace(/\/$/, '');
      const url = new URL(base + '/api/rsvp/' + encodeURIComponent(projectId), new URL(document.baseURI).origin);
      const response = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': previous.key },
        body, signal: controller.signal
      });
      const result = await response.json();
      if (signal?.aborted) return;
      if (!response.ok || result.ok !== true) {
        if (result.code === 'RSVP_CLOSED') status.textContent = 'The couple is no longer collecting replies. Please contact them directly.';
        else if (result.code === 'RSVP_EVENTS_HIDDEN') status.textContent = 'The hosts updated their celebrations. Please reopen the invitation to reply.';
        else if (response.status === 429) status.textContent = 'Too many attempts. Please try again later.';
        else throw new Error('Reply not confirmed');
        return;
      }
      sent = true;
      previous = null;
      submit.textContent = 'Reply sent';
      form.reset();
      confirm(reply);
    } catch {
      if (!signal?.aborted) status.textContent = 'We could not confirm your reply. Check your connection and try again.';
    } finally {
      clearTimeout(timeout);
      pending = null;
      form.removeAttribute('aria-busy');
      if (!sent && !signal?.aborted) {
        active.forEach(el => { el.disabled = false; });
        submit.textContent = action;
        if (form.contains(focus) && document.activeElement === document.body) focus.focus({ preventScroll: true });
      }
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (pending || sent || form.hidden || signal?.aborted || !context.enabled('rsvp')) return;
    sync();
    if (!form.reportValidity()) return;
    const response = form.elements.attendance.value;
    const reply = {
      guest_name: guest.value.trim(), response,
      headcount: response === 'yes' ? count.valueAsNumber : 0,
      events: response === 'yes' ? options.filter(({ box }) => box.checked).map(({ name }) => name) : [],
      message: note.value.trim()
    };
    if (live) send(reply);
    else confirm(reply);
  }, { signal });
  edit.addEventListener('click', () => {
    if (live) return;
    review.hidden = true;
    $('.reply-folio').removeAttribute('data-tied');
    form.hidden = false;
    guest.focus({preventScroll:true});
    guest.scrollIntoView({block:'center',behavior:'instant'});
  }, { signal });
  form.addEventListener('input', sync, { signal });
  form.addEventListener('change', sync, { signal });
  signal?.addEventListener('abort', () => pending?.abort(), { once: true });
  submit.textContent = action;
  sync();
};
