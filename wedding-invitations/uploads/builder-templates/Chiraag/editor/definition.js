/* The editor, save API and guest renderer use the same Chiraag fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'A line from you.', subtext: '' };
  const city = 'Patiala';
  const date = '2027-11-06';
  const eve = '2027-11-05';
  const courtyard = 'Haveli Courtyard';
  const morning = 'Gurdwara Dukh Nivaran Sahib';
  const night = 'Haveli Terrace';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, address: city, durationMinutes, artwork: id
  });
  const place = { name: 180, address: 500, mapsLink: 2000, hours: 180 };

  return {
    id: 'chiraag',
    name: 'Chiraag',
    family: 'keepsake',
    componentModule: true,
    ui: {
      chiraag: true, customWeddingFields: true, photoLabel: 'Photo alt text',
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
      details: { attire: 2000, eveningAttire: 2000, stay: 2000 },
      venue: { ...place, city: 180, state: 180, note: 2000 },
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
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'chiraag-cover', label: 'Lamp opening', hint: 'Follow the light to reveal your portrait.' },
      { id: 'couple', target: 'beginning', label: 'Names and portrait', hint: 'Your names also appear on the cover, in the family invitation and on the closing page.' },
      { id: 'invite', target: 'invitation', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'our-day', label: 'Wedding date', hint: 'The heart travels to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'guest-guide', label: 'Guest guide', hint: 'Suggest outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'places', label: 'Venues and directions', hint: 'Add your ceremony venue and optional locations for earlier and evening celebrations.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { rsvp: replies },
    defaults: {
      couple: { bride: 'Heer', groom: 'Dev', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'Dear family and friends,', text: 'With our families’ blessings, we invite you to our Anand Karaj in Patiala.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Daughter of\nGurleen Kaur &\nHarminder Singh', groomFamily: 'Son of\nNavneet Kaur &\nArvinder Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', courtyard, '180'),
        event('jaggo', 'Jaggo', eve, '19:00', courtyard, '180'),
        event('anand', 'Anand Karaj', date, '10:00', morning, '120'),
        event('reception', 'Reception', date, '19:00', night, '240')
      ],
      photos: [
        { src: 'assets/keepsake-jasmine.webp', label: 'Jasmine being tucked into Heer\'s hair beside her gold-embroidered dupatta', caption: 'A little jasmine.' },
        { src: 'assets/keepsake-laughter.webp', label: 'Heer and Dev laughing together in the courtyard', caption: 'Just us.' },
        { src: 'assets/keepsake-terrace.webp', label: 'A row of diyas glowing along the sandstone terrace', caption: 'When the lamps came on.' }
      ],
      details: {
        attire: 'Ivory, sage & apricot',
        eveningAttire: 'Plum, peacock & garnet',
        stay: 'At the gurdwara, please cover your head with a scarf or rumal and leave your shoes at the entrance.'
      },
      prelude: { ceremony: 'Mehndi & Jaggo', name: courtyard },
      venue: {
        name: morning, city, state: 'Punjab', note: 'Our families will share directions to the haveli.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Gurdwara+Dukh+Nivaran+Sahib%2C+Patiala%2C+Punjab%2C+India'
      },
      evening: { ceremony: 'Reception', name: night },
      rsvp: replies,
      closing: { line: 'With love,' }
    }
  };
})());
