(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Hold or tap the sparkler to draw a heart and reveal your card.';
  const couple = { ceremony: 'Engagement' };
  const invite = { coverLabel: 'An evening of sparks', text: 'She said yes!', greeting: 'Save the date' };

  return {
    id: 'phuljhari', name: 'Phuljhari', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/phuljhari.mp3', name: 'Phuljhari' },
    fieldLabels: {
      'couple.date': 'the engagement date',
      'couple.time': 'the engagement time',
      'invite.coverLabel': 'the opening title',
      'invite.text': 'the sparkler message',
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
      { id: 'opening', target: 'opening', label: 'Sparkler heart', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Choose the date and local time guests can save to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Ishani', groom: 'Veer', date: '2029-03-10', time: '18:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Dinner & dancing to follow' },
      venue: {
        name: 'The Leela Palace', address: 'Udaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Leela+Palace%2C+Udaipur%2C+Rajasthan'
      }
    }
  };
})());
