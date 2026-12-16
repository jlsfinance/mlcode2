/* Style each appearance separately while keeping names, dates and locations linked. */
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
  else (root.EverafterTemplatePresentations ||= Object.create(null))['patang'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('patang');
  const accent = { colorRole: 'accent' };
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
  const pickable = { pickPointerEvents: true };

  const cutout = { ...pickable, fixedFrame: true, preserveTransparency: true };
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return [
    ...text('opening', [
      ['opening-kicker', 'Opening dedication', '.pk-invite-line'],
      ...names('opening', 'Cover', '#pk-cover-title'),
      ...dateline('opening', 'Cover', '.pk-cover-type .pk-dateline'),
      ['opening-prompt', 'Flight prompt', '#let-kite-fly > span'],
      ['opening-skip', 'Skip opening label', '#skip-kite']
    ]).map(slot => ({ ...slot, ...pickable })),
    ...images('opening', [
      ['opening-kite', 'Flying kite', '.pk-kite-art', cutout],
      ['opening-roof', 'Distant rooftops', '.pk-roof-art', pickable]
    ]),
    ...text('couple', [
      ['hero-invocation', 'Welcome invocation', '.pk-invocation'],
      ['hero-blessing', 'Welcome blessing', '.pk-blessing'],
      ...names('hero', 'Welcome', '#pk-hero-title'),
      ...dateline('hero', 'Welcome', '.pk-hero-type .pk-dateline'),
      ['hero-continue', 'Scroll prompt', '.pk-proceed > [data-label]'],
      ['guide-heading', 'Guide heading', '#patang-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#patang-guide a[href="#' + hash + '"]'
      ]),
      ['guide-gentle', 'Gentle motion label', '#patang-guide label > bdi'],
      ['guide-replay', 'Replay opening label', '#patang-guide .replay']
    ]),
    ...images('couple', [['hero-photo', 'Rooftop portrait', '.pk-portrait']]),
    ...chapter('invite', 'Family invitation', '#pg-family-title'),
    ...images('invite', [['invite-wax', 'Kite wax seal', '.pg-wax-art', cutout]]),
    ...text('invite', [
      ['invite-invocation', 'Family invocation', '.pg-faith'],
      ['invite-intro', 'Letter greeting', '.pg-letter-address', 'invite.blessing'],
      ['invite-blessing', 'Invitation message', '.pg-letter-ink [data-invitation]', 'invite.text'],
      ...names('invite', 'Letter', '.pg-family-names'),
      ['invite-bride-surname', 'Bride surname', '.pg-family-names > div:first-child > span', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.pg-family-names > div:last-child > span', 'invite.groomSurname'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily']
    ]),
    ...chapter('date', 'Wedding date', '#pg-date-title'),
    ...text('date', [
      ['date-city', 'Calendar city', '.pg-date-city [data-city]', 'venue.city'],
      ['date-state', 'Calendar state', '.pg-date-city [data-state]', 'venue.state'],
      ['date-month', 'Wedding month', '.pg-calendar-top > h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.pg-calendar-top > span', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.pg-week > span:nth-child(' + (index + 1) + ')'
      ]),
      ['date-day', 'Day in the heart', '.pg-days > text.pg-wedding-day', 'couple.date', dateInput],
      ['date-caption', 'Wedding day', '.pg-date-final > time', 'couple.date', dateInput],
      ['date-save', 'Save the date label', '#our-day .pg-calendar-action']
    ]),
    ...chapter('events', 'Celebrations', '#pg-events-title'),
    ...chapter('photos', 'Keepsakes', '#pg-keepsakes-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-pg-photo="' + position + '"]', [
      ['image', 'image', ' .pg-print > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#pg-notes-title'),
    ...text('details', [
      ['guide-day-heading', 'Day attire heading', '.pg-day > h3'],
      ['guide-day-dress', 'Day dress code', '.pg-day > p', 'details.attire'],
      ['guide-night-heading', 'Evening attire heading', '.pg-evening > h3'],
      ['guide-night-dress', 'Evening dress code', '.pg-evening > p', 'details.eveningAttire'],
      ['guide-ceremony-note', 'Ceremony guidance', '.pg-scarf', 'details.stay']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venues · heading', '#places [data-location-intro]'],
      ['venue-city', 'Venues · city', '#places [data-city]', 'venue.city', accent],
      ['venue-stop', 'Venues · punctuation', '#places [data-location-stop]', null, accent],
      ...places.flatMap(([place, label, occasion], index) => {
        const row = '.pg-route > div:nth-child(' + (index + 1) + ') ';
        const prefix = 'venue-' + place + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', row + '> dt', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', row + '[data-location-name]', place + '.name'],
          [prefix + 'address', label + ' · venue address', row + '[data-location-address]', place + '.address'],
          [prefix + 'hours', label + ' · visiting hours', row + '.pg-hours', place + '.hours'],
          [prefix + 'map', label + ' · directions link', '#places [data-map="' + place + '"]']
        ];
      }),
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note']
    ]),
    ...text('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#pg-reply-title', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ...names('reply-flap', 'Envelope', '.pg-top b').map(([id, label, selector, key, options]) =>
        [id, label, selector, key, { ...options, ...pickable }]),
      ...dateline('reply-flap', 'Postmark', '.pg-air-mark'),
      ['reply-greeting', 'Reply greeting', '.pg-letterhead [data-greeting]'],
      ...names('reply', 'Reply letter', '.pg-letterhead'),
      ['reply-comma', 'Reply punctuation', '.pg-letterhead [data-comma]'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"] > span'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply-form > fieldset .pg-choices > label:first-child > bdi'],
      ['decline-label', 'Decline label', '#reply-form > fieldset .pg-choices > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"] > span'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] small'],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText]
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.pg-signoff > p', 'closing.line'],
      ...names('closing', 'Farewell', '.pg-signoff h2'),
      ['closing-date', 'Farewell · wedding date', '.pg-signoff [data-date]', 'couple.date', dateInput],
      ['closing-divider', 'Farewell · divider', '.pg-signoff [data-separator]'],
      ['closing-city', 'Farewell · city', '.pg-signoff [data-city]', 'venue.city']
    ])
  ];
});
