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
    id: "rose-mehfil",
    family: "keepsake",
    name: 'Rose Mehfil',
    maxPhotos: 3,
    eventPhotos: true,
    eventVenueMultiline: true,
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/rose-garden-chimes.wav', name: 'Rose garden chimes' },
    repeatEventCeremonies: true,
    eventCeremonies: {
      mehndi: 'Mehndi scroll',
      nikah: 'Nikah scroll',
      walima: 'Walima scroll'
    },
    schema: invitationFields,
    lists: ceremonyList,
    sections: [
      { id: 'couple', label: 'Couple and first page', target: 'welcome' },
      { id: 'opening', label: 'Rolling jaali opening', target: 'welcome' },
      { id: 'invite', label: 'Family letter', target: 'blessings' },
      { id: 'story', label: 'Our promise', target: 'promise' },
      { id: 'date', label: 'Rose envelope and countdown', target: 'date' },
      { id: 'events', label: 'Celebration scrolls', target: 'celebrations' },
      { id: 'photos', label: 'Photograph gallery', target: 'moments', core: 'photos' },
      { id: 'venue', label: 'Venue and directions', target: 'venue' },
      { id: 'details', label: 'Guest guide', target: 'attire' },
      { id: 'rsvp', label: 'Guest replies', target: 'reply' },
      { id: 'closing', label: 'Closing note', target: 'with-love' }
    ],
    authorDefaults: {
      invite: { blessing: 'With the blessings of Allah,' },
      story: { heading: 'Qubool hai.' },
      rsvp: { heading: "With you, it's a celebration." }
    },
    defaults: {
      couple: { bride: 'Zara', groom: 'Ibrahim', date: '2027-02-14', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: {
        blessing: 'With the blessings\nof Allah,',
        text: 'Together with our families, we invite you to our Nikah.',
        brideFamily: 'Hina & Sameer Ali',
        groomFamily: 'Safiya & Adil Rahman'
      },
      story: { heading: 'Qubool hai.', text: 'Today, and all our tomorrows.', ending: 'May our forever be filled with kindness and barakah.' },
      events: [
        { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', date: '2027-02-13', time: '15:00', venue: 'The Henna Terrace\nHyderabad', desc: 'Henna, colour & a little mischief.', dress: 'Rose, saffron & a little sparkle' },
        { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', date: '2027-02-14', time: '16:30', venue: 'The Rose Pavilion\nHyderabad', desc: 'With faith, with love, with you.', dress: 'Ivory, rose & traditional elegance' },
        { id: 'event-walima', ceremony: 'walima', name: 'Walima', date: '2027-02-14', time: '19:30', venue: 'The Rose Lantern Garden\nHyderabad', desc: 'An evening to remember.', dress: 'Jewel tones & evening finery' }
      ],
      photos: [
        { src: 'assets/mehfil-garden.webp', caption: 'Us, together.' },
        { src: 'assets/mehfil-mehndi.webp', caption: 'A little colour.' },
        { src: 'assets/mehfil-nikah.webp', caption: 'A quiet promise.' }
      ],
      venue: {
        name: 'The Rose Pavilion', city: 'Hyderabad', address: 'Hyderabad, Telangana',
        note: 'Sample venue. The final address will be added here.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C%20Telangana%2C%20India'
      },
      details: {
        attire: 'Festive Indian attire in soft rose or warm neutrals.',
        arrival: 'Join us at 4:10 PM for a warm welcome. The Nikah begins at 4:30 PM.'
      },
      rsvp: { heading: "With you, it's a celebration.", subtext: 'We would love to save you a place.' },
      closing: { line: 'We cannot wait to celebrate with you.' }
    }
  };
})());
