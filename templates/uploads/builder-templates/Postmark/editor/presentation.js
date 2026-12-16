/* The envelope has its own wording. Keep names and the date inside the postcard. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['postmark'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('postmark');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-title', 'Envelope title', '#wish', null, action],
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['card-message', 'Postcard message', '#message', null, { maxLength: 48 }],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['linen', 'Tabletop backdrop', '#linen', artwork],
      ['card-coast', 'Postcard illustration', '#coast', artwork],
      ['card-portrait', 'Couple portrait', '#portrait', artwork]
    ]),
    ...text('couple', [
      ['cover-heading', 'Card heading', '#announcement [data-cover-label]', 'invite.coverLabel', { maxLength: 62 }],
      ['card-greeting', 'Greeting', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement .names [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement .names [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement .names [data-groom]', 'couple.groom', name],
      ['card-invite', 'Invitation wording', '#announcement [data-invite]', 'invite.text', { maxLength: 62 }],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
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
