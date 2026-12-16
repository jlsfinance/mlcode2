/* Mogra follows one source for each name, date and invitation line. Their
   appearances in the envelope, letter and closing can be styled separately. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue moreLabel address description dress tabLabel mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        tabLabel: { label: 'Outfit tab label', sourceKey: 'short' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration picture' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500, tabLabel: 40, moreLabel: 32, mapLabel: 32, calendarLabel: 32 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).mogra = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('mogra');
  // Native wording takes its limit from the form schema. Short labels have
  // to fit within the ribbon, sand or calendar artwork even on a phone.
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const pickable = { pickPointerEvents: true };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const stageText = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const names = (key, label, selector) => [
    [key + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + ' [data-join]', null, join],
    [key + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation'], ['date', 'Save the date'], ['events', 'Celebrations'],
    ['album', 'Album'], ['attire', 'Guest guide'], ['venue', 'Directions'], ['rsvp', 'RSVP']
  ];
  const notes = [['day', 'By day'], ['evening', 'After dusk'], ['footwear', 'Footwear'], ['arrival', 'Arrival']];
  return [
    ...stageText('opening', [
      ['cover-kicker', 'Envelope dedication', '#flap .address > .caps', 'invite.coverLabel'],
      ...names('cover', 'Envelope', '#flap h1'),
      ['cover-prompt', 'Ribbon prompt', '#gesture > span', null, prompt],
      ['cover-hint', 'Tap instruction', '#gesture > small', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt],
      ['blessing-invocation', 'Ganesh invocation', '#card > .dev', 'invite.invocation'],
      ['blessing-wish', 'Opening blessing', '#card > .wish', 'invite.blessing'],
      ...names('blessing', 'Blessing', '#card .names'),
      ['blessing-invitation', 'Opening invitation', '#card > .caps', 'invite.openingLine']
    ]),
    ...images('opening', [['blessing-ganesh', 'Blessing · Ganesh artwork', '#card > .deity', cutout]]),
    ...stageText('couple', [
      ['hero-tagline', 'Portrait · dedication', '#title > .caps', 'couple.tagline'],
      ...names('hero', 'Portrait', '#title .names'),
      ['hero-city', 'Portrait · city', '#title .place [data-city]', 'venue.city'],
      ['hero-state', 'Portrait · region', '#title .place [data-state]', 'venue.state'],
      ['hero-continue', 'Scroll instruction', '#home .scroll [data-scroll-label]', null, prompt],
      ...guide.map(([hash, label]) => ['guide-link-' + hash, 'Menu link · ' + label, '#menu a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#repeat']
    ]),
    ...images('couple', [['hero-photo', 'Beach portrait', '#home picture img', pickable]]),
    ...images('invite', [['invite-ganesh', 'Letter · Ganesh artwork', '#invite .deity', cutout]]),
    ...text('invite', [
      ['invite-invocation', 'Letter · Ganesh invocation', '#invite .dev', 'invite.invocation'],
      ['invite-intro', 'Invitation wording', '#invite .intro', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        return [
          ['invite-' + side, 'Letter · ' + side, '#invite [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', '#invite [data-' + side + '-surname]', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-family', label + ' · family', '#invite [data-' + side + '-family]', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#invite .divider > i', null, join],
      ['invite-note', 'Invitation closing words', '#invite .welcome', 'invite.note']
    ]),
    ...chapter('date', 'Wedding date', '#date .dateTitle h2'),
    ...stageText('date', [
      ['date-kicker', 'Date overline', '#date .dateTitle .caps'],
      ['date-brush', 'Sand reveal prompt', '#brush > span', null, prompt],
      ['date-tap', 'Date tap instruction', '#brush > small', null, prompt],
      ['date-finish', 'Finish revealing label', '#touchHint', null, prompt],
      ['date-weekday', 'Wedding weekday', '#hiddenDate > span', 'couple.date', dateInput],
      ['date-day', 'Wedding day', '#hiddenDate > strong', 'couple.date', dateInput],
      ['date-month', 'Wedding month and year', '#hiddenDate > em', 'couple.date', dateInput],
      ['date-save', 'Wedding calendar label', '#keep [data-calendar-label]', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#events header h2'),
    ...text('events', [
      ['programme-overline', 'Programme · dates and city', '#events header .caps', null, derivedText],
      ['programme-note', 'Celebration instructions', '#events header p:last-of-type']
    ]),
    ...chapter('photos', 'Album', '#album header h2'),
    ...text('photos', [
      ['album-kicker', 'Album overline', '#album header .caps', 'album.kicker'],
      ['album-previous', 'Previous photograph label', '#album [data-dir="-1"]', null, prompt],
      ['album-next', 'Next photograph label', '#album [data-dir="1"]', null, prompt],
      ['album-hint', 'Photo swipe instructions', '#album > .quiet', 'album.hint']
    ]),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-mg-photo="' + (position - 1) + '"]', [
      ['image', 'image', ' > img', 'image', 'src'],
      ['caption', 'caption', ' > span', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#guest-heading'),
    ...text('details', [
      ['details-kicker', 'Guide overline', '#attire header .caps'],
      ...notes.flatMap(([key, label]) => [
        ['guide-' + key + '-heading', label + ' · heading', '#attire [data-title="' + key + '"]', 'details.' + key + 'Label'],
        ['guide-' + key + '-note', label + ' · guidance', '#attire [data-note="' + key + '"]', 'details.' + key + 'Note']
      ]),
      ['attire-heading', 'Dress code heading', '#styles > h3'],
      ['attire-hint', 'Dress code instructions', '#styles > .palette-cue']
    ]),
    ...text('venue', [
      ['venue-area', 'Venue · neighbourhood', '#venue .caps [data-area]', 'venue.area'],
      ['venue-city', 'Venue · city', '#venue .caps [data-city]', 'venue.city'],
      ['venue-heading', 'Venue heading', '#venue .info > h2', 'venue.heading'],
      ['venue-name', 'Venue name', '#venue .info > h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .info > h3 + p', 'venue.address'],
      ['venue-map', 'Directions label', '#venue .info a.action', null, prompt],
      ['venue-note', 'Arrival note', '#venue .arrival', 'venue.note']
    ]),
    ...stageText('rsvp', [
      ['reply-kicker', 'Reply overline', '#rsvp header .caps'],
      ['rsvp-heading', 'Reply heading', '#reply-heading', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#rsvp [data-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#rsvp [data-deadline]', 'rsvp.deadline', dateInput],
      ['guest-name-label', 'Guest name label', '#reply > label.field:first-of-type > span:first-child'],
      ['attendance-label', 'Attendance question', '#reply > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply > fieldset > label:first-of-type > span'],
      ['decline-label', 'Decline label', '#reply > fieldset > label:last-of-type > span'],
      ['party-label', 'Party size label', '#coming > label.field > span'],
      ['occasion-question', 'Occasion selection prompt', '#which > legend'],
      ['wish-label', 'Guest blessing prompt', '#reply > label.field:last-of-type > span:first-child'],
      ['reply-mode', 'Reply notice', '#reply .explain', null, derivedText],
      ['reply-submit', 'Reply button', '#reply > button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#edit']
    ]),
    ...images('closing', [['closing-ganesh', 'Farewell · Ganesh artwork', '#farewell > .deity', cutout]]),
    ...stageText('closing', [
      ['closing-line', 'Closing message', '#farewell > .caps', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .names'),
      ['closing-invocation', 'Farewell · invocation', '#farewell > .dev', 'closing.invocation'],
      ['closing-replay', 'Open envelope again label', '#again']
    ])
  ];
});
