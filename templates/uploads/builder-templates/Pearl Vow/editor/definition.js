(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Swipe up or tap the pearl clasp to open the jewellery case.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'The engagement of', greeting: 'Together with our families', text: 'Join us for our'
  };

  return {
    id: 'pearl-vow', name: 'Pearl Vow', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/strings.mp3', name: 'Strings' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'case', label: 'Jewellery case', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Your names appear on both the case and the card. Change the lakeside portrait in Layers.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Guests can save your engagement to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Aanya', groom: 'Kabir', date: '2027-02-14', time: '17:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Dinner to follow' },
      venue: {
        name: 'The Leela Palace', address: 'Lake Pichola, Udaipur',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Leela+Palace%2C+Udaipur'
      }
    }
  };
})());
