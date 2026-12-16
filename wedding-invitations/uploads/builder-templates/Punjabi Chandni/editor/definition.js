/* The editor, save API and guest renderer use one model for Punjabi Chandni. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    day1: 'Powder blue', day1Color: '#dbe5e8',
    day2: 'Rose', day2Color: '#eedbd7',
    day3: 'Pearl', day3Color: '#e8e5db',
    night1: 'Sapphire', night1Color: '#34496f',
    night2: 'Mulberry', night2Color: '#795470',
    night3: 'Silver', night3Color: '#b6bfca'
  };
  const colors = Object.keys(palette).filter(key => key.endsWith('Color'));
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'Will you join us?', subtext: 'A NOTE FROM YOU' };
  const city = 'Amritsar';
  const address = city + ', Punjab';
  const date = '2027-03-21';
  const eve = '2027-03-20';
  const morning = 'Gurdwara Sahib';
  const night = 'The Moonlit Bagh';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, address: city, durationMinutes,
    artwork: id === 'anand-karaj' ? 'anand' : id
  });

  return {
    id: 'punjabi-chandni',
    name: 'Punjabi Chandni',
    family: 'keepsake',
    componentModule: true,
    ui: {
      punjabiChandni: true, customWeddingFields: true, photoLabel: 'Photo alt text',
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
        show: true, blessing: 240, text: 2000, brideSurname: 100, groomSurname: 100,
        brideFamily: 240, groomFamily: 240
      },
      details: {
        attire: 2000, arrival: 2000, stay: 2000, gifts: 2000,
        ...Object.fromEntries(Object.keys(palette).map(key => [key, colors.includes(key) ? 7 : 35]))
      },
      venue: { name: 180, city: 180, address: 500, mapsLink: 2000, arrivalTime: 5, note: 2000 },
      evening: { name: 180, address: 500, mapsLink: 2000, time: 5, ceremony: 100 },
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
      for (const key of colors) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      for (const time of [source.venue?.arrivalTime, source.evening?.time]) {
        if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.push('Choose a valid arrival or evening time.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'opening', label: 'Lotus opening', hint: 'Watch the lotus open in the opening preview.' },
      { id: 'couple', target: 'beginning', label: 'Names and first page', hint: 'The same names appear on the lotus opening, portrait, family letter and closing page.' },
      { id: 'invite', target: 'invitation', label: 'Family invitation', hint: 'Add your invitation, both families and a blessing.' },
      { id: 'date', target: 'our-day', label: 'Wedding date', hint: 'The countdown and calendar use the wedding time zone.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or your own photo for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Wedding moments', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'guest-guide', label: 'Guest guide', hint: 'Suggest colours for day and evening and add practical notes for guests.' },
      { id: 'venue', target: 'places', label: 'Venues and directions', hint: 'Add a ceremony venue and an optional evening location.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    // Reusable labels and colours belong to the design. Personal data lives only in the demo.
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Amrita', groom: 'Veer', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'We invite you to our wedding.', text: 'Your blessings mean the world to us.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Harleen & Jaswinder Kaur', groomFamily: 'Simran & Harjit Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'The Family Courtyard', '180'),
        event('jaggo', 'Jaggo', eve, '19:00', 'The Family Courtyard', '180'),
        event('anand-karaj', 'Anand Karaj', date, '10:00', morning, '120'),
        event('reception', 'Reception', date, '19:30', night, '240')
      ],
      photos: [
        { src: 'assets/hero.webp', label: 'A Sikh couple beside the moonlit garden pool', caption: 'Under the same moon.' },
        { src: 'assets/mehndi.webp', label: 'Fresh mehndi and delicate jasmine flowers', caption: 'Hands full of happiness.' },
        { src: 'assets/reception.webp', label: 'A couple celebrating under garden lights', caption: 'One more dance.' }
      ],
      details: {
        ...palette,
        attire: 'Pastels by day, jewel tones for the evening.',
        stay: 'Please cover your head and remove your shoes at the Gurdwara.',
        gifts: 'Your presence is our favourite gift.'
      },
      venue: { name: morning, city, address, arrivalTime: '09:40' },
      evening: { name: night, address, time: '19:30', ceremony: 'Reception' },
      rsvp: replies,
      closing: { line: 'Until then, with love.' }
    }
  };
})());
