/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "noor-garden",
  family: "keepsake",
  name: 'Noor — A Garden of Forever',
  maxPhotos: 3,
  eventPhotos: true,
  eventVenueMultiline: true,
  linkedLayerWording: true,
  liveSectionNavigation: true,
  nativeMusic: { src: 'assets/garden-ambience.mp3', name: 'Garden ambience' },
  repeatEventCeremonies: true,
  eventCeremonies: {
    mehndi: 'Mehndi courtyard scroll',
    nikah: 'Nikah pavilion scroll',
    walima: 'Walima palace scroll'
  },
  schema: {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, crestInitials: 12 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    story: { show: true, heading: 180, text: 4000, ending: 500 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000 },
    details: { attire: 2000, arrival: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  },
  lists: {
    events: { max: 12, fields: { id: 80, ceremony: 24, name: 180, subtitle: 180, date: 10, time: 5, endTime: 5, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } }
  },
  sections: [
    { id: 'opening', label: 'Palace doors and seal', target: 'cover' },
    { id: 'couple', label: 'Couple and first page', target: 'journey' },
    { id: 'invite', label: 'Unfolding family invitation', target: 'invitation' },
    { id: 'story', label: 'A note from our families', target: 'families' },
    { id: 'events', label: 'Celebration scrolls', target: 'celebrations' },
    { id: 'date', label: 'Golden date reveal and countdown', target: 'date' },
    { id: 'photos', label: 'Photo album', target: 'gallery', core: 'photos' },
    { id: 'venue', label: 'Venue and directions', target: 'venue' },
    { id: 'details', label: 'Guest guide', target: 'guest-details' },
    { id: 'rsvp', label: 'Guest replies', target: 'rsvp' },
    { id: 'closing', label: 'Closing note', target: 'closing' }
  ],
  authorDefaults: {
    invite: { blessing: 'With the blessings of Allah', text: 'Together with our families, we invite you to our Nikah.' },
    story: { heading: 'With our families’ love and blessings.' },
    rsvp: { heading: 'We saved a place for you.' }
  },
  defaults: {
    couple: { bride: 'Aaliya', groom: 'Zayan', date: '2027-12-20', time: '17:00', timezone: 'Asia/Kolkata', crestInitials: 'AZ' },
    invite: { blessing: 'With the blessings of Allah', text: 'Together with our families, we invite you to the Nikah of' },
    story: {
      heading: 'With our families’ love and blessings.',
      text: 'Some moments become more beautiful when shared with the people we love.',
      ending: 'With the love of our families and your duas, we begin a lifetime of togetherness.'
    },
    events: [
      { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', subtitle: 'An evening in bloom', date: '2027-12-19', time: '18:00', endTime: '21:00', venue: 'The family garden · Hyderabad', desc: 'Henna, laughter and the people who make our world a little brighter.', dress: 'Florals & festive colour' },
      { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', subtitle: 'Our beautiful beginning', date: '2027-12-20', time: '17:00', endTime: '20:00', venue: 'Taj Falaknuma Palace · Hyderabad', desc: 'Join us as we begin this new chapter, surrounded by love and duas.', dress: 'Elegant traditional attire' },
      { id: 'event-walima', ceremony: 'walima', name: 'Walima', subtitle: 'A gathering of hearts', date: '2027-12-21', time: '19:00', endTime: '22:00', venue: 'Taj Falaknuma Palace · Hyderabad', desc: 'A joyful evening of togetherness, warm wishes and a shared feast.', dress: 'Evening elegance' }
    ],
    photos: [
      { src: 'assets/mehndi-courtyard.webp', caption: 'An evening in bloom' },
      { src: 'assets/garden.webp', caption: 'A garden of forever' },
      { src: 'assets/walima.webp', caption: 'An evening to remember' }
    ],
    venue: {
      name: 'Taj Falaknuma Palace', city: 'Hyderabad',
      address: 'Engine Bowli, Falaknuma, Hyderabad, Telangana 500053',
      mapsLink: 'https://www.google.com/maps/search/?api=1&query=Taj%20Falaknuma%20Palace%20Hyderabad'
    },
    details: {
      attire: 'Elegant traditional attire in soft, festive colours.',
      arrival: 'Please use the map for the palace location and allow time to arrive before the ceremony. The dates and venue arrangements in this preview are sample details.'
    },
    rsvp: { heading: 'We saved a place for you.', subtext: 'We would love to celebrate with you. Let us know if you can join us.' },
    closing: { line: 'Your presence will make it beautiful.' }
  }
});
