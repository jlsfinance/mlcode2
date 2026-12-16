/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name subtitle date time venue description dress calendarLabel mapLabel photo",
    "overrides": {
      "subtitle": {
        "label": "Subtitle"
      },
      "time": {
        "inputType": "time"
      },
      "photo": {
        "label": "Celebration illustration or photo"
      }
    },
    "limits": {
      "name": 180,
      "time": 5,
      "venue": 180,
      "description": 2000,
      "dress": 500,
      "subtitle": 180,
      "date": 10
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['samaa-moonlit'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ images, collection }) {
  const samaaStyle = { nativeText: true };
  const samaaName = { singleLine: true, maxLength: 80 };
  const samaaDate = { singleLine: true, maxLength: 10, inputType: 'date' };
  const samaaSymbol = { maxLength: 12, pickPointerEvents: true };
  const samaaLayer = id => '[data-samaa-moonlit-layer="' + id + '"]';
  const samaaBind = (section, key) => section + ' [data-samaa-bind="' + key + '"]';
  const samaaMoonlitText = (section, rows) => rows.map(([id, label, selector, source, options]) => ({
    id, section, kind: 'text', label, selector: selector || samaaLayer(id),
    ...(source ? { sourcePath: source.split('.'), ...samaaStyle } : {}), ...options
  }));
  const samaaArt = (section, rows) => rows.map(([id, label]) => ({
    id, section, kind: 'image', label, selector: '[data-samaa-moonlit-art="' + id + '"]', nativeSurface: true
  }));
  const samaaEvents = [
    ['mehndi', 'Mehndi', [['left-rod', 'left scroll roller', '.rod-left'], ['right-rod', 'right scroll roller', '.rod-right']]],
    ['nikah', 'Nikah', []],
    ['walima', 'Walima', [['top-rod', 'top scroll roller', '.roll-top'], ['bottom-rod', 'bottom scroll roller', '.roll-bottom']]]
  ];
  const samaaPhotos = collection('photos', 'album-photo', 'Album photograph', 3,
    position => '[data-samaa-gallery-index="' + (position - 1) + '"]', [
      ['image', 'image', ' > img', 'image', 'src'],
      ['caption', 'caption', ' > span', 'text', 'caption']
    ], ['photos']).map(slot => slot.kind === 'text' ? { ...slot, ...samaaStyle, maxLength: 500 } : slot);
  return [
      ...samaaMoonlitText('opening', [
        ['entrance-eyebrow', 'Wording above the entrance names', '.cover-eyebrow'],
        ['entrance-bride', "Bride's name on the entrance", samaaBind('#cover-ui', 'couple.bride'), 'couple.bride', samaaName],
        ['entrance-separator', 'Entrance name separator', '.cover-names > em', null, samaaSymbol],
        ['entrance-groom', "Groom's name on the entrance", samaaBind('#cover-ui', 'couple.groom'), 'couple.groom', samaaName],
        ['entrance-date', 'Wedding date on the entrance', samaaBind('#cover-ui', 'date.formatted'), 'couple.date', samaaDate],
        ['entrance-date-separator', 'Entrance date separator', '.cover-date > .date-join', null, samaaSymbol],
        ['entrance-city', 'City on the entrance', samaaBind('#cover-ui', 'venue.city'), 'venue.city', { maxLength: 180 }],
        ['entrance-prompt', 'Pearl clasp instruction', '#entry-status'],
        ['entrance-pending', 'Opening progress wording', '#entry-pending'],
        ['entrance-whisper', 'Line under the pearl clasp instruction', '.cover-whisper'],
        ['entrance-skip', 'Enter without animation button label', '#skip-entry']
      ]),
      ...samaaArt('opening', [
        ['opening-doors', 'Rosewood entrance door texture'],
        ['opening-clasp', 'Pearl clasp artwork']
      ]),
      ...images('opening', [['opening-portal-frame', 'Pearl-inlaid entrance frame', '.portal-frame']]),
      ...samaaMoonlitText('couple', [
        ['hero-blessing', 'Arabic invocation on the first page', '.hero-copy > .arabic', null, { maxLength: 240 }],
        ['hero-eyebrow', 'Wording above the first-page names', '.hero-copy > .eyebrow'],
        ['hero-bride', "Bride's name on the first page", samaaBind('#home', 'couple.bride'), 'couple.bride', samaaName],
        ['hero-separator', 'First-page name separator', '.couple-title > em', null, samaaSymbol],
        ['hero-groom', "Groom's name on the first page", samaaBind('#home', 'couple.groom'), 'couple.groom', samaaName],
        ['hero-date', 'Wedding date on the first page', samaaBind('#home', 'date.formatted'), 'couple.date', samaaDate],
        ['hero-date-separator', 'First-page date separator', '.hero-date > .date-join', null, samaaSymbol],
        ['hero-city', 'City on the first page', samaaBind('#home', 'venue.city'), 'venue.city', { maxLength: 180 }],
        ['hero-tagline', 'First-page tagline', '.hero-whisper'],
        ['hero-scroll', 'Continue to the invitation label', '.scroll-cue > span'],
        ['music-control-label', 'Music control label', '#music-toggle > span'],
        ['menu-control-label', 'Contents control label', '#contents-toggle > span'],
        ['menu-close-symbol', 'Contents close button symbol', '#contents > .dialog-close', null, samaaSymbol],
        ['menu-eyebrow', 'Wording above the contents heading', '#contents > .eyebrow'],
        ['menu-title', 'Contents heading', '#contents-title'],
        ['menu-caption', 'Closing line in the contents panel', '#contents > .handwritten'],
        ...[
          ['home', 'First page'], ['invitation', 'Invitation letter'], ['mehndi', 'Mehndi'], ['nikah', 'Nikah'],
          ['walima', 'Walima'], ['our-date', 'Date reveal'], ['memories', 'Album'], ['venue', 'Venue'], ['rsvp', 'RSVP']
        ].map(([target, label]) => ['menu-' + target, label + ' contents link', '#contents a[href="#' + target + '"]'])
      ]),
      ...images('couple', [
        ['hero-garden', 'Jasmine courtyard depth plane', '.garden-art'],
        ['hero-terrace', 'Terrace depth plane', '.terrace-art'],
        ['hero-couple-art', 'Couple illustration depth plane', '.couple-art'],
        ['hero-lantern-left', 'Left suspended lantern', '.lantern-a'],
        ['hero-lantern-right', 'Right suspended lantern', '.lantern-b'],
        ['hero-branch-left', 'Left jasmine branch in the foreground', '.hero-branch-left'],
        ['hero-branch-right', 'Right jasmine branch in the foreground', '.hero-branch-right']
      ]),
      ...samaaArt('couple', [['hero-doves', 'Animated dove sprite sheet']]),
      ...samaaMoonlitText('invite', [
        ['letter-arabic', 'Arabic invocation on the letter', '.letter-copy > .arabic', null, { maxLength: 240 }],
        ['letter-blessing', 'Blessing above the invitation', samaaBind('#invitation', 'invite.blessing'), 'invite.blessing', { maxLength: 240 }],
        ['letter-wording', 'Invitation letter wording', samaaBind('#invitation', 'invite.text'), 'invite.text', { maxLength: 2000 }],
        ['letter-bride', "Bride's first name on the letter", samaaBind('#invitation', 'couple.bride'), 'couple.bride', samaaName],
        ['letter-bride-surname', "Bride's surname on the letter", samaaBind('#invitation', 'invite.brideSurname'), 'invite.brideSurname', samaaName],
        ['letter-separator', 'Invitation letter name separator', '.formal-names > em', null, samaaSymbol],
        ['letter-groom', "Groom's first name on the letter", samaaBind('#invitation', 'couple.groom'), 'couple.groom', samaaName],
        ['letter-groom-surname', "Groom's surname on the letter", samaaBind('#invitation', 'invite.groomSurname'), 'invite.groomSurname', samaaName],
        ['letter-bride-family', "Bride's family on the letter", samaaBind('#invitation', 'invite.brideFamily'), 'invite.brideFamily', { maxLength: 240 }],
        ['letter-groom-family', "Groom's family on the letter", samaaBind('#invitation', 'invite.groomFamily'), 'invite.groomFamily', { maxLength: 240 }],
        ['letter-date', 'Wedding date on the letter', samaaBind('#invitation', 'date.formal'), 'couple.date', samaaDate],
        ['letter-time', 'Ceremony time on the letter', samaaBind('#invitation', 'date.time'), 'couple.time', { singleLine: true, maxLength: 5, inputType: 'time' }],
        ['letter-date-separator', 'Letter time and city separator', '.formal-date .date-join', null, samaaSymbol],
        ['letter-city', 'City on the letter', samaaBind('#invitation', 'venue.city'), 'venue.city', { maxLength: 180 }],
        ['letter-wish', 'Handwritten line on the letter', '.letter-copy > .handwritten'],
        ['letter-footer', 'Line below the invitation letter', '#invitation .scene-whisper'],
        ['letter-unfold', 'Invitation unfolding instruction', '#invitation .unfold-cue'],
        ['letter-seal-symbol', 'Symbol on the invitation seal', '#invitation .paper-seal', null, samaaSymbol]
      ]),
      ...images('invite', [
        ['letter-garden', 'Pavilion behind the invitation', '.formal-scenery'],
        ['letter-paper', 'Embossed stationery inside the invitation', '.formal-paper > .paper-art'],
        ['letter-lantern', 'Lantern beside the invitation', '#invitation .scene-lantern'],
        ['letter-branch', 'Jasmine branch beside the invitation', '#invitation .side-branch']
      ]),
      ...samaaArt('invite', [
        ['invitation-folds', 'Stationery on the folding invitation panels'],
        ['invitation-petals', 'Falling petals around the letter']
      ]),
      ...samaaMoonlitText('events', [
        ['celebrations-eyebrow', 'Wording above the ceremonies heading', '#celebrations > .eyebrow'],
        ['celebrations-title', 'Ceremonies heading first line'],
        ['celebrations-accent', 'Ceremonies heading emphasis', '#celebrations > h2 > em'],
        ['celebrations-intro', 'Ceremonies introduction', '#celebrations > p:last-of-type'],
        ['celebrations-first-ornament', 'First ceremony navigation ornament', '.celebration-links > span:first-of-type', null, samaaSymbol],
        ['celebrations-second-ornament', 'Second ceremony navigation ornament', '.celebration-links > span:nth-of-type(2)', null, samaaSymbol],
        ...samaaEvents.map(([id, name]) => ['celebrations-link-' + id, name + ' jump link styling', '#celebrations a[href="#' + id + '"]', null, samaaStyle])
      ]),
      ...images('events', [
        ['celebrations-lantern', 'Lantern in the ceremonies introduction', '#celebrations .ambient-lantern'],
        ['celebrations-branch', 'Jasmine branch in the ceremonies introduction', '.prelude-flowers']
      ]),
      ...samaaEvents.flatMap(([id, name, rollers]) => {
        const prefix = 'event-' + id;
        const scope = '#' + id + ' ';
        return [
          ...samaaMoonlitText('events', [
            [prefix + '-kicker', name + ' scene opening line', scope + '.scene-kicker'],
            [prefix + '-ornament', name + ' card symbol', scope + '.tiny-ornament', null, samaaSymbol],
            [prefix + '-unfold', name + ' scroll instruction', scope + '.unfold-cue'],
            ...(id === 'nikah' ? [[prefix + '-seal-symbol', name + ' sealing symbol', scope + '.paper-seal', null, samaaSymbol]] : [])
          ]),
          ...images('events', [
            [prefix + '-paper', name + ' stationery inside the scroll', scope + '.paper-art'],
            [prefix + '-lantern', name + ' suspended lantern', scope + '.hanging'],
            ...(id === 'walima' ? [] : [[prefix + '-branch', name + ' jasmine branch', scope + '.side-branch']]),
            ...rollers.map(([key, label, selector]) => [prefix + '-' + key, name + ' ' + label, scope + selector])
          ]),
          ...samaaArt('events', [
            [prefix + '-petals', name + ' falling petals'],
            ...(id === 'nikah' ? [[prefix + '-folds', name + ' folding scroll panels']] : [])
          ])
        ].map(slot => ({ ...slot, whenPresent: true }));
      }),
      ...samaaMoonlitText('date', [
        ['date-eyebrow', 'Wording above the date reveal', '.date-heading > .eyebrow'],
        ['date-title', 'Date reveal heading first line'],
        ['date-title-accent', 'Date reveal heading emphasis', '#date-title > em'],
        ['date-instruction', 'Date scratching instruction', '.date-heading > p:last-child'],
        ['foil-title', 'First line on the covered date'],
        ['foil-title-accent', 'Emphasis on the covered date', '.foil-hint > p > em'],
        ['foil-instruction', 'Instruction on the covered date', '.foil-hint > span'],
        ['date-reveal', 'Reveal date button label', '#reveal-date'],
        ['date-status', 'Date reveal status styling', '#date-status', null, samaaStyle],
        ['date-weekday', 'Weekday on the revealed date', '#date-words > .eyebrow', null, samaaStyle],
        ['date-day', 'Wedding day on the revealed date', '.day-number', 'couple.date', samaaDate],
        ['date-month', 'Month on the revealed date', '.month-name', null, samaaStyle],
        ['date-year', 'Year on the revealed date', '.year-number', null, samaaStyle],
        ...['days', 'hours', 'minutes', 'seconds'].flatMap(unit => [
          ['countdown-' + unit + '-value', 'Countdown ' + unit + ' value styling', '#' + unit, null, samaaStyle],
          ['countdown-' + unit + '-label', 'Countdown ' + unit + ' label', '#' + unit + ' + span']
        ]),
        ['date-calendar', 'Save all dates button label', '#our-date [data-calendar="all"]']
      ]),
      ...samaaArt('date', [
        ['date-foil', 'Gold foil on the scratchable date'],
        ['date-petals', 'Falling petals around the date']
      ]),
      ...images('date', [
        ['date-backdrop', 'Jasmine courtyard behind the date', '.date-backdrop'],
        ['date-medallion', 'Celestial date medallion frame', '.date-frame-art'],
        ['date-lantern', 'Lantern around the date medallion', '#our-date .ambient-lantern'],
        ['date-branch', 'Jasmine branch around the date medallion', '.date-branch']
      ]),
      ...samaaMoonlitText('photos', [
        ['album-eyebrow', 'Wording above the album heading', '.memories-stage > .eyebrow'],
        ['album-title', 'Album heading first line'],
        ['album-title-accent', 'Album heading emphasis', '#memories-title > em'],
        ['album-intro', 'Album introduction', '.memories-stage > .section-caption'],
        ['album-instruction', 'Album opening instruction', '.album-instruction'],
        ['album-viewer-close', 'Enlarged photo close button symbol', '#gallery > .dialog-close', null, samaaSymbol],
        ['album-viewer-caption', 'Enlarged photo caption styling', '#gallery-caption', null, samaaStyle],
        ['album-viewer-counter', 'Enlarged photo counter styling', '#gallery-counter', null, samaaStyle],
        ['album-viewer-previous', 'Previous memory button label', '#gallery-previous'],
        ['album-viewer-next', 'Next memory button label', '#gallery-next']
      ]),
      ...images('photos', [
        ['album-lantern', 'Lantern above the album', '#memories .ambient-lantern'],
        ['album-branch', 'Jasmine branch below the album', '.memories-branch']
      ]),
      ...samaaPhotos,
      ...samaaMoonlitText('venue', [
        ['venue-eyebrow', 'Wording above the venue heading', '.venue-heading > .eyebrow'],
        ['venue-title', 'Venue heading first line'],
        ['venue-title-accent', 'Venue heading emphasis', '#venue-title > em'],
        ['venue-name', 'Venue name', samaaBind('#venue', 'venue.name'), 'venue.name', { maxLength: 180 }],
        ['venue-city', 'Venue city', samaaBind('#venue', 'venue.city'), 'venue.city', { maxLength: 180 }],
        ['venue-address', 'Venue address', samaaBind('#venue', 'venue.address'), 'venue.address', { maxLength: 500 }],
        ['venue-directions', 'Venue directions button label', '.venue-heading > .outline-button'],
        ['venue-note', 'Venue note', samaaBind('#venue', 'venue.note'), 'venue.note', { maxLength: 2000 }]
      ]),
      ...images('venue', [
        ['venue-art', 'Venue illustration or photograph', '.venue-backdrop'],
        ['venue-lantern', 'Lantern above the venue', '#venue .ambient-lantern'],
        ['venue-branch', 'Jasmine branch below the venue', '.venue-branch']
      ]),
      ...samaaMoonlitText('details', [
        ['details-title', 'Guest guide heading', '#guest-guide-title'],
        ['details-attire-title', 'Guest guide dress code heading'],
        ['details-arrival-title', 'Guest guide arrival heading'],
        ['details-venue-title', 'Guest guide venue heading'],
        ['details-arrival', 'Arrival guidance', samaaBind('#guest-details', 'details.arrival'), 'details.arrival', { maxLength: 2000 }],
        ['details-attire', 'Attire guidance', samaaBind('#guest-details', 'details.attire'), 'details.attire', { maxLength: 2000 }]
      ]),
      ...images('details', [
        ['details-guide-scene', 'Guest guide scene artwork', '#guest-details .ea-guest-guide-scene > img'],
        ['details-guide-lantern', 'Guest guide hanging lantern', '#guest-details .ea-guest-guide-accent']
      ]),
      ...samaaMoonlitText('rsvp', [
        ['rsvp-eyebrow', 'Wording above the RSVP heading', '.rsvp-heading > .eyebrow'],
        ['rsvp-title', 'RSVP heading', samaaBind('#rsvp', 'rsvp.heading'), 'rsvp.heading', { maxLength: 180 }],
        ['rsvp-invitation', 'Invitation to reply', samaaBind('#rsvp', 'rsvp.subtext'), 'rsvp.subtext', { maxLength: 1000 }],
        ['rsvp-deadline', 'RSVP deadline', samaaBind('#rsvp', 'rsvp.formattedDeadline'), 'rsvp.deadline', samaaDate],
        ['rsvp-name-label', 'Guest name field label', '#rsvp-form label[for="guest-name"]'],
        ['rsvp-attendance-label', 'Attendance field label', '#rsvp-form label[for="attendance"]'],
        ['rsvp-attending-option', 'Attending option label', '#attendance > option[value="yes"]'],
        ['rsvp-declined-option', 'Declined option label', '#attendance > option[value="no"]'],
        ['rsvp-count-label', 'Guest count field label', '#rsvp-form label[for="guest-count"]'],
        ['rsvp-ceremonies-label', 'Ceremony selection label', '#rsvp-form fieldset > legend'],
        ['rsvp-wish-label', 'Guest wish field label', null],
        ['rsvp-optional-label', 'Guest wish optional label', '#rsvp-form label[for="wishes"] > span:last-child'],
        ['rsvp-submit', 'Send RSVP button label', '#rsvp-form button[type="submit"]'],
        ['rsvp-status', 'Guest reply status styling', '#rsvp-status', null, samaaStyle]
      ]),
      ...images('rsvp', [
        ['rsvp-lantern', 'Lantern above the reply form', '#rsvp .ambient-lantern'],
        ['rsvp-branch', 'Jasmine branch below the reply form', '.rsvp-branch']
      ]),
      ...samaaMoonlitText('closing', [
        ['closing-eyebrow', 'Wording above the closing names', '#closing > .eyebrow'],
        ['closing-bride', "Bride's name in the closing", samaaBind('#closing', 'couple.bride'), 'couple.bride', samaaName],
        ['closing-separator', 'Closing name separator', '.footer-names > em', null, samaaSymbol],
        ['closing-groom', "Groom's name in the closing", samaaBind('#closing', 'couple.groom'), 'couple.groom', samaaName],
        ['closing-note', 'Handwritten closing line', samaaBind('#closing', 'closing.line'), 'closing.line', { maxLength: 500 }],
        ['closing-replay', 'Replay opening button label', '#replay'],
        ['closing-motion', 'Motion preference button label styling', '#motion-toggle', null, samaaStyle]
      ]),
      ...images('closing', [
        ['closing-lantern', 'Lantern on the closing page', '#closing .ambient-lantern'],
        ['closing-branch', 'Jasmine branch on the closing page', '.footer-flowers']
      ])
    ];
});
