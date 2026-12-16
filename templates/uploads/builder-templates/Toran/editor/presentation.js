/* Repeated names share wording. Their appearance is independent on each surface. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel',
      overrides: { time: { inputType: 'time' }, venue: { label: 'Venue name' } },
      limits: {
        name: 180, date: 10, time: 5, venue: 180, address: 500,
        description: 2000, dress: 500, mapLabel: 32, calendarLabel: 32
      }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).toran = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('toran');
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const pickable = { pickPointerEvents: true };
  const surface = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const names = (key, label, selector, fields = false) => [
    [key + '-bride', label + ' · bride', selector + (fields ? ' [data-field="bride"]' : ' [data-bride]'), 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + (fields ? ' .amp' : ' [data-and]'), null, join],
    [key + '-groom', label + ' · groom', selector + (fields ? ' [data-field="groom"]' : ' [data-groom]'), 'couple.groom', nameInput]
  ];
  const when = (key, label, selector) => [
    [key + '-date', label + ' · wedding date', selector + ' time', 'couple.date', dateInput],
    [key + '-city', label + ' · city', selector + ' [data-field="city"]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const menu = [
    ['family', 'Family invitation'], ['date', 'Wedding date'], ['celebrations', 'Celebrations'],
    ['keepsakes', 'Photos'], ['details', 'What to wear'], ['venue', 'Venue and directions'], ['reply', 'Guest replies'],
    ['farewell', 'Farewell']
  ];
  return [
    ...surface('opening', [
      ['cover-kicker', 'Cover heading', '#inscription .devanagari', 'invite.coverLabel'],
      ...names('cover', 'Cover', '#pair', true),
      ...when('cover', 'Cover', '#inscription .when'),
      ['cover-prompt', 'Pendant prompt', '#cue', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt]
    ]),
    ...images('opening', [['cover-ganesh', 'Cover Ganesh artwork', '#inscription .ganesh', cutout]]),
    ...surface('couple', [
      ['hero-invocation', 'Ganesh blessing', '#blessing .devanagari', 'invite.invocation'],
      ...names('hero', 'Portrait', '#names', true),
      ...when('hero', 'Portrait', '#wedding'),
      ['hero-continue', 'Scroll instruction', '#continue [data-label]', null, prompt],
      ['hero-replay', 'Portrait replay label', '#replay', null, prompt],
      ...menu.map(([hash, label]) => ['guide-link-' + hash, 'Menu · ' + label, '#guide nav a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#restart', null, prompt]
    ]),
    ...images('couple', [
      ['hero-photo', 'Courtyard portrait', '#portrait', { ...pickable, fixedFrame: true }],
      ['hero-ganesh', 'Ganesh artwork', '#blessing .ganesh', cutout]
    ]),
    ...chapter('invite', 'Invitation', '#letter-title'),
    ...text('invite', [
      ['invite-greeting', 'Letter greeting', '#family .dear', 'invite.greeting'],
      ['invite-intro', 'Invitation wording', '#family .dear + p', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const row = '#family .two-families > div:' + (index ? 'last' : 'first') + '-of-type';
        return [
          ['invite-' + side, 'Letter · ' + side, row + ' h3 [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', row + ' h3 > span', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-kinship', label + ' · family label', row + ' > span', 'invite.' + side + 'Kinship'],
          ['invite-' + side + '-family', label + ' · family', row + ' > p', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#family .two-families > i', null, join],
      ['invite-signoff', 'Closing words', '#family .with-love', 'invite.signoff'],
      ['invite-note', 'Family signature', '#family .signature', 'invite.note']
    ]),
    ...chapter('date', 'Calendar', '#moon-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '#date .moon-month h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '#date .moon-month span', 'couple.date', dateInput],
      ['date-chosen', 'Wedding day', '#date .moon-chosen time', 'couple.date', dateInput],
      ['date-monogram', 'Calendar initials', '#date .moon-seal > span', null, derivedText],
      ['date-save', 'Wedding calendar label', '#date .moon-save', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#programme-title'),
    ...chapter('photos', 'Album', '#album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-photo-index="' + (position - 1) + '"]', [
      ['image', 'image', ' .mount > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'What to wear', '#details-title'),
    ...text('details', [
      ['day-label', 'Day heading', '.wardrobe > div:first-child h3', 'details.dayLabel'],
      ['day-note', 'Day dress code', '.wardrobe > div:first-child p', 'details.dayNote'],
      ['evening-label', 'Evening heading', '.wardrobe > div:last-child h3', 'details.eveningLabel'],
      ['evening-note', 'Evening dress code', '.wardrobe > div:last-child p', 'details.eveningNote']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue heading', '#destination-title > [data-lead]', 'venue.heading'],
      ['venue-city', 'Venue city', '#destination-title > em', 'venue.city', accent],
      ['venue-name', 'Venue name', '#venue .arrive h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .arrive address', 'venue.address'],
      ['venue-note', 'Arrival note', '#venue .arrive p', 'venue.note'],
      ['venue-map', 'Directions label', '#venue .map-link', null, prompt]
    ]),
    ...images('venue', [['venue-art', 'Venue illustration', '#palace', cutout]]),
    ...surface('rsvp', [
      ['rsvp-heading', 'Reply heading', '#reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#reply [data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#reply [data-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-greeting', 'Greeting to the couple', '#reply [data-reply-greeting]', null, derivedText],
      ['guest-name-label', 'Guest name label', '#reply-form label[for="reply-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.reply-choices label:first-child > span'],
      ['decline-label', 'Decline label', '.reply-choices label:last-child > span'],
      ['party-label', 'Party size label', '#reply-form label[for="reply-count"]'],
      ['occasion-question', 'Celebration selection prompt', '.reply-events legend'],
      ['wish-label', 'Guest blessing prompt', '#reply-form label[for="reply-message"]'],
      ['reply-mode', 'Reply notice', '#reply-form [role="status"]', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-form button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#reply-edit']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '#farewell .sign-off > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .autograph'),
      ['closing-link', 'Back to beginning label', '#farewell .return-link', null, prompt]
    ])
  ];
});
