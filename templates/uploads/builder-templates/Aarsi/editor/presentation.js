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
  else (root.EverafterTemplatePresentations ||= Object.create(null)).aarsi = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('aarsi');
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
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city'],
    [id + '-divider', label + ' · divider', selector + ' > [data-separator]', null, accent]
  ];
  const initials = (id, label, selector) => [
    [id + '-bride-initial', label + ' · bride initial', selector + ' [data-bride-initial]', 'couple.bride', { ...nameInput, ...pickable }],
    [id + '-initial-join', label + ' · joining symbol', selector + ' [data-join]', null, { ...accent, ...pickable }],
    [id + '-groom-initial', label + ' · groom initial', selector + ' [data-groom-initial]', 'couple.groom', { ...nameInput, ...pickable }]
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation', 'family'],
    ['date', 'Wedding date', 'date'],
    ['events', 'Celebrations', 'celebrations'],
    ['photos', 'Keepsakes', 'moments'],
    ['details', 'What to wear', 'details'],
    ['venue', 'Venue', 'venue'],
    ['rsvp', 'Guest replies', 'rsvp'],
    ['closing', 'Farewell', 'with-love']
  ];
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return [
    ...stageText('opening', [
      ['opening-kicker', 'Opening dedication', '.aa-intro'],
      ...names('opening', 'Cover', '#aa-cover-title'),
      ...dateline('opening', 'Cover', '.aa-cover-copy .aa-date'),
      ['opening-prompt', 'Lift the lid prompt', '#aa-open > span'],
      ['opening-skip', 'Skip opening label', '#aa-skip']
    ]),
    ...images('opening', [
      ['cover', 'Velvet background', '.aa-tabletop img', pickable],
      ['opening-jasmine', 'Jasmine sprig', '.aa-fresh-jasmine', cutout],
      ['opening-lid', 'Silver lid', '.aa-lid-front img', cutout],
      ['opening-tray', 'Keepsake tray', '.aa-tray', cutout],
      ['opening-mirror', 'Silver mirror', '.aa-lid-inside img', cutout]
    ]),
    ...stageText('couple', [
      ['hero-blessing', 'Blessing', '.aa-blessing', 'invite.blessing'],
      ...names('hero', 'Portrait', '#aa-portrait-title'),
      ...dateline('hero', 'Portrait', '.aa-portrait-copy .aa-date'),
      ['hero-continue', 'Invitation link', '.ac-enter [data-enter-label]'],
      ['hero-replay', 'Replay opening label', '#aa-replay'],
      ['guide-heading', 'Guide heading', '#ac-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#ac-guide a[href="#' + hash + '"]'
      ]),
      ['guide-replay', 'Guide replay label', '#ac-guide .ac-rewind']
    ]),
    ...images('couple', [
      ['hero-temple', 'Temple background', '.aa-portrait-art img', pickable],
      ['hero-photo', 'Couple portrait', '.aa-people img', cutout]
    ]),
    ...chapter('invite', 'Family invitation', '#af-family-title'),
    ...text('invite', [
      ['invite-intro', 'Invitation wording', '.af-invitation-line [data-intro]', 'invite.text'],
      ['invite-ceremony', 'Ceremony name', '.af-invitation-line em', 'couple.ceremony', accent],
      ['invite-ending', 'After the ceremony name', '.af-invitation-line [data-ending]', 'invite.ending'],
      ...names('invite', 'Letter', '.af-households'),
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const key = 'invite-' + side;
        return [
          [key + '-kinship', label + ' · family introduction', '[data-' + side + '-kinship]', 'invite.' + side + 'Kinship'],
          [key + '-family', label + ' · first parent', '[data-' + side + '-family]', 'invite.' + side + 'Family'],
          [key + '-family-join', label + ' · parents’ joining symbol', '[data-' + side + '-family] + em', null, accent],
          [key + '-parent2', label + ' · second parent', '[data-' + side + '-parent2]', 'invite.' + side + 'Parent2']
        ];
      }),
      ['invite-date', 'Letter · wedding date', '.af-letter-foot time', 'couple.date', dateInput],
      ['invite-city', 'Letter · city', '.af-letter-foot [data-city]', 'venue.city'],
      ['invite-separator', 'Letter · location separator', '.af-letter-foot [data-comma]'],
      ['invite-state', 'Letter · state', '.af-letter-foot [data-state]', 'venue.state']
    ]),
    ...chapter('date', 'Wedding date', '#af-date-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '.af-month > span:first-child', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.af-month > span:last-child', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.af-calendar th:nth-child(' + (index + 1) + ') > abbr'
      ]),
      ['date-day', 'Day in the heart', '.af-wedding-day > time', 'couple.date', dateInput],
      ...['days', 'hours', 'minutes'].flatMap(unit => {
        const selector = '[data-af-unit="' + unit + '"]';
        return [
          ['countdown-' + unit, 'Countdown · ' + unit, selector, null, derivedText],
          ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', selector + ' + small']
        ];
      }),
      ['date-save', 'Save the date label', '.af-calendar-link']
    ]),
    ...chapter('events', 'Celebrations', '#ap-programme-title'),
    ...text('events', [
      ['programme-overline', 'Programme · dates and time zone', '.ap-overline', null, derivedText],
      ...initials('programme', 'Programme', '.ap-cartouche'),
      ['programme-cover-date', 'Programme cover · dates', '.ap-cover-date', null, { ...derivedText, ...pickable }],
      ['programme-note', 'Celebration venue note', '.ap-venue-note', 'details.programmeNote']
    ]),
    ...chapter('photos', 'Keepsakes', '#ap-album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.ap-print[data-ap-photo="' + position + '"]', [
      ['image', 'image', ' .ap-mount img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#ag-details-heading'),
    ...text('details', [
      ['guide-ceremony-note', 'Guest guidance', '.ag-style-layout .ag-intro p', 'details.stay'],
      ['guide-day-heading', 'Day attire heading', '.ag-day figcaption > strong'],
      ['guide-day-dress', 'Day dress code', '.ag-day figcaption > span', 'details.attire'],
      ['guide-night-heading', 'Evening attire heading', '.ag-night figcaption > strong'],
      ['guide-night-dress', 'Evening dress code', '.ag-night figcaption > span', 'details.eveningAttire']
    ]),
    ...images('venue', [['venue-photo', 'Postcard photograph', '.ag-post-photo img', pickable]]),
    ...text('venue', [
      ['venue-heading', 'Venue · heading', '#ag-venue-heading [data-lead]'],
      ['venue-city', 'Venue · city', '#ag-venue-heading [data-city]', 'venue.city', accent],
      ['venue-stamp-city', 'Postmark · city', '.ag-postmark [data-city]', 'venue.city', pickable],
      ['venue-stamp-date', 'Postmark · wedding date', '.ag-postmark small', 'couple.date', { ...dateInput, ...pickable }],
      ['venue-name', 'Venue name', '[data-location-name]', 'venue.name'],
      ['venue-address', 'Venue address', '[data-location-address]', 'venue.address'],
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note'],
      ['venue-map', 'Directions link', '#venue [data-map-label]']
    ]),
    ...text('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#ag-reply-heading', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ...initials('reply', 'Register', '.ag-bookplate'),
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply-form > fieldset .ag-options > label:first-child > bdi'],
      ['decline-label', 'Decline label', '#reply-form > fieldset .ag-options > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] span'],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText],
      ['reply-edit', 'Edit reply label', '[data-reply-edit]'],
      ['reply-share', 'Share reply label', '[data-ag-share]'],
      ['reply-download', 'Download reply label', '[data-ag-download]']
    ]),
    ...images('closing', [['closing-lid', 'Farewell emblem', '.ac-emblem', cutout]]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.ac-farewell-inner > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#ac-farewell-title'),
      ...dateline('closing', 'Farewell', '.ac-home-date'),
      ['closing-credit', 'Photograph credit label', '.ac-credit']
    ])
  ];
});
