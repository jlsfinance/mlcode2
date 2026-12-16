// Only a published invitation can send replies. Builder and demo responses
// stay on this page, even when the URL includes a project identifier.
window.jaimalaReply = function jaimalaReply(config, context) {
  'use strict';
  const { signal, projectId, params } = context;
  if (signal?.aborted || context.card || !context.enabled('rsvp')) return;
  const section = document.querySelector('#reply');
  const $ = selector => section.querySelector(selector);
  const { formatDay } = window.WeddingKeepsakeModel;
  const live = Boolean(context.published && projectId && !context.builder && !context.demo && !context.inline &&
    !['demo', 'builder', 'preview', 'silentPreview', 'cardPreview', 'staticPreview', 'draftKey'].some(key => params?.has(key)));

  // A pair of rose-ringed parakeets carry a note under the garden arch.
  // Paths are mirrored around the letter. Only the small birds and paper move.
  const arch = 'M0 104V98Q0 76 22 73Q20 54 53 53Q52 35 92 34Q98 16 136 20Q158 19 170 3Q182 19 204 20Q242 16 248 34Q288 35 287 53Q320 54 318 73Q340 76 340 98V104';
  const half = `
    <path d="M3 102C53 94 35 74 85 88S129 91 162 68" fill="none" stroke="#a87641" stroke-width="1.3"/>
    <path d="M4 101Q8 85 32 86Q27 98 4 101M27 93Q43 93 45 97Q40 102 27 93M40 86Q33 73 49 68Q52 77 40 86M94 91Q103 97 104 99Q89 102 94 91M116 90Q116 75 104 71Q102 85 116 90M126 88Q124 73 140 63Q144 81 126 88" fill="#668d72" stroke="#a58352" stroke-width=".6"/>
    <path d="M25 90L13 96M45 73L42 82M137 69L129 84M108 77L114 87" stroke="#efd799" stroke-width=".8"/>
    <g fill="url(#jm-rose)" stroke="#be7847" stroke-width=".65">
      <path d="M33 92Q21 90 24 76Q30 78 32 84Q34 79 40 79Q37 90 33 92Z"/>
      <path d="M117 93Q121 87 133 92Q130 94 126 95Q128 97 129 101Q121 101 117 93Z"/>
      <path d="M119 86Q105 80 112 63Q118 65 120 70Q121 62 124 60Q132 77 119 86Z"/>
    </g>
    <g class="jm-flight">
      <g class="jm-parakeet" stroke-width=".8" stroke-linejoin="round">
        <path d="M71 80L69 85L67 84M78 80L77 86L74 85" stroke="#8f542c" stroke-width="1.6" fill="none"/>
        <path d="M69 78Q58 91 17 96L62 74" fill="#168482" stroke="#926d41"/>
        <path d="M62 79Q42 92 20 95" fill="none" stroke="#fbce75"/>
        <path d="M48 81Q57 73 65 62Q76 58 79 51Q79 41 90 39Q102 38 102 53L92 58Q89 85 67 82Z" stroke="#946630" fill="url(#jm-green)"/>
        <path d="M78 55Q85 60 93 60" stroke="#0b5248" stroke-width="2.4" fill="none"/>
        <path d="M78 55Q86 61 92 61" stroke="#ff9180" stroke-width=".9" fill="none"/>
        <circle cx="94" cy="47" r="2.5" fill="#ffe594"/>
        <circle cx="94" cy="47" r="1.6" fill="#273f30"/>
        <circle cx="94.55" cy="46.35" r=".67" fill="#fff"/>
        <path d="M101 48Q110 49 107 57Q105 53 98 53Z" fill="#cb3535" stroke="#a64f35"/>
        <path d="M99 53L105 55Q105 58 99 57Z" fill="#94332c"/>
        <g class="jm-feathers">
          <path d="M79 60Q65 52 50 75L39 83Q48 84 55 82Q77 80 79 60Z" stroke="#a88a40" fill="url(#jm-wing)"/>
          <path d="M79 61Q65 68 47 80M75 68Q63 77 49 81M72 61Q65 61 54 74M71 74Q66 79 59 80" fill="none" stroke="#e2c680"/>
        </g>
      </g>
    </g>`;
  const crest = `
    <svg class="jm-arch" aria-hidden="true" viewBox="0 0 340 104">
      <defs>
        <linearGradient id="jm-gold"><stop stop-color="#985f28"/><stop offset=".25" stop-color="#f8d590"/><stop offset=".51" stop-color="#af682d"/><stop offset=".81" stop-color="#fce2a0"/><stop offset="1" stop-color="#96531f"/></linearGradient>
        <linearGradient id="jm-green" x2="0" y2="1"><stop stop-color="#acc851"/><stop offset=".6" stop-color="#8db44a"/><stop offset="1" stop-color="#d2c95b"/></linearGradient>
        <linearGradient id="jm-wing" x2="0" y2="1"><stop stop-color="#73a267"/><stop offset=".58" stop-color="#11806c"/><stop offset="1" stop-color="#294f70"/></linearGradient>
        <linearGradient id="jm-rose" x2="0" y2="1"><stop stop-color="#ba3451"/><stop offset="1" stop-color="#ffd1a6"/></linearGradient>
        <clipPath id="jm-pocket"><rect x="145" y="30" width="50" height="64"/></clipPath>
      </defs>
      <path d="${arch}" stroke="url(#jm-gold)" fill="#fffaed" stroke-width="2.7"/>
      <path d="${arch}" transform="translate(7 6) scale(.959 .943)" stroke="#cc9555" fill="none"/>
      <path class="jm-ink" d="${arch}" pathLength="1" transform="translate(11 10) scale(.936 .92)" stroke="#c47753" stroke-dasharray="1" fill="none" stroke-width=".8"/>
      ${half}
      <g transform="translate(340) scale(-1 1)">${half}</g>
      <g stroke="#ba7640" stroke-width="1.1" stroke-linejoin="round">
        <path d="M143 62L170 42L197 62V95H143Z" fill="#dd8b74"/>
        <g clip-path="url(#jm-pocket)"><g class="jm-card">
          <path d="M148 44H192V91H148Z" fill="#fffbef"/>
          <path d="M155 55H185M158 61H182M163 67H177" fill="none" stroke="#c29256"/>
        </g></g>
        <path d="M143 62L170 80L197 62V95H143Z" fill="#f8c8b2"/>
        <path d="M143 95L170 76L197 95Z" fill="#efaf9d"/>
        <circle cx="170" cy="79" r="6.6" fill="#be4355"/>
        <path d="M167 79L170 76L173 79L170 82Z" fill="#f9cc68" stroke="#ffe5bc"/>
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
    <div class="reply-folio" data-reveal="2850">
      <div class="reply-page">
        <div class="reply-frontispiece" data-anchor>
          ${crest}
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
    review.focus({ preventScroll: true });
    review.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  async function send(reply) {
    const body = JSON.stringify(reply);
    // A retry with identical content must not add a second guest-list entry.
    if (previous?.body !== body) previous = {
      body, key: window.crypto?.randomUUID?.() || 'jaimala-' + Date.now() + '-' + Math.random().toString(36).slice(2)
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
