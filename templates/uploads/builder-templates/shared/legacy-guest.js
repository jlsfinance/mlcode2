/* Shared guest boundary for the five original invitation renderers. */
(function (root) {
  'use strict';
  const doc = root.document;
  const params = () => new URLSearchParams(root.EA_RENDER_QUERY || root.location.search || '');
  const escapeHTML = value => String(value == null ? '' : value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const productPath = value => root.EA_APP?.path ? root.EA_APP.path(value) : '/wedding-invitations' + value;
  function safeURL(value) {
    if (typeof value !== 'string') return '';
    const url = value.trim();
    if (/[<>"'`\\\u0000-\u001f\u007f]/.test(url) || /&(?:#[x\da-f]+|\w+);/i.test(url)) return '';
    if (/^data:/i.test(url)) return /^data:(?:image\/(?:png|jpeg|webp|gif);base64,[a-z\d+/=]+|text\/calendar(?:;[^,]*)?,[^<>]*)$/i.test(url) ? url : '';
    if (/^[a-z][a-z\d+.-]*:/i.test(url) && !/^(?:https?:|blob:|tel:|mailto:)/i.test(url)) return '';
    if (url.startsWith('//')) return '';
    return url.startsWith('/wedding-invitations/uploads/') ? productPath(url) : url;
  }
  function sanitize(value, key, depth) {
    if ((depth || 0) > 24) return null;
    if (typeof value === 'string') return /(?:src|url|href|image|photo|map|google|apple)/i.test(key || '') ? safeURL(value) : value;
    if (Array.isArray(value)) return value.map(item => sanitize(item, key, (depth || 0) + 1));
    if (value && typeof value === 'object') {
      const clean = {};
      Object.keys(value).forEach(name => {
        if (!['__proto__', 'prototype', 'constructor', 'guests'].includes(name)) clean[name] = sanitize(value[name], name, (depth || 0) + 1);
      });
      return clean;
    }
    return value;
  }
  function merge(base, incoming) {
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return sanitize(base || {});
    const result = base && typeof base === 'object' && !Array.isArray(base) ? sanitize(base) : {};
    Object.keys(incoming).forEach(key => {
      if (['__proto__', 'prototype', 'constructor', 'guests'].includes(key)) return;
      const value = incoming[key];
      result[key] = value && typeof value === 'object' && !Array.isArray(value) ? merge(result[key], value) : sanitize(value, key);
    });
    return result;
  }
  function readDraft(key) {
    const requested = params().get('draftKey');
    if (requested?.startsWith(key + ':draft:')) key = requested;
    for (const storage of ['sessionStorage', 'localStorage']) {
      try {
        const raw = root[storage].getItem(key);
        if (raw) { const parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed; }
      } catch (_) { /* A blocked or invalid draft falls back to the next store. */ }
    }
    return {};
  }
  function validProject(project, templateId, query) {
    return Boolean(project && project.template_id === templateId && project.status === 'published' &&
      typeof project.id === 'string' && /^[a-z\d_-]{1,100}$/i.test(project.id) &&
      project.config && typeof project.config === 'object' && !Array.isArray(project.config) &&
      (!query.get('slug') || query.get('slug') === project.slug));
  }
  let state = null, overlay = null, restoreFocus = null, previousOverflow = '', bound = false;
  function externalURL(value) {
    const checked = safeURL(value);
    if (!checked) return '';
    try { const url = new URL(checked); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; } catch (_) { return ''; }
  }
  function phoneNumber(value) {
    const raw = typeof value === 'string' ? value.trim() : '';
    if (!/^\+?[\d ().-]+$/.test(raw)) return '';
    const phone = raw.replace(/[ ().-]/g, '');
    return /^\+?\d{8,15}$/.test(phone) ? phone : '';
  }
  function whatsappURL(value, message) {
    const phone = phoneNumber(value);
    return phone ? 'https://wa.me/' + phone.replace(/^\+/, '') + '?text=' + encodeURIComponent(message) : '';
  }
  function hasDestination(value) {
    return typeof value === 'string' ? Boolean(value.trim()) : value !== undefined && value !== null;
  }
  function locationURL(value) {
    const location = typeof value === 'string' ? value.trim() : '';
    if (!location || location.length > 500 || /[\u0000-\u001f\u007f]/.test(location)) return '';
    const url = externalURL(location);
    if (url) return url;
    if (/^[a-z][a-z\d+.-]*:|^\//i.test(location)) return '';
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location);
  }
  function replyHidden() {
    const config = state?.config || {};
    if (state?.templateId === 'dear-you') return config.contact?.show === false || config.visibility?.doors === false;
    const replies = config.sections?.rsvp ?? (config.rsvp?.show !== false && config.visibility?.rsvp !== false);
    const closing = config.sections?.closing ?? config.visibility?.closing !== false;
    return !replies || state?.templateId === 'vivaha' && (!closing || config.closing?.show === false);
  }
  function previewActions() {
    return !state?.isPublic || !state.project || ['demo','builder','preview','cardPreview','staticPreview','silentPreview'].some(key => state.query.has(key));
  }
  function actionFor(trigger) {
    if (!state || replyHidden() || state.isPublic && !state.project) return {kind:'disabled'};
    if (previewActions()) return {kind:'preview'};
    const config = state.config, rsvp = config.rsvp || {}, couple = config.couple || {};
    if (state.templateId === 'dear-you') {
      // Contact actions must come from the published customer's fields, never
      // sample phone/address defaults from the demo artwork.
      const contact = state.project.config.contact || {};
      let url = '';
      if (trigger?.id === 'doorCall') { const phone = phoneNumber(contact.phone); if (phone) url = 'tel:' + phone; }
      if (trigger?.id === 'doorTime') url = whatsappURL(contact.whatsapp, 'Hi, can we talk for five minutes?');
      if (trigger?.id === 'doorCome') url = locationURL(contact.location);
      return {kind:url ? 'external' : 'disabled',url};
    }
    const names = [couple.bride,couple.groom].filter(value => typeof value === 'string' && value.trim()).join(' & ');
    const message = 'Hello, I would like to reply to ' + (names ? names + "'s wedding invitation." : 'your wedding invitation.');
    // Whether an author configured a destination must be read before URL
    // sanitization. An invalid nonblank link must not become a native reply or
    // another contact method merely because sanitization removed its value.
    const authored = state.project.config, authoredRsvp = authored.rsvp || {}, authoredCouple = authored.couple || {};
    let configured = false, url = '';
    if (state.templateId === 'vivaha') {
      const closing = authored.closing || {};
      const direct = hasDestination(closing.ctaHref) && String(closing.ctaHref).trim() !== '#';
      configured = direct || hasDestination(closing.whatsapp);
      url = direct ? externalURL(closing.ctaHref) : whatsappURL(closing.whatsapp,message);
    } else if (rsvp.mode === 'form') { configured = hasDestination(authoredRsvp.form_url); url = externalURL(authoredRsvp.form_url); }
    else if (rsvp.mode !== 'native') {
      const phone = hasDestination(authoredRsvp.whatsapp) ? authoredRsvp.whatsapp : authoredCouple.whatsapp;
      configured = hasDestination(phone); url = whatsappURL(phone,message);
    }
    if (!configured) return {kind:'native'};
    return {kind:url ? 'external' : 'disabled',url};
  }
  function decorate(trigger) {
    const action = actionFor(trigger);
    if (!trigger?.setAttribute) return action;
    if (action.kind === 'external') {
      trigger.setAttribute('href',action.url);
      if (action.url.startsWith('tel:')) trigger.removeAttribute('target'); else trigger.setAttribute('target','_blank');
      trigger.setAttribute('rel','noopener noreferrer'); trigger.removeAttribute('aria-disabled');
      if (trigger.getAttribute?.('data-ea-contact-disabled')) trigger.removeAttribute('title');
      trigger.removeAttribute('data-ea-contact-disabled');
    } else if (action.kind === 'native' || action.kind === 'preview' && state.templateId !== 'dear-you') {
      trigger.setAttribute('href','#rsvp'); trigger.removeAttribute('target'); trigger.removeAttribute('aria-disabled');
    } else {
      trigger.removeAttribute('href'); trigger.removeAttribute('target'); trigger.setAttribute('aria-disabled','true');
      trigger.setAttribute('data-ea-contact-disabled','true');
      trigger.setAttribute('title',action.kind === 'preview' ? 'Contact actions are available on the published page.' : 'This contact option has not been added.');
    }
    return action;
  }
  function syncLinks() { for (const trigger of doc.querySelectorAll?.(state?.selector || '[data-ea-rsvp]') || []) decorate(trigger); }
  function prepareLink(event) { const trigger = event.target?.closest?.(state?.selector || '[data-ea-rsvp]'); if (trigger) decorate(trigger); }
  function unavailable(query) {
    doc.documentElement.setAttribute('data-ea-unavailable', 'true');
    const style = doc.createElement('style');
    style.textContent = 'html[data-ea-unavailable] body>*{display:none!important}html[data-ea-unavailable] body::before{content:"This invitation is unavailable. Please open the link shared by the couple.";display:block;padding:64px 24px;text-align:center;color:#f7edd7;font:20px Georgia,serif;background:#14231e;min-height:100vh;box-sizing:border-box}';
    doc.head.appendChild(style);
    root.EA_PUBLIC_RENDER_FAILED?.();
    const slug = query.get('slug');
    if (!root.EA_PUBLIC_PROJECT && slug && /^[a-z\d-]{1,100}$/i.test(slug)) root.location.replace(productPath('/p/' + encodeURIComponent(slug)));
  }
  function init(options) {
    const query = params();
    const demo = options.demo === true || query.has('demo') || query.has('preview') || query.has('cardPreview');
    const isPublic = !demo && (query.has('public') || Boolean(root.EA_PUBLIC_PROJECT));
    const isBuilder = !demo && !isPublic && query.has('builder');
    const project = isPublic && validProject(root.EA_PUBLIC_PROJECT, options.templateId, query) ? root.EA_PUBLIC_PROJECT : null;
    state = { ...options, query, isPublic, isBuilder, project, config: null };
    if (options.templateId === 'dear-you') state.selector = '#doorTime,#doorCall,#doorCome';
    if (isPublic && !project) unavailable(query);
    const saved = project ? project.config : isBuilder ? readDraft(options.configKey) : {};
    state.config = merge(options.defaults || {}, saved);
    if (root.EA_APP?.resolveMediaConfig) state.config = root.EA_APP.resolveMediaConfig(state.config);
    if(root.EverafterLegacyOptions) state.config = root.EverafterLegacyOptions.prepare(state.config, options.templateId);
    // Vivaha has individual biography scenes and orders only its shared nameplates.
    if (root.EverafterTemplateOptions && options.templateId !== 'vivaha') state.config = root.EverafterTemplateOptions.orderCouple(state.config);
    if(!["vivaha","moonlit-mehfil"].includes(options.templateId)){ const applySections=()=>root.EverafterLegacyOptions?.applyDOM(state.config,options.templateId); if(doc.readyState==="loading" || !doc.readyState) doc.addEventListener("DOMContentLoaded",applySections,{once:true}); else applySections(); }
    root.EAMusic?.configure(state.config, {templateId: options.templateId});
    if (!bound) {
      doc.addEventListener('click', intercept, true);
      doc.addEventListener('auxclick', intercept, true);
      for (const event of ['pointerdown','focusin','contextmenu']) doc.addEventListener(event,prepareLink,true);
      doc.addEventListener('DOMContentLoaded',syncLinks);
      if (root.MutationObserver) new root.MutationObserver(records => {
        const selector = state?.selector || '[data-ea-rsvp]';
        if (records.some(record => Array.from(record.addedNodes || []).some(node => node.nodeType === 1 && (node.matches?.(selector) || node.querySelector?.(selector))))) syncLinks();
      }).observe(doc.documentElement,{childList:true,subtree:true});
      bound = true;
    }
    syncLinks();
    return state;
  }
  function publishedCeremonies() {
    // Use only the published list. Sample ceremonies in the artwork and an
    // unpublished draft must never become RSVP choices for actual guests.
    const config = state?.project?.config;
    if (!Array.isArray(config?.events) || !(config.sections?.events ?? config.visibility?.events !== false)) return [];
    if (globalThis.EA_RSVP_EVENTS) return globalThis.EA_RSVP_EVENTS.labels(config.events, state.templateId).filter(Boolean);
    return config.events.map(row => {
      const name = state.templateId === 'vivaha' ? row?.label?.trim() || row?.title : row?.name;
      return typeof name === 'string' ? name.trim() : '';
    }).filter(Boolean);
  }
  function ceremonyChoices() {
    const names = publishedCeremonies();
    if (!names.length) return '';
    const options = names.map(name => '<label><input name="events" type="checkbox" value="' + escapeHTML(name) + '" checked>' + escapeHTML(name) + '</label>');
    return '<fieldset class="ea-events"><legend>Which celebrations will you attend?</legend>' + options.join('') + '</fieldset>';
  }
  function validateReply(input) {
    const guest_name = String(input.guest_name || '').trim();
    if (!guest_name || guest_name.length > 160) throw new Error('Please enter your name (up to 160 characters).');
    if (!['yes', 'no', 'maybe'].includes(input.response)) throw new Error('Please choose whether you can attend.');
    const headcount = input.response === 'no' ? 0 : Number(input.headcount);
    if (!Number.isInteger(headcount) || (input.response !== 'no' && (headcount < 1 || headcount > 20))) throw new Error('Please enter a guest count from 1 to 20.');
    const message = String(input.message || '').trim();
    if (message.length > 2000) throw new Error('Please keep your note under 2,000 characters.');
    const payload = { guest_name, response: input.response, headcount, message: message || null };
    if (input.response !== 'no' && input.events?.length) {
      const available = new Set(publishedCeremonies());
      if (!Array.isArray(input.events) || input.events.some(name => !available.has(name))) throw new Error('Please check your selected celebrations.');
      payload.events = input.events;
    }
    return payload;
  }
  async function submit(input) {
    if (previewActions()) throw new Error('This is a preview. No RSVP will be sent.');
    if (state.templateId === 'dear-you' || actionFor().kind !== 'native') throw new Error('Please use the contact option on this page.');
    const payload = validateReply(input);
    const response = await root.fetch(productPath('/api/rsvp/' + encodeURIComponent(state.project.id)), {
      method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    let result;
    try { result = await response.json(); } catch (_) { throw new Error('The server could not confirm your reply. Please try again.'); }
    if (!response.ok) throw new Error(typeof result?.error === 'string' ? result.error : 'Your reply was not saved. Please try again.');
    if (!result || (!result.rsvp && result.ok !== true)) throw new Error('The server could not confirm your reply. Please try again.');
    return result;
  }
  function close() {
    if (!overlay) return;
    overlay.remove(); overlay = null;
    doc.body.style.overflow = previousOverflow;
    doc.removeEventListener('keydown', onKey);
    restoreFocus?.focus?.(); restoreFocus = null;
  }
  function onKey(event) {
    if (!overlay) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const controls = Array.from(overlay.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])')).filter(el => !el.closest('[hidden]'));
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
  function open(trigger) {
    if (!state || (state.isPublic && !state.project) || overlay) return;
    const action = actionFor(trigger);
    if (state.templateId === 'dear-you' || !['native','preview'].includes(action.kind)) return;
    const replying = action.kind === 'native' && state.project;
    restoreFocus = trigger || doc.activeElement;
    previousOverflow = doc.body.style.overflow;
    doc.body.style.overflow = 'hidden';
    overlay = doc.createElement('div');
    overlay.id = 'ea-legacy-rsvp';
    overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true'); overlay.setAttribute('aria-labelledby', 'ea-legacy-title');
    overlay.innerHTML = '<style>#ea-legacy-rsvp{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(7,16,12,.82);backdrop-filter:blur(8px);box-sizing:border-box}#ea-legacy-rsvp *{box-sizing:border-box}#ea-legacy-rsvp .ea-box{position:relative;width:min(100%,390px);max-height:90vh;overflow:auto;padding:28px 24px;background:#18281f;color:#f7eddb;border:1px solid #ad9367;border-radius:18px;font:16px Georgia,serif;box-shadow:0 24px 80px #0008}#ea-legacy-rsvp h2{margin:0 24px 12px 0;font:28px Georgia,serif;color:inherit}#ea-legacy-rsvp p{font:14px/1.6 Georgia,serif;color:inherit}#ea-legacy-rsvp label{display:block;margin:14px 0 6px;font:14px Georgia,serif;color:inherit}#ea-legacy-rsvp input,#ea-legacy-rsvp select,#ea-legacy-rsvp textarea{display:block;width:100%;padding:11px;border:1px solid #aa9469;border-radius:8px;background:#24352b;color:#fff7e8;font:16px Georgia,serif}#ea-legacy-rsvp button{cursor:pointer;font:15px Georgia,serif}#ea-legacy-rsvp .ea-send{width:100%;margin-top:20px;padding:13px;border:0;border-radius:30px;background:#e6d8b4;color:#25342a}#ea-legacy-rsvp .ea-close{position:absolute;right:12px;top:10px;padding:8px;border:0;background:transparent;color:inherit;font-size:24px}#ea-legacy-rsvp :focus-visible{outline:2px solid #f5ce7b;outline-offset:3px}#ea-legacy-rsvp [hidden]{display:none!important}#ea-legacy-rsvp .ea-error{color:#ffb9a3}#ea-legacy-rsvp button:disabled{opacity:.6;cursor:wait}</style>' +
      '<style>#ea-legacy-rsvp .ea-events{min-width:0;border:0;margin:18px 0 0;padding:0}#ea-legacy-rsvp .ea-events legend{font-size:14px;color:inherit}#ea-legacy-rsvp .ea-events label{display:flex;align-items:center;gap:10px;min-height:42px;margin:0;overflow-wrap:anywhere;cursor:pointer}#ea-legacy-rsvp .ea-events input{appearance:auto;flex:none;width:18px;height:18px;accent-color:#ad9367;padding:0;margin:0}</style>' +
      '<div class="ea-box"><button type="button" class="ea-close" aria-label="Close RSVP">×</button><h2 id="ea-legacy-title">Your reply</h2><p class="ea-note"></p><form><label for="ea-legacy-name">Your name</label><input id="ea-legacy-name" name="guest_name" maxlength="160" autocomplete="name" required><label for="ea-legacy-response">Will you join us?</label><select id="ea-legacy-response" name="response"><option value="yes">Joyfully yes</option><option value="maybe">Not sure yet</option><option value="no">Unable to attend</option></select><div class="ea-count"><label for="ea-legacy-count">Guests, including you</label><input id="ea-legacy-count" name="headcount" type="number" min="1" max="20" value="1" required>' +
      (replying ? ceremonyChoices() : '') +
      '</div><label for="ea-legacy-message">A note (optional)</label><textarea id="ea-legacy-message" name="message" maxlength="2000" rows="3"></textarea><p class="ea-error" role="alert"></p><button class="ea-send" type="submit">Send RSVP</button></form><p class="ea-success" role="status" hidden></p></div>';
    const current = overlay, form = current.querySelector('form'), button = current.querySelector('.ea-send');
    current.querySelector('.ea-note').textContent = replying ? 'Your reply will be saved for the couple.' : 'You are viewing a sample invitation. No reply will be sent.';
    if (!replying) { form.hidden = true; }
    current.querySelector('.ea-close').addEventListener('click', close);
    current.addEventListener('click', event => { if (event.target === current) close(); });
    const response = current.querySelector('[name="response"]'), count = current.querySelector('[name="headcount"]');
    response.addEventListener('change', () => { const decline = response.value === 'no'; current.querySelector('.ea-count').hidden = decline; count.disabled = decline; });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (button.disabled) return;
      const error = current.querySelector('.ea-error'); error.textContent = '';
      try {
        const events = Array.from(form.querySelectorAll('input[name="events"]:checked'), input => input.value);
        const payload = validateReply({ guest_name: current.querySelector('[name="guest_name"]').value, response: response.value, headcount: count.value, events, message: current.querySelector('[name="message"]').value });
        button.disabled = true; button.textContent = 'Sending…';
        await submit(payload);
        form.hidden = true;
        const success = current.querySelector('.ea-success'); success.hidden = false;
        success.textContent = payload.response === 'no' ? 'Thank you for letting the couple know. Your reply has been saved.' : 'Thank you. Your reply has been saved for the couple.';
      } catch (failure) { error.textContent = failure.message || 'Your reply was not saved. Please try again.'; }
      finally { button.disabled = false; button.textContent = 'Send RSVP'; }
    });
    doc.body.appendChild(current);
    doc.addEventListener('keydown', onKey);
    (replying ? current.querySelector('[name="guest_name"]') : current.querySelector('.ea-close')).focus();
  }
  function intercept(event) {
    const trigger = event.target?.closest?.(state?.selector || '[data-ea-rsvp]');
    if (!trigger) return;
    const action = decorate(trigger);
    const hidden = trigger.closest?.('[hidden],[inert],[aria-hidden="true"]');
    if (!hidden && action.kind === 'external') {
      // Keep the anchor's default click/keyboard/middle-click navigation, with
      // its canonical safe destination; stop obsolete renderer click handlers.
      event.stopImmediatePropagation(); return;
    }
    event.preventDefault(); event.stopImmediatePropagation();
    if (!hidden && event.type !== 'auxclick' && ['native','preview'].includes(action.kind)) open(trigger);
  }
  root.EA_LEGACY = Object.freeze({ init, readDraft, safeURL, escapeHTML, sanitize, validateReply, submit, open, close, get state() { return state; } });
})(typeof window !== 'undefined' ? window : globalThis);
