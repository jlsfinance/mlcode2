/* Keep content linked to the invitation model while styling each occurrence separately. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo dayDate dayWeekday',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        description: { label: 'Celebration introduction' },
        dress: { label: 'Celebration note or dress code' },
        photo: { label: 'Celebration illustration' },
        dayDate: { label: 'Day group date', sourceKey: 'date', inputType: 'date', whenPresent: true },
        dayWeekday: { label: 'Day group weekday', sourceKey: 'date', inputType: 'date', whenPresent: true }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500, dayDate: 10, dayWeekday: 10 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['rang-mahal'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('rang');
  const timeInput = { inputType: 'time', maxLength: 5 };
  const accent = { colorRole: 'accent' };
  const split = (id, label, selector) => [
    [id, label, selector + ' > [data-lead]'],
    [id + '-accent', label + ' · emphasis', selector + ' > em', null, accent]
  ];
  const names = (id, label, selector, separator = 'i') => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-separator', label + ' · joining symbol', selector + ' ' + separator, null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const seal = (id, label, selector) => [
    [id + '-bride', label + ' · bride initial', selector + ' [data-bride-initial]', 'couple.bride', nameInput],
    [id + '-separator', label + ' · joining symbol', selector + ' > i', null, accent],
    [id + '-groom', label + ' · groom initial', selector + ' [data-groom-initial]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-divider', label + ' · divider', selector + ' > [data-date-separator]'],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city']
  ];
  const guestCards = [
    ['dress', 'Dress code', 'details.attire'],
    ['venue', 'Meeting place'],
    ['arrival', 'Arrival time'],
    ['family', 'Family welcome']
  ];
  const venues = [
    ['morning', 'Morning', 'venue.name', 'venue.address', 'couple.date', 'couple.time', 'venue.note'],
    ['evening', 'Evening', 'venue.eveningName', 'venue.eveningAddress', 'venue.eveningDate', 'venue.eveningTime', 'venue.eveningNote']
  ];
  return [
    ...text('opening', [
      ['gate-kicker', 'Opening dedication', '.gate-dedication > .eyebrow'],
      ...names('gate', 'Opening', '.gate-names'),
      ...dateline('gate', 'Opening', '.gate-date'),
      ['gate-label', 'Touch prompt', '.gate-label', null, { pickPointerEvents: true }],
      ['gate-skip', 'Skip button', '#skip-opening']
    ]),
    ...images('opening', [
      ['gate-butterfly', 'Butterfly above the doors', '.door-butterfly'],
      ['gate-flowers-left', 'Left corner flowers', '#beginning .floral-corner:not(.right) > img'],
      ['gate-flowers-right', 'Right corner flowers', '#beginning .floral-corner.right > img']
    ]),
    ...text('couple', [
      ['arrival-invocation', 'Welcome invocation', '#arrival .invocation'],
      ['arrival-blessing', 'Welcome blessing', '#arrival .eyebrow'],
      ...names('arrival', 'Arrival', '#arrival h1'),
      ['arrival-caption', 'Welcome message', '.cinema-subtitle'],
      ...dateline('arrival', 'Arrival', '.cinema-date'),
      ['arrival-prompt', 'Scroll prompt', '.wander > span:last-child']
    ]),
    ...images('couple', [
      ['arrival-photo', 'Arrival portrait after the doors open', '.arrival-picture > img'],
      ['arrival-left-chanwar', 'Left chanwar', '#beginning .chanwar.left img'],
      ['arrival-right-chanwar', 'Right chanwar', '#beginning .chanwar.right img']
    ]),
    ...text('invite', [
      ['invite-overline', 'Family invitation introduction', '.family-overline'],
      ...split('invite-heading', 'Invitation heading', '#invitation-heading'),
      ...names('envelope', 'Envelope', '.envelope-address'),
      ['envelope-dedication', 'Envelope dedication', '.envelope-address > small'],
      ...seal('envelope-seal', 'Envelope seal', '.blessing-seal'),
      ['invite-invocation', 'Letter invocation', '.family-invocation'],
      ['invite-greeting', 'Family greeting', '.family-greeting', 'invite.blessing'],
      ...names('invite', 'Letter', '.family-names'),
      ['invite-bride-surname', 'Bride surname', '.family-person:first-child > small', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.family-person:last-child > small', 'invite.groomSurname'],
      ['invite-bride-label', 'Bride family label', '.family-parentage > p:first-child > span'],
      ['invite-groom-label', 'Groom family label', '.family-parentage > p:last-child > span'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily'],
      ['invite-date', 'Letter wedding date', '.family-wedding-day > time', 'couple.date', dateInput],
      ['invite-address', 'Letter wedding location', '.family-wedding-day > span', 'venue.address'],
      ['invite-blessing', 'Blessing title', '.blessing-heading'],
      ['invite-salutation', 'Letter salutation', '.blessing-salutation'],
      ['invite-message', 'Family message', '.blessing-note > p:nth-child(2)', 'invite.text'],
      ['invite-signature', 'Closing signature', '.blessing-signature'],
      ['invite-footnote', 'Family footnote', '.family-footnote > p'],
      ['invite-next', 'Continue to the date', '.family-footnote > a']
    ]),
    ...images('invite', [
      ['invite-envelope', 'Flowers on the envelope', '.envelope-botanical'],
      ['invite-flowers-left', 'Left letter flowers', '.family-paper > .paper-flowers:not(.right) img'],
      ['invite-flowers-right', 'Right letter flowers', '.family-paper > .paper-flowers.right img']
    ]),
    ...text('date', [
      ['date-kicker', 'Date subtitle', '.date-overline'],
      ...split('date-heading', 'Date heading', '#save-date-title'),
      ['date-intro', 'Date introduction', '.save-date-heading > p:last-child'],
      ...seal('calendar-seal', 'Calendar monogram', '.cover-monogram'),
      ['calendar-cover-label', 'Calendar cover label', '.cover-overline'],
      ...split('calendar-cover-title', 'Calendar inscription', '.cover-script'),
      ['calendar-month', 'Wedding month', '.calendar-month > span', 'couple.date', dateInput],
      ['calendar-year', 'Wedding year', '.calendar-month > i', 'couple.date', dateInput],
      ['calendar-day', 'Day of month', '.calendar-day', 'couple.date', dateInput],
      ['calendar-weekday', 'Wedding weekday', '.calendar-weekday', 'couple.date', dateInput],
      ['calendar-ceremony', 'Ceremony name', '.calendar-ceremony > p', 'couple.ceremony'],
      ['calendar-time', 'Ceremony time', '.calendar-ceremony > time', 'couple.time', timeInput],
      ['calendar-location', 'Ceremony location', '.calendar-ceremony > span', 'venue.address'],
      ['calendar-download', 'Download date label', '.date-download > [data-label]'],
      ['calendar-google', 'Google Calendar label', '.date-google'],
      ['countdown-heading', 'Countdown title', '.countdown-caption'],
      ...['days', 'hours', 'minutes', 'seconds'].flatMap(unit => [
        ['countdown-' + unit, 'Countdown · ' + unit, '[data-countdown="' + unit + '"]', null, derivedText],
        ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', '[data-countdown="' + unit + '"] + span']
      ]),
      ...split('date-closing', 'Calendar closing thought', '.date-closing')
    ]),
    ...images('date', [
      ['calendar-cover-flower', 'Calendar cover flowers', '.calendar-cover-front > img'],
      ['calendar-face-flower', 'Calendar page flowers', '.calendar-face-flower'],
      ['calendar-left-flower', 'Left flower spray', '.date-spray.left img'],
      ['calendar-right-flower', 'Right flower spray', '.date-spray.right img']
    ]),
    ...text('events', [
      ['events-kicker', 'Celebrations subtitle', '#celebrations > header > .eyebrow'],
      ...split('events-heading', 'Celebrations heading', '#celebrations-heading'),
      ['events-total', 'Number of celebrations', '.occasion-total', null, derivedText],
      ['events-intro', 'Celebrations introduction', '.occasion-total ~ span'],
      ...split('events-closing', 'Celebrations closing thought', '.occasion-closing')
    ]),
    ...text('photos', [
      ['gallery-kicker', 'Gallery subtitle', '#memories > header > .eyebrow'],
      ...split('gallery-heading', 'Gallery heading', '#memories-heading'),
      ['gallery-description', 'Gallery introduction', '#memories > header > p:last-child'],
      ['gallery-previous', 'Previous photograph', '[data-memory-prev]'],
      ['gallery-position', 'Photograph counter', '[data-memory-position]', null, derivedText],
      ['gallery-next', 'Next photograph', '[data-memory-next]'],
      ['gallery-instructions', 'Gallery instructions', '.memory-instruction']
    ]),
    ...images('photos', [['gallery-flowers', 'Gallery flowers', '.memory-atmosphere > img']]),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-rang-photo="' + position + '"]', [
      ['image', 'image', ' .memory-print img', 'image', 'src'],
      ['label', 'label', ' figcaption > small', 'text', 'label'],
      ['caption', 'caption', ' figcaption > span', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true } : {})
    })),
    ...text('details', [
      ['guide-kicker', 'Guest notes subtitle', '#attire > header > .eyebrow'],
      ...split('guide-heading', 'Guest notes heading', '#guest-folio-heading'),
      ['guide-intro', 'Guest notes introduction', '#attire > header > p:last-child'],
      ...guestCards.flatMap(([id, title, source]) => {
        const leaf = '[data-guest-leaf="' + id + '"] ';
        return [
          ['guide-' + id + '-cover', title + ' · front cover', leaf + '.guest-leaf-cover > p'],
          ['guide-' + id + '-signature', title + ' · cover sign-off', leaf + '.guest-cover-script'],
          ['guide-' + id + '-intro', title + ' · subtitle', leaf + '.guest-title > p', id === 'venue' ? 'venue.city' : null],
          ['guide-' + id + '-heading', title + ' · heading', leaf + '.guest-title > h3'],
          ...(id === 'arrival' ? [] : [
            ['guide-' + id + '-message', title + ' · message', leaf + '.guest-reading',
              id === 'venue' ? 'venue.name' : source]
          ])
        ];
      }),
      ['guide-palette-day', 'Day palette tab', '.guest-palette-tabs > [data-guest-tone="day"]'],
      ['guide-palette-evening', 'Evening palette tab', '.guest-palette-tabs > [data-guest-tone="evening"]'],
      ...[0, 1, 2].map(n => ['guide-swatch-' + (n + 1), 'Swatch name ' + (n + 1), '[data-guest-swatch-label="' + n + '"]', null, derivedText]),
      ['guide-venue-note', 'Meeting place note', '[data-guest-leaf="venue"] .guest-extra', 'details.stay'],
      ['guide-venue-link', 'Directions link', '.guest-arrival-link'],
      ['guide-arrival-label', 'Arrival invitation', '[data-arrival-intro]'],
      ['guide-arrival-time', 'Requested arrival time', '[data-arrival-time]', 'venue.arrivalTime', timeInput],
      ['guide-ceremony', 'Ceremony name in guest notes', '[data-guest-leaf="arrival"] [data-ceremony]', 'couple.ceremony'],
      ['guide-ceremony-label', 'Ceremony time preface', '[data-arrival-begins]'],
      ['guide-ceremony-time', 'Ceremony time in guest notes', '[data-ceremony-time]', 'couple.time', timeInput],
      ['guide-arrival-note', 'Arrival instructions', '[data-guest-leaf="arrival"] .guest-extra', 'details.arrival'],
      ['guide-gifts', 'Family gift note', '.guest-presence', 'details.gifts'],
      ...split('guide-closing', 'Guest notes closing thought', '.guest-folio-closing')
    ]),
    ...images('details', [['guide-flowers', 'Guest notes flowers', '.guest-folio-flowers > img']]),
    ...text('venue', [
      ['venue-kicker', 'Venue subtitle', '#venue > header > .eyebrow'],
      ['venue-heading', 'Venue heading', '#venue-heading > [data-lead]'],
      ['venue-city', 'City in venue heading', '#venue-heading > em', 'venue.city'],
      ['venue-intro', 'Venue introduction', '#venue > header > p:last-child'],
      ...venues.flatMap(([id, label, name, address, date, time, note]) => {
        const target = '#venue-' + id + ' ';
        const link = '.venue-moment-link[href="#venue-' + id + '"] ';
        const ceremony = id === 'morning' ? 'couple.ceremony' : null;
        return [
          ['venue-' + id + '-tab', label + ' · time of day', link + '> span'],
          ['venue-' + id + '-jump', label + ' · occasion link', link + '> strong', ceremony],
          ['venue-' + id + '-intro', label + ' · subtitle', target + '.venue-cinema-occasion'],
          ['venue-' + id + '-name', label + ' · venue name', target + 'h3', name],
          ['venue-' + id + '-address', label + ' · address', target + '[data-address]', address],
          ['venue-' + id + '-date', label + ' · date', target + '.venue-cinema-location time', date, dateInput],
          ['venue-' + id + '-occasion', label + ' · time label', target + '.venue-cinema-times > div:last-child > dt', ceremony],
          ['venue-' + id + '-time', label + ' · time', target + '.venue-cinema-times > div:last-child time', time, timeInput],
          ['venue-' + id + '-notes', label + ' · venue note', target + '[data-note]', note],
          ['venue-' + id + '-details', label + ' · additional instructions', target + '.venue-cinema-note > span']
        ];
      }),
      ['venue-arrival-label', 'Morning arrival label', '#venue-morning .venue-cinema-times > div:first-child > dt'],
      ['venue-arrival-time', 'Morning arrival time', '#venue-morning .venue-cinema-times > div:first-child time', 'venue.arrivalTime', timeInput],
      ['venue-interlude', 'Transition to evening', '.venue-cinema-interlude > p'],
      ...split('venue-signature', 'Venue sign-off', '.venue-cinema-footer > p:first-child'),
      ['venue-map', 'City map link', '[data-venue-link]', 'venue.city'],
      ['venue-evening-map', 'Evening directions link', '.rm-evening-map > span', 'venue.eveningName', { whenPresent: true }]
    ]),
    ...images('venue', venues.map(([id, label]) => ['venue-' + id + '-image', label + ' venue photograph', '#venue-' + id + ' img[data-venue-image]'])),
    ...text('rsvp', [
      ['rsvp-kicker', 'RSVP subtitle', '#reply > header > .eyebrow'],
      ['rsvp-heading', 'Reply invitation', '#reply-heading', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '[data-rsvp-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '[data-rsvp-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-ribbon-left', 'Ribbon · left inscription', '.reply-ribbon-left > span'],
      ['rsvp-ribbon-right', 'Ribbon · right inscription', '.reply-ribbon-right > span'],
      ...seal('rsvp-seal', 'Reply seal', '.reply-wax > span'),
      ...seal('rsvp-monogram', 'Reply letterhead', '.reply-monogram'),
      ['rsvp-greeting', 'Reply greeting', '[data-letter-greeting]'],
      ...names('rsvp', 'Reply addressee', '.reply-letterhead > p', '[data-letter-separator]'),
      ...split('rsvp-title', 'Letter heading', '.reply-letterhead h3'),
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '.reply-attendance > legend'],
      ['accept-label', 'Accept label', '.reply-attendance-options > label:first-child strong'],
      ['accept-note', 'Accept note', '.reply-attendance-options > label:first-child small'],
      ['decline-label', 'Decline label', '.reply-attendance-options > label:last-child strong'],
      ['decline-note', 'Decline note', '.reply-attendance-options > label:last-child small'],
      ['party-label', 'Party size question', 'label[for="guest-count"]'],
      ['party-note', 'Party size note', '.reply-party-field > p'],
      ['occasion-question', 'Occasion selection question', '.reply-occasions > legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] > span'],
      ...split('rsvp-signoff', 'Reply sign-off', '.reply-signoff > p:first-child'),
      ...split('rsvp-afterword', 'Reply closing thought', '.reply-afterword > p'),
      ['rsvp-afterword-caption', 'Afterword caption', '.reply-afterword > span']
    ]),
    ...images('rsvp', [
      ['reply-flowers-left', 'Left reply flowers', '#reply > .ambient .bough.left'],
      ['reply-flowers-right', 'Right reply flowers', '#reply > .ambient .bough.right']
    ]),
    ...text('closing', [
      ['closing-invocation', 'Closing invocation', '.farewell-copy .invocation'],
      ['closing-kicker', 'Closing dedication', '.farewell-copy .eyebrow'],
      ...names('closing', 'Farewell', '.farewell-names'),
      ['closing-date', 'Closing date', '.farewell-date > time', 'couple.date', dateInput],
      ['closing-place', 'Closing location', '.farewell-date > span', 'venue.address'],
      ...split('closing-thought', 'Farewell message', '.farewell-thought'),
      ['closing-line', 'Photograph caption', '.farewell-picture-caption', 'closing.line'],
      ...split('closing-keepsake', 'Closing keepsake', '.farewell-keepsake > p:first-child'),
      ['replay-label', 'Replay opening', '.farewell-replay > [data-label]']
    ]),
    ...images('closing', [
      ['farewell-photo', 'Closing garden photograph', '.farewell-picture > img'],
      ['farewell-flowers-left', 'Left garden flowers', '#farewell > .ambient .bough.left'],
      ['farewell-flowers-right', 'Right garden flowers', '#farewell > .ambient .bough.right']
    ])
  ];
});
