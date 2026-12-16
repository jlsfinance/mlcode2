/* One model for Mogra's editing controls, server validation and guest invitation. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const artwork = ['mehndi', 'sangeet', 'haldi', 'wedding'];
  const swatches = ['color1', 'color2', 'color3'];
  const date = '2027-02-14';
  const eve = '2027-02-13';
  const invitation = {
    coverLabel: 'The wedding of',
    invocation: '॥ श्री गणेशाय नमः ॥',
    blessing: 'With the blessings\nof Lord Ganesha',
    openingLine: 'Invite you to their wedding',
    text: 'With the blessings of Lord Ganesha,\nwe invite you to the wedding of'
  };
  const couple = { tagline: 'We’re getting married', ceremony: 'Wedding' };
  const album = { kicker: 'Our little album', hint: 'Swipe the prints · Tap to enlarge' };
  const guide = { dayLabel: 'By day', eveningLabel: 'After dusk', footwearLabel: 'Footwear', arrivalLabel: 'When to arrive' };
  const reply = { heading: 'Will you join us?' };
  const farewell = { line: 'With all our love', invocation: '॥ शुभ विवाह ॥' };

  return {
    id: 'mogra',
    name: 'Mogra',
    family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    transitionHint: 'Pull either ribbon down or tap the seal to see the blessing and beach portrait.',
    nativeMusic: { src: 'art/mogra.mp3', name: 'Mogra' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100, tagline: 180 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, blessing: 240, openingLine: 180,
        text: 2000, brideSurname: 100, groomSurname: 100, brideFamily: 240, groomFamily: 240, note: 2000
      },
      album: { kicker: 180, hint: 180 },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        footwearLabel: 80, footwearNote: 500, arrivalLabel: 80, arrivalNote: 500
      },
      venue: { heading: 180, name: 180, address: 500, mapsLink: 2000, area: 180, city: 180, state: 180, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500, invocation: 120 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, short: 40, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4, palette: 180, color1: 7, color2: 7, color3: 7
        }
      }
    },
    validateFields(source, errors) {
      if (!Array.isArray(source.events)) return;
      if (source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
      if (source.events.some(row => swatches.some(key => row?.[key] &&
          (typeof row[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(row[key]))))) {
        errors.push('Choose a six-digit hex colour for each outfit swatch.');
      }
    },
    sections: [
      { id: 'opening', target: 'cover', label: 'Silk envelope', hint: 'Pull a ribbon down to reveal Lord Ganesha’s blessing.' },
      { id: 'couple', target: 'home', label: 'Names and portrait', hint: 'Your names appear on the envelope, the portrait and the invitation.' },
      { id: 'invite', target: 'invite', label: 'Family invitation', hint: 'Add your family names and a personal invitation to your guests.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests brush the sand to reveal your wedding date and save it to their calendar.' },
      { id: 'events', target: 'events', label: 'Celebrations', hint: 'Each celebration has its own scroll, directions, dress guidance and colours.' },
      { id: 'photos', target: 'album', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs, with captions and alternative text.' },
      { id: 'details', target: 'attire', label: 'Guest guide', hint: 'Include packing tips and arrival advice. Edit the outfit and swatches for each occasion under Celebrations.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Help your guests reach the wedding and find the right entrance.' },
      { id: 'rsvp', target: 'rsvp', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Leave a final message for your guests.' }
    ],
    // New invitations keep the blessing and prompts, without any sample family or itinerary.
    authorDefaults: { couple, invite: invitation, album, details: guide, venue: { heading: 'Meet us there' }, rsvp: reply, closing: farewell },
    defaults: {
      couple: { ...couple, bride: 'Anaya', groom: 'Ishaan', date, time: '16:30', timezone: 'Asia/Kolkata', ceremony: 'Baraat & Pheras' },
      invite: {
        ...invitation, brideSurname: 'Kapoor', groomSurname: 'Malhotra',
        brideFamily: 'Daughter of Naina & Vivek Kapoor', groomFamily: 'Son of Kavita & Rohit Malhotra',
        note: 'Join us for two days of dancing, laughter\nand seven vows by the sea.'
      },
      events: [
        {
          id: 'mehndi', name: 'Mehndi', artwork: 'mehndi', date: eve, time: '11:00', venue: 'Garden terrace', durationMinutes: '150',
          desc: 'Henna on your hands, a sea breeze in your hair.', palette: 'Mint, peach & rani pink',
          color1: '#adc7ae', color2: '#f2b6a9', color3: '#bd2960',
          dress: 'A floral lehenga or a breezy kurta. Keep your sleeves short for the mehndi.'
        },
        {
          id: 'sangeet', name: 'Sangeet', artwork: 'sangeet', date: eve, time: '19:00', venue: 'The ballroom', durationMinutes: '270',
          desc: 'We’ve practised our steps. Bring your favourite ones.', palette: 'Emerald, midnight & gold',
          color1: '#07454a', color2: '#242444', color3: '#ac8b45',
          dress: 'Think jewel tones, a little shimmer and shoes you can dance in all evening.'
        },
        {
          id: 'haldi', name: 'Haldi', artwork: 'haldi', date, time: '10:00', venue: 'Poolside', durationMinutes: '120',
          desc: 'One bowl of haldi, two willing targets.', palette: 'Ivory, lemon & marigold',
          color1: '#fff6d7', color2: '#ffd857', color3: '#e68624',
          dress: 'Soft cottons, light drapes and something you don’t mind getting a little yellow.'
        },
        {
          id: 'wedding', name: 'Baraat & Pheras', short: 'Wedding', artwork: 'wedding', date, time: '16:30', venue: 'Beach lawn', durationMinutes: '330',
          desc: 'Dance in with the baraat. Stay for the vows and dinner by the sea.', palette: 'Champagne, blush & wine',
          color1: '#f1d4a7', color2: '#e39a9e', color3: '#8e2446',
          dress: 'Traditional Indian finery for sunset pheras. Choose flats or wedges for the beach lawn.'
        }
      ],
      album,
      photos: [
        { src: 'art/print0.webp', caption: 'That first coffee', label: 'Anaya and Ishaan sharing a coffee in a flower-filled courtyard.' },
        { src: 'art/print1.webp', caption: 'Barefoot in Goa', label: 'Holding hands on the beach beneath the palms at sunset.' },
        { src: 'art/print2.webp', caption: 'A promise to keep', label: 'A ring on Anaya’s hennaed hand beside the wedding garlands.' },
        { src: 'art/print3.webp', caption: 'Just the two of us', label: 'The newlyweds touch foreheads, smiling beneath the lights.' }
      ],
      details: {
        ...guide, dayNote: 'Mint for mehndi,\nlemon for haldi.', eveningNote: 'Try jewel tones for the sangeet.',
        footwearLabel: 'On the sand', footwearNote: 'Flats or wedges for the beach lawn.', arrivalLabel: 'For the baraat'
      },
      venue: {
        heading: 'Meet us by the sea', area: 'Arossim Beach', city: 'South Goa', state: 'India', name: 'ITC Grand Goa',
        address: 'Resort & Spa\nArossim, Cansaulim, Goa',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=ITC+Grand+Goa+Resort+and+Spa+Arossim+Goa',
        note: 'For the pheras, please join us on the beach lawn by 4.30 pm.'
      },
      rsvp: { ...reply, deadline: '2027-01-20' },
      closing: farewell
    }
  };
})());
