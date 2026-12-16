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
  else (root.EverafterTemplatePresentations ||= Object.create(null)).pankhi = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('pankhi');
  const accent = { colorRole: 'accent' };
  const pickable = { pickPointerEvents: true };
  const stageText = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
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
    ['closing', 'Farewell', 'farewell']
  ];
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return [
    ...stageText('opening', [
      ['cover-kicker', 'Opening dedication', '.pk-occasion'],
      ...names('cover', 'Cover', '#pk-cover-names'),
      ['cover-date', 'Cover · wedding date', '.pk-cover .pk-date time', 'couple.date', dateInput],
      ['cover-city', 'Cover · city', '.pk-cover .pk-date [data-city]', 'venue.city'],
      ['cover-prompt', 'Gold loop prompt', '#pk-open .pk-prompt'],
      ['cover-skip', 'Skip opening label', '#pk-skip']
    ]),
    ...images('opening', [['cover-silk', 'Embroidered silk', '.pk-textile img', pickable]]),
    ...stageText('couple', [
      ['hero-blessing', 'Blessing', '.pk-blessing', 'invite.blessing'],
      ...names('hero', 'Portrait', '#pk-garden-names'),
      ['hero-date', 'Portrait · wedding date', '.pk-garden .pk-date time', 'couple.date', dateInput],
      ['hero-city', 'Portrait · city', '.pk-garden .pk-date [data-city]', 'venue.city'],
      ['hero-continue', 'Invitation link', '.pf-enter [data-enter-label]'],
      ['hero-replay', 'Replay opening label', '#pk-replay'],
      ['guide-heading', 'Guide heading', '#pf-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#pf-guide a[href="#' + hash + '"]'
      ]),
      ['guide-replay', 'Guide replay label', '#pf-restart']
    ]),
    ...images('couple', [['hero-photo', 'Garden portrait', '.pk-photo img', pickable]]),
    ...chapter('invite', 'Family invitation', '#prf-family-title'),
    ...text('invite', [
      ['invite-salute', 'Family greeting', '.prf-salute'],
      ['invite-intro', 'Invitation wording', '.prf-invite [data-intro]', 'invite.text'],
      ['invite-ceremony', 'Ceremony name', '.prf-invite [data-ceremony]', 'couple.ceremony'],
      ['invite-ending', 'After the ceremony name', '.prf-invite [data-ending]', 'invite.ending'],
      ...names('invite', 'Letter', '.prf-parents'),
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const key = 'invite-' + side;
        return [
          [key + '-surname', label + ' · surname', '[data-' + side + '-surname]', 'invite.' + side + 'Surname'],
          [key + '-kinship', label + ' · family introduction', '[data-' + side + '-kinship]', 'invite.' + side + 'Kinship'],
          [key + '-family', label + ' · first parent', '[data-' + side + '-family]', 'invite.' + side + 'Family'],
          [key + '-family-join', label + ' · parents’ joining symbol', '[data-household="' + side + '"] [data-parent-join]', null, accent],
          [key + '-parent2', label + ' · second parent', '[data-' + side + '-parent2]', 'invite.' + side + 'Parent2']
        ];
      }),
      ['invite-note', 'Family message', '.prf-note', 'invite.note'],
      ['invite-signature', 'Family signature', '.prf-signature']
    ]),
    ...chapter('date', 'Wedding date', '#prf-date-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '.prf-month > span', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.prf-month > i', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.prf-calendar th:nth-child(' + (index + 1) + ') > abbr'
      ]),
      ['date-day', 'Day in the heart', '.prf-wedding-day > span', 'couple.date', dateInput],
      ['date-line', 'Calendar · wedding date', '.prf-dateline time', 'couple.date', dateInput],
      ...['days', 'hours', 'minutes'].flatMap(unit => {
        const selector = '[data-count="' + unit + '"]';
        return [
          ['countdown-' + unit, 'Countdown · ' + unit, selector, null, derivedText],
          ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', selector + ' + small']
        ];
      }),
      ['date-save', 'Calendar download label', '.prf-calendar-link [data-calendar-label]']
    ]),
    ...chapter('events', 'Celebrations', '#pg-celebrations-title'),
    ...text('events', [
      ['programme-overline', 'Programme · dates and city', '.pg-chapter > p:first-of-type', null, derivedText],
      ['programme-note', 'Celebration note', '.pg-programme-note', 'details.programmeNote']
    ]),
    ...chapter('photos', 'Keepsakes', '#pg-album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.pg-print[data-pg-photo="' + position + '"]', [
      ['image', 'image', ' .pg-photo img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#pkguest-dress-title'),
    ...text('details', [
      ['guide-day-heading', 'Day attire heading', '.pkguest-day figcaption > strong'],
      ['guide-day-dress', 'Day dress code', '.pkguest-day figcaption > span', 'details.attire'],
      ['guide-night-heading', 'Evening attire heading', '.pkguest-night figcaption > strong'],
      ['guide-night-dress', 'Evening dress code', '.pkguest-night figcaption > span', 'details.eveningAttire'],
      ['guide-ceremony-note', 'Guest guidance', '.pkguest-tip', 'details.stay']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue · heading', '#pkguest-place-title [data-lead]'],
      ['venue-city', 'Venue · city', '#pkguest-place-title [data-city]', 'venue.city', accent],
      ['venue-ceremony', 'Venue tag · ceremony', '.pkguest-small[data-ceremony]', 'couple.ceremony'],
      ['venue-name', 'Venue name', '[data-location-name]', 'venue.name'],
      ['venue-address', 'Venue address', '[data-location-address]', 'venue.address'],
      ['venue-state', 'State or region', '[data-location-state]', 'venue.state'],
      ['venue-date', 'Venue tag · wedding date', '[data-venue-date]', 'couple.date', dateInput],
      ['venue-time', 'Venue tag · wedding time', '[data-venue-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note'],
      ['venue-map', 'Directions link', '#venue [data-map-label]']
    ]),
    ...text('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#pkguest-rsvp-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['reply-salute', 'Reply greeting', '.pkguest-salutation [data-salute]'],
      ...names('reply', 'Reply', '.pkguest-salutation'),
      ['reply-comma', 'Reply punctuation', '.pkguest-salutation [data-comma]'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply-form > fieldset .pkguest-options > label:first-child > bdi'],
      ['decline-label', 'Decline label', '#reply-form > fieldset .pkguest-options > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] span'],
      ['reply-mode', 'Reply privacy notice', '#pkguest-local-note', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText],
      ['reply-edit', 'Edit reply label', '[data-reply-edit]'],
      ['reply-download', 'Download reply label', '[data-pkguest-download]']
    ]),
    ...images('closing', [['closing-silk', 'Farewell silk', '.pkguest-silk img', pickable]]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.pkguest-signoff > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#pkguest-farewell-title'),
      ['closing-date', 'Farewell · wedding date', '.pkguest-sign-date time', 'couple.date', dateInput],
      ['closing-divider', 'Farewell · divider', '.pkguest-sign-date [data-separator]', null, accent],
      // Retain the original layer ID so saved fonts and rich text stay intact.
      ['closing-city', 'Farewell · family note', '.pkguest-sign-date [data-signoff]', 'closing.signoff']
    ])
  ];
});
