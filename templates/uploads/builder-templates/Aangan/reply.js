// Only a published invitation can send replies. Builder and demo responses
// stay on this page, even when the URL includes a project identifier.
window.aanganReply = function aanganReply(config, context) {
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
    <div class="reply-folio" data-reveal="3200">
      <div class="reply-page">
        <div class="reply-frontispiece" data-anchor>
          <svg class="reply-mail" aria-hidden="true" viewBox="0 0 300 88" stroke-linejoin="round" fill="none">
            <defs>
              <linearGradient id="reply-fold" x2=".35" y2="1">
                <stop stop-color="#fff"/><stop offset=".68" stop-color="#d5edfa"/><stop offset="1" stop-color="#8eb7d3"/>
              </linearGradient>
              <linearGradient id="reply-sunset" x2="0" y2="1">
                <stop stop-color="#9cd3ec"/><stop offset=".72" stop-color="#ffefbf"/>
              </linearGradient>
              <g id="reply-window">
                <path fill="#ffda9f" d="M0 0V-7Q0-10 4-12Q8-10 8-7V0Z"/>
                <path fill="#a14045" d="M1.5 0V-7Q1.5-9 4-10Q6.5-9 6.5-7V0Z"/>
              </g>
            </defs>
            <path class="reply-trail" stroke="#b18045" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="2 5"
              d="M-6 63C37 85 78 20 46 24C22 27 48 77 98 40"/>
            <g class="reply-bird">
              <g class="reply-wings" stroke="#5b85a6" stroke-width=".7">
                <path fill="#badbec" d="M129 44L126 7L149 50L95 69L111 46L78 32L118 36Z"/>
                <path fill="url(#reply-fold)" d="M88 20L125 44L154 30L166 40L154 38L140 60L112 61L89 68L104 48Z"/>
                <path fill="#8dbada" stroke="none" d="M91 65L108 48L131 54L143 43L139 59L113 60Z"/>
                <path fill="url(#reply-fold)" d="M105 49L96 5L134 54Z"/>
                <path fill="#f0fbff" stroke="none" d="M107 47L97 8L126 52Z"/>
                <path fill="#bb722f" stroke="none" d="M154 31L166 40L154 38Z"/>
                <circle cx="150" cy="36" r="1.3" fill="#193f60" stroke="none"/>
                <g transform="rotate(16 164 40)" stroke="#a32b50" stroke-width=".8">
                  <path d="M164 39L175 49H153Z" stroke="#b18045"/>
                  <rect x="151" y="47" width="26" height="17" rx="1" fill="#ff9a8c"/>
                  <path fill="#ffdbbe" d="M151 47L164 57L177 47Z"/>
                  <circle cx="164" cy="57" r="2" fill="#be6732" stroke="#ffedac"/>
                </g>
              </g>
            </g>
            <g class="reply-stamp">
              <g transform="rotate(7 252 44)">
                <rect x="226" y="10" width="52" height="66" fill="#fffbf1" stroke="#fffbf1" stroke-width="5.5" stroke-dasharray=".1 5.8" stroke-linecap="round"/>
                <path d="M229 13H275V73H229Z" fill="url(#reply-sunset)" stroke="#bc894c"/>
                <circle cx="239" cy="25" r="6" fill="#fff6bc"/>
                <path fill="#c95c56" d="M229 69V41H243V34H261V41H275V69Z"/>
                <path fill="#f68e6d" d="M242 34Q243 26 252 23Q261 26 262 34M230 41Q231 35 236 33Q241 35 242 41M262 41Q263 35 268 33Q273 35 274 41M229 53H275V69H229Z"/>
                <path fill="#f7bb47" d="M252 24V16L261 18L253 20V24M235 34L236 29L237 34M267 34L268 29L269 34"/>
                <path stroke="#ffe1a9" stroke-width="2" d="M241 34H263M229 41H243M261 41H275M229 54H275M229 69H275"/>
                <use href="#reply-window" x="232" y="67"/><use href="#reply-window" x="264" y="67"/>
                <use href="#reply-window" x="248" y="50"/>
                <use href="#reply-window" transform="translate(246 68) scale(1.5 1.3)"/>
                <use href="#reply-window" transform="translate(233 52) scale(.75)"/>
                <use href="#reply-window" transform="translate(265 52) scale(.75)"/>
              </g>
            </g>
            <g class="reply-postmark" stroke="#275571" stroke-width="1.35">
              <circle cx="217" cy="51" r="22"/>
              <circle cx="217" cy="51" r="18.5" stroke-dasharray="1 2.6"/>
              <path d="M217 61C195 47 212 36 217 46C222 36 239 47 217 61Z" fill="#e17171"/>
              <path d="M240 46q6-4 13 0t13 0M240 51q6-4 13 0t13 0M240 56q6-4 13 0t13 0"/>
            </g>
          </svg>
          <p data-reply-greeting></p>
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
              <div class="reply-tickets"></div>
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
    $('.reply-tickets').append(label);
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
      body, key: window.crypto?.randomUUID?.() || 'aangan-' + Date.now() + '-' + Math.random().toString(36).slice(2)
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
