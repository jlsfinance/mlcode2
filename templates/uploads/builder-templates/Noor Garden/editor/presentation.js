/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name tabLabel subtitle date time venue description dress calendarLabel mapLabel photo",
    "overrides": {
      "time": {
        "inputType": "time"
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
      "subtitle": 180,
      "date": 10
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['noor-garden'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ images, collection }) {
  const noorDerived = { nativeText: true };
  const noorDate = { ...noorDerived, inputType: 'date', maxLength: 10 };
  const noorName = { ...noorDerived, maxLength: 80, singleLine: true };
  const noorInitials = { ...noorDerived, maxLength: 12, singleLine: true };
  const noorBinding = path => '[data-noor-bind="' + path + '"]';
  const noorArtwork = key => '[data-noor-garden-art="' + key + '"]';
  const noorGardenText = (section, rows) => rows.map(([id, label, selector, source, options]) => ({
    id, section, kind: 'text', label, selector: selector || '[data-noor-garden-layer="' + id + '"]',
    ...(source ? { sourcePath: source.split('.'), ...noorDerived } : {}), ...options
  }));
  const noorArt = (section, rows) => rows.map(([id, label]) => ({ id, section, kind: 'image', label, selector: noorArtwork(id) }));
  const noorScenes = [ ['mehndi', 'Mehndi'], ['nikah', 'Nikah'], ['walima', 'Walima'] ];
  const noorPhotos = collection('photos', 'gallery-photo', 'Album photograph', 3,
    position => '[data-noor-gallery-index="' + (position - 1) + '"]', [
      ['image', 'image', ' > img', 'image', 'src'],
      ['caption', 'caption', ' > span', 'text', 'caption']
    ], ['photos']).map(slot => slot.kind === 'text' ? { ...slot, nativeText: true, maxLength: 500 } : slot);
  return [
      ...noorGardenText('opening', [
        ['opening-eyebrow', 'Wording above the entrance names', '.cover-heading > .eyebrow'],
        ['opening-bride', "Bride’s name on the entrance", '.cover-names > [data-bride]', 'couple.bride', noorName],
        ['opening-separator', 'Entrance name separator', '.cover-names > em', null, { maxLength: 12 }],
        ['opening-groom', "Groom’s name on the entrance", '.cover-names > [data-groom]', 'couple.groom', noorName],
        ['opening-crest', 'Initials on the entrance seal', '#openGate [data-monogram], .model-seal [data-monogram]', 'couple.crestInitials', { ...noorInitials, match: 'all' }],
        ['opening-status', 'Entrance status styling', '#entryStatus', null, noorDerived],
        ['opening-caption', 'Entrance caption', '.cover-caption > p:last-of-type'],
        ['opening-skip', 'Enter without animation label', '#skipOpening']
      ]),
      ...noorArt('opening', [
        ['opening-doors', 'Carved ivory door texture'],
        ['opening-seal', 'Entrance seal artwork'],
        ['portal-wall', 'Stone entrance and passage walls'],
        ['portal-floor', 'Palace arcade flooring'],
        ['portal-inlay', 'Ornament on the palace arches'],
        ['portal-jasmine', 'Jasmine beside the palace walkway'],
        ['portal-canopy', 'Flower canopy along the palace walkway'],
        ['opening-pattern', 'Entrance wall pattern']
      ]),
      ...images('opening', [
        ['opening-light', 'Light through the portal', '#cover > .portal-light'],
        ['opening-left-flowers', 'Left entrance flowers', '.entry-botanical-left'],
        ['opening-right-flowers', 'Right entrance flowers', '.entry-botanical-right'],
        ['opening-left-lantern', 'Left entrance lantern', '.cover-lantern-left'],
        ['opening-right-lantern', 'Right entrance lantern', '.cover-lantern-right']
      ]),
      ...noorGardenText('couple', [
        ['hero-blessing', 'Arabic invocation on the first page', '#journey .hero-copy > .arabic', null, { maxLength: 240 }],
        ['hero-eyebrow', 'Wording above the first-page names', '#journey .hero-copy > .eyebrow'],
        ['hero-bride', "Bride’s name on the first page", '#journey .hero-copy h1 > [data-bride]', 'couple.bride', noorName],
        ['hero-separator', 'First-page name separator', '#journey .hero-copy h1 > em', null, { maxLength: 12 }],
        ['hero-groom', "Groom’s name on the first page", '#journey .hero-copy h1 > [data-groom]', 'couple.groom', noorName],
        ['hero-tagline', 'First-page tagline', '#journey .hero-copy > .hero-tagline'],
        ['hero-date', 'Wedding date on the first page', '#journey .hero-date > [data-date]', 'couple.date', noorDate],
        ['hero-date-separator', 'First-page date separator', '#journey .hero-date > b', null, { maxLength: 8 }],
        ['hero-city', 'City on the first page', '#journey .hero-date > [data-city]', 'venue.city', { maxLength: 180 }],
        ['hero-scroll-cue', 'First-page scroll instruction', '#scrollCue > span'],
        ['hero-note', 'Wording underneath the first page', '.journey-note'],
        ['menu-eyebrow', 'Wording above the contents menu', '#menuDialog > .eyebrow'],
        ['menu-initials', 'Initials inside the contents menu', '#menuDialog [data-monogram]', 'couple.crestInitials', noorInitials],
        ...[
          ['invite', 'Invitation', 'invitation'], ['story', 'Family blessing', 'families'],
          ['events', 'Celebrations', 'celebrations'], ['date', 'Date', 'date'], ['photos', 'Album', 'gallery'],
          ['venue', 'Venue', 'venue'], ['details', 'Guest details', 'guest-details'], ['rsvp', 'RSVP', 'rsvp']
        ].map(([id, label, target]) => ['menu-' + id, label + ' contents link', '#menuDialog a[href="#' + target + '"]'])
      ]),
      ...noorArt('couple', [
        ['hero-portrait', 'First-page portrait illustration'],
        ['hero-landscape', 'First-page landscape illustration'],
        ['hero-firefly', 'First-page illuminated fireflies'],
        ['music-medallion', 'Music control medallion'],
        ['menu-medallion', 'Contents control medallion'],
        ['menu-paper', 'Contents panel stationery'],
        ['menu-close-medallion', 'Contents close medallion']
      ]),
      ...images('couple', [
        ['hero-arch', 'First-page garden arch', '.journey-stage > .scene-arch'],
        ['hero-lantern-left', 'First-page left lantern', '.scene-lantern-left img'],
        ['hero-lantern-right', 'First-page right lantern', '.scene-lantern-right img'],
        ['hero-foreground-left', 'First-page left foreground flowers', '.foreground-left img'],
        ['hero-foreground-right', 'First-page right foreground flowers', '.foreground-right img'],
        ['hero-branch-left', 'First-page left moving branch', '.hero-branch-left'],
        ['hero-branch-right', 'First-page right moving branch', '.hero-branch-right'],
        ['menu-seal-art', 'Contents seal artwork', '#menuDialog .menu-seal > img']
      ]),
      ...['hero-doves', 'hero-petals'].map((id, index) => ({
        id, section: 'couple', kind: 'image', match: 'all',
        label: index === 0 ? 'Doves on the first page' : 'Petals on the first page',
        selector: index === 0 ? '.journey-stage .garden-dove' : '.journey-stage .falling-petal'
      })),
      ...noorGardenText('invite', [
        ['folio-label', 'Wording on the closed folio', '.paper-front-label'],
        ['folio-crest', 'Initials on the folio seal', '#unfoldInvitation [data-monogram]', 'couple.crestInitials', noorInitials],
        ['folio-caption', 'Closed folio instruction', '.folio-caption'],
        ['letter-blessing', 'Blessing at the top of the invitation letter', noorBinding('invite.blessing'), 'invite.blessing', { maxLength: 240 }],
        ['letter-message', 'Invitation letter wording', noorBinding('invite.text'), 'invite.text', { maxLength: 2000 }],
        ['letter-bride', "Bride’s name on the invitation letter", '.invitation-paper h2 > [data-bride]', 'couple.bride', noorName],
        ['letter-separator', 'Invitation letter name separator', '.invitation-paper h2 > em', null, { maxLength: 12 }],
        ['letter-groom', "Groom’s name on the invitation letter", '.invitation-paper h2 > [data-groom]', 'couple.groom', noorName],
        ['letter-date', 'Wedding date on the invitation letter', '.formal-date', 'couple.date', noorDate],
        ['letter-venue', 'Venue on the invitation letter', '.formal-venue', 'venue.name', { maxLength: 180 }],
        ['letter-city', 'City on the invitation letter', '.formal-city', 'venue.city', { maxLength: 180 }],
        ['letter-dua', 'Closing blessing on the invitation letter', '.invitation-paper .dua'],
        ['letter-chapter-link', 'Continue from the invitation letter', '.invitation-paper .paper-link']
      ]),
      ...noorArt('invite', [
        ['folio-cover', 'Front of the folding folio'],
        ['folio-flap-back', 'Reverse of the folding folio'],
        ['folio-paper', 'Open invitation stationery']
      ]),
      ...images('invite', [
        ['folio-garden', 'Garden artwork behind the invitation', '.letter-setting > img'],
        ['folio-seal-art', 'Folio seal artwork', '#unfoldInvitation > img']
      ]),
      ...noorGardenText('story', [
        ['family-eyebrow', 'Wording above the family heading', '#families .blessing-inner > .eyebrow'],
        ['family-heading', 'Family chapter heading', noorBinding('story.heading'), 'story.heading', { maxLength: 180 }],
        ['family-heading-accent', 'Family heading emphasis styling', '#families h2 > [data-noor-tail]', null, noorDerived],
        ['family-story', 'Family story wording', noorBinding('story.text'), 'story.text', { maxLength: 4000 }],
        ['family-ending', 'Family story closing line', noorBinding('story.ending'), 'story.ending', { maxLength: 500 }],
        ['family-bride-label', 'Bride’s family heading', '.family-pair > span:first-child > small'],
        ['family-bride', 'Bride’s name in the family chapter', '#families [data-bride]', 'couple.bride', noorName],
        ['family-bride-names', 'Bride’s family names', noorBinding('invite.brideFamily'), 'invite.brideFamily', { maxLength: 240 }],
        ['family-groom-label', 'Groom’s family heading', '.family-pair > span:last-child > small'],
        ['family-groom', 'Groom’s name in the family chapter', '#families [data-groom]', 'couple.groom', noorName],
        ['family-groom-names', 'Groom’s family names', noorBinding('invite.groomFamily'), 'invite.groomFamily', { maxLength: 240 }],
        ['family-monogram', 'Initials between the two families', '#families [data-monogram]', 'couple.crestInitials', noorInitials]
      ]),
      ...noorArt('story', [['family-backdrop', 'Garden behind the family chapter']]),
      ...images('story', [
        ['family-flourish', 'Family heading ornament', '#families .flourish'],
        ['family-crest-art', 'Family crest artwork', '.family-pair > .family-crest > img'],
        ['family-flower-left', 'Left flower beside the families', '#families .section-flower-left'],
        ['family-flower-right', 'Right flower beside the families', '#families .section-flower-right']
      ]),
      ...noorGardenText('events', [
        ['events-eyebrow', 'Wording above the celebrations heading', '#celebrations .section-heading > .eyebrow'],
        ['events-heading', 'Celebrations heading', '#celebrations .section-heading > h2', null, { replaceContents: true }],
        ['events-intro', 'Celebrations introduction', '#celebrations .section-heading > p:last-child'],
        ['events-note', 'Wording after the celebrations', '.events-note']
      ]),
      ...noorArt('events', [['celebrations-pattern', 'Celebrations background pattern']]),
      ...noorScenes.flatMap(([scene, title]) => {
        const card = '.event-card[data-noor-scene="' + scene + '"]';
        const options = { whenPresent: true };
        return images('events', [
          [scene + '-scene-backdrop', title + ' atmospheric backdrop', noorArtwork('scene-backdrop') + '[data-noor-scene="' + scene + '"], ' + card + ' ' + noorArtwork('scene-backdrop')],
          [scene + '-paper', title + ' inner stationery', card + ' ' + noorArtwork('event-paper')],
          [scene + '-scroll-paper', title + ' outer scroll paper', card + ' ' + noorArtwork('scroll-paper')],
          [scene + '-pole-left', title + ' left scroll pole', card + ' .scroll-pole-left'],
          [scene + '-pole-right', title + ' right scroll pole', card + ' .scroll-pole-right'],
          ...(scene === 'walima' ? [
            [scene + '-lantern-left', title + ' left lantern', card + ' .event-lantern-left'],
            [scene + '-lantern-right', title + ' right lantern', card + ' .event-lantern-right']
          ] : [[scene + '-garland', title + ' foreground garland', card + ' .event-festoon']])
        ]).map(slot => ({ ...slot, ...options }));
      }),
      ...noorGardenText('date', [
        ['date-eyebrow', 'Wording above the date reveal', '#date .date-copy > .eyebrow'],
        ['date-heading-first', 'Date reveal heading first line'],
        ['date-heading-emphasis', 'Date reveal heading emphasis', '#date .date-copy > h2 > em'],
        ['date-instruction', 'Date scratching instruction', '#date .date-instruction'],
        ['date-keepsake-title', 'Wording on the covered date', '#revealDate > span'],
        ['date-keepsake-hint', 'Touch instruction on the covered date', '#revealDate > small'],
        ['date-status', 'Date status styling', '#dateRevealStatus', null, noorDerived],
        ['date-day', 'Wedding day on the revealed date', '.date-day', 'couple.date', noorDate],
        ['date-weekday', 'Weekday on the revealed date', '.date-weekday', null, noorDerived],
        ['date-month', 'Month on the revealed date', '.date-month', null, noorDerived],
        ['date-year', 'Year on the revealed date', '.date-year', null, noorDerived],
        ['date-after-message', 'Wording below the revealed date', '.date-after-message'],
        ...['days', 'hours', 'minutes', 'seconds'].flatMap(unit => [
          ['countdown-' + unit + '-value', 'Countdown ' + unit + ' value', '#' + unit, null, noorDerived],
          ['countdown-' + unit + '-label', 'Countdown ' + unit + ' label', '#' + unit + ' + small']
        ]),
        ...[1, 2, 3].map(index => ['countdown-separator-' + index, 'Countdown separator ' + index, '.countdown > i:nth-of-type(' + index + ')', null, { maxLength: 8 }]),
        ['date-calendar', 'Wedding calendar button label', '#saveDate > .button-label']
      ]),
      ...noorArt('date', [
        ['date-foil', 'Scratchable gold foil'], ['date-paper', 'Paper under the gold foil'], ['date-calendar-paper', 'Wedding calendar button texture']
      ]),
      ...images('date', [
        ['date-frame-art', 'Circular date keepsake frame', '#date .date-frame'],
        ['date-flowers-left', 'Left flowers around the date', '.date-garden-flower-left'],
        ['date-flowers-right', 'Right flowers around the date', '.date-garden-flower-right'],
        ['date-lantern-left', 'Left lantern around the date', '.date-garden-lantern-left'],
        ['date-lantern-right', 'Right lantern around the date', '.date-garden-lantern-right']
      ]),
      { id: 'date-garden', section: 'date', label: 'Garden and matching water reflection behind the date', kind: 'image',
        match: 'all', selector: '.date-scene-backdrop, .date-water-image' },
      ...noorGardenText('photos', [
        ['album-eyebrow', 'Wording above the album heading', '#gallery .section-heading > .eyebrow'],
        ['album-heading', 'Album heading', '#gallery .section-heading > h2'],
        ['album-intro', 'Album introduction', '#gallery .section-heading > p:last-child'],
        ['album-prev', 'Album previous button label', '#albumPrev'],
        ['album-next', 'Album next button label', '#albumNext'],
        ['album-status', 'Album page count styling', '#albumStatus', null, noorDerived],
        ['album-caption', 'Wording below the album', '#gallery > .gallery-caption'],
        ['viewer-caption-style', 'Enlarged photograph caption styling', '#galleryCaption', null, noorDerived],
        ['viewer-prev', 'Enlarged photograph previous button', '#galleryPrev'],
        ['viewer-next', 'Enlarged photograph next button', '#galleryNext']
      ]),
      ...noorArt('photos', [
        ['album-pattern', 'Pattern behind the photo album'],
        ['album-paper', 'Open album stationery'],
        ['album-card-paper', 'Paper framing the album photographs']
      ]),
      ...noorPhotos,
      ...noorGardenText('venue', [
        ['venue-eyebrow', 'Wording above the venue heading', '#venue .venue-copy > .eyebrow'],
        ['venue-heading-first', 'Venue heading first line'],
        ['venue-heading-emphasis', 'Venue heading emphasis', '#venue .venue-copy > h2 > em'],
        ['venue-name', 'Venue name', '#venue [data-venue]', 'venue.name', { maxLength: 180 }],
        ['venue-address', 'Venue address', '#venue [data-address]', 'venue.address', { maxLength: 500 }],
        ['venue-time', 'Venue ceremony schedule styling', '.venue-time', null, noorDerived],
        ['venue-note', 'Note about the venue', noorBinding('venue.note'), 'venue.note', { maxLength: 2000 }],
        ['venue-photo-caption', 'Caption below the venue photograph', '.venue-art-caption'],
        ['venue-map', 'Map button label', '#mapLink > .button-label'],
        ['venue-copy', 'Copy address button label', '#copyAddress'],
        ['venue-copy-status', 'Copy address status styling', '#copyStatus', null, noorDerived]
      ]),
      ...noorArt('venue', [['venue-pattern', 'Pattern behind the venue'], ['venue-card-paper', 'Venue photograph stationery']]),
      ...images('venue', [
        ['venue-photo', 'Venue photograph or illustration', '.venue-art > img:not(.venue-seal)'],
        ['venue-seal', 'Seal on the venue photograph', '.venue-art > .venue-seal'],
        ['venue-flourish', 'Venue heading ornament', '#venue .venue-copy > .flourish']
      ]),
      ...noorGardenText('details', [
        ['details-guide-title', 'Guest guide heading', '#guest-guide-title'],
        ['details-guide-venue', 'Guest guide venue heading', '[data-noor-layer="details-guide-venue"]'],
        ['details-attire-heading', 'Dress and etiquette heading', '#guest-details [data-noor-detail="attire"] > h4'],
        ['details-attire', 'Dress and etiquette wording', noorBinding('details.attire'), 'details.attire', { maxLength: 2000 }],
        ['details-arrival-heading', 'Visit planning heading', '#guest-details [data-noor-detail="arrival"] > h4'],
        ['details-arrival', 'Visit planning wording', noorBinding('details.arrival'), 'details.arrival', { maxLength: 2000 }]
      ]),
      ...images('details', [
        ['details-guide-scene', 'Guest guide scene artwork', '#guest-details .ea-guest-guide-scene > img'],
        ['details-guide-lantern', 'Guest guide hanging lantern', '#guest-details .ea-guest-guide-accent']
      ]),
      ...noorGardenText('rsvp', [
        ['reply-eyebrow', 'Wording above the RSVP heading', '#rsvp .rsvp-copy > .eyebrow'],
        ['reply-heading', 'RSVP heading', noorBinding('rsvp.heading'), 'rsvp.heading', { maxLength: 180 }],
        ['reply-heading-emphasis', 'RSVP heading emphasis styling', '#rsvp h2 > [data-noor-tail]', null, noorDerived],
        ['reply-intro', 'RSVP introduction', noorBinding('rsvp.subtext'), 'rsvp.subtext', { maxLength: 1000 }],
        ['reply-deadline', 'RSVP deadline', noorBinding('rsvp.formattedDeadline'), 'rsvp.deadline', noorDate],
        ['reply-signoff', 'Wording above the RSVP signatures'],
        ['reply-bride', 'Bride’s name on the RSVP', '#rsvp .rsvp-dua [data-bride]', 'couple.bride', noorName],
        ['reply-groom', 'Groom’s name on the RSVP', '#rsvp .rsvp-dua [data-groom]', 'couple.groom', noorName],
        ['reply-name-label', 'Guest name field label', '#rsvpForm label[for="guestName"]'],
        ['reply-attendance-question', 'Attendance question', '#rsvpForm fieldset:not([id]) > legend'],
        ['reply-yes', 'Accept invitation label', '#rsvpForm input[value="yes"] + span'],
        ['reply-no', 'Decline invitation label', '#rsvpForm input[value="no"] + span'],
        ['reply-count-label', 'Guest count label', '#rsvpForm label[for="guestCount"]'],
        ['reply-celebrations-label', 'Celebration attendance label', '#rsvp-choices > legend'],
        ['reply-message-label', 'Guest note label', '#rsvpForm label[for="guestMessage"]'],
        ['rsvp-submit', 'Send RSVP button label', '#rsvpForm [data-noor-submit]'],
        ['reply-delivery', 'RSVP delivery guidance styling', '#rsvpNote', null, noorDerived],
        ['reply-status', 'RSVP status styling', '#formStatus', null, noorDerived]
      ]),
      ...noorArt('rsvp', [['reply-paper', 'RSVP form stationery'], ['reply-pattern', 'Pattern behind the RSVP']]),
      ...images('rsvp', [
        ['reply-flourish', 'RSVP heading ornament', '#rsvp .rsvp-copy > .flourish'],
        ['reply-flower', 'Flowers beside the RSVP', '.rsvp-flower']
      ]),
      ...noorGardenText('closing', [
        ['closing-crest', 'Initials on the farewell crest', '#closing [data-monogram]', 'couple.crestInitials', noorInitials],
        ['closing-bride', 'Bride’s name on the farewell', '#closing h2 > [data-bride]', 'couple.bride', noorName],
        ['closing-separator', 'Farewell name separator', '#closing h2 > em', null, { maxLength: 12 }],
        ['closing-groom', 'Groom’s name on the farewell', '#closing h2 > [data-groom]', 'couple.groom', noorName],
        ['closing-line', 'Farewell wording', noorBinding('closing.line'), 'closing.line', { maxLength: 500 }],
        ['closing-replay', 'Opening replay button label', '#replay'],
        ['closing-motion', 'Motion preference button styling', '#motionToggle', null, noorDerived]
      ]),
      ...noorArt('closing', [['closing-backdrop', 'Farewell background pattern']]),
      ...images('closing', [
        ['closing-crest-art', 'Farewell crest artwork', '#closing .closing-crest > img'],
        ['closing-canopy', 'Flower canopy above the farewell', '#closing .footer-canopy']
      ]),
      ...[
        ['story', '#families', 'Family chapter'], ['date', '#date', 'Date chapter'], ['photos', '#gallery', 'Album'],
        ['venue', '#venue', 'Venue'], ['rsvp', '#rsvp', 'RSVP']
      ].flatMap(([section, target, label]) => images(section, [
        [section + '-edge-flourish', label + ' threshold ornament', target + ' .threshold-line'],
        [section + '-edge-flower', label + ' threshold flowers', target + ' .threshold-flowers']
      ]))
    ];
});
