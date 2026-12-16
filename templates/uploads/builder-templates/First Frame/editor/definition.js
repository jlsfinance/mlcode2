(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Tap or hold the heart on the camera to print the invitation.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'Save the date', greeting: 'With our families', text: 'Join us for our'
  };

  return {
    id: 'first-frame', name: 'First Frame', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/serenade.mp3', name: 'Serenade' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Instant camera', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Your names appear on the opening and the print. Replace the engagement photo in Layers.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Your date appears on both screens. Guests can save the engagement to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Mira', groom: 'Rohan', date: '2027-11-28', time: '18:00', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Dinner & dancing to follow' },
      venue: {
        name: 'Rambagh Palace', address: 'Jaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Rambagh+Palace%2C+Jaipur%2C+Rajasthan'
      }
    }
  };
})());
