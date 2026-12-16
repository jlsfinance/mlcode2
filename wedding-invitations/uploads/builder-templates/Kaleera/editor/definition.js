/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehndi paisley', sangeet: 'Sangeet bells', haldi: 'Haldi flower', pheras: 'Sacred fire'
  };
  const artwork = Object.keys(jewelIcons);
  const transitionHint = 'Swing the kaleera to either side or tap it to open your invitation.';
  const date = '2031-02-14';
  const eve = '2031-02-13';
  const weddingTime = '17:30';
  const hotel = 'Rambagh Palace';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: hotel
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'We’d love your company and blessings as we take our seven steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Our families'
  };
  const palette = {
    color1: '#f5a782', color2: '#f9b223', color3: '#fff6df', color4: '#971a42', color5: '#126b62'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'In the evening', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'kaleera', name: 'Kaleera', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/rose-song.mp3', name: 'Rose song' },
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
      { id: 'opening', target: 'cover', label: 'Bridal kaleera', hint: transitionHint },
      { id: 'couple', target: 'portrait', label: 'Names and portrait', hint: 'Your names appear on the cover, portrait, family invitation and farewell. Change your portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a motif, time and venue for each celebration.' },
      { id: 'photos', target: 'keepsakes', label: 'Our keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Wedding colours', hint: 'Choose five colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Change the venue artwork in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Diya', groom: 'Kunal', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Come dance with us in Jaipur and bless us as we take our pheras.',
        brideSurname: 'Sharma', groomSurname: 'Kapoor',
        brideFamily: 'Neha & Rajesh Sharma', groomFamily: 'Seema & Vikram Kapoor'
      },
      events: [
        event('mehendi', 'Mehndi', eve, '11:00', '150', 'Mehndi and kachoris on the lawn'),
        event('sangeet', 'Sangeet', eve, '19:00', '180', 'The cousins open the dance floor'),
        event('haldi', 'Haldi', date, '09:30', '90', 'Wear a little yellow and come hungry'),
        event('pheras', 'Pheras', date, weddingTime, '150', 'Dinner follows the ceremony')
      ],
      photos: [
        { src: 'assets/kangan.webp', caption: 'The first chime', label: 'Gold kaleere and red bangles on the bride’s hennaed wrist.' },
        { src: 'assets/saath.webp', caption: 'Hand in hand', label: 'The couple walk hand in hand through a rose-lined palace arcade.' },
        { src: 'assets/mandap.webp', caption: 'Seven steps under the roses', label: 'A sacred fire burns under a mandap draped in roses and jasmine.' }
      ],
      details: {
        ...palette, dayLabel: 'In the sunshine', eveningLabel: 'After sunset',
        dayNote: 'Peach and ivory for Mehndi, a touch of marigold for Haldi.',
        eveningNote: 'Garnet or peacock green. Bring a shawl for a cool Jaipur evening.'
      },
      venue: {
        ...venue, name: hotel, city: 'Jaipur', address: 'Bhawani Singh Road, Jaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Rambagh+Palace%2C+Bhawani+Singh+Road%2C+Jaipur%2C+Rajasthan',
        note: 'Please join us at the mandap by 5 pm on Friday.'
      },
      rsvp: { ...rsvp, deadline: '2031-01-20' },
      closing: { line: 'See you in the Pink City.' }
    }
  };
})());
