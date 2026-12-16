// Only a published invitation can send replies. Builder and demo responses
// stay on this page, even when the URL includes a project identifier.
window.jhoolaReply = function jhoolaReply(config, context) {
  'use strict';
  const { signal, projectId, params } = context;
  if (signal?.aborted || context.card || !context.enabled('rsvp')) return;
  const section = document.querySelector('#reply');
  const $ = selector => section.querySelector(selector);
  const { formatDay } = window.WeddingKeepsakeModel;
  const live = Boolean(context.published && projectId && !context.builder && !context.demo && !context.inline &&
    !['demo', 'builder', 'preview', 'silentPreview', 'cardPreview', 'staticPreview', 'draftKey'].some(key => params?.has(key)));

  const stamp = `
    <svg viewBox="0 0 72 84" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">
      <circle cx="52" cy="24" r="11.5" stroke="none" fill="#fdcf81"/>
      <path fill="#de8893" stroke="none" d="M0 49Q8 35 21 43T44 45Q55 39 60 44T72 42V60H0Z"/>
      <path fill="#993e56" stroke="none" d="M0 51Q9 46 14 51T35 52T58 47T72 49V60H0Z"/>
      <path fill="#ffdda9" d="M17 31Q18 23 25 21Q31 19 32 13Q34 19 40 21Q47 23 48 31Z"/>
      <path d="M32 15V9m-3 6h6M26 21Q21 25 23 31m15-10q6 4 4 10M32 18Q26 24 28 31M32 18Q38 24 37 31"/>
      <path fill="#fff4d1" d="M12 30H53L48 34H16Z M16 35H48V56H45V43Q45 39 40 39Q36 39 35 43V56H30V43Q30 39 25 39Q20 39 20 43V56H16Z M12 56H53V59H12Z"/>
      <path stroke-width="1.3" d="M13 38Q18 35 18 30m0 5h29M7 58h56M1 61h70"/>
      <g class="post-water" stroke="#fff1c5" stroke-width="1.5">
        <path d="M13 64h12m4 0h26M18 67h8m3 0h10m4 0h6M14 70h10m4 0h3m5 0h16M5 73h10m3 0h4m9 0h13M27 76h12m-18 3h7"/>
      </g>
      <path d="M9 15q3-2.5 6 1 2-4 5-3m26 2q2-2 4 .6 1-3 4-2"/>
    </svg>`;
  const postmark = `
    <svg viewBox="0 0 112 52" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
      <g stroke-linecap="round">
        <path d="M1 18q12 5 26 0t27 0 27 0M1 24q12 5 26 0t27 0 27 0M1 30q12 5 26 0t27 0 27 0"/>
        <circle cx="86" cy="26" r="24"/><circle cx="86" cy="26" r="20"/>
        <path d="M75 26q11 0 11 11-11 0-11-11Zm22 0q-11 0-11 11 11 0 11-11ZM86 14q-8 8 0 17 8-9 0-17Z"/>
      </g>
    </svg>`;

  // Only static artwork and controls go in this string. All personal copy
  // (including the guest's reply) is inserted as text.
  section.innerHTML = `
    <header class="reply-heading">
      <h2 id="reply-title"></h2>
      <p data-reply-subtext></p>
      <p data-deadline></p>
    </header>
    <div class="reply-folio" data-reveal="3250">
      <div class="reply-page">
        <div class="reply-frontispiece" data-anchor>
          <div class="reply-card">
            <p data-reply-greeting></p>
            <div class="reply-stamp" aria-hidden="true">
              ${stamp}
              <span class="reply-postmark">${postmark}</span>
            </div>
          </div>
          <div class="reply-pocket" aria-hidden="true"><i></i></div>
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
    $('.reply-folio').setAttribute('data-stamped', '');
    review.focus({ preventScroll: true });
    review.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  async function send(reply) {
    const body = JSON.stringify(reply);
    // A retry with identical content must not add a second guest-list entry.
    if (previous?.body !== body) previous = {
      body, key: window.crypto?.randomUUID?.() || 'jhoola-' + Date.now() + '-' + Math.random().toString(36).slice(2)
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
    $('.reply-folio').removeAttribute('data-stamped');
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
