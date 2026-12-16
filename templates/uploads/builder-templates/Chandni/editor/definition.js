/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const invitationFields = {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    story: { show: true, heading: 180, text: 4000, ending: 500 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000 },
    details: { attire: 2000, arrival: 2000, stay: 2000, gifts: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  };
  const ceremonyList = {
    events: { max: 12, fields: { id: 80, ceremony: 24, name: 180, date: 10, time: 5, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } }
  };
  return {
    id: "chandni",
    family: "keepsake",
    name: 'Chandni',
    maxPhotos: 3,
    eventPhotos: true,
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/moonlight-chimes.wav', name: 'Moonlight chimes' },
    repeatEventCeremonies: true,
    eventCeremonies: {
      mehndi: 'Mehndi garden',
      nikah: 'Nikah pavilion',
      walima: 'Walima under the stars'
    },
    schema: invitationFields,
    lists: ceremonyList,
    sections: [
      { id: 'couple', label: 'Couple and first page', target: 'welcome' },
      { id: 'opening', label: 'Lantern and silk opening', target: 'welcome' },
      { id: 'invite', label: 'Family keepsake book', target: 'family' },
      { id: 'story', label: 'Our promise', target: 'promise' },
      { id: 'date', label: 'Moon reveal and countdown', target: 'date' },
      { id: 'events', label: 'Celebrations', target: 'celebrations' },
      { id: 'photos', label: 'Photograph gallery', target: 'moments', core: 'photos' },
      { id: 'venue', label: 'Venue and directions', target: 'venue' },
      { id: 'details', label: 'Guest guide', target: 'attire' },
      { id: 'rsvp', label: 'Guest replies', target: 'reply' },
      { id: 'closing', label: 'Closing note', target: 'with-love' }
    ],
    authorDefaults: {
      invite: { blessing: 'With the blessings of Allah and the love of our families,' },
      story: { heading: 'Qubool hai.' },
      rsvp: { heading: 'Will you be there?' }
    },
    defaults: {
      couple: { bride: 'Maryam', groom: 'Hamza', date: '2027-02-14', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: {
        blessing: 'With the blessings of Allah and the love of our families,',
        text: 'invite you to celebrate\na lifetime of love and togetherness.',
        brideFamily: 'Sana & Faisal Qureshi',
        groomFamily: 'Amina & Tariq Siddiqui'
      },
      story: { heading: 'Qubool hai.', ending: 'With you, in faith.\nWith you, for life.' },
      events: [
        { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', date: '2027-02-13', time: '15:00', venue: 'The Henna Verandah · Hyderabad', desc: 'A little colour, a lot of love.', dress: 'Saffron, rose & a little sparkle' },
        { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', date: '2027-02-14', time: '16:30', venue: 'Chandni Bagh · Hyderabad', desc: 'In faith, in love, forever.', dress: 'Pearl, blue & traditional elegance' },
        { id: 'event-walima', ceremony: 'walima', name: 'Walima', date: '2027-02-14', time: '19:30', venue: 'The Moonlight Pavilion · Hyderabad', desc: 'An evening to remember.', dress: 'Midnight hues & evening finery' }
      ],
      photos: [
        { src: 'assets/mehndi-night.webp', caption: 'A little colour' },
        { src: 'assets/nikah-night.webp', caption: 'A promise, forever' },
        { src: 'assets/walima-night.webp', caption: 'A night of light' }
      ],
      venue: {
        name: 'Chandni Bagh', city: 'Hyderabad', address: 'Hyderabad, Telangana',
        note: 'A sample venue for this invitation.\nThe final address will be added here.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C%20Telangana%2C%20India'
      },
      details: {
        attire: 'Traditional festive attire in soft blues and pearl tones.',
        arrival: 'Please arrive twenty minutes before the Nikah so the families can welcome you before the ceremony begins.'
      },
      rsvp: { heading: 'Will you be there?', subtext: 'There is a place for you in our celebration.' },
      closing: { line: 'Until we meet\nunder the moonlight.' }
    }
  };
})());
