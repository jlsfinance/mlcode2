// Replies are scoped to the current render. Only a published invitation may
// contact the couple's guest list. Previewing never persists a guest's details.
window.bindMograReply = function bindMograReply(config, context) {
  'use strict';
  const { signal, params, projectId } = context;
  const $ = selector => document.querySelector(selector);
  const form = $('#reply');
  if (!form || signal?.aborted || !context.enabled('rsvp') || context.card) return;

  const live = Boolean(context.published && projectId && !context.demo && !context.builder && !context.inline &&
    !['demo', 'builder', 'preview', 'silentPreview', 'cardPreview', 'staticPreview', 'draftKey'].some(flag => params?.has(flag)));
  const guest = $('#guest'), count = $('#count'), note = $('#wish');
  const coming = $('#coming'), which = $('#which');
  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector('.explain'), result = $('#message'), edit = $('#edit');
  const prompt = live ? 'Your reply goes privately to the couple.' : 'Preview only. Your reply will not be sent.';
  const action = live ? 'Send my reply' : 'Preview reply';
  const activities = context.enabled('events') ? config.events.filter(item => item.name.trim()) : [];

  // Keep the approved default of attending all celebrations. Use stable IDs
  // for selection and send full event names, independent of short tab labels.
  which.replaceChildren(which.querySelector('legend'));
  const options = (globalThis.EA_RSVP_EVENTS?.choices(activities) || activities).map(item => {
    const label = document.createElement('label'), box = document.createElement('input');
    box.type = 'checkbox';
    box.name = 'events';
    box.checked = box.defaultChecked = true;
    box.value = item.id;
    const title = document.createElement('span');
    title.textContent = item.short || item.name;
    label.append(box, title);
    which.append(label);
    return { box, name: item.name };
  });
  which.hidden = !options.length;
  let pending = null, sent = false, previous = null;

  function sync() {
    const yes = form.elements.yes.value === 'yes';
    coming.hidden = !yes;
    which.disabled = !yes || !options.length;
    count.disabled = !yes;
    count.required = yes;
    if (!yes) count.setCustomValidity('');
    options[0]?.box.setCustomValidity(yes && !options.some(({ box }) => box.checked) ? 'Choose at least one celebration.' : '');
  }

  function change(event) {
    if (pending || sent) return;
    event.target.setCustomValidity?.('');
    status.textContent = prompt;
    sync();
  }

  function show(reply) {
    const joining = reply.response === 'yes';
    const lines = [
      reply.guest_name,
      joining ? (reply.headcount === 1 ? 'Attending · 1 guest' : 'Attending · ' + reply.headcount + ' guests') : 'Unable to attend',
      reply.events.join(', '), reply.message
    ];
    $('#draft').textContent = lines.filter(Boolean).join('\n');
    $('#ack').textContent = live ? 'Thank you. Your reply has been sent to the couple.' : 'This is a preview. No reply was sent.';
    edit.hidden = live;
    form.hidden = true;
    result.hidden = false;
    result.tabIndex = -1;
    result.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'center', behavior: document.documentElement.classList.contains('gentle') ? 'instant' : 'smooth' });
  }

  async function send(reply) {
    const body = JSON.stringify(reply);
    // Reuse the same key after a lost response. A changed reply gets a new key.
    if (previous?.body !== body) previous = {
      body, key: window.crypto?.randomUUID?.() || 'mogra-' + Date.now() + '-' + Math.random().toString(36).slice(2)
    };
    const controller = pending = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    const active = [...form.elements].filter(element => !element.disabled);
    const focus = document.activeElement;
    active.forEach(element => { element.disabled = true; });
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
        if (result.code === 'RSVP_CLOSED') status.textContent = 'This invitation is no longer collecting replies. Please contact the hosts.';
        else if (result.code === 'RSVP_EVENTS_HIDDEN') status.textContent = 'The hosts updated their celebrations. Please reopen the invitation to reply.';
        else if (response.status === 429) status.textContent = 'Too many attempts. Please try again later.';
        else throw new Error('Reply not confirmed');
        return;
      }
      sent = true;
      previous = null;
      submit.textContent = 'Reply sent';
      form.reset();
      show(reply);
    } catch {
      if (!signal?.aborted) status.textContent = 'We could not confirm your reply. Check your connection and try again.';
    } finally {
      clearTimeout(timeout);
      pending = null;
      form.removeAttribute('aria-busy');
      if (!sent && !signal?.aborted) {
        active.forEach(element => { element.disabled = false; });
        submit.textContent = action;
        if (form.contains(focus) && document.activeElement === document.body) focus.focus({ preventScroll: true });
      }
    }
  }

  function respond(event) {
    event.preventDefault();
    if (pending || sent || form.hidden || signal?.aborted || !context.enabled('rsvp')) return;
    sync();
    const name = guest.value.trim(), message = note.value.trim(), attendance = form.elements.yes.value;
    guest.setCustomValidity(!name ? 'Please enter your name.' : name.length > guest.maxLength ? 'Please shorten your name.' : '');
    count.setCustomValidity(attendance === 'yes' && !/^(?:[1-9]|10)$/.test(count.value) ? 'Choose a guest count from 1 to 10.' : '');
    note.setCustomValidity(message.length > note.maxLength ? 'Please shorten your note.' : '');
    if (!form.reportValidity() || !['yes', 'no'].includes(attendance)) return;
    const reply = {
      guest_name: name, response: attendance,
      headcount: attendance === 'yes' ? Number(count.value) : 0,
      events: attendance === 'yes' ? options.filter(({ box }) => box.checked).map(({ name }) => name) : [],
      message
    };
    if (live) return send(reply);
    show(reply);
  }

  status.textContent = prompt;
  submit.textContent = action;
  form.querySelector('[name="yes"]').required = true;
  sync();
  form.addEventListener('input', change, { signal });
  form.addEventListener('change', change, { signal });
  form.addEventListener('submit', respond, { signal });
  edit.addEventListener('click', () => {
    if (live) return;
    result.hidden = true;
    form.hidden = false;
    guest.focus();
  }, { signal });
  signal?.addEventListener('abort', () => pending?.abort(), { once: true });
};
