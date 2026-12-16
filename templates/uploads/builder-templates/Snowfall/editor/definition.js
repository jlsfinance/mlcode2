(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Swipe left or right on the snow globe, or tap it to reveal your engagement card.';
  const couple = { ceremony: 'Engagement' };
  const invite = { coverLabel: 'A winter wish', text: 'We’re engaged!', greeting: 'Save the date' };

  return {
    id: 'snowfall', name: 'Snowfall', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/snowfall.mp3', name: 'Snowfall' },
    fieldLabels: {
      'couple.date': 'the engagement date',
      'couple.time': 'the engagement time',
      'invite.coverLabel': 'the opening title',
      'invite.text': 'the snow globe message',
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
      { id: 'opening', target: 'opening', label: 'Snow globe', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Choose the date and local time guests can save to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Siya', groom: 'Viraj', date: '2028-12-16', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'An evening in the snow' },
      venue: {
        name: 'The Khyber', address: 'Gulmarg, Kashmir',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Khyber%2C+Gulmarg%2C+Kashmir'
      }
    }
  };
})());
