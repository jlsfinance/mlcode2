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
  else (root.EverafterTemplatePresentations ||= Object.create(null))['gulbagh'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('gulbagh');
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
  const chapter = (section, label, target) => {
    const heading = target + ' > .section-heading h2';
    return text(section, [
      [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
      [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
    ]);
  };
  const initials = (id, label, selector) => [
    [id + '-bride-initial', label + ' · bride initial', selector + ' [data-bride-initial]', 'couple.bride', nameInput],
    [id + '-groom-initial', label + ' · groom initial', selector + ' [data-groom-initial]', 'couple.groom', nameInput]
  ];
  const places = [
    ['day', 'Day', 'venue', 'couple'],
    ['night', 'Evening', 'evening', 'evening']
  ];
  return [
    ...text('opening', [
      ['opening-kicker', 'Opening dedication', '.cover-titles > p'],
      ...names('opening', 'Cover', '#opening-title'),
      ...dateline('opening', 'Cover', '.cover-dateline'),
      ['opening-prompt', 'Touch prompt', '.folio-open-label > [data-label]'],
      ['opening-skip', 'Skip opening label', '#skip-opening'],
      ['opening-location', 'Inside cover · location', '[data-leaf-place]', 'venue.address']
    ]).map(slot => ({ ...slot, pickPointerEvents: true })),
    ...images('opening', [
      ['opening-art', 'Painted book cover', '.folio-cover-art'],
      ['opening-jasmine', 'Cover jasmine', '.cover-jasmine'],
      ['opening-arch', 'Inside cover · arch', '.folio-plate .passage-arch'],
      ['opening-sprig', 'Inside cover · jasmine', '.folio-plate .passage-jasmine']
    ]),
    ...text('couple', [
      ['hero-invocation', 'Welcome invocation', '.spread-dedication > .invocation'],
      ['hero-blessing', 'Welcome blessing', '.spread-blessing'],
      ...names('hero', 'Welcome', '#hero-title'),
      ...dateline('hero', 'Welcome', '.spread-date'),
      ['hero-continue', 'Scroll prompt', '.story-link > [data-label]'],
      ['guide-kicker', 'Guide heading', '#guide > .kicker'],
      ...names('guide', 'Guide', '#guide-title')
    ]),
    ...images('couple', [
      ['hero-photo', 'Garden portrait', '.garden-portrait'],
      ['hero-jasmine', 'Welcome jasmine', '.landing-jasmine']
    ]),
    ...chapter('invite', 'Invitation', '#invitation'),
    ...text('invite', [
      ['invite-intro', 'Family invitation', '.family-intro', 'invite.blessing'],
      ...names('invite', 'Letter', '.dedication-names'),
      ['invite-bride-surname', 'Bride surname', '.dedication-names > div:first-child > small', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.dedication-names > div:last-child > small', 'invite.groomSurname'],
      ['invite-bride-label', 'Bride family label', '.parents > p:first-child > span'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-label', 'Groom family label', '.parents > p:last-child > span'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily'],
      ['invite-blessing', 'Family blessing', '.family-note', 'invite.text'],
      ...initials('invite', 'Vellum', '.vellum-monogram'),
      ['invite-monogram-join', 'Vellum · joining symbol', '.vellum-monogram > i', null, accent],
      ['invite-signature', 'Vellum · dedication', '.vellum-signature'],
      ['invite-families', 'Vellum · signature', '.vellum-families']
    ]),
    ...chapter('date', 'Wedding date', '#our-day'),
    ...images('date', [['date-peacock', 'Calendar peacock', '.almanac-peacock']]),
    ...text('date', [
      ['date-month', 'Wedding month', '.date-month > h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.date-month > span', 'couple.date', dateInput],
      ['date-day', 'Heart destination', '.date-grid tbody time', 'couple.date', dateInput],
      ...['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, n) =>
        ['calendar-' + day.toLowerCase(), 'Calendar · ' + day, '.date-grid th:nth-child(' + (n + 1) + ')', null, { maxLength: 3 }]),
      ['date-caption', 'Wedding day', '.date-caption > time', 'couple.date', dateInput],
      ['date-ceremony', 'Wedding ceremony', '.date-caption [data-ceremony]', 'couple.ceremony'],
      ['date-divider', 'Ceremony time divider', '.date-caption [data-separator]'],
      ['date-time', 'Wedding time', '.date-caption [data-ceremony-time]', 'couple.time', timeInput],
      ['date-location', 'Wedding location', '.date-caption [data-location]', 'venue.address'],
      ...['days', 'hours', 'minutes'].flatMap(unit => [
        ['countdown-' + unit, 'Countdown · ' + unit, '[data-countdown="' + unit + '"]', null, derivedText],
        ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', '[data-countdown="' + unit + '"] + span']
      ]),
      ...[1, 2].map(n => ['countdown-divider-' + n, 'Countdown divider ' + n, '.countdown > i:nth-of-type(' + n + ')']),
      ['date-save', 'Save the date label', '#save-date']
    ]),
    ...chapter('events', 'Celebrations', '#celebrations'),
    ...chapter('photos', 'Memories', '#moments'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-gulbagh-photo="' + position + '"]', [
      ['image', 'image', ' .memory-photo > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption > span', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#guest-guide'),
    ...text('details', [
      ['guide-dress-heading', 'Dress code heading', '.colour-note > h3'],
      ['guide-dress', 'Dress code', '.colour-note > p', 'details.attire'],
      ['guide-day-tab', 'Day palette label', '.tone-buttons > [data-tone="day"]'],
      ['guide-night-tab', 'Evening palette label', '.tone-buttons > [data-tone="night"]'],
      ...[1, 2, 3].map(n => ['guide-colour-' + n, 'Swatch name ' + n, '.palette > div:nth-child(' + n + ') [data-swatch-label]', null, derivedText]),
      ...['respect', 'arrival', 'gifts'].flatMap((id, i) => {
        const item = '.bookmarks > article:nth-child(' + (i + 1) + ') > div';
        const label = ['Respect', 'Arrival', 'Gifts'][i];
        return [
          ['guide-' + id + '-heading', label + ' · heading', item + ' > h3'],
          ['guide-' + id + '-note', label + ' · note', item + ' > p:last-child', ['details.stay', 'details.arrival', 'details.gifts'][i]]
        ];
      }),
      ['guide-arrival-intro', 'Please arrive label', '[data-arrival-intro]'],
      ['guide-arrival-time', 'Requested arrival time', '[data-arrival-time]', 'venue.arrivalTime', timeInput],
      ['guide-ceremony', 'Ceremony name in guest guide', '.guest-notes [data-ceremony]', 'couple.ceremony'],
      ['guide-begins', 'Ceremony time label', '[data-begins]'],
      ['guide-ceremony-time', 'Ceremony time in guest guide', '.guest-notes [data-ceremony-time]', 'couple.time', timeInput]
    ]),
    ...chapter('venue', 'Venues', '#places'),
    ...text('venue', [
      ...places.flatMap(([id, label, place, occasion], index) => {
        const target = '.venue-addresses > article:nth-child(' + (index + 1) + ') ';
        const prefix = 'venue-' + id + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', target + '> .kicker', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', target + '> h3', place + '.name'],
          [prefix + 'address', label + ' · venue address', target + '> .venue-city', place + '.address'],
          [prefix + 'date', label + ' · wedding date', target + '.venue-time > [data-day]', 'couple.date', dateInput],
          [prefix + 'divider', label + ' · time divider', target + '.venue-time > [data-separator]'],
          [prefix + 'time', label + ' · start time', target + '.venue-time > [data-time]', occasion + '.time', timeInput],
          [prefix + 'map', label + ' · directions link', '.places-footer [data-map="' + id + '"] > span', id === 'day' ? 'venue.city' : 'evening.name']
        ];
      }),
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note']
    ]),
    ...images('venue', [['venue-photo', 'Venue panorama', '.venue-picture > img']]),
    ...images('rsvp', [['reply-sprig', 'Letter jasmine', '.reply-sprig']]),
    ...text('rsvp', [
      ...initials('reply', 'Letterhead', '.reply-cypher'),
      ['rsvp-heading', 'Reply invitation', '#reply-heading', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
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
      ['closing-line', 'Closing message', '.farewell-copy > .kicker', 'closing.line'],
      ...names('closing', 'Farewell', '.farewell-names'),
      ...dateline('closing', 'Farewell', '.farewell-date'),
      ['closing-divider', 'Farewell · divider', '.farewell-date > [data-separator]'],
      ['closing-replay', 'Replay label', '.farewell-actions > .replay']
    ])
  ];
});
