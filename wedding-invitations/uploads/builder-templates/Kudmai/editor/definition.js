(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Pull the pearl or tap the clasp to open the peacock jewellery box.';
  const couple = { ceremony: 'Engagement' };
  const invite = { coverLabel: 'Kudmai', text: 'An engagement invitation', greeting: 'With our families’ blessings' };

  return {
    id: 'kudmai', name: 'Kudmai', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/kudmai.mp3', name: 'Kudmai' },
    fieldLabels: {
      'couple.date': 'the engagement date',
      'couple.time': 'the engagement time',
      'invite.coverLabel': 'the opening title',
      'invite.text': 'the opening message',
      'invite.greeting': 'the card heading',
      'invite.note': 'the short note'
    },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 32, greeting: 62, text: 48, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Peacock jewellery box', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Choose the date and local time guests can save to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Mehar', groom: 'Arjan', date: '2029-02-11', time: '12:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Lunch to follow' },
      venue: {
        name: 'The Baradari Palace', address: 'Patiala, Punjab',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Baradari+Palace%2C+Patiala%2C+Punjab'
      }
    }
  };
})());
