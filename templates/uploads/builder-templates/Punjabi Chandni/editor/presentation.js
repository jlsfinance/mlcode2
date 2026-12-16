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
        photo: { label: 'Celebration portrait' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['punjabi-chandni'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('chandni');
  const timeInput = { inputType: 'time', maxLength: 5 };
  const accent = { colorRole: 'accent' };
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-separator', label + ' · divider', selector + ' > [data-separator]'],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city']
  ];
  const flowers = (section, label, target) => images(section, ['left', 'right'].map(side => [
    section + '-jasmine-' + side, label + ' · ' + side + ' jasmine',
    target + ' > .scene-botanicals .botanical-' + side + ' > img'
  ]));
  const chapter = (section, label, target) => {
    const heading = target + ' > .section-heading ';
    return [
      ...text(section, [
        [section + '-kicker', label + ' · subtitle', heading + '> .kicker'],
        [section + '-heading', label + ' · heading', heading + 'h2 > [data-lead]', null, section === 'events' ? derivedText : undefined],
        [section + '-emphasis', label + ' · emphasis', heading + 'h2 > em', section === 'venue' ? 'venue.city' : null, accent]
      ]),
      ...flowers(section, label, target)
    ];
  };
  const places = [
    ['day', 'Day', '.place:not(.place-night)', 'venue', 'couple'],
    ['night', 'Evening', '.place-night', 'evening', 'evening']
  ];
  return [
    ...text('opening', [
      ['opening-kicker', 'Opening dedication', '.opening-copy > .kicker'],
      ...names('opening', 'Opening', '#opening-title'),
      ...dateline('opening', 'Opening', '.opening-date'),
      ['opening-prompt', 'Touch prompt', '.opening-cue > p'],
      ['opening-invitation', 'Opening invitation', '.opening-cue > span'],
      ['opening-skip', 'Skip opening label', '#skip-opening']
    ]).map(slot => ({ ...slot, pickPointerEvents: true })),
    ...text('couple', [
      ['hero-invocation', 'Welcome invocation', '.hero-copy > .invocation'],
      ['hero-blessing', 'Welcome blessing', '.hero-copy > .kicker'],
      ...names('hero', 'Welcome', '#hero-heading'),
      ['hero-line', 'Welcome message · first line', '.hero-line > span:first-child'],
      ['hero-line-end', 'Welcome message · second line', '.hero-line > span:last-child'],
      ['hero-date', 'Welcome date', '.hero-date > time', 'couple.date', dateInput],
      ['hero-address', 'Welcome location', '.hero-date > [data-city]', 'venue.address'],
      ['hero-continue', 'Scroll prompt', '.wander > [data-label]']
    ]),
    ...images('couple', [['hero-photo', 'Moonlit garden portrait', '.hero-photo > img']]),
    ...chapter('invite', 'Invitation', '#invitation'),
    ...text('invite', [
      ['invite-intro', 'Family invitation', '.family-intro', 'invite.blessing'],
      ...names('invite', 'Letter', '.family-names'),
      ['invite-bride-surname', 'Bride surname', '.family-names > p:first-child > small', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.family-names > p:last-child > small', 'invite.groomSurname'],
      ['invite-bride-label', 'Bride family label', '.parents > p:first-child > span'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-label', 'Groom family label', '.parents > p:last-child > span'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily'],
      ['invite-blessing', 'Family blessing', '.family-blessing', 'invite.text']
    ]),
    ...chapter('date', 'Wedding date', '#our-day'),
    ...text('date', [
      ['date-weekday', 'Wedding weekday', '.moon-date > p:first-child', 'couple.date', dateInput],
      ['date-day', 'Day of month', '.moon-date > strong', 'couple.date', dateInput],
      ['date-month', 'Wedding month', '.moon-date [data-month]', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.moon-date h3 > i', 'couple.date', dateInput],
      ['date-ceremony', 'Wedding ceremony', '.moon-date [data-ceremony]', 'couple.ceremony'],
      ['date-divider', 'Ceremony time divider', '.moon-date [data-separator]'],
      ['date-time', 'Wedding time', '.moon-date time', 'couple.time', timeInput],
      ['date-location', 'Wedding location', '.moon-date [data-location]', 'venue.address'],
      ...['days', 'hours', 'minutes', 'seconds'].flatMap(unit => [
        ['countdown-' + unit, 'Countdown · ' + unit, '[data-countdown="' + unit + '"]', null, derivedText],
        ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', '[data-countdown="' + unit + '"] + span']
      ]),
      ...[1, 2, 3].map(n => ['countdown-divider-' + n, 'Countdown divider ' + n, '.countdown > i:nth-of-type(' + n + ')']),
      ['date-save', 'Save the date label', '#save-date']
    ]),
    ...chapter('events', 'Celebrations', '#celebrations'),
    ...chapter('photos', 'Memories', '#moments'),
    ...text('photos', [
      ['gallery-previous', 'Previous photo', '#memory-prev'],
      ['gallery-instructions', 'Photo instructions', '.memory-controls > span'],
      ['gallery-next', 'Next photo', '#memory-next']
    ]),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-chandni-photo="' + position + '"]', [
      ['image', 'image', ' > img', 'image', 'src'],
      ['caption', 'caption', ' > span', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#guest-guide'),
    ...text('details', [
      ['guide-dress-heading', 'Dress code heading', '.guest-colour > h3'],
      ['guide-dress', 'Dress code', '.guest-colour > p', 'details.attire'],
      ['guide-day-tab', 'Day palette label', '.tone-buttons > [data-tone="day"]'],
      ['guide-night-tab', 'Evening palette label', '.tone-buttons > [data-tone="night"]'],
      ...[1, 2, 3].map(n => ['guide-colour-' + n, 'Swatch name ' + n, '.palette > div:nth-child(' + n + ') [data-swatch-label]', null, derivedText]),
      ...['respect', 'arrival', 'gifts'].flatMap((id, i) => {
        const item = '.guest-notes > article:nth-child(' + (i + 1) + ')';
        const label = ['Respect', 'Arrival', 'Gifts'][i];
        return [
          ['guide-' + id + '-star', label + ' · star', item + ' > .guest-note-mark', null, accent],
          ['guide-' + id + '-heading', label + ' · heading', item + ' > h3'],
          ['guide-' + id + '-note', label + ' · note', item + ' > p:last-child', ['details.stay', 'details.arrival', 'details.gifts'][i]]
        ];
      }),
      ['guide-arrival-intro', 'Please arrive label', '[data-arrival-intro]'],
      ['guide-arrival-time', 'Requested arrival time', '[data-arrival-time]', 'venue.arrivalTime', timeInput],
      ['guide-ceremony', 'Ceremony name in guest guide', '.guest-notes [data-ceremony]', 'couple.ceremony'],
      ['guide-begins', 'Ceremony time label', '[data-begins]'],
      ['guide-ceremony-time', 'Ceremony time in guest guide', '[data-ceremony-time]', 'couple.time', timeInput]
    ]),
    ...chapter('venue', 'Venues', '#places'),
    ...text('venue', [
      ...places.flatMap(([id, label, selector, place, occasion]) => {
        const target = selector + ' > .place-writing ';
        const prefix = 'venue-' + id + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', target + '> .kicker', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', target + '> h3', place + '.name'],
          [prefix + 'address', label + ' · venue address', target + '> h3 + p', place + '.address'],
          [prefix + 'time-label', label + ' · time label', target + 'dl > div:last-child > dt', occasion + '.ceremony'],
          [prefix + 'time', label + ' · start time', target + 'dl > div:last-child > dd', occasion + '.time', timeInput],
          [prefix + 'map', label + ' · directions link', '.places-footer [data-map="' + id + '"]', id === 'day' ? 'venue.city' : 'evening.name']
        ];
      }),
      ['venue-arrival-label', 'Arrival label', '.place:not(.place-night) dl > div:first-child > dt'],
      ['venue-arrival-time', 'Arrival time', '.place:not(.place-night) dl > div:first-child > dd', 'venue.arrivalTime', timeInput],
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note'],
      ['venue-interlude', 'Evening introduction', '.place-interlude']
    ]),
    ...images('venue', places.map(([id, label, selector]) => [
      'venue-' + id + '-image', label + ' venue photograph', selector + ' > figure > img'
    ])),
    ...flowers('rsvp', 'Reply', '#reply'),
    ...text('rsvp', [
      ['rsvp-kicker', 'Reply subtitle', '#reply > .section-heading > .kicker'],
      ['rsvp-heading', 'Reply invitation', '#reply-heading', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Guestbook heading', '.guestbook-heading > p', 'rsvp.subtext'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.attendance-choices > label:first-child > span'],
      ['decline-label', 'Decline label', '.attendance-choices > label:last-child > span'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '.reply-occasions > legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] > span']
    ]),
    ...text('closing', [
      ['closing-kicker', 'Closing dedication', '.farewell-copy > .kicker'],
      ...names('closing', 'Farewell', '.farewell-names'),
      ...dateline('closing', 'Farewell', '.farewell-date'),
      ['closing-line', 'Closing message', '.farewell-copy > h2', 'closing.line'],
      ['closing-replay', 'Replay label', '.farewell-actions > .replay']
    ]),
    ...images('closing', [['farewell-photo', 'Moonlit garden farewell', '.farewell-photo > img']])
  ];
});
