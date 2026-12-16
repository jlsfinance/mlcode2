/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "samaa-moonlit",
  family: "keepsake",
  name: 'Samaa Moonlit',
  maxPhotos: 3,
  eventPhotos: true,
  eventVenueMultiline: true,
  linkedLayerWording: true,
  liveSectionNavigation: true,
  nativeMusic: { src: 'assets/moonlight.wav', name: 'Moonlight' },
  repeatEventCeremonies: true,
  eventCeremonies: { mehndi: 'Mehndi scroll', nikah: 'Nikah shutters', walima: 'Walima scroll' },
  schema: {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80 },
    invite: { show: true, blessing: 240, text: 2000, brideSurname: 80, groomSurname: 80, brideFamily: 240, groomFamily: 240 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000 },
    details: { attire: 2000, arrival: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  },
  lists: {
    events: { max: 12, fields: { id: 80, ceremony: 24, name: 180, subtitle: 180, date: 10, time: 5, endTime: 5, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } }
  },
  sections: [
    { id: 'opening', label: 'Pearl clasp and rosewood entrance', target: 'cover-ui' },
    { id: 'couple', label: 'Couple and first page', target: 'home' },
    { id: 'invite', label: 'Unfolding family invitation', target: 'invitation' },
    { id: 'events', label: 'Ceremony scrolls', target: 'celebrations' },
    { id: 'date', label: 'Scratch date and countdown', target: 'our-date' },
    { id: 'photos', label: 'Illustrated photo album', target: 'memories', core: 'photos' },
    { id: 'venue', label: 'Venue and directions', target: 'venue' },
    { id: 'details', label: 'Guest guide', target: 'guest-details' },
    { id: 'rsvp', label: 'Guest replies', target: 'rsvp' },
    { id: 'closing', label: 'Closing note', target: 'closing' }
  ],
  authorDefaults: {
    invite: { blessing: 'With love, from our families', text: 'You are warmly invited\nto celebrate our Nikah' },
    rsvp: { heading: 'Our joy is fuller\nwith you.' }
  },
  defaults: {
    couple: { bride: 'Zoya', groom: 'Ayaan', date: '2028-02-11', time: '16:00', timezone: 'Asia/Kolkata' },
    invite: { blessing: 'With love, from our families', text: 'You are warmly invited\nto celebrate our Nikah', brideSurname: 'Rahman', groomSurname: 'Mirza' },
    events: [
      { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', subtitle: 'Henna, laughter & a little mischief', date: '2028-02-10', time: '18:30', endTime: '21:30', venue: 'The Wisteria Garden\nUdaipur, Rajasthan', desc: 'Let the henna darken. Let the memories linger.', dress: 'Pistachio, saffron & festive colour' },
      { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', subtitle: 'Our beautiful beginning', date: '2028-02-11', time: '16:00', endTime: '18:00', venue: 'The Moon Pavilion\nUdaipur, Rajasthan', desc: 'With faith. With love. With you.', dress: 'Ivory, rose & graceful tradition' },
      { id: 'event-walima', ceremony: 'walima', name: 'Walima', subtitle: 'An evening to hold close', date: '2028-02-12', time: '19:00', endTime: '22:00', venue: 'The Lake Terrace\nUdaipur, Rajasthan', desc: 'Candlelight, conversation, and hearts that feel at home.', dress: 'Evening elegance, under the stars' }
    ],
    photos: [
      { src: 'assets/courtyard/mehndi-garden.webp', caption: 'The colour' },
      { src: 'assets/courtyard/nikah-garden.webp', caption: 'The promise' },
      { src: 'assets/courtyard/walima-garden.webp', caption: 'The celebration' }
    ],
    venue: {
      name: 'The Moon Pavilion', city: 'Udaipur', address: 'Udaipur, Rajasthan',
      note: 'Illustrative venue for this template. Your hosts will add the final address.',
      mapsLink: 'https://www.google.com/maps/search/?api=1&query=Udaipur%2C%20Rajasthan'
    },
    details: {
      attire: 'Festive Indian attire in ivory or soft pastels.',
      arrival: 'Arrive a little early, bring your warmest wishes and settle into the celebration. Final directions, accommodation and travel guidance will be added here by your hosts.'
    },
    rsvp: { heading: 'Our joy is fuller\nwith you.', subtext: 'Leave us a wish, a dua,\nand a little word about joining us.' },
    closing: { line: 'With love, and a lifetime of duas.' }
  }
});
