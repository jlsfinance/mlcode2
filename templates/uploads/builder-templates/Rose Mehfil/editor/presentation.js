/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name jumpLabel date eventWeekday time venue eventCity description dress calendarLabel mapLabel photo",
    "overrides": {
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
      "jumpLabel": 180,
      "date": 10
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['rose-mehfil'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ images, nativeText, nameInput, dateInput, derivedText, photoLayers, attireLayers, attireNotes }) {
  const roseText = nativeText('rose');
  return [
      ...roseText('opening', [
        ['opening-eyebrow', 'Wording above the opening names', '.opening-brand > .overline'],
        ['opening-bride', "Bride's name at the opening", null, 'couple.bride', nameInput],
        ['opening-separator', 'Opening name separator', null, null, { maxLength: 12 }],
        ['opening-groom', "Groom's name at the opening", null, 'couple.groom', nameInput],
        ['opening-bride-initial', "Bride's initial on the jaali", null, null, derivedText],
        ['opening-initial-separator', 'Jaali initials separator', null, null, { maxLength: 12 }],
        ['opening-groom-initial', "Groom's initial on the jaali", null, null, derivedText],
        ['opening-cue', 'Wording above the opening gesture', '#opening-cue > p'],
        ['opening-instruction', 'Jaali slide instruction', '#opening-cue > span'],
        ['opening-skip', 'Skip opening button label', '#skip-opening'],
        ['opening-keyboard-skip', 'Keyboard skip opening link label', '.skip-link']
      ]),
      ...images('opening', [
        ['opening-still', 'Closed jaali artwork', '#opening-poster'],
        ['opening-portrait', 'Portrait beside the opening names', '.opening-portrait > img'],
        ['opening-gesture-art', 'Jaali slide gesture illustration', '.opening-gesture > img']
      ]),
      ...roseText('couple', [
        ['cover-invocation', 'Arabic invocation on the first page', '.hero-type > .arabic'],
        ['cover-eyebrow', 'Wording above the couple names', '.hero-type > .overline'],
        ['cover-bride', "Bride's name on the first page", '.names > span:first-of-type', 'couple.bride', nameInput],
        ['cover-name-separator', 'First-page name separator', '.names > i', null, { maxLength: 12 }],
        ['cover-groom', "Groom's name on the first page", '.names > span:last-of-type', 'couple.groom', nameInput],
        ['cover-verse', 'First-page message', '.hero-verse'],
        ['cover-date', 'Wedding date on the first page', null, 'couple.date', dateInput],
        ['cover-dateline-separator', 'Date and city separator', null, null, { maxLength: 12 }],
        ['cover-city', 'City on the first page', null, 'venue.city', { maxLength: 180 }],
        ['cover-explore', 'Explore invitation link label', '.scroll-invitation > span']
      ]),
      ...images('couple', [
        ['hero-art', 'First-page rose garden portrait', '.hero-art'],
        ['cover-explore-art', 'Explore invitation gesture illustration', '.scroll-invitation > img']
      ]),
      ...roseText('invite', [
        ['letter-eyebrow', 'Wording above the family letter', '.letter-words > .overline'],
        ['letter-blessing', 'Family letter blessing', '#blessings-heading', 'invite.blessing', { maxLength: 240, colorRole: 'heading' }],
        ['letter-blessing-emphasis', 'Family blessing emphasis styling', null, null, derivedText],
        ['letter-bride', "Bride's name on the family letter", '.couple-signature > span:first-of-type', 'couple.bride', nameInput],
        ['letter-name-separator', 'Family letter name separator', '.couple-signature > i', null, { maxLength: 12 }],
        ['letter-groom', "Groom's name on the family letter", '.couple-signature > span:last-of-type', 'couple.groom', nameInput],
        ['letter-message', 'Family invitation wording', '.invitation-line', 'invite.text', { maxLength: 2000 }],
        ['letter-signoff', 'Wording above the family names', '.family-signoff > .overline'],
        ['letter-bride-label', "Bride's family label"],
        ['letter-bride-family', "Bride's family names", null, 'invite.brideFamily', { maxLength: 240 }],
        ['letter-groom-label', "Groom's family label"],
        ['letter-groom-family', "Groom's family names", null, 'invite.groomFamily', { maxLength: 240 }],
        ['letter-dua', 'Family closing blessing', '.family-dua']
      ]),
      ...images('invite', [
        ['letter-backdrop', 'Courtyard behind the family letter', '#blessings .world-window > img'],
        ['letter-paper-centre', 'Centre of the folded family letter', '[data-rose-art="letter-centre"]'],
        ['letter-paper-left', 'Left fold of the family letter', '[data-rose-art="letter-left"]'],
        ['letter-paper-right', 'Right fold of the family letter', '[data-rose-art="letter-right"]']
      ]),
      ...roseText('story', [
        ['promise-eyebrow', 'Wording above the promise', '.vows-heading > .overline'],
        ['promise-heading', 'Promise heading', '#vows-heading', 'story.heading', { maxLength: 180 }],
        ['promise-wording', 'Promise wording', '.vows-heading > .serif', 'story.text', { maxLength: 4000 }],
        ['promise-ending', 'Promise closing line', null, 'story.ending', { maxLength: 500 }],
        ['promise-bride-name', "Bride's name beside her promise", '.vow-whispers > p:first-of-type > span:first-child', 'couple.bride', nameInput],
        ['promise-bride-vow', "Bride's promise wording"],
        ['promise-joiner', 'Promise name separator', '.vow-whispers > i', null, { maxLength: 12 }],
        ['promise-groom-name', "Groom's name beside his promise", '.vow-whispers > p:last-of-type > span:first-child', 'couple.groom', nameInput],
        ['promise-groom-vow', "Groom's promise wording"]
      ]),
      ...images('story', [['promise-art', 'Illustrated Nikah promise', '.vows-art']]),
      ...roseText('date', [
        ['date-eyebrow', 'Wording above the date reveal', '#date > .eyebrow'],
        ['date-heading', 'Date reveal heading', '#date-heading'],
        ['date-instruction', 'Pull the date card instruction'],
        ['date-discovered', 'Discovered wedding date', null, null, derivedText],
        ['date-discovered-note', 'Wording below the discovered date'],
        ['date-card-eyebrow', 'Wording on the date card tab', '.card-tab'],
        ['date-month', 'Wedding month on the date card', '.date-card-words > .month', null, null, derivedText],
        ['date-day', 'Wedding day on the date card', '.date-card-words > .day', 'couple.date', dateInput],
        ['date-year', 'Wedding year on the date card', '.date-card-words > .year', null, null, derivedText],
        ['date-place', 'Weekday and city on the date card', '.date-card-words > .weekday', null, null, derivedText],
        ['date-reveal-button', 'Date reveal button label', '#reveal-date'],
        ['date-reveal-heading', 'Revealed date celebration heading', '.date-wish > p'],
        ['date-reveal-message', 'Revealed date celebration wording', '.date-wish > span'],
        ['date-repeat-button', 'Repeat celebration button label', '#celebrate-again'],
        ['date-calendar', 'Save wedding date button label', '#date [data-calendar]'],
        ...[['days', 'Days'], ['hours', 'Hours'], ['minutes', 'Minutes']].flatMap(([id, label]) => [
          ['countdown-' + id + '-value', label + ' countdown value', '#' + id, null, derivedText],
          ['countdown-' + id + '-label', label + ' countdown label', '#' + id + ' + span']
        ]),
        ['countdown-first-separator', 'Countdown separator before hours', '.countdown > i:first-of-type', null, { maxLength: 12 }],
        ['countdown-second-separator', 'Countdown separator before minutes', '.countdown > i:last-of-type', null, { maxLength: 12 }]
      ]),
      ...images('date', [
        ['date-card-paper', 'Date card stationery', '[data-rose-art="date-card"]'],
        ['date-envelope-back', 'Back of the date envelope', '.date-envelope > .envelope-back'],
        ['date-envelope-front', 'Front of the date envelope', '.envelope-pocket > img'],
        ['date-gesture-art', 'Date card pull illustration', '.lift-coach > img'],
        ['date-flowers', 'Flowers beside the date envelope', '.date-flower']
      ]),
      ...roseText('events', [
        ['celebrations-eyebrow', 'Wording above the celebrations', '#celebrations .material-heading > .overline'],
        ['celebrations-heading-first', 'Celebrations heading first line'],
        ['celebrations-heading-second', 'Celebrations heading second line'],
        ['celebrations-instruction', 'Scroll to reveal celebrations instruction', '.material-cue'],
        ['celebrations-ending', 'Celebrations closing wording', '.occasion-ending']
      ]),
      ...images('events', [
        ['celebrations-backdrop', 'Courtyard behind the celebrations', '#celebrations .world-window > img'],
        ['celebrations-instruction-art', 'Celebrations gesture illustration', '.material-cue > img'],
        ...['Mehndi', 'Nikah', 'Walima'].flatMap(label => {
          const id = label.toLowerCase();
          const scene = '.farman[data-rose-ceremony="' + id + '"]';
          return [
            ['event-' + id + '-paper', label + ' scroll stationery', scene + ' .farman-paper'],
            ['event-' + id + '-top-roller', label + ' top scroll rod', scene + ' .roller-top > img'],
            ['event-' + id + '-bottom-roller', label + ' bottom scroll rod', scene + ' .roller-bottom > img']
          ];
        })
      ]),
      ...roseText('photos', [
        ['photos-eyebrow', 'Wording above the photographs', '#moments .material-heading > .overline'],
        ['photos-heading-first', 'Photograph gallery heading first line'],
        ['photos-heading-second', 'Photograph gallery heading second line'],
        ['photos-gesture', 'Photograph interaction instruction', '.photo-note'],
        ['photos-dialog-caption', 'Enlarged photograph caption styling', '#photo-caption', null, derivedText]
      ]),
      ...images('photos', [['photos-backdrop', 'Courtyard behind the photograph frames', '#moments .world-window > img']]),
      ...photoLayers('rose', 3, { image: ' .framed-photo > img', caption: ' > .frame-caption' }),
      ...Array.from({ length: 3 }, (_, index) => ({
        id: 'gallery-frame-' + (index + 1), section: 'photos', label: 'Photograph ' + (index + 1) + ' frame artwork',
        kind: 'image', selector: '[data-rose-photo="' + index + '"] > .frame-art', whenPresent: true,
        presencePath: ['photos', index, 'src']
      })),
      ...roseText('venue', [
        ['venue-eyebrow', 'Wording above the venue', '#venue .material-heading > .overline'],
        ['venue-name', 'Venue name', '#venue-heading', 'venue.name', { maxLength: 180, colorRole: 'heading' }],
        ['venue-name-emphasis', 'Venue name emphasis styling', null, null, derivedText],
        ['venue-city', 'Venue city', null, 'venue.city', { maxLength: 180 }],
        ['venue-address', 'Venue address', null, 'venue.address', { maxLength: 500 }],
        ['venue-note', 'Note about the venue', null, 'venue.note', { maxLength: 2000 }],
        ['venue-print-caption', 'Wording below the venue photograph'],
        ['venue-arrival-eyebrow', 'Wording above the arrival note', '.arrival-note > .overline'],
        ['venue-arrival-heading-first', 'Arrival note heading first line'],
        ['venue-arrival-heading-second', 'Arrival note heading second line'],
        ['venue-arrival-note', 'Arrival details wording', null, 'details.arrival', { maxLength: 2000 }],
        ['venue-directions', 'Venue directions link label', '.arrival-note > .quiet-button'],
        ['venue-family-heading', 'Family welcome heading', '[data-rose-detail="family"] > h3'],
        ['venue-family-note', 'Family welcome wording', '[data-rose-detail="family"] > p', null, { maxLength: 2000 }],
        ['venue-stay-heading', 'Nearby accommodation heading', '[data-rose-detail="stay"] > h3'],
        ['venue-stay-note', 'Nearby accommodation wording', '[data-rose-detail="stay"] > p', 'details.stay', { maxLength: 2000 }],
        ['venue-gift-heading', 'Gifts and blessings heading', '[data-rose-detail="gifts"] > h3'],
        ['venue-gift-note', 'Gifts and blessings wording', '[data-rose-detail="gifts"] > p', 'details.gifts', { maxLength: 2000 }]
      ]),
      ...images('venue', [
        ['venue-backdrop', 'Courtyard behind the venue chapter', '#venue .world-window > img'],
        ['venue-photo', 'Venue photograph', '.venue-print > img:not([data-rose-art])'],
        ['venue-print-paper', 'Venue photograph stationery', '[data-rose-art="venue-print"]'],
        ['venue-arrival-paper', 'Arrival note stationery', '[data-rose-art="venue-arrival"]']
      ]),
      ...roseText('details', [
        ['attire-eyebrow', 'Wording above the attire chapter', '.style-kicker'],
        ['attire-heading-first', 'Attire heading first line'],
        ['attire-heading-second', 'Attire heading second line'],
        ['attire-intro', 'Attire introduction'],
        ['attire-guidance', 'Attire guidance', '[data-rose-bind="details.attire"]', 'details.attire', { maxLength: 2000 }],
        ['guest-guide-arrival', 'Guest guide arrival heading'],
        ['attire-instruction', 'Dress notes introduction', '.style-guidance', null, { retired: true }],
        ['attire-ending', 'Attire closing note']
      ]),
      ...attireLayers('rose'),
      ...attireNotes('rose'),
      ...images('details', [
        ['attire-wardrobe', 'Guest guide scene artwork', '.style-wardrobe > img'],
        ['attire-near-flowers', 'Guest guide foreground ornament', '.style-bough:not(.far)'],
        ['attire-far-flowers', 'Guest guide hanging ornament', '.style-bough.far']
      ]),
      ...roseText('rsvp', [
        ['rsvp-eyebrow', 'Wording above the guest reply', '#reply .material-heading > .overline'],
        ['rsvp-heading', 'Guest reply heading', '#reply-heading', 'rsvp.heading', { maxLength: 180 }],
        ['rsvp-heading-emphasis', 'Guest reply heading emphasis styling', null, null, derivedText],
        ['rsvp-intro', 'Guest reply introduction', '#reply .material-heading > .serif', 'rsvp.subtext', { maxLength: 1000 }],
        ['rsvp-deadline', 'Guest reply deadline', null, 'rsvp.deadline', dateInput],
        ['rsvp-paper-heading', 'Guest reply form heading', '.reply-paper-title'],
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
      ...images('rsvp', [
        ['rsvp-backdrop', 'Courtyard behind the reply chapter', '#reply .world-window > img'],
        ['rsvp-paper', 'Guest reply stationery', '[data-rose-art="reply-paper"]'],
        ['rsvp-emblem', 'Guest reply emblem', '.reply-emblem']
      ]),
      ...roseText('closing', [
        ['closing-salutation', 'Farewell salutation', '.farewell-inner > .overline'],
        ['closing-bride', "Bride's name on the farewell", null, 'couple.bride', nameInput],
        ['closing-separator', 'Farewell name separator', null, null, { maxLength: 12 }],
        ['closing-groom', "Groom's name on the farewell", null, 'couple.groom', nameInput],
        ['closing-line', 'Farewell wording', '.farewell-inner > .serif', 'closing.line', { maxLength: 500 }],
        ['closing-date', 'Wedding date on the farewell', '.farewell-date', 'couple.date', dateInput],
        ['closing-replay', 'Farewell replay opening button label', '.farewell-inner > .replay'],
        ['contents-eyebrow', 'Wording above the contents', '#contents > .overline'],
        ['contents-names', 'Names in the contents', '#contents > .contents-names', null, derivedText],
        ['contents-opening', 'First chapter link label', '#contents a[href="#welcome"]'],
        ['contents-family', 'Family chapter link label', '#contents a[href="#blessings"]'],
        ['contents-promise', 'Promise chapter link label', '#contents a[href="#promise"]'],
        ['contents-date', 'Wedding date link label', '#contents a[href="#date"]'],
        ['contents-events', 'Celebrations chapter link label', '#contents a[href="#celebrations"]'],
        ['contents-photos', 'Photograph gallery link label', '#contents a[href="#moments"]'],
        ['contents-venue', 'Venue chapter link label', '#contents a[href="#venue"]'],
        ['contents-attire', 'Attire chapter link label', '#contents a[href="#attire"]'],
        ['contents-reply', 'Guest reply chapter link label', '#contents a[href="#reply"]'],
        ['contents-closing', 'Farewell chapter link label', '#contents a[href="#with-love"]'],
        ['contents-replay', 'Contents replay opening button label', '#contents .menu-options > .replay'],
        ['contents-sound', 'Sound toggle label styling', '#contents .sound-label', null, derivedText],
        ['contents-gentle', 'Gentle motion control label', '#contents .menu-options > label']
      ])
    ];
});
