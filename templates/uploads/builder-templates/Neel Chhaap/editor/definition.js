/* The editor, save API and guest renderer use the same Neel Chhaap fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = { dayColor: '#e7c1ab', nightColor: '#384d68' };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'A line from you.', subtext: '' };
  const city = 'Jaipur';
  const date = '2027-10-24';
  const eve = '2027-10-23';
  const courtyard = 'The Haveli Courtyard';
  const morning = 'Gurdwara Sahib';
  const night = 'The Indigo Pavilion';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, address: city, durationMinutes, artwork: id
  });
  const place = { name: 180, address: 500, mapsLink: 2000 };

  return {
    id: 'neel-chhaap',
    name: 'Neel Chhaap',
    family: 'keepsake',
    componentModule: true,
    ui: {
      neelChhaap: true, customWeddingFields: true, photoLabel: 'Photo alt text',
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
      details: { attire: 2000, eveningAttire: 2000, stay: 2000, dayColor: 7, nightColor: 7 },
      venue: { ...place, city: 180, note: 2000 },
      prelude: { ...place, ceremony: 100 },
      evening: { ...place, ceremony: 100 },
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
      for (const key of Object.keys(palette)) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'opening', label: 'Printing block', hint: 'Preview your names as the block lifts from the cloth.' },
      { id: 'couple', target: 'beginning', label: 'Names and portrait', hint: 'Your names also appear on the cover, in the family invitation and on the closing page.' },
      { id: 'invite', target: 'invitation', label: 'Family invitation', hint: 'Add a blessing, both families and your invitation.' },
      { id: 'date', target: 'our-day', label: 'Wedding date', hint: 'The countdown and calendar use your wedding time zone.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'guest-guide', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'places', label: 'Venues and directions', hint: 'Add your ceremony venue and optional locations for earlier and evening celebrations.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Amrita', groom: 'Sehaj', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'With our families’ blessings.', text: 'We invite you to our Anand Karaj in Jaipur.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Surinder Kaur & Harpal Singh', groomFamily: 'Jasleen Kaur & Manpreet Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', courtyard, '180'),
        event('jaggo', 'Jaggo', eve, '19:00', courtyard, '180'),
        event('anand', 'Anand Karaj', date, '10:00', morning, '120'),
        event('reception', 'Reception', date, '19:30', night, '240')
      ],
      photos: [
        { src: 'assets/memory-ritual.webp', label: 'A saffron thread between the couple’s hands, with bridal henna and red chooda on indigo cloth.', caption: 'A thread between us' },
        { src: 'assets/memory-print.webp', label: 'A carved floral printing block beside madder and indigo prints on a sunlit worktable.', caption: 'Colour on cotton' }
      ],
      details: {
        ...palette,
        attire: 'Soft cottons and sunlit pastels.',
        eveningAttire: 'Deep indigo and jewel tones.',
        stay: 'For the Anand Karaj, please bring a scarf or rumal to cover your head.'
      },
      prelude: { ceremony: 'Mehndi & Jaggo', name: courtyard },
      venue: { name: morning, city, mapsLink: 'https://www.google.com/maps/search/?api=1&query=Jaipur%2C+Rajasthan%2C+India' },
      evening: { ceremony: 'Reception', name: night },
      rsvp: replies,
      closing: { line: 'With love,' }
    }
  };
})());
