/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name date time description",
    "limits": {
      "name": 180,
      "time": 80,
      "venue": 180,
      "description": 2000,
      "dress": 500
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['moti-jharokha'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ images, motiText, collection }) {
  return [
      ...motiText('opening', [['wax-seal-initials', 'Wax-seal initials', '#open-invitation .monogram', 'couple.crestInitials', { pickPointerEvents: true, replaceContents: true }]]),
      ...motiText('couple', [
        ['cover-blessing', 'First-page blessing', '.invitation-copy .blessing', 'invite.blessing'],
        ['cover-first-name', 'First name', '#invitation-title > span:first-of-type', 'couple.bride'],
        ['cover-separator', 'Name separator', '#invitation-title > i'],
        ['cover-second-name', 'Second name', '#invitation-title > span:last-of-type', 'couple.groom'],
        ['cover-date', 'Cover date wording', '.invitation-copy .wedding-date', 'copy.coverDateLabel'],
        ['cover-venue', 'Cover venue wording', '.invitation-copy .venue-name', 'copy.coverVenueLabel'],
        ['cover-city', 'Cover city wording', '.invitation-copy .venue-city', 'copy.coverCityLabel']
      ]),
      ...motiText('invite', [
        ['invitation-heading', 'Invitation heading', '[data-moti-bind="invite.heading"]', 'invite.heading'],
        ['invitation-message', 'Invitation message', '[data-moti-bind="invite.text"]', 'invite.text'],
        ['invitation-bride-label', "Bride's family label", '[data-moti-bind="invite.brideLabel"]', 'invite.brideLabel'],
        ['invitation-bride-family', "Bride's parents", '[data-moti-bind="invite.brideFamily"]', 'invite.brideFamily'],
        ['invitation-groom-label', "Groom's family label", '[data-moti-bind="invite.groomLabel"]', 'invite.groomLabel'],
        ['invitation-groom-family', "Groom's parents", '[data-moti-bind="invite.groomFamily"]', 'invite.groomFamily']
      ]),
      ...motiText('date', [
        ['countdown-heading', 'Countdown title', '#countdown-heading', 'date.heading'],
        ['countdown-note', 'Countdown note', '.countdown-note', 'date.note'],
        ...['days', 'hours', 'minutes', 'seconds'].flatMap((unit, index) => [
          ['countdown-' + unit + '-value', 'Countdown number: ' + unit, '[data-countdown-unit="' + unit + '"]', null, { nativeText: true }],
          ['countdown-' + unit + '-label', 'Countdown label: ' + unit, '.countdown-item:nth-child(' + (index + 1) + ') > span:last-child']
        ])
      ]),
      ...motiText('story', [
        ['portrait-heading', 'Portrait heading', '.portrait-heading', 'story.heading'],
        ['portrait-note', 'Portrait note', '.portrait-copy', 'story.text'],
        ['portrait-closing', 'Portrait closing line', '.portrait-ending', 'story.ending'],
        ['portrait-instruction', 'Scratch instruction', '#scratch-instruction', 'story.instruction'],
        ['portrait-reveal', 'Reveal button', '.scratch-button', 'story.revealLabel']
      ]),
      { id: 'portrait-photo', section: 'story', label: 'Portrait photograph', selector: '.scratch-portrait',
        kind: 'image', sourcePath: ['photos', 0, 'src'], singlePhotoSource: true },
      { id: 'portrait-caption', section: 'story', label: 'Portrait caption', selector: '.portrait-caption',
        kind: 'text', sourcePath: ['photos', 0, 'caption'], whenPresent: true, presencePath: ['photos', 0, 'src'], sourcePresenceOnly: true, maxLength: 500 },
      { id: 'portrait-initials', section: 'story', label: 'Portrait initials', selector: '.scratch-initials',
        kind: 'text', sourcePath: ['story', 'initials'], whenPresent: true, presencePath: ['photos', 0, 'src'], sourcePresenceOnly: true, pickPointerEvents: true },
      ...motiText('venue', [
        ['location-heading', 'Location title', '#location-heading', 'venue.heading'],
        ['venue-name', 'Venue name', '#venue .invitation-shell > h3', 'venue.name'],
        ['venue-city', 'Venue city', '#venue .location-address:not(.location-street)', 'venue.city'],
        ['venue-address', 'Venue address', '.location-street', 'venue.address'],
        ['venue-note', 'Venue note', '.location-note', 'venue.note'],
        ['venue-caption', 'Venue illustration caption', '.location-caption', 'venue.illustrationCaption'],
        ['venue-directions', 'Venue directions button', '#venue a.invitation-button', 'venue.directionsLabel']
      ]),
      ...images('venue', [['venue-art', 'Venue illustration or photograph', '.location-art img']]),
      ...motiText('events', [
        ['celebrations-heading', 'Celebrations title', '#day-heading', 'copy.eventsHeading'],
        ['celebrations-intro', 'Celebrations introduction', '.day-note', 'copy.eventsIntro']
      ]),
      ...motiText('dress', [
        ['dress-heading', 'Dress code title', '#dress-heading', 'dress.heading'],
        ['dress-subtitle', 'Attire subtitle', '.dress-note', 'dress.subtitle'],
        ['dress-wording', 'Attire guidance', '.dress-copy', 'dress.text'],
        ['dress-initials', 'Dress code seal initials', '.dress-seal > span', 'dress.initials']
      ]),
      ...images('dress', [['dress-art', 'Attire illustration', '.dress-art']]),
      ...motiText('transport', [
        ['transport-heading', 'Transportation title', '#transport-heading', 'transport.heading'],
        ['transport-arrival', 'Arrival by air or train', '.transport-copy > p:first-of-type', 'transport.arrival'],
        ['transport-departures', 'Travel to the venue', '.transport-copy > p:nth-of-type(2)', 'transport.departures'],
        ['transport-link', 'Transportation link wording', '#transportation a.invitation-button', 'transport.linkLabel']
      ]),
      ...images('transport', [['transport-art', 'Transportation artwork', '.transport-art']]),
      ...motiText('stay', [
        ['stay-heading', 'Accommodation title', '#stay-heading', 'stay.heading'],
        ['stay-intro', 'Accommodation introduction', '#where-to-stay .invitation-shell > p', 'stay.intro']
      ]),
      ...collection('stay', 'stay', 'Recommended stay', 6, position => '.stay-grid > .stay-card:nth-child(' + position + ')', [
        ['name', 'name', ' > h3', 'text', 'name'],
        ['area', 'area or proximity', ' .stay-details p', 'text', 'area'],
        ['address', 'address', ' .stay-details address', 'text', 'address'],
        ['note', 'note', ' .stay-description', 'text', 'note'],
        ['link', 'button wording', ' a.invitation-button', 'text', 'linkLabel']
      ], ['stay', 'items']),
      ...motiText('gift', [
        ['gift-heading', 'Gift title', '#gift-heading', 'gift.heading'],
        ['gift-intro', 'Gift introduction', '.gift-card > p', 'gift.intro'],
        ['gift-button', 'Gift note button', '.gift-details summary', 'gift.label'],
        ['gift-note', 'Gift note', '.gift-details p', 'gift.note']
      ]),
      ...motiText('rsvp', [
        ['rsvp-heading', 'RSVP title', '#rsvp-heading', 'rsvp.heading'],
        ['rsvp-intro', 'RSVP invitation', '.rsvp-intro [data-moti-bind="rsvp.subtext"]', 'rsvp.subtext'],
        ['rsvp-deadline', 'RSVP deadline display', '.rsvp-intro time', null, { nativeText: true }],
        ['rsvp-envelope', 'Open RSVP wording', '[data-rsvp-open-label]', 'rsvp.openLabel', { colorRole: 'accent' }],
        ['rsvp-close', 'Close RSVP wording', '[data-rsvp-close-label]', 'rsvp.closeLabel', { colorRole: 'accent' }],
        ['rsvp-send', 'Send RSVP wording', '.rsvp-submit', 'rsvp.submitLabel', { colorRole: 'accent' }]
      ]),
      ...motiText('closing', [
        ['closing-seal', 'Closing seal initials', '.closing-seal > span', 'closing.initials'],
        ['closing-note', 'Closing message', '.closing-message', 'closing.line'],
        ['closing-salutation', 'Closing salutation', '.closing-with-love', 'closing.salutation'],
        ['closing-signature', 'Closing signature', '.invitation-signature', 'closing.signature'],
        ['closing-date', 'Closing date display', '#closing time', null, { nativeText: true }]
      ])
    ];
});
