/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['save-the-date'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images }) {
  return [
      ...text('opening', [
        ['envelope-title', 'Envelope heading', '.envelope-heading'],
        ['envelope-names', 'Names on the envelope', '#sealCardCouple'],
        ['envelope-first-initial', 'First initial on the envelope seal', '.seal-first-initial'],
        ['envelope-separator', 'Envelope seal separator', '.seal-name-separator'],
        ['envelope-second-initial', 'Second initial on the envelope seal', '.seal-second-initial']
      ]),
      ...text('couple', [
        ['letter-first-name', 'First name on the letter', '#displayGroom'],
        ['letter-separator', 'Letter name separator', '#displaySep'],
        ['letter-second-name', 'Second name on the letter', '#displayBride']
      ]),
      ...text('date', [
        ['date-day', 'Day display', '#displayDay'],
        ['date-month', 'Month display', '#displayMonth'],
        ['date-year', 'Year display', '#displayYear'],
        ['calendar-heading', 'Calendar heading', '#calendarTitle'],
        ['calendar-note', 'Calendar note', '#calendarModal .modal-desc']
      ]),
      ...text('words', [
        ['letter-title', 'Title revealed on the road', '#road-title'],
        ['letter-message', 'Announcement wording display', '#displayQuote'],
        ['letter-closing', 'Closing wording display', '#displayFooter']
      ]),
      ...images('style', [
        ['headline-art', 'Save the Date lettering artwork', '#scriptImg'],
        ['road-image', 'Scenic road background', '#roadImg'],
        ['car-image', 'Journey foreground illustration', '#carImg']
      ]),
      { id: 'keepsake-image', section: 'photos', label: 'Keepsake photograph', selector: '#keepsakePhoto',
        kind: 'image', sourcePath: ['photos', 0, 'src'], whenPresent: true },
      ...text('photos', [['photo-caption', 'Keepsake caption display', '#polaroidCaption']])
    ];
});
