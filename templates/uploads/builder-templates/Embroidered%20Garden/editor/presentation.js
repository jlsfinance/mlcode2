/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name date time venue eventAddress description dress calendarLabel mapLabel",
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
      "date": 10,
      "eventAddress": 500
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['embroidered-garden-duo'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ images, nativeText, nameInput, dateInput }) {
  const embroideredText = nativeText('embroidered');
  return [
      ...embroideredText('opening', [
        ['opening-instruction', 'Open invitation button label', '#open-invitation > .tap-label'],
        ['opening-skip', 'Skip opening button label', '#skip-opening'],
        ['seal-monogram', 'Seal initials', '#intro .dynamic-monogram', 'couple.crestInitials', {
          maxLength: 12, singleLine: true, placeholder: 'Use initials from your names'
        }]
      ]),
      ...images('opening', [
        ['hero-art', 'Embroidered villa and garden backdrop', '#backdrop-material'],
        ['curtain-closed', 'Closed curtain artwork', '#curtain-material'],
        ['curtain-open', 'Open curtain material', '#curtain-open-material'],
        ['curtain-pearls', 'Curtain pearl artwork', '#curtain-pearl-material'],
        ['opening-seal', 'Opening seal artwork', '#intro .seal-art'],
        ['opening-valance-left', 'Left curtain valance', '.valance-piece-0 > img'],
        ['opening-valance-centre', 'Centre curtain valance', '.valance-piece-1 > img'],
        ['opening-valance-right', 'Right curtain valance', '.valance-piece-2 > img']
      ]),
      ...embroideredText('couple', [
        ['cover-bride', "Bride's name on the first page", '#intro [data-bind="name1"]', 'couple.bride', nameInput],
        ['cover-groom', "Groom's name on the first page", '#intro [data-bind="name2"]', 'couple.groom', nameInput],
        ['cover-name-separator', 'First-page name separator', '[data-embroidered-layer="cover-name-separator"]', null, { maxLength: 12 }],
        ['cover-date', 'Date on the first page', '#intro [data-bind="date"]', 'couple.date', dateInput]
      ]),
      ...embroideredText('welcome', [
        ['welcome-title', 'Welcome heading', '#welcome-art [data-bind="welcomeTitle"]', 'welcome.title', { maxLength: 180 }],
        ['welcome-message', 'Welcome wording', '#welcome-art [data-bind="welcomeText"]', 'welcome.text', { maxLength: 2000 }]
      ]),
      ...images('welcome', [['welcome-art', 'Embroidered swan artwork', '.welcome-plate']]),
      { id: 'couple-photo', section: 'photos', label: 'Couple photograph', selector: '#uploaded-photo',
        kind: 'image', sourcePath: ['photos', 0, 'src'], singlePhotoSource: true },
      { id: 'couple-photo-caption', section: 'photos', label: 'Couple photograph caption', selector: '#couple-caption',
        kind: 'text', sourcePath: ['photos', 0, 'caption'], maxLength: 500, nativeText: true,
        whenPresent: true, sourcePresenceOnly: true, presencePath: ['photos', 0, 'src'] },
      ...embroideredText('photos', [
        ['portrait-bride', "Bride's name below the photograph", '#couple-photo [data-bind="name1"]', 'couple.bride', nameInput],
        ['portrait-groom', "Groom's name below the photograph", '#couple-photo [data-bind="name2"]', 'couple.groom', nameInput]
      ]),
      ...embroideredText('date', [
        ['countdown-title', 'Countdown heading', '[data-copy="countdown.title"]'],
        ...['Days', 'Hours', 'Minutes'].flatMap((label, index) => [
          ['countdown-' + label.toLowerCase(), label + ' countdown label', '[data-copy="countdown.' + label.toLowerCase() + '"]'],
          ['countdown-' + label.toLowerCase() + '-value', label + ' countdown value styling', '[data-count="' + index + '"]', null, { nativeText: true }]
        ])
      ]),
      ...images('date', [
        ['countdown-frame', 'Embroidery behind the countdown', '#countdown .countdown-frame'],
        ...['Days', 'Hours', 'Minutes'].map((label,index) => ['countdown-' + label.toLowerCase() + '-medallion', label + ' countdown medallion',
          '#countdown .counter:nth-child(' + (index + 1) + ') .medallion > img'])
      ]),
      ...embroideredText('blessings', [
        ['blessings-invocation', 'Ganesh invocation', '[data-copy="blessing.invocation"]', 'blessings.invocation', { maxLength: 240 }],
        ['blessings-text', 'Wedding blessing wording', '[data-copy="blessing.text"]', 'blessings.text', { maxLength: 2000 }]
      ]),
      ...embroideredText('invite', [
        ['family-introduction', 'Wording above the formal names', '[data-copy="welcome.parents"]', 'invite.blessing', { maxLength: 240 }],
        ['family-bride', "Bride's formal name", '[data-bind="fullName1"]', 'couple.brideFullName', { maxLength: 100, colorRole: 'heading' }],
        ['family-name-separator', 'Formal name separator', '#welcome .couple-names > i', null, { maxLength: 12 }],
        ['family-groom', "Groom's formal name", '[data-bind="fullName2"]', 'couple.groomFullName', { maxLength: 100, colorRole: 'heading' }],
        ['family-invitation', 'Family invitation wording', '[data-copy="welcome.invitation"]', 'invite.text', { maxLength: 2000 }],
        ['family-date', 'Date on the family invitation', '#welcome [data-bind="longDate"]', 'couple.date', dateInput],
        ['family-bride-parents', "Bride's family names", '#family-names [data-bind="family1"]', 'invite.brideFamily', { maxLength: 240 }],
        ['family-groom-parents', "Groom's family names", '#family-names [data-bind="family2"]', 'invite.groomFamily', { maxLength: 240 }]
      ]),
      ...embroideredText('events', [
        ['festivities-title', 'Festivities heading', '[data-copy="festivities.title"]'],
        ['festivities-subtitle', 'Festivities subtitle', '[data-copy="festivities.subtitle"]'],
        ['festivities-note', 'Festivities closing wording', '[data-copy="festivities.note"]'],
        ...['Haldi', 'Mehendi', 'Sangeet'].map(label => {
          const phase = label.toLowerCase();
          return ['event-' + phase + '-number', label + ' medallion number', '[data-function="' + phase + '"] .function-medallion > span', null, { maxLength: 12 }];
        })
      ]),
      ...images('events', ['Haldi', 'Mehendi', 'Sangeet'].map(label => {
        const phase = label.toLowerCase();
        return ['event-' + phase + '-medallion', label + ' embroidered medallion', '[data-function="' + phase + '"] .function-medallion > img'];
      })),
      ...embroideredText('wedding', [
        ['wedding-subtitle', 'Wedding ceremony subtitle', '[data-copy="events.subtitle"]'],
        ['wedding-ceremony', 'Baraat and Varmala wording', '[data-bind="ceremony"]', 'wedding.ceremony', { maxLength: 180 }],
        ['wedding-rituals', 'Dinner and pheras wording', '[data-bind="rituals"]', 'wedding.rituals', { maxLength: 180 }]
      ]),
      ...images('wedding', [
        ['wedding-frame', 'Embroidered ceremony frame', '.ceremony-frame'],
        ['wedding-garland', 'Garland above the celebration guests', '.hanging-garland > img']
      ]),
      ...embroideredText('venue', [['wedding-city', 'Wedding city', '#wedding-events [data-bind="city"]', 'venue.city', { maxLength: 180 }]]),
      ...embroideredText('dress', [
        ['dress-title', 'Dress code heading', '[data-copy="dress.title"]'],
        ['dress-feature', 'Dress code subtitle', '[data-copy="dress.main"]'],
        ['dress-note', 'Dress code guidance', '[data-copy="dress.note"]', 'details.attire', { maxLength: 2000 }]
      ]),
      ...images('dress', [['dress-guests', 'Illustrated celebration guests', '.celebration-guests']]),
      ...embroideredText('story', [
        ['story-heading', 'Story heading', '[data-copy="story.title"]', 'story.heading', { maxLength: 180 }],
        ['story-message', 'Story wording', '[data-copy="story.text"]', 'story.text', { maxLength: 4000 }]
      ]),
      ...images('story', [['story-arch', 'Embroidered arch framing the story', '.story-arch']]),
      ...embroideredText('timeline', [
        ['program-heading', 'Wedding day programme heading', '[data-copy="program.title"]'],
        ['program-note', 'Wedding day programme closing wording', '[data-copy="program.note"]']
      ]),
      ...images('timeline', [['timeline-pearl', 'Pearl on the wedding day timeline', '#timeline-pearl']]),
      ...['arrival', 'ceremony', 'reception', 'dinner', 'afterparty'].flatMap((key, index) => {
        const number = index + 1;
        const presencePath = ['timeline', index];
        const section = 'timeline';
        const label = 'Programme entry ' + number;
        return [
          { id: 'timeline-' + number + '-time', section, label: label + ' time', selector: '[data-time="' + index + '"]',
            kind: 'text', sourcePath: [...presencePath, 'time'], nativeText: true, inputType: 'time', maxLength: 5,
            whenPresent: true, sourcePresenceOnly: true, presencePath },
          { id: 'timeline-' + number + '-title', section, label: label + ' wording', selector: '[data-copy="program.' + key + '"]',
            kind: 'text', sourcePath: [...presencePath, 'title'], nativeText: true, maxLength: 180,
            whenPresent: true, sourcePresenceOnly: true, presencePath },
          { id: 'timeline-' + number + '-art', section, label: label + ' illustration', selector: '.timeline-event:nth-child(' + number + ') > img',
            kind: 'image', whenPresent: true, sourcePresenceOnly: true, presencePath }
        ];
      }),
      ...embroideredText('reception', [['reception-subtitle', 'Reception subtitle', '[data-copy="reception.subtitle"]']]),
      ...images('reception', [
        ['reception-divider', 'Embroidered rose divider', '.recovery-divider'],
        ['reception-venue-art', 'Embroidered reception venue', '#reception .venue-illustration > img']
      ]),
      ...embroideredText('details', [
        ['hospitality-heading', 'Stay and travel heading', '[data-copy="hospitality.title"]'],
        ['hospitality-note', 'Stay and travel wording', '[data-copy="hospitality.text"]', 'details.stay', { maxLength: 2000 }],
        ['hospitality-contact', 'Stay and travel contact', '[data-copy="hospitality.contact"]', 'details.contact', { maxLength: 500 }]
      ]),
      ...embroideredText('gifts', [
        ['gifts-heading', 'Gifts and blessings heading', '[data-copy="gifts.title"]'],
        ['gifts-note', 'Gifts and blessings wording', '[data-copy="gifts.text"]', 'details.gifts', { maxLength: 2000 }]
      ]),
      ...images('gifts', [['gifts-frame', 'Embroidered gift frame', '.gift-frame']]),
      ...embroideredText('rsvp', [
        ['rsvp-heading', 'Guest reply heading', '[data-copy="rsvp.title"]', 'rsvp.heading', { maxLength: 180 }],
        ['rsvp-deadline-intro', 'Wording before the RSVP deadline', '[data-embroidered-layer="rsvp-deadline-intro"]'],
        ['rsvp-deadline', 'Guest reply deadline', '#rsvp [data-bind="deadline"]', 'rsvp.deadline', dateInput],
        ['rsvp-name', 'Guest name field label', '#rsvp-form label:has(input[name="fullName"])'],
        ['rsvp-phone', 'Guest phone field label', '#rsvp-form label:has(input[name="phone"])'],
        ['rsvp-attendance-question', 'Attendance question', '#rsvp-form .attending legend'],
        ['rsvp-yes', 'Accept invitation label', '#rsvp-form label:has(input[value="yes"])'],
        ['rsvp-no', 'Decline invitation label', '#rsvp-form label:has(input[value="no"])'],
        ['rsvp-guest-note', 'Guest reply wording', '[data-copy="rsvp.plusOne"]', 'rsvp.subtext', { maxLength: 1000 }],
        ['rsvp-family-note', 'Wording next to the guest reply instruction', '[data-copy="rsvp.children"]'],
        ['rsvp-guest-count', 'Guest count field label', '#rsvp-form label:has(input[name="guestCount"])'],
        ['rsvp-meal', 'Meal preference field label', '#rsvp-form label:has(select[name="meal"])'],
        ['rsvp-stay', 'Accommodation help checkbox label', '#rsvp-form label:has(input[name="stay"])'],
        ['rsvp-functions', 'Celebration attendance question', '#functions-wrap > legend'],
        ['rsvp-dietary', 'Allergy and dietary field label', '#dietary-wrap'],
        ['rsvp-transport', 'Transport assistance question', '#transport-wrap > legend'],
        ['rsvp-own-transport', 'Own transport option label', '#transport-wrap label:has(input[value="own"])'],
        ['rsvp-shuttle', 'Shuttle assistance option label', '#transport-wrap label:has(input[value="shuttle"])'],
        ['rsvp-message', 'Personal message field label', '#rsvp-form label:has(textarea[name="message"])'],
        ['rsvp-submit', 'Send reply button wording', '#rsvp-form .send-button'],
        ['rsvp-confirmation', 'Reply confirmation heading', '#rsvp-success > h3'],
        ['rsvp-confirmation-status', 'Reply confirmation message styling', '#rsvp-thanks', null, { nativeText: true }],
        ['rsvp-another', 'Add another reply button wording', '#another-response'],
        ['rsvp-delivery-note', 'Reply delivery note styling', '#rsvp-form .form-note', null, { nativeText: true }]
      ]),
      ...images('rsvp', [
        ['rsvp-envelope', 'Embroidered RSVP envelope', '.rsvp-heading .envelope'],
        ['rsvp-topiary', 'Topiary beside the attendance question', '.rsvp-topiary']
      ]),
      ...embroideredText('closing', [
        ['closing-bride', "Bride's name on the farewell", '.invitation-footer [data-bind="name1"]', 'couple.bride', nameInput],
        ['closing-name-separator', 'Farewell name separator', '.footer-title i', null, { maxLength: 12 }],
        ['closing-groom', "Groom's name on the farewell", '.invitation-footer [data-bind="name2"]', 'couple.groom', nameInput],
        ['closing-date', 'Date on the farewell', '.invitation-footer [data-bind="date"]', 'couple.date', dateInput],
        ['closing-note', 'Farewell wording', '[data-copy="footer.note"]', 'closing.line', { maxLength: 500 }]
      ]),
      ...images('closing', [['closing-villa', 'Embroidered villa on the farewell', '.footer-garden > img']])
    ];
});
