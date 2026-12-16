import { revealVisibility, snapshotReveal, animateRevealSnapshot } from './reveal-visibility.js?v=1';

const instances = new WeakMap();
const STORAGE_KEY = 'everafter.rangmahal.sample-reply.v1';

// Only a full sample invitation may access a local sample reply.
export function initReplyLetter(context) {
  const section = document.getElementById('reply');
  if (!section || !context.enabled('rsvp')) return () => {};
  const live = context.published && context.projectId && !context.builder && !context.demo;
  const sample = context.demo && !context.published && !context.builder && !context.params.has('cardPreview');
  if (instances.has(section)) return instances.get(section);
  const viewport = section.querySelector('[data-reply-viewport]');
  const form = section.querySelector('#reply-form');
  const name = form?.querySelector('#guest-name');
  const party = form?.querySelector('#guest-count');
  const wish = form?.querySelector('#guest-wish');
  const attendance = [...(form?.querySelectorAll('[name="attending"]') || [])];
  const occasions = [...(form?.querySelectorAll('[name="occasion"]') || [])];
  if (!viewport || !form || !name || !party || !wish || !attendance.length) return () => {};

  const byId = new Map(occasions.map(input => [input.value, input.dataset.eventName]));
  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const yesFields = form.querySelector('[data-reply-yes]');
  const submitLabel = form.querySelector('[data-reply-submit-label]') || form.querySelector('[type="submit"]');
  const status = section.querySelector('#reply-status');
  const savedNotice = section.querySelector('[data-reply-saved]');
  const savedName = section.querySelector('[data-reply-saved-name]');
  const edit = section.querySelector('[data-reply-edit]');
  const actors = [];
  const pieces = [];
  const listeners = [];
  const paused = new Set();
  const initialClasses = ['reply-enhanced', 'reply-settled', 'reply-active']
    .filter(value => section.classList.contains(value));
  const initialState = section.getAttribute('data-reply-state');
  const originalInert = form.inert;
  const originalYesHidden = yesFields?.hidden;
  const originalNoticeHidden = savedNotice?.hidden;
  const originalText = new Map([submitLabel, status, savedName].filter(Boolean).map(element => [element, element.textContent]));
  const originalControls = [party, ...attendance, ...occasions].map(element => ({
    element, disabled: element.disabled, required: element.required,
  }));
  let state = 'waiting', animations = [], generation = 0, frame = 0;
  let destroyed = false, inactive = true, visible = false, hasSaved = false;
  let lastAttendance = null, request, pending, submitted = false;

  function addActor(element, closed, open, duration, delay = 0, easing = 'cubic-bezier(.16,1,.3,1)') {
    if (!element) return;
    const actor = { element, closed, open };
    actors.push(actor);
    pieces.push({ ...actor, duration, delay, easing });
  }
  addActor(section.querySelector('[data-reply-paper]'),
    { transform: 'translateY(18px) scale(.985)', opacity: '.6' },
    { transform: 'none', opacity: '1' }, 1200);
  addActor(section.querySelector('[data-reply-ribbon="left"]'),
    { transform: 'translateX(0) rotate(0deg)', opacity: '1' },
    { transform: 'translateX(-115%) rotate(-9deg)', opacity: '0' }, 2400, 250, 'cubic-bezier(.45,0,.25,1)');
  addActor(section.querySelector('[data-reply-ribbon="right"]'),
    { transform: 'translateX(0) rotate(0deg)', opacity: '1' },
    { transform: 'translateX(115%) rotate(9deg)', opacity: '0' }, 2400, 250, 'cubic-bezier(.45,0,.25,1)');
  addActor(section.querySelector('[data-reply-seal]'),
    { opacity: '1', transform: 'scale(1) rotate(0deg)' },
    { opacity: '0', transform: 'scale(1.16) rotate(-14deg)' }, 900, 0, 'cubic-bezier(.4,0,.2,1)');
  [...section.querySelectorAll('[data-reply-ink]')].forEach((element, index) => addActor(element,
    { opacity: '0', transform: 'translateY(12px)', filter: 'blur(3px)' },
    { opacity: '1', transform: 'translateY(0px)', filter: 'blur(0px)' }, 850, Math.min(1600, 1000 + index * 90)));
  const duration = Math.max(850, ...pieces.map(piece => piece.duration + piece.delay));
  const supportsMotion = () => actors.length > 0 && actors.every(actor => typeof actor.element.animate === 'function');
  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const staticPresentation = () => reduced.matches || body.classList.contains('gentle') || body.classList.contains('paused-by-user');
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');
  const focused = () => form.contains(document.activeElement);
  const currentAttendance = () => attendance.find(input => input.checked)?.value || '';
  const checkedOccasions = () => [...new Set(occasions.filter(input => input.checked && byId.has(input.value)).map(input => input.value))];
  const validParty = value => typeof value === 'number'
    ? Number.isInteger(value) && value >= 1 && value <= 6
    : typeof value === 'string' && /^[1-6]$/.test(value);
  let yesDraft = { party: validParty(party.value) ? Number(party.value) : 1, occasions: checkedOccasions() };

  function listen(element, type, handler, options) {
    if (!element) return;
    element.addEventListener(type, handler, options);
    listeners.push(() => element.removeEventListener(type, handler, options));
  }
  function text(element, value) { if (element && element.textContent !== value) element.textContent = value; }
  function paintSubmitLabel() {
    if (live) text(submitLabel, submitted ? 'Reply sent' : pending ? 'Sending…' : 'Send my reply');
    else if (sample) text(submitLabel, hasSaved ? 'Update my reply' : 'Save my reply');
    else text(submitLabel, 'Preview reply');
  }
  function syncAttendance() {
    const next = currentAttendance();
    if (next === 'no' && lastAttendance !== 'no') {
      yesDraft = { party: validParty(party.value) ? Number(party.value) : 1, occasions: checkedOccasions() };
    } else if (next === 'yes' && lastAttendance === 'no') {
      party.value = String(yesDraft.party);
      occasions.forEach(input => { input.checked = yesDraft.occasions.includes(input.value); });
    }
    const declining = next === 'no';
    if (yesFields) yesFields.hidden = declining;
    for (const { element, disabled } of originalControls) {
      if (element === party || occasions.includes(element)) element.disabled = declining || disabled;
    }
    party.required = !declining && !party.disabled;
    if (declining) party.setCustomValidity('');
    lastAttendance = next;
  }
  function markDirty() {
    if (savedNotice) savedNotice.hidden = true;
    text(status, hasSaved ? 'You have unsaved changes.' : '');
  }
  function onDraftChange(event) {
    if (submitted || pending) return;
    if (event.target === name || event.target === party || event.target === wish) event.target.setCustomValidity('');
    attendance.forEach(input => input.setCustomValidity(''));
    if (attendance.includes(event.target)) syncAttendance();
    else if (currentAttendance() === 'yes' && (event.target === party || occasions.includes(event.target))) {
      yesDraft = { party: validParty(party.value) ? Number(party.value) : 1, occasions: checkedOccasions() };
    }
    markDirty();
    schedule();
  }
  function normalizeStored(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)
        || typeof value.name !== 'string' || !['yes', 'no'].includes(value.attending)) return null;
    const cleanName = value.name.trim();
    if (!cleanName || cleanName.length > 100 || value.wish != null && typeof value.wish !== 'string') return null;
    const cleanWish = (value.wish || '').trim();
    if (cleanWish.length > 600 || value.attending === 'yes' && !validParty(value.party)
        || value.occasions != null && !Array.isArray(value.occasions)) return null;
    return {
      name: cleanName,
      attending: value.attending,
      party: value.attending === 'no' ? 0 : Number(value.party),
      occasions: value.attending === 'no' ? [] : [...new Set((Array.isArray(value.occasions) ? value.occasions : [])
        .filter(item => typeof item === 'string' && byId.has(item)))],
      wish: cleanWish,
    };
  }
  function showSaved(reply, recovered = false) {
    hasSaved = true;
    paintSubmitLabel();
    text(savedName, reply.name);
    if (savedNotice) savedNotice.hidden = false;
    text(status, recovered ? 'Your saved sample reply is ready to update on this device.'
      : `Thank you, ${reply.name}. Your sample reply is saved on this device.`);
  }
  function recover() {
    try {
      const reply = normalizeStored(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'));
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
    } catch { /* Unavailable or malformed local storage leaves a usable blank form. */ }
  }
  async function send(reply) {
    const payload = {
      guest_name: reply.name, response: reply.attending, headcount: reply.party,
      message: reply.wish,
      events: reply.occasions.map(id => byId.get(id))
    };
    // Reuse the key if delivery failed after the server accepted this same body.
    const body = JSON.stringify(payload);
    if (request?.body !== body) {
      const key = crypto.randomUUID?.() || 'rang-mahal-' + Date.now() + '-' + Math.random().toString(36).slice(2);
      request = { body, key };
    }
    const active = [...form.elements].filter(control => !control.disabled && control.tagName !== 'FIELDSET');
    const controller = pending = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    active.forEach(control => { control.disabled = true; });
    form.setAttribute('aria-busy', 'true');
    text(status, 'Sending your reply…');
    paintSubmitLabel();
    try {
      const api = String(window.API_BASE || '/wedding-invitations').replace(/\/$/, '');
      const endpoint = api + '/api/rsvp/' + encodeURIComponent(context.projectId);
      const response = await fetch(new URL(endpoint, new URL(document.baseURI).origin), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': request.key },
        body, signal: controller.signal
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error('Reply not confirmed');
      submitted = true;
      text(status, 'Thank you. Your reply has been sent to the couple.');
    } catch {
      if (!destroyed) text(status, 'We could not confirm your reply. Check your connection and try again.');
    } finally {
      clearTimeout(timeout);
      pending = null;
      form.removeAttribute('aria-busy');
      if (!submitted) active.forEach(control => { control.disabled = false; });
      if (!destroyed) { paintSubmitLabel(); schedule(); }
    }
  }
  function submit(event) {
    event.preventDefault();
    if (pending || submitted || destroyed || !context.enabled('rsvp')) return;
    const attending = currentAttendance();
    const cleanName = name.value.trim();
    const cleanWish = wish.value.trim();
    name.setCustomValidity(!cleanName ? 'Please enter your name.' : cleanName.length > 100 ? 'Please keep your name within 100 characters.' : '');
    attendance[0].setCustomValidity(['yes', 'no'].includes(attending) ? '' : 'Please choose whether you will be joining us.');
    party.setCustomValidity(attending === 'yes' && !validParty(party.value) ? 'Please choose between 1 and 6 people.' : '');
    wish.setCustomValidity(cleanWish.length > 600 ? 'Please keep your wish within 600 characters.' : '');
    if (!form.reportValidity()) return;
    const reply = {
      name: cleanName, attending,
      party: attending === 'no' ? 0 : Number(party.value),
      occasions: attending === 'no' ? [] : checkedOccasions(),
      wish: cleanWish,
    };
    if (live) return send(reply);
    if (!sample) {
      text(status, 'Preview only. No reply was sent.');
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reply));
      name.value = reply.name;
      wish.value = reply.wish;
      showSaved(reply);
    } catch {
      if (savedNotice) savedNotice.hidden = true;
      text(status, 'Your browser could not save this sample reply. Your details are still here; please keep a copy.');
    }
    schedule();
  }

  function setState(next) {
    state = next;
    section.dataset.replyState = next;
    section.classList.toggle('reply-settled', next === 'settled');
  }
  function cancelAnimations() {
    animations.forEach(animation => animation.cancel());
    animations = [];
    paused.clear();
  }
  function atRest(open) {
    generation++;
    setState(open ? 'settled' : 'waiting');
    cancelAnimations();
  }
  function syncAnimations() {
    for (const animation of animations) {
      if (inactive && animation.playState === 'running') { animation.pause(); paused.add(animation); }
      else if (!inactive && paused.has(animation)) { paused.delete(animation); animation.play(); }
    }
  }
  function createEntrance() {
    for (const piece of pieces) {
      const animation = piece.element.animate([piece.closed, piece.open], {
        duration: piece.duration, delay: piece.delay, endDelay: duration - piece.duration - piece.delay,
        easing: piece.easing, fill: 'both',
      });
      animations.push(animation);
      animation.finished.catch(() => {});
    }
  }
  function travel(opening) {
    const next = opening ? 'opening' : 'closing';
    if (state === next || opening && state === 'settled' || !opening && state === 'waiting') return;
    if (staticPresentation() || focused() || !supportsMotion()) { atRest(true); return; }
    const fresh = opening && state === 'waiting' && !animations.length;
    const snapshot = fresh ? null : snapshotReveal(actors, opening);
    const run = ++generation;
    try {
      cancelAnimations();
      setState(next);
      if (fresh) createEntrance();
      else animations = animateRevealSnapshot(snapshot, { duration: 480 });
      syncAnimations();
      Promise.all(animations.map(animation => animation.finished)).then(() => {
        if (destroyed || generation !== run || state !== next) return;
        const current = revealVisibility(viewport.getBoundingClientRect());
        atRest(opening && (current.visible || staticPresentation()));
        schedule();
      }).catch(() => {});
    } catch { atRest(opening); }
  }
  function paintAvailability(visibility) {
    visible = visibility.visible;
    inactive = !visible || blocked();
    section.classList.toggle('reply-active', visible && !blocked());
    form.inert = entryBlocked() || !staticPresentation() && state === 'waiting' && visibility.outside;
  }
  function update() {
    frame = 0;
    if (destroyed) return;
    const visibility = revealVisibility(viewport.getBoundingClientRect());
    paintAvailability(visibility);
    if (entryClosed()) atRest(false);
    else if (!entryBlocked() && staticPresentation()) atRest(true);
    else if (!entryBlocked() && visibility.outside) {
      if (state !== 'waiting' || animations.length) atRest(false);
    } else if (!entryBlocked() && visible && focused()) atRest(true);
    else if (!blocked()) {
      if (visibility.enter && (state === 'waiting' || state === 'closing')) travel(true);
      else if (visibility.leave && (state === 'opening' || state === 'settled')) travel(false);
    }
    paintAvailability(visibility);
    syncAnimations();
  }
  function schedule() { if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update); }
  function syncEnvironment() {
    if (destroyed) return;
    const visibility = revealVisibility(viewport.getBoundingClientRect());
    if (entryClosed()) atRest(false);
    else if (!entryBlocked() && staticPresentation()) atRest(true);
    else if (!entryBlocked() && visibility.outside && (state !== 'waiting' || animations.length)) atRest(false);
    paintAvailability(visibility);
    syncAnimations();
    if (blocked()) { cancelAnimationFrame(frame); frame = 0; }
    schedule();
  }
  function onFocus() {
    const visibility = revealVisibility(viewport.getBoundingClientRect());
    if (!entryBlocked() && !document.hidden && visibility.visible && focused()) atRest(true);
    schedule();
  }

  attendance[0].required = true;
  syncAttendance();
  if (sample) recover();
  paintSubmitLabel();
  listen(form, 'submit', submit);
  listen(form, 'input', onDraftChange);
  listen(form, 'change', onDraftChange);
  listen(form, 'focusin', onFocus);
  listen(form, 'focusout', schedule);
  listen(edit, 'click', () => {
    if (savedNotice) savedNotice.hidden = true;
    text(status, 'Make your changes, then choose Update my reply.');
    // This focus follows an explicit Edit action; saving itself never moves it.
    name.focus({ preventScroll: true });
  });
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', schedule, { passive: true });
  listen(window, 'hashchange', schedule);
  listen(document, 'visibilitychange', syncEnvironment);
  listen(reduced, 'change', syncEnvironment);
  const intersection = new IntersectionObserver(schedule, { threshold: [0, .1, .28, .5, 1] });
  intersection.observe(viewport);
  const resize = new ResizeObserver(schedule);
  resize.observe(viewport);
  const bodyObserver = new MutationObserver(syncEnvironment);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(syncEnvironment);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    pending?.abort();
    generation++;
    cancelAnimationFrame(frame);
    cancelAnimations();
    intersection.disconnect(); resize.disconnect(); bodyObserver.disconnect(); entryObserver.disconnect();
    listeners.forEach(remove => remove());
    form.inert = originalInert;
    if (yesFields) yesFields.hidden = originalYesHidden;
    if (savedNotice) savedNotice.hidden = originalNoticeHidden;
    originalControls.forEach(({ element, disabled, required }) => { element.disabled = disabled; element.required = required; element.setCustomValidity(''); });
    name.setCustomValidity(''); wish.setCustomValidity('');
    originalText.forEach((value, element) => { element.textContent = value; });
    ['reply-enhanced', 'reply-settled', 'reply-active'].forEach(value => section.classList.toggle(value, initialClasses.includes(value)));
    if (initialState === null) section.removeAttribute('data-reply-state');
    else section.setAttribute('data-reply-state', initialState);
    instances.delete(section);
  }
  context.signal?.addEventListener('abort', destroy, { once: true });
  instances.set(section, destroy);
  section.classList.add('reply-enhanced');
  setState('waiting');
  syncEnvironment();
  return destroy;
}
