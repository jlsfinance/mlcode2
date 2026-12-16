/* The same field definitions are used by the editor, saved drafts and guest pages. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    day1: 'Ivory', day1Color: '#eee4cd',
    day2: 'Blush', day2Color: '#ddb5b3',
    day3: 'Champagne', day3Color: '#c7ab73',
    evening1: 'Emerald', evening1Color: '#315e4b',
    evening2: 'Plum', evening2Color: '#78475e',
    evening3: 'Gold', evening3Color: '#b9944e'
  };
  const address = 'Patiala, Punjab';
  const day = '2027-02-20';
  const eve = '2027-02-19';
  const scroll = (id, name, date, time, venue, desc, dress, durationMinutes) => ({
    id, ceremony: id, name, date, time, venue, address, desc, dress, durationMinutes
  });

  return {
    id: 'rang-mahal',
    name: 'Rang Mahal',
    family: 'keepsake',
    ui: { rangMahal: true },
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    repeatEventCeremonies: true,
    eventCeremonies: {
      mehndi: 'Mehndi', jaggo: 'Jaggo', 'anand-karaj': 'Anand Karaj', reception: 'Reception'
    },
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, brideSurname: 100, groomSurname: 100,
        brideFamily: 240, groomFamily: 240
      },
      details: {
        attire: 2000, arrival: 2000, stay: 2000, gifts: 2000,
        ...Object.fromEntries(Object.keys(palette).map(key => [key, key.endsWith('Color') ? 7 : 35]))
      },
      venue: {
        name: 180, city: 180, address: 500, mapsLink: 2000, note: 2000, arrivalTime: 5,
        eveningName: 180, eveningAddress: 500, eveningDate: 10, eveningTime: 5,
        eveningMapsLink: 2000, eveningNote: 500
      },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, ceremony: 24, name: 180, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    sections: [
      { id: 'opening', target: 'beginning', label: 'Ivory doors', hint: 'Use the opening preview to see the doors and camera movement.' },
      { id: 'couple', target: 'arrival', label: 'Names and first page', hint: 'The invitation uses these names throughout. Style each appearance in Layers.' },
      { id: 'invite', target: 'invitation', label: 'Family letter', hint: 'Add surnames, both families and your blessing inside the envelope.' },
      { id: 'date', target: 'our-day', label: 'Calendar and countdown', hint: 'The calendar downloads and countdown use the time zone of the wedding.' },
      { id: 'events', target: 'celebrations', label: 'Celebration scrolls', hint: 'Add up to twelve celebrations. Choose the artwork, location and time for each scroll.' },
      { id: 'photos', target: 'memories', label: 'Little moments', core: 'photos', hint: 'Choose up to twenty photographs. Guests can swipe or open each one.' },
      { id: 'details', target: 'attire', label: 'Guest guide', hint: 'Set the daytime and evening colours, arrival instructions and guest notes.' },
      { id: 'venue', target: 'venue', label: 'Venues and directions', hint: 'Add the ceremony venue and an optional evening location.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Published invitations collect replies in your dashboard.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Add your closing message to the evening garden.' }
    ],
    // Interface wording and colours are reusable. Personal details exist only in the demo.
    authorDefaults: {
      couple: { ceremony: 'Anand Karaj' },
      details: palette,
      rsvp: { heading: 'Your place is with us.' }
    },
    defaults: {
      couple: {
        bride: 'Meher', groom: 'Arjan', date: day, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj'
      },
      invite: {
        blessing: 'Together with our families, we invite you to celebrate the wedding of',
        text: 'Come with your blessings, stay for the laughter, and help us make a memory we will carry forever.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Harleen & Gurpreet Singh', groomFamily: 'Navjot & Harjit Singh'
      },
      events: [
        scroll('mehndi', 'Mehndi', eve, '15:00', 'The Family Courtyard', 'Henna, stories & little secrets', 'Saffron, sage and a little sparkle.', '120'),
        scroll('jaggo', 'Jaggo', eve, '19:00', 'The Haveli Terrace', 'The night belongs to the dhol', 'Bright dupattas. Warm lights. One more song.', '150'),
        scroll('anand-karaj', 'Anand Karaj', day, '10:00', 'Gurdwara Sahib', 'A beginning, with blessings', 'Please cover your head and leave your shoes at the entrance.', '90'),
        scroll('reception', 'Reception', day, '19:30', 'Haveli Courtyard', 'An evening to remember', 'Dinner, dancing and all our favourite people.', '180')
      ],
      photos: [
        { src: 'assets/garden-daylight.webp', label: 'IN THE GARDEN', caption: 'Where our forever begins.' },
        { src: 'assets/mehndi.webp', label: 'A LITTLE COLOUR', caption: 'A little colour. So much love.' },
        { src: 'assets/reception.webp', label: 'UNDER THE LIGHTS', caption: 'Our favourite place is together.' }
      ],
      details: {
        ...palette,
        attire: 'Festive pastels by day. Jewel tones for Jaggo and our reception.',
        arrival: 'Please cover your head and remove your shoes.',
        stay: 'Two beautiful settings. One very special day.',
        gifts: 'Your presence is our favourite gift.'
      },
      venue: {
        city: 'Patiala', name: 'Gurdwara Sahib', address, arrivalTime: '09:40',
        note: 'With heads covered and hearts full.',
        eveningName: 'Haveli Courtyard', eveningAddress: address, eveningDate: day,
        eveningTime: '19:30', eveningNote: 'Dinner, dancing and all our favourite people.'
      },
      rsvp: { heading: 'Your place is with us.', subtext: 'One little reply. A whole lot of happiness.' },
      closing: { line: 'And so, our forever begins.' }
    }
  };
})());
