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
  else (root.EverafterTemplatePresentations ||= Object.create(null)).resham = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('resham');
  const accent = { colorRole: 'accent' };
  const pickable = { pickPointerEvents: true };
  const timeInput = { inputType: 'time', maxLength: 5 };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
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
    ['photos', 'Wedding album', 'moments'],
    ['details', 'Guest details', 'details'],
    ['venue', 'Venue', 'venue'],
    ['rsvp', 'Guest replies', 'reply'],
    ['closing', 'Farewell', 'farewell']
  ];
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return [
    ...stageText('opening', [
      ['cover-kicker', 'Opening dedication', '#rs-cover > p'],
      ['cover-bride-initial', 'Cover · bride initial', '#rs-cover [data-initial="bride"]', 'couple.bride', nameInput],
      ['cover-initial-join', 'Cover · joining symbol', '#rs-cover [data-join]', null, accent],
      ['cover-groom-initial', 'Cover · groom initial', '#rs-cover [data-initial="groom"]', 'couple.groom', nameInput],
      ['cover-prompt', 'Ribbon prompt', '[data-pull-label]'],
      ['cover-skip', 'Skip opening label', '#rs-skip']
    ]),
    ...images('opening', [['cover-flowers', 'Sleeve flowers', '#rs-flowers', cutout]]),
    ...stageText('couple', [
      ['hero-blessing', 'Blessing', '.rs-blessing', 'invite.blessing'],
      ...names('hero', 'Portrait', '#rs-names h1'),
      ['hero-date', 'Portrait · wedding date', '.rs-date time', 'couple.date', dateInput],
      ['hero-city', 'Portrait · city', '.rs-date [data-city]', 'venue.city'],
      ['hero-continue', 'Invitation link', '.rs-enter'],
      ['hero-replay', 'Replay opening label', '#rs-replay'],
      ['guide-heading', 'Guide heading', '#rs-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#rs-guide a[href="#' + hash + '"]'
      ]),
      ['guide-replay', 'Guide replay label', '#rs-start-over']
    ]),
    ...images('couple', [['hero-photo', 'Courtyard portrait', '#rs-art', pickable]]),
    ...chapter('invite', 'Family invitation', '#rsf-heading'),
    ...images('invite', [
      ['invite-envelope', 'Family envelope', '.rsf-flap i img, .rsf-pocket b img', { ...pickable, match: 'all' }]
    ]),
    ...text('invite', [
      ['invite-salute', 'Family greeting', '.rsf-salute'],
      ['invite-intro', 'Invitation wording', '.rsf-invite [data-intro]', 'invite.text'],
      ['invite-city', 'Family · city', '.rsf-invite [data-city]', 'venue.city'],
      ['invite-connector', 'Before the ceremony name', '.rsf-invite [data-for]', 'invite.connector'],
      ['invite-ceremony', 'Ceremony name', '.rsf-invite [data-ceremony]', 'couple.ceremony'],
      ['invite-ending', 'After the ceremony name', '.rsf-invite [data-ending]', 'invite.ending'],
      ['invite-bride', 'Letter · bride', '.rsf-parents [data-bride]', 'couple.bride', nameInput],
      ['invite-groom', 'Letter · groom', '.rsf-parents [data-groom]', 'couple.groom', nameInput],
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
      ['invite-signature', 'Family sign-off', '.rsf-signoff [data-signoff]', 'invite.signoff'],
      ['invite-note', 'Family signature', '.rsf-signoff em', 'invite.note']
    ]),
    ...chapter('date', 'Wedding date', '#rsd-heading'),
    ...images('date', [['date-heart', 'Silk calendar heart', '.rsd-heart img', cutout]]),
    ...text('date', [
      ['date-month', 'Wedding month', '.rsd-month > span:first-child', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.rsd-month > span:last-child', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.rsd-week span:nth-child(' + (index + 1) + ')'
      ]),
      ['date-day', 'Day in the heart', '.rsd-wedding-day > time', 'couple.date', dateInput],
      ['date-line', 'Calendar · wedding date', '.rsd-caption time', 'couple.date', dateInput],
      ['date-divider', 'Calendar · divider', '.rsd-caption [data-separator]', null, accent],
      ['date-city', 'Calendar · city', '.rsd-caption [data-city]', 'venue.city'],
      ...['days', 'hours', 'minutes'].flatMap(unit => {
        const selector = '[data-count="' + unit + '"]';
        return [
          ['countdown-' + unit, 'Countdown · ' + unit, selector, null, derivedText],
          ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', selector + ' + small']
        ];
      }),
      ['date-save', 'Calendar download label', '.rsd-save']
    ]),
    ...chapter('events', 'Celebrations', '#rs-programme-title'),
    ...text('events', [
      ['programme-overline', 'Programme · dates and city', '.rs-programme-heading > p:first-of-type', null, derivedText],
      ['programme-note', 'Celebration note', '.rs-programme-note', 'details.programmeNote']
    ]),
    ...chapter('photos', 'Wedding album', '#rs-album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.rs-album-leaf[data-rs-photo="' + position + '"]', [
      ['image', 'image', ' img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#rs-details-title'),
    ...text('details', [
      ['guide-day-heading', 'Attire heading', '.rs-attire h3'],
      ['guide-day-dress', 'Day dress code', '.rs-attire [data-day]', 'details.attire'],
      ['guide-night-dress', 'Evening dress code', '.rs-attire [data-night]', 'details.eveningAttire'],
      ['guide-ceremony-heading', 'Ceremony guidance heading', '.rs-ceremony-note h3'],
      ['guide-arrival-lead', 'Arrival introduction', '[data-arrival-lead]', 'details.arrivalLead'],
      ['guide-arrival-time', 'Arrival time', '.rs-ceremony-note strong', 'details.arrivalTime', timeInput],
      ['guide-ceremony-note', 'Guest guidance', '[data-guidance]', 'details.stay']
    ]),
    ...images('venue', [['venue-map-art', 'Embroidered route', '.rs-route-backing img', pickable]]),
    ...text('venue', [
      ['venue-heading', 'Venue · heading', '#rs-place-title [data-lead]'],
      ['venue-city', 'Venue · city', '#rs-place-title [data-city]', 'venue.city', accent],
      ['venue-period', 'Venue · punctuation', '#rs-place-title [data-period]', null, accent],
      ['venue-date', 'Wedding date', '.rs-arrival-date', 'couple.date', dateInput],
      ['venue-time', 'Ceremony time', '[data-stop="ceremony"] time', 'couple.time', timeInput],
      ['venue-divider', 'Ceremony · divider', '[data-stop="ceremony"] [data-separator]', null, accent],
      ['venue-ceremony', 'Ceremony name', '[data-stop="ceremony"] [data-stop-label]', 'couple.ceremony'],
      ['venue-name', 'Venue name', '[data-stop="ceremony"] h3', 'venue.name'],
      ['venue-address', 'Venue address', '[data-stop="ceremony"] [data-location-address]', 'venue.address'],
      ['venue-state', 'State or region', '[data-stop="ceremony"] [data-location-state]', 'venue.state'],
      ['venue-note', 'Venue note', '[data-stop="ceremony"] [data-venue-note]', 'venue.note'],
      ['venue-map', 'Directions link', '[data-map="ceremony"]'],
      ['second-time', 'Second venue · time', '[data-stop="reception"] time', 'venue.secondTime', timeInput],
      ['second-divider', 'Second venue · divider', '[data-stop="reception"] [data-separator]', null, accent],
      ['second-label', 'Second venue · celebration', '[data-stop="reception"] [data-stop-label]', 'venue.secondLabel'],
      ['second-name', 'Second venue · name', '[data-stop="reception"] h3', 'venue.secondName'],
      ['second-address', 'Second venue · address', '[data-stop="reception"] [data-location-address]', 'venue.secondAddress'],
      ['second-note', 'Second venue · note', '[data-stop="reception"] [data-venue-note]', 'venue.secondNote'],
      ['second-map', 'Second venue · directions', '[data-map="reception"]']
    ]),
    ...stageText('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#rs-reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['reply-salute', 'Envelope dedication', '.rs-response-slip > span'],
      ...names('reply', 'Reply', '.rs-response-slip i'),
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '[data-rs-reply-editor] > fieldset > legend'],
      ['accept-label', 'Accept label', '[data-rs-reply-editor] > fieldset .rs-reply-options > label:first-child > bdi'],
      ['decline-label', 'Decline label', '[data-rs-reply-editor] > fieldset .rs-reply-options > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] span'],
      ['reply-mode', 'Reply privacy notice', '#rs-local-note', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText],
      ['reply-edit', 'Edit reply label', '[data-reply-edit]'],
      ['reply-download', 'Download reply label', '[data-rs-download-reply]']
    ]),
    ...images('closing', [['closing-flowers', 'Farewell flowers', 'img.rs-signature-flowers', { ...cutout, match: 'all' }]]),
    ...stageText('closing', [
      ['closing-line', 'Closing message', '.rs-signature-panel > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#rs-farewell-names'),
      ['closing-date', 'Farewell · wedding date', '.rs-signature-date time', 'couple.date', dateInput],
      ['closing-divider', 'Farewell · divider', '.rs-signature-date [data-separator]', null, accent],
      ['closing-city', 'Farewell · city', '.rs-signature-date [data-city]', 'venue.city']
    ])
  ];
});
