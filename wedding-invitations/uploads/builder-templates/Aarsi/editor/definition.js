/* The editor, save API and guest renderer use the same Aarsi fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    dayColor1: '#e7ddc4', dayColor2: '#9eac98', dayColor3: '#c6a3a3',
    nightColor1: '#315258', nightColor2: '#733b4f', nightColor3: '#be9d6a'
  };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'A note from you', subtext: '' };
  const date = '2027-12-12';
  const eve = '2027-12-11';
  const event = (id, name, date, time, desc, durationMinutes) => ({
    id, name, date, time, desc, durationMinutes, artwork: id
  });

  return {
    id: 'aarsi',
    name: 'Aarsi',
    family: 'keepsake',
    componentModule: true,
    ui: {
      aarsi: true, customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, ending: 240,
        brideKinship: 100, groomKinship: 100, brideFamily: 240, groomFamily: 240,
        brideParent2: 240, groomParent2: 240
      },
      details: {
        attire: 2000, eveningAttire: 2000, stay: 2000, programmeNote: 2000,
        dayColor1: 7, dayColor2: 7, dayColor3: 7, nightColor1: 7, nightColor2: 7, nightColor3: 7
      },
      venue: { name: 180, address: 500, mapsLink: 2000, city: 180, state: 180, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      for (const key of Object.keys(palette)) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'aa-cover', label: 'Silver keepsake', hint: 'Lift the silver lid to reveal your portrait.' },
      { id: 'couple', target: 'beginning', label: 'Names and portrait', hint: 'Your names also appear on the cover, in the family invitation and on the closing page.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'The heart follows the thread to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Personalise the postcard with the venue and a map link.' },
      { id: 'rsvp', target: 'rsvp', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Sameera', groom: 'Ivaan', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'With our families’ blessings', text: 'We invite you to the', ending: 'of',
        brideKinship: 'Daughter of', brideFamily: 'Jasleen Kaur', brideParent2: 'Harjit Singh',
        groomKinship: 'Son of', groomFamily: 'Navleen Kaur', groomParent2: 'Manpreet Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'Henna and dholki.', '180'),
        event('jaggo', 'Jaggo', eve, '19:00', 'Boliyan by lamplight.', '180'),
        event('anand', 'Anand Karaj', date, '10:00', 'The four laavan.', '120'),
        event('reception', 'Reception', date, '19:00', 'Dinner and dancing.', '240')
      ],
      photos: [
        { src: 'assets/album-zari.webp', label: 'Gold embroidery on an ivory sherwani beside folded silk and jasmine', caption: 'Silk & zari' },
        { src: 'assets/album-chooda.webp', label: 'Red and gold chooda bangles on a hennaed wrist against blue embroidered cloth', caption: 'The chooda' }
      ],
      details: {
        ...palette, attire: 'Pearl · Sage · Blush', eveningAttire: 'Teal · Wine · Gold',
        stay: 'Soft colours by day, jewel tones after dusk. Bring a head covering for the Anand Karaj.',
        programmeNote: 'Our families will share the venue details.'
      },
      venue: {
        city: 'Amritsar', state: 'Punjab', note: 'Our families will share the addresses for each celebration with you.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Amritsar%2C+Punjab%2C+India'
      },
      rsvp: { ...replies, subtext: 'Will you be there? Save your reply on this device, then share it with the family.' },
      closing: { line: 'With love,' }
    }
  };
})());
