(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Press the perfume bulb, then wipe the misted mirror to reveal the couple and their engagement date.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'Save the date', greeting: '', text: ''
  };

  return {
    id: 'rosewater', name: 'Rosewater', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/rosewater.mp3', name: 'Rosewater' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Perfume bottle', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the engagement card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Guests wipe the mist from the mirror to reveal the date and time, then save them to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Mira', groom: 'Kabir', date: '2027-11-21', time: '17:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Champagne & dinner to follow' },
      venue: {
        name: 'City Palace', address: 'Udaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=City+Palace%2C+Udaipur%2C+Rajasthan'
      }
    }
  };
})());
