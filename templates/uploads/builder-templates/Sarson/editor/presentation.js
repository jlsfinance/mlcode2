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
  else (root.EverafterTemplatePresentations ||= Object.create(null)).sarson = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('sarson');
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
    [section + '-heading', label + ' · heading', heading + ' [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation', 'family'],
    ['date', 'Wedding date', 'date'],
    ['events', 'Celebrations', 'celebrations'],
    ['photos', 'Little keepsakes', 'keepsakes'],
    ['details', 'Guest details', 'details'],
    ['venue', 'Venue', 'visit'],
    ['rsvp', 'Guest replies', 'reply']
  ];
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return [
    ...stageText('opening', [
      ['cover-kicker', 'Cover · invocation', '#sa-cover-blessing'],
      ['cover-bride-initial', 'Cover · bride initial', '.sa-monogram [data-initial="bride"]', 'couple.bride', nameInput],
      ['cover-initial-join', 'Cover · joining symbol', '.sa-monogram [data-join]', null, accent],
      ['cover-groom-initial', 'Cover · groom initial', '.sa-monogram [data-initial="groom"]', 'couple.groom', nameInput],
      ['cover-date', 'Cover · wedding date', '.sa-cover-date', 'couple.date', dateInput],
      ['cover-prompt', 'Tassel prompt', '.sa-cue'],
      ['cover-skip', 'Skip opening label', '#sa-skip']
    ]),
    ...images('opening', [
      ['cover-photo', 'Phulkari cover', '#sa-cover', pickable],
      ['cover-tassel', 'Silk tassel', '#sa-pull img', cutout]
    ]),
    ...stageText('couple', [
      ['hero-invocation', 'Portrait · invocation', '#sa-names .sa-invocation'],
      ['hero-blessing', 'Blessing', '#sa-names [data-blessing]', 'invite.blessing'],
      ...names('hero', 'Portrait', '#sa-names h1'),
      ['hero-date', 'Portrait · wedding date', '.sa-date time', 'couple.date', dateInput],
      ['hero-city', 'Portrait · city', '.sa-date [data-city]', 'venue.city'],
      ['hero-continue', 'Invitation link', '.sa-enter [data-enter-label]'],
      ['hero-replay', 'Replay opening label', '#sa-replay'],
      ['guide-heading', 'Guide heading', '#sa-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#sa-directory a[href="#' + hash + '"]'
      ])
    ]),
    ...images('couple', [['hero-photo', 'Mustard field portrait', '#sa-portrait', pickable]]),
    ...chapter('invite', 'Family invitation', '#sa-family-title'),
    ...images('invite', [
      ['invite-cloth', 'Folded handkerchief', '.sa-rumal-wing img', { ...pickable, match: 'all' }],
      ['invite-flower', 'Letter · mustard sprig', '.sa-letter-flower', cutout],
      ['invite-corner', 'Letter · corner sprig', '.sa-letter-corner', cutout]
    ]),
    ...text('invite', [
      ['invite-salute', 'Family greeting', '.sa-letter-salute', 'invite.salute'],
      ['invite-intro', 'Invitation wording', '.sa-letter-invite [data-intro]', 'invite.text'],
      ['invite-city', 'Family · city', '.sa-letter-invite [data-city]', 'venue.city'],
      ['invite-ending', 'Invitation after city', '.sa-letter-invite [data-ending]', 'invite.ending'],
      ['invite-bride', 'Letter · bride', '.sa-kin [data-bride]', 'couple.bride', nameInput],
      ['invite-groom', 'Letter · groom', '.sa-kin [data-groom]', 'couple.groom', nameInput],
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
      ['invite-signature', 'Family sign-off', '.sa-letter-sign', 'invite.signoff']
    ]),
    ...chapter('date', 'Wedding date', '#sa-calendar-heading'),
    ...images('date', [['date-flower', 'Calendar · mustard sprig', '.sa-date-flower', cutout]]),
    ...text('date', [
      ['date-city', 'Calendar · city', '.sa-date-intro [data-city]', 'venue.city'],
      ['date-divider', 'Calendar · divider', '.sa-date-intro [data-separator]', null, accent],
      ['date-state', 'State or region', '.sa-date-intro [data-state]', 'venue.state'],
      ['date-month', 'Wedding month', '.sa-calendar-month [data-month]', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.sa-calendar-month [data-year]', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.sa-calendar-week abbr:nth-child(' + (index + 1) + ')'
      ]),
      ['date-day', 'Day in the heart', '.sa-calendar-days time', 'couple.date', dateInput],
      ['date-line', 'Calendar · wedding date', '.sa-calendar-hem time', 'couple.date', dateInput],
      ['date-save', 'Calendar download label', '.sa-date-download']
    ]),
    ...chapter('events', 'Celebrations', '#sa-celebrations-title'),
    ...text('events', [
      ['programme-overline', 'Programme · dates and city', '.sa-programme-heading > p:first-of-type', null, derivedText],
      ['programme-note', 'Celebration note', '.sa-programme-note', 'details.programmeNote']
    ]),
    ...chapter('photos', 'Little keepsakes', '#sa-keepsake-heading'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.sa-keepsake[data-sa-photo="' + position + '"]', [
      ['image', 'image', ' img', 'image', 'src'],
      ['label', 'label', ' > figcaption > span', 'text', 'label'],
      ['caption', 'caption', ' > figcaption > strong', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: slot.sourcePath[2] === 'label' ? 100 : 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#sg-details-title'),
    ...text('details', [
      ['guide-day-heading', 'Attire heading', '.sg-note:not(.sg-note-ceremony) h3'],
      ['guide-day-dress', 'Day dress code', '.sg-note:not(.sg-note-ceremony) [data-day]', 'details.attire'],
      ['guide-night-dress', 'Evening dress code', '.sg-note:not(.sg-note-ceremony) [data-night]', 'details.eveningAttire'],
      ['guide-ceremony-heading', 'Ceremony guidance heading', '.sg-note-ceremony h3'],
      ['guide-arrival-lead', 'Arrival introduction', '[data-arrival-lead]', 'details.arrivalLead'],
      ['guide-arrival-time', 'Arrival time', '[data-arrival-time]', 'details.arrivalTime', timeInput],
      ['guide-ceremony-note', 'Guest guidance', '[data-guidance]', 'details.stay']
    ]),
    ...images('venue', [['venue-cloth', 'Venue · embroidered cloth', '.sg-address-cloth', pickable]]),
    ...text('venue', [
      ['venue-heading', 'Venue · heading', '#sg-visit-title [data-lead]'],
      ['venue-city', 'Venue · city', '#sg-visit-title [data-city]', 'venue.city', accent],
      ['venue-period', 'Venue · punctuation', '#sg-visit-title [data-period]', null, accent],
      ['venue-date', 'Wedding date', '.sg-date-line', 'couple.date', dateInput],
      ['venue-time', 'Ceremony time', '[data-stop="ceremony"] time', 'couple.time', timeInput],
      ['venue-divider', 'Ceremony · divider', '[data-stop="ceremony"] [data-separator]', null, accent],
      ['venue-ceremony', 'Ceremony name', '[data-stop="ceremony"] [data-stop-label]', 'couple.ceremony'],
      ['venue-name', 'Venue name', '[data-stop="ceremony"] h3', 'venue.name'],
      ['venue-address', 'Venue address', '[data-stop="ceremony"] [data-location-address]', 'venue.address'],
      ['venue-note', 'Venue note', '.sg-address-note', 'venue.note'],
      ['venue-map', 'Directions link', '[data-map="ceremony"]'],
      ['second-time', 'Second venue · time', '[data-stop="reception"] time', 'venue.secondTime', timeInput],
      ['second-divider', 'Second venue · divider', '[data-stop="reception"] [data-separator]', null, accent],
      ['second-label', 'Second venue · celebration', '[data-stop="reception"] [data-stop-label]', 'venue.secondLabel'],
      ['second-name', 'Second venue · name', '[data-stop="reception"] h3', 'venue.secondName'],
      ['second-address', 'Second venue · address', '[data-stop="reception"] [data-location-address]', 'venue.secondAddress'],
      ['second-note', 'Second venue · note', '[data-stop="reception"] [data-venue-note]', 'venue.secondNote'],
      ['second-map', 'Second venue · directions', '[data-map="reception"]']
    ]),
    ...images('rsvp', [['reply-cloth', 'Reply · folded hem', '.sg-reply-pattern', pickable]]),
    ...stageText('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#sg-reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '[data-sg-editor] > fieldset > legend'],
      ['accept-label', 'Accept label', '[data-sg-editor] > fieldset .sg-options > label:first-child > bdi'],
      ['decline-label', 'Decline label', '[data-sg-editor] > fieldset .sg-options > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] span'],
      ['reply-mode', 'Reply privacy notice', '#sg-local-note', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText],
      ['reply-edit', 'Edit reply label', '[data-reply-edit]'],
      ['reply-share', 'Share reply label', '[data-sg-share]'],
      ['reply-copy', 'Copy reply label', '[data-sg-copy]'],
      ['reply-download', 'Download reply label', '[data-sg-download]']
    ]),
    ...images('closing', [['closing-cloth', 'Farewell · phulkari backdrop', '.sg-farewell-cloth', pickable]]),
    ...stageText('closing', [
      ['closing-line', 'Closing message', '.sg-signature > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#sg-signature'),
      ['closing-date', 'Farewell · wedding date', '.sg-signature-date time', 'couple.date', dateInput],
      ['closing-divider', 'Farewell · divider', '.sg-signature-date [data-separator]', null, accent],
      ['closing-city', 'Farewell · city', '.sg-signature-date [data-city]', 'venue.city']
    ])
  ];
});
