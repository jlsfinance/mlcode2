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
  else (root.EverafterTemplatePresentations ||= Object.create(null))['neel-chhaap'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('neel-chhaap');
  const timeInput = { inputType: 'time', maxLength: 5 };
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
  return [
    ...text('opening', [
      ['opening-kicker', 'Opening dedication', '.press-heading > p:first-child'],
      ...names('opening', 'Cover', '#press-title'),
      ...dateline('opening', 'Cover', '.press-dateline'),
      ['opening-prompt', 'Touch prompt', '.press-action'],
      ['opening-skip', 'Skip opening label', '#skip-opening']
    ]).map(slot => ({ ...slot, ...pickable })),
    ...images('opening', [
      ['opening-block', 'Carved printing block', '.press-block', pickable],
      ['opening-impression', 'Lotus impression', '.press-impression', pickable]
    ]),
    ...text('couple', [
      ['hero-invocation', 'Welcome invocation', '.neel-invocation'],
      ['hero-blessing', 'Welcome blessing', '.neel-blessing'],
      ...names('hero', 'Welcome', '#neel-names'),
      ...dateline('hero', 'Welcome', '.neel-dateline'),
      ['hero-continue', 'Scroll prompt', '.neel-proceed > [data-label]'],
      ['guide-heading', 'Guide heading', '#nc-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#nc-guide a[href="#' + hash + '"]'
      ]),
      ['guide-gentle', 'Gentle motion label', '#nc-guide label > bdi'],
      ['guide-replay', 'Replay opening label', '#nc-guide .replay-print']
    ]),
    ...images('couple', [['hero-photo', 'Courtyard portrait', '.neel-portrait']]),
    ...text('invite', [
      ['invite-invocation', 'Family invocation', '.nc-invocation'],
      ['invite-intro', 'Family invitation', '#nc-family-title', 'invite.blessing'],
      ...names('invite', 'Letter', '.nc-spouses'),
      ['invite-bride-surname', 'Bride surname', '.nc-spouses > div:first-child > small', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.nc-spouses > div:last-child > small', 'invite.groomSurname'],
      ['invite-bride-label', 'Bride family label', '.nc-spouses > div:first-child [data-family-label]'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-label', 'Groom family label', '.nc-spouses > div:last-child [data-family-label]'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily'],
      ['invite-blessing', 'Invitation message', '.nc-dedi-line', 'invite.text']
    ]),
    ...chapter('date', 'Wedding date', '#nc-date-title'),
    ...images('date', [['date-swallow', 'Calendar swallow', '.nc-almanac-swallow', pickable]]),
    ...text('date', [
      ['date-month', 'Wedding month', '.nc-dial-reading > span', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.nc-date-year > [data-year]', 'couple.date', dateInput],
      ['date-day', 'Day on the dial', '.nc-date-roll > i:last-child', 'couple.date', dateInput],
      ['date-caption', 'Wedding day', '.nc-date-result > time', 'couple.date', dateInput],
      ['date-ceremony', 'Wedding ceremony', '.nc-date-result [data-ceremony]', 'couple.ceremony'],
      ['date-divider', 'Ceremony time divider', '.nc-date-result [data-separator]'],
      ['date-time', 'Wedding time', '.nc-date-result [data-ceremony-time]', 'couple.time', timeInput],
      ['date-save', 'Save the date label', '#our-day .nc-calendar-link'],
      ...['days', 'hours', 'minutes'].flatMap(unit => [
        ['countdown-' + unit, 'Countdown · ' + unit, '[data-countdown="' + unit + '"]', null, derivedText],
        ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', '[data-countdown="' + unit + '"] + bdi']
      ])
    ]),
    ...chapter('events', 'Celebrations', '#nc-events-title'),
    ...text('photos', [['photos-heading', 'Keepsakes heading', '#nc-album-title']]),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-nc-photo="' + position + '"]', [
      ['image', 'image', ' .nc-photo > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#nc-guest-title'),
    ...text('details', [
      ['guide-day-heading', 'Day attire heading', '.nc-fabric-note:first-child > h3'],
      ['guide-day-dress', 'Day dress code', '.nc-fabric-note:first-child > p', 'details.attire'],
      ['guide-night-heading', 'Evening attire heading', '.nc-fabric-note:last-child > h3'],
      ['guide-night-dress', 'Evening dress code', '.nc-fabric-note:last-child > p', 'details.eveningAttire'],
      ['guide-ceremony-note', 'Ceremony guidance', '.nc-ceremony-note', 'details.stay']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venues · heading', '#places [data-location-intro]'],
      ['venue-city', 'Venues · city', '#places [data-city]', 'venue.city', accent],
      ['venue-stop', 'Venues · punctuation', '#places [data-location-stop]', null, accent],
      ...places.flatMap(([place, label, occasion], index) => {
        const row = '.nc-route > div:nth-child(' + (index + 1) + ') ';
        const prefix = 'venue-' + place + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', row + '> dt', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', row + '[data-location-name]', place + '.name'],
          [prefix + 'address', label + ' · venue address', row + '[data-location-address]', place + '.address'],
          [prefix + 'map', label + ' · directions link', '#places [data-map="' + place + '"]']
        ];
      }),
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note']
    ]),
    ...images('rsvp', [['reply-flower', 'Letterhead flower', '.nc-lettermark > img']]),
    ...text('rsvp', [
      ['reply-bride-initial', 'Blotter · bride initial', '.nc-blotter [data-bride-initial]', 'couple.bride', { ...nameInput, ...pickable }],
      ['reply-join', 'Blotter · joining symbol', '.nc-blotter [data-join]', null, { ...accent, ...pickable }],
      ['reply-groom-initial', 'Blotter · groom initial', '.nc-blotter [data-groom-initial]', 'couple.groom', { ...nameInput, ...pickable }],
      ['rsvp-heading', 'Reply invitation', '#nc-reply-title', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply-form > fieldset .nc-choices > label:first-child > bdi'],
      ['decline-label', 'Decline label', '#reply-form > fieldset .nc-choices > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] > small'],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText]
    ]),
    ...images('closing', [['closing-flower', 'Farewell flower', '.nc-last-print']]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.nc-colophon > p', 'closing.line'],
      ...names('closing', 'Farewell', '.nc-colophon > h2'),
      ['closing-date', 'Farewell · wedding date', '.nc-colophon [data-date]', 'couple.date', dateInput],
      ['closing-divider', 'Farewell · divider', '.nc-colophon [data-separator]'],
      ['closing-city', 'Farewell · city', '.nc-colophon [data-city]', 'venue.city']
    ])
  ];
});
