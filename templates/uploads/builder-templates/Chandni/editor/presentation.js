/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name tabLabel eventLabel date eventMonth eventWeekday time eventTimePeriod venue description dress calendarLabel mapLabel photo",
    "overrides": {
      "eventLabel": {
        "label": "Wording above the celebration"
      },
      "time": {
        "inputType": "time"
      },
      "description": {
        "label": "Celebration image caption"
      },
      "photo": {
        "label": "Celebration illustration"
      }
    },
    "limits": {
      "name": 180,
      "time": 5,
      "venue": 180,
      "description": 2000,
      "dress": 500,
      "tabLabel": 180,
      "date": 10
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['chandni'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ images, nativeText, nameInput, dateInput, derivedText, photoLayers, attireLayers, attireNotes }) {
  const chandniText = nativeText('chandni');
  return [
      ...chandniText('opening', [
        ['opening-eyebrow', 'Wording above the opening portrait', '.cover-eyebrow'],
        ['opening-bride', "Bride's name on the lantern opening", null, 'couple.bride', nameInput],
        ['opening-separator', 'Lantern opening name separator', null, null, { maxLength: 12 }],
        ['opening-groom', "Groom's name on the lantern opening", null, 'couple.groom', nameInput],
        ['opening-date', 'Wedding date on the lantern opening', '.cover-date', 'couple.date', dateInput],
        ['opening-gesture', 'Lantern pull instruction', '#opening-instruction > p'],
        ['opening-alternative', 'Lantern tap or click instruction', '#opening-instruction > span'],
        ['opening-skip', 'Skip opening button label', '#skip-opening'],
        ['opening-keyboard-skip', 'Keyboard skip opening link label', '.skip-link']
      ]),
      ...images('opening', [
        ['opening-silk', 'Sapphire curtain material', '#curtain-texture'],
        ['opening-portrait', 'Opening portrait', '.cover-portrait'],
        ['opening-valance', 'Sapphire silk valance', '.silk-valance'],
        ['opening-lantern', 'Blue-glass lantern', '#pull-lantern > img'],
        ['opening-gesture-art', 'Lantern gesture illustration', '.opening-coach > img']
      ]),
      ...chandniText('couple', [
        ['hero-invocation', 'Arabic invocation on the first page', '.hero-reading > .invocation'],
        ['hero-eyebrow', 'Wording above the first-page portrait', '.hero-eyebrow'],
        ['hero-bride', "Bride's name on the first page", '.hero-names > span:first-of-type', 'couple.bride', nameInput],
        ['hero-separator', 'First-page name separator', '.hero-names > i', null, { maxLength: 12 }],
        ['hero-groom', "Groom's name on the first page", '.hero-names > span:last-of-type', 'couple.groom', nameInput],
        ['hero-line', 'First-page message', '.hero-line'],
        ['hero-date', 'Wedding date on the first page', '.hero-date > p', 'couple.date', dateInput],
        ['hero-city', 'City on the first page', '.hero-date > span', 'venue.city', { maxLength: 180 }],
        ['hero-explore', 'Explore invitation prompt', '.explore > span']
      ]),
      ...images('couple', [
        ['hero-garden', 'Moonlit garden background', '.hero-world > img'],
        ['hero-portrait', 'Portrait on the first page', '.hero-portrait > img'],
        ['hero-left-flowers', 'First-page left flowers', '.hero-flower.flower-left'],
        ['hero-right-flowers', 'First-page right flowers', '.hero-flower.flower-right'],
        ['hero-explore-art', 'First-page swipe illustration', '.explore > img']
      ]),
      ...chandniText('invite', [
        ['family-eyebrow', 'Wording above the family keepsake', '.family-stage > .chapter-label'],
        ['book-cover-title', 'Book cover heading', '.book-cover-words > p'],
        ['book-cover-bride', "Bride's name on the book cover", '.book-cover-words b:first-of-type', 'couple.bride', nameInput],
        ['book-cover-separator', 'Book cover name separator', '.book-cover-words i', null, { maxLength: 12 }],
        ['book-cover-groom', "Groom's name on the book cover", '.book-cover-words b:last-of-type', 'couple.groom', nameInput],
        ['family-invocation', 'Arabic invocation inside the book', '.family-copy > .invocation'],
        ['family-blessing', 'Family invitation blessing', null, 'invite.blessing', { maxLength: 240 }],
        ['family-bride-name', "Bride's name inside the book", null, 'couple.bride', nameInput],
        ['family-separator', 'Name separator inside the book', '#family-heading > i', null, { maxLength: 12 }],
        ['family-groom-name', "Groom's name inside the book", null, 'couple.groom', nameInput],
        ['family-bride-label', "Bride's family label"],
        ['family-bride-family', "Bride's family names", null, 'invite.brideFamily', { maxLength: 240 }],
        ['family-groom-label', "Groom's family label"],
        ['family-groom-family', "Groom's family names", null, 'invite.groomFamily', { maxLength: 240 }],
        ['family-message', 'Family invitation wording', null, 'invite.text', { maxLength: 2000 }],
        ['family-date', 'Wedding date inside the book', '.family-day', 'couple.date', dateInput],
        ['family-venue-name', 'Venue name inside the book', null, 'venue.name', { maxLength: 180 }],
        ['family-venue-city', 'Venue city inside the book', null, 'venue.city', { maxLength: 180 }],
        ['family-caption', 'Wording below the family keepsake', '.family-caption > .reveal-line > .reveal-ink']
      ]),
      ...images('invite', [
        ['book-cover-art', 'Silk book cover artwork', '.cover-front > img'],
        ['book-stationery', 'Pearl stationery inside the book', '.book-paper > img'],
        ['family-flowers', 'Flowers beside the family book', '.family-flower']
      ]),
      ...chandniText('story', [
        ['promise-eyebrow', 'Wording above the promise', '.promise-words > .eyebrow > .reveal-line > .reveal-ink'],
        ['promise-heading', 'Promise heading', '#promise-heading', 'story.heading', { maxLength: 180 }],
        ['promise-translation', 'Promise translation', '.promise-words > .translation > .reveal-line > .reveal-ink'],
        ['promise-note', 'Promise wording', null, 'story.text', { maxLength: 4000 }],
        ['promise-ending', 'Promise closing line', null, 'story.ending', { maxLength: 500 }],
        ['promise-bride-name', "Bride's name beside her promise", '[data-voice="0"] > span:first-child', 'couple.bride', nameInput],
        ['promise-bride-vow', "Bride's promise wording"],
        ['promise-groom-name', "Groom's name beside his promise", '[data-voice="1"] > span:first-child', 'couple.groom', nameInput],
        ['promise-groom-vow', "Groom's promise wording"]
      ]),
      ...images('story', [['promise-art', 'Moonlit promise illustration', '.promise-world > img']]),
      ...chandniText('date', [
        ['date-eyebrow', 'Wording above the date reveal', '#date > .eyebrow > .reveal-line > .reveal-ink'],
        ['date-heading', 'Date reveal heading', '#date-heading'],
        ['date-instruction', 'Moon slide instruction'],
        ['date-discovered', 'Discovered wedding date', null, null, derivedText],
        ['date-discovered-note', 'Wording below the discovered date'],
        ['date-paper-eyebrow', 'Wording inside the date case', '.date-paper > .eyebrow'],
        ['date-month', 'Wedding month inside the date case', '.date-paper > .month', null, null, derivedText],
        ['date-day', 'Wedding day inside the date case', '.date-paper > .day', 'couple.date', dateInput],
        ['date-year', 'Wedding year inside the date case', '.date-paper > .year', null, null, derivedText],
        ['date-place', 'Weekday and city inside the date case', '.date-paper > .weekday', null, null, derivedText],
        ['date-reveal-button', 'Date reveal button label', '#reveal-date'],
        ['date-revealed-heading', 'Revealed date celebration heading', '.date-wish > p'],
        ['date-revealed-message', 'Revealed date celebration wording', '.date-wish > span'],
        ['date-celebrate-again', 'Repeat celebration button label', '#celebrate-again'],
        ['date-calendar', 'Save wedding date button label', '#date [data-calendar]'],
        ...[['days', 'Days'], ['hours', 'Hours'], ['minutes', 'Minutes']].flatMap(([id, label]) => [
          ['countdown-' + id + '-value', label + ' countdown value', '#' + id, null, derivedText],
          ['countdown-' + id + '-label', label + ' countdown label', '#' + id + ' + span']
        ])
      ]),
      ...images('date', [
        ['date-moon-lid', 'Blue moon date lid', '#moon-lid > img'],
        ['date-flowers', 'Flowers beside the date case', '.date-flower'],
        ['date-gesture-art', 'Moon slide gesture illustration', '.moon-slide-cue > img']
      ]),
      ...chandniText('events', [
        ['celebrations-eyebrow', 'Wording above the celebrations', '.celebration-title > .eyebrow > .reveal-line > .reveal-ink'],
        ['celebrations-heading', 'Celebrations heading', '#celebrations-heading'],
        ['celebrations-intro', 'Celebrations introduction', '.celebration-title > p:last-of-type > .reveal-line > .reveal-ink'],
        ['celebrations-previous', 'Previous celebration button label', '#event-previous'],
        ['celebrations-next', 'Next celebration button label', '#event-next'],
        ['celebrations-position', 'Celebration position indicator', '#event-position', null, derivedText],
        ['celebrations-gesture', 'Celebration swipe instruction', '.swipe-instruction > p']
      ]),
      ...images('events', [['celebrations-gesture-art', 'Celebration swipe illustration', '.swipe-instruction > img']]),
      ...chandniText('photos', [
        ['photos-eyebrow', 'Wording above the photographs', '#moments > .eyebrow > .reveal-line > .reveal-ink'],
        ['photos-heading', 'Photograph gallery heading', '#moments-heading'],
        ['photos-intro', 'Photograph gallery introduction', '#moments > p:not(.eyebrow, .memory-hint) > .reveal-line > .reveal-ink'],
        ['photos-gesture', 'Photograph interaction instruction', '#moments > .memory-hint']
      ]),
      ...photoLayers('chandni', 3),
      ...chandniText('venue', [
        ['venue-eyebrow', 'Wording above the venue', '.venue-title > .eyebrow > .reveal-line > .reveal-ink'],
        ['venue-heading', 'Venue heading', '#venue-heading'],
        ['venue-name', 'Venue name', '.venue-name', 'venue.name', { maxLength: 180 }],
        ['venue-city', 'Venue city', '.venue-card > [data-chandni-bind="venue.city"]', 'venue.city', { maxLength: 180 }],
        ['venue-address', 'Venue address', null, 'venue.address', { maxLength: 500 }],
        ['venue-note', 'Note about the venue', null, 'venue.note', { maxLength: 2000 }],
        ['venue-directions', 'Venue directions button label', '.venue-card > .outline-button'],
        ['venue-arrival-heading', 'Arrival details heading', '[data-chandni-detail="arrival"] > h3'],
        ['venue-arrival-note', 'Arrival details wording', '[data-chandni-detail="arrival"] > p', 'details.arrival', { maxLength: 2000 }],
        ['venue-stay-heading', 'Nearby accommodation heading', '[data-chandni-detail="stay"] > h3'],
        ['venue-stay-note', 'Nearby accommodation wording', '[data-chandni-detail="stay"] > p', 'details.stay', { maxLength: 2000 }],
        ['venue-gift-heading', 'Gifts and blessings heading', '[data-chandni-detail="gifts"] > h3'],
        ['venue-gift-note', 'Gifts and blessings wording', '[data-chandni-detail="gifts"] > p', 'details.gifts', { maxLength: 2000 }]
      ]),
      ...images('venue', [['venue-photo', 'Venue photograph', '.venue-photo > img']]),
      ...chandniText('details', [
        ['attire-eyebrow', 'Wording above the attire chapter', '.style-kicker'],
        ['attire-title-first', 'Attire heading first line'],
        ['attire-title-second', 'Attire heading second line'],
        ['attire-intro', 'Attire introduction'],
        ['attire-guidance', 'Attire guidance', '[data-chandni-bind="details.attire"]', 'details.attire', { maxLength: 2000 }],
        ['attire-gesture', 'Dress notes introduction', '.style-guidance', null, { retired: true }],
        ['attire-ending', 'Attire closing note']
      ]),
      ...attireLayers('chandni'),
      ...attireNotes('chandni'),
      ...images('details', [
        ['attire-wardrobe', 'Guest guide scene artwork', '.style-wardrobe > img'],
        ['attire-near-flowers', 'Guest guide foreground ornament', '.style-bough:not(.far)'],
        ['attire-far-flowers', 'Guest guide hanging ornament', '.style-bough.far']
      ]),
      ...chandniText('rsvp', [
        ['rsvp-eyebrow', 'Wording above the guest reply', '#reply > .eyebrow > .reveal-line > .reveal-ink'],
        ['rsvp-heading', 'Guest reply heading', '#reply-heading', 'rsvp.heading', { maxLength: 180 }],
        ['rsvp-intro', 'Guest reply introduction', '#reply-heading + p', 'rsvp.subtext', { maxLength: 1000 }],
        ['rsvp-deadline', 'Guest reply deadline', null, 'rsvp.deadline', dateInput],
        ['rsvp-guest-name', 'Guest name field label', 'label[for="guest-name"]'],
        ['rsvp-attendance-question', 'Attendance question', '#reply-form > fieldset:not([id]) > legend'],
        ['rsvp-attend-yes', 'Accept invitation label', '#reply-form input[value="yes"] + span'],
        ['rsvp-attend-no', 'Decline invitation label', '#reply-form input[value="no"] + span'],
        ['rsvp-guest-count', 'Guest count field label', 'label[for="guest-count"]'],
        ['rsvp-guest-note', 'Guest note field label', 'label[for="guest-note"]'],
        ['rsvp-ceremonies', 'Celebration attendance question', '#reply-events > legend'],
        ['rsvp-submit', 'Send reply button label', '#reply-form button[type="submit"]'],
        ['rsvp-delivery-note', 'Reply delivery note', '#reply-form > .preview-note', null, derivedText]
      ]),
      ...images('rsvp', [['rsvp-flowers', 'Flowers in the reply chapter', '.reply-flower']]),
      ...chandniText('closing', [
        ['closing-salutation', 'Farewell salutation', '#with-love > p:first-of-type > .reveal-line > .reveal-ink'],
        ['closing-bride', "Bride's name on the farewell", null, 'couple.bride', nameInput],
        ['closing-separator', 'Farewell name separator', null, null, { maxLength: 12 }],
        ['closing-groom', "Groom's name on the farewell", null, 'couple.groom', nameInput],
        ['closing-message', 'Farewell wording', null, 'closing.line', { maxLength: 500 }],
        ['closing-date', 'Wedding date and city on the farewell', '.footer-date', null, derivedText],
        ['closing-replay', 'Replay opening button label', '#with-love > .replay'],
        ['sound-toggle', 'Sound button label styling', '.sound-label', null, derivedText],
        ['contents-button', 'Open contents button label', '#contents-open > span:last-child'],
        ['contents-eyebrow', 'Wording above the contents', '#contents > .eyebrow'],
        ['contents-names', 'Names in the contents', '#contents > .contents-names', null, derivedText],
        ['contents-opening', 'Opening chapter link label', '#contents a[href="#welcome"]'],
        ['contents-invitation', 'Family chapter link label', '#contents a[href="#family"]'],
        ['contents-promise', 'Promise chapter link label', '#contents a[href="#promise"]'],
        ['contents-date', 'Wedding date link label', '#contents a[href="#date"]'],
        ['contents-events', 'Celebrations chapter link label', '#contents a[href="#celebrations"]'],
        ['contents-photos', 'Photograph gallery link label', '#contents a[href="#moments"]'],
        ['contents-venue', 'Venue link label', '#contents a[href="#venue"]'],
        ['contents-attire', 'Attire chapter link label', '#contents a[href="#attire"]'],
        ['contents-rsvp', 'Guest reply link label', '#contents a[href="#reply"]'],
        ['contents-replay', 'Contents replay opening label', '#contents .contents-options > .replay'],
        ['contents-gentle', 'Gentle motion control label', '#contents .contents-options > label']
      ])
    ];
});
