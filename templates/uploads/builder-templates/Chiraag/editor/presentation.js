/* Shared wording stays linked while each appearance has its own typography. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration illustration' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).chiraag = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('chiraag');
  const accent = { colorRole: 'accent' };
  const pickable = { pickPointerEvents: true };
  const stageText = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const cutout = { ...pickable, fixedFrame: true, preserveTransparency: true };
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation', 'invitation'],
    ['date', 'Wedding date', 'our-day'],
    ['events', 'Celebrations', 'celebrations'],
    ['photos', 'Keepsakes', 'moments'],
    ['details', 'What to wear', 'guest-guide'],
    ['venue', 'Arrival', 'places'],
    ['rsvp', 'Guest replies', 'reply'],
    ['closing', 'Farewell', 'with-love']
  ];
  const places = [
    ['prelude', 'Pre-wedding', 'prelude'],
    ['venue', 'Ceremony', 'couple'],
    ['evening', 'Evening', 'evening']
  ];
  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return [
    ...stageText('opening', [
      ['opening-kicker', 'Opening dedication', '.ch-label'],
      ...names('opening', 'Cover', '#cover-names'),
      ...dateline('opening', 'Cover', '.ch-cover-ink .ch-dateline'),
      ['opening-prompt', 'Light the lamp prompt', '.ch-lamp-label'],
      ['opening-skip', 'Skip opening label', '#skip-opening']
    ]),
    ...images('opening', [
      ['cover', 'Cover artwork', '.ch-alcove picture img', pickable],
      ['opening-diya', 'Brass diya', '.ch-brass', cutout],
      ['opening-vine', 'Jasmine vines', '.ch-sprig', { ...cutout, match: 'all' }]
    ]),
    ...stageText('couple', [
      ['hero-blessing', 'Blessing', '.ch-blessing'],
      ...names('hero', 'Portrait', '#portrait-names'),
      ...dateline('hero', 'Portrait', '#wedding-date'),
      ['hero-continue', 'Invitation link', '.ch-to-story'],
      ['hero-replay', 'Replay opening label', '#replay-opening'],
      ['guide-heading', 'Guide heading', '#ck-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#ck-guide a[href="#' + hash + '"]'
      ]),
      ['guide-replay', 'Guide replay label', '#ck-guide-replay']
    ]),
    ...images('couple', [['hero-photo', 'Portrait artwork', '.ch-courtyard picture img', pickable]]),
    ...chapter('invite', 'Family invitation', '#cf-letter-title'),
    ...text('invite', [
      ['invite-invocation', 'Family invocation', '.cf-ik'],
      ['invite-intro', 'Letter greeting', '.cf-greeting', 'invite.blessing'],
      ['invite-blessing', 'Invitation message', '.cf-letter-copy', 'invite.text'],
      ...names('invite', 'Letter', '.cf-families'),
      ['invite-bride-surname', 'Bride surname', '[data-bride-last]', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '[data-groom-last]', 'invite.groomSurname'],
      ['invite-bride-family', 'Bride family names', '[data-bride-family]', 'invite.brideFamily'],
      ['invite-groom-family', 'Groom family names', '[data-groom-family]', 'invite.groomFamily']
    ]),
    ...chapter('date', 'Wedding date', '#cf-date-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '.cf-month > span:first-child', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.cf-month > span:last-child', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.cf-grid th:nth-child(' + (index + 1) + ') > abbr'
      ]),
      ['date-day', 'Day in the heart', '.cf-wedding-day > time', 'couple.date', dateInput],
      ['date-caption', 'Wedding day', '.cf-chosen > [data-date]', 'couple.date', dateInput],
      ['date-divider', 'Calendar divider', '.cf-chosen > [data-separator]'],
      ['date-city', 'Calendar city', '.cf-chosen > [data-city]', 'venue.city'],
      ['date-save', 'Save the date label', '.cf-calendar-save [data-save-label]']
    ]),
    ...chapter('events', 'Celebrations', '#cl-program-heading'),
    ...chapter('photos', 'Keepsakes', '#ck-album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.ck-print[data-ck-photo="' + position + '"]', [
      ['image', 'image', ' .ck-window > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#cg-wardrobe-title'),
    ...images('details', [
      ['guide-day-silk', 'Day silk swatch', '.cg-swatch:first-child img'],
      ['guide-night-silk', 'Evening silk swatch', '.cg-swatch:last-child img']
    ]),
    ...text('details', [
      ['guide-day-heading', 'Day attire heading', '.cg-swatch:first-child figcaption > strong'],
      ['guide-day-dress', 'Day dress code', '.cg-swatch:first-child figcaption > span', 'details.attire'],
      ['guide-night-heading', 'Evening attire heading', '.cg-swatch:last-child figcaption > strong'],
      ['guide-night-dress', 'Evening dress code', '.cg-swatch:last-child figcaption > span', 'details.eveningAttire'],
      ['guide-ceremony-note', 'Ceremony guidance', '.cg-ceremony-note', 'details.stay']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venues · heading', '#cg-places-title [data-location-intro]'],
      ['venue-city', 'Venues · city', '#cg-places-title [data-city]', 'venue.city', accent],
      ['venue-stop', 'Venues · punctuation', '#cg-places-title [data-location-stop]', null, accent],
      ['venue-cover-city', 'Itinerary cover · city', '.cg-route-face > span', 'venue.city', pickable],
      ['venue-cover-state', 'Itinerary cover · state', '.cg-route-face > small', 'venue.state', pickable],
      ...places.flatMap(([place, label, occasion]) => {
        const row = '.cg-itinerary [data-location="' + place + '"] ';
        const prefix = 'venue-' + place + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', row + '[data-location-ceremony]', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', row + '[data-location-name]', place + '.name'],
          [prefix + 'address', label + ' · venue address', row + '[data-location-address]', place + '.address'],
          [prefix + 'hours', label + ' · visiting hours', row + '.cg-when', place + '.hours'],
          [prefix + 'map', label + ' · directions link', '#places [data-map="' + place + '"] [data-map-label]']
        ];
      }),
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note']
    ]),
    ...text('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#cg-reply-title', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['reply-bride-initial', 'Scroll · bride initial', '.cg-binding [data-bride-initial]', 'couple.bride', { ...nameInput, ...pickable }],
      ['reply-initial-join', 'Scroll · joining symbol', '.cg-binding [data-join]', null, { ...accent, ...pickable }],
      ['reply-groom-initial', 'Scroll · groom initial', '.cg-binding [data-groom-initial]', 'couple.groom', { ...nameInput, ...pickable }],
      ['reply-greeting', 'Reply greeting', '.cg-salutation [data-greeting]'],
      ...names('reply', 'Reply letter', '.cg-salutation'),
      ['reply-comma', 'Reply punctuation', '.cg-salutation [data-comma]'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"] > span'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply-form > fieldset .cg-options > label:first-child > bdi'],
      ['decline-label', 'Decline label', '#reply-form > fieldset .cg-options > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"] > span'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] small'],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText]
    ]),
    ...images('closing', [['closing-blossom', 'Farewell jasmine', '.cg-final-flower img', cutout]]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.cg-final > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#cg-farewell-title'),
      ...dateline('closing', 'Farewell', '.cg-final-date'),
      ['closing-divider', 'Farewell · divider', '.cg-final-date > [data-separator]']
    ])
  ];
});
