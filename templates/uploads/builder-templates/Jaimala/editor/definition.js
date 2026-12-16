/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehendi by the rose tree', sangeet: 'Dancers and musicians', haldi: 'Haldi with marigolds', pheras: 'Wedding procession'
  };
  const artwork = Object.keys(jewelIcons);
  const date = '2029-12-09';
  const eve = '2029-12-08';
  const weddingTime = '16:30';
  const palace = 'The Leela Palace Udaipur';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: palace
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'Please join us as we exchange garlands and take our seven steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#f9c7bd', color2: '#efb24a', color3: '#90baa3', color4: '#a32b51', color5: '#165851'
  };
  const details = { dayLabel: 'In the sunshine', eveningLabel: 'After sunset', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Wedding' };
  const venue = { heading: 'Join us in' };

  return {
    id: 'jaimala', name: 'Jaimala', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Tap the clasp or lift it to open the jewellery box.',
    nativeMusic: { src: 'assets/rose-jasmine.mp3', name: 'Rose and jasmine' },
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
        errors.push('Choose an illustration for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Enter a six-digit hex code for each colour.');
      }
    },
    sections: [
      { id: 'opening', target: 'case', label: 'Jewellery box', hint: 'Tap the clasp or lift it to open the jewellery box.' },
      { id: 'couple', target: 'inner', label: 'Names and varmala', hint: 'Your names appear above the garland exchange and on the cover, invitation and farewell. Use Layers to change the Ganesh artwork.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration, time and venue for each celebration.' },
      { id: 'photos', target: 'keepsakes', label: 'Little moments', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Wedding colours', hint: 'Choose five colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Replace the palace illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Naina', groom: 'Veer', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'We’re getting married by Lake Pichola. Come dance with us and bless our first steps together.',
        brideSurname: 'Sharma', groomSurname: 'Rathore',
        brideFamily: 'Kavita & Rajesh Sharma', groomFamily: 'Shaurya & Vikram Rathore'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '11:00', '150', 'Henna and lunch by the lake'),
        event('sangeet', 'Sangeet', eve, '19:00', '180', 'Our families take the stage'),
        event('haldi', 'Haldi', date, '09:00', '90', 'Turmeric, petals and a courtyard breakfast'),
        event('pheras', 'Wedding', date, weddingTime, '150', 'Varmala and pheras, followed by dinner')
      ],
      photos: [
        { src: 'assets/henna.webp', caption: 'Written in mehendi', label: 'Delicate mehendi patterns cover the bride’s hands.' },
        { src: 'assets/sindoor.webp', caption: 'A touch of gold', label: 'A close view of the bride’s jewellery and red veil.' },
        { src: 'assets/pheras.webp', caption: 'Seven steps together', label: 'The couple face the sacred fire, seen from behind.' }
      ],
      details: {
        ...details, dayNote: 'Soft pastels for Mehendi and a splash of yellow for Haldi.',
        eveningNote: 'Jewel tones for Sangeet. Bring a shawl for the lakeside ceremony.'
      },
      venue: {
        ...venue, name: palace, city: 'Udaipur', address: 'Lake Pichola, Udaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=The+Leela+Palace+Udaipur%2C+Rajasthan%2C+India',
        note: 'Please arrive by 4 pm on Sunday for the varmala.'
      },
      rsvp: { ...rsvp, deadline: '2029-11-15' },
      closing: { line: 'Until we meet by the lake.' }
    }
  };
})());
