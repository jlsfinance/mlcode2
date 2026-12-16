/* The editor, save API and guest renderer use the same Resham fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    dayColor1: '#b5bca2', dayColor2: '#d69d92',
    nightColor1: '#794050', nightColor2: '#827038'
  };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'Your reply.', subtext: '' };
  const date = '2029-11-18';
  const eve = '2029-11-17';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, durationMinutes, artwork: id
  });

  return {
    id: 'resham',
    name: 'Resham',
    family: 'keepsake',
    componentModule: true,
    ui: {
      resham: true, customWeddingFields: true, photoLabel: 'Photo alt text',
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
        show: true, blessing: 240, text: 2000, connector: 100, ending: 240, signoff: 240,
        brideSurname: 100, groomSurname: 100, note: 2000,
        brideKinship: 100, groomKinship: 100, brideFamily: 240, groomFamily: 240,
        brideParent2: 240, groomParent2: 240
      },
      details: {
        attire: 2000, arrivalLead: 240, arrivalTime: 5, eveningAttire: 2000, stay: 2000, programmeNote: 2000,
        dayColor1: 7, dayColor2: 7, nightColor1: 7, nightColor2: 7
      },
      venue: {
        name: 180, address: 500, mapsLink: 2000, city: 180, state: 180, note: 2000,
        secondName: 180, secondAddress: 500, secondMapsLink: 2000,
        secondLabel: 180, secondTime: 5, secondNote: 2000
      },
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
      for (const time of [source.details?.arrivalTime, source.venue?.secondTime]) {
        if (time && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.push('Choose an arrival or second venue time in 24-hour HH:mm format.');
      }
      if (source.venue?.secondMapsLink) {
        try {
          const url = new URL(source.venue.secondMapsLink);
          if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error();
        } catch {
          errors.push('Enter a complete HTTP or HTTPS directions link for the second destination.');
        }
      }
      for (const key of Object.keys(palette)) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'rs-stage', label: 'Silk bow', hint: 'Pull the ribbon to reveal your embroidered portrait.' },
      { id: 'couple', target: 'rs-stage', label: 'Names and portrait', hint: 'Your names set the initials on the bow and the names throughout your invitation.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'The silk heart travels to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose embroidery or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Share directions to the ceremony and an optional second destination.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Nimrat', groom: 'Armaan', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'With our families’ blessings', text: 'Please join us in', connector: 'for the', ending: 'of',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideKinship: 'Daughter of', brideFamily: 'Ravneet Kaur', brideParent2: 'Gurinder Singh',
        groomKinship: 'Son of', groomFamily: 'Jasleen Kaur', groomParent2: 'Manavdeep Singh',
        signoff: 'With love,', note: 'both our families'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'Family Courtyard, Patiala', '120'),
        event('jaggo', 'Jaggo', eve, '19:00', 'Family Courtyard, Patiala', '180'),
        event('anand', 'Anand Karaj', date, '10:00', 'Gurdwara Dukh Nivaran Sahib, Patiala', '90'),
        event('reception', 'Reception', date, '19:00', 'Garden Pavilion, Patiala', '210')
      ],
      photos: [
        { src: 'assets/album-choora.webp', label: 'In silk thread, a mother slips a red bridal bangle onto Nimrat’s wrist.', caption: 'Her mother’s hands' },
        { src: 'assets/album-palla.webp', label: 'Two embroidered hands hold the mulberry palla, its border picked out in gold.', caption: 'A fold of the palla' },
        { src: 'assets/album-jasmine.webp', label: 'Gold wedding juttis and a jasmine garland rest together on a courtyard step.', caption: 'Jasmine at the doorstep' }
      ],
      details: {
        ...palette, attire: 'Soft pastels for Mehndi and the ceremony.', eveningAttire: 'Rich jewel tones for Jaggo and the reception.',
        arrivalLead: 'Please arrive by', arrivalTime: '09:30', stay: 'for the Anand Karaj. Cover your head and leave your shoes at the entrance.'
      },
      venue: {
        city: 'Patiala', name: 'Gurdwara Dukh Nivaran Sahib',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Gurdwara+Dukh+Nivaran+Sahib%2C+Patiala%2C+Punjab%2C+India',
        secondTime: '19:00', secondName: 'Garden Pavilion', secondLabel: 'Reception', secondNote: 'Patiala · Private gathering'
      },
      rsvp: replies,
      closing: { line: 'With all our love,' }
    }
  };
})());
