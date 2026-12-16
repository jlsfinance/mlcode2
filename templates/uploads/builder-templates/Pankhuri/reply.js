// A published project receives real replies. The editor and public demos only
// show a local proof, even if a preview URL includes a project identifier.
window.startPankhuriReply = function startPankhuriReply(config, context) {
  'use strict';
  const { signal, projectId, params } = context;
  if (signal?.aborted || !context.enabled('rsvp') || context.card) return;
  const section = document.querySelector('#reply');
  const $ = selector => section.querySelector(selector);
  const { formatDay } = window.WeddingKeepsakeModel;
  const live = Boolean(context.published && projectId && !context.builder && !context.demo && !context.inline &&
    !['demo', 'builder', 'preview', 'silentPreview', 'cardPreview', 'staticPreview', 'draftKey'].some(key => params?.has(key)));
  const form = $('#pr-form'), guest = $('#pr-name'), count = $('#pr-count'), note = $('#pr-message');
  const party = $('.pr-attend'), events = $('.pr-events');
  const submit = $('button[type=submit]'), status = $('#pr-form [role=status]');
  const review = $('#pr-review'), edit = $('#pr-edit');
  const action = live ? 'Send my reply' : 'Preview reply';
  const prompt = live ? 'Your reply goes privately to the couple.' : 'Preview only. Your reply will not be sent.';
  const stepButtons = [...party.querySelectorAll('[data-change]')];
  let pending, previous, sent = false;

  function write(node, value) {
    node.textContent = value;
    node.hidden = !value;
  }
  const { heading, subtext, deadline } = config.rsvp;
  const title = $('#pr-title');
  const last = heading.lastIndexOf(' ');
  write(title, heading);
  if (last > 0 && !heading.includes('\n')) {
    const accent = document.createElement('em');
    accent.textContent = heading.slice(last + 1);
    title.replaceChildren(heading.slice(0, last + 1), accent);
  }
  const until = formatDay(deadline, { day: 'numeric', month: 'long', year: 'numeric' });
  write($('[data-subtext]'), subtext);
  write($('[data-deadline]'), until ? 'Kindly reply by ' + until : '');
  $('.pr-heading').hidden = !heading && !subtext && !until;
  const names = [config.couple.bride, config.couple.groom].filter(Boolean).join(' & ');
  write($('.pr-greeting p'), names ? 'Dear ' + names + ',' : '');

  // Keep the programme's order. A row can hold two celebrations on the same day.
  const programme = context.enabled('events') ? config.events.filter(event => event.name.trim()) : [];
  let row, day;
  const options = (globalThis.EA_RSVP_EVENTS?.choices(programme) || programme).map(event => {
    if (!row || day !== event.date || row.childElementCount === 3) {
      day = event.date;
      row = document.createElement('div');
      row.className = 'pr-days';
      const date = document.createElement('span');
      date.textContent = formatDay(day, { day: 'numeric', month: 'short' });
      row.append(date);
      events.append(row);
    }
    const label = document.createElement('label'), box = document.createElement('input');
    box.type = 'checkbox';
    box.name = 'event';
    box.value = event.id;
    label.append(box, event.name);
    row.append(label);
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
    status.textContent = prompt;
  }
  for (const button of stepButtons) button.addEventListener('click', () => {
    const next = (count.valueAsNumber || 0) + Number(button.dataset.change);
    count.value = Math.max(+count.min, Math.min(+count.max, Math.round(next)));
    sync();
  }, { signal });

  function confirm(reply) {
    const total = reply.headcount;
    $('.pr-text').textContent = [
      reply.guest_name,
      total ? 'Attending · ' + total + (total === 1 ? ' guest' : ' guests') : 'Unable to attend',
      reply.events.join(', '), reply.message
    ].filter(Boolean).join('\n');
    $('#pr-review .pr-instructions').textContent = live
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
      body, key: window.crypto?.randomUUID?.() || 'pankhuri-' + Date.now() + '-' + Math.random().toString(36).slice(2)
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
  form.hidden = false;
};
