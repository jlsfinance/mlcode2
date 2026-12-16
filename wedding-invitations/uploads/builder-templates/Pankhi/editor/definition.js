/* The editor, save API and guest renderer use the same Pankhi fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    dayColor1: '#d0a45c', dayColor2: '#f6cfbd', dayColor3: '#ca8d66',
    nightColor1: '#d4b786', nightColor2: '#572d3e', nightColor3: '#78424b'
  };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'Your reply', subtext: '' };
  const date = '2028-04-16';
  const eve = '2028-04-15';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, durationMinutes, artwork: id
  });

  return {
    id: 'pankhi',
    name: 'Pankhi',
    family: 'keepsake',
    componentModule: true,
    ui: {
      pankhi: true, customWeddingFields: true, photoLabel: 'Photo alt text',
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
        show: true, blessing: 240, text: 2000, ending: 240,
        brideSurname: 100, groomSurname: 100, note: 2000,
        brideKinship: 100, groomKinship: 100, brideFamily: 240, groomFamily: 240,
        brideParent2: 240, groomParent2: 240
      },
      details: {
        attire: 2000, eveningAttire: 2000, stay: 2000, programmeNote: 2000,
        dayColor1: 7, dayColor2: 7, dayColor3: 7, nightColor1: 7, nightColor2: 7, nightColor3: 7
      },
      venue: { name: 180, address: 500, mapsLink: 2000, city: 180, state: 180, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500, signoff: 500 }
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
    migrateDraft(draft, source) {
      // Older farewell edits wrote through to the city. Recover a multiline
      // sign-off only when its saved formatting identifies the same wording.
      const city = draft.venue.city;
      const farewell = draft.presentation?.['closing-city'];
      if (!Object.hasOwn(source.closing || {}, 'signoff') && /\n\s*\n/.test(city) &&
          farewell?.richText?.text === city && draft.presentation['closing-divider']?.text === '') {
        draft.closing.signoff = city;
        draft.venue.city = '';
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
      { id: 'opening', target: 'pk-cover', label: 'Silk and gold thread', hint: 'Pull the gold loop to reveal your portrait.' },
      { id: 'couple', target: 'pk-portrait', label: 'Names and portrait', hint: 'Your names also appear on the cover, in the family invitation and on the closing page.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'The heart follows the thread to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose embroidery or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Personalise the luggage tag with the venue and a map link.' },
      { id: 'rsvp', target: 'rsvp', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Reet', groom: 'Angad', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'With our families’ blessings', text: 'With love, we invite you to the', ending: 'of',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideKinship: 'Daughter of', brideFamily: 'Gurleen Kaur', brideParent2: 'Paramjit Singh',
        groomKinship: 'Son of', groomFamily: 'Simrat Kaur', groomParent2: 'Daljit Singh',
        note: 'Come to Patiala, sit beside us,\nand bless their new beginning.'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'The Family Courtyard', '180'),
        event('jaggo', 'Jaggo', eve, '19:00', 'The Garden Terrace', '180'),
        event('anand', 'Anand Karaj', date, '10:00', 'Gurdwara Dukh Nivaran Sahib', '120'),
        event('reception', 'Reception', date, '19:00', 'The Orchard Pavilion', '240')
      ],
      photos: [
        { src: 'assets/album-zari.webp', label: 'Pearls and gold embroidery on the ivory wedding sherwani beside a peach dupatta', caption: 'His wedding sherwani' },
        { src: 'assets/hands.webp', label: 'A sprig of pink roses and jasmine between two hands in the garden', caption: 'Flowers for her mehndi' }
      ],
      details: {
        ...palette, attire: 'Rose & marigold', eveningAttire: 'Mulberry & gold',
        stay: 'For the Anand Karaj, bring a scarf to cover your head and leave your shoes at the entrance.'
      },
      venue: {
        city: 'Patiala', name: 'Gurdwara Dukh Nivaran Sahib',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Gurudwara+Dukhniwaran+Sahib%2C+Patiala%2C+Punjab%2C+India'
      },
      rsvp: replies,
      closing: { line: 'With all our love,' }
    }
  };
})());
