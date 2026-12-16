/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name doorLabel date time venue description dress calendarLabel mapLabel photo",
    "overrides": {
      "doorLabel": {
        "label": "Closed celebration scroll name"
      },
      "time": {
        "inputType": "time"
      },
      "photo": {
        "label": "Celebration scroll illustration"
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
  else (root.EverafterTemplatePresentations ||= Object.create(null))['gulistan'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ images, nativeText, nameInput, dateInput, derivedText, photoLayers }) {
  const gulistanText = nativeText('gulistan');
  return [
      ...gulistanText('opening', [
        ['opening-eyebrow', 'Wording above the opening names', '.opening-brand > .eyebrow'],
        ['opening-bride', "Bride's name at the opening", null, 'couple.bride', nameInput],
        ['opening-separator', 'Opening name separator', null, null, { maxLength: 12 }],
        ['opening-groom', "Groom's name at the opening", null, 'couple.groom', nameInput],
        ['opening-cue', 'Wording above the brass leaf instruction', '#opening-instruction > p'],
        ['opening-instruction', 'Brass leaf opening instruction', '#opening-instruction > span'],
        ['opening-skip', 'Skip opening button label', '#skip-opening'],
        ['opening-keyboard-skip', 'Keyboard skip link label', '.skip-link']
      ]),
      ...images('opening', [
        ['opening-still', 'Closed garden folio artwork', '[data-gulistan-art="opening-poster"]'],
        ['opening-portrait', 'Portrait beside the opening names', '.opening-portrait > img'],
        ['opening-gesture-art', 'Brass leaf gesture illustration', '.pull-hand > img']
      ]),
      ...gulistanText('couple', [
        ['cover-invocation', 'Arabic invocation on the first page', '.hero-arabic'],
        ['cover-eyebrow', 'Wording above the first-page names', '.hero-kicker'],
        ['cover-bride', "Bride's name on the first page", null, 'couple.bride', nameInput],
        ['cover-separator', 'First-page name separator', null, null, { maxLength: 12 }],
        ['cover-groom', "Groom's name on the first page", null, 'couple.groom', nameInput],
        ['cover-date', 'Wedding date on the first page', '.hero-date > strong', 'couple.date', dateInput],
        ['cover-date-month', 'Month and year on the first page', null, null, derivedText],
        ['cover-date-place', 'Weekday and city on the first page', null, 'venue.city', { maxLength: 180 }],
        ['cover-explore', 'First-page invitation link label', '#discover > span']
      ]),
      ...images('couple', [
        ['cover-art', 'First-page garden portrait', '.hero-art'],
        ['cover-explore-art', 'First-page swipe gesture illustration', '#discover > img'],
        ['garden-bough', 'Garden olive branches', '[data-gulistan-art="garden-bough"]'],
        ['garden-tree', 'Garden trees', '[data-gulistan-art="garden-tree"]'],
        ['garden-firefly', 'Evening garden fireflies', '[data-gulistan-art="garden-firefly"]'],
        ['garden-petals', 'Garden petals', '[data-gulistan-art="garden-petals"]'],
        ['garden-birds', 'Garden bird wing sequence', '[data-gulistan-art="garden-birds"]'],
        ['garden-butterfly', 'Garden butterflies', '[data-gulistan-art="garden-butterfly"]'],
        ['garden-lantern', 'Hanging garden lanterns', '[data-gulistan-art="garden-lantern"]']
      ]),
      ...gulistanText('invite', [
        ['letter-blessing', 'Family invitation blessing', '.letter > .eyebrow', 'invite.blessing', { maxLength: 240 }],
        ['letter-heading-first', 'Family invitation heading first line'],
        ['letter-heading-emphasis', 'Family invitation heading second line', '#invitation-title > em'],
        ['letter-message', 'Family invitation wording', '.letter > .invite-line', 'invite.text', { maxLength: 2000 }],
        ['letter-bride', "Bride's name on the family letter", null, 'couple.bride', nameInput],
        ['letter-bride-surname', "Bride's surname on the family letter", null, 'invite.brideSurname', nameInput],
        ['letter-bride-label', "Bride's family label", '.families > div:first-child > .family-role'],
        ['letter-bride-family', "Bride's family names", '.families > div:first-child > p:last-child', 'invite.brideFamily', { maxLength: 240 }],
        ['letter-groom', "Groom's name on the family letter", null, 'couple.groom', nameInput],
        ['letter-groom-surname', "Groom's surname on the family letter", null, 'invite.groomSurname', nameInput],
        ['letter-groom-label', "Groom's family label", '.families > div:last-child > .family-role'],
        ['letter-groom-family', "Groom's family names", '.families > div:last-child > p:last-child', 'invite.groomFamily', { maxLength: 240 }],
        ['letter-dua', 'Family closing blessing', '.letter > .dua']
      ]),
      ...images('invite', [
        ['letter-wall', 'Garden wall behind the family letter', '#invitation .garden-wall img'],
        ['letter-paper', 'Family letter stationery', '[data-gulistan-art="letter-paper"]'],
        ['letter-fold-upper', 'Paper on the upper family letter fold', '.letter .leaf-top .leaf-paper'],
        ['letter-fold-upper-branch', 'Olive branch on the upper family letter fold', '.letter .leaf-top .leaf-botanical'],
        ['letter-fold-lower', 'Paper on the lower family letter fold', '.letter .leaf-bottom .leaf-paper'],
        ['letter-fold-lower-branch', 'Olive branch on the lower family letter fold', '.letter .leaf-bottom .leaf-botanical']
      ]),
      ...gulistanText('story', [
        ['promise-eyebrow', 'Wording above the promise', '#promise .section-heading > .eyebrow'],
        ['promise-heading', 'Promise heading', '#promise-title', 'story.heading', { maxLength: 180 }],
        ['promise-heading-emphasis', 'Promise heading emphasis styling', '#promise-title em', null, derivedText],
        ['promise-bride-name', "Bride's name beside her promise", '.promise-words > p:first-child > span:first-child', 'couple.bride', nameInput],
        ['promise-bride-vow', "Bride's promise wording"],
        ['promise-separator', 'Promise name separator', '.promise-words > i', null, { maxLength: 12 }],
        ['promise-groom-name', "Groom's name beside his promise", '.promise-words > p:last-child > span:first-child', 'couple.groom', nameInput],
        ['promise-groom-vow', "Groom's promise wording"],
        ['promise-wording', 'Promise wording', '[data-gulistan-bind="story.text"]', 'story.text', { maxLength: 4000 }],
        ['promise-ending', 'Promise closing line', null, 'story.ending', { maxLength: 500 }]
      ]),
      ...images('story', [['promise-photo', 'Promise photograph', '.promise-photo > img']]),
      ...gulistanText('date', [
        ['date-eyebrow', 'Wording above the date reveal', '#our-date .section-heading > .eyebrow'],
        ['date-heading-first', 'Date reveal heading first line'],
        ['date-heading-emphasis', 'Date reveal heading second line', '#date-title em'],
        ['date-instruction', 'Frosted paper date reveal instruction', '#date-instruction'],
        ['date-gesture-caption', 'Date rubbing gesture label', '#rub-hint > span'],
        ['date-month', 'Wedding month on the date card', '#date-writing > span', null, derivedText],
        ['date-day', 'Wedding day on the date card', '#date-writing > strong', 'couple.date', dateInput],
        ['date-year', 'Wedding year on the date card', null, null, derivedText],
        ['date-city', 'Weekday and city on the date card', '#date-writing small', null, derivedText],
        ['date-reveal-button', 'Date reveal button label', '#reveal-date'],
        ['date-wish', 'Wording below the revealed date', '#date-after > p'],
        ['date-calendar', 'Save wedding date button label', '#date-after [data-calendar]'],
        ...[['days', 'Days'], ['hours', 'Hours'], ['minutes', 'Minutes']].flatMap(([id, label]) => [
          ['countdown-' + id + '-value', label + ' countdown value', '#' + id, null, derivedText],
          ['countdown-' + id + '-label', label + ' countdown label', '#' + id + ' + span']
        ]),
        ['countdown-first-separator', 'Countdown separator before hours', '.countdown > i:first-of-type', null, { maxLength: 12 }],
        ['countdown-second-separator', 'Countdown separator before minutes', '.countdown > i:last-of-type', null, { maxLength: 12 }]
      ]),
      ...images('date', [
        ['date-paper', 'Paper underneath the revealed wedding date', '[data-gulistan-art="date-paper"]'],
        ['date-frost', 'Frosted vellum on the closed date', '[data-gulistan-art="date-frost"]'],
        ['date-gesture-art', 'Date rubbing gesture illustration', '#rub-hint > img']
      ]),
      ...gulistanText('events', [
        ['celebrations-eyebrow', 'Celebrations month and city styling', '#celebrations .section-heading > .eyebrow', null, derivedText],
        ['celebrations-heading-first', 'Celebrations heading first line'],
        ['celebrations-heading-emphasis', 'Celebrations heading second line', '#celebrations-title em'],
        ['celebrations-intro', 'Celebrations introduction', '.celebrations-intro'],
        ['celebrations-gesture', 'Celebrate scroll instruction', '.celebrations-gesture > span'],
        ['celebrations-ending', 'Celebrations closing line', '.celebrations-signoff']
      ]),
      ...images('events', [
        ['celebrations-wall', 'Garden backdrop behind the celebrations', '[data-gulistan-art="celebrations-wall"]'],
        ['celebrations-gesture-art', 'Celebrations scroll gesture illustration', '.celebrations-gesture > img']
      ]),
      ...['Mehndi', 'Nikah', 'Walima'].flatMap(label => {
        const id = label.toLowerCase();
        const scene = '[data-ceremony="' + id + '"]';
        return [
          ...gulistanText('events', [['event-' + id + '-open-cue', label + ' closed scroll instruction', scene + ' .scroll-open-cue > span']]),
          ...images('events', [
            ['event-' + id + '-paper', label + ' scroll paper', scene + ' .scroll-paper'],
            ['event-' + id + '-roller-top', label + ' top brass roller', scene + ' .scroll-roller-top > img'],
            ['event-' + id + '-roller-bottom', label + ' bottom brass roller', scene + ' .scroll-roller-bottom > img'],
            ['event-' + id + '-bough', label + ' branch beside the scroll', scene + ' .ceremony-bough'],
            ['event-' + id + '-gesture', label + ' unroll gesture illustration', scene + ' .scroll-open-cue > img']
          ])
        ].map(slot => ({ ...slot, match: 'all' }));
      }),
      ...gulistanText('photos', [
        ['gallery-eyebrow', 'Wording above the postcards', '#memories .section-heading > .eyebrow'],
        ['gallery-heading-first', 'Postcards heading first line'],
        ['gallery-heading-emphasis', 'Postcards heading second line', '#memories-title em'],
        ['gallery-gesture', 'Postcard swipe and enlarge instruction', '#gallery-gesture > span'],
        ['gallery-keyboard', 'Postcard keyboard instruction', '#gallery-keyboard'],
        ['gallery-dialog-caption', 'Enlarged postcard caption styling', '#photo-caption', null, derivedText]
      ]),
      ...images('photos', [
        ['gallery-wall', 'Garden wall behind the postcards', '#memories .garden-wall img'],
        ['gallery-back-one', 'Photograph on the first back postcard', '.back-one > img'],
        ['gallery-back-two', 'Photograph on the second back postcard', '.back-two > img'],
        ['gallery-gesture-art', 'Postcard swipe gesture illustration', '#gallery-gesture > img']
      ]),
      ...photoLayers('gulistan', 3, { image: '', caption: '', captionAttribute: 'gulistan-caption' }),
      ...gulistanText('venue', [
        ['venue-eyebrow', 'Wording above the venue name', '.venue-title > .eyebrow'],
        ['venue-name', 'Venue name', '#venue-title', 'venue.name', { maxLength: 180, colorRole: 'heading' }],
        ['venue-name-emphasis', 'Venue name emphasis styling', '#venue-title em', null, derivedText],
        ['venue-city', 'Venue city', null, 'venue.city', { maxLength: 180 }],
        ['venue-address', 'Venue address', null, 'venue.address', { maxLength: 500 }],
        ['venue-note', 'Note about the venue', null, 'venue.note', { maxLength: 2000 }],
        ['arrival-heading-first', 'Arrival note heading first line'],
        ['arrival-heading-emphasis', 'Arrival note heading second line', '.arrival-note h3 em'],
        ['venue-arrival-note', 'Arrival details wording', null, 'details.arrival', { maxLength: 2000 }],
        ['venue-directions', 'Venue directions link label', '.arrival-note > .outline-button'],
        ['venue-family-heading', 'Family welcome heading', '[data-gulistan-detail="family"] > h3'],
        ['venue-family-note', 'Family welcome wording', '[data-gulistan-detail="family"] > p', null, { maxLength: 2000 }],
        ['venue-stay-heading', 'Nearby accommodation heading', '[data-gulistan-detail="stay"] > h3'],
        ['venue-stay-note', 'Nearby accommodation wording', '[data-gulistan-detail="stay"] > p', 'details.stay', { maxLength: 2000 }],
        ['venue-gift-heading', 'Gifts and blessings heading', '[data-gulistan-detail="gifts"] > h3'],
        ['venue-gift-note', 'Gifts and blessings wording', '[data-gulistan-detail="gifts"] > p', 'details.gifts', { maxLength: 2000 }]
      ]),
      ...images('venue', [
        ['venue-photo', 'Garden venue photograph', '.venue-image > .photographic-world > img'],
        ['venue-arrival-art', 'Garden backdrop behind the arrival note', '[data-gulistan-art="arrival-art"]']
      ]),
      ...gulistanText('details', [
        ['attire-eyebrow', 'Wording above the dress code', '#attire .section-heading > .eyebrow'],
        ['attire-heading-first', 'Dress code heading first line'],
        ['attire-heading-emphasis', 'Dress code heading second line', '#attire-title em'],
        ['attire-intro', 'Guest guide introduction', '#attire .section-heading > p:not(.eyebrow)'],
        ['attire-guidance', 'Dress code guidance', '.attire-note', 'details.attire', { maxLength: 2000 }],
        ['guest-guide-dress', 'Guest guide dress code heading'],
        ['guest-guide-venue', 'Guest guide venue heading'],
        ['guest-guide-arrival', 'Guest guide arrival heading'],
        ['attire-palette', 'Caption below the Guest guide artwork', '#attire .ea-guest-ornament-caption'],
        ['attire-gesture', 'Dress notes introduction', '.attire-gesture', null, { retired: true }],
        ...[['Mehndi', 3], ['Nikah', 2], ['Walima', 3]].flatMap(([label, swatches]) => {
          const id = label.toLowerCase();
          return [
            ['attire-' + id + '-name', label + ' attire card title', '#attire-' + id + '-toggle .attire-occasion', null, { ...derivedText, retired: true }],
            ['attire-' + id + '-dress', label + ' attire card guidance', '#attire-' + id + '-toggle .attire-colours', null, { ...derivedText, retired: true }],
            ['attire-' + id + '-date', label + ' attire card date and time', '#attire-' + id + ' .attire-when', null, { ...derivedText, retired: true }],
            ['attire-' + id + '-note', label + ' attire card note', '#attire-' + id + ' p:last-child', null, { maxLength: 500, retired: true }],
            ...Array.from({ length: swatches }, (_, index) => [
              'attire-' + id + '-swatch-' + (index + 1), label + ' palette swatch ' + (index + 1),
              '#attire-' + id + '-toggle .palette > i:nth-child(' + (index + 1) + ')', null, { nativeText: true, colorOnly: true, retired: true }
            ])
          ];
        })
      ]),
      ...images('details', [
        ['attire-wardrobe', 'Guest guide scene artwork', '.wardrobe > img'],
        ['guide-foreground', 'Guest guide foreground ornament', '#attire .ea-guest-guide-accent:not(.ea-guest-guide-accent--far)'],
        ['guide-lantern', 'Guest guide hanging ornament', '#attire .ea-guest-guide-accent--far']
      ]),
      ...gulistanText('rsvp', [
        ['rsvp-eyebrow', 'Wording above the guest reply', '#reply .section-heading > .eyebrow'],
        ['rsvp-heading', 'Guest reply heading', '#reply-title', 'rsvp.heading', { maxLength: 180 }],
        ['rsvp-heading-emphasis', 'Guest reply heading emphasis styling', '#reply-title em', null, derivedText],
        ['rsvp-intro', 'Guest reply introduction', '#reply .section-heading > p:last-child', 'rsvp.subtext', { maxLength: 1000 }],
        ['rsvp-deadline', 'Guest reply deadline', null, 'rsvp.deadline', dateInput],
        ['rsvp-guest-name', 'Guest name field label', 'label[for="guest-name"]'],
        ['rsvp-attendance', 'Attendance question', '#reply-form > fieldset:not([id]) > legend'],
        ['rsvp-yes', 'Accept invitation label', '#reply-form input[value="yes"] + span'],
        ['rsvp-no', 'Decline invitation label', '#reply-form input[value="no"] + span'],
        ['rsvp-guest-count', 'Guest count field label', 'label[for="guest-count"]'],
        ['rsvp-guest-note', 'Guest note field label', 'label[for="guest-note"]'],
        ['rsvp-ceremonies', 'Celebration attendance question', '#reply-events > legend'],
        ['rsvp-submit', 'Send reply button label', '#reply-form button[type="submit"]'],
        ['rsvp-delivery', 'Reply delivery note styling', '.preview-notice', null, derivedText]
      ]),
      ...images('rsvp', [['rsvp-paper', 'Frosted paper behind the guest reply', '[data-gulistan-art="reply-paper"]']]),
      ...gulistanText('closing', [
        ['closing-salutation', 'Farewell salutation', '#with-love > div > .eyebrow'],
        ['closing-bride', "Bride's name on the farewell", null, 'couple.bride', nameInput],
        ['closing-separator', 'Farewell name separator', null, null, { maxLength: 12 }],
        ['closing-groom', "Groom's name on the farewell", null, 'couple.groom', nameInput],
        ['closing-line', 'Farewell wording', '.farewell-copy', 'closing.line', { maxLength: 500 }],
        ['closing-date', 'Wedding date on the farewell', '.farewell-date', 'couple.date', dateInput],
        ['closing-replay', 'Farewell replay button label', '#with-love .replay'],
        ['contents-eyebrow', 'Wording above the invitation guide', '#guide > .eyebrow'],
        ['contents-bride', "Bride's name in the invitation guide", null, 'couple.bride', nameInput],
        ['contents-separator', 'Invitation guide name separator', null, null, { maxLength: 12 }],
        ['contents-groom', "Groom's name in the invitation guide", null, 'couple.groom', nameInput],
        ...[
          ['opening', 'First chapter', 'beginning'], ['family', 'Family chapter', 'invitation'],
          ['promise', 'Promise chapter', 'promise'], ['date', 'Wedding date', 'our-date'],
          ['photos', 'Postcards chapter', 'memories'], ['venue', 'Venue chapter', 'venue'],
          ['attire', 'Dress code chapter', 'attire'], ['reply', 'Guest reply chapter', 'reply']
        ].map(([id, label, target]) => ['contents-' + id, label + ' link label', '#guide a[href="#' + target + '"]']),
        ['contents-replay', 'Invitation guide replay button label', '#guide .guide-options > .replay'],
        ['contents-sound', 'Sound toggle label styling', '#guide #sound', null, derivedText],
        ['contents-gentle', 'Gentle motion control label', '#guide .guide-options > label > span']
      ])
    ];
});
