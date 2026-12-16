/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name doorLabel date time venue description dress calendarLabel mapLabel photo",
    "overrides": {
      "time": {
        "inputType": "time"
      },
      "photo": {
        "label": "Celebration arch illustration"
      }
    },
    "limits": {
      "name": 180,
      "time": 5,
      "venue": 180,
      "description": 2000,
      "dress": 500,
      "doorLabel": 180,
      "date": 10
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['noor-mahal'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ images, nativeText, nameInput, dateInput, derivedText, photoLayers, attireLayers, attireNotes }) {
  const noorText = nativeText('noor');
  return [
      ...noorText('opening', [
        ['opening-eyebrow', 'Wording above the opening names', '.opening-brand > .eyebrow'],
        ['opening-bride', "Bride's name at the opening", null, 'couple.bride', nameInput],
        ['opening-separator', 'Opening name separator', null, null, { maxLength: 12 }],
        ['opening-groom', "Groom's name at the opening", null, 'couple.groom', nameInput],
        ['opening-cue', 'Wording above the pearl gesture', '#opening-cue > p'],
        ['opening-instruction', 'Pearl seal turning instruction', '#opening-cue > span'],
        ['opening-skip', 'Skip opening button label', '#skip-opening'],
        ['opening-keyboard-skip', 'Keyboard skip opening link label', '.skip-link']
      ]),
      ...images('opening', [
        ['opening-still', 'Closed pearl seal opening artwork', '#opening-poster'],
        ['opening-portrait', 'Portrait beside the opening names', '.opening-portrait > img'],
        ['opening-gesture-art', 'Turning gesture illustration', '.turn-hand > img']
      ]),
      ...noorText('couple', [
        ['cover-invocation', 'Arabic invocation on the first page', '.hero-heading > .arabic'],
        ['cover-eyebrow', 'Wording above the first-page names', '.hero-heading > .eyebrow'],
        ['cover-bride', "Bride's name on the first page", '.hero-names > span:first-of-type', 'couple.bride', nameInput],
        ['cover-name-separator', 'First-page name separator', '.hero-names > i', null, { maxLength: 12 }],
        ['cover-groom', "Groom's name on the first page", '.hero-names > span:last-of-type', 'couple.groom', nameInput],
        ['cover-date', 'Wedding date on the first page', null, 'couple.date', dateInput],
        ['cover-dateline-separator', 'Date and city separator', null, null, { maxLength: 12 }],
        ['cover-city', 'City on the first page', null, 'venue.city', { maxLength: 180 }],
        ['cover-explore', 'Explore invitation link label', '.scroll-cue > span']
      ]),
      ...images('couple', [
        ['hero-art', 'First-page palace portrait', '.hero-art'],
        ['cover-explore-art', 'Explore invitation gesture illustration', '.scroll-cue > img']
      ]),
      ...noorText('invite', [
        ['letter-blessing', 'Family letter blessing', '#invitation-heading', 'invite.blessing', { maxLength: 240, colorRole: 'heading' }],
        ['letter-blessing-emphasis', 'Family blessing emphasis styling', null, null, derivedText],
        ['letter-message', 'Family invitation wording', '.invitation-copy', 'invite.text', { maxLength: 2000 }],
        ['letter-bride', "Bride's name on the family letter", null, 'couple.bride', nameInput],
        ['letter-bride-surname', "Bride's surname on the family letter", null, 'invite.brideSurname', nameInput],
        ['letter-bride-label', "Bride's family label"],
        ['letter-bride-family', "Bride's family names", null, 'invite.brideFamily', { maxLength: 240 }],
        ['letter-groom', "Groom's name on the family letter", null, 'couple.groom', nameInput],
        ['letter-groom-surname', "Groom's surname on the family letter", null, 'invite.groomSurname', nameInput],
        ['letter-groom-label', "Groom's family label"],
        ['letter-groom-family', "Groom's family names", null, 'invite.groomFamily', { maxLength: 240 }],
        ['letter-dua', 'Family closing blessing', '.invitation-dua']
      ]),
      ...images('invite', [
        ['letter-backdrop', 'Courtyard behind the family letter', '#invitation .scene-wall img'],
        ['letter-paper', 'Ivory arch family stationery', '[data-noor-art="letter-paper"]']
      ]),
      ...noorText('story', [
        ['promise-eyebrow', 'Wording above the promise', '.vows-heading > .eyebrow'],
        ['promise-heading', 'Promise heading', '#promise-heading', 'story.heading', { maxLength: 180 }],
        ['promise-heading-emphasis', 'Promise heading emphasis styling', null, null, derivedText],
        ['promise-wording', 'Promise wording', null, 'story.text', { maxLength: 4000 }],
        ['promise-ending', 'Promise closing line', null, 'story.ending', { maxLength: 500 }],
        ['promise-bride-name', "Bride's name beside her promise", '.vow-whispers > p:first-of-type > span:first-child', 'couple.bride', nameInput],
        ['promise-bride-vow', "Bride's promise wording"],
        ['promise-joiner', 'Promise name separator', '.vow-whispers > i', null, { maxLength: 12 }],
        ['promise-groom-name', "Groom's name beside his promise", '.vow-whispers > p:last-of-type > span:first-child', 'couple.groom', nameInput],
        ['promise-groom-vow', "Groom's promise wording"]
      ]),
      ...images('story', [['promise-art', 'Illustrated Nikah promise', '.vows-art']]),
      ...noorText('date', [
        ['date-eyebrow', 'Wording above the date reveal', '#date .section-heading > .eyebrow'],
        ['date-heading-first', 'Date reveal heading first line'],
        ['date-heading-second', 'Date reveal heading emphasis'],
        ['date-instruction', 'Date ribbon instruction', '#date-instruction'],
        ['date-month', 'Wedding month on the date card', '.date-writing > .date-month', null, derivedText],
        ['date-day', 'Wedding day on the date card', '.date-writing > strong', 'couple.date', dateInput],
        ['date-year', 'Wedding year on the date card', '.date-writing > .date-year', null, derivedText],
        ['date-place', 'Weekday and city on the date card', '.date-writing > .date-weekday', null, derivedText],
        ['date-reveal-button', 'Date reveal button label', '#reveal-date'],
        ['date-celebration-wish', 'Revealed date celebration wording', '.date-wish'],
        ['date-calendar', 'Save wedding date button label', '#date-after [data-calendar]'],
        ...[['days', 'Days'], ['hours', 'Hours'], ['minutes', 'Minutes']].flatMap(([id, label]) => [
          ['countdown-' + id + '-value', label + ' countdown value', '#' + id, null, derivedText],
          ['countdown-' + id + '-label', label + ' countdown label', '#' + id + ' + span']
        ]),
        ['countdown-first-separator', 'Countdown separator before hours', '.countdown > i:first-of-type', null, { maxLength: 12 }],
        ['countdown-second-separator', 'Countdown separator before minutes', '.countdown > i:last-of-type', null, { maxLength: 12 }]
      ]),
      ...images('date', [
        ['date-backdrop', 'Palace backdrop behind the date card', '[data-noor-art="date-backdrop"]'],
        ['date-card-paper', 'Ivory date card stationery', '[data-noor-art="date-writing"]'],
        ['date-left-cloth', 'Left silk leaf of the date card', '[data-noor-art="date-leaf-left"]'],
        ['date-right-cloth', 'Right silk leaf of the date card', '[data-noor-art="date-leaf-right"]'],
        ['date-ribbon', 'Date card ribbon', '.date-ribbon > img'],
        ['date-pearl', 'Pearl that unties the date ribbon', '#date-pearl > img'],
        ['date-gesture-art', 'Date reveal gesture illustration', '.date-hand > img']
      ]),
      ...noorText('events', [
        ['celebrations-eyebrow', 'Celebrations month and city styling', '#celebrations .section-heading > .eyebrow', null, derivedText],
        ['celebrations-heading-first', 'Celebrations heading first line'],
        ['celebrations-heading-second', 'Celebrations heading second line'],
        ['celebrations-instruction', 'Scroll to reveal celebration instruction', '.palace-gesture > span'],
        ['celebrations-signoff', 'Celebrations closing wording', '.palace-signoff'],
        ...['Mehndi', 'Nikah', 'Walima'].map(label => {
          const id = label.toLowerCase();
          return ['event-' + id + '-opening-instruction', label + ' door opening instruction',
            '[data-noor-ceremony="' + id + '"] .palace-open-cue > span'];
        })
      ]),
      ...images('events', [
        ['celebrations-backdrop', 'Courtyard behind the celebrations', '#celebrations .scene-wall img'],
        ['celebrations-gesture-art', 'Celebration scroll gesture illustration', '.palace-gesture > img'],
        ...['Mehndi', 'Nikah', 'Walima'].flatMap(label => {
          const id = label.toLowerCase();
          const scene = '[data-noor-ceremony="' + id + '"]';
          return [
            ['event-' + id + '-paper', label + ' arch stationery', scene + ' .ceremony-paper'],
            ['event-' + id + '-door-backing', label + ' shutter arch mask', scene + ' [data-noor-art="door-backing"]'],
            ['event-' + id + '-left-shutter', label + ' left shutter artwork', scene + ' .door-left > img'],
            ['event-' + id + '-right-shutter', label + ' right shutter artwork', scene + ' .door-right > img'],
            ['event-' + id + '-lantern', label + ' palace lantern', scene + ' .jharokha-lantern > img'],
            ['event-' + id + '-flowers', label + ' palace flowers', scene + ' .jharokha-bough'],
            ['event-' + id + '-gesture-art', label + ' door opening gesture illustration', scene + ' .palace-open-cue > img']
          ];
        })
      ]),
      ...noorText('photos', [
        ['photos-eyebrow', 'Wording above the photographs', '#moments .section-heading > .eyebrow'],
        ['photos-heading-first', 'Photograph gallery heading first line'],
        ['photos-heading-second', 'Photograph gallery heading second line'],
        ['photos-gesture', 'Photograph interaction instruction', '.photo-hint'],
        ['photos-dialog-caption', 'Enlarged photograph caption styling', '#photo-caption', null, derivedText]
      ]),
      ...images('photos', [
        ['photos-backdrop', 'Courtyard behind the photograph', '#moments .scene-wall img'],
        ['photos-mat', 'Ivory mat behind the gallery photographs', '[data-noor-art="gallery-mat"]']
      ]),
      ...photoLayers('noor', 3, { image: '', caption: '', captionAttribute: 'noor-caption' }),
      ...noorText('venue', [
        ['venue-eyebrow', 'Wording above the venue', '.venue-title > .eyebrow'],
        ['venue-name', 'Venue name', '#venue-heading', 'venue.name', { maxLength: 180, colorRole: 'heading' }],
        ['venue-name-emphasis', 'Venue name emphasis styling', null, null, derivedText],
        ['venue-city', 'Venue city', null, 'venue.city', { maxLength: 180 }],
        ['venue-address', 'Venue address', null, 'venue.address', { maxLength: 500 }],
        ['venue-note', 'Note about the venue', null, 'venue.note', { maxLength: 2000 }],
        ['venue-arrival-heading-first', 'Arrival note heading first line'],
        ['venue-arrival-heading-second', 'Arrival note heading second line'],
        ['venue-arrival-note', 'Arrival details wording', null, 'details.arrival', { maxLength: 2000 }],
        ['venue-directions', 'Venue directions link label', '.arrival-note > .outline-button'],
        ['venue-family-heading', 'Family welcome heading', '[data-noor-detail="family"] > h3'],
        ['venue-family-note', 'Family welcome wording', '[data-noor-detail="family"] > p', null, { maxLength: 2000 }],
        ['venue-stay-heading', 'Nearby accommodation heading', '[data-noor-detail="stay"] > h3'],
        ['venue-stay-note', 'Nearby accommodation wording', '[data-noor-detail="stay"] > p', 'details.stay', { maxLength: 2000 }],
        ['venue-gift-heading', 'Gifts and blessings heading', '[data-noor-detail="gifts"] > h3'],
        ['venue-gift-note', 'Gifts and blessings wording', '[data-noor-detail="gifts"] > p', 'details.gifts', { maxLength: 2000 }]
      ]),
      ...images('venue', [
        ['venue-photo', 'Venue photograph', '.venue-view > img'],
        ['venue-arrival-art', 'Palace backdrop behind the arrival note', '[data-noor-art="arrival-note"]']
      ]),
      ...noorText('details', [
        ['attire-eyebrow', 'Wording above the attire chapter', '.style-kicker'],
        ['attire-heading-first', 'Attire heading first line'],
        ['attire-heading-second', 'Attire heading second line'],
        ['attire-intro', 'Attire introduction'],
        ['attire-guidance', 'Attire guidance', '[data-noor-bind="details.attire"]', 'details.attire', { maxLength: 2000 }],
        ['guest-guide-arrival', 'Guest guide arrival heading'],
        ['attire-instruction', 'Dress notes introduction', '.style-guidance', null, { retired: true }],
        ['attire-ending', 'Attire closing note']
      ]),
      ...attireLayers('noor'),
      ...attireNotes('noor'),
      ...images('details', [
        ['attire-wardrobe', 'Guest guide scene artwork', '.style-wardrobe > img'],
        ['attire-near-flowers', 'Guest guide foreground ornament', '.style-bough:not(.far)'],
        ['attire-far-flowers', 'Guest guide hanging ornament', '.style-bough.far']
      ]),
      ...noorText('rsvp', [
        ['rsvp-eyebrow', 'Wording above the guest reply', '#reply .section-heading > .eyebrow'],
        ['rsvp-heading', 'Guest reply heading', '#reply-heading', 'rsvp.heading', { maxLength: 180 }],
        ['rsvp-heading-emphasis', 'Guest reply heading emphasis styling', null, null, derivedText],
        ['rsvp-intro', 'Guest reply introduction', null, 'rsvp.subtext', { maxLength: 1000 }],
        ['rsvp-deadline', 'Guest reply deadline', null, 'rsvp.deadline', dateInput],
        ['rsvp-guest-name', 'Guest name field label', 'label[for="guest-name"]'],
        ['rsvp-attend-heading', 'Attendance question', '#reply-form > fieldset:not([id]) > legend'],
        ['rsvp-attend-yes', 'Accept invitation label', '#reply-form input[value="yes"] + span'],
        ['rsvp-attend-no', 'Decline invitation label', '#reply-form input[value="no"] + span'],
        ['rsvp-guest-count', 'Guest count field label', 'label[for="guest-count"]'],
        ['rsvp-guest-note', 'Guest note field label', 'label[for="guest-note"]'],
        ['rsvp-ceremonies', 'Celebration attendance question', '#reply-events > legend'],
        ['rsvp-submit', 'Send reply button label', '#reply-form button[type="submit"]'],
        ['rsvp-delivery-note', 'Reply delivery note', '#reply-form > .preview-notice', null, derivedText]
      ]),
      ...images('rsvp', [['rsvp-backdrop', 'Courtyard behind the reply chapter', '#reply .scene-wall img']]),
      ...noorText('closing', [
        ['closing-salutation', 'Farewell salutation', '#with-love > div > .eyebrow'],
        ['closing-bride', "Bride's name on the farewell", null, 'couple.bride', nameInput],
        ['closing-separator', 'Farewell name separator', null, null, { maxLength: 12 }],
        ['closing-groom', "Groom's name on the farewell", null, 'couple.groom', nameInput],
        ['closing-line', 'Farewell wording', '.farewell-copy', 'closing.line', { maxLength: 500 }],
        ['closing-date', 'Wedding date on the farewell', '.farewell-date', 'couple.date', dateInput],
        ['closing-replay', 'Farewell replay opening button label', '#with-love .replay'],
        ['contents-eyebrow', 'Wording above the contents', '#contents > .eyebrow'],
        ['contents-bride', "Bride's name in the contents", null, 'couple.bride', nameInput],
        ['contents-separator', 'Contents name separator', null, null, { maxLength: 12 }],
        ['contents-groom', "Groom's name in the contents", null, 'couple.groom', nameInput],
        ['contents-opening', 'First chapter link label', '#contents a[href="#welcome"]'],
        ['contents-family', 'Family chapter link label', '#contents a[href="#invitation"]'],
        ['contents-promise', 'Promise chapter link label', '#contents a[href="#promise"]'],
        ['contents-date', 'Wedding date link label', '#contents a[href="#date"]'],
        ['contents-events', 'Celebrations chapter link label', '#contents a[href="#celebrations"]'],
        ['contents-photos', 'Photograph gallery link label', '#contents a[href="#moments"]'],
        ['contents-venue', 'Venue chapter link label', '#contents a[href="#venue"]'],
        ['contents-attire', 'Attire chapter link label', '#contents a[href="#attire"]'],
        ['contents-reply', 'Guest reply chapter link label', '#contents a[href="#reply"]'],
        ['contents-closing', 'Farewell chapter link label', '#contents a[href="#with-love"]'],
        ['contents-replay', 'Contents replay opening button label', '#contents .menu-options > .replay'],
        ['contents-sound', 'Sound toggle label styling', '#contents #sound', null, derivedText],
        ['contents-gentle', 'Gentle motion control label', '#contents .menu-options > label']
      ])
    ];
});
