// Only a published invitation can send replies. Builder and demo responses
// stay on this page, even when the URL includes a project identifier.
window.mayurReply = function mayurReply(config, context) {
  'use strict';
  const { signal, projectId, params } = context;
  if (signal?.aborted || context.card || !context.enabled('rsvp')) return;
  const section = document.querySelector('#reply');
  const $ = selector => section.querySelector(selector);
  const { formatDay } = window.WeddingKeepsakeModel;
  const live = Boolean(context.published && projectId && !context.builder && !context.demo && !context.inline &&
    !['demo', 'builder', 'preview', 'silentPreview', 'cardPreview', 'staticPreview', 'draftKey'].some(key => params?.has(key)));

  // Only static artwork and controls go in this string. All personal copy
  // (including the guest's reply) is inserted as text.
  section.innerHTML = `
    <header class="reply-heading">
      <h2 id="reply-title"></h2>
      <p data-reply-subtext></p>
      <p data-deadline></p>
    </header>
    <div class="reply-folio" data-reveal="2700">
      <div class="reply-page">
        <div class="reply-frontispiece" data-anchor>
          <svg class="reply-plumes" aria-hidden="true" viewBox="0 0 180 54" stroke-linecap="round" stroke-linejoin="round" stroke="#985d22" fill="none">
            <defs>
              <linearGradient id="reply-gilt" x2="0.6" y2="1">
                <stop stop-color="#956320"/><stop offset=".38" stop-color="#f3c979"/>
                <stop offset=".66" stop-color="#ad762d"/><stop offset="1" stop-color="#754013"/>
              </linearGradient>
              <g id="reply-plume">
                <path d="M90 51C89 36 68 23 90 2C112 23 91 36 90 51Z" fill="#136565" stroke="url(#reply-gilt)" stroke-width="1.4"/>
                <path d="M90 46Q90 37 82 31M90 40Q82 32 80 26M90 36Q81 28 80 20M90 46Q90 37 98 31M90 40Q98 32 100 26M90 36Q99 28 100 20" stroke="#f3d38a" stroke-width=".7"/>
                <path d="M90 32C79 26 81 16 90 8C99 16 101 26 90 32Z" fill="url(#reply-gilt)" stroke="#e8c87c"/>
                <path d="M90 28C79 23 88 14 90 13C92 14 101 23 90 28Z" fill="#51b8b2" stroke="none"/>
                <path d="M90 25C85 24 85 16 90 16.5C95 16 95 24 90 25Z" fill="#0e234d" stroke="none"/>
              </g>
              <g id="reply-scroll">
                <path class="reply-trace" d="M90 49C61 55 44 23 24 32S24 48 30 42C34 38 27 35 25 39M16 37Q12 34 4 38M42 33Q39 27 26 26M52 39Q42 39 38 44" pathLength="1"/>
                <path d="M23 32Q16 33 13 25Q23 24 23 32M28 26Q23 28 20 23Q26 22 28 26M43 33Q34 36 33 28Q41 28 43 33M58 42Q46 41 43 49Q56 49 58 42M53 39Q46 38 47 29Q54 31 53 39Z" fill="url(#reply-gilt)" stroke-width=".5"/>
                <path d="M14 36Q7 42 1 38Q7 32 14 36M38 44Q35 50 29 48Q32 43 38 44" fill="#136565" stroke-width=".6"/>
                <circle cx="38" cy="22" r="1.6" fill="#993e38" stroke-width=".6"/>
              </g>
              <g id="reply-corner" fill="none" stroke="#ae792d" stroke-width=".9" stroke-linecap="round">
                <path d="M0 30Q7 30 7 23Q18 19 16 13Q13 8 10 13Q9 16 13 15M30 0Q30 7 23 7Q19 18 13 16"/>
                <path d="M4 4Q18 2 19 6Q11 5 4 13M4 4Q2 18 6 19Q5 11 13 4Z" fill="url(#reply-gilt)"/>
                <path d="M17 17Q25 15 25 25Q15 25 17 17Z" fill="#176163"/>
                <path d="M17 17L26 26" stroke="#ebc676"/>
                <circle cx="31" cy="31" r="1.5" fill="#934122"/>
              </g>
            </defs>
            <use href="#reply-scroll"/><use href="#reply-scroll" transform="translate(180) scale(-1 1)"/>
            <use class="reply-feather" href="#reply-plume"/>
            <use class="reply-feather reply-east" href="#reply-plume"/>
            <use href="#reply-plume"/>
            <circle cx="90" cy="49" r="3" fill="#932e2b" stroke="url(#reply-gilt)" stroke-width="1.8"/>
          </svg>
          <p data-reply-greeting></p>
        </div>
        <div class="reply-corners" aria-hidden="true">
          <svg viewBox="0 0 34 34"><use href="#reply-corner"/></svg>
          <svg viewBox="0 0 34 34"><use href="#reply-corner"/></svg>
          <svg viewBox="0 0 34 34"><use href="#reply-corner"/></svg>
          <svg viewBox="0 0 34 34"><use href="#reply-corner"/></svg>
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
            </fieldset>
          </div>
          <label for="reply-message">A wish for us <small>(optional)</small></label>
          <textarea rows="2" name="note" id="reply-message" maxlength="500"></textarea>
          <button type="submit" aria-describedby="reply-status"></button>
          <p role="status" id="reply-status" class="reply-instructions"></p>
        </form>
        <div id="reply-review" hidden role="status" tabindex="-1">
          <h3>Your reply</h3>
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

  // Keep each celebration and its date together, in the host's programme order.
  const programme = context.enabled('events') ? config.events.filter(event => event.name.trim()) : [];
  const options = (globalThis.EA_RSVP_EVENTS?.choices(programme) || programme).map(event => {
    const label = document.createElement('label'), box = document.createElement('input');
    box.type = 'checkbox';
    box.name = 'event';
    box.value = event.id;
    label.append(box, event.name);
    const day = formatDay(event.date, { day: 'numeric', month: 'short' });
    if (day) {
      const date = document.createElement('time');
      date.dateTime = event.date;
      date.textContent = day;
      label.append(date);
    }
    events.append(label);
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
    review.focus({ preventScroll: true });
    review.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  async function send(reply) {
    const body = JSON.stringify(reply);
    // A retry with identical content must not add a second guest-list entry.
    if (previous?.body !== body) previous = {
      body, key: window.crypto?.randomUUID?.() || 'mayur-' + Date.now() + '-' + Math.random().toString(36).slice(2)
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
    form.hidden = false;
    guest.focus();
  }, { signal });
  form.addEventListener('input', sync, { signal });
  form.addEventListener('change', sync, { signal });
  signal?.addEventListener('abort', () => pending?.abort(), { once: true });
  submit.textContent = action;
  sync();
};
