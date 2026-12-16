/* Names share the same wording on the box and the card but retain independent styling. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['pearl-vow'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('pearl-vow');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const cutout = { ...artwork, preserveTransparency: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  const names = (key, label, root) => [
    [key + '-bride', label + ' · bride', root + ' .names [data-bride]', 'couple.bride', name],
    [key + '-join', label + ' · joining symbol', root + ' .names [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
    [key + '-groom', label + ' · groom', root + ' .names [data-groom]', 'couple.groom', name]
  ];

  return [
    ...text('opening', [
      ['cover-heading', 'Cover heading', '#case [data-cover-label]', 'invite.coverLabel', { maxLength: 62 }],
      ...names('cover', 'Cover', '#case'),
      ['cover-prompt', 'Pearl prompt', '#prompt', null, action],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['case-lid', 'Jewellery case lid', '#lid-art', cutout],
      ['case-rings', 'Open case with rings', '#rings', cutout]
    ]),
    ...text('couple', [
      ['card-greeting', 'Greeting', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ...names('card', 'Engagement card', '#announcement'),
      ['card-invite', 'Invitation wording', '#announcement [data-invite]', 'invite.text', { maxLength: 62 }],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay', null, action]
    ]),
    ...images('couple', [['card-portrait', 'Lakeside portrait', '#lake', artwork]]),
    ...text('date', [
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});
