(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['phuljhari'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('phuljhari');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-title', 'Opening title', '#wish', 'invite.coverLabel', { maxLength: 32 }],
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['sparkler-message', 'Sparkler message', '#message', 'invite.text', { maxLength: 48 }],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['court', 'Lake backdrop', '#court', artwork]
    ]),
    ...text('couple', [
      ['card-greeting', 'Card heading', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement [data-groom]', 'couple.groom', name],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
    // Guests still see the portrait when the opening is switched off.
    ...images('couple', [['card-portrait', 'Couple portrait', '#portrait', artwork]]),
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
