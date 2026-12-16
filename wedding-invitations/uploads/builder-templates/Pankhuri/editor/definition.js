/* The storefront demo, editor, guest renderer and save API share one contract. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const fans = ['mehendi', 'sangeet', 'haldi', 'pheras'];
  const date = '2028-02-12';
  const eve = '2028-02-11';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: 'Rambagh Palace, Jaipur'
  });

  // Only non-personal wording and the colour scheme belong in a fresh invitation.
  const invite = {
    coverLabel: 'The wedding of', invocation: 'शुभ विवाह', greeting: 'Dear family and friends,',
    text: 'Come bless us as we take our seven steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#e79878', color2: '#e4a836', color3: '#9aac88', color4: '#13605b', color5: '#8f1e42'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'By night', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'pankhuri',
    name: 'Pankhuri',
    family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    transitionHint: 'Pull either ribbon or tap the bow to unfold the invitation.',
    nativeMusic: { src: 'assets/garden-tones.mp3', name: 'Garden tones' },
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
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !fans.includes(row.artwork))) {
        errors.push('Choose one of the four illustrated fans for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] && !/^#[0-9a-f]{6}$/i.test(source.details[key]))) {
        errors.push('Choose a six-digit hex colour for each fabric swatch.');
      }
    },
    sections: [
      { id: 'opening', target: 'stage', label: 'Satin bow', hint: 'Pull either ribbon to lift the gold seal and open the floral folds.' },
      { id: 'couple', target: 'stage', label: 'Names and portrait', hint: 'Your names appear on the envelope, portrait, letter and farewell. Change the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write a letter from both families and add the names of your parents.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'The heart travels across the month to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a folding fan, time, venue and dress guidance for each event.' },
      { id: 'photos', target: 'keepsakes', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'What to wear', hint: 'Choose five fabric colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. You can replace the palace illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Leave a message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Aditi', groom: 'Rohan', date, time: '17:00', timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'We’ve saved a place for you in Jaipur. Come bless us as we take our seven steps together.',
        brideSurname: 'Sharma', groomSurname: 'Kapoor',
        brideFamily: 'Kavita & Anil\nSharma', groomFamily: 'Shaurya & Rajiv\nKapoor'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '14:30', '120'),
        event('sangeet', 'Sangeet', eve, '19:00', '180'),
        event('haldi', 'Haldi', date, '09:30', '90'),
        event('pheras', 'Pheras', date, '17:00', '120', 'Dinner to follow')
      ],
      photos: [
        { src: 'assets/together.webp', caption: 'Hand in hand', label: 'Aditi’s mehendi and red bangles beside Rohan’s embroidered sleeve as they hold hands.' },
        { src: 'assets/mandap.webp', caption: 'Under the mandap', label: 'Aditi and Rohan together under the flower mandap at dusk.' }
      ],
      details: {
        ...details, dayNote: 'Light cottons for Mehendi, a splash of yellow for Haldi.',
        eveningNote: 'Jewel tones for the Sangeet and festive Indian wear for the wedding.'
      },
      venue: {
        ...venue, name: 'Rambagh Palace', city: 'Jaipur', address: 'Bhawani Singh Road, Jaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Rambagh+Palace%2C+Bhawani+Singh+Road%2C+Jaipur%2C+Rajasthan%2C+India',
        note: 'All four celebrations are here. Please arrive by 4:30 pm on Saturday for the pheras.'
      },
      rsvp: { ...rsvp, deadline: '2028-01-20' },
      closing: { line: 'See you in Jaipur.' }
    }
  };
})());
