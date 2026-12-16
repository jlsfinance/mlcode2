/* Optional sections shared by authoring, API validation and guest renderers. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EverafterTemplateOptions = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const MAX_PHOTOS = 20, MAX_SECTIONS = 40;
  // Optional programme on single-page invitations. Its time is guest-facing
  // wording, independent of the main date and the card's calendar download.
  const cardEvents = Object.freeze({ max: 12, fields: Object.freeze({
    id: 80, name: 180, date: 10, time: 80, venue: 180, address: 500, desc: 2000, dress: 500, mapsLink: 2000
  }) });
  // A name has no design-specific character cap. Numeric model schemas use
  // the entire server request budget as their ceiling (configObject, 1 MiB).
  const NAME_BUDGET = 1024 * 1024;
  function personalName(path) {
    if (!Array.isArray(path)) return false;
    if (path.length === 2 && path[0] === 'couple' && path[1] === 'family') return true;
    return /^(?:from|to|couple\.(?:bride|groom)(?:Full(?:Name)?|Devanagari|Family)?|invite\.(?:bride|groom)(?:Surname|Parent\d*|Family)|contact\.(?:bride|groom)Name|(?:family\.(?:bride|groom)|families|contacts|wishes)\.\d+\.name)$/.test(path.join('.'));
  }
  function nameFields(path, fields) {
    return Object.fromEntries(Object.entries(fields).map(([key, rule]) =>
      [key, personalName([...path, key]) ? NAME_BUDGET : rule]));
  }
  const object = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const validKey = key => /^[a-z][a-zA-Z0-9-]{0,63}$/.test(key) && !['constructor', 'prototype'].includes(key);
  function validateSections(value, allowedKeys) {
    if (value === undefined) return [];
    if (!object(value)) return ['Section choices must be an object.'];
    const entries = Object.entries(value);
    if (entries.length > MAX_SECTIONS) return ['There are too many section choices.'];
    const allowed = Array.isArray(allowedKeys) ? new Set(allowedKeys) : null;
    for (const [key, enabled] of entries) {
      if (!validKey(key) || allowed && !allowed.has(key)) return ['Choose a section available in this template.'];
      if (typeof enabled !== 'boolean') return ['Each section must be switched on or off.'];
    }
    return [];
  }
  function normalizeSections(value, allowedKeys) {
    if (!object(value)) return undefined;
    const allowed = Array.isArray(allowedKeys) ? new Set(allowedKeys) : null;
    return Object.fromEntries(Object.entries(value).filter(([key, enabled]) => validKey(key) && typeof enabled === 'boolean' && (!allowed || allowed.has(key))).slice(0, MAX_SECTIONS));
  }
  function sectionEnabled(config, id, fallback = true) {
    return object(config?.sections) && own(config.sections, id) && typeof config.sections[id] === 'boolean'
      ? config.sections[id] : fallback !== false;
  }
  function groomFirst(templateId, config) {
    const nativeOrder = ['royal-punjabi', 'royal-gateway', 'save-the-date'].includes(templateId);
    return nativeOrder !== (config?.presentation?.nameOrder?.reversed === true);
  }
  // Stored fields always describe the same person. Only native renderers receive
  // the pair in display order, including optional or blank relatives and labels.
  function orderCouple(config) {
    if (config?.presentation?.nameOrder?.reversed !== true || !object(config.couple)) return config;
    const display = { ...config };
    for (const group of ['couple', 'invite', 'copy', 'family', 'contact']) {
      const fields = config[group];
      if (!object(fields)) continue;
      display[group] = Object.fromEntries(Object.entries(fields).map(([key, value]) => [
        key.replace(/^(bride|groom)(?=[A-Z]|$)/, role => role === 'bride' ? 'groom' : 'bride'), value
      ]));
    }
    return display;
  }
  function workspaceFeatures(template, project) {
    const config = (project?.has_unpublished_changes && project.live_config) || project?.config;
    const known = Boolean(template && object(config));
    const wedding = known && template.categories.includes('shaadi');
    const id = template?.id;
    const visibility = config?.visibility || {};
    const reply = config?.rsvp || {}, closing = config?.closing || {};
    const enabled = (section, fallback = true) => sectionEnabled(config, section, fallback);
    const hasDestination = value => value != null && (typeof value !== 'string' || value.trim() !== '');
    const analytics = known && (project.status === 'published' || Boolean(project.slug));
    const eventSections = template?.eventSections;
    const events = wedding && (eventSections && Array.isArray(config.events)
      ? config.events.some(event => typeof event?.name === 'string' && event.name.trim() && enabled(eventSections[event.ceremony] || 'events', visibility.events !== false))
      : enabled('events', visibility.events !== false));
    const replySection = wedding && enabled('rsvp', reply.show !== false && visibility.rsvp !== false)
      && (id !== 'vivaha' || (enabled('closing', visibility.closing !== false) && closing.show !== false));
    let externalReplies = null;
    if (replySection) {
      if (id === 'vivaha') {
        if (hasDestination(closing.ctaHref) && String(closing.ctaHref).trim() !== '#') externalReplies = 'link';
        else if (hasDestination(closing.whatsapp)) externalReplies = 'whatsapp';
      } else if (['haveli-dusk','royal-pichwai','moonlit-mehfil'].includes(id)) {
        // These renderers fall back to the hosted form when no destination was authored.
        if (reply.mode === 'form') externalReplies = hasDestination(reply.form_url) ? 'form' : null;
        else if (reply.mode !== 'native' && (hasDestination(reply.whatsapp) || hasDestination(config.couple?.whatsapp))) externalReplies = 'whatsapp';
      } else if (['sargam','patjhad','amethyst','neelangan'].includes(id) && ['form','whatsapp'].includes(reply.mode)) {
        externalReplies = reply.mode;
      }
    }
    let date = known && (wedding || template.categories.includes('engagement') || template.categories.includes('pray-to-god')) && enabled('date');
    if (id === 'save-the-date') date = known && enabled('opening');
    else if (['amethyst','patjhad','neelangan','moonlit-mehfil','vivaha'].includes(id)) date = wedding && enabled('countdown', visibility.countdown !== false);
    const collecting = known && project.status === 'published' && !project.moderation_blocked;
    return {guestList:wedding, rsvps:Boolean(collecting && replySection && !externalReplies), events, date, analytics, externalReplies};
  }
  return Object.freeze({ MAX_PHOTOS, MAX_SECTIONS, NAME_BUDGET, cardEvents, personalName, nameFields, normalizeSections, validateSections, sectionEnabled, groomFirst, orderCouple, workspaceFeatures });
});
