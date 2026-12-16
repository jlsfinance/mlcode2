(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Tap the palace doors to enter the garden, then tap the blossoms to reveal the date.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'Save the date', greeting: '', text: ''
  };

  return {
    id: 'jasmine-fan', name: 'Jasmine Fan', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/garden-song.mp3', name: 'Garden Song' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Palace doors', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Your heading and names appear above the painted arch. Change the garden portrait in Layers.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Guests tap the blossoms to reveal the date and time, then save them to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Ira', groom: 'Vihaan', date: '2028-01-16', time: '17:00', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'An evening of music & dinner' },
      venue: {
        name: 'Bangalore Palace', address: 'Bengaluru, Karnataka',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Bangalore+Palace%2C+Bengaluru%2C+Karnataka'
      }
    }
  };
})());
