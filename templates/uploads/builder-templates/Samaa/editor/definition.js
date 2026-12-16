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
    id: "samaa",
    family: "keepsake",
    name: 'Samaa',
    maxPhotos: 3,
    eventPhotos: true,
    linkedLayerWording: true,
    liveSectionNavigation: true,
    repeatEventCeremonies: true,
    eventCeremonies: {
      mehndi: 'Mehndi scroll',
      nikah: 'Nikah stationery',
      walima: 'Walima envelope'
    },
    schema: invitationFields,
    lists: ceremonyList,
    sections: [
      { id: 'couple', label: 'Couple and first page', target: 'welcome' },
      { id: 'opening', label: 'Opening animation', target: 'welcome' },
      { id: 'invite', label: 'Family letter', target: 'family-letter' },
      { id: 'story', label: 'Our promise', target: 'our-promise' },
      { id: 'date', label: 'Date reveal and countdown', target: 'save-the-date' },
      { id: 'events', label: 'Celebrations', target: 'celebrations' },
      { id: 'photos', label: 'Photograph gallery', target: 'little-moments', core: 'photos' },
      { id: 'venue', label: 'Venue and directions', target: 'venue' },
      { id: 'details', label: 'Guest guide', target: 'attire' },
      { id: 'rsvp', label: 'Guest replies', target: 'rsvp' },
      { id: 'closing', label: 'Closing note', target: 'closing' }
    ],
    authorDefaults: {
      invite: { blessing: 'With the blessings of Allah, and the love of our families' },
      story: { heading: 'Qubool hai.' },
      rsvp: { heading: 'Kindly reply' }
    },
    defaults: {
      couple: { bride: 'Zoya', groom: 'Ayaan', date: '2027-02-14', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: {
        blessing: 'With the blessings of Allah, and the love of our families',
        text: 'joyfully invite you to witness the beginning of their forever.',
        brideFamily: 'Farah & Imran Hasan',
        groomFamily: 'Mariam & Yusuf Khan'
      },
      story: { heading: 'Qubool hai.', text: 'A lifetime of kindness.', ending: 'A home filled with love.' },
      events: [
        { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', date: '2027-02-13', time: '15:00', venue: 'The Henna Garden · Hyderabad', desc: 'Henna on our hands. Happiness in our hearts.', dress: 'Pistachio, saffron & a little sparkle' },
        { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', date: '2027-02-14', time: '16:30', venue: 'The Jasmine Courtyard · Hyderabad', desc: 'With faith, with love, with you.', dress: 'Ivory & traditional elegance' },
        { id: 'event-walima', ceremony: 'walima', name: 'Walima', date: '2027-02-14', time: '19:30', venue: 'The Lantern Garden · Hyderabad', desc: 'Good food, warm wishes, a thousand little lights.', dress: 'Jewel tones & evening finery' }
      ],
      photos: [
        { src: 'assets/mehndi.webp', caption: 'A little colour' },
        { src: 'assets/nikah.webp', caption: 'A promise, forever' },
        { src: 'assets/walima.webp', caption: 'Our favourite people' }
      ],
      venue: {
        name: 'The Jasmine Courtyard', city: 'Hyderabad, India', address: 'Hyderabad, Telangana',
        note: 'An illustrative venue for this invitation.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C+Telangana'
      },
      details: { attire: 'Festive Indian attire in light, comfortable fabrics.' },
      rsvp: { heading: 'Kindly reply', subtext: 'We would love to celebrate with you.', deadline: '2027-02-01' },
      closing: { line: 'With all our love' }
    }
  };
})());
