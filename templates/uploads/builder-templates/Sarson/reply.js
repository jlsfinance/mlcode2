import { replyMode } from './guest-actions.js';

const instances = new WeakMap();
const STORAGE_KEY = 'everafter.sarson.sample-reply.v1';
const validParty = value => typeof value === 'number'
  ? Number.isInteger(value) && value >= 1 && value <= 6
  : typeof value === 'string' && /^[1-6]$/.test(value);

function normalizeStored(value, byId) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
      || typeof value.name !== 'string' || !['yes', 'no'].includes(value.attending)
      || value.wish != null && typeof value.wish !== 'string'
      || value.occasions != null && !Array.isArray(value.occasions)) return null;
  const name = value.name.trim(), wish = (value.wish || '').trim();
  if (!name || name.length > 100 || wish.length > 600 || value.attending === 'yes' && !validParty(value.party)) return null;
  return {
    name, attending: value.attending,
    party: value.attending === 'no' ? 0 : Number(value.party),
    occasions: value.attending === 'no' ? [] : [...new Set((value.occasions || [])
      .filter(item => byId.has(item)))],
    wish,
  };
}

/** Only the full sample may read or write this device's sample reply. */
export function initReply(context) {
  const form = document.getElementById('reply-form');
  if (!form || !context.enabled('rsvp')) return () => {};
  if (instances.has(form)) return instances.get(form);
  const mode = replyMode(context);
  const name = form.querySelector('#guest-name'), party = form.querySelector('#guest-count'), wish = form.querySelector('#guest-wish');
  const attendance = [...form.querySelectorAll('[name="attending"]')];
  const occasions = [...form.querySelectorAll('[name="occasion"]')];
  const byId = new Map(occasions.map(input => [input.value, input.dataset.eventName]));
  if (!name || !party || !wish || !attendance.length) return () => {};
  const joining = form.querySelector('[data-joining]');
  const status = document.getElementById('reply-status');
  const submitButton = form.querySelector('[type="submit"]');
  const submitLabel = document.getElementById('reply-submit-label') || submitButton;
  const notice = form.querySelector('[data-reply-saved]');
  const savedName = form.querySelector('[data-reply-saved-name]');
  const edit = form.querySelector('[data-reply-edit]');
  const listeners = [];
  const controls = [name, party, wish, ...attendance, ...occasions, submitButton].map(element => ({
    element, disabled: element.disabled, required: element.required,
    customValidity: element.validity.customError ? element.validationMessage : '',
  }));
  const originalJoining = joining?.hidden, originalNotice = notice?.hidden;
  const originalText = new Map([status, submitLabel, savedName].filter(Boolean).map(element => [element, element.textContent]));
  let hasSaved = false, lastAttendance = null, destroyed = false;
  let request, pending, submitted = false;
  const attending = () => attendance.find(input => input.checked)?.value || '';
  const selectedOccasions = () => [...new Set(occasions.filter(input => input.checked && byId.has(input.value)).map(input => input.value))];
  let yesDraft = { party: validParty(party.value) ? Number(party.value) : 1, occasions: selectedOccasions() };

  function listen(target, event, callback) {
    if (!target) return;
    target.addEventListener(event, callback);
    listeners.push(() => target.removeEventListener(event, callback));
  }
  function text(element, value) { if (element && element.textContent !== value) element.textContent = value; }
  function paintLabel() {
    if (mode === 'live') text(submitLabel, submitted ? 'Reply sent' : pending ? 'Sending…' : 'Send my reply');
    else if (mode === 'sample') text(submitLabel, hasSaved ? 'Update my reply' : 'Save my reply');
    else text(submitLabel, 'Preview reply');
  }
  function syncAttendance() {
    const next = attending();
    if (next === 'no' && lastAttendance !== 'no') yesDraft = { party: validParty(party.value) ? Number(party.value) : 1, occasions: selectedOccasions() };
    else if (next === 'yes' && lastAttendance === 'no') {
      party.value = String(yesDraft.party);
      occasions.forEach(input => { input.checked = yesDraft.occasions.includes(input.value); });
    }
    const declining = next === 'no';
    if (joining) joining.hidden = declining;
    controls.forEach(({ element, disabled }) => {
      if (element === party || occasions.includes(element)) element.disabled = declining || disabled;
    });
    party.required = !declining && !party.disabled;
    if (declining) party.setCustomValidity('');
    lastAttendance = next;
  }
  function showSaved(reply, recovered = false) {
    form.dispatchEvent(new CustomEvent('sarson:reply', { detail: reply }));
    hasSaved = true;
    paintLabel();
    text(savedName, reply.name);
    if (notice) notice.hidden = false;
    text(status, recovered ? 'Your saved sample reply is ready to update on this device.'
      : `Thank you, ${reply.name}. Your sample reply is saved on this device.`);
  }
  function recover() {
    try {
      const reply = normalizeStored(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'), byId);
      if (!reply) return;
      name.value = reply.name;
      wish.value = reply.wish;
      attendance.forEach(input => { input.checked = input.value === reply.attending; });
      if (reply.attending === 'yes') {
        party.value = String(reply.party);
        occasions.forEach(input => { input.checked = reply.occasions.includes(input.value); });
        yesDraft = { party: reply.party, occasions: [...reply.occasions] };
      }
      syncAttendance();
      showSaved(reply, true);
    } catch { /* Invalid or unavailable storage leaves the default form usable. */ }
  }
  function changed(event) {
    if (pending || submitted) return;
    if (event.target === name || event.target === party || event.target === wish) event.target.setCustomValidity('');
    attendance.forEach(input => input.setCustomValidity(''));
    if (attendance.includes(event.target)) syncAttendance();
    else if (attending() === 'yes' && (event.target === party || occasions.includes(event.target))) {
      yesDraft = { party: validParty(party.value) ? Number(party.value) : 1, occasions: selectedOccasions() };
    }
    if (notice) notice.hidden = true;
    text(status, hasSaved ? 'You have unsaved changes.' : '');
  }
  async function send(reply) {
    // Use stable IDs for selection and human-readable names for the dashboard.
    const body = JSON.stringify({
      guest_name: reply.name, response: reply.attending, headcount: reply.party,
      events: reply.occasions.map(id => byId.get(id)), message: reply.wish
    });
    // A retry can follow a successful write whose confirmation was lost.
    if (request?.body !== body) {
      const key = crypto.randomUUID?.() || 'sarson-' + Date.now() + '-' + Math.random().toString(36).slice(2);
      request = { body, key };
    }
    const active = controls.filter(({ element }) => !element.disabled);
    const focused = document.activeElement;
    const controller = pending = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    active.forEach(({ element }) => { element.disabled = true; });
    form.setAttribute('aria-busy', 'true');
    text(status, 'Sending your reply…');
    paintLabel();
    try {
      const api = String(window.API_BASE || '/wedding-invitations').replace(/\/$/, '');
      const endpoint = api + '/api/rsvp/' + encodeURIComponent(context.projectId);
      const response = await fetch(new URL(endpoint, new URL(document.baseURI).origin), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': request.key },
        body, signal: controller.signal
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error('Reply not confirmed');
      if (destroyed) return;
      submitted = true;
      form.dispatchEvent(new CustomEvent('sarson:reply', { detail: reply }));
      if (notice) notice.hidden = false;
      if (edit) edit.hidden = true;
      text(savedName, reply.name);
      text(status, 'Thank you. Your reply has been sent to the couple.');
    } catch {
      if (!destroyed) text(status, 'We could not confirm your reply. Check your connection and try again.');
    } finally {
      clearTimeout(timeout);
      pending = null;
      if (!destroyed) {
        form.removeAttribute('aria-busy');
        if (!submitted) active.forEach(({ element }) => { element.disabled = false; });
        paintLabel();
        // Disabling the form drops keyboard focus. On failure a second Enter
        // can retry immediately, unless the guest moved to another control.
        if (!submitted && form.contains(focused) && document.activeElement === document.body) {
          focused.focus({ preventScroll: true });
        }
      }
    }
  }
  function submit(event) {
    event.preventDefault();
    if (pending || submitted || destroyed || !context.enabled('rsvp')) return;
    const choice = attending(), cleanName = name.value.trim(), cleanWish = wish.value.trim();
    name.setCustomValidity(!cleanName ? 'Please enter your name.' : cleanName.length > 100 ? 'Please keep your name within 100 characters.' : '');
    attendance[0].setCustomValidity(['yes', 'no'].includes(choice) ? '' : 'Please choose whether you will be joining us.');
    party.setCustomValidity(choice === 'yes' && !validParty(party.value) ? 'Please choose between 1 and 6 people.' : '');
    wish.setCustomValidity(cleanWish.length > 600 ? 'Please keep your wish within 600 characters.' : '');
    if (!form.reportValidity()) return;
    const reply = { name: cleanName, attending: choice, party: choice === 'no' ? 0 : Number(party.value), occasions: choice === 'no' ? [] : selectedOccasions(), wish: cleanWish };
    if (mode === 'live') return send(reply);
    if (mode === 'preview') {
      text(status, 'Preview only. No reply was sent.');
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reply));
      name.value = reply.name;
      wish.value = reply.wish;
      showSaved(reply);
    } catch {
      if (notice) notice.hidden = true;
      form.dispatchEvent(new CustomEvent('sarson:download-only', { detail: reply }));
      text(status, 'Your browser could not save this sample reply. Download a copy to keep it.');
    }
  }

  attendance[0].required = true;
  syncAttendance();
  if (mode === 'sample') recover();
  paintLabel();
  listen(form, 'input', changed);
  listen(form, 'change', changed);
  listen(form, 'submit', submit);
  listen(edit, 'click', () => {
    if (notice) notice.hidden = true;
    text(status, 'Make your changes, then choose Update my reply.');
    name.focus({ preventScroll: true });
  });
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    pending?.abort();
    form.removeAttribute('aria-busy');
    listeners.forEach(remove => remove());
    controls.forEach(({ element, disabled, required, customValidity }) => {
      element.disabled = disabled;
      element.required = required;
      element.setCustomValidity(customValidity);
    });
    if (joining) joining.hidden = originalJoining;
    if (notice) notice.hidden = originalNotice;
    originalText.forEach((value, element) => { element.textContent = value; });
    instances.delete(form);
  }
  context.signal?.addEventListener('abort', destroy, { once: true });
  instances.set(form, destroy);
  return destroy;
}
