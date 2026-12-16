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
    id: "noor-mahal",
    family: "keepsake",
    name: 'Noor Mahal',
    maxPhotos: 3,
    eventPhotos: true,
    eventVenueMultiline: true,
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/pearl-chimes.mp3', name: 'Pearl chimes' },
    repeatEventCeremonies: true,
    eventCeremonies: {
      mehndi: 'Mehndi jharokha',
      nikah: 'Nikah jharokha',
      walima: 'Walima jharokha'
    },
    schema: { ...invitationFields, invite: { ...invitationFields.invite, brideSurname: 80, groomSurname: 80 } },
    lists: ceremonyList,
    sections: [
      { id: 'couple', label: 'Couple and first page', target: 'welcome' },
      { id: 'opening', label: 'Pearl seal opening', target: 'welcome' },
      { id: 'invite', label: 'Family invitation', target: 'invitation' },
      { id: 'story', label: 'Our promise', target: 'promise' },
      { id: 'date', label: 'Ribbon reveal and countdown', target: 'date' },
      { id: 'events', label: 'Jharokha celebrations', target: 'celebrations' },
      { id: 'photos', label: 'Photograph gallery', target: 'moments', core: 'photos' },
      { id: 'venue', label: 'Venue and directions', target: 'venue' },
      { id: 'details', label: 'Guest guide', target: 'attire' },
      { id: 'rsvp', label: 'Guest replies', target: 'reply' },
      { id: 'closing', label: 'Closing note', target: 'with-love' }
    ],
    authorDefaults: {
      invite: { blessing: 'With the blessings of Allah,' },
      story: { heading: 'Qubool hai.' },
      rsvp: { heading: 'Come for the love. Stay for the joy.' }
    },
    defaults: {
      couple: { bride: 'Aaliyah', groom: 'Zayaan', date: '2027-03-27', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: {
        blessing: 'With the blessings of Allah,',
        text: 'We invite you to share in the joy of our Nikah.',
        brideSurname: 'Khan',
        groomSurname: 'Siddiqui',
        brideFamily: 'Farah & Imran Khan',
        groomFamily: 'Sana & Faisal Siddiqui'
      },
      story: { heading: 'Qubool hai.', text: 'Today. Tomorrow. All our days.' },
      events: [
        { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', date: '2027-03-26', time: '17:00', venue: 'The Blue Courtyard\nHyderabad', dress: 'Saffron, ivory & a little colour.' },
        { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', date: '2027-03-27', time: '16:30', venue: 'The Ivory Pavilion\nHyderabad', dress: 'Traditional ivory & gold.' },
        { id: 'event-walima', ceremony: 'walima', name: 'Walima', date: '2027-03-27', time: '20:00', venue: 'Noor Mahal Garden\nHyderabad', dress: 'Jewel tones, warm lights.' }
      ],
      photos: [
        { src: 'assets/palace-portrait.webp', caption: 'Where our forever begins.' },
        { src: 'assets/mehndi.webp', caption: 'A little colour. A lot of laughter.' },
        { src: 'assets/nikah.webp', caption: 'A promise, made with faith.' }
      ],
      venue: {
        name: 'The Ivory Pavilion', city: 'Hyderabad', address: 'Hyderabad, Telangana',
        note: 'Sample venue. The final address will be added here.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C%20Telangana%2C%20India'
      },
      details: {
        attire: 'Traditional festive attire in ivory and antique gold.',
        arrival: 'Join us at 4:10 PM for a warm welcome. Our Nikah begins at 4:30 PM.'
      },
      rsvp: { heading: 'Come for the love. Stay for the joy.', subtext: 'We would love to save you a place.' },
      closing: { line: 'We cannot wait to celebrate with you.' }
    }
  };
})());
