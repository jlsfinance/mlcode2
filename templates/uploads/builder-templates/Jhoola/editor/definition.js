/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehndi paisley', sangeet: 'Sangeet bells', haldi: 'Haldi flower', pheras: 'Sacred fire'
  };
  const artwork = Object.keys(jewelIcons);
  const date = '2030-11-22';
  const eve = '2030-11-21';
  const weddingTime = '17:00';
  const hotel = 'The Oberoi Udaivilas';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: hotel
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'Please join us at the mandap and bless our first steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Our families'
  };
  const palette = {
    color1: '#fff5df', color2: '#f4cb53', color3: '#ddeccc', color4: '#991946', color5: '#144d42'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'In the evening', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'jhoola', name: 'Jhoola', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Turn the kundan flower clockwise or tap it to open the doors.',
    nativeMusic: { src: 'assets/lake-song.mp3', name: 'Lake song' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, greeting: 180, text: 2000,
        brideSurname: 100, groomSurname: 100, brideKinship: 100, groomKinship: 100,
        brideFamily: 240, groomFamily: 240, signoff: 180, note: 500
      },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        color1: 7, color2: 7, color3: 7, color4: 7, color5: 7
      },
      venue: { heading: 180, name: 180, address: 500, city: 180, mapsLink: 2000, note: 2000 },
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
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose a motif for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Enter a six-digit hex code for each colour.');
      }
    },
    sections: [
      { id: 'opening', target: 'gate', label: 'Kundan flower', hint: 'Turn the kundan flower clockwise or tap it to open the doors.' },
      { id: 'couple', target: 'terrace', label: 'Names and portrait', hint: 'Your names appear on the doors, above the swing, in the invitation and at the end. Use Layers to change the lake backdrop or Ganesh artwork.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a motif, time and venue for each celebration.' },
      { id: 'photos', target: 'keepsakes', label: 'Little moments', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Wedding colours', hint: 'Choose five colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Change the venue artwork in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Tara', groom: 'Veer', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Join us by Lake Pichola for two days of music and laughter. We’d love your blessings as we take our pheras.',
        brideSurname: 'Mehta', groomSurname: 'Rathore',
        brideFamily: 'Leena & Anand Mehta', groomFamily: 'Asha & Dev Rathore'
      },
      events: [
        event('mehendi', 'Mehndi', eve, '11:30', '150', 'Henna and chaat in the garden'),
        event('sangeet', 'Sangeet', eve, '19:00', '180', 'Our families have a dance ready for you'),
        event('haldi', 'Haldi', date, '09:30', '90', 'Breakfast and marigold showers'),
        event('pheras', 'Pheras', date, weddingTime, '150', 'Seven steps, then dinner by the lake')
      ],
      photos: [
        { src: 'assets/alta.webp', caption: 'His name in my mehndi', label: 'The bride’s hands with intricate henna and gold bangles.' },
        { src: 'assets/gajra.webp', caption: 'Roses tucked into jasmine', label: 'A rose and jasmine garland wraps around the bride’s bun.' },
        { src: 'assets/vows.webp', caption: 'Our wedding knot', label: 'The couple’s dupatta and stole tied together beside the sacred fire.' }
      ],
      details: {
        ...palette, dayLabel: 'In the garden', eveningLabel: 'By the lake',
        dayNote: 'Think pistachio and ivory for Mehndi, marigold yellow for Haldi.',
        eveningNote: 'Wear your favourite silk in rose or jade. The lake gets breezy after sunset.'
      },
      venue: {
        ...venue, name: hotel, city: 'Udaipur', address: 'Haridasji Ki Magri, Mulla Talai, Udaipur, Rajasthan 313001',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Oberoi+Udaivilas%2C+Haridasji+Ki+Magri%2C+Udaipur%2C+Rajasthan',
        note: 'Please be at the mandap by 4.30 pm on Friday.'
      },
      rsvp: { ...rsvp, deadline: '2030-10-31' },
      closing: { line: 'Save us a dance.' }
    }
  };
})());
