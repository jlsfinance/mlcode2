/* The same template slots drive the editor, validation and invitation renderer. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./template-presentation-classic.js'), require('./template-presentation-keepsakes.js'),
      require('./template-presentation-letters.js'), require('./template-presentation-cinematic.js'), require('../../templates/editor-registry.cjs').loadPresentations(), () => require('../lib/template-options.js'));
  } else {
    root.EA_TEMPLATE_PRESENTATION_SLOTS = factory(root.EA_TEMPLATE_PRESENTATION_CLASSIC, root.EA_TEMPLATE_PRESENTATION_KEEPSAKES,
      root.EA_TEMPLATE_PRESENTATION_LETTERS, root.EA_TEMPLATE_PRESENTATION_CINEMATIC, root.EverafterTemplatePresentations || {}, () => root.EverafterTemplateOptions);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (classic, keepsakes, letters, cinematic, presentations, options) {
  'use strict';

  function registeredSlot(slot) {
    if (slot.kind !== 'text' || !slot.sourcePath) return Object.freeze({ ...slot });
    // The guest registry can load before the deferred native model. Resolve
    // the linked field when read so Layers and Details use the same budget.
    return Object.freeze({
      ...slot,
      get maxLength() {
        // The four apology templates allow an 8,000-character letter.
        if (slot.sourcePath.length === 1 && slot.sourcePath[0] === 'message') return 8000;
        const fields = options();
        return fields?.personalName?.(slot.sourcePath) ? fields.NAME_BUDGET : slot.maxLength;
      }
    });
  }
  const templates = Object.fromEntries(Object.entries({ ...classic, ...keepsakes, ...letters, ...cinematic }).map(([id, slots]) => [
    id, Object.freeze(slots.map(registeredSlot))
  ]));
  const activeTemplates = Object.fromEntries(Object.entries(templates).map(([id, slots]) => [
    id, Object.freeze(slots.filter(slot => !slot.retired))
  ]));
  const empty = Object.freeze([]);
  const eventFields = {
    address: { label: 'Venue street address', sourceKey: 'address' },
    punjabi: { label: 'Punjabi ceremony name', sourceKey: 'punjabi', colorRole: 'accent' },
    moreLabel: { label: 'Open ceremony details label', editableText: true, colorRole: 'accent' },
    closeLabel: { label: 'Close ceremony details label', editableText: true, colorRole: 'accent' },
    subtitle: { label: 'Celebration subtitle', sourceKey: 'subtitle', colorRole: 'accent' },
    name: { label: 'Name', sourceKey: 'name', colorRole: 'heading' },
    date: { label: 'Date', sourceKey: 'date', inputType: 'date' },
    time: { label: 'Time', sourceKey: 'time' },
    // The guest line combines a formatted date with the event's free-text
    // time. Keep its existing styling ID and edit only the time portion.
    dateTime: { label: 'Time', sourceKey: 'time' },
    eventMonth: { label: 'Month display' },
    eventWeekday: { label: 'Weekday display' },
    eventTimePeriod: { label: 'Time period display' },
    eventCity: { label: 'Celebration city display' },
    jumpLabel: { label: 'Celebration chapter link name', sourceKey: 'name', colorRole: 'heading' },
    doorLabel: { label: 'Celebration shutter name', sourceKey: 'name', colorRole: 'heading' },
    tabLabel: { label: 'Celebration tab name', sourceKey: 'name', colorRole: 'heading' },
    venue: { label: 'Venue address', sourceKey: 'venue' },
    description: { label: 'Description', sourceKey: 'desc' },
    dress: { label: 'Dress code', sourceKey: 'dress' },
    dressLabel: { label: 'Dress code label', editableText: true, colorRole: 'accent' },
    eventLabel: { label: 'Event number label', editableText: true, colorRole: 'accent' },
    mapLabel: { label: 'Map link label', editableText: true, colorRole: 'accent' },
    calendarLabel: { label: 'Calendar button label', editableText: true, colorRole: 'accent' },
    symbol: { label: 'Symbol', sourceKey: 'symbol', colorRole: 'accent' },
    category: { label: 'Ceremony label', sourceKey: 'label', colorRole: 'accent' },
    dateLabel: { label: 'Date label', editableText: true, colorRole: 'accent' },
    venueLabel: { label: 'Venue label', editableText: true, colorRole: 'accent' },
    directionsLabel: { label: 'Directions heading', editableText: true, colorRole: 'accent' },
    photo: { label: 'Ceremony photo', kind: 'image', sourceKey: 'image', colorRole: null }
  };

  const templateEventFields = Object.fromEntries(Object.entries(presentations).filter(([, definition]) => definition.events).map(([id, { events }]) => [
    id,
    Object.freeze(events.order.split(' ').map(field => Object.freeze({
      id: field, kind: 'text', colorRole: 'text', ...eventFields[field], ...events.overrides?.[field],
      ...(field === 'dateTime' && events.limits?.time ? { sourceMaxLength: events.limits.time } : {}),
      maxLength: events.limits?.[field] ?? (eventFields[field].editableText ? 180 : undefined)
    })))
  ]));
  return Object.freeze({
    templateIds: Object.freeze(Object.keys(templates)),
    getSlots: id => Object.hasOwn(activeTemplates, id) ? activeTemplates[id] : empty,
    getStoredSlots: id => Object.hasOwn(templates, id) ? templates[id] : empty,
    supportsEventNameStyle: id => Object.hasOwn(templateEventFields, id),
    getEventFields: id => Object.hasOwn(templateEventFields, id) ? templateEventFields[id] : empty,
    getLegacyEventTitleSlot: (id, eventId) => eventId && Object.hasOwn(templates,id)
      ? templates[id].find(slot => slot.eventTitleScene === eventId)
      : undefined
  });
});
