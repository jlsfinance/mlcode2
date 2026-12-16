/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name eventLabel date time venue description dress calendarLabel mapLabel photo",
    "overrides": {
      "eventLabel": {
        "label": "Wording above the celebration"
      },
      "time": {
        "inputType": "time"
      },
      "photo": {
        "label": "Celebration artwork"
      }
    },
    "limits": {
      "name": 180,
      "time": 5,
      "venue": 180,
      "description": 2000,
      "dress": 500,
      "date": 10
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['samaa'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ images, nativeText, nameInput, dateInput, derivedText, photoLayers, attireLayers }) {
  const samaaText = nativeText('samaa');
  return [
      ...samaaText('opening', [
        ['opening-kicker', 'Wording above the pearl', '.cover-kicker'],
        ['opening-bride', "Bride's name in the doorway", '.door-names > span:first-of-type', 'couple.bride', nameInput],
        ['opening-groom', "Groom's name in the doorway", '.door-names > span:last-of-type', 'couple.groom', nameInput],
        ['opening-name-separator', 'Doorway name separator', '.door-names > i', null, { maxLength: 12 }],
        ['opening-bride-initial', "Bride's initial on the pearl", '.clasp-monogram [data-samaa-bind="initial.bride"]', null, derivedText],
        ['opening-monogram-separator', 'Pearl initials separator', '.clasp-monogram > span[aria-hidden]', null, { maxLength: 12 }],
        ['opening-groom-initial', "Groom's initial on the pearl", '.clasp-monogram [data-samaa-bind="initial.groom"]', null, derivedText],
        ['opening-instruction', 'Pearl opening instruction', '#opening-gesture'],
        ['opening-family-note', 'Family note below the pearl', '.cover-love'],
        ['opening-skip', 'Skip opening label', '#skip-opening']
      ]),
      ...images('opening', [
        ['opening-door-left', 'Left rosewood door artwork', '.door-left .door-front > img'],
        ['opening-door-right', 'Right rosewood door artwork', '.door-right .door-front > img'],
        ['opening-stone-frame', 'Carved doorway frame', '.stone-frame'],
        ['opening-portrait', 'Portrait in the doorway', '.arch-portrait > img'],
        ['opening-floral-left', 'Left doorway flowers', '.portal-flower.left'],
        ['opening-floral-right', 'Right doorway flowers', '.portal-flower.right']
      ]),
      ...samaaText('couple', [
        ['cover-arabic-blessing', 'Arabic blessing on the first page', '.hero-words > .arabic'],
        ['cover-family-blessing', 'Family blessing on the first page', '.hero-words > .eyebrow'],
        ['cover-bride', "Bride's name on the first page", '.couple-names > span:first-of-type', 'couple.bride', nameInput],
        ['cover-groom', "Groom's name on the first page", '.couple-names > span:last-of-type', 'couple.groom', nameInput],
        ['cover-name-separator', 'First-page name separator', '.couple-names > i', null, { maxLength: 12 }],
        ['cover-date', 'Wedding date on the first page', '.hero-date > p:first-of-type', 'couple.date', dateInput],
        ['cover-city', 'City on the first page', '.hero-date > .place', 'venue.city', { maxLength: 180 }]
      ]),
      ...images('couple', [
        ['cover-courtyard', 'First-page courtyard artwork', '.garden-plane > img'],
        ['cover-couple-art', 'First-page foreground couple artwork', '.hero-couple > img'],
        ['cover-branch-left', 'Left courtyard flowers', '.branch-left'],
        ['cover-branch-right', 'Right courtyard flowers', '.branch-right']
      ]),
      ...samaaText('invite', [
        ['letter-kicker', 'Wording above the family letter', '.letter-stage > .chapter-kicker'],
        ['letter-arabic-blessing', 'Arabic blessing on the family letter', '.family-copy > .arabic'],
        ['letter-blessing', 'Family letter blessing', null, 'invite.blessing', { maxLength: 240 }],
        ['letter-bride-name', "Bride's name on the family letter", null, 'couple.bride', nameInput],
        ['letter-groom-name', "Groom's name on the family letter", null, 'couple.groom', nameInput],
        ['letter-name-separator', 'Family letter name separator', '#letter-heading > i', null, { maxLength: 12 }],
        ['letter-bride-label', "Bride's family label"],
        ['letter-groom-label', "Groom's family label"],
        ['letter-bride-family', "Bride's family names", null, 'invite.brideFamily', { maxLength: 240 }],
        ['letter-groom-family', "Groom's family names", null, 'invite.groomFamily', { maxLength: 240 }],
        ['letter-message', 'Family invitation wording', null, 'invite.text', { maxLength: 2000 }],
        ['letter-date', 'Wedding date on the family letter', '.letter-day', 'couple.date', dateInput],
        ['letter-venue-name', 'Venue name on the family letter', null, 'venue.name', { maxLength: 180 }],
        ['letter-venue-city', 'City on the family letter', null, 'venue.city', { maxLength: 180 }],
        ['letter-fold-wording', 'Wording on the paper fold', '.fold-decoration'],
        ['letter-fold-monogram', 'Monogram on the paper fold', '.fold-seal', null, derivedText],
        ['letter-caption', 'Wording below the family letter', '.letter-stage > .scene-caption']
      ]),
      ...images('invite', [
        ['letter-artwork', 'Family letter stationery', '.family-paper > .paper-art'],
        ['letter-floral-left', 'Left family letter flowers', '.letter-branch.left'],
        ['letter-floral-right', 'Right family letter flowers', '.letter-branch.right']
      ]),
      ...samaaText('story', [
        ['promise-kicker', 'Wording above the promise', '.promise-copy > .eyebrow'],
        ['promise-heading', 'Promise heading', '#promise-heading', 'story.heading', { maxLength: 180 }],
        ['promise-translation', 'Promise translation', '.promise-translation'],
        ['promise-note', 'Promise wording', null, 'story.text', { maxLength: 4000 }],
        ['promise-ending', 'Promise closing line', '[data-samaa-bind="story.ending"]', 'story.ending', { maxLength: 500 }],
        ['promise-bride-name', "Bride's name in the vow scene", '.bride-whisper > span, .nikah-vow-bride > span', 'couple.bride', { ...nameInput, match: 'all' }],
        ['promise-groom-name', "Groom's name in the vow scene", '.groom-whisper > span, .nikah-vow-groom > span', 'couple.groom', { ...nameInput, match: 'all' }],
        ['promise-bride-vow', "Bride's vow", '.bride-whisper > p, .nikah-vow-bride > p', null, { match: 'all' }],
        ['promise-groom-vow', "Groom's vow", '.groom-whisper > p, .nikah-vow-groom > p', null, { match: 'all' }]
      ]),
      ...images('story', [
        ['promise-pavilion', 'Promise pavilion artwork', '.promise-illustration > .vow-world'],
        ['promise-bride-portrait', "Bride's vow scene artwork", '.nikah-tableau .vow-bride > img'],
        ['promise-groom-portrait', "Groom's vow scene artwork", '.nikah-tableau .vow-groom > img'],
        ['promise-jaali', 'Jasmine screen in the promise scene', '.nikah-tableau .vow-screen > img'],
        ['promise-floral-left', 'Left promise flowers', '.vow-jasmine.left'],
        ['promise-floral-right', 'Right promise flowers', '.vow-jasmine.right']
      ]),
      ...samaaText('date', [
        ['date-kicker', 'Wording above the date reveal', '#save-the-date > .chapter-kicker'],
        ['date-heading', 'Date reveal heading', '#date-heading'],
        ['date-instruction', 'Date reveal instruction'],
        ['date-medallion-heading', 'Wording above the date in the medallion', '.medallion-inner > .eyebrow'],
        ['date-month', 'Wedding month in the medallion', '.date-month', null, derivedText],
        ['date-number', 'Wedding day in the medallion', '.date-number', 'couple.date', dateInput],
        ['date-year', 'Wedding year in the medallion', '.date-year', null, derivedText],
        ['date-weekday', 'Weekday and city in the medallion', '.date-weekday', null, derivedText],
        ['date-foil-message', 'Wording on the scratch foil'],
        ['date-foil-gesture', 'Gesture label on the scratch foil', '.scratch-label'],
        ['date-celebration-title', 'Revealed date celebration heading', '.celebration-title'],
        ['date-celebration-copy', 'Revealed date celebration wording'],
        ['date-reveal-button', 'Reveal date button label', '#reveal-date'],
        ['date-celebrate-again', 'Repeat celebration button label', '#celebrate-again'],
        ['date-calendar', 'Keep the date button label', '#save-the-date [data-calendar]'],
        ...[['days', 'Days'], ['hours', 'Hours'], ['minutes', 'Minutes']].flatMap(([id, label]) => [
          ['countdown-' + id + '-value', label + ' countdown value', '#' + id, null, derivedText],
          ['countdown-' + id + '-label', label + ' countdown label', '#' + id + ' + span']
        ])
      ]),
      ...images('date', [['date-floral-art', 'Flowers by the date reveal', '.date-floral']]),
      ...samaaText('events', [
        ['celebrations-kicker', 'Wording above the celebrations', '.celebration-intro > .chapter-kicker'],
        ['celebrations-heading', 'Celebrations heading', '.celebration-intro > h2'],
        ['celebrations-intro', 'Celebrations introduction']
      ]),
      ...images('events', [
        ['mehndi-scroll-left', 'Left artwork on the Mehndi scroll', '[data-samaa-ceremony="mehndi"] .rod-left img'],
        ['mehndi-scroll-right', 'Right artwork on the Mehndi scroll', '[data-samaa-ceremony="mehndi"] .rod-right img'],
        ['nikah-bride-art', "Bride's artwork in the Nikah celebration", '[data-samaa-ceremony="nikah"] .vow-bride img'],
        ['nikah-groom-art', "Groom's artwork in the Nikah celebration", '[data-samaa-ceremony="nikah"] .vow-groom img'],
        ['nikah-screen-art', 'Jasmine screen in the Nikah celebration', '[data-samaa-ceremony="nikah"] .vow-screen img']
      ]).map(slot => ({ ...slot, whenPresent: true })),
      ...samaaText('photos', [
        ['gallery-kicker', 'Wording above the photographs', '#little-moments > .chapter-kicker'],
        ['gallery-heading', 'Photograph gallery heading', '#memories-heading'],
        ['gallery-intro', 'Photograph gallery introduction', '#little-moments > p:not(.chapter-kicker)'],
        ['gallery-photo-instruction', 'Enlarge photograph instruction', '.photo-tap-label'],
        ['gallery-previous', 'Previous photograph button label', '#photo-previous'],
        ['gallery-next', 'Next photograph button label', '#photo-next']
      ]),
      ...photoLayers('samaa', 3),
      ...samaaText('venue', [
        ['venue-kicker', 'Wording above the venue', '.venue-copy > .chapter-kicker'],
        ['venue-heading', 'Venue heading', '#venue-heading'],
        ['venue-name', 'Venue name', '.venue-copy > h3', 'venue.name', { maxLength: 180 }],
        ['venue-address', 'Venue address', '[data-samaa-bind="venue.address"]', 'venue.address', { maxLength: 500 }],
        ['venue-note', 'Note about the venue', null, 'venue.note', { maxLength: 2000 }],
        ['venue-directions', 'Venue directions button label', '.venue-copy > .outline-button'],
        ['venue-arrival-heading', 'Arrival details heading', '[data-samaa-detail="arrival"] > h3'],
        ['venue-arrival-note', 'Arrival details wording', '[data-samaa-detail="arrival"] > p', 'details.arrival', { maxLength: 2000 }],
        ['venue-stay-heading', 'Nearby accommodation heading', '[data-samaa-detail="stay"] > h3'],
        ['venue-stay-note', 'Nearby accommodation wording', '[data-samaa-detail="stay"] > p', 'details.stay', { maxLength: 2000 }],
        ['venue-gift-heading', 'Gifts and blessings heading', '[data-samaa-detail="gifts"] > h3'],
        ['venue-gift-note', 'Gifts and blessings wording', '[data-samaa-detail="gifts"] > p', 'details.gifts', { maxLength: 2000 }]
      ]),
      ...images('venue', [['venue-image', 'Venue photograph', '.venue-picture > img']]),
      ...samaaText('details', [
        ['attire-kicker', 'Wording above the attire chapter', '.style-kicker'],
        ['attire-title-first', 'Attire heading first line'],
        ['attire-title-second', 'Attire heading second line'],
        ['attire-intro', 'Attire introduction'],
        ['attire-guidance', 'Attire guidance', '.samaa-attire-guidance', 'details.attire', { maxLength: 2000 }],
        ['attire-interaction', 'Dress notes introduction', '.style-guidance', null, { retired: true }],
        ['attire-ending', 'Attire closing note']
      ]),
      ...attireLayers('samaa'),
      ...images('details', [
        ['attire-image', 'Guest guide scene artwork', '.style-wardrobe > img'],
        ['attire-flowers-near', 'Guest guide foreground ornament', '.style-bough:not(.far)'],
        ['attire-flowers-far', 'Guest guide hanging ornament', '.style-bough.far']
      ]),
      ...samaaText('rsvp', [
        ['rsvp-kicker', 'Wording above the guest reply', '#rsvp > .chapter-kicker'],
        ['rsvp-heading', 'Guest reply heading', '#rsvp-heading', 'rsvp.heading', { maxLength: 180 }],
        ['rsvp-intro', 'Guest reply introduction', '#rsvp-heading + p', 'rsvp.subtext', { maxLength: 1000 }],
        ['rsvp-deadline', 'Guest reply deadline', '.samaa-rsvp-deadline', 'rsvp.deadline', dateInput],
        ['rsvp-guest-name', 'Guest name field label', 'label[for="guest-name"]'],
        ['rsvp-attendance-question', 'Attendance question', '#reply-form > fieldset:not([id]) > legend'],
        ['rsvp-attend-yes', 'Accept invitation label', '#reply-form input[value="yes"] + span'],
        ['rsvp-attend-no', 'Decline invitation label', '#reply-form input[value="no"] + span'],
        ['rsvp-guest-count', 'Guest count field label', 'label[for="guest-count"]'],
        ['rsvp-guest-note', 'Guest note field label', 'label[for="guest-note"]'],
        ['rsvp-ceremonies', 'Celebration attendance question', '#reply-events > legend'],
        ['rsvp-submit', 'Send reply button label', '#reply-form button[type="submit"]'],
        ['rsvp-delivery-note', 'Reply delivery note', '#reply-form > .reply-note', null, derivedText]
      ]),
      ...images('rsvp', [['rsvp-flowers', 'Flowers by the guest reply', '.rsvp-branch']]),
      ...samaaText('closing', [
        ['closing-salutation', 'Farewell salutation', '.farewell > p:first-of-type'],
        ['closing-names', 'Names on the farewell', '.farewell-names', null, derivedText],
        ['closing-message', 'Farewell wording', null, 'closing.line', { maxLength: 500 }],
        ['closing-date', 'Wedding date and city on the farewell', '.farewell-date', null, derivedText],
        ['closing-replay', 'Replay opening button label', '.farewell > .replay-trigger'],
        ['contents-kicker', 'Wording above the contents', '#contents-dialog > .chapter-kicker'],
        ['contents-names', 'Names in the contents', '.contents-names', null, derivedText]
      ])
    ];
});
