/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehendi paisley', sangeet: 'Bells', haldi: 'Flower', pheras: 'Sacred fire'
  };
  const artwork = Object.keys(jewelIcons);
  const date = '2030-04-14';
  const eve = '2030-04-13';
  const weddingTime = '16:30';
  const hotel = 'The Savoy';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: hotel
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'We’d love to have you with us as we take our seven steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#fff0da', color2: '#eeb8ac', color3: '#c8adda', color4: '#ba8b46', color5: '#852a57'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'At dusk', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'dori', name: 'Dori', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Pull the pearls down or tap the bow to open the invitation.',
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
        errors.push('Choose a gold motif for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Enter a six-digit hex code for each colour.');
      }
    },
    sections: [
      { id: 'opening', target: 'trousseau', label: 'Satin bow', hint: 'Pull the pearls down or tap the bow to open the invitation.' },
      { id: 'couple', target: 'garden', label: 'Names and portrait', hint: 'Edit your names here for the cover, portrait, family invitation and farewell. Change the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a gold motif, time and venue for each celebration.' },
      { id: 'photos', target: 'keepsakes', label: 'Little moments', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Wedding colours', hint: 'Choose five colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Change the venue artwork in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Mira', groom: 'Ishaan', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Come spend a weekend in the hills with us. We’d love your blessings as we take our seven steps together.',
        brideSurname: 'Kapoor', groomSurname: 'Malhotra',
        brideFamily: 'Anjali & Rakesh Kapoor', groomFamily: 'Nandita & Sameer Malhotra'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '11:00', '150', 'Henna and lunch on the lawn'),
        event('sangeet', 'Sangeet', eve, '19:00', '180', 'Family performances, dinner and dancing'),
        event('haldi', 'Haldi', date, '09:00', '90', 'A shower of marigolds before breakfast'),
        event('pheras', 'Pheras', date, weddingTime, '150', 'Dinner follows the ceremony')
      ],
      photos: [
        { src: 'assets/henna.webp', caption: 'The first lines of mehendi', label: 'Henna patterns and an engagement ring on the bride’s hand.' },
        { src: 'assets/bangles.webp', caption: 'Bridal bangles', label: 'Lilac and gold bangles beside a pearl earring on embroidered silk.' },
        { src: 'assets/knots.webp', caption: 'Tied together', label: 'The bridal dupatta and the groom’s stole tied in a wedding knot.' }
      ],
      details: {
        ...details, dayNote: 'Florals for Mehendi and a touch of yellow for Haldi.',
        eveningNote: 'Lilac, gold or berry silk. Bring a shawl for the hill breeze.'
      },
      venue: {
        ...venue, name: hotel, city: 'Mussoorie', address: 'Library Bazaar, Gandhi Chowk, Mussoorie, Uttarakhand',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Welcomhotel+The+Savoy%2C+Library+Bazaar%2C+Mussoorie%2C+Uttarakhand%2C+India',
        note: 'Please join us at the mandap by 4 pm on Sunday.'
      },
      rsvp: { ...rsvp, deadline: '2030-03-20' },
      closing: { line: 'See you in the hills.' }
    }
  };
})());
