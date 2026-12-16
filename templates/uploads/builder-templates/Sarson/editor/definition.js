/* The editor, save API and guest renderer use the same Sarson fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    dayColor1: '#edad91', dayColor2: '#2e6760',
    nightColor1: '#b8792c', nightColor2: '#e1cba6'
  };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'Will you join us?', subtext: '' };
  const date = '2030-02-24';
  const eve = '2030-02-23';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, durationMinutes, artwork: id
  });

  return {
    id: 'sarson',
    name: 'Sarson',
    family: 'keepsake',
    componentModule: true,
    ui: {
      sarson: true, customWeddingFields: true, photoLabel: 'Photo label',
      photoLabelPlaceholder: 'The Jaggo'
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
        show: true, blessing: 240, salute: 240, text: 2000, ending: 2000, signoff: 500,
        brideSurname: 100, groomSurname: 100,
        brideKinship: 100, groomKinship: 100, brideFamily: 240, groomFamily: 240,
        brideParent2: 240, groomParent2: 240
      },
      details: {
        attire: 2000, arrivalLead: 240, arrivalTime: 5, eveningAttire: 2000, stay: 2000, programmeNote: 2000,
        dayColor1: 7, dayColor2: 7, nightColor1: 7, nightColor2: 7
      },
      venue: {
        name: 180, address: 500, mapsLink: 2000, city: 180, state: 180, note: 2000,
        secondName: 180, secondAddress: 500, secondMapsLink: 2000,
        secondLabel: 180, secondTime: 5, secondNote: 2000
      },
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
      for (const time of [source.details?.arrivalTime, source.venue?.secondTime]) {
        if (time && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.push('Choose an arrival or second venue time in 24-hour HH:mm format.');
      }
      if (source.venue?.secondMapsLink) {
        try {
          const url = new URL(source.venue.secondMapsLink);
          if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error();
        } catch {
          errors.push('Enter a complete HTTP or HTTPS directions link for the second destination.');
        }
      }
      for (const key of Object.keys(palette)) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'sa-stage', label: 'Phulkari scroll', hint: 'Pull the tassel to reveal your embroidered portrait.' },
      { id: 'couple', target: 'sa-stage', label: 'Names and portrait', hint: 'Your names set the initials on the scroll and the names throughout your invitation.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'The stitched heart travels to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose embroidery or a photograph for each celebration.' },
      { id: 'photos', target: 'keepsakes', label: 'Little keepsakes', core: 'photos', hint: 'Add up to twenty photographs with labels and captions.' },
      { id: 'details', target: 'details', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'visit', label: 'Venue and directions', hint: 'Share directions to the ceremony and an optional second destination.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Seerat', groom: 'Kabir', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'With the blessings of our families', salute: 'Dear family and friends,',
        text: 'Please join us in', ending: 'as our children take their four laavan. We would love to share langar with you afterwards.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideKinship: 'Daughter of', brideFamily: 'Amrit Kaur', brideParent2: 'Harjit Singh Sethi',
        groomKinship: 'Son of', groomFamily: 'Jasleen Kaur', groomParent2: 'Amarjit Singh Gill',
        signoff: 'With love, both our families'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'Sethi family courtyard', '120'),
        event('jaggo', 'Jaggo', eve, '19:00', 'Sethi family courtyard', '120'),
        event('anand', 'Anand Karaj', date, '10:00', 'Gurdwara Sri Guru Singh Sabha,\nModel Town', '120'),
        event('reception', 'Reception', date, '19:00', 'Gulmohar Lawns', '180')
      ],
      photos: [
        { src: 'assets/keepsake-mehndi.webp', label: 'Seerat’s mehndi', caption: 'Henna & silk' },
        { src: 'assets/keepsake-jaggo.webp', label: 'The Jaggo', caption: 'A light for the night' },
        { src: 'assets/keepsake-phulkari.webp', label: 'The trousseau', caption: 'Her wedding phulkari' }
      ],
      details: {
        ...palette, attire: 'Soft pastels for the morning.', eveningAttire: 'Deep jewel tones for an evening of Jaggo and dancing.',
        arrivalLead: 'Come by', arrivalTime: '09:30', stay: 'for the Anand Karaj. Please cover your head and leave your shoes at the entrance.'
      },
      venue: {
        city: 'Ludhiana', state: 'Punjab', name: 'Gurdwara Sri Guru Singh Sabha',
        address: 'Shaheed Baba Deep Singh Ji Chowk\nModel Town Extension, Ludhiana',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Gurudwara+Sri+Guru+Singh+Sabha%2C+Model+Town+Extension%2C+Ludhiana&destination_place_id=ChIJFTlHb-uDGjkRM489ivcCzhw',
        secondTime: '19:00', secondName: 'Gulmohar Lawns', secondLabel: 'Reception', secondNote: 'Ludhiana · Private gathering',
        note: 'For the courtyard and reception addresses, please check with the families.'
      },
      rsvp: replies,
      closing: { line: 'With all our love,' }
    }
  };
})());
