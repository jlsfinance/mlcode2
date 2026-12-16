/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palaceWindows = {
    mehendi: 'Mehendi hand', sangeet: 'Dhol', haldi: 'Haldi bowl', pheras: 'Ceremonial fire'
  };
  const artwork = Object.keys(palaceWindows);
  const date = '2028-11-24';
  const eve = '2028-11-23';
  const weddingTime = '17:30';
  const palace = 'Jagmandir Island Palace';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: palace
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'The wedding of', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'Join us and bless our first seven steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#f1c760', color2: '#e98877', color3: '#67aa96', color4: '#284d84', color5: '#921b42'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'By night', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'mayur', name: 'Mayur', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, palaceWindows, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Slide the jewelled pin up or tap it to open the velvet cover.',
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
        errors.push('Choose one of the four palace window illustrations for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Choose a six-digit hex colour for each fabric swatch.');
      }
    },
    sections: [
      { id: 'opening', target: 'folio', label: 'Kundan pin', hint: 'Lift the pin on the velvet cover to reveal your portrait.' },
      { id: 'couple', target: 'pichola', label: 'Names and portrait', hint: 'Your names appear on the cover, portrait, invitation and farewell. Replace the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a palace window illustration and add the time, venue and dress guidance for each event.' },
      { id: 'photos', target: 'keepsakes', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'What to wear', hint: 'Choose five fabric colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Replace the palace illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Kavya', groom: 'Arjun', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'As the lamps glow on Lake Pichola, join us and bless our first seven steps together.',
        brideSurname: 'Sharma', groomSurname: 'Rathore',
        brideFamily: 'Vandana & Sanjay Sharma', groomFamily: 'Devika & Vikram Rathore'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '14:30', '120'),
        event('sangeet', 'Sangeet', eve, '19:00', '180'),
        event('haldi', 'Haldi', date, '09:30', '90'),
        event('pheras', 'Pheras', date, weddingTime, '120', 'Dinner to follow')
      ],
      photos: [
        { src: 'assets/henna.webp', caption: 'Fresh mehendi', label: 'Kavya’s hennaed hand rests on Arjun’s, with red and gold bangles at her wrist.' },
        { src: 'assets/steps.webp', caption: 'A walk at dusk', label: 'Kavya and Arjun seen from behind on the stone steps at dusk.' },
        { src: 'assets/garlands.webp', caption: 'Under the mandap', label: 'Kavya and Arjun seen from behind beneath a canopy of flower garlands.' }
      ],
      details: {
        ...details, dayNote: 'Light cottons for Mehendi and a touch of yellow for Haldi.',
        eveningNote: 'Jewel tones for Sangeet. Bring a shawl for the evening breeze by the lake.'
      },
      venue: {
        ...venue, name: palace, city: 'Udaipur', address: 'Lake Pichola, Udaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Jagmandir+Island+Palace%2C+Lake+Pichola%2C+Udaipur%2C+Rajasthan%2C+India',
        note: 'Please reach the jetty 30 minutes before each celebration. A boat will take you across the lake.'
      },
      rsvp: { ...rsvp, deadline: '2028-11-01' },
      closing: { line: 'See you by the lake.' }
    }
  };
})());
