/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehendi cone', sangeet: 'Dhol', haldi: 'Haldi bowl', pheras: 'Ceremonial fire'
  };
  const artwork = Object.keys(jewelIcons);
  const date = '2030-02-10';
  const eve = '2030-02-09';
  const weddingTime = '10:30';
  const palace = 'Lalitha Mahal Palace';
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
    color1: '#fff0ce', color2: '#eda530', color3: '#d66772', color4: '#a52339', color5: '#216450'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'By night', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Wedding' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'toran', name: 'Toran', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Pull the kundan pendant down or tap it to unroll the silk scroll.',
    nativeMusic: { src: 'assets/shaadi.mp3', name: 'Jasmine and silk' },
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
        errors.push('Choose an illustration for each wedding pennant.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Choose a six-digit hex colour for each silk swatch.');
      }
    },
    sections: [
      { id: 'opening', target: 'cover', label: 'Silk scroll', hint: 'Pull the kundan pendant down or tap it to unroll the silk scroll.' },
      { id: 'couple', target: 'courtyard', label: 'Names and portrait', hint: 'Your names appear on the scroll, portrait, invitation and farewell. Replace the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration for each pennant, then add the time, venue and dress guidance.' },
      { id: 'photos', target: 'keepsakes', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'What to wear', hint: 'Choose five silk swatches and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Replace the palace illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Tara', groom: 'Arjun', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Come to Mysuru for our wedding. We’d love to have you beside us as we take our seven steps.',
        brideSurname: 'Rao', groomSurname: 'Iyer',
        brideFamily: 'Veena & Mohan Rao', groomFamily: 'Lakshmi & Ravi Iyer'
      },
      events: [
        event('haldi', 'Haldi', eve, '08:30', '90', 'Breakfast in the courtyard'),
        event('mehendi', 'Mehendi', eve, '11:30', '120', 'Henna and lunch on the lawns'),
        event('sangeet', 'Sangeet', eve, '19:00', '180', 'Dancing and dinner in the ballroom'),
        event('pheras', 'Wedding', date, weddingTime, '120', 'A banana leaf lunch follows the ceremony')
      ],
      photos: [
        { src: 'assets/braid.webp', caption: 'A braid of jasmine', label: 'Jasmine and gold ornaments adorn the bride’s long braid.' },
        { src: 'assets/hands.webp', caption: 'Red bangles and wedding threads', label: 'The bride’s mehendi-covered hand rests on the groom’s hand, a red thread around his wrist.' },
        { src: 'assets/garlands.webp', caption: 'After the garland exchange', label: 'Seen from behind, the garlanded couple sit together before the sacred fire.' }
      ],
      details: {
        ...details, dayNote: 'Marigold yellow for Haldi and your favourite silk for the wedding.',
        eveningNote: 'Crimson or emerald for Sangeet, with shoes you can dance in.'
      },
      venue: {
        ...venue, name: palace, city: 'Mysuru', address: 'Lalitha Mahal Road, Mysuru, Karnataka',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Lalitha+Mahal+Palace%2C+Mysuru%2C+Karnataka%2C+India',
        note: 'Please join us by 10 am on Sunday. Follow the jasmine garlands to the mandap.'
      },
      rsvp: { ...rsvp, deadline: '2030-01-20' },
      closing: { line: 'See you in Mysuru!' }
    }
  };
})());
