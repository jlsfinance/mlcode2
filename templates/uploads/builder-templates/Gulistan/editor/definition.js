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
    id: "gulistan",
    family: "keepsake",
    name: 'Gulistan',
    maxPhotos: 3,
    eventPhotos: true,
    eventVenueMultiline: true,
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/garden-tones.mp3', name: 'Garden tones' },
    repeatEventCeremonies: true,
    eventCeremonies: {
      mehndi: 'Mehndi garden scroll',
      nikah: 'Nikah garden scroll',
      walima: 'Walima garden scroll'
    },
    schema: { ...invitationFields, invite: { ...invitationFields.invite, brideSurname: 80, groomSurname: 80 } },
    lists: ceremonyList,
    sections: [
      { id: 'couple', label: 'Couple and first page', target: 'beginning' },
      { id: 'opening', label: 'Concertina opening', target: 'beginning' },
      { id: 'invite', label: 'Family invitation', target: 'invitation' },
      { id: 'story', label: 'Our promise', target: 'promise' },
      { id: 'date', label: 'Frosted date reveal and countdown', target: 'our-date' },
      { id: 'events', label: 'Garden celebration scrolls', target: 'celebrations' },
      { id: 'photos', label: 'Postcard photographs', target: 'memories', core: 'photos' },
      { id: 'venue', label: 'Venue and directions', target: 'venue' },
      { id: 'details', label: 'Guest guide', target: 'attire' },
      { id: 'rsvp', label: 'Guest replies', target: 'reply' },
      { id: 'closing', label: 'Closing note', target: 'with-love' }
    ],
    authorDefaults: {
      invite: { blessing: 'With Allah’s blessings' },
      story: { heading: 'For all our tomorrows.' },
      rsvp: { heading: 'Come for the love. Stay for the stories.' }
    },
    defaults: {
      couple: { bride: 'Inayah', groom: 'Rayyan', date: '2027-04-17', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: {
        blessing: 'With Allah’s blessings',
        text: 'To celebrate the Nikah of',
        brideSurname: 'Rahman', groomSurname: 'Mirza',
        brideFamily: 'Farzana & Adil Rahman', groomFamily: 'Salma & Nadeem Mirza'
      },
      story: { heading: 'For all our tomorrows.', text: 'A moment held in faith.\nA lifetime held in love.' },
      events: [
        { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', date: '2027-04-16', time: '17:00', venue: 'The Jasmine Courtyard', desc: 'Henna, laughter & love.', dress: 'Saffron & ivory' },
        { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', date: '2027-04-17', time: '16:30', venue: 'The Olive Pavilion', desc: 'A promise, held in faith.', dress: 'Ivory & antique gold' },
        { id: 'event-walima', ceremony: 'walima', name: 'Walima', date: '2027-04-18', time: '19:00', venue: 'Gulistan Orangery', desc: 'Dinner beneath the lights.', dress: 'Jewel tones' }
      ],
      photos: [
        { src: 'assets/garden-couple.webp', caption: 'Our favourite place is together.' },
        { src: 'assets/garden-mehndi.webp', caption: 'A little henna. A lot of happiness.' },
        { src: 'assets/garden-nikah.webp', caption: 'A promise, for all our tomorrows.' }
      ],
      venue: {
        name: 'The Olive Pavilion', city: 'Hyderabad', address: 'Hyderabad, Telangana',
        note: 'Sample venue. The final address will be added here.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C%20Telangana%2C%20India'
      },
      details: {
        attire: 'Festive garden attire in olive, ivory or soft gold.',
        arrival: 'A warm welcome awaits at 4:10 PM.\nOur Nikah begins at 4:30 PM.'
      },
      rsvp: { heading: 'Come for the love. Stay for the stories.', subtext: 'We would love to see you in our garden.' },
      closing: { line: 'May our happiest days\nbe the ones we share with you.' }
    }
  };
})());
