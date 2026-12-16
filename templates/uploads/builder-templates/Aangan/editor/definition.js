/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const paperIcons = {
    mehendi: 'Mehendi hand', sangeet: 'Dhol', haldi: 'Haldi bowl', pheras: 'Ceremonial fire'
  };
  const artwork = Object.keys(paperIcons);
  const date = '2029-02-18';
  const eve = '2029-02-17';
  const weddingTime = '17:00';
  const palace = 'Rambagh Palace';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: palace
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'Please join us for our wedding and bless our first steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#fbb34b', color2: '#f08074', color3: '#aed4ec', color4: '#1d928b', color5: '#c5395d'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'By night', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'aangan', name: 'Aangan', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, paperIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Pull the blue tassel down or tap the lotus seal to open the envelope.',
    nativeMusic: { src: 'assets/celebration.mp3', name: 'Celebration' },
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
        errors.push('Choose a paper illustration for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Choose a six-digit hex colour for each flag in the bunting.');
      }
    },
    sections: [
      { id: 'opening', target: 'letter', label: 'Lotus seal', hint: 'Pull the silk tassel down or tap the seal to open the envelope.' },
      { id: 'couple', target: 'courtyard', label: 'Names and portrait', hint: 'Your names appear on the envelope, garden portrait, invitation and farewell. Replace the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a paper illustration for each fold, then add the time, venue and dress guidance.' },
      { id: 'photos', target: 'keepsakes', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'What to wear', hint: 'Pick five colours for the bunting and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Replace the palace illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Diya', groom: 'Rohan', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Join us in Jaipur for our wedding. Come dance with us and bless our seven steps together.',
        brideSurname: 'Mehta', groomSurname: 'Kapoor',
        brideFamily: 'Leena & Raj Mehta', groomFamily: 'Ritu & Ajay Kapoor'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '14:30', '120'),
        event('sangeet', 'Sangeet', eve, '19:00', '180'),
        event('haldi', 'Haldi', date, '09:30', '90'),
        event('pheras', 'Pheras', date, weddingTime, '120', 'Dinner to follow')
      ],
      photos: [
        { src: 'assets/henna.webp', caption: 'Hand in hand', label: 'Diya and Rohan hold hands, showing the mehendi on her hand.' },
        { src: 'assets/swing.webp', caption: 'On the flower swing', label: 'Diya and Rohan on a swing decorated with flowers, seen from behind.' },
        { src: 'assets/mandap.webp', caption: 'Under the mandap', label: 'Diya and Rohan beneath the mandap, seen from behind.' }
      ],
      details: {
        ...details, dayNote: 'Florals for Mehendi and a splash of marigold for Haldi.',
        eveningNote: 'Bring your dancing shoes for Sangeet and a shawl for the garden at dusk.'
      },
      venue: {
        ...venue, name: palace, city: 'Jaipur', address: 'Bhawani Singh Road, Jaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Rambagh+Palace%2C+Bhawani+Singh+Road%2C+Jaipur%2C+Rajasthan%2C+India',
        note: 'Please arrive by 4:30 pm on Sunday for the walk to the mandap.'
      },
      rsvp: { ...rsvp, deadline: '2029-02-01' },
      closing: { line: 'See you in Jaipur!' }
    }
  };
})());
