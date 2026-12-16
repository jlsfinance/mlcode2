/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name punjabi eventLabel date time venue address description dress dressLabel moreLabel closeLabel mapLabel calendarLabel photo",
    "overrides": {
      "time": {
        "inputType": "time"
      },
      "venue": {
        "label": "Venue name"
      }
    },
    "limits": {
      "name": 180,
      "time": 5,
      "venue": 180,
      "description": 2000,
      "dress": 500,
      "address": 500,
      "punjabi": 100
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['royal-punjabi'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ images, motiText, collection }) {
  const punjabiDerivedText = { nativeText: true };
  const punjabiDate = { inputType: 'date' };
  const punjabiTime = { inputType: 'time' };
  const fixedPunjabiTexture = { fixedFrame: true };
  const punjabiText = (section, rows) => motiText(section, rows.map(([id, label, selector, ...options]) =>
    [id, label, selector || '[data-punjabi-layer="' + id + '"]', ...options]));
  const punjabiImages = (section, rows) => images(section, rows.map(([id, label, selector, options]) =>
    [id, label, selector || 'img[data-punjabi-art="' + id + '"]', options]));
  const punjabiLayers = [
    ...punjabiText('opening', [
      ['gate-groom-title', "Gate groom's label", '.gate-name.name-left > small'],
      ['gate-groom', "Gate groom's name", '.gate-name.name-left > span', 'couple.groom'],
      ['gate-bride-title', "Gate bride's label", '.gate-name.name-right > small'],
      ['gate-bride', "Gate bride's name", '.gate-name.name-right > span', 'couple.bride'],
      ['gate-mobile-title', 'Phone gate subtitle', '.gate-mobile-names > small'],
      ['gate-mobile-groom', "Phone gate groom's name", null, 'couple.groom'],
      ['gate-mobile-separator', 'Phone gate name separator'],
      ['gate-mobile-bride', "Phone gate bride's name", null, 'couple.bride'],
      ['gate-open-label', 'Gate opening prompt', '.banner-art > span', null, { pickPointerEvents: true }]
    ]),
    ...punjabiImages('opening', [
      ['gate-plate-desktop', 'Wide painted palace doors', null, fixedPunjabiTexture],
      ['gate-plate-phone', 'Phone painted palace doors', null, fixedPunjabiTexture],
      ['gate-valance', 'Phone gate valance', null, fixedPunjabiTexture],
      ['gate-arch-desktop', 'Wide palace arch illustration'],
      ['gate-arch-phone', 'Phone palace arch illustration'],
      ['gate-banner-desktop', 'Wide opening scroll illustration'],
      ['gate-banner-phone', 'Phone opening scroll illustration']
    ]),
    ...punjabiText('couple', [
      ['hero-greeting', 'First-page greeting', '.hero-script > em'],
      ['hero-groom', "First-page groom's name", '.hero-names h1 > span:first-child', 'couple.groom', { replaceContents: true }],
      ['hero-separator', 'First-page name separator', '.hero-names h1 > i'],
      ['hero-bride', "First-page bride's name", '.hero-names h1 > span:last-child', 'couple.bride', { replaceContents: true }],
      ['hero-scroll-label', 'Scroll prompt', '#hero-scroll-prompt > span:first-child']
    ]),
    ...punjabiImages('couple', [
      ['hero-art-desktop', 'Wide courtyard photograph', '#hero-image'],
      ['hero-art-phone', 'Phone courtyard photograph']
    ]),
    ...punjabiText('invite', [
      ['invite-cover-kicker', 'Card cover heading', '.cover-title > small'],
      ['invite-cover-groom', "Card cover groom's name", '.cover-names > strong:first-child', 'couple.groom'],
      ['invite-cover-separator', 'Card cover name separator', '.cover-names > i'],
      ['invite-cover-bride', "Card cover bride's name", '.cover-names > strong:last-child', 'couple.bride'],
      ['invite-cover-date', 'Card cover wedding date', '.cover-date', 'couple.date', punjabiDate],
      ['invite-cover-greeting', 'Card cover greeting', '.cover-greeting'],
      ['invite-cord-hint', 'Golden cord instruction'],
      ['invite-prayer-symbol', 'Opening prayer symbol', '.paper-prayer > strong'],
      ['invite-prayer-punjabi', 'Opening prayer in Punjabi', '.paper-prayer > span'],
      ['invite-prayer-latin', 'Opening prayer transliteration', '.paper-prayer > small'],
      ['invite-blessing-first', 'Elder blessing first line'],
      ['invite-blessing-second', 'Elder blessing second line'],
      ['invite-intro-first', 'Invitation wording first line'],
      ['invite-intro-second', 'Invitation wording second line'],
      ['invite-intro-emphasis', 'Invitation ceremony greeting', '.paper-intro > p > em'],
      ['invite-intro-ending', 'Invitation wording ending'],
      ['invite-groom', "Card groom's name", '.paper-couple > h2:first-child', 'couple.groom'],
      ['invite-groom-family', "Card groom's parents", '.paper-couple > .parent-line:nth-child(2)', 'invite.groomFamily'],
      ['invite-separator', 'Card name separator', '.paper-couple > .weds'],
      ['invite-bride', "Card bride's name", '.paper-couple > h2:nth-child(4)', 'couple.bride'],
      ['invite-bride-family', "Card bride's parents", '.paper-couple > .parent-line:nth-child(5)', 'invite.brideFamily'],
      ['invite-date', 'Card wedding date', '.paper-date', 'couple.date', punjabiDate],
      ['invite-venue', 'Card venue name', '.paper-venue', 'venue.name']
    ]),
    ...punjabiImages('invite', [
      ['invite-paper', 'Invitation paper artwork', '#book > .paper-art'],
      ['invite-cover-art', 'Rollout card artwork', '#book-cover > img'],
      ['invite-tassel', 'Golden tassel', '#cord > img']
    ]),
    ...punjabiText('blessing', [
      ['blessing-heading', 'Family blessing heading', '.blessing-copy > .script', 'invite.blessing'],
      ['blessing-message', 'Family blessing message', '.blessing-copy > .word-reveal', 'invite.text', { replaceContents: true }],
      ['countdown-title', 'Countdown heading', '.blessing-copy > .eyebrow'],
      ...['days','hours','minutes','seconds'].flatMap(unit => [
        ['countdown-' + unit + '-value', 'Countdown number: ' + unit, '#' + unit, null, punjabiDerivedText],
        ['countdown-' + unit + '-label', 'Countdown label: ' + unit, '#' + unit + ' + span']
      ])
    ]),
    ...punjabiText('date', [
      ['date-heading', 'Save-the-date heading', '#date .section-heading > h2'],
      ['date-instruction', 'Date section instruction', '#date .section-heading > p'],
      ['date-revealed-kicker', 'Date card introduction', '.date-content > .script'],
      ['date-revealed', 'Wedding date', '.date-content > h3', 'couple.date', punjabiDate],
      ['date-time', 'Ceremony time', null, 'couple.time', punjabiTime],
      ['date-time-suffix', 'Ceremony time suffix'],
      ['date-revealed-note', 'Date card message', '.date-content > small'],
      ['date-scratch-hint', 'Scratch card prompt', '.scratch-hint'],
      ['date-reveal-button', 'Reveal button', '#reveal-date']
    ]),
    ...punjabiText('portraits', [
      ['portraits-kicker', 'Couple portrait subtitle', '#couple .section-heading > p'],
      ['portraits-heading', 'Couple portrait heading', '#couple .section-heading > h2'],
      ...['groom', 'bride'].flatMap((side, index) => {
        const profile = '.couple-portrait:nth-child(' + (index + 1) + ')';
        return [
          ['portrait-' + side + '-title', 'Portrait label: ' + side, profile + ' > .script'],
          ['portrait-' + side + '-name', 'Portrait name: ' + side, profile + ' > h3', 'couple.' + side],
          ['portrait-' + side + '-parents', 'Portrait parents: ' + side, profile + ' > p:last-child', 'invite.' + side + 'Family']
        ];
      })
    ]),
    ...punjabiImages('portraits', ['groom', 'bride'].flatMap((side, index) => {
      const profile = '.couple-portrait:nth-child(' + (index + 1) + ')';
      return [
        ['portrait-' + side + '-image', 'Portrait photograph: ' + side, profile + ' .portrait-window > img'],
        ['portrait-' + side + '-frame', 'Jewelled portrait frame: ' + side, profile + ' .portrait-frame']
      ];
    })),
    ...punjabiText('story', [
      ['story-kicker', 'Love story subtitle', '#story .section-heading > p'],
      ['story-heading', 'Love story heading', '#story .section-heading > h2', 'story.heading']
    ]),
    ...collection('story', 'story-moment', 'Story chapter', 3, position => '[data-punjabi-story="' + position + '"]', [
      ['year', 'date or year', ' .story-chapter', 'text', 'year'],
      ['year-number', 'framed year', ' .story-year strong', 'text', null, punjabiDerivedText],
      ['title', 'title', ' .story-copy > h3', 'text', 'title'],
      ['message', 'message', ' .story-copy > p', 'text', 'text'],
      ['frame', 'jewelled frame', ' .story-year > img', 'image']
    ], ['story', 'items']),
    ...punjabiText('family', [
      ['family-kicker', 'Family section subtitle', '#family .section-heading > p'],
      ['family-heading', 'Family section heading', '#family .section-heading > h2'],
      ['family-groom-title', "Groom's family heading", '#family > h3.family-title:first-of-type'],
      ['family-bride-title', "Bride's family heading", '#groom-family + h3.family-title']
    ]),
    ...['groom', 'bride'].flatMap(side => collection('family', side + '-relative',
      (side === 'groom' ? 'Groom' : 'Bride') + ' relative', 3, position => '[data-punjabi-relative="' + side + '-' + position + '"]', [
        ['image', 'portrait', ' img[data-punjabi-relative-image]', 'image', 'image'],
        ['frame', 'jewelled frame', ' img[data-punjabi-relative-frame]', 'image'],
        ['name', 'name', ' h4', 'text', 'name'],
        ['role', 'role', ' small', 'text', 'role']
      ], ['family', side])),
    ...punjabiText('events', [
      ['events-kicker', 'Festivities subtitle', '#festivities .section-heading > p'],
      ['events-heading', 'Festivities heading', '#festivities .section-heading > h2']
    ]),
    ...punjabiText('photos', [
      ['gallery-punjabi', 'Gallery subtitle in Punjabi', '#gallery .section-heading > .punjabi'],
      ['gallery-kicker', 'Gallery subtitle', '#gallery .section-heading > .script'],
      ['gallery-heading', 'Gallery heading', '#gallery .section-heading > h2'],
      ['gallery-description', 'Gallery description', '#gallery > .gallery-description'],
      ['gallery-more-label', 'More photographs button', null, null, { ...punjabiDerivedText, whenPresent: true }]
    ]),
    ...collection('photos', 'gallery-photo', 'Gallery photograph', 12, position => '[data-punjabi-photo="' + position + '"]', [
      ['image', 'image', ' img[data-punjabi-gallery-image]', 'image', 'src'],
      ['label', 'category label', ' .gallery-label', 'text', 'label'],
      ['caption', 'caption', ' .gallery-caption', 'text', 'caption']
    ], ['photos']),
    ...punjabiText('venue', [
      ['venue-kicker', 'Venues subtitle', '#venues .section-heading > p'],
      ['venue-heading', 'Venues heading', '#venues .section-heading > h2']
    ]),
    ...Array.from({ length: 6 }, (_, index) => {
      const number = index + 1;
      const venue = '[data-punjabi-venue="' + number + '"]';
      return [
        ...punjabiText('venue', [
          ['venue-' + number + '-label', 'Venue ' + number + ' card label', venue + ' .venue-copy > .eyebrow'],
          ['venue-' + number + '-tag', 'Venue ' + number + ' celebration list', venue + ' .venue-tags', null, punjabiDerivedText],
          ['venue-' + number + '-name', 'Venue ' + number + ' name', venue + ' h3', null, punjabiDerivedText],
          ['venue-' + number + '-address-label', 'Venue ' + number + ' address label', venue + ' [data-venue-address-label]'],
          ['venue-' + number + '-address', 'Venue ' + number + ' address', venue + ' [data-venue-address]', null, punjabiDerivedText],
          ['venue-' + number + '-schedule-label', 'Venue ' + number + ' schedule label', venue + ' [data-venue-schedule-label]'],
          ['venue-' + number + '-schedule', 'Venue ' + number + ' schedule', venue + ' [data-venue-schedule]', null, punjabiDerivedText],
          ['venue-' + number + '-directions', 'Venue ' + number + ' directions label', venue + ' [data-venue-directions]']
        ]),
        ...punjabiImages('venue', [
          ['venue-' + number + '-flower-top', 'Venue ' + number + ' left directions ornament', venue + ' .venue-flower-top'],
          ['venue-' + number + '-flower-bottom', 'Venue ' + number + ' right directions ornament', venue + ' .venue-flower-bottom']
        ])
      ].map(slot => ({ ...slot, whenPresent: true }));
    }).flat(),
    ...punjabiText('rsvp', [
      ['rsvp-kicker', 'RSVP subtitle', '#rsvp .section-heading > p'],
      ['rsvp-heading', 'RSVP heading', '#rsvp .section-heading > h2'],
      ['rsvp-form-title', 'RSVP form heading', '.rsvp-form-title', 'rsvp.heading'],
      ['rsvp-groom', "RSVP groom's name", null, 'couple.groom'],
      ['rsvp-names-separator', 'RSVP name separator'],
      ['rsvp-bride', "RSVP bride's name", null, 'couple.bride'],
      ['rsvp-note', 'RSVP invitation note', null, 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', null, 'rsvp.deadline', punjabiDate],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-heading', 'Attendance question', '#rsvp-form > fieldset > legend'],
      ['attendance-label', 'Accept RSVP heading', '.attendance-choice:first-child strong'],
      ['attendance-note', 'Accept RSVP note', '.attendance-choice:first-child small'],
      ['attendance-decline-label', 'Decline RSVP heading', '.attendance-choice:last-child strong'],
      ['attendance-decline-note', 'Decline RSVP note', '.attendance-choice:last-child small'],
      ['guest-count-label', 'Number of guests heading', '#guest-count-group > label'],
      ['guest-count-note', 'Party-size note', '.guest-stepper > span'],
      ['guest-blessing-label', 'Private guest blessing label', 'label[for="guest-blessing"]'],
      ['rsvp-submit-label', 'Send RSVP button'],
      ['rsvp-confirmation-title', 'RSVP confirmation heading', '.rsvp-thanks'],
      ['rsvp-confirmation-status', 'RSVP confirmation message', '.rsvp-receipt', null, punjabiDerivedText],
      ['rsvp-confirmation-date', 'RSVP confirmation closing line', '.rsvp-personal', null, punjabiDerivedText]
    ]),
    ...punjabiImages('rsvp', [['rsvp-paper', 'RSVP paper artwork', null, fixedPunjabiTexture]]),
    ...punjabiText('wishes', [['wishes-heading', 'Wishes wall heading', '#wishes .section-heading > h2']]),
    ...collection('wishes', 'wish', 'Wish', 12, position => '[data-punjabi-wish="' + position + '"]', [
      ['message', 'message', ' > p', 'text', 'message'],
      ['name', 'name', ' cite > span', 'text', 'name'],
      ['role', 'role', ' > small', 'text', 'role']
    ], ['wishes']),
    ...punjabiText('contact', [
      ['contact-kicker', 'Contact subtitle', '#contact .section-heading > p'],
      ['contact-heading', 'Contact heading', '#contact .section-heading > h2'],
      ['contact-intro', 'Contact introduction', '.contact-intro'],
      ...['groom', 'bride'].flatMap((side, index) => {
        const profile = '.contact-grid > article:nth-child(' + (index + 1) + ')';
        return [
          ['contact-' + side + '-heading', 'Contact group: ' + side, profile + ' > h3'],
          ['contact-' + side + '-avatar', 'Contact initials: ' + side, profile + ' .contact-avatar', null, punjabiDerivedText],
          ['contact-' + side + '-name', 'Contact name: ' + side, profile + ' .contact-person-copy > p', 'contact.' + side + 'Name'],
          ['contact-' + side + '-role', 'Contact role: ' + side, profile + ' .contact-person-copy > small', 'contact.' + side + 'Role'],
          ['contact-' + side + '-phone', 'Phone number: ' + side, profile + ' .contact-person-copy > a', 'contact.' + side + 'Phone']
        ];
      })
    ]),
    ...punjabiText('closing', [
      ['closing-groom', "Closing groom's name", null, 'couple.groom'],
      ['closing-separator', 'Closing name separator'],
      ['closing-bride', "Closing bride's name", null, 'couple.bride'],
      ['closing-date', 'Closing wedding date', '#closing > .eyebrow', 'couple.date', punjabiDate],
      ['hashtag-text', 'Hashtag copy button', null, 'couple.hashtag'],
      ['closing-line', 'Family sign-off', null, 'closing.line'],
      ['replay-label', 'Replay invitation button']
    ])
  ];
  return punjabiLayers;
});
