/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Opening keepsake"],
    ["hero","Welcome"],
    ["invitation","Formal invitation","invite.show"],
    ["events","Celebrations"],
    ["story","Our story","story.show"],
    ["gallery","Photographs","gallery.show"],
    ["travel","Guest details","travel.show"],
    ["rsvp","Guest replies","rsvp.show"],
    ["closing","Closing message","closing.show"]
  ],
  legacyChapterTargets: {"opening":"#gate","hero":"#home","invitation":"#invitation","events":"#events","story":"#story","gallery":"#gallery","travel":"#travel","countdown":"#countdown","rsvp":"#rsvp","closing":"#closing-message"},
  id: "sargam",
  family: "classic",
  classicModel: "SargamModel",
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
    ]
  },
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','travel','rsvp','sections','music'],
  classicCopy: { invitationTitle:'Sealed with love', invitationHint:'Guests touch the ruby seal to unfold your family invitation.', eventsHint:'Choose a living ceremony scene, or use your own still photograph.', scenes:[['mehendi','Jasmine garden'],['sangeet','Evening music'],['vows','Pearl mandap']], previewHint:'pull or tap the keepsake to begin', musicTitle:'A melody of forever', soundtrack:'Use Sargam soundtrack', footer:'Original films · Personal photographs · Guest RSVP' },
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name date time venue description dress dressLabel mapLabel photo"
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['sargam'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ slots, numbered, guestCardSlots, galleryCards, names, firstPage, familyCard, story, travel, closing }) {
  return [
      ...slots('Opening', [
        ['opening-title', 'Opening instruction', '.sg-prompt'],
        ['opening-hint', 'Alternative opening instruction', '.sg-hint'],
        ['opening-enter', 'Enter invitation button', '#skip-opening'],
        ['opening-art', 'Opening palace artwork', '#gate-scene > .sg-palace', 'image'],
      ]),
      ...firstPage([
        ['hero-blessing-first', 'Blessing first line', '.hero-blessing > span:first-child'],
        ['hero-blessing-second', 'Blessing second line', '.hero-blessing > span:last-child'],
        ['hero-scroll', 'Scroll instruction', 'a.scroll-cue > span:first-child'],
      ], '#home picture.scene-picture > img.scene-art'),
      ...slots('Formal invitation', [
        ['invite-intro', 'Introduction', '#invitation > .section-heading > .eyebrow'],
        ['invite-title', 'Invitation heading', '#invitation > .section-heading > h2'],
        ['invite-card-intro', 'Card introduction', '#invitation-card > .eyebrow'],
        ['invite-request', 'Invitation wording', '#invitation-card .invite-request'],
        ['invite-envelope-label', 'Envelope caption', '.folio-monogram > small'],
        ['invite-bride-family-label', 'Bride family label', '#invitation-card .families > div:first-child .label'],
        ['invite-groom-family-label', 'Groom family label', '#invitation-card .families > div:last-child .label'],
        ['invite-link', 'Continue to celebrations button', '#invitation-card > a.text-button'],
        ['invite-unfold', 'Unfold letter button', '#open-letter'],
        ['invite-read', 'Read letter without animation button', '#skip-letter'],
        ['invite-fold', 'Fold letter again button', '#replay-letter'],
        ...familyCard('#invitation-card'),
      ]),
      {id:'events-intro', section:'Celebrations', label:'Celebrations introduction', selector:'#events .celebrations-heading .eyebrow',
        kind:'text', editorWording:true, defaultText:'The celebration journey'},
      {id:'events-heading', section:'Celebrations', label:'Celebrations heading', selector:'#events-title',
        kind:'text', editorWording:true, defaultText:'Our celebrations'},
      ...story,
      ...slots('Story', [
        ['story-intro', 'Story introduction', '#story .section-heading > .eyebrow'],
        ['story-photo', 'Our story photograph', '#story-photo', 'image'],
      ]),
      ...slots('Photographs', [
        ['gallery-intro', 'Photographs introduction', '#gallery .eyebrow'],
        ['gallery-title', 'Photographs heading', '#gallery-title'],
      ]),
      ...galleryCards('#gallery-grid', '.label'),
      // The guest title is broken into independently styled phrases. Feed
      // any full-title wording to that split before styling the phrases.
      ...travel.map(slot => slot.id === 'travel-title'
        ? { ...slot, nativeText: true, nativeOverride: true } : slot),
      ...slots('Guest details', [
        ['travel-intro-label', 'Guest details caption', '#travel .guest-heading > .eyebrow'],
        ['travel-heading-first', 'Guest heading first line', '#travel-title > span:nth-child(1)'],
        ['travel-heading-second', 'Guest heading second line', '#travel-title > span:nth-child(2)'],
        ['travel-heading-third', 'Guest heading third line', '#travel-title > span:nth-child(3)'],
        ['travel-venue-caption', 'Venue caption', '.venue-copy > .eyebrow'],
        ['travel-venue', 'Venue name', '#travel .venue-copy > h3'],
        ['travel-venue-photo', 'Venue illustration', '.venue-portrait > img', 'image'],
      ]).map(slot => slot.id.startsWith('travel-heading-')
        ? { ...slot, nativeText: true, nativeOverride: true, whenPresent: true } : slot),
      ...guestCardSlots('#guest-details'),
      ...slots('Guest replies', [['rsvp-button', 'Reply button label', '#rsvp-button']]),
      ...closing,
      ...slots('Closing', [
        ['closing-intro', 'Sign-off', '#closing-message > .eyebrow'],
        ['closing-hashtag', 'Wedding hashtag', '#closing-message > .hashtag'],
        ['closing-date', 'Closing date', '#closing-date'],
        ['calendar-google', 'Google Calendar button', '#google-calendar'],
        ['calendar-apple', 'Apple Calendar and Outlook button', '#apple-calendar'],
        ['closing-replay', 'Replay opening button', '#replay-opening'],
      ]),
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Opening keepsake"],
    ["hero","Welcome"],
    ["invitation","Formal invitation","invite.show"],
    ["events","Celebrations"],
    ["story","Our story","story.show"],
    ["gallery","Photographs","gallery.show"],
    ["travel","Guest details","travel.show"],
    ["rsvp","Guest replies","rsvp.show"],
    ["closing","Closing message","closing.show"],
    ["countdown","Countdown"]
  ],
  legacyChapterTargets: {"opening":"#gate","hero":"#home","invitation":"#invitation","events":"#events","story":"#story","gallery":"#gallery","travel":"#travel","countdown":"#countdown","rsvp":"#rsvp","closing":"#closing"},
  id: "patjhad",
  family: "classic",
  classicModel: "PatjhadModel",
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
    ]
  },
  moreFamilyNames: true,
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','travel','rsvp','sections','music'],
  classicCopy: { invitationTitle:'A letter for our forever', invitationHint:'Your family names gather on autumn leaves before the invitation opens.', eventsHint:'Choose an autumn celebration scene, or add your own photograph.', scenes:[['garden','Autumn garden'],['evening','Amber evening'],['vows','Garden vows']], previewHint:'brush the leaves aside, then touch the hearts', musicTitle:'A melody for our autumn', soundtrack:'Use the sample instrumental', footer:'Autumn gardens · Personal photographs · Guest RSVP' },
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name dateTime venue description dress dressLabel mapLabel photo"
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['patjhad'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ slots, numbered, guestCardSlots, storyTags, calendars, galleryCards, names, firstPage, familyCard, story, travel, reply, closing }) {
  return [
      ...slots('Opening', [
        ['opening-intro', 'Opening introduction', '.gate-wordmark'],
        ['opening-title', 'Opening heading', '.gate-promise'],
        ...names('opening', '#entry-leaf-motion'),
        ['opening-instruction', 'Opening instruction', '#entry-instruction'],
      ]),
      ...firstPage([['hero-blessing', 'Blessing', '#home .hero-blessing']], '#home .hero-garden'),
      ...slots('Formal invitation', [
        ['invite-title', 'Invitation heading', '#autumn-scroll-title'],
        ['invite-intro', 'Invitation introduction', '.autumn-scroll-heading > p'],
        ['invite-request', 'Invitation wording', '.autumn-scroll-invite'],
        ['invite-signoff', 'Invitation sign-off', '.autumn-scroll-signoff'],
        ...familyCard('#invitation'),
      ]),
      ...slots('Celebrations', [
        ['events-heading', 'Celebrations heading', '#events-heading'],
        ['events-intro', 'Celebrations introduction', '#events .section-intro > p'],
      ]),
      ...story,
      ...slots('Story', [
        ['story-intro', 'Story introduction', '#story .chapter-note'],
        ['story-photo', 'Our story photograph', '#story-photo', 'image'],
      ]),
      ...storyTags,
      ...slots('Photographs', [
        ['gallery-title', 'Photographs heading', '#album-heading'],
        ['gallery-intro', 'Photographs introduction', '#gallery .section-intro > p'],
      ]),
      ...galleryCards('#gallery-list', '.memory-caption', true),
      ...travel,
      ...slots('Guest details', [['travel-checklist', 'Guest checklist heading', '#travel .guest-folio-title']]),
      ...guestCardSlots('#guest-guide'),
      ...slots('Countdown', [['countdown-title', 'Countdown heading', '#countdown-title']]),
      ...calendars,
      ...reply,
      ...closing,
      ...slots('Closing', [
        ['closing-hashtag', 'Wedding hashtag', '#closing > .closing-hashtag'],
        ['closing-replay', 'Replay opening button', '#replay-opening'],
      ]),
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Opening keepsake"],
    ["hero","Welcome"],
    ["invitation","Formal invitation","invite.show"],
    ["events","Celebrations"],
    ["story","Our story","story.show"],
    ["gallery","Photographs","gallery.show"],
    ["travel","Guest details","travel.show"],
    ["rsvp","Guest replies","rsvp.show"],
    ["closing","Closing message","closing.show"],
    ["countdown","Countdown"]
  ],
  legacyChapterTargets: {"opening":"#gate","hero":"#home","invitation":"#invitation","events":"#events","story":"#story","gallery":"#gallery","travel":"#travel","countdown":"#countdown","rsvp":"#rsvp","closing":"#closing"},
  id: "amethyst",
  family: "classic",
  classicModel: "AmethystModel",
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
    ]
  },
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','travel','rsvp','sections','music'],
  classicCopy: { invitationTitle:'The next chapter', invitationHint:'Your family invitation appears inside an opening heart-embossed book.', eventsHint:'Choose a lilac celebration scene, or add your own photograph.', scenes:[['garden','Lilac garden'],['evening','Starlight celebration'],['vows','Garden ceremony']], previewHint:'touch the doors to enter', musicTitle:'A melody for our forever', soundtrack:'Use the sample instrumental', footer:'A purple fantasy · Personal photographs · Guest RSVP' },
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name dateTime venue description dress dressLabel mapLabel photo"
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['amethyst'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ slots, numbered, guestCardSlots, storyTags, calendars, galleryCards, commonGallery, names, firstPage, familyCard, story, travel, reply, closing }) {
  return [
      ...slots('Opening', [
        ['opening-instruction', 'Opening instruction', '#gate-enter [data-bind="gate.hint"]'],
        ['opening-book', 'Opening invitation book', '#book-poster', 'image'],
      ]),
      ...firstPage([
        ['hero-intro', 'First page introduction', '.hero-preface'],
        ['hero-scroll', 'Scroll instruction', 'a.hero-next > span:first-child'],
      ], '#home img.hero-world'),
      ...slots('Formal invitation', [
        ['invite-title', 'Invitation heading', '#invitation-title'],
        ['invite-intro', 'Invitation introduction', '.note-heading-copy > p'],
        ['invite-request', 'Invitation wording', '#family-letter .letter-request'],
        ['invite-bride-family-label', 'Bride family label', '#family-letter .families > div:first-child > span'],
        ['invite-groom-family-label', 'Groom family label', '#family-letter .families > div:last-child > span'],
        ['invite-link', 'Continue to celebrations button', '#family-letter > a'],
        ['invite-open', 'Open letter button', '#read-letter'],
        ...familyCard('#family-letter'),
      ]),
      ...slots('Celebrations', [
        ['events-heading', 'Celebrations heading', '#events-title'],
        ['events-intro', 'Celebrations introduction', '.celebration-heading-copy > p:first-child'],
        ['events-description', 'Celebrations description', '.celebration-heading-copy > .heading-note'],
      ]),
      ...story,
      ...slots('Story', [
        ['story-intro', 'Story introduction', '#story .chapter-note'],
        ['story-photo', 'Our story photograph', '#story-photo', 'image'],
        ['story-photo-caption', 'Our story photograph caption', '.story-photo-wrap > figcaption'],
        ...names('story-signature', '#story .story-signature'),
      ]),
      ...storyTags,
      ...slots('Photographs', [
        ['gallery-title', 'Photographs heading', '#gallery-title'],
        ['gallery-intro', 'Photographs introduction', '#gallery .chapter-heading > p'],
        ['gallery-instruction', 'Photographs instructions', '#gallery .album-hint'],
      ]),
      ...commonGallery,
      ...travel,
      ...slots('Guest details', [
        ['travel-intro-label', 'Guest details caption', '#travel .chapter-heading > p:first-child'],
        ['travel-venue-caption', 'Venue caption', '#travel .venue-note > .chapter-note'],
        ['travel-venue', 'Venue name', '#travel .venue-note > h3'],
        ['travel-artwork', 'Guest arrival artwork', '#travel .arrival-art > img', 'image'],
      ]),
      ...guestCardSlots('#guest-guide'),
      ...slots('Countdown', [
        ['countdown-intro', 'Countdown introduction', '#countdown .chapter-note'],
        ['countdown-title', 'Countdown heading', '#countdown-title'],
      ]),
      ...calendars,
      ...reply,
      ...slots('Guest replies', [['rsvp-intro', 'Reply introduction', '#rsvp .chapter-note']]),
      ...closing,
      ...slots('Closing', [
        ['closing-intro', 'Sign-off', '#closing > p:first-child'],
        ['closing-hashtag', 'Wedding hashtag', '#closing > .hashtag'],
        ['closing-replay', 'Replay opening button', '#replay-opening'],
      ]),
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Opening keepsake"],
    ["hero","Welcome"],
    ["invitation","Formal invitation","invite.show"],
    ["events","Celebrations"],
    ["story","Our story","story.show"],
    ["gallery","Photographs","gallery.show"],
    ["travel","Guest details","travel.show"],
    ["rsvp","Guest replies","rsvp.show"],
    ["closing","Closing message","closing.show"],
    ["countdown","Countdown"]
  ],
  legacyChapterTargets: {"opening":"#gate","hero":"#home","invitation":"#invitation","events":"#events","story":"#story","gallery":"#gallery","travel":"#travel","countdown":"#countdown","rsvp":"#rsvp","closing":"#closing"},
  id: "neelangan",
  family: "classic",
  classicModel: "NeelanganModel",
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
    ]
  },
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','travel','rsvp','sections','music'],
  classicCopy: { invitationTitle:'A keepsake for our forever', invitationHint:'Your family invitation unfolds among painted gardens on warm parchment.', eventsHint:'Choose a matching celebration emblem, or add your own photograph.', scenes:[['mehendi','Mehendi'],['haldi','Haldi'],['evening','Sangeet'],['vows','The Wedding'],['reception','Reception'],['vidaai','Vidaai']], previewHint:'touch the invitation to begin', musicTitle:'A melody for our celebration', soundtrack:'Use the sample instrumental', footer:'Parchment & lapis · Personal photographs · Guest RSVP' },
  legacyCeremonyArtwork: { garden: 'mehendi' },
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name date time venue description dress dressLabel mapLabel photo"
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['neelangan'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ slots, numbered, guestCardSlots, storyTags, calendars, galleryCards, commonGallery, names, firstPage, familyCard, story, travel, reply, closing }) {
  return [
      ...slots('Opening', [
        ['opening-intro', 'Opening introduction', '.portal-introduction > p'],
        ...names('opening', '#gate-title'),
        ['opening-instruction', 'Opening instruction', '#portal-instruction > span'],
        ['opening-detail', 'Opening instruction detail', '#portal-instruction > p'],
      ]),
      ...firstPage([
        ['hero-blessing', 'Blessing', '#home .hero-blessing'],
        ['hero-scroll', 'Scroll instruction', 'a.hero-next > .discover-label'],
      ]),
      ...slots('Formal invitation', [
        ['invite-title', 'Invitation heading', '#invitation-title'],
        ['invite-intro', 'Invitation introduction', '.invitation-introduction > p'],
        ['invite-request', 'Invitation wording', '#invitation .letter-request'],
        ['invite-bride-family-label', 'Bride family label', '.letter-parents:has([data-parents="bride"]) > span'],
        ['invite-groom-family-label', 'Groom family label', '.letter-parents:has([data-parents="groom"]) > span'],
        ...familyCard('#invitation .family-letter'),
      ]),
      ...slots('Celebrations', [
        ['events-heading', 'Celebrations heading', '#events-title'],
        ['events-intro', 'Celebrations introduction', '#events .chapter-heading > p'],
      ]),
      ...story,
      ...slots('Story', [
        ['story-intro', 'Story introduction', '#story .couple-prelude'],
        ['story-bride', 'Bride name', '.couple-name-bride > span'],
        ['story-groom', 'Groom name', '.couple-name-groom > span'],
        ['story-hashtag', 'Story hashtag', '#story .story-hashtag'],
        ['story-photo', 'Our story photograph', '#story-photo', 'image'],
        ['story-photo-fallback', 'Couple illustration', '.couple-portrait-fallback', 'image'],
      ]),
      ...storyTags,
      ...slots('Photographs', [
        ['gallery-title', 'Photographs heading', '#gallery-title'],
        ['gallery-intro', 'Photographs introduction', '#gallery .chapter-heading > p'],
        ['gallery-instruction', 'Photographs instructions', '#gallery .moment-instruction'],
      ]),
      // The album inserts a decorative backdrop before the actual photograph.
      ...commonGallery.map(slot => slot.kind === 'image'
        ? { ...slot, selector: slot.selector + ':not([aria-hidden="true"])' } : slot),
      ...travel,
      ...guestCardSlots('#guest-guide'),
      ...slots('Guest details', [['travel-venue', 'Venue name', '#travel h3[data-bind="couple.venue"]']]),
      ...slots('Countdown', [['countdown-title', 'Countdown heading', '#countdown-title']]),
      ...calendars,
      ...reply,
      ...closing,
      ...slots('Closing', [
        ['closing-date', 'Date as displayed', '#closing [data-date]'],
        ['closing-replay', 'Replay opening button', '#replay-opening'],
      ]),
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Opening keepsake"],
    ["hero","Welcome"],
    ["invitation","Formal invitation","invite.show"],
    ["events","Celebrations"],
    ["story","Our story","story.show"],
    ["gallery","Photographs","gallery.show"],
    ["rsvp","Guest replies","rsvp.show"],
    ["closing","Closing message","closing.show"]
  ],
  legacyChapterTargets: {"opening":"#intro","hero":"#hero","invitation":"#invite","events":"#events","story":"#story","gallery":"#gallery","rsvp":"#rsvp","closing":"#closing"},
  id: "haveli-dusk",
  family: "legacy",
  componentModule: true,
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
    ],
    "schema": {
      "couple": {
        "bride": "text",
        "groom": "text",
        "date": "text",
        "venue": "text",
        "hashtag": "text",
        "whatsapp": "text",
        "tagline": "text",
        "hashtagCustom": "boolean"
      },
      "invite": {},
      "events": [
        {
          "id": "text",
          "name": "text",
          "date": "text",
          "time": "text",
          "venue": "text",
          "desc": "text",
          "dress": "text",
          "mapsLink": "text",
          "icon": "text",
          "image": "text"
        }
      ],
      "gallery": {
        "show": "boolean",
        "layout": "text",
        "photos": [
          "text"
        ]
      },
      "rsvp": {
        "show": "boolean",
        "mode": "text",
        "heading": "text",
        "subtext": "text",
        "btnText": "text",
        "whatsapp": "text",
        "form_url": "text"
      },
      "closing": {
        "show": "boolean",
        "line": "text"
      },
      "story": {
        "show": "boolean",
        "text": "text",
        "tags": [
          "text"
        ]
      }
    }
  },
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','rsvp','sections','music'],
  legacyTargets: {essentials:'#hero',invitation:'#invite'},
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name date time venue description mapLabel photo"
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['haveli-dusk'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ slots }) {
  return [
      ...slots('Opening', [
        ['opening-title', 'Opening heading', '.intro-prompt'],
        ['opening-instruction', 'Opening instruction', '.intro-sub'],
        ['opening-nudge', 'Opening hint', '#introNudge'],
        ['opening-skip', 'Skip opening button', '#skipIntro'],
      ]),
      ...slots('First page', [
        ['hero-intro', 'First page introduction', '#hero .eyebrow'],
        ['hero-bride', 'Bride name', '#hero [data-bind="bride"]'],
        ['hero-groom', 'Groom name', '#hero [data-bind="groom"]'],
        ['hero-date', 'Date as displayed', '#hero .hero-date'],
        ['hero-venue', 'Venue as displayed', '#hero .hero-venue'],
        ['hero-cue', 'Scroll cue', '#scrollCue .cue-label'],
      ]),
      ...slots('Formal invitation', [
        ['invite-blessing', 'Blessing', '#invite [data-bind="blessing"]'],
        ['invite-bride', 'Bride name', '#invite [data-bind="bride"]'],
        ['invite-groom', 'Groom name', '#invite [data-bind="groom"]'],
        ['invite-bride-father', 'Bride father name', '#invite [data-bind="brideFather"]'],
        ['invite-bride-mother', 'Bride mother name', '#invite [data-bind="brideMother"]'],
        ['invite-groom-father', 'Groom father name', '#invite [data-bind="groomFather"]'],
        ['invite-groom-mother', 'Groom mother name', '#invite [data-bind="groomMother"]'],
        ['invite-bride-label', 'Bride family label', '#invite .bk-parents > .who:has(+ .names [data-bind="brideFather"])'],
        ['invite-groom-label', 'Groom family label', '#invite .bk-parents > .who:has(+ .names [data-bind="groomFather"])'],
      ]),
      ...slots('Celebrations', [
        ['events-heading', 'Celebrations heading', '#events .ev-hero .section-title'],
        ['events-intro', 'Celebrations introduction', '#events .ev-hero .eyebrow'],
        ['events-description', 'Celebrations description', '#events .ev-hero-sub'],
        ['events-list-title', 'Event list heading', '#events .ev-subhead-title'],
        ['events-list-note', 'Event list introduction', '#events .ev-subhead-sub'],
        ['events-artwork', 'Celebrations artwork', '#events .ev-hero-bg', 'image'],
      ]),
      { id: 'story-copy', section: 'Story', label: 'Story paragraph', selector: '#story .story-copy',
        kind: 'text', replaceContents: true },
      ...slots('Story', [
        ['story-intro', 'Story heading', '#story .lp-eyebrow'],
        ['story-bride', 'Bride name', '#story [data-bind="bride"]'],
        ['story-groom', 'Groom name', '#story [data-bind="groom"]'],
        ['story-artwork', 'Story backdrop', '#story img.scene-bg', 'image'],
      ]),
      ...slots('Photographs', [
        ['gallery-title', 'Photographs heading', '#gallery .section-title'],
        ['gallery-intro', 'Photographs introduction', '#gallery .eyebrow'],
      ]),
      ...Array.from({ length: 20 }, (_, index) => ({
        id: 'gallery-photo-' + index + '-image', label: 'Photograph ' + (index + 1), section: 'Photographs',
        selector: 'img[data-ea-photo-position="' + index + '"]', kind: 'image', match: 'all',
        presencePath: ['gallery', 'photos', index], whenPresent: true
      })),
      ...slots('Guest replies', [
        ['rsvp-intro', 'Reply introduction', '#rsvp .eyebrow'],
        ['rsvp-heading', 'Reply heading', '#rsvp .rsvp-heading'],
        ['rsvp-message', 'Reply message', '#rsvp [data-bind="rsvpSubtext"]'],
        ['rsvp-button', 'Reply button label', '#rsvpCta > span'],
        ['rsvp-calendar', 'Calendar heading', '#rsvp .sd-label'],
      ]),
      ...slots('Closing', [
        ['closing-intro', 'Sign-off', '#closing .ft-valediction'],
        ['closing-bride', 'Bride name', '#closing [data-bind="bride"]'],
        ['closing-groom', 'Groom name', '#closing [data-bind="groom"]'],
        ['closing-date', 'Date as displayed', '#closing [data-bind="dateLong"]'],
        ['closing-venue', 'Venue as displayed', '#closing [data-bind="venue"]'],
        ['closing-message', 'Closing message', '#closing .closing-line'],
      ]),
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Opening keepsake"],
    ["invitation","Formal invitation","invite.show"],
    ["events","Celebrations"],
    ["story","Our story","story.show"],
    ["gallery","Photographs","gallery.show"],
    ["info","Things to know"],
    ["rsvp","Guest replies","rsvp.show"],
    ["closing","Closing message","closing.show"]
  ],
  legacyChapterTargets: {"opening":"#intro","invitation":"#invite","events":"#events","story":"#couple","gallery":"#gallery","info":"#things","rsvp":"#rsvp","closing":"#closing"},
  legacyBehavior: {"autoGalleryLayout":true,"homeLink":"menuHome","menu":"floatingMenu","defaultMusic":"/wedding-invitations/uploads/builder-templates/Royal%20Pichwai/assets/song/romantic-lofi-vibedepot.mp3","skipPreview":{"scene":"intro","complete":"is-complete","trigger":"skipIntro"},"oldSeed":{"bride":"Aanya","groom":"Rohan","venue":"Udai Bagh, Udaipur"}},
  id: "royal-pichwai",
  family: "legacy",
  componentModule: true,
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
    ],
    "schema": {
      "couple": {
        "bride": "text",
        "groom": "text",
        "date": "text",
        "venue": "text",
        "hashtag": "text",
        "whatsapp": "text",
        "tagline": "text",
        "hashtagCustom": "boolean"
      },
      "invite": {},
      "events": [
        {
          "id": "text",
          "name": "text",
          "date": "text",
          "time": "text",
          "venue": "text",
          "desc": "text",
          "dress": "text",
          "mapsLink": "text",
          "icon": "text",
          "image": "text"
        }
      ],
      "gallery": {
        "show": "boolean",
        "layout": "text",
        "photos": [
          "text"
        ]
      },
      "rsvp": {
        "show": "boolean",
        "mode": "text",
        "heading": "text",
        "subtext": "text",
        "btnText": "text",
        "whatsapp": "text",
        "form_url": "text"
      },
      "closing": {
        "show": "boolean",
        "line": "text"
      },
      "story": {
        "show": "boolean",
        "storyMode": "text",
        "storyText": "text",
        "tags": [
          "text"
        ]
      },
      "thingsToKnow": [
        {
          "id": "text",
          "label": "text",
          "value": "text",
          "linkUrl": "text",
          "linkLabel": "text"
        }
      ]
    }
  },
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','info','rsvp','sections','music'],
  legacyTargets: {essentials:'#invite',invitation:'#invite',story:'#couple',info:'#things'},
  previewTabs: {
    essentials: "#intro",
    invitation: "#invite",
    events: "#events",
    story: "#couple",
    gallery: "#gallery",
    info: "#things",
    rsvp: "#rsvp",
    music: "#intro",
  },
  presentationSections: { 'Guest details': 'info' },
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name dateTime venue description mapLabel photo"
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['royal-pichwai'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ slots, numbered }) {
  return [
      ...slots('Opening', [
        ['opening-instruction', 'Opening instruction', '#intro .pull-label'],
        ['opening-rope-feedback', 'Rope pull feedback', '#pullFeedback'],
        ['opening-bride', 'Bride name', '#introNames > .word:first-child'],
        ['opening-groom', 'Groom name', '#introNames > .word:last-child'],
        ['opening-date', 'Date as displayed', '#introDate'],
        ['opening-venue', 'Venue as displayed', '#introVenue'],
        ['opening-skip', 'Skip opening button', '#skipIntro'],
      ]),
      ...slots('Formal invitation', [
        ['invite-intro', 'Invitation introduction', '#invite .inv-kicker'],
        ['invite-bride', 'Bride name', '#inviteTitle [data-presentation-name="bride"]'],
        ['invite-groom', 'Groom name', '#inviteTitle [data-presentation-name="groom"]'],
        ['invite-bride-family', 'First family line', '#invite .inv-parents > p:first-child'],
        ['invite-groom-family', 'Second family line', '#invite .inv-parents > p:nth-child(2)'],
        ['invite-request', 'Invitation wording', '#invite .inv-occasion'],
        ['invite-date', 'Date as displayed', '#invite .inv-date'],
        ['invite-venue', 'Venue as displayed', '#invite .inv-venue'],
        ['invite-blessing-label', 'Blessing label', '#invite .inv-blessing > .inv-overline'],
        ['invite-blessing-first', 'First blessing line', '#invite .inv-blessing > p:nth-of-type(2)'],
        ['invite-blessing-second', 'Second blessing line', '#invite .inv-blessing > p:nth-of-type(3)'],
        ['invite-blessing-alternative', 'Alternative blessing', '#invite .inv-blessing-alt-line1'],
        ['invite-ceremonies-link', 'Ceremony trail button', '#invite .inv-cta > .inv-btn'],
      ]),
      ...slots('Celebrations', [
        ['events-intro', 'Celebrations introduction', '.evt-eyebrow'],
        ['events-heading', 'Celebrations heading', '#evtTitle'],
      ]),
      ...slots('Story', [
        ['story-intro', 'Story introduction', '.cpl-eyebrow'],
        ['story-names', 'Couple names as displayed', '#cplTitle'],
        ['story-copy', 'Story paragraph', '.cpl-story-body'],
      ]),
      ...slots('Photographs', [
        ['gallery-intro', 'Photographs introduction', '.gal-eyebrow'],
        ['gallery-title', 'Photographs heading', '#galTitle'],
      ]),
      ...numbered('Photographs', 'gallery-frame', 'Photo frame', 20, position =>
        '[data-ea-photo-position="' + (position - 1) + '"]', [
        ['caption', 'caption', selector => 'p' + selector],
      ], ['gallery', 'photos']).map(slot => ({ ...slot, match: 'all' })),
      ...Array.from({ length: 20 }, (_, index) => ({
        id: 'gallery-photo-' + index + '-image', label: 'Photograph ' + (index + 1), section: 'Photographs',
        selector: 'img[data-ea-photo-position="' + index + '"]', kind: 'image', match: 'all',
        presencePath: ['gallery', 'photos', index], whenPresent: true
      })),
      ...slots('Guest details', [
        ['travel-intro', 'Guest details introduction', '.ttk-eyebrow'],
        ['travel-heading', 'Guest details heading', '#ttkTitle'],
        ['travel-subline', 'Guest details description', '.ttk-subline'],
      ]),
      ...numbered('Guest details', 'guest-card', 'Guest card', 12, position =>
        '#ttkGrid > .ttk-card:nth-child(' + position + ')', [
        ['title', 'heading', ' > .ttk-card-title'],
        ['description', 'text', ' > .ttk-card-body'],
        ['directions', 'link wording', ' > .ttk-card-link'],
      ], ['thingsToKnow']).map(slot => {
        // Only venue cards have a directions link. Offer that layer when
        // the current card actually renders it.
        if (!slot.id.endsWith('-directions')) return slot;
        const { presencePath, ...link } = slot;
        return link;
      }),
      ...slots('Guest replies', [
        ['rsvp-intro', 'Reply introduction', '.rsvp-eyebrow'],
        ['rsvp-heading-first', 'Reply heading first line', '.rsvp-hl-will'],
        ['rsvp-heading-second', 'Reply heading second line', '.rsvp-hl-join'],
        ['rsvp-message', 'Reply message', '.rsvp-body'],
        ['rsvp-button', 'Reply button label', '.rsvp-btn-inner'],
        ['rsvp-calendar', 'Calendar heading', '.rsvp-std-heading'],
      ]),
      ...slots('Closing', [
        ['closing-intro', 'Sign-off', '.closing-eyebrow'],
        ['closing-names', 'Couple names as displayed', '#closingTitle'],
        ['closing-message', 'Closing message', '.closing-line'],
        ['closing-date', 'Date as displayed', '.closing-date'],
      ]),
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Opening film"],
    ["hero","Welcome"],
    ["story","Our story","visibility.story"],
    ["countdown","Countdown"],
    ["invitation","Invitation ritual"],
    ["events","Celebrations","visibility.events"],
    ["couple","Our moments","visibility.couple"],
    ["gallery","Photographs","visibility.gallery"],
    ["rsvp","Guest replies","visibility.rsvp"]
  ],
  legacyChapterTargets: {"opening":"#gate","hero":"#home","invitation":"#invitation","events":"#events","story":"#story","gallery":"#gallery","travel":"#travel","countdown":"#countdown","rsvp":"#rsvp","closing":"#closing"},
  legacyBehavior: {"oldSeed":{"bride":"Aanya","groom":"Rohan","venue":"Udai Bagh, Udaipur","date":"2026-12-14"}},
  id: "moonlit-mehfil",
  family: "legacy",
  componentModule: true,
  legacyValidation: {
    "photoCollections": [
      "gallery.photos",
      "coupleSection.moments"
    ],
    "schema": {
      "couple": {
        "bride": "text",
        "groom": "text",
        "date": "text",
        "venue": "text",
        "hashtag": "text",
        "whatsapp": "text",
        "tagline": "text",
        "hashtagCustom": "boolean"
      },
      "story": [
        {
          "kicker": "text",
          "title": "text",
          "copy": "text",
          "mood": "text",
          "image": "text"
        }
      ],
      "events": [
        {
          "id": "text",
          "name": "text",
          "date": "text",
          "time": "text",
          "venue": "text",
          "desc": "text",
          "dress": "text",
          "mapsLink": "text",
          "icon": "text",
          "image": "text"
        }
      ],
      "gallery": {
        "photos": [
          "text"
        ]
      },
      "rsvp": {
        "show": "boolean",
        "mode": "text",
        "heading": "text",
        "subtext": "text",
        "btnText": "text",
        "whatsapp": "text",
        "form_url": "text"
      },
      "visibility": {},
      "coupleSection": {
        "show": "boolean",
        "lede": "text",
        "quote": "text",
        "cite": "text",
        "moments": [
          {
            "num": "text",
            "title": "text",
            "when": "text",
            "date": "text",
            "image": "text"
          }
        ]
      }
    }
  },
  legacyOrder: ['opening','transition','essentials','story','events','couple','gallery','rsvp','sections','music'],
  legacyTargets: {essentials:'.hero-cinema',story:'#story',couple:'#couple'},
  previewTabs: {
    essentials: "#story",
    story: "#tunnel",
    events: "#events",
    couple: "#couple",
    gallery: "#gallery",
    rsvp: "#rsvp",
    music: "#story",
  },
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name dateTime venue description symbol eventLabel mapLabel photo",
    "overrides": {
      "symbol": {
        "sourceKey": "icon"
      }
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['moonlit-mehfil'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ slots, numbered }) {
  return [
      ...slots('Opening', [
        ['opening-title', 'Opening heading', '.op-eye'],
        ['opening-bride', 'Bride name', '.op-titles [data-presentation-name="bride"]'],
        ['opening-groom', 'Groom name', '.op-titles [data-presentation-name="groom"]'],
        ['opening-tagline', 'Opening tagline', '.op-tag'],
        ['opening-date', 'Date as displayed', '.op-meta'],
        ['opening-preloader-tagline', 'Loading tagline', '.preloader .pl-tagline'],
      ]),
      { id: 'opening-preloader-names', section: 'Opening', label: 'Loading names',
        selector: '.preloader .pl-name-script', kind: 'text', replaceContents: true },
      ...slots('First page', [
        ['hero-intro', 'First page introduction', '.hc-eye > span'],
        ['hero-bride', 'Bride name', '.hc-title > .hc-name:first-child', 'text', true],
        ['hero-groom', 'Groom name', '.hc-title > .hc-name:last-child', 'text', true],
        ['hero-tagline', 'First page tagline', '.hc-tag'],
        ['hero-date', 'Date as displayed', '.hc-meta > span:first-child'],
        ['hero-venue', 'Venue as displayed', '.hc-meta > span:last-child'],
        ['hero-cue', 'Scroll cue', '.hc-cue .cue-label'],
        ['hero-picture', 'First page artwork', '.hero-stage > img', 'image'],
        ['hero-date-caption', 'Save the date caption', '.hero-datestamp .ds-lbl'],
        ['hero-location', 'Save the date location', '.hero-datestamp .ds-foot'],
      ]),
      ...slots('Countdown', [
        ['countdown-intro', 'Countdown introduction', '#countdown .eyebrow-line'],
        ['countdown-title', 'Countdown heading', '.countdown-title'],
        ['countdown-date', 'Countdown date', '.countdown-date > strong'],
        ['countdown-location', 'Countdown location', '.countdown-date > [data-countdown-location]'],
        ['countdown-days', 'Days label', '.countdown-grid > div:nth-of-type(1) .cc-label'],
        ['countdown-hours', 'Hours label', '.countdown-grid > div:nth-of-type(2) .cc-label'],
        ['countdown-minutes', 'Minutes label', '.countdown-grid > div:nth-of-type(3) .cc-label'],
        ['countdown-seconds', 'Seconds label', '.countdown-grid > div:nth-of-type(4) .cc-label'],
      ]),
      ...slots('Formal invitation', [
        ['invite-blessing', 'Blessing', '.eyebrow-text'],
        ['invite-bride', 'Bride name', '[data-presentation-invitation] [data-presentation-name="bride"]'],
        ['invite-groom', 'Groom name', '[data-presentation-invitation] [data-presentation-name="groom"]'],
        ['invite-request', 'Invitation wording', '.is-invite-line'],
        ['invite-scratch', 'Scratch card instruction', '.is-hint'],
        ['invite-date-title', 'Revealed date heading', '.is-revealed-content .date-eyebrow'],
        ['invite-date-note', 'Revealed date note', '.is-revealed-content .date-note'],
        ['invite-light', 'Light the lamp button', '.lamp-button > .lamp-label'],
        ['invite-sealed', 'Sealed invitation label', '.invite-prehint > .invite-prehint-eye'],
        ['invite-unveil', 'Unveil invitation instruction', '.invite-prehint > p'],
      ]),
      ...slots('Celebrations', [
        ['events-intro', 'Celebrations introduction', '#events .section-intro > .eyebrow-line'],
        ['events-heading', 'Celebrations heading', '#events .section-intro > h2'],
        ['events-description', 'Celebrations description', '#events .section-intro > p:last-child'],
      ]),
      ...slots('Our moments', [
        ['couple-intro', 'Moments introduction', '.cf-eyebrow > span:first-child, #couple > h2'],
        ['couple-bride', 'Bride name', '.cf-names > .cn-l'],
        ['couple-groom', 'Groom name', '.cf-names > .cn-r'],
        ['couple-description', 'Moments introduction paragraph', '.cf-lede, #couple > p:first-of-type'],
        ['couple-quote', 'Couple quote', '#couple > blockquote, #couple .cf-quote > p'],
      ]),
      ...slots('Photographs', [
        ['gallery-intro', 'Photographs introduction', '#gallery .section-intro > .eyebrow-line'],
        ['gallery-title', 'Photographs heading', '#gallery .section-intro > h2'],
        ['gallery-description', 'Photographs description', '#gallery .section-intro > p:last-child'],
      ]),
      ...Array.from({ length: 20 }, (_, index) => ({
        id: 'gallery-photo-' + index + '-image', label: 'Photograph ' + (index + 1), section: 'Photographs',
        selector: '#gallery [data-ea-gallery-index="' + index + '"] img', kind: 'image',
        presencePath: ['gallery', 'photos', index], whenPresent: true
      })),
      ...numbered('Story', 'story-frame', 'Story chapter', 4, position =>
        '.reel-stage > .reel-scene:nth-child(' + position + ')', [
        ['introduction', 'introduction', ' .reel-kicker'],
        ['heading', 'heading', ' .reel-copy > h2'],
        ['description', 'text', ' .reel-body'],
        ['caption', 'caption', ' .reel-mood > em'],
        ['art', 'photograph', ' .reel-img-inner img', 'image'],
      ]),
      ...slots('Guest replies', [
        ['rsvp-intro', 'Reply introduction', '#rsvp .eyebrow-line'],
        ['rsvp-heading', 'Reply heading', '#rsvp h2'],
        ['rsvp-message', 'Reply message', '#rsvp .finale-card > p:nth-of-type(2)'],
        ['rsvp-date', 'Date as displayed', '#rsvp .finale-date'],
        ['rsvp-guide-heading', 'Guest guide heading', '#moonlit-guest-guide-heading'],
        ['rsvp-guide-scene', 'Guest guide scene artwork', '#rsvp .ea-guest-guide-scene > img', 'image'],
        ['rsvp-guide-lantern', 'Guest guide hanging lantern', '#rsvp .ea-guest-guide-accent', 'image'],
        ['rsvp-guide-venue-title', 'Venue card title', '.moonlit-guide-venue > h4'],
        ['rsvp-venue', 'Venue as displayed', '#rsvp .finale-venue-line > span'],
        ['rsvp-guide-map', 'Directions link label', '#rsvp .finale-map-link'],
        ['rsvp-guide-hashtag-title', 'Hashtag card title', '.moonlit-guide-hashtag > h4'],
        ['rsvp-guide-hashtag', 'Wedding hashtag as displayed', '.moonlit-guide-hashtag > .hashtag-line'],
        ['rsvp-button', 'Reply button label', '#rsvp .rsvp-btn.primary'],
        ['rsvp-calendar', 'Calendar button label', '#rsvp .rsvp-btn.secondary'],
      ]),
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["hero","Welcome","visibility.hero"],
    ["laptop","How it began","visibility.laptop"],
    ["boy","Groom portrait","visibility.boy"],
    ["girl","Bride portrait","visibility.girl"],
    ["extraPortraits","Extra portrait scenes","visibility.extraPortraits"],
    ["countdown","Suspense countdown","visibility.countdown"],
    ["together","Together","visibility.together"],
    ["marquee","Marquee","visibility.marquee"],
    ["photoStrip","Photo strip","visibility.photoStrip"],
    ["scratch","Scratch the date","visibility.scratch"],
    ["events","Celebrations","visibility.events"],
    ["pause","Quiet pause","visibility.pause"],
    ["pullRope","Fireworks finale","visibility.pullRope"],
    ["closing","Closing and replies","visibility.closing"]
  ],
  legacyChapterTargets: {"opening":"#gate","hero":"#home","invitation":"#invitation","events":"#events","story":"#story","gallery":"#gallery","travel":"#travel","countdown":"#countdown","rsvp":"#rsvp","closing":"#closing"},
  legacyBehavior: {"oldSeed":{"bride":"Aanya","groom":"Rohan","venue":"Udai Bagh, Udaipur","date":"2026-12-14"}},
  id: "vivaha",
  family: "legacy",
  componentModule: true,
  legacyValidation: {
    "photoCollections": [
      "story.photoStrip.frames",
      "story.extraPortraits"
    ],
    "schema": {
      "couple": {
        "bride": "text",
        "groom": "text",
        "date": "text",
        "venue": "text",
        "hashtag": "text",
        "whatsapp": "text",
        "tagline": "text",
        "hashtagCustom": "boolean",
        "brideDevanagari": "text",
        "groomDevanagari": "text",
        "timeRaw": "text",
        "timeLabel": "text",
        "weekday": "text",
        "venueShort": "text",
        "city": "text",
        "country": "text",
        "locationLabel": "text",
        "cityTz": "text",
        "cityTzLabel": "text",
        "mapsLink": "text",
        "yearTag": "text",
        "eventDateRange": "text",
        "shortDate": "text",
        "rsvpDeadline": "text"
      },
      "hero": {
        "eyebrow": "text",
        "subtitle": "text",
        "scrollHint": "text"
      },
      "story": {
        "laptop": {
          "chapter": "text",
          "title": "text",
          "intro": "text",
          "codeFile": "text",
          "codeTime": "text",
          "codeSnippet": "text",
          "groomAge": "text",
          "groomRoleLabel": "text",
          "scrollLabel": "text"
        },
        "boy": {
          "chapterLabel": "text",
          "quote": "text",
          "indexLabel": "text"
        },
        "girl": {
          "chapterLabel": "text",
          "quote": "text",
          "indexLabel": "text"
        },
        "together": {
          "caption": "text",
          "subtext": "text"
        },
        "countdown": {
          "numerals": [
            "text"
          ],
          "finalText": "text"
        },
        "photos": {
          "groomLaptop": "text",
          "groomPortrait": "text",
          "bridePortrait": "text"
        },
        "extraPortraits": [
          {
            "id": "text",
            "chapterLabel": "text",
            "name": "text",
            "devanagari": "text",
            "quote": "text",
            "photo": "text",
            "side": "text"
          }
        ],
        "photoStrip": {
          "kicker": "text",
          "title": "text",
          "frames": [
            {
              "src": "text",
              "caption": "text",
              "alt": "text",
              "note": "text",
              "year": "text",
              "span": "text"
            }
          ]
        }
      },
      "events": [
        {
          "id": "text",
          "label": "text",
          "title": "text",
          "subtitle": "text",
          "date": "text",
          "venue": "text",
          "mapsLink": "text",
          "photos": [
            {
              "src": "text",
              "caption": "text",
              "alt": "text",
              "note": "text",
              "year": "text",
              "span": "text"
            }
          ]
        }
      ],
      "scratch": {
        "eyebrow": "text",
        "title": "text",
        "instruction": "text",
        "revealEyebrow": "text",
        "revealTime": "text",
        "revealVenue": "text",
        "afterLine": "text"
      },
      "pause": {
        "label": "text"
      },
      "pullRope": {
        "eyebrow": "text",
        "title": "text",
        "before": "text",
        "after": "text",
        "blessing": "text"
      },
      "closing": {
        "eyebrow": "text",
        "invite": "text",
        "countdownLabel": "text",
        "cta": "text",
        "ctaHref": "text",
        "whatsapp": "text",
        "blessingLine": "text"
      },
      "visibility": {
        "laptop": "boolean",
        "boy": "boolean",
        "girl": "boolean",
        "extraPortraits": "boolean",
        "countdown": "boolean",
        "together": "boolean",
        "marquee": "boolean",
        "photoStrip": "boolean",
        "scratch": "boolean",
        "events": "boolean",
        "pause": "boolean",
        "pullRope": "boolean",
        "closing": "boolean"
      },
      "marquee": [
        "text"
      ]
    },
    "eventPhotos": true,
    "nullableFields": [
      "marquee"
    ]
  },
  legacyOrder: ['essentials','story','photos','events','closing','visibility','music'],
  previewTabs: {
    essentials: "#top",
    story: "#story-start",
    photos: "#our-story",
    events: "#ceremonies",
    closing: "#rsvp",
    visibility: "#top",
  },
  legacyEssentialsLabel: 'Opening · First page',
  preserveLegacyScroll: true,
  presentationSections: { Story: 'laptop', Photographs: 'photoStrip' },
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name category description dateLabel date venueLabel venue directionsLabel mapLabel",
    "overrides": {
      "name": {
        "sourceKey": "title"
      },
      "description": {
        "sourceKey": "subtitle"
      },
      "date": {
        "inputType": "text"
      }
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['vivaha'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ slots, numbered }) {
  return [
      ...slots('First page', [
        ['hero-intro', 'First page introduction', '[data-vivaha-hero-eyebrow]'],
        ['hero-subtitle', 'First page subtitle', '.vivaha-hero-subtitle'],
        ['hero-bride', 'Bride name', '.vivaha-hero-names > .vivaha-hero-name:first-child'],
        ['hero-groom', 'Groom name', '.vivaha-hero-names > .vivaha-hero-name:last-child'],
        ['hero-date', 'Date as displayed', '.vivaha-hero-date'],
        ['hero-details', 'Date and venue line', '.vivaha-hero-meta'],
        ['hero-instruction', 'Scroll cue', '.vivaha-hero-hint > span:first-child'],
        ['hero-picture', 'First page photograph', '.vivaha-hero-art img', 'image'],
      ]),
      ...slots('Story', [
        ['laptop-chapter', 'How we met introduction', '.vivaha-laptop-chapter'],
        ['laptop-title', 'How we met heading', '.vivaha-laptop-title'],
        ['laptop-introduction', 'How we met paragraph', '.vivaha-laptop-intro'],
        ['laptop-scroll', 'How we met scroll instruction', '.vivaha-laptop-scroll'],
      ]),
      { id: 'laptop-photo', section: 'Story', label: 'Laptop story portrait', selector: '#story-start img',
        kind: 'image', sourcePath: ['story', 'photos', 'groomLaptop'] },
      ...slots('Groom portrait', [
        ['groom-scene-name', 'Groom name as displayed', '#boy .vivaha-portrait-name'],
        ['groom-scene-name-hindi', 'Groom name in Devanagari', '#boy .vivaha-portrait-copy h2 > span:not(.vivaha-portrait-name)'],
        ['groom-scene-quote', 'Groom quote', '#boy .vivaha-portrait-copy > p'],
      ]),
      { id: 'groom-scene-image', section: 'Groom portrait', label: 'Groom portrait', selector: '#boy img',
        kind: 'image', sourcePath: ['story', 'photos', 'groomPortrait'] },
      ...slots('Bride portrait', [
        ['bride-scene-name', 'Bride name as displayed', '#girl .vivaha-portrait-name'],
        ['bride-scene-name-hindi', 'Bride name in Devanagari', '#girl .vivaha-portrait-copy h2 > span:not(.vivaha-portrait-name)'],
        ['bride-scene-quote', 'Bride quote', '#girl .vivaha-portrait-copy > p'],
      ]),
      { id: 'bride-scene-image', section: 'Bride portrait', label: 'Bride portrait', selector: '#girl img',
        kind: 'image', sourcePath: ['story', 'photos', 'bridePortrait'] },
      ...slots('Photographs', [
        ['album-heading', 'Photograph section heading', '[data-vivaha-photo-strip] h2'],
      ]),
      ...numbered('Photographs', 'photo-frame', 'Photo frame', 20, position =>
        '[data-vivaha-photo-strip] [data-ea-vivaha-photo="' + position + '"]', [
        ['year', 'year', ' [data-ea-photo-year]'],
        ['caption', 'caption', ' [data-ea-photo-caption]'],
        ['image', 'image', ' img', 'image'],
      ], ['story', 'photoStrip', 'frames']),
      ...slots('Scratch the date', [
        ['scratch-title', 'Scratch card heading', '[data-screen-label="04 Scratch Date"] h2'],
        ['scratch-intro', 'Scratch card introduction', '[data-vivaha-scratch-eyebrow]'],
        ['scratch-instruction', 'Scratch card instruction', '[data-vivaha-scratch-instruction]'],
      ]),
      // Retain legacy presentation keys for invitations that already saved them.
      ...[
        ['mehendi', 'Mehendi heading'],
        ['haldi', 'Haldi heading'],
        ['pheras', 'Pheras heading'],
      ].map(([eventTitleScene, label]) => ({
        id: eventTitleScene + '-heading', section: 'Celebrations', label,
        selector: '#' + eventTitleScene + ' h2', kind: 'text', eventTitleScene
      })),
      ...slots('Fireworks', [['fireworks-title', 'Fireworks heading', '[data-screen-label="06 Pull Rope"] h2']]),
      ...slots('Closing', [
        ['closing-intro', 'Closing introduction', '#rsvp > div.text-center > p:first-child'],
        ['closing-bride', 'Bride name', '#rsvp h2 > span:first-child'],
        ['closing-groom', 'Groom name', '#rsvp h2 > span:last-child'],
        ['closing-message', 'Closing invitation wording', '#rsvp p.max-w-xl'],
        ['closing-reply', 'Reply button label', '#rsvp [data-ea-rsvp] > span:first-child'],
        ['closing-blessing', 'Closing blessing', '[data-vivaha-closing-blessing]'],
      ]),
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Curtain opening"],
    ["cover","Cover"],
    ["unfold","Opening letter"],
    ["album","Photograph ladder"],
    ["stats","Time together"],
    ["polaroids","Memory cards"],
    ["tear","The apology"],
    ["reconcile","Reconciliation"],
    ["scratch","Scratch message"],
    ["doors","Closing and contact"]
  ],
  legacyChapterTargets: {"opening":"#entryGate","cover":"[data-scene=\"cover\"]","unfold":"[data-scene=\"unfold\"]","album":"[data-scene=\"album\"]","stats":"[data-scene=\"stats\"]","polaroids":"[data-scene=\"polaroids\"]","tear":"[data-scene=\"tear\"]","reconcile":"[data-scene=\"reconcile\"]","scratch":"[data-scene=\"scratch\"]","doors":"[data-scene=\"doors\"]"},
  id: "dear-you",
  family: "legacy",
  componentModule: true,
  legacyValidation: {
    "photoCollections": [
      "memories",
      "polaroids"
    ],
    "schema": {
      "from": "text",
      "to": "text",
      "stats": {},
      "letter": {
        "opening": "text",
        "tearLine": "text",
        "reconcile": [
          "text"
        ],
        "closing": "text",
        "signoff": "text",
        "ps": "text"
      },
      "memories": [
        {
          "src": "text",
          "caption": "text",
          "alt": "text",
          "note": "text",
          "year": "text",
          "span": "text"
        }
      ],
      "polaroids": [
        {
          "title": "text",
          "front": "text",
          "back": "text",
          "src": "text"
        }
      ],
      "scratch": {},
      "contact": {
        "whatsapp": "text",
        "phone": "text",
        "location": "text"
      }
    }
  },
  legacyOrder: ['opening','transition','essentials','letter','memories','polaroids','scratch','doors','sections','music'],
  legacyTargets: {essentials:'[data-scene="cover"]',letter:'[data-scene="unfold"]',memories:'[data-scene="album"]',polaroids:'[data-scene="polaroids"]',scratch:'[data-scene="scratch"]',doors:'[data-scene="doors"]'},
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'letters', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['dear-you'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, native }) {
  function door(id, name, selector) {
    return text('doors', [
      [id + '-eyebrow', name + ' small heading', selector + ' .door-eyebrow'],
      [id + '-label', name + ' button wording', selector + ' .door-label'],
      [id + '-note', name + ' note', selector + ' .door-sub']
    ]);
  }
  return [
      ...text('opening', [
        ['opening-title', 'Curtain invitation', '.gate-title em'],
        ['opening-eyebrow', 'Curtain introduction', '.gate-eyebrow'],
        ['opening-hint', 'Curtain gesture instruction', '.gate-sub']
      ]),
      ...text('essentials', [
        ['cover-intro', 'Cover introduction', '.cover-eyebrow'],
        ['cover-greeting', 'Cover greeting', '.cover-title-word:first-child'],
        ['cover-name', 'Name on the cover', '#coverToName'],
        ['cover-note', 'Cover note', '.cover-sub'],
        ['cover-hint', 'Scroll instruction', '.scroll-hint-label'],
        ['apart-intro', 'Days apart introduction', '.scene-stats p:nth-of-type(1)'],
        ['apart-unit', 'Days apart unit', '#statDaysApart + .paper-unit'],
        ['apart-ending', 'Days apart sentence', '.scene-stats p:nth-of-type(3)'],
        ['last-seen', 'Last meeting description', '#statLastSeen'],
        ['together-intro', 'Days together introduction', '.scene-stats p:nth-of-type(5)'],
        ['together-unit', 'Days together unit', '#statDaysTogether + .paper-unit'],
        ['together-ending', 'Days together sentence', '.scene-stats p:nth-of-type(7)'],
        ['stats-note', 'Time together closing note', '.scene-stats p:nth-of-type(8)']
      ]),
      native('essentials', 'apart-count', 'Days apart number', '#statDaysApart'),
      native('essentials', 'together-count', 'Days together number', '#statDaysTogether'),
      ...text('letter', [
        ['unfold-first', 'First line on the unfolding letter', '#unfoldFirstLine'],
        ['unfold-last', 'Second line on the unfolding letter', '.unfold-caption .caption-2'],
        ['tear-line', 'Apology line', '#tearLine'], ['tear-note', 'Apology note', '#tearSub'],
        ['reconcile-1', 'Reconciliation first line', '#reconcile1'],
        ['reconcile-2', 'Reconciliation second line', '#reconcile2'],
        ['reconcile-3', 'Reconciliation final line', '#reconcile3']
      ]),
      ...images('letter', [
        ['unfold-art', 'Unfolding letter background photograph', '#unfoldPhoto'],
        ['tear-art', 'Apology background photograph', '#tearPhoto']
      ]),
      ...text('memories', [
        ['album-kicker', 'Album introduction', '.album-kicker'],
        ['album-heading', 'Album heading', '.album-headline > span'],
        ['album-accent', 'Album heading ending', '.album-headline em']
      ]),
      { ...native('memories', 'album-captions', 'Album photo captions', '.pl-caption'), groupStyle: true },
      { ...native('memories', 'album-notes', 'Album photo notes', '.pl-note'), groupStyle: true },
      ...Array.from({ length: 20 }, (_, index) => {
        const item = '#photoLadder > [data-ea-memory-source="' + index + '"]';
        const label = 'Album photograph ' + (index + 1);
        return [
          { id: 'album-image-' + index, section: 'memories', label, selector: item + ' .pl-frame img',
            kind: 'image', whenPresent: true, sourcePath: ['memories', index, 'src'] },
          { ...native('memories', 'album-caption-' + index, label + ' caption', item + ' .pl-caption',
            ['memories', index, 'caption']), whenPresent: true },
          { ...native('memories', 'album-note-' + index, label + ' note', item + ' .pl-note',
            ['memories', index, 'note']), whenPresent: true }
        ];
      }).flat(),
      ...text('polaroids', [
        ['polaroid-intro', 'Polaroid introduction', '.polaroids-kicker'],
        ['polaroid-heading', 'Polaroid heading', '.polaroids-headline > span'],
        ['polaroid-accent', 'Polaroid heading ending', '.polaroids-headline em']
      ]),
      native('polaroids', 'polaroid-titles', 'Polaroid titles', '.polaroid-title'),
      native('polaroids', 'polaroid-fronts', 'Polaroid front notes', '.polaroid-front-sub'),
      native('polaroids', 'polaroid-backs', 'Polaroid back messages', '.polaroid-back-text'),
      ...text('scratch', [
        ['scratch-label', 'Scratch introduction', '#scratchKicker'], ['scratch-heading', 'Scratch heading', '#scratchHeadline'],
        ['scratch-reveal', 'Revealed message', '#scratchHidden'], ['scratch-note', 'Revealed note', '#scratchSubhidden'],
        ['scratch-hint', 'Scratch gesture instruction', '#scratchPrompt']
      ]),
      ...text('doors', [
        ['doors-intro', 'Choices introduction', '#doorsClosing'], ['signoff', 'Sign-off', '#doorsSignoff'],
        ['signature', 'Letter signature', '#doorsSignature'], ['postscript', 'Postscript', '#doorsPs'],
        ['replay-label', 'Replay button', '#replayButton > span']
      ]),
      ...door('time', 'First door', '#doorTime'), ...door('call', 'Second door', '#doorCall'),
      ...door('visit', 'Third door', '#doorCome')
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "pocketful-of-sorry",
  family: "apology",
  publicContracts: {"config/apology-pocketful-copy.js":"apology-pocketful-copy.js"},
  apologyDefaults: {
    "id": "pocketful-of-sorry",
    "name": "Pocketful of Sorry",
    "defaults": {
      "from": "Rohan",
      "to": "Aanya",
      "headline": "Thoda sa sorry. Bahut saara pyaar.",
      "message": "Jo maine kaha, usse tumhe hurt hua. Aur uske liye main dil se sorry hoon. Mujhe dheere bolna chahiye tha, aur zyada sunna chahiye tha. Tumhari feelings mere liye important hain. Main samajhna chahta hoon, jab tum ready ho.",
      "promises": [
        "Pehle tumhari poori baat sununga. Reply dene ke liye nahi, samajhne ke liye.",
        "Galti meri ho toh sorry ko kal tak nahi chhodunga. I can choose kindness, even when we disagree.",
        "Tumhe space chahiye toh dunga. Aur jab hum baat karein, main sach mein present rahunga."
      ],
      "closing": "You don't have to feel okay right away. Main yahin hoon. Jab tum ready ho, let's find our way back to a softer conversation.",
      "photos": [
        {
          "src": "/wedding-invitations/uploads/apology-assets/pocketful/memory-chai.webp",
          "caption": "Chai, with a side of you."
        },
        {
          "src": "/wedding-invitations/uploads/apology-assets/archive/detail.webp",
          "caption": "Nowhere to be. Just us."
        },
        {
          "src": "/wedding-invitations/uploads/apology-assets/pocketful/memory-evening.webp",
          "caption": "Those evenings we never wanted to end."
        },
        {
          "src": "/wedding-invitations/uploads/apology-assets/rain/detail.webp",
          "caption": "Room for so much more."
        }
      ]
    }
  },
  transitionHint: 'The ribbon and celebration lead into the first screen. Start the opening in the preview to watch this sequence.',
  transitionFields: "^(celebration|balloon)",
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'letters', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['pocketful-of-sorry'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, native, story, core, promises, photoLayers, openingTitle, pocketful }) {
  const omitPocketful = new Set(['openingTitle', 'pageTitle', 'celebrationStatus']);
  return [
      ...openingTitle, ...story(pocketful, omitPocketful),
      core('hero', 'headline', 'First-page headline'), core('delivery', 'message', 'Handwritten apology'),
      core('closing', 'closing', 'Closing message'), ...promises(),
      native('hero', 'recipient', 'Recipient name throughout the story', '[data-copy="to"], [data-ea-story-name="to"]', ['to']),
      native('hero', 'sender', 'Sender name throughout the story', '[data-copy="from"], [data-ea-story-name="from"]', ['from']),
      { ...native('memories', 'photo-captions', 'All filmstrip captions', '.memory-frame figcaption'), groupStyle: true },
      ...photoLayers('memories', 'Filmstrip photograph', 20, 'photos'),
      ...images('hero', [['hero-art', 'First-page background photograph', '.hero-poster']]),
      ...images('delivery', [
        ['delivery-flower', 'Delivery corner flowers', '#delivery .edge-botanical'],
        ['envelope-flower', 'Envelope flowers', '.envelope-botanical']
      ]),
      ...images('tea', [['tea-art', 'Tea scene photograph', '.tea-pour-poster']]),
      ...images('promises', [
        ['promise-flower', 'Promises corner flowers', '#little-promises .edge-botanical'],
        ['promise-time-art', 'First promise illustration', '[data-ritual-scene="0"] > img'],
        ['promise-heart-art', 'Second promise illustration', '[data-ritual-scene="1"] > img'],
        ['promise-bloom-art', 'Third promise illustration', '[data-ritual-scene="2"] > img']
      ]),
      ...images('memories', [['memory-flower', 'Filmstrip corner flowers', '#memory-section .edge-botanical']]),
      ...images('closing', [
        ['teddy-art', 'Teddy hug photograph', '.teddy-stage > img'],
        ['closing-flower-left', 'Closing flowers on the left', '.edge-closing-left'],
        ['closing-flower-right', 'Closing flowers on the right', '.edge-closing-right']
      ])
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "the-us-archive",
  family: "apology",
  publicContracts: {"config/apology-archive-copy.js":"apology-archive-copy.js"},
  apologyDefaults: {
    "id": "the-us-archive",
    "name": "The Us Archive",
    "defaults": {
      "from": "Rohan",
      "to": "Aanya",
      "headline": "I still look at us\nwith so much love.",
      "message": "I hurt you, and I’m sorry. Tumhari feelings mere liye zaroori hain. I want to understand what this felt like for you, without rushing to defend myself.\n\nThese photographs remind me how much you mean to me. They don’t erase what hurt, and they don’t take the place of doing better.\n\nMujhe tumse pyaar hai. I want that love to feel like patience, kinder words, and care you can count on.",
      "promises": [
        "I’ll hear you out before I reply. What you feel matters to me, even when we see things differently.",
        "I’ll choose kinder words. If I need a pause, I’ll say so and come back ready to listen.",
        "I’ll show my love in the little things, consistently — in the way I speak to you, make time for you, and show up."
      ],
      "closing": "I still love you. Aur main humare liye behtar karna chahta hoon. I’d love to hear your voice, understand your side, and begin again with a conversation.",
      "photos": [
        {
          "src": "/wedding-invitations/uploads/apology-assets/archive/detail.webp",
          "caption": "An ordinary moment. My favourite person."
        },
        {
          "src": "/wedding-invitations/uploads/apology-assets/pocketful/memory-chai.webp",
          "caption": "A little moment I never stopped keeping."
        },
        {
          "src": "/wedding-invitations/uploads/apology-assets/pocketful/memory-evening.webp",
          "caption": "A day made better by you."
        }
      ],
      "memoryNotes": [
        "You make an ordinary day feel special.",
        "The photograph kept a moment. I kept how it felt to be with you.",
        "I don’t just miss these days. I miss you."
      ]
    }
  },
  ui: {"albumNotes":true},
  transitionHint: 'The camera and film lead into the first words. Start the camera in the preview to watch this sequence.',
  transitionFields: "^(film|openingFilm)",
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'letters', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['the-us-archive'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, native, story, core, promises, photoLayers, openingTitle, archive }) {
  const omitArchive = new Set(['openingTitle', 'pageTitle', 'chimeActionLabel', 'cameraReadyStatus',
    'cameraDevelopingStatus', 'cameraStartStatus', 'cameraTeddyStatus', 'openingFilmStatus',
    'memoryDevelopingStatus', 'memoryWaitHint', 'memoryTurnHint', 'memoryBackHint',
    'flowerProgressCount', 'jarFullName', 'memoryWhisper1', 'memoryWhisper2', 'memoryWhisper3']);
  return [
      ...openingTitle, ...story(archive, omitArchive),
      core('hero', 'headline', 'Archive first-page headline'), core('apology', 'message', 'Handwritten apology'),
      core('closing', 'closing', 'Final letter'), ...promises(),
      native('hero', 'recipient', 'Recipient name throughout the story', '[data-copy="to"], [data-ea-story-name="to"]', ['to']),
      native('hero', 'sender', 'Sender name throughout the story', '[data-copy="from"], [data-ea-story-name="from"]', ['from']),
      native('memories', 'development-hint', 'Photograph developing message', '.development-status', ['copy', 'memoryDevelopingStatus']),
      native('memories', 'turn-hint', 'Photograph turning instructions', '#photo-turn-hint'),
      { ...native('memories', 'memory-captions', 'Developing photo captions', '#developing [data-caption]'), groupStyle: true },
      ...photoLayers('memories', 'Archive photograph', 20, 'photos'),
      native('memories', 'memory-notes', 'Developing photo notes', '#developing [data-memory-note], #developing [data-memory-whisper]'),
      native('reasons', 'flower-counter', 'Opened flower counter', '.flower-progress:not([data-story])', ['copy', 'flowerProgressCount']),
      { ...native('keepsake', 'keepsake-captions', 'Keepsake photograph captions', '.reunion-section [data-caption]'), groupStyle: true },
      native('fireflies', 'jar-name', 'Firefly name dedication', '.firefly-full-name', ['copy', 'jarFullName']),
      ...images('memories', [['tray-art', 'Photograph developing tray', '.tray-art']]),
      ...images('apology', [['letter-flowers', 'Flowers beside the letter', '.words-botanical']]),
      ...images('promises', [
        ['water-art', 'Water beneath the boats', '.water-surface'], ['first-boat', 'First paper boat', '.boat-one .paper-boat'],
        ['second-boat', 'Second paper boat', '.boat-two .paper-boat']
      ]),
      ...images('reasons', [['pressed-flowers', 'Pressed flowers', '.flower-botanical']]),
      ...images('quiet', [
        ['chime-crown', 'Wind chime crown', '.chime-crown'], ['chime-heart', 'Wind chime heart', '.chime-heart'],
        ['chime-first', 'First wind chime tube', '.tube-one .chime-tube'],
        ['chime-second', 'Second wind chime tube', '.tube-two .chime-tube'],
        ['chime-third', 'Third wind chime tube', '.tube-three .chime-tube']
      ]),
      ...images('keepsake', [['shore-picture', 'Keepsake shoreline scene', '.reunion-shore > img']]),
      ...images('fireflies', [
        ['garden-night', 'Night garden backdrop', '.night-backdrop > img'],
        ['jar-glass', 'Firefly jar', '.jar-glass'], ['jar-lid', 'Firefly jar lid', '.jar-cork']
      ])
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "moti-jharokha",
  family: "keepsake",
  componentModule: true,
  ui: {"customWeddingFields":true},
  editorOrder: ['opening','transition','couple','invite','date','story','venue','events','dress','transport','stay','gift','rsvp','closing'],
  transitionHint: 'The wax seal releases the envelope, then the ribbon and pearly wrap reveal your names. Open the envelope in the preview to watch.',
  name: "Moti Jharokha",
  maxPhotos: 1,
  maxLogos: 6,
  coverNameAnchors: {
    "cover-first-name": { x: 50, y: 42 },
    "cover-separator": { x: 50, y: 48 },
    "cover-second-name": { x: 50, y: 54 }
  },
  nativeMusic: { src: "assets/santoor-bansuri.mp3", name: "Santoor and bansuri" },
  schema: {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, crestInitials: 12 },
    invite: { blessing: 240, heading: 180, text: 2000, brideLabel: 100, brideFamily: 240, groomLabel: 100, groomFamily: 240 },
    date: { heading: 180, note: 500 },
    story: { heading: 180, text: 2000, ending: 500, initials: 12, instruction: 180, revealLabel: 80 },
    venue: { heading: 180, name: 180, city: 180, address: 500, note: 2000, illustrationCaption: 240, mapsLink: 2000, directionsLabel: 80 },
    copy: { eventsHeading: 180, eventsIntro: 1000, coverDateLabel: 100, coverVenueLabel: 180, coverCityLabel: 180 },
    dress: { heading: 180, subtitle: 240, text: 2000, initials: 12 },
    transport: { heading: 180, arrival: 1000, departures: 1000, mapsLink: 2000, linkLabel: 80 },
    stay: { heading: 180, intro: 1000 },
    gift: { heading: 180, intro: 1000, note: 2000, label: 80 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10, openLabel: 80, closeLabel: 80, submitLabel: 80 },
    buttonActions: { opening: true, portrait: true, gift: true, rsvp: true, directions: true, transport: true, music: true },
    closing: { line: 500, salutation: 100, signature: 180, initials: 12 }
  },
  lists: {
    events: { max: 12, fields: { id: 80, name: 180, date: 10, time: 80, desc: 2000, ceremony: 16 }, key: "event" },
    "stay.items": { max: 6, fields: { id: 80, name: 180, area: 180, address: 500, note: 1000, mapsLink: 2000, linkLabel: 80, linkAction: true }, key: "stay" }
  },
  sections: [
    { id: "opening", label: "Envelope and ribbon", target: "opening-stage", hint: "Set the wax-seal initials and open the envelope in preview." },
    { id: "couple", label: "First page", target: "invitation-copy", hint: "Set both names, the wedding date and the wording on your invitation card." },
    { id: "invite", label: "Your invitation", target: "wedding-invitation", hint: "Write your invitation and add any family names you want guests to see." },
    { id: "date", label: "Countdown", target: "countdown", hint: "The timer uses the ceremony time and time zone." },
    { id: "story", label: "Portrait reveal", target: "our-story", core: "photos", hint: "Add one photograph for guests to uncover." },
    { id: "venue", label: "Venue and directions", target: "venue", hint: "Give guests the venue address and a directions link." },
    { id: "events", label: "Celebrations", target: "celebrations", hint: "Add and reorder the celebrations guests should see." },
    { id: "dress", label: "Dress code", target: "dress-code", hint: "Share attire guidance and personalize the pearl seal." },
    { id: "transport", label: "Transportation", target: "transportation", hint: "Give guests arrival instructions and an optional link." },
    { id: "stay", label: "Where to stay", target: "where-to-stay", hint: "Add and reorder recommended stays." },
    { id: "gift", label: "Wedding gift", target: "wedding-gift", hint: "Add your gift note and the button guests use to read it." },
    { id: "rsvp", label: "Guest replies", target: "rsvp", hint: "Set the reply deadline and the wording on your RSVP envelope." },
    { id: "closing", label: "Closing note", target: "closing", hint: "Write your sign-off, or use both names from the first page." }
  ],
  authorDefaults: {
    invite: { blessing: "Together with\ntheir families", heading: "Your invitation", brideLabel: "Daughter of", groomLabel: "Son of" },
    date: { heading: "Countdown" },
    story: { heading: "Our portrait", instruction: "Scratch the oval", revealLabel: "Reveal the portrait" },
    venue: { heading: "Location", directionsLabel: "Get directions" },
    copy: { eventsHeading: "The\nDay" },
    dress: { heading: "Dress Code" },
    transport: { heading: "Transportation", linkLabel: "View route" },
    stay: { heading: "Where to Stay" },
    gift: { heading: "Wedding\nGift", label: "Gift Note" },
    rsvp: { heading: "RSVP", openLabel: "Open RSVP", closeLabel: "Close RSVP", submitLabel: "Send RSVP" },
    closing: { salutation: "With love," }
  },
  defaults: {
    couple: { bride: "Aarohi", groom: "Vihaan", date: "2027-02-20", time: "11:30", timezone: "Asia/Kolkata" },
    invite: {
      text: "With the blessings of our families, we invite you to join us as we celebrate our wedding.",
      brideFamily: "Mr. Dev Malhotra & Mrs. Naina Malhotra",
      groomFamily: "Mr. Vikram Mehta & Mrs. Leela Mehta"
    },
    date: { note: "See you in Jaipur!" },
    story: { heading: "A portrait of us", text: "A little keepsake from our time together.", ending: "" },
    venue: {
      name: "Rambagh Palace", city: "Jaipur, India", address: "Bhawani Singh Road, Jaipur 302005",
      note: "Please arrive 15 minutes before the wedding ceremony.",
      mapsLink: "https://www.google.com/maps/search/?api=1&query=Rambagh+Palace+Bhawani+Singh+Road+Jaipur"
    },
    copy: { eventsIntro: "Two days of ceremonies, music and time with the people we love." },
    events: [
      { id: "event-1", name: "Haldi", date: "2027-02-19", time: "11:00 am", desc: "Join us for haldi and marigolds in the palace courtyard.", ceremony: "haldi" },
      { id: "event-2", name: "Mehendi & Sangeet", date: "2027-02-19", time: "5:00 pm", desc: "Mehendi on the terrace, followed by dinner and dancing.", ceremony: "mehendi" },
      { id: "event-3", name: "Wedding Ceremony", date: "2027-02-20", time: "11:30 am", desc: "Join us at the mandap for the pheras. Lunch follows.", ceremony: "pheras" },
      { id: "event-4", name: "Reception", date: "2027-02-20", time: "7:00 pm", desc: "Dinner, toasts and music in the reception hall.", ceremony: "reception" }
    ],
    dress: {
      subtitle: "Indian festive attire",
      text: "Choose yellow or ivory for Haldi, jewel tones for Sangeet, and pastels for the pheras. Sarees, lehengas, kurtas and sherwanis are welcome. For the reception, wear festive evening attire."
    },
    transport: {
      arrival: "Arriving by air? Fly into Jaipur International Airport (JAI). If you’re travelling by train, alight at Jaipur Junction.",
      departures: "Take a taxi to the Rambagh Palace entrance on Bhawani Singh Road. Allow extra travel time if you’re coming from across Jaipur.",
      mapsLink: "https://www.google.com/maps/search/?api=1&query=Jaipur+International+Airport", linkLabel: "View Airport"
    },
    stay: {
      intro: "Two places to stay in Jaipur for the wedding celebrations.",
      items: [
        {
          id: "stay-1", name: "Rambagh Palace", area: "At the wedding venue", address: "Bhawani Singh Road, Jaipur",
          note: "Arrive on 19 February if you’d like to join us for the Haldi in the palace courtyard.",
          mapsLink: "https://www.tajhotels.com/en-in/hotels/rambagh-palace-jaipur", linkLabel: "View Hotel"
        },
        {
          id: "stay-2", name: "Jai Mahal Palace", area: "In Civil Lines", address: "Jacob Road, Jaipur",
          note: "If you’re staying here, plan a taxi to Rambagh Palace for the celebrations.",
          mapsLink: "https://www.tajhotels.com/en-in/hotels/jai-mahal-palace-jaipur", linkLabel: "View Hotel"
        }
      ]
    },
    gift: {
      intro: "Celebrating with you and receiving your blessings is a gift in itself.",
      note: "If you’d like to bring something, we would love a handwritten note. You can leave it at the reception for us to read after the wedding."
    },
    rsvp: { subtext: "We’re looking forward to celebrating with you.", deadline: "2027-01-30" },
    closing: { line: "We can’t wait to celebrate in Jaipur." }
  }
});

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

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  family: "keepsake",
  ui: {
    "invitationLinkText": true,
    "storyLocket": true,
    "coverTip": "Set the initials on your medallion and preview the lace reveal."
  },
  editorOrder: ['opening', 'transition', 'couple', 'invite', 'date', 'venue', 'events', 'details', 'story', 'photos', 'rsvp', 'closing'],
  previewTargets: ['invitation', 'our-invitation', 'the-date', 'the-place', 'celebrations', 'our-story', 'guest-folio', 'rsvp', 'rsvp'],
  transitionHint: 'The lace opening reveals the invitation beneath. Tap the seal in the preview to watch the transition.',
  blankInvitationLabel: 'Our wedding invitation',
  "id": "ivory-reverie",
  "name": "Ivory Reverie",
  "defaults": {
    "couple": {
      "bride": "Aanya",
      "groom": "Rohan",
      "date": "2027-02-20",
      "time": "18:00",
      "timezone": "+05:30",
      "hashtag": "#AanyaAndRohan"
    },
    "invite": {
      "show": true,
      "blessing": "Together with our families,",
      "text": "we invite you to share in the joy of our wedding. A day of love, a lifetime of little things, and our favourite people beside us.",
      "brideFamily": "The Malhotra family",
      "groomFamily": "The Mehta family"
    },
    "events": [
      {
        "name": "Mehendi & Music",
        "date": "2027-02-19",
        "time": "4:00 PM",
        "venue": "The Garden Courtyard",
        "desc": "Henna-stained hands, familiar songs, and an afternoon that turns into an evening.",
        "dress": "Garden hues & a little joy",
        "id": "event-1"
      },
      {
        "name": "Wedding Ceremony",
        "date": "2027-02-20",
        "time": "6:00 PM",
        "venue": "The Palace Gardens",
        "desc": "As the sun softens over Jaipur, join us for the vows that begin our forever.",
        "dress": "Indian festive · warm ivory & jewel tones",
        "id": "event-2"
      },
      {
        "name": "Dinner & Dancing",
        "date": "2027-02-20",
        "time": "8:30 PM",
        "venue": "The Grand Ballroom",
        "desc": "Raise a glass, find an old friend, and stay for one more song.",
        "dress": "Bring your dancing shoes",
        "id": "event-3"
      }
    ],
    "venue": {
      "name": "Rambagh Palace",
      "city": "Jaipur, Rajasthan",
      "address": "Bhawani Singh Road, Jaipur, Rajasthan 302005",
      "note": "A little royal, a little romantic. The Pink City is where our next chapter begins.",
      "mapsLink": "https://www.google.com/maps/search/?api=1&query=Rambagh+Palace+Jaipur",
      "illustrationCaption": "Demo venue · Jaipur-inspired illustration"
    },
    "story": {
      "show": true,
      "heading": "Our story",
      "text": "A shared coffee. A walk that took the long way home. The quiet certainty of finding your person in the middle of an ordinary day.",
      "ending": "And now, this beautiful beginning.",
      "items": []
    },
    "details": {
      "attire": "Indian festive wear. Check each celebration’s dress note above, and choose colours you love.",
      "arrival": "Please arrive 30 minutes before the ceremony.",
      "stay": "Staying in Jaipur? Contact the hosts for recommended hotels and accommodation details.",
      "gifts": ""
    },
    "rsvp": {
      "show": true,
      "heading": "RSVP",
      "subtext": "We have saved a place for you in our celebration.",
      "deadline": "2027-02-01"
    },
    "closing": {
      "line": "With all our love,"
    },
    "timeline": [],
    "brunch": {
      "show": false,
      "date": "",
      "time": "",
      "place": "",
      "address": "",
      "mapsLink": ""
    }
  }
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name date time venue description dress dressLabel mapLabel",
    "overrides": {
      "dressLabel": {
        "label": "Attire and details button label"
      }
    },
    "limits": {
      "name": 180,
      "time": 80,
      "venue": 180,
      "description": 2000,
      "dress": 500
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['ivory-reverie'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, collection, gallery }) {
  return [
      ...text('opening', [
        ['seal-first-initial', 'First initial on the seal', '.seal-monogram .monogram-bride'],
        ['seal-separator', 'Seal separator', '.seal-monogram .monogram-and'],
        ['seal-second-initial', 'Second initial on the seal', '.seal-monogram .monogram-groom'],
        ['seal-instruction', 'Seal instruction', '.seal-guide > span'],
        ['cover-instruction', 'Cover instruction', '.cover-scroll > span']
      ]),
      ...text('couple', [
        ['cover-blessing', 'First-page blessing', '.hero-inside > .hero-blessing'],
        ['cover-first-name', 'First name on the first page', '.hero-inside h1 [data-bride]'],
        ['cover-separator', 'First-page name separator', '.hero-inside h1 .ampersand'],
        ['cover-second-name', 'Second name on the first page', '.hero-inside h1 [data-groom]'],
        ['cover-date', 'First-page date display', '.hero-inside > .hero-date'],
        ['cover-venue', 'First-page venue wording', '.hero-inside > .hero-venue'],
        ['cover-city', 'First-page city wording', '.hero-inside > .hero-place'],
        ['cover-link', 'Invitation link wording', '.hero-inside .scroll-cue > span:first-child']
      ]),
      ...images('couple', [['cover-art', 'First-page palace illustration', '.hero-inside > .hero-palace']]),
      ...text('invite', [
        ['invitation-eyebrow', 'Invitation subtitle', '#our-invitation > .eyebrow'],
        ['invitation-heading', 'Invitation heading', '#invitation-heading'],
        ['invitation-blessing', 'Invitation blessing', '#our-invitation > [data-blessing]'],
        ['invitation-wording', 'Invitation message styling', '#our-invitation > [data-invite-text]'],
        ['invitation-first-family', 'First family display', '#our-invitation [data-bride-family]'],
        ['invitation-family-separator', 'Family name separator', '#our-invitation .family-names > .script'],
        ['invitation-second-family', 'Second family display', '#our-invitation [data-groom-family]']
      ]),
      ...text('date', [
        ['date-heading', 'Date heading', '#date-heading'],
        ['date-display', 'Revealed date display', '#scratch-date-content > .date-long'],
        ['date-days-label', 'Countdown days label', '#countdown > div:nth-of-type(1) > small'],
        ['date-hours-label', 'Countdown hours label', '#countdown > div:nth-of-type(2) > small'],
        ['date-minutes-label', 'Countdown minutes label', '#countdown > div:nth-of-type(3) > small'],
        ['date-scratch-instruction', 'Scratch instruction', '#scratch-guide'],
        ['date-scratch-alternative', 'Reveal button wording', '#reveal-date'],
        ['date-calendar', 'Calendar button wording', '#save-date > .ea-calendar-label'],
        ['date-calendar-note', 'Calendar note', '#the-date > .micro-copy']
      ]),
      ...text('venue', [
        ['venue-heading', 'Venue heading', '#venue-heading'],
        ['venue-name', 'Venue display name', '#the-place > [data-venue-name]'],
        ['venue-city', 'Venue city display', '#the-place > [data-city]'],
        ['venue-inscription', 'Illustration inscription', '.cameo-dedication'],
        ['venue-image-date', 'Illustration date display', '.cameo-date'],
        ['venue-image-caption', 'Illustration caption styling', '#the-place [data-illustration-caption]'],
        ['venue-note', 'Venue note styling', '#the-place > [data-venue-note]'],
        ['venue-address', 'Venue address styling', '#the-place > [data-venue-address]'],
        ['venue-map', 'Directions link wording', '#directions > .ea-map-label']
      ]),
      ...images('venue', [['venue-image', 'Venue illustration or photograph', '#the-place .cameo-ink > img']]),
      ...text('events', [
        ['celebrations-heading', 'Celebrations heading', '#celebrations-heading'],
        ['celebrations-intro', 'Celebrations introduction', '#celebrations > .body-copy']
      ]),
      ...text('details', [
        ['details-eyebrow', 'Guest details subtitle', '#guest-folio > .eyebrow'],
        ['details-heading', 'Guest details heading', '#guest-heading'],
        ['details-intro', 'Guest details introduction', '#guest-folio > .guest-intro'],
        ['attire-heading', 'Dress code heading', '#attire-heading'],
        ['attire-wording', 'Dress code display', '#guest-folio [data-attire]'],
        ['details-venue-heading', 'Guest venue heading', '#guest-venue-heading'],
        ['details-venue-name', 'Guest venue name', '.guest-venue-location > [data-venue-name]'],
        ['details-venue-city', 'Guest venue city', '.guest-venue-location > [data-city]'],
        ['arrival-wording', 'Arrival note display', '#guest-folio [data-arrival]'],
        ['details-venue-map', 'Guest directions wording', '.guest-map-link > span'],
        ['stay-heading', 'Accommodation heading', '#stay-heading'],
        ['stay-wording', 'Accommodation display', '#guest-folio [data-stay]'],
        ['hashtag-heading', 'Hashtag heading', '#hashtag-heading'],
        ['hashtag-note', 'Hashtag introduction', '[data-hashtag-note]'],
        ['hashtag-display', 'Guest hashtag display', '[data-guest-hashtag]'],
        ['gifts-wording', 'Gift note display', '#keepsake-gifts']
      ]),
      ...images('details', [
        ['attire-image', 'Dress code illustration', '.attire-leaf .guest-art > img'],
        ['details-venue-image', 'Guest venue illustration', '.venue-leaf-card .guest-art > img'],
        ['stay-image', 'Accommodation illustration', '.stay-leaf .guest-art > img']
      ]),
      ...text('story', [
        ['locket-monogram', 'Story locket initials', '.locket-initials'],
        ['locket-inscription', 'Story locket inscription', '.locket-inscription'],
        ['story-eyebrow', 'Story subtitle', '#our-story > .eyebrow'],
        ['story-heading', 'Story heading display', '#story-heading'],
        ['story-wording', 'Story text styling', '#our-story > [data-story-text]'],
        ['story-ending', 'Story ending display', '#our-story > [data-story-ending]']
      ]),
      ...gallery,
      ...text('rsvp', [
        ['reply-monogram', 'Reply envelope initials', '.reply-envelope > [data-monogram]'],
        ['reply-heading', 'Reply heading display', '#rsvp-heading'],
        ['reply-note', 'Reply introduction display', '#rsvp > [data-rsvp-subtext]'],
        ['reply-deadline', 'Reply deadline display', '#rsvp-deadline'],
        ['reply-action', 'Submit response wording', '#rsvp-action']
      ]),
      ...text('closing', [
        ['closing-footer', 'Closing caption', '#keepsake-closing > .footer-label'],
        ['closing-monogram', 'Closing monogram', '.closing-mark > [data-monogram]'],
        ['closing-message', 'Closing note styling', 'footer.closing > [data-closing]'],
        ['closing-first-name', 'First name in the closing', '.closing-names > [data-bride]'],
        ['closing-separator', 'Closing name separator', '.closing-names > .script'],
        ['closing-second-name', 'Second name in the closing', '.closing-names > [data-groom]'],
        ['closing-hashtag', 'Closing hashtag display', 'footer.closing > [data-hashtag]']
      ])
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  family: "keepsake",
  ui: {
    "groupCelebrationLocation": true,
    "coverTip": "Preview how the embroidered lilac panels open."
  },
  editorOrder: ['opening', 'transition', 'couple', 'invite', 'date', 'events', 'venue', 'story', 'photos', 'details', 'rsvp', 'closing'],
  previewTargets: ['invitation', 'welcome', 'save-our-date', 'venue', 'celebrations', 'story', 'guest-notes', 'rsvp', 'rsvp'],
  transitionHint: 'The two floral panels open into the invitation. Tap the seal in the preview to watch the transition.',
  closingTarget: 'rsvp',
  "eventPhotos": true,
  "eventAddress": true,
  // This saved ceremony contained its updated address in the details field.
  legacyEventLocation: {
    id: 'event-00688558-50f2-4ac2-b9d7-c7dd2484c16c',
    previousVenue: 'Daksh The Fateh Retreat-Udaipur',
    venue: 'Gurudwara Singh Sabha',
    address: 'Shastri circle, Udaipur, Rajasthan 313001'
  },
  "id": "lilac-vows",
  "name": "Lilac Vows",
  "defaults": {
    "couple": {
      "bride": "Shaurya",
      "groom": "Kabir",
      "date": "2027-03-13",
      "time": "17:00",
      "timezone": "Asia/Kolkata",
      "hashtag": ""
    },
    "invite": {
      "show": true,
      "blessing": "The Sharma & Mehta families",
      "text": "With full hearts and our favourite people, we are beginning a beautiful new chapter. It would mean the world to have you there.",
      "brideFamily": "",
      "groomFamily": ""
    },
    "venue": {
      "name": "The Lilac Courtyard",
      "city": "Udaipur",
      "address": "Lake Pichola, Udaipur, Rajasthan",
      "note": "",
      "mapsLink": "https://www.google.com/maps/search/?api=1&query=Lake+Pichola+Udaipur",
      "illustrationCaption": "Original garden illustration"
    },
    "events": [
      {
        "name": "Sangeet",
        "date": "2027-03-12",
        "time": "7:00 pm",
        "venue": "The garden pavilion",
        "desc": "Music, a little mischief, and a dance floor waiting for you.",
        "dress": "Dress in your happiest colours",
        "mapsLink": "",
        "id": "event-1"
      },
      {
        "name": "The wedding",
        "date": "2027-03-13",
        "time": "5:00 pm",
        "venue": "The lakeside courtyard",
        "desc": "As the light turns golden, join us for the beginning of forever.",
        "dress": "Indian festive · soft pastels welcome",
        "mapsLink": "",
        "id": "event-2"
      },
      {
        "name": "Dinner & dancing",
        "date": "2027-03-13",
        "time": "8:00 pm",
        "venue": "The candlelit garden",
        "desc": "Stay a little longer. There are stories, dinner and so much to celebrate.",
        "dress": "Come ready to celebrate",
        "mapsLink": "",
        "id": "event-3"
      }
    ],
    "story": {
      "show": true,
      "heading": "Our story",
      "text": "",
      "ending": "",
      "items": [
        {
          "year": "2022",
          "title": "An ordinary hello.",
          "text": "A shared table. A conversation that neither of us wanted to end."
        },
        {
          "year": "2024",
          "title": "A thousand little things.",
          "text": "Sunday walks, stolen fries, and finding a home in each other."
        },
        {
          "year": "2027",
          "title": "And now, always.",
          "text": "One question. One very happy yes. And a day to share with you."
        }
      ]
    },
    "details": {
      "attire": "Indian festive wear. Soft pastels are welcome; check each celebration’s dress note.",
      "arrival": "Please arrive 30 minutes before the ceremony. Use the directions above to plan your journey.",
      "stay": "Staying in Udaipur? Contact the hosts for accommodation recommendations.",
      "gifts": "Your presence is our favourite gift. We are simply happy to share this day with you."
    },
    "rsvp": {
      "show": true,
      "heading": "Kindly reply.",
      "subtext": "We would love to celebrate with you.",
      "deadline": "2027-02-20"
    },
    "closing": {
      "line": "With all our love,"
    },
    "timeline": [],
    "brunch": {
      "show": false,
      "date": "",
      "time": "",
      "place": "",
      "address": "",
      "mapsLink": ""
    }
  }
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name dateTime venue address description dress mapLabel",
    "overrides": {
      "venue": {
        "label": "Venue name"
      }
    },
    "limits": {
      "name": 180,
      "time": 80,
      "venue": 180,
      "description": 2000,
      "dress": 500,
      "address": 500
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['lilac-vows'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, collection, gallery }) {
  return [
      ...text('opening', [
        ['cover-eyebrow', 'Cover heading', '.cover-labels > .eyebrow'],
        ['cover-first-name', 'First name on the cover', '.cover-names > [data-config="bride"]'],
        ['cover-separator', 'Cover name separator', '.cover-names > i'],
        ['cover-second-name', 'Second name on the cover', '.cover-names > [data-config="groom"]'],
        ['seal-monogram', 'Clasp initials', '#untie > [data-initials]'],
        ['cover-instruction', 'Opening instruction', '.opening-hint > span']
      ]),
      ...text('couple', [
        ['hero-blessing', 'First-page blessing', '.invitation-content > .prelude'],
        ['hero-first-name', 'First name on the first page', '#couple-title > [data-config="bride"]'],
        ['hero-separator', 'First-page name separator', '#couple-title > .ampersand'],
        ['hero-second-name', 'Second name on the first page', '#couple-title > [data-config="groom"]'],
        ['hero-invitation', 'First-page invitation line', '.invitation-content > .invitation-line'],
        ['hero-date', 'First-page date display', '.invitation-content .date-line'],
        ['hero-city', 'First-page city display', '.invitation-content .hero-date > .city'],
        ['hero-link', 'Invitation link wording', '.hero-scroll > span:not(.scroll-line)']
      ]),
      ...images('couple', [['hero-image', 'First-page garden artwork', '.garden-scene > .garden-art']]),
      ...text('invite', [
        ['invitation-eyebrow', 'Invitation subtitle', '#welcome .welcome-copy > .eyebrow'],
        ['invitation-heading', 'Invitation heading', '#welcome-title > [data-heading-lead]'],
        ['invitation-heading-ending', 'Invitation heading ending', '#welcome-title > em'],
        ['invitation-wording', 'Invitation message styling', '#welcome [data-config="welcomeMessage"]'],
        ['invitation-blessing', 'Family greeting display', '#welcome [data-config="families"]'],
        ['invitation-families', 'Family names display', '#keepsake-families'],
        ['invitation-footnote', 'Invitation footnote', '#welcome > .footnote']
      ]),
      ...text('date', [
        ['date-heading', 'Date heading', '#date-title'],
        ['date-eyebrow', 'Date introduction', '#save-our-date > .section-top'],
        ['date-countdown', 'Countdown wording', '#countdown'],
        ['date-calendar', 'Calendar button wording', '#save-date'],
        ['date-month', 'Month display', '#date-month'],
        ['date-day', 'Day display', '#date-day'],
        ['date-year', 'Year display', '#date-year-number'],
        ['date-weekday', 'Weekday display', '#date-weekday'],
        ['date-time', 'Ceremony time', '#date-time', 'couple.time', { inputType: 'time' }],
        ['date-city', 'Date card city', '#save-our-date .date-time > [data-config="city"]']
      ]),
      ...text('events', [
        ['celebrations-eyebrow', 'Celebrations subtitle', '#celebrations > .eyebrow'],
        ['celebrations-heading', 'Celebrations heading', '#celebrations-title > [data-heading-lead]'],
        ['celebrations-heading-ending', 'Celebrations heading ending', '#celebrations-title > em'],
        ['celebrations-hint', 'Celebrations hint', '#celebrations > .interaction-hint']
      ]),
      ...text('venue', [
        ['venue-eyebrow', 'Venue subtitle', '#venue > .eyebrow'],
        ['venue-heading', 'Venue heading', '#venue-title > [data-heading-lead]'],
        ['venue-heading-ending', 'Venue heading ending', '#venue-title > em'],
        ['venue-region', 'Venue region wording', '#venue .venue-region'],
        ['venue-name', 'Venue display name', '#venue [data-config="venueName"]'],
        ['venue-address', 'Venue address display', '#venue [data-config="venueAddress"]'],
        ['venue-map', 'Directions link wording', '#map-link > .ea-map-label'],
        ['venue-caption', 'Venue caption display', '#venue .demo-note']
      ]),
      ...images('venue', [['venue-image', 'Venue illustration or photograph', '#venue .venue-garden > img']]),
      ...text('story', [
        ['story-eyebrow', 'Story subtitle', '#story > .eyebrow'],
        ['story-heading', 'Story heading display', '#story-title'],
        ['story-wording', 'Story text styling', '#keepsake-story-text'],
        ['story-ending', 'Story ending display', '#keepsake-story-ending'],
        ['story-footnote', 'Story footnote', '#story > .footnote']
      ]),
      ...collection('story', 'story-memory', 'Story moment', 8, position =>
        '#story-moments > .story-moment:nth-child(' + position + ')', [
        ['year', 'year', ' > .story-year'],
        ['heading', 'heading', ' > h3'],
        ['note', 'text', ' > p']
      ], ['story', 'items']),
      ...gallery,
      ...text('details', [
        ['details-eyebrow', 'Guest details subtitle', '#guest-notes > .eyebrow'],
        ['details-heading', 'Guest details heading', '#guest-title'],
        ['details-intro', 'Guest details introduction', '#guest-notes > .guest-intro'],
        ['details-signoff', 'Guest details sign-off', '#guest-notes > .guest-signoff'],
        ['details-map', 'Guest venue link wording', '#guest-notes .guest-venue-link'],
        ['attire-heading', 'Dress code heading', '#guest-notes .guest-copy:has(> #guest-attire-text) > h3'],
        ['arrival-heading', 'Arrival heading', '#guest-notes .guest-copy:has(> #guest-arrival-text) > h3'],
        ['stay-heading', 'Accommodation heading', '#guest-notes .guest-copy:has(> #guest-stay-text) > h3'],
        ['gifts-heading', 'Gifts heading', '#guest-notes .guest-copy:has(> #guest-gifts-text) > h3'],
        ['attire-wording', 'Dress code display', '#guest-attire-text'],
        ['arrival-wording', 'Arrival note display', '#guest-arrival-text'],
        ['stay-wording', 'Accommodation display', '#guest-stay-text'],
        ['gifts-wording', 'Gift note display', '#guest-gifts-text']
      ]),
      ...text('rsvp', [
        ['reply-eyebrow', 'Reply subtitle', '#rsvp > .eyebrow'],
        ['reply-heading', 'Reply heading display', '#rsvp-title'],
        ['reply-note', 'Reply introduction display', '#rsvp > .section-intro'],
        ['reply-deadline', 'Reply deadline display', '#reply-date'],
        ['reply-action', 'Submit response wording', '#rsvp [data-submit-label]']
      ]),
      ...text('closing', [
        ['closing-caption', 'Closing caption', '#rsvp .closing > .eyebrow'],
        ['closing-monogram', 'Closing seal initials', '.closing-seal > [data-initials]'],
        ['closing-message', 'Closing note styling', '#rsvp .closing > .script'],
        ['closing-first-name', 'First name in the closing', '.closing-names > [data-config="bride"]'],
        ['closing-separator', 'Closing name separator', '.closing-names > span:not([data-config])'],
        ['closing-second-name', 'Second name in the closing', '.closing-names > [data-config="groom"]'],
        ['closing-hashtag', 'Closing hashtag display', '#keepsake-hashtag']
      ])
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "woven-garden",
  family: "keepsake",
  ui: {
    "coverTip": "Preview the book opening that leads into your invitation."
  },
  editorOrder: ['opening','transition','couple','invite','date','venue','events','timeline','story','photos','details','brunch','rsvp','closing'],
  transitionHint: 'The cover opens into the garden invitation. Open the cover in the preview to watch the transition.',
  previewTargets: ['opening', 'welcome', 'countdown', 'celebration', 'celebration', 'our-story', 'guest-guide', 'rsvp', 'rsvp'],
  includeProgramme: true,
  "name": "The Woven Garden",
  "defaults": {
    "couple": {
      "bride": "Aanya",
      "groom": "Arjun",
      "date": "2027-03-13",
      "time": "16:00",
      "timezone": "Asia/Kolkata",
      "hashtag": ""
    },
    "invite": {
      "show": true,
      "blessing": "Together with our families",
      "text": "Together with our families, we invite you to a day filled with love, laughter and new beginnings.",
      "brideFamily": "",
      "groomFamily": ""
    },
    "venue": {
      "name": "The Rosewater Conservatory",
      "city": "Udaipur",
      "address": "The garden estate, Udaipur, Rajasthan",
      "note": "",
      "mapsLink": "https://www.google.com/maps/search/?api=1&query=Udaipur+Rajasthan",
      "illustrationCaption": "Original garden illustration"
    },
    "events": [
      {
        "name": "Wedding ceremony",
        "date": "2027-03-13",
        "time": "4:00 pm",
        "venue": "The fountain garden",
        "desc": "",
        "dress": "",
        "mapsLink": "",
        "id": "event-1"
      },
      {
        "name": "Dinner & celebration",
        "date": "2027-03-13",
        "time": "7:00 pm",
        "venue": "The glasshouse",
        "desc": "",
        "dress": "",
        "mapsLink": "",
        "id": "event-2"
      }
    ],
    "story": {
      "show": true,
      "heading": "Our story.",
      "text": "In a thousand little moments, we found a home in each other. We cannot wait to begin this next chapter with you.",
      "ending": "",
      "items": []
    },
    "details": {
      "attire": "Indian festive wear, in colours you love.",
      "arrival": "Arrive 30 minutes before the ceremony.",
      "stay": "Ask our families about nearby stays.",
      "gifts": "Your love and blessings are our favourite gift."
    },
    "rsvp": {
      "show": true,
      "heading": "Kindly reply.",
      "subtext": "We would love to celebrate with you.",
      "deadline": "2027-02-13"
    },
    "closing": {
      "line": "With love, from both our families,"
    },
    "timeline": [
      {
        "time": "3:30 pm",
        "title": "A warm welcome",
        "note": "Settle in and meet the family."
      },
      {
        "time": "4:00 pm",
        "title": "Wedding ceremony",
        "note": "Our new beginning."
      },
      {
        "time": "5:00 pm",
        "title": "Family photographs",
        "note": "A few memories to keep."
      },
      {
        "time": "7:00 pm",
        "title": "Dinner together",
        "note": "Good food and happy company."
      },
      {
        "time": "8:30 pm",
        "title": "Music & celebration",
        "note": "Stay a little longer."
      }
    ],
    "brunch": {
      "show": true,
      "date": "2027-03-14",
      "time": "10:00",
      "place": "The Rosewater Terrace",
      "address": "The garden estate, Udaipur",
      "mapsLink": "https://www.google.com/maps/search/?api=1&query=Udaipur+Rajasthan"
    }
  }
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name dateTime venue description dress mapLabel",
    "limits": {
      "name": 180,
      "time": 80,
      "venue": 180,
      "description": 2000,
      "dress": 500
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['woven-garden'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, collection, gallery }) {
  return [
      ...text('opening', [
        ['book-eyebrow', 'Book cover subtitle', '.book-cover-kicker'],
        ['book-monogram', 'Book cover initials', '.book-cover-initials'],
        ['book-title', 'Book cover title', '.book-cover-title > [data-heading-lead]'],
        ['book-title-ending', 'Book cover title ending', '.book-cover-title > em'],
        ['book-swipe', 'Swipe instruction', '#book-opening-instructions'],
        ['book-tap', 'Tap instruction', '.book-cover-tap'],
        ['book-back', 'Inside cover inscription', '.keepsake-cover-back > span']
      ]),
      ...text('couple', [
        ['hero-blessing', 'First-page blessing', '#hero-copy > .hero-kicker'],
        ['hero-first-name', 'First name on the first page', '#couple-title > [data-config="bride"]'],
        ['hero-separator', 'First-page name separator', '#couple-title > i'],
        ['hero-second-name', 'Second name on the first page', '#couple-title > [data-config="groom"]'],
        ['hero-invitation', 'First-page invitation line', '#hero-copy > .hero-invite'],
        ['hero-date', 'First-page date display', '#hero-copy > .hero-date'],
        ['hero-city', 'First-page city display', '#hero-copy > .hero-place'],
        ['hero-link', 'Invitation link wording', '.hero-scroll > span:first-child']
      ]),
      ...images('couple', [['hero-image', 'First-page garden artwork', '.garden-stage > .hero-garden']]),
      ...text('invite', [
        ['invitation-heading', 'Invitation heading', '#welcome-title'],
        ['invitation-wording', 'Invitation message styling', '#welcome .welcome-message'],
        ['invitation-families', 'Family names display', '#keepsake-families']
      ]),
      ...images('invite', [['invitation-image', 'Invitation illustration', '#welcome .welcome-keepsake > img']]),
      ...text('date', [
        ['date-eyebrow', 'Date subtitle', '#countdown .date-heading > .chapter-eyebrow'],
        ['date-heading', 'Date heading', '#countdown-title'],
        ['date-month', 'Month display', '#date-month'],
        ['date-day', 'Day display', '#date-day:not(.woven-number), #date-day > .number-actual'],
        ['date-year', 'Year display', '#date-year'],
        ['date-weekday', 'Weekday display', '#date-weekday'],
        ['date-days-label', 'Countdown days label', '.countdown-medallions > div:nth-of-type(1) > span'],
        ['date-hours-label', 'Countdown hours label', '.countdown-medallions > div:nth-of-type(2) > span'],
        ['date-minutes-label', 'Countdown minutes label', '.countdown-medallions > div:nth-of-type(3) > span'],
        ['date-calendar', 'Calendar link wording', '#countdown .garden-calendar-link > .ea-calendar-label']
      ]),
      ...images('date', [['date-image', 'Date keepsake illustration', '#countdown .date-keepsake > img']]),
      ...text('events', [
        ['celebration-eyebrow', 'Celebrations subtitle', '#celebration > header > .chapter-eyebrow'],
        ['celebration-heading', 'Celebrations heading', '#celebration-title'],
        ['celebration-date', 'Celebrations date display', '#celebration > header > .event-date']
      ]),
      ...text('venue', [
        ['venue-name', 'Venue display name', '#celebration [data-config="venueName"]'],
        ['venue-address', 'Venue address display', '#celebration [data-config="venueAddress"]'],
        ['venue-ceremony-time', 'Venue ceremony time', '#keepsake-ceremony-time', 'couple.time', { inputType: 'time' }],
        ['venue-caption', 'Venue caption display', '#celebration > .demo-note'],
        ['venue-note', 'Venue note display', '#keepsake-venue-note']
      ]),
      ...images('venue', [['venue-image', 'Venue illustration or photograph', '#celebration .venue-keepsake > img']]),
      ...text('timeline', [
        ['programme-eyebrow', 'Day programme subtitle', '#timeline .programme-heading > .chapter-eyebrow'],
        ['programme-heading', 'Day programme heading', '#timeline-title']
      ]),
      ...collection('timeline', 'programme', 'Programme item', 8, position =>
        '#timeline .timeline-rows > .timeline-row:nth-child(' + position + ')', [
        ['time', 'time', ' .timeline-time', 'text', 'time', { sourceMaxLength: 80 }],
        ['title', 'heading', ' .timeline-title'],
        ['note', 'details', ' .timeline-note']
      ], ['timeline']),
      ...text('story', [
        ['story-eyebrow', 'Story subtitle', '#our-story .garden-reading > .chapter-eyebrow'],
        ['story-heading', 'Story heading display', '#story-title'],
        ['story-wording', 'Story text styling', '#story-text'],
        ['story-ending', 'Story ending display', '#keepsake-story-ending']
      ]),
      ...gallery,
      ...text('details', [
        ['details-eyebrow', 'Guest details subtitle', '#guest-guide .garden-reading > .chapter-eyebrow'],
        ['details-heading', 'Guest details heading', '#guide-title'],
        ['details-intro', 'Guest details introduction', '#guest-guide .garden-intro'],
        ['attire-heading', 'Dress code heading', '#guest-attire-title'],
        ['arrival-heading', 'Arrival heading', '#guest-arrival-title'],
        ['stay-heading', 'Accommodation heading', '#guest-stay-title'],
        ['gifts-heading', 'Gifts heading', '#guest-gifts-title'],
        ['attire-wording', 'Dress code display', '#guest-attire-text'],
        ['arrival-wording', 'Arrival note display', '#guest-arrival-text'],
        ['stay-wording', 'Accommodation display', '#guest-stay-text'],
        ['gifts-wording', 'Gift note display', '#guest-gifts-text'],
        ['details-map', 'Guest directions wording', '#guest-guide .guest-card-link > .ea-map-label']
      ]),
      ...text('brunch', [
        ['brunch-eyebrow', 'Brunch subtitle', '#morning-after .garden-reading > .chapter-eyebrow'],
        ['brunch-heading', 'Brunch heading', '#brunch-title'],
        ['brunch-intro', 'Brunch introduction', '#morning-after .garden-intro'],
        ['brunch-venue', 'Brunch venue display', '#brunch-place'],
        ['brunch-date', 'Brunch date display', '#brunch-date'],
        ['brunch-time', 'Brunch time', '#brunch-time', 'brunch.time', { inputType: 'time' }],
        ['brunch-address', 'Brunch address display', '#brunch-address']
      ]),
      ...images('brunch', [['brunch-image', 'Brunch illustration', '#morning-after .tea-keepsake > img']]),
      ...text('rsvp', [
        ['reply-eyebrow', 'Reply subtitle', '#rsvp > .garden-reading > .chapter-eyebrow'],
        ['reply-heading', 'Reply heading display', '#rsvp-title'],
        ['reply-note', 'Reply introduction display', '#keepsake-rsvp-subtext'],
        ['reply-deadline', 'Reply deadline display', '#reply-date'],
        ['reply-open', 'Open reply form wording', '.garden-reply-action > .ea-reply-label'],
        ['reply-dialog-eyebrow', 'Reply form subtitle', '#reply-dialog .chapter-eyebrow'],
        ['reply-dialog-heading', 'Reply form heading', '#reply-dialog-title'],
        ['reply-submit', 'Submit response wording', '#rsvp-submit > [data-submit-label]']
      ]),
      ...images('rsvp', [['reply-image', 'Reply envelope illustration', '#rsvp .reply-keepsake > img']]),
      ...text('closing', [
        ['closing-message', 'Closing note styling', '#closing-line'],
        ['closing-first-name', 'First name in the closing', 'footer.closing h2 > [data-config="bride"]'],
        ['closing-separator', 'Closing name separator', 'footer.closing h2 > i'],
        ['closing-second-name', 'Second name in the closing', 'footer.closing h2 > [data-config="groom"]'],
        ['closing-date', 'Closing date display', 'footer.closing .small-caps'],
        ['closing-hashtag', 'Closing hashtag display', '#keepsake-hashtag']
      ])
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "the-light-i-left-on",
  family: "apology",
  publicContracts: {"config/apology-light-copy.js":"apology-light-copy.js","config/apology-light-defaults.js":"apology-light-defaults.js"},
  transitionHint: 'The doorstep leads into your memory album. Follow the opening gesture in the preview to watch the transition.',
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'cinematic', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['the-light-i-left-on'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ native, artwork, labels, wording, light }) {
  function lightAlbumPhotos() {
    return Array.from({ length: 20 }, (_, index) => {
      const label = 'Album photograph ' + (index + 1);
      const selector = attribute => '.memory-photo [' + attribute + '="' + index + '"], .static-book-page [' + attribute + '="' + index + '"]';
      return [
        { id: 'album-photo-' + index, label, section: 'album', selector: selector('data-photo'), kind: 'image',
          match: 'all', sourcePath: ['photos', index, 'src'], whenPresent: true },
        native('album', 'album-photo-caption-' + index, label + ' caption', selector('data-caption'),
          ['photos', index, 'caption'], { match: 'all', whenPresent: true }),
        native('album', 'album-photo-note-' + index, label + ' note', selector('data-memory-note'),
          ['memoryNotes', index], { match: 'all', whenPresent: true }),
      ];
    }).flat();
  }
  const lightCanvas = new Set(['openingNoteWord','albumCoverTitle','albumCoverAccent','albumCoverFooter','phoneCanvasTitle','phoneCanvasSubtitle']);
  const lightInternal = new Set(['openingText5','openingText6','phoneText24','phoneText34','dateText5']);
  function lightSelector({key}) {
    if (lightInternal.has(key) || lightCanvas.has(key)) return null;
    if (/^albumText(19|21|23)$/.test(key)) return '[data-story="' + key + '"], [data-light-word="' + key + '"]';
    if (/^(keepBeat|memory(Photo|Receipt|Flower)(Title|Body))/.test(key)) return '[data-light-word="' + key + '"]';
    return '[data-story="' + key + '"], [data-light-story="' + key + '"]';
  }
  return [
      ...wording(light, lightSelector),
      ...labels('album', [
        ['photo-tap-hint', 'Photograph note instruction', '[data-book-hint]'],
        ['book-swipe-hint', 'Album swipe instruction', '.memory-book-swipe-copy']
      ]),
      ...lightAlbumPhotos(),
      ...labels('phone', [['phone-guide', 'Phone opening instruction', '[data-pw-guide]']]),
      ...labels('keepsakes', [['key-guide', 'Instruction beside the keepsake key', '.kb-key-guide']]),
      ...labels('promises', [['promise-cover', 'Promise book cover title', '.am-promise-cover-copy > [data-promise-title]']]),
      ...['walk', 'film', 'table'].flatMap(kind => labels('plans', [
        [kind + '-invitation', 'Invitation to keep the ' + kind + ' plan', '[data-am-wish="' + kind + '"] .am-wish-invitation em'],
        [kind + '-kept', 'Saved ' + kind + ' plan label', '[data-am-wish="' + kind + '"] .am-plan-kept']
      ])),
      ...light.flatMap(section => section.fields.filter(field => lightCanvas.has(field.key)).map(field =>
        native(section.id, field.key, field.label, field.key.startsWith('album') ? '[data-book-cover-image]' : 'canvas[data-scene]',
          ['copy', field.key], { nativeSurface: true, maxLength: field.maxLength }))),
      ...[
        ['album-overline', 'Album cover overline', 'A FEW FAVOURITE THINGS'],
        ['album-volume', 'Album volume inscription', 'VOLUME ONE · STILL US'],
        ['album-collected', 'Album top inscription', 'COLLECTED WITH LOVE'],
        ['album-dedication', 'Album dedication', '']
      ].map(([id, label, defaultText]) => ({ id, label, section: 'album', kind: 'text', selector: '[data-book-cover-image]',
        nativeText: true, nativeOverride: true, nativeSurface: true, defaultText })),
      native('letter-title','personal-heading','Handwritten letter heading','#am-letter-title',['headline']),
      native('letter','personal-letter','Handwritten letter body','[data-copy="message"]',['message']),
      native('ending','farewell','Sofa farewell','.am-ending-main',['closing']),
      ...artwork('phone', [
        ['cafe-picture','First-date café photograph','.pw-cafe-hero img'],
        ['first-dish','First dish photograph','.pw-food:first-of-type img'],
        ['second-dish','Second dish photograph','.pw-food:nth-of-type(2) img'],
        ['table-sprig','Flower beside the phone','.pw-table-sprig']
      ]),
      ...artwork('date', [['static-cafe','Café photograph on the static date card','.static-date > img']]),
      ...artwork('keepsakes', [
        ['keepsake-photo-box','Keepsake box photograph','.am-box-image'],
        ['pressed-flower','Pressed flower in the box','.am-box-flower > img']
      ]),
      ...artwork('letter', [
        ['writing-desk','Writing desk photograph','.am-writing-backdrop img'],
        ['letter-flower','Flower beside the letter','.am-letter-flower']
      ]),
      ...artwork('plans', [
        ['walk-photo','Walk scene background','[data-am-world-image="walk"]'],
        ['film-photo','Film scene background','[data-am-world-image="film"]'],
        ['table-photo','Table scene background','[data-am-world-image="table"]'],
        ['film-print','Film keepsake photograph','.am-plan-print-film img'],
        ['table-print','Table keepsake photograph','.am-plan-print-table img']
      ]),
      ...artwork('ending', [
        ['sofa-dark','Sofa before the light turns on','.am-sofa-off'],
        ['sofa-lit','Sofa with the light on','.am-sofa-on'],
        ['sofa-teddy','Teddy on the sofa','.am-sofa-teddy img']
      ])
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "the-moonlit-post",
  family: "apology",
  publicContracts: {"config/apology-moonlit-copy.js":"apology-moonlit-copy.js","config/apology-moonlit-defaults.js":"apology-moonlit-defaults.js"},
  ui: {"photoMode":"painting-postcard"},
  transitionHint: 'The collected letter opens into the painted portrait, then your story. Follow the letter and seal gestures in the preview.',
  transitionFields: "^(portrait|openingPortrait|openingCloud|openingMore)",
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'cinematic', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['the-moonlit-post'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ native, artwork, labels, wording, moonlit }) {
  function moonlitPostcards() {
    return Array.from({ length: 20 }, (_, index) => {
      const label = 'Postcard ' + (index + 1);
      const selector = '[data-ea-postcard-source="' + index + '"]';
      const slots = [
        { id: 'postcard-image-' + index, label: label + ' photograph', section: 'photos', selector: selector + ' img',
          kind: 'image', sourcePath: ['photos', index, 'src'] },
        ...[['caption', 'caption', ' .postcard-front > span'], ['label', 'reverse heading', ' .postcard-back > small'], ['note', 'reverse message', ' .postcard-back > strong']]
          .map(([key, name, target]) => native('photos', 'postcard-' + key + '-' + index, label + ' ' + name, selector + target, ['photos', index, key]))
      ];
      return slots.map(slot => ({ ...slot, whenPresent: true }));
    }).flat();
  }
  function moonlitSelector({key}) {
    // Each postcard owns its caption, reverse label and note in the Photos chapter.
    if (/^memory(Label|Note)\d+$/.test(key) || key === 'pageTitle') return null;
    return '[data-moonlit-word="' + key + '"]';
  }
  return [
      ...labels('opening', [
        ['opening-overline', 'Postbox opening overline', '.intro > .eyebrow'],
        ['postbox-inscription', 'Postbox inscription first line', '.post-inscription > span'],
        ['postbox-heart', 'Postbox inscription second line', '.post-inscription > strong'],
        ['brass-nameplate', 'Brass nameplate wording', '.brass-label'],
        ['portrait-skip', 'Skip portrait instruction', '[data-skip]'],
        ['portrait-replay', 'Replay portrait instruction', '[data-replay]']
      ]),
      ...wording(moonlit, moonlitSelector),
      ...moonlitPostcards(),
      ...labels('hero', [['studio-name', 'Story studio name', '.story-topline > span']]),
      ...labels('letter', [
        ['spacebar', 'Typewriter spacebar label', '[data-tw-start] .tw-status'],
        ['paper-cue', 'Turn the paper instruction', '[data-tw-cue]'],
        ...['waiting', 'typing', 'finished', 'turned', 'turning'].map(state =>
          ['typewriter-' + state, 'Typewriter instruction · ' + state, '[data-tw-instruction][data-copy-state="' + state + '"]'])
      ]),
      ...labels('rose', [
        ...['waiting','writing','arriving-second','gathering','letter','complete'].map(state =>
          ['rose-hint-' + state, 'Rose instruction · ' + state, '[data-rose-status][data-copy-state="' + state + '"]']),
        ['rose-first-count','First petal counter wording', '.petal-count[data-copy-state="single"]'],
        ['rose-many-count','Petal assembly counter wording', '.petal-count[data-copy-state="many"]']
      ]),
      native('hero','main-heading','First-page headline','#story-title',['headline']),
      native('letter','personal-letter','Letter body','.tw-letter-paragraph',['message']),
      native('closing','farewell','Farewell on the bird card','[data-birds-message]',['closing']),
      ...artwork('opening', [
        ['garden','Garden backdrop','.garden'],
        ['near-rose','Foreground rose','.rose-near'],
        ['far-rose','Distant rose','.rose-far'],
        ['letterbox','Postbox artwork','.box-art, .slot-foreground','all'],
        ['clouds','Letter clouds','.cloud-bank'],
        ['brush','Portrait brush','.artist-brush img'],
        ['seal','Moon seal','.moon-tab img']
      ]),
      ...artwork('hero', [
        ['linen','Studio backdrop','.studio-ground'],
        ['fine-brush','Painting brush','.hero-fine-brush'],
        ['teddy','Teddy illustration','.teddy-body'],
        ['balloon','Teddy’s heart balloon','.teddy-love-heart']
      ]),
      ...artwork('letter', [['typewriter','Typewriter illustration','.tw-machine-art']]),
      ...artwork('promises', [['hoop','Embroidery hoop','.stitch-hoop']]),
      ...artwork('closing', [
        ['ivory-bird','Ivory paper bird','.lovebird-ivory img'],
        ['blush-bird','Blush paper bird','.lovebird-blush img']
      ])
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "save-the-date",
  family: "save-the-date",
  ui: {
    "coverTip": "Preview the envelope as it opens onto your announcement."
  },
  publicContracts: {"lib/save-the-date-model.js":"save-the-date-model.js"},
  componentModule: true,
  componentAlias: "SaveTheDateBuilder.jsx",
  editorOrder: ['opening','transition','couple','words','date','photos','style'],
  transitionHint: 'The wax seal releases, the envelope opens and the letter comes out before the car journey. Tap the seal in the preview to watch it.',
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['save-the-date'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images }) {
  return [
      ...text('opening', [
        ['envelope-title', 'Envelope heading', '.envelope-heading'],
        ['envelope-names', 'Names on the envelope', '#sealCardCouple'],
        ['envelope-first-initial', 'First initial on the envelope seal', '.seal-first-initial'],
        ['envelope-separator', 'Envelope seal separator', '.seal-name-separator'],
        ['envelope-second-initial', 'Second initial on the envelope seal', '.seal-second-initial']
      ]),
      ...text('couple', [
        ['letter-first-name', 'First name on the letter', '#displayGroom'],
        ['letter-separator', 'Letter name separator', '#displaySep'],
        ['letter-second-name', 'Second name on the letter', '#displayBride']
      ]),
      ...text('date', [
        ['date-day', 'Day display', '#displayDay'],
        ['date-month', 'Month display', '#displayMonth'],
        ['date-year', 'Year display', '#displayYear'],
        ['calendar-heading', 'Calendar heading', '#calendarTitle'],
        ['calendar-note', 'Calendar note', '#calendarModal .modal-desc']
      ]),
      ...text('words', [
        ['letter-title', 'Title revealed on the road', '#road-title'],
        ['letter-message', 'Announcement wording display', '#displayQuote'],
        ['letter-closing', 'Closing wording display', '#displayFooter']
      ]),
      ...images('style', [
        ['headline-art', 'Save the Date lettering artwork', '#scriptImg'],
        ['road-image', 'Scenic road background', '#roadImg'],
        ['car-image', 'Journey foreground illustration', '#carImg']
      ]),
      { id: 'keepsake-image', section: 'photos', label: 'Keepsake photograph', selector: '#keepsakePhoto',
        kind: 'image', sourcePath: ['photos', 0, 'src'], whenPresent: true },
      ...text('photos', [['photo-caption', 'Keepsake caption display', '#polaroidCaption']])
    ];
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "royal-gateway",
  family: "royal-gateway",
  ui: {
    "coverTip": "Edit the gateway greeting and preview the palace entrance.",
    "chapterTips": {
      "hero": "Enter the names shown in the palace welcome.",
      "date": "Set the date, time and venue for the engraved plaque.",
      "countdown": "Set the heading above the countdown. It uses the time from Date plaque.",
      "scratch": "Write the words and instructions for the scratch-card reveal.",
      "couple": "Add the full names and short family introductions.",
      "families": "Organize relatives by family group and name.",
      "venues": "Give each ceremony its own venue and directions.",
      "wishes": "Choose the wishes you want guests to read.",
      "contacts": "Add the people guests should reach for help."
    }
  },
  publicContracts: {"config/royal-gateway-defaults.js":"royal-gateway-defaults.js","lib/royal-gateway-model.js":"royal-gateway-model.js"},
  componentModule: true,
  componentAlias: "RoyalGatewayBuilder.jsx",
  transitionHint: 'The palace gates part before the sky and palace welcome. Open the gates in the preview to watch the complete transition.',
});

/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name symbol eventLabel date time venue description dress dressLabel mapLabel",
    "limits": {
      "name": 100,
      "symbol": 12,
      "time": 80,
      "venue": 180,
      "description": 300,
      "dress": 120
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['royal-gateway'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, collection }) {
  // Motion splits these text runs into word and letter elements.
  const splitText = new Set([
    'date-weekday', 'date-display', 'invitation-message', 'couple-heading', 'story-heading',
    'family-heading', 'celebrations-heading', 'gallery-heading', 'venues-heading', 'reply-heading', 'contact-heading'
  ]);
  return [
      ...text('opening', [
        ['gate-heading', 'Gateway heading', '.gate-copy > p'],
        ['gate-first-name', 'First name on the gateway', '.gate-copy h1 > [data-groom]'],
        ['gate-separator', 'Gateway name separator', '.gate-copy h1 > i'],
        ['gate-second-name', 'Second name on the gateway', '.gate-copy h1 > [data-bride]'],
        ['gate-instruction', 'Gateway opening instruction', '.gate-tap > .tap-label']
      ]),
      ...text('hero', [
        ['hero-blessing', 'First-page blessing', '.hero-copy > .script'],
        ['hero-first-name', 'First name on the first page', '.hero-copy h2 > [data-groom]'],
        ['hero-separator', 'First-page name separator', '.hero-copy h2 > .ampersand'],
        ['hero-second-name', 'Second name on the first page', '.hero-copy h2 > [data-bride]'],
        ['hero-link', 'Scroll link wording', '#home .scroll-cue > span']
      ]),
      ...images('hero', [['palace-image', 'Palace hero illustration', '#home .palace-cutout']]),
      ...text('date', [
        ['date-weekday', 'Date plaque weekday display', '#invitation .date-plaque [data-weekday]'],
        ['date-display', 'Date plaque date display', '#invitation .date-plaque [data-date-long]'],
        ['date-venue', 'Date plaque venue wording', '.plaque-venue']
      ]),
      ...text('invite', [
        ['invitation-blessing', 'Invitation blessing display', '#invitation .section-heading .script'],
        ['invitation-message', 'Invitation message styling', '.invitation-message']
      ]),
      ...text('countdown', [
        ['countdown-heading', 'Countdown heading display', '.countdown > .eyebrow'],
        ['countdown-days-label', 'Countdown days label', '.countdown-items > div:nth-of-type(1) > span'],
        ['countdown-hours-label', 'Countdown hours label', '.countdown-items > div:nth-of-type(2) > span'],
        ['countdown-minutes-label', 'Countdown minutes label', '.countdown-items > div:nth-of-type(3) > span'],
        ['countdown-seconds-label', 'Countdown seconds label', '.countdown-items > div:nth-of-type(4) > span']
      ]),
      ...text('scratch', [
        ['scratch-heading', 'Scratch card heading display', '.scratch-card > h3'],
        ['scratch-instruction', 'Scratch card instruction display', '.scratch-instruction'],
        ['scratch-reveal', 'Reveal button wording', '#reveal-date'],
        ['scratch-headline', 'Revealed heading display', '.revealed-date > .script'],
        ['scratch-date', 'Revealed date display', '.revealed-date > [data-date-long]'],
        ['scratch-time', 'Revealed ceremony time', '.revealed-date [data-wedding-time]', 'couple.time', { inputType: 'time' }],
        ['scratch-note', 'Revealed closing note', '.revealed-date > .ea-scratch-note']
      ]),
      ...text('couple', [
        ['couple-eyebrow', 'Couple subtitle display', '#couple .section-heading > .script'],
        ['couple-heading', 'Couple heading display', '#couple .section-heading > h2'],
        ['couple-first-role', 'First partner label display', '.person:first-child .person-role'],
        ['couple-first-name', 'First full name display', '#couple [data-groom-full]'],
        ['couple-first-family', 'First family line display', '#groom-lineage'],
        ['couple-second-role', 'Second partner label display', '.person:last-child .person-role'],
        ['couple-second-name', 'Second full name display', '#couple [data-bride-full]'],
        ['couple-second-family', 'Second family line display', '#bride-lineage']
      ]),
      ...images('couple', [
        ['groom-portrait', 'First partner portrait', '#couple .person:first-child .portrait-photo'],
        ['bride-portrait', 'Second partner portrait', '#couple .person:last-child .portrait-photo']
      ]),
      ...text('story', [
        ['story-eyebrow', 'Story subtitle display', '#story .section-heading > .script'],
        ['story-heading', 'Story heading display', '#story .section-heading > h2']
      ]),
      ...collection('story', 'story-memory', 'Story moment', 8, position =>
        '.story-timeline > .story-row:nth-child(' + position + ')', [
        ['year', 'year', ' .story-window > span', 'text', 'year'],
        ['date', 'date', ' .story-date', 'text', 'date'],
        ['title', 'heading', ' .story-copy > h3', 'text', 'title'],
        ['description', 'text', ' .story-copy > p', 'text', 'text'],
        ['art', 'illustration', ' .story-art > img', 'image']
      ], ['story']),
      ...text('families', [
        ['family-eyebrow', 'Family subtitle display', '#families .section-heading > .script'],
        ['family-heading', 'Family heading display', '#families .section-heading > h2']
      ]),
      ...collection('families', 'family-member', 'Family member', 20, position =>
        '#families [data-ea-family-index="' + position + '"]', [
        ['name', 'name', ' .family-name', 'text', 'name'],
        ['relation', 'relationship', ' .family-ribbon > span', 'text', 'relation'],
        ['portrait', 'portrait', ' .family-portrait', 'image']
      ], ['families']),
      ...collection('families', 'family-group', 'Family group', 20, position =>
        '#families > .family-group:nth-child(' + position + ' of .family-group)', [
        ['title', 'heading', ' > .family-group-title']
      ]),
      { id: 'celebrations-eyebrow', section: 'events', label: 'Celebrations introduction', selector: '#celebrations .section-heading > .script',
        kind: 'text', editorWording: true, sourcePath: ['copy', 'eventsEyebrow'], sourceMaxLength: 240 },
      { id: 'celebrations-heading', section: 'events', label: 'Celebrations heading', selector: '#celebrations .section-heading > h2',
        kind: 'text', editorWording: true, sourcePath: ['copy', 'eventsTitle'], sourceMaxLength: 240 },
      ...text('photos', [
        ['gallery-eyebrow', 'Gallery subtitle display', '#gallery .section-heading > .script'],
        ['gallery-heading', 'Gallery heading display', '#gallery .section-heading > h2']
      ]),
      ...collection('photos', 'gallery-photo', 'Photo frame', 40, position =>
        '#gallery-track > [data-ea-royal-gallery-index="' + position + '"]', [
        ['image', 'image', ' .gallery-photo', 'image', 'src'],
        ['caption', 'caption', ' figcaption', 'text', 'caption']
      ], ['photos']).map(slot => ({ ...slot, sourceRole: 'gallery' })),
      ...text('venues', [
        ['venues-eyebrow', 'Venues subtitle display', '#venue .section-heading > .script'],
        ['venues-heading', 'Venues heading display', '#venue .section-heading > h2']
      ]),
      ...collection('venues', 'venue-card', 'Venue', 8, position =>
        '.venue-stack > .venue-card:nth-child(' + position + ')', [
        ['title', 'name', ' h3', 'text', 'name'],
        ['occasion', 'celebration', ' .venue-details > div:nth-child(1) > dd', 'text', 'celebration'],
        ['address', 'address', ' .venue-details > div:nth-child(2) > dd', 'text', 'address'],
        ['date', 'date', ' .venue-details > div:nth-child(3) > dd'],
        ['time', 'time', ' .venue-details > div:nth-child(4) > dd', 'text', 'time'],
        ['directions', 'directions link', ' a.gold-button']
      ], ['venues']),
      ...text('rsvp', [
        ['reply-eyebrow', 'Reply subtitle display', '#rsvp .section-heading > .script'],
        ['reply-heading', 'Reply heading display', '#rsvp .section-heading > h2'],
        ['reply-monogram', 'Reply seal initials', '.rsvp-card .rsvp-seal .seal-monogram'],
        ['reply-invitation', 'Reply invitation display', '.rsvp-card > h3'],
        ['reply-first-name', 'First name on the reply card', '.rsvp-names > [data-groom]'],
        ['reply-separator', 'Reply card name separator', '.rsvp-names > .ea-name-separator'],
        ['reply-second-name', 'Second name on the reply card', '.rsvp-names > [data-bride]'],
        ['reply-note', 'Reply note display', '.royal-rsvp-note']
      ]),
      ...text('wishes', [['wishes-heading', 'Wishes heading display', '.wishes-panel > h2']]),
      ...text('contacts', [
        ['contact-eyebrow', 'Contact subtitle display', '#contacts .section-heading > .script'],
        ['contact-heading', 'Contact heading display', '#contacts .section-heading > h2']
      ]),
      ...collection('contacts', 'contact', 'Contact', 8, position =>
        '.contact-grid > article:nth-child(' + position + ')', [
        ['name', 'name', ' h3', 'text', 'name'],
        ['relationship', 'relationship', ' .script', 'text', 'relation'],
        ['phone', 'phone display', ' .contact-number', 'text', 'phone'],
        ['call', 'call button', ' a[href^="tel:"]'],
        ['whatsapp', 'WhatsApp button', ' a[href^="https://wa.me/"]']
      ], ['contacts']),
      ...text('closing', [
        ['closing-message', 'Closing note styling', '.footer-copy > .script'],
        ['closing-first-name', 'First name in the closing', '.footer-copy [data-groom]'],
        ['closing-separator', 'Closing name separator', '.footer-copy .ea-name-separator'],
        ['closing-second-name', 'Second name in the closing', '.footer-copy [data-bride]'],
        ['closing-date', 'Closing date display', '.footer-date [data-date-long]'],
        ['closing-hashtag', 'Closing hashtag display', '.footer-hashtag']
      ]),
      ...images('closing', [['closing-art', 'Closing landscape', '.closing-landscape']])
    ].map(slot => splitText.has(slot.id) || /^family-member-\d+-name$/.test(slot.id)
      ? { ...slot, replaceContents: true } : slot);
});

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const invitationFields = {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    story: { show: true, heading: 180, text: 4000, ending: 500 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000 },
    details: { attire: 2000, arrival: 2000, stay: 2000, gifts: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  };
  const ceremonyList = {
    events: { max: 3, fields: { id: 80, ceremony: 24, name: 180, date: 10, time: 5, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } }
  };
  return {
    id: "samaa",
    family: "keepsake",
    name: 'Samaa',
    maxPhotos: 3,
    eventPhotos: true,
    linkedLayerWording: true,
    liveSectionNavigation: true,
    eventCeremonies: {
      mehndi: 'Mehndi scroll',
      nikah: 'Nikah stationery',
      walima: 'Walima envelope'
    },
    schema: invitationFields,
    lists: ceremonyList,
    sections: [
      { id: 'couple', label: 'Couple and first page', target: 'welcome' },
      { id: 'opening', label: 'Opening animation', target: 'welcome' },
      { id: 'invite', label: 'Family letter', target: 'family-letter' },
      { id: 'story', label: 'Our promise', target: 'our-promise' },
      { id: 'date', label: 'Date reveal and countdown', target: 'save-the-date' },
      { id: 'events', label: 'Celebrations', target: 'celebrations' },
      { id: 'photos', label: 'Photograph gallery', target: 'little-moments', core: 'photos' },
      { id: 'venue', label: 'Venue and directions', target: 'venue' },
      { id: 'details', label: 'Guest guide', target: 'attire' },
      { id: 'rsvp', label: 'Guest replies', target: 'rsvp' },
      { id: 'closing', label: 'Closing note', target: 'closing' }
    ],
    authorDefaults: {
      invite: { blessing: 'With the blessings of Allah, and the love of our families' },
      story: { heading: 'Qubool hai.' },
      rsvp: { heading: 'Kindly reply' }
    },
    defaults: {
      couple: { bride: 'Zoya', groom: 'Ayaan', date: '2027-02-14', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: {
        blessing: 'With the blessings of Allah, and the love of our families',
        text: 'joyfully invite you to witness the beginning of their forever.',
        brideFamily: 'Farah & Imran Hasan',
        groomFamily: 'Mariam & Yusuf Khan'
      },
      story: { heading: 'Qubool hai.', text: 'A lifetime of kindness.', ending: 'A home filled with love.' },
      events: [
        { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', date: '2027-02-13', time: '15:00', venue: 'The Henna Garden · Hyderabad', desc: 'Henna on our hands. Happiness in our hearts.', dress: 'Pistachio, saffron & a little sparkle' },
        { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', date: '2027-02-14', time: '16:30', venue: 'The Jasmine Courtyard · Hyderabad', desc: 'With faith, with love, with you.', dress: 'Ivory & traditional elegance' },
        { id: 'event-walima', ceremony: 'walima', name: 'Walima', date: '2027-02-14', time: '19:30', venue: 'The Lantern Garden · Hyderabad', desc: 'Good food, warm wishes, a thousand little lights.', dress: 'Jewel tones & evening finery' }
      ],
      photos: [
        { src: 'assets/mehndi.webp', caption: 'A little colour' },
        { src: 'assets/nikah.webp', caption: 'A promise, forever' },
        { src: 'assets/walima.webp', caption: 'Our favourite people' }
      ],
      venue: {
        name: 'The Jasmine Courtyard', city: 'Hyderabad, India', address: 'Hyderabad, Telangana',
        note: 'An illustrative venue for this invitation.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C+Telangana'
      },
      details: { attire: 'Festive Indian attire in light, comfortable fabrics.' },
      rsvp: { heading: 'Kindly reply', subtext: 'We would love to celebrate with you.', deadline: '2027-02-01' },
      closing: { line: 'With all our love' }
    }
  };
})());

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

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const invitationFields = {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    story: { show: true, heading: 180, text: 4000, ending: 500 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000 },
    details: { attire: 2000, arrival: 2000, stay: 2000, gifts: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  };
  const ceremonyList = {
    events: { max: 3, fields: { id: 80, ceremony: 24, name: 180, date: 10, time: 5, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } }
  };
  return {
    id: "chandni",
    family: "keepsake",
    name: 'Chandni',
    maxPhotos: 3,
    eventPhotos: true,
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/moonlight-chimes.wav', name: 'Moonlight chimes' },
    eventCeremonies: {
      mehndi: 'Mehndi garden',
      nikah: 'Nikah pavilion',
      walima: 'Walima under the stars'
    },
    schema: invitationFields,
    lists: ceremonyList,
    sections: [
      { id: 'couple', label: 'Couple and first page', target: 'welcome' },
      { id: 'opening', label: 'Lantern and silk opening', target: 'welcome' },
      { id: 'invite', label: 'Family keepsake book', target: 'family' },
      { id: 'story', label: 'Our promise', target: 'promise' },
      { id: 'date', label: 'Moon reveal and countdown', target: 'date' },
      { id: 'events', label: 'Celebrations', target: 'celebrations' },
      { id: 'photos', label: 'Photograph gallery', target: 'moments', core: 'photos' },
      { id: 'venue', label: 'Venue and directions', target: 'venue' },
      { id: 'details', label: 'Guest guide', target: 'attire' },
      { id: 'rsvp', label: 'Guest replies', target: 'reply' },
      { id: 'closing', label: 'Closing note', target: 'with-love' }
    ],
    authorDefaults: {
      invite: { blessing: 'With the blessings of Allah and the love of our families,' },
      story: { heading: 'Qubool hai.' },
      rsvp: { heading: 'Will you be there?' }
    },
    defaults: {
      couple: { bride: 'Maryam', groom: 'Hamza', date: '2027-02-14', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: {
        blessing: 'With the blessings of Allah and the love of our families,',
        text: 'invite you to celebrate\na lifetime of love and togetherness.',
        brideFamily: 'Sana & Faisal Qureshi',
        groomFamily: 'Amina & Tariq Siddiqui'
      },
      story: { heading: 'Qubool hai.', ending: 'With you, in faith.\nWith you, for life.' },
      events: [
        { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', date: '2027-02-13', time: '15:00', venue: 'The Henna Verandah · Hyderabad', desc: 'A little colour, a lot of love.', dress: 'Saffron, rose & a little sparkle' },
        { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', date: '2027-02-14', time: '16:30', venue: 'Chandni Bagh · Hyderabad', desc: 'In faith, in love, forever.', dress: 'Pearl, blue & traditional elegance' },
        { id: 'event-walima', ceremony: 'walima', name: 'Walima', date: '2027-02-14', time: '19:30', venue: 'The Moonlight Pavilion · Hyderabad', desc: 'An evening to remember.', dress: 'Midnight hues & evening finery' }
      ],
      photos: [
        { src: 'assets/mehndi-night.webp', caption: 'A little colour' },
        { src: 'assets/nikah-night.webp', caption: 'A promise, forever' },
        { src: 'assets/walima-night.webp', caption: 'A night of light' }
      ],
      venue: {
        name: 'Chandni Bagh', city: 'Hyderabad', address: 'Hyderabad, Telangana',
        note: 'A sample venue for this invitation.\nThe final address will be added here.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C%20Telangana%2C%20India'
      },
      details: {
        attire: 'Traditional festive attire in soft blues and pearl tones.',
        arrival: 'Please arrive twenty minutes before the Nikah so the families can welcome you before the ceremony begins.'
      },
      rsvp: { heading: 'Will you be there?', subtext: 'There is a place for you in our celebration.' },
      closing: { line: 'Until we meet\nunder the moonlight.' }
    }
  };
})());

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

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const invitationFields = {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    story: { show: true, heading: 180, text: 4000, ending: 500 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000 },
    details: { attire: 2000, arrival: 2000, stay: 2000, gifts: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  };
  const ceremonyList = {
    events: { max: 3, fields: { id: 80, ceremony: 24, name: 180, date: 10, time: 5, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } }
  };
  return {
    id: "rose-mehfil",
    family: "keepsake",
    name: 'Rose Mehfil',
    maxPhotos: 3,
    eventPhotos: true,
    eventVenueMultiline: true,
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/rose-garden-chimes.wav', name: 'Rose garden chimes' },
    eventCeremonies: {
      mehndi: 'Mehndi scroll',
      nikah: 'Nikah scroll',
      walima: 'Walima scroll'
    },
    schema: invitationFields,
    lists: ceremonyList,
    sections: [
      { id: 'couple', label: 'Couple and first page', target: 'welcome' },
      { id: 'opening', label: 'Rolling jaali opening', target: 'welcome' },
      { id: 'invite', label: 'Family letter', target: 'blessings' },
      { id: 'story', label: 'Our promise', target: 'promise' },
      { id: 'date', label: 'Rose envelope and countdown', target: 'date' },
      { id: 'events', label: 'Celebration scrolls', target: 'celebrations' },
      { id: 'photos', label: 'Photograph gallery', target: 'moments', core: 'photos' },
      { id: 'venue', label: 'Venue and directions', target: 'venue' },
      { id: 'details', label: 'Guest guide', target: 'attire' },
      { id: 'rsvp', label: 'Guest replies', target: 'reply' },
      { id: 'closing', label: 'Closing note', target: 'with-love' }
    ],
    authorDefaults: {
      invite: { blessing: 'With the blessings of Allah,' },
      story: { heading: 'Qubool hai.' },
      rsvp: { heading: "With you, it's a celebration." }
    },
    defaults: {
      couple: { bride: 'Zara', groom: 'Ibrahim', date: '2027-02-14', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: {
        blessing: 'With the blessings\nof Allah,',
        text: 'Together with our families, we invite you to our Nikah.',
        brideFamily: 'Hina & Sameer Ali',
        groomFamily: 'Safiya & Adil Rahman'
      },
      story: { heading: 'Qubool hai.', text: 'Today, and all our tomorrows.', ending: 'May our forever be filled with kindness and barakah.' },
      events: [
        { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', date: '2027-02-13', time: '15:00', venue: 'The Henna Terrace\nHyderabad', desc: 'Henna, colour & a little mischief.', dress: 'Rose, saffron & a little sparkle' },
        { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', date: '2027-02-14', time: '16:30', venue: 'The Rose Pavilion\nHyderabad', desc: 'With faith, with love, with you.', dress: 'Ivory, rose & traditional elegance' },
        { id: 'event-walima', ceremony: 'walima', name: 'Walima', date: '2027-02-14', time: '19:30', venue: 'The Rose Lantern Garden\nHyderabad', desc: 'An evening to remember.', dress: 'Jewel tones & evening finery' }
      ],
      photos: [
        { src: 'assets/mehfil-garden.webp', caption: 'Us, together.' },
        { src: 'assets/mehfil-mehndi.webp', caption: 'A little colour.' },
        { src: 'assets/mehfil-nikah.webp', caption: 'A quiet promise.' }
      ],
      venue: {
        name: 'The Rose Pavilion', city: 'Hyderabad', address: 'Hyderabad, Telangana',
        note: 'Sample venue. The final address will be added here.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C%20Telangana%2C%20India'
      },
      details: {
        attire: 'Festive Indian attire in soft rose or warm neutrals.',
        arrival: 'Join us at 4:10 PM for a warm welcome. The Nikah begins at 4:30 PM.'
      },
      rsvp: { heading: "With you, it's a celebration.", subtext: 'We would love to save you a place.' },
      closing: { line: 'We cannot wait to celebrate with you.' }
    }
  };
})());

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

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const invitationFields = {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    story: { show: true, heading: 180, text: 4000, ending: 500 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000 },
    details: { attire: 2000, arrival: 2000, stay: 2000, gifts: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  };
  const ceremonyList = {
    events: { max: 3, fields: { id: 80, ceremony: 24, name: 180, date: 10, time: 5, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } }
  };
  return {
    id: "noor-mahal",
    family: "keepsake",
    name: 'Noor Mahal',
    maxPhotos: 3,
    eventPhotos: true,
    eventVenueMultiline: true,
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/pearl-chimes.mp3', name: 'Pearl chimes' },
    eventCeremonies: {
      mehndi: 'Mehndi jharokha',
      nikah: 'Nikah jharokha',
      walima: 'Walima jharokha'
    },
    schema: { ...invitationFields, invite: { ...invitationFields.invite, brideSurname: 80, groomSurname: 80 } },
    lists: ceremonyList,
    sections: [
      { id: 'couple', label: 'Couple and first page', target: 'welcome' },
      { id: 'opening', label: 'Pearl seal opening', target: 'welcome' },
      { id: 'invite', label: 'Family invitation', target: 'invitation' },
      { id: 'story', label: 'Our promise', target: 'promise' },
      { id: 'date', label: 'Ribbon reveal and countdown', target: 'date' },
      { id: 'events', label: 'Jharokha celebrations', target: 'celebrations' },
      { id: 'photos', label: 'Photograph gallery', target: 'moments', core: 'photos' },
      { id: 'venue', label: 'Venue and directions', target: 'venue' },
      { id: 'details', label: 'Guest guide', target: 'attire' },
      { id: 'rsvp', label: 'Guest replies', target: 'reply' },
      { id: 'closing', label: 'Closing note', target: 'with-love' }
    ],
    authorDefaults: {
      invite: { blessing: 'With the blessings of Allah,' },
      story: { heading: 'Qubool hai.' },
      rsvp: { heading: 'Come for the love. Stay for the joy.' }
    },
    defaults: {
      couple: { bride: 'Aaliyah', groom: 'Zayaan', date: '2027-03-27', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: {
        blessing: 'With the blessings of Allah,',
        text: 'We invite you to share in the joy of our Nikah.',
        brideSurname: 'Khan',
        groomSurname: 'Siddiqui',
        brideFamily: 'Farah & Imran Khan',
        groomFamily: 'Sana & Faisal Siddiqui'
      },
      story: { heading: 'Qubool hai.', text: 'Today. Tomorrow. All our days.' },
      events: [
        { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', date: '2027-03-26', time: '17:00', venue: 'The Blue Courtyard\nHyderabad', dress: 'Saffron, ivory & a little colour.' },
        { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', date: '2027-03-27', time: '16:30', venue: 'The Ivory Pavilion\nHyderabad', dress: 'Traditional ivory & gold.' },
        { id: 'event-walima', ceremony: 'walima', name: 'Walima', date: '2027-03-27', time: '20:00', venue: 'Noor Mahal Garden\nHyderabad', dress: 'Jewel tones, warm lights.' }
      ],
      photos: [
        { src: 'assets/palace-portrait.webp', caption: 'Where our forever begins.' },
        { src: 'assets/mehndi.webp', caption: 'A little colour. A lot of laughter.' },
        { src: 'assets/nikah.webp', caption: 'A promise, made with faith.' }
      ],
      venue: {
        name: 'The Ivory Pavilion', city: 'Hyderabad', address: 'Hyderabad, Telangana',
        note: 'Sample venue. The final address will be added here.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C%20Telangana%2C%20India'
      },
      details: {
        attire: 'Traditional festive attire in ivory and antique gold.',
        arrival: 'Join us at 4:10 PM for a warm welcome. Our Nikah begins at 4:30 PM.'
      },
      rsvp: { heading: 'Come for the love. Stay for the joy.', subtext: 'We would love to save you a place.' },
      closing: { line: 'We cannot wait to celebrate with you.' }
    }
  };
})());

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

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const invitationFields = {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    story: { show: true, heading: 180, text: 4000, ending: 500 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000 },
    details: { attire: 2000, arrival: 2000, stay: 2000, gifts: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  };
  const ceremonyList = {
    events: { max: 3, fields: { id: 80, ceremony: 24, name: 180, date: 10, time: 5, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } }
  };
  return {
    id: "gulistan",
    family: "keepsake",
    name: 'Gulistan',
    maxPhotos: 3,
    eventPhotos: true,
    eventVenueMultiline: true,
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/garden-tones.mp3', name: 'Garden tones' },
    eventCeremonies: {
      mehndi: 'Mehndi garden scroll',
      nikah: 'Nikah garden scroll',
      walima: 'Walima garden scroll'
    },
    schema: { ...invitationFields, invite: { ...invitationFields.invite, brideSurname: 80, groomSurname: 80 } },
    lists: ceremonyList,
    sections: [
      { id: 'couple', label: 'Couple and first page', target: 'beginning' },
      { id: 'opening', label: 'Concertina opening', target: 'beginning' },
      { id: 'invite', label: 'Family invitation', target: 'invitation' },
      { id: 'story', label: 'Our promise', target: 'promise' },
      { id: 'date', label: 'Frosted date reveal and countdown', target: 'our-date' },
      { id: 'events', label: 'Garden celebration scrolls', target: 'celebrations' },
      { id: 'photos', label: 'Postcard photographs', target: 'memories', core: 'photos' },
      { id: 'venue', label: 'Venue and directions', target: 'venue' },
      { id: 'details', label: 'Guest guide', target: 'attire' },
      { id: 'rsvp', label: 'Guest replies', target: 'reply' },
      { id: 'closing', label: 'Closing note', target: 'with-love' }
    ],
    authorDefaults: {
      invite: { blessing: 'With Allah’s blessings' },
      story: { heading: 'For all our tomorrows.' },
      rsvp: { heading: 'Come for the love. Stay for the stories.' }
    },
    defaults: {
      couple: { bride: 'Inayah', groom: 'Rayyan', date: '2027-04-17', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: {
        blessing: 'With Allah’s blessings',
        text: 'To celebrate the Nikah of',
        brideSurname: 'Rahman', groomSurname: 'Mirza',
        brideFamily: 'Farzana & Adil Rahman', groomFamily: 'Salma & Nadeem Mirza'
      },
      story: { heading: 'For all our tomorrows.', text: 'A moment held in faith.\nA lifetime held in love.' },
      events: [
        { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', date: '2027-04-16', time: '17:00', venue: 'The Jasmine Courtyard', desc: 'Henna, laughter & love.', dress: 'Saffron & ivory' },
        { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', date: '2027-04-17', time: '16:30', venue: 'The Olive Pavilion', desc: 'A promise, held in faith.', dress: 'Ivory & antique gold' },
        { id: 'event-walima', ceremony: 'walima', name: 'Walima', date: '2027-04-18', time: '19:00', venue: 'Gulistan Orangery', desc: 'Dinner beneath the lights.', dress: 'Jewel tones' }
      ],
      photos: [
        { src: 'assets/garden-couple.webp', caption: 'Our favourite place is together.' },
        { src: 'assets/garden-mehndi.webp', caption: 'A little henna. A lot of happiness.' },
        { src: 'assets/garden-nikah.webp', caption: 'A promise, for all our tomorrows.' }
      ],
      venue: {
        name: 'The Olive Pavilion', city: 'Hyderabad', address: 'Hyderabad, Telangana',
        note: 'Sample venue. The final address will be added here.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Hyderabad%2C%20Telangana%2C%20India'
      },
      details: {
        attire: 'Festive garden attire in olive, ivory or soft gold.',
        arrival: 'A warm welcome awaits at 4:10 PM.\nOur Nikah begins at 4:30 PM.'
      },
      rsvp: { heading: 'Come for the love. Stay for the stories.', subtext: 'We would love to see you in our garden.' },
      closing: { line: 'May our happiest days\nbe the ones we share with you.' }
    }
  };
})());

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

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "noor-garden",
  family: "keepsake",
  name: 'Noor — A Garden of Forever',
  maxPhotos: 3,
  eventPhotos: true,
  eventVenueMultiline: true,
  linkedLayerWording: true,
  liveSectionNavigation: true,
  nativeMusic: { src: 'assets/garden-ambience.mp3', name: 'Garden ambience' },
  eventCeremonies: {
    mehndi: 'Mehndi courtyard scroll',
    nikah: 'Nikah pavilion scroll',
    walima: 'Walima palace scroll'
  },
  schema: {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, crestInitials: 12 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    story: { show: true, heading: 180, text: 4000, ending: 500 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000 },
    details: { attire: 2000, arrival: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  },
  lists: {
    events: { max: 3, fields: { id: 80, ceremony: 24, name: 180, subtitle: 180, date: 10, time: 5, endTime: 5, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } }
  },
  sections: [
    { id: 'opening', label: 'Palace doors and seal', target: 'cover' },
    { id: 'couple', label: 'Couple and first page', target: 'journey' },
    { id: 'invite', label: 'Unfolding family invitation', target: 'invitation' },
    { id: 'story', label: 'A note from our families', target: 'families' },
    { id: 'events', label: 'Celebration scrolls', target: 'celebrations' },
    { id: 'date', label: 'Golden date reveal and countdown', target: 'date' },
    { id: 'photos', label: 'Photo album', target: 'gallery', core: 'photos' },
    { id: 'venue', label: 'Venue and directions', target: 'venue' },
    { id: 'details', label: 'Guest guide', target: 'guest-details' },
    { id: 'rsvp', label: 'Guest replies', target: 'rsvp' },
    { id: 'closing', label: 'Closing note', target: 'closing' }
  ],
  authorDefaults: {
    invite: { blessing: 'With the blessings of Allah', text: 'Together with our families, we invite you to our Nikah.' },
    story: { heading: 'With our families’ love and blessings.' },
    rsvp: { heading: 'We saved a place for you.' }
  },
  defaults: {
    couple: { bride: 'Aaliya', groom: 'Zayan', date: '2027-12-20', time: '17:00', timezone: 'Asia/Kolkata', crestInitials: 'AZ' },
    invite: { blessing: 'With the blessings of Allah', text: 'Together with our families, we invite you to the Nikah of' },
    story: {
      heading: 'With our families’ love and blessings.',
      text: 'Some moments become more beautiful when shared with the people we love.',
      ending: 'With the love of our families and your duas, we begin a lifetime of togetherness.'
    },
    events: [
      { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', subtitle: 'An evening in bloom', date: '2027-12-19', time: '18:00', endTime: '21:00', venue: 'The family garden · Hyderabad', desc: 'Henna, laughter and the people who make our world a little brighter.', dress: 'Florals & festive colour' },
      { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', subtitle: 'Our beautiful beginning', date: '2027-12-20', time: '17:00', endTime: '20:00', venue: 'Taj Falaknuma Palace · Hyderabad', desc: 'Join us as we begin this new chapter, surrounded by love and duas.', dress: 'Elegant traditional attire' },
      { id: 'event-walima', ceremony: 'walima', name: 'Walima', subtitle: 'A gathering of hearts', date: '2027-12-21', time: '19:00', endTime: '22:00', venue: 'Taj Falaknuma Palace · Hyderabad', desc: 'A joyful evening of togetherness, warm wishes and a shared feast.', dress: 'Evening elegance' }
    ],
    photos: [
      { src: 'assets/mehndi-courtyard.webp', caption: 'An evening in bloom' },
      { src: 'assets/garden.webp', caption: 'A garden of forever' },
      { src: 'assets/walima.webp', caption: 'An evening to remember' }
    ],
    venue: {
      name: 'Taj Falaknuma Palace', city: 'Hyderabad',
      address: 'Engine Bowli, Falaknuma, Hyderabad, Telangana 500053',
      mapsLink: 'https://www.google.com/maps/search/?api=1&query=Taj%20Falaknuma%20Palace%20Hyderabad'
    },
    details: {
      attire: 'Elegant traditional attire in soft, festive colours.',
      arrival: 'Please use the map for the palace location and allow time to arrive before the ceremony. The dates and venue arrangements in this preview are sample details.'
    },
    rsvp: { heading: 'We saved a place for you.', subtext: 'We would love to celebrate with you. Let us know if you can join us.' },
    closing: { line: 'Your presence will make it beautiful.' }
  }
});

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

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "samaa-moonlit",
  family: "keepsake",
  name: 'Samaa Moonlit',
  maxPhotos: 3,
  eventPhotos: true,
  eventVenueMultiline: true,
  linkedLayerWording: true,
  liveSectionNavigation: true,
  nativeMusic: { src: 'assets/moonlight.wav', name: 'Moonlight' },
  eventCeremonies: { mehndi: 'Mehndi scroll', nikah: 'Nikah shutters', walima: 'Walima scroll' },
  schema: {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80 },
    invite: { show: true, blessing: 240, text: 2000, brideSurname: 80, groomSurname: 80, brideFamily: 240, groomFamily: 240 },
    venue: { name: 180, city: 180, address: 500, note: 2000, mapsLink: 2000 },
    details: { attire: 2000, arrival: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  },
  lists: {
    events: { max: 3, fields: { id: 80, ceremony: 24, name: 180, subtitle: 180, date: 10, time: 5, endTime: 5, venue: 180, desc: 2000, dress: 500, mapsLink: 2000 } }
  },
  sections: [
    { id: 'opening', label: 'Pearl clasp and rosewood entrance', target: 'cover-ui' },
    { id: 'couple', label: 'Couple and first page', target: 'home' },
    { id: 'invite', label: 'Unfolding family invitation', target: 'invitation' },
    { id: 'events', label: 'Ceremony scrolls', target: 'celebrations' },
    { id: 'date', label: 'Scratch date and countdown', target: 'our-date' },
    { id: 'photos', label: 'Illustrated photo album', target: 'memories', core: 'photos' },
    { id: 'venue', label: 'Venue and directions', target: 'venue' },
    { id: 'details', label: 'Guest guide', target: 'guest-details' },
    { id: 'rsvp', label: 'Guest replies', target: 'rsvp' },
    { id: 'closing', label: 'Closing note', target: 'closing' }
  ],
  authorDefaults: {
    invite: { blessing: 'With love, from our families', text: 'You are warmly invited\nto celebrate our Nikah' },
    rsvp: { heading: 'Our joy is fuller\nwith you.' }
  },
  defaults: {
    couple: { bride: 'Zoya', groom: 'Ayaan', date: '2028-02-11', time: '16:00', timezone: 'Asia/Kolkata' },
    invite: { blessing: 'With love, from our families', text: 'You are warmly invited\nto celebrate our Nikah', brideSurname: 'Rahman', groomSurname: 'Mirza' },
    events: [
      { id: 'event-mehndi', ceremony: 'mehndi', name: 'Mehndi', subtitle: 'Henna, laughter & a little mischief', date: '2028-02-10', time: '18:30', endTime: '21:30', venue: 'The Wisteria Garden\nUdaipur, Rajasthan', desc: 'Let the henna darken. Let the memories linger.', dress: 'Pistachio, saffron & festive colour' },
      { id: 'event-nikah', ceremony: 'nikah', name: 'Nikah', subtitle: 'Our beautiful beginning', date: '2028-02-11', time: '16:00', endTime: '18:00', venue: 'The Moon Pavilion\nUdaipur, Rajasthan', desc: 'With faith. With love. With you.', dress: 'Ivory, rose & graceful tradition' },
      { id: 'event-walima', ceremony: 'walima', name: 'Walima', subtitle: 'An evening to hold close', date: '2028-02-12', time: '19:00', endTime: '22:00', venue: 'The Lake Terrace\nUdaipur, Rajasthan', desc: 'Candlelight, conversation, and hearts that feel at home.', dress: 'Evening elegance, under the stars' }
    ],
    photos: [
      { src: 'assets/courtyard/mehndi-garden.webp', caption: 'The colour' },
      { src: 'assets/courtyard/nikah-garden.webp', caption: 'The promise' },
      { src: 'assets/courtyard/walima-garden.webp', caption: 'The celebration' }
    ],
    venue: {
      name: 'The Moon Pavilion', city: 'Udaipur', address: 'Udaipur, Rajasthan',
      note: 'Illustrative venue for this template. Your hosts will add the final address.',
      mapsLink: 'https://www.google.com/maps/search/?api=1&query=Udaipur%2C%20Rajasthan'
    },
    details: {
      attire: 'Festive Indian attire in ivory or soft pastels.',
      arrival: 'Arrive a little early, bring your warmest wishes and settle into the celebration. Final directions, accommodation and travel guidance will be added here by your hosts.'
    },
    rsvp: { heading: 'Our joy is fuller\nwith you.', subtext: 'Leave us a wish, a dua,\nand a little word about joining us.' },
    closing: { line: 'With love, and a lifetime of duas.' }
  }
});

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

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "embroidered-garden-duo",
  family: "keepsake",
  name: 'Embroidered Garden',
  maxPhotos: 1,
  linkedLayerWording: true,
  eventCeremonies: {
    haldi: 'Haldi', mehendi: 'Mehendi', sangeet: 'Sangeet', wedding: 'Wedding', reception: 'Reception'
  },
  eventSections: { wedding: 'wedding', reception: 'reception' },
  schema: {
    couple: { bride: 80, groom: 80, brideFullName: 100, groomFullName: 100, date: 10, time: 5, timezone: 80, crestInitials: 12 },
    welcome: { title: 180, text: 2000 },
    blessings: { invocation: 240, text: 2000 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    venue: { name: 180, city: 180, address: 500, mapsLink: 2000 },
    wedding: { ceremony: 180, rituals: 180 },
    story: { show: true, heading: 180, text: 4000 },
    details: { attire: 2000, stay: 2000, contact: 500, gifts: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  },
  lists: {
    events: { max: 5, fields: { id: 80, ceremony: 24, name: 180, date: 10, time: 5, venue: 180, address: 500,
      desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4 } },
    timeline: { max: 5, fields: { time: 5, title: 180 } }
  },
  sections: [
    { id: 'opening', label: 'Embroidered curtain opening', target: 'intro' },
    { id: 'couple', label: 'First page and names', target: 'intro' },
    { id: 'welcome', label: 'Welcome swans', target: 'welcome-art' },
    { id: 'photos', label: 'Couple portrait', target: 'couple-photo', core: 'photos' },
    { id: 'date', label: 'Countdown', target: 'countdown' },
    { id: 'blessings', label: 'Wedding blessings', target: 'blessings' },
    { id: 'invite', label: 'Family invitation', target: 'welcome' },
    { id: 'events', label: 'Wedding festivities', target: 'festivities' },
    { id: 'wedding', label: 'Wedding ceremony', target: 'wedding-events' },
    { id: 'venue', label: 'Wedding location', target: 'wedding-events' },
    { id: 'dress', label: 'Dress code', target: 'dress-code' },
    { id: 'story', label: 'Our story', target: 'our-story' },
    { id: 'timeline', label: 'Wedding day programme', target: 'day-program' },
    { id: 'reception', label: 'Reception', target: 'reception' },
    { id: 'details', label: 'Stay and travel', target: 'hospitality' },
    { id: 'gifts', label: 'Gifts and blessings', target: 'gifts' },
    { id: 'rsvp', label: 'Guest replies', target: 'rsvp' },
    { id: 'closing', label: 'Closing note', target: 'invitation-footer' }
  ],
  authorDefaults: { welcome: { title: 'शुभ विवाह' }, blessings: { invocation: '॥ श्री गणेशाय नमः ॥' },
    story: { heading: 'Our Story' }, rsvp: { heading: 'Kindly RSVP' } },
  defaults: {
    couple: { bride: 'Siya', groom: 'Aarav', brideFullName: 'Siya Verma', groomFullName: 'Aarav Sharma',
      date: '2027-02-14', time: '18:00', timezone: 'Asia/Kolkata' },
    welcome: { title: 'शुभ विवाह', text: 'With love in our hearts and the blessings of our families, we invite you to celebrate the beginning of our forever.' },
    blessings: { invocation: '॥ श्री गणेशाय नमः ॥', text: 'May this new beginning be filled with love, joy and the blessings of those we hold dear.' },
    invite: { blessing: 'With the blessings of their families', text: 'request the honour of your presence at their wedding celebrations',
      brideFamily: 'Shaurya & Sanjay Verma', groomFamily: 'Sunita & Rajesh Sharma' },
    venue: { name: 'The Wedding Gardens', address: 'Jaipur, Rajasthan, India', city: 'Jaipur, Rajasthan' },
    wedding: { ceremony: 'Baraat · 6:00 PM  |  Varmala · 7:00 PM', rituals: 'Dinner · 8:00 PM  |  Pheras · 9:30 PM' },
    events: [
      { id: 'event-haldi', ceremony: 'haldi', name: 'Haldi', date: '2027-02-12', time: '10:30', venue: 'The Family Courtyard',
        desc: 'A little haldi, a lot of laughter and the start of our celebrations.', dress: 'Shades of yellow', durationMinutes: '120' },
      { id: 'event-mehendi', ceremony: 'mehendi', name: 'Mehendi', date: '2027-02-12', time: '16:00', venue: 'The Garden Pavilion',
        desc: 'Henna, music and happy conversations with the people we love.', dress: 'Vibrant festive colours', durationMinutes: '180' },
      { id: 'event-sangeet', ceremony: 'sangeet', name: 'Sangeet', date: '2027-02-13', time: '19:00', venue: 'The Celebration Lawn',
        desc: 'Bring your favourite moves for an evening of music, dance and family performances.', dress: 'Festive glamour', durationMinutes: '240' },
      { id: 'event-wedding', ceremony: 'wedding', name: 'Shaadi & Pheras', date: '2027-02-14', time: '18:00', venue: '',
        desc: 'Join our families for the Baraat, Varmala and sacred wedding pheras.', dress: 'Elegant traditional attire', durationMinutes: '420' },
      { id: 'event-reception', ceremony: 'reception', name: 'Reception', date: '2027-02-15', time: '19:00', venue: 'The Grand Ballroom',
        desc: 'An evening of warm wishes, dinner and dancing as we celebrate the newlyweds.', dress: 'Indian festive or evening formals', durationMinutes: '240' }
    ],
    story: { heading: 'Our Story', text: 'Two hearts, two families and a beautiful new beginning. From our first conversations to this day of celebration, every moment has brought us closer. We cannot wait to begin our next chapter surrounded by the people we love.' },
    timeline: [
      { time: '18:00', title: 'Baraat & welcome' }, { time: '19:00', title: 'Varmala' },
      { time: '20:00', title: 'Dinner & refreshments' }, { time: '21:30', title: 'Wedding pheras' },
      { time: '00:30', title: 'Bidaai · after midnight' }
    ],
    details: {
      attire: 'Yellow hues for Haldi, vibrant colours for Mehendi, festive glamour for Sangeet and elegant traditional attire for the wedding. Dress comfortably, bring your brightest smile and be ready to celebrate.',
      stay: 'Travelling to Jaipur? Our families will be happy to help with stay arrangements and local transport. Please share your plans in your RSVP so we can welcome you with ease.',
      gifts: 'Your presence and blessings are the most precious gifts we could receive. Come with your love, your warm wishes and a little room for one more celebration.'
    },
    rsvp: { heading: 'Kindly RSVP', subtext: 'Please confirm for the guests named on your invitation.', deadline: '2027-02-01' },
    closing: { line: 'With love, joy & your blessings.' }
  }
});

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

/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "royal-punjabi",
  family: "keepsake",
  ui: {"punjabiCeremonyNames":true},
  name: "Royal Punjabi",
  linkedLayerWording: true,
  maxPhotos: 12,
  photoLabelLimit: 100,
  eventCeremonies: { haldi: "Haldi", mehndi: "Mehndi", sangeet: "Sangeet", wedding: "Wedding", reception: "Reception" },
  eventTimeInput: true,
  eventPhotos: true,
  schema: {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, hashtag: 100 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    story: { show: true, heading: 180 },
    family: {},
    venue: { name: 180, address: 500, mapsLink: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    contact: { groomName: 80, groomRole: 100, groomPhone: 40, brideName: 80, brideRole: 100, bridePhone: 40 },
    closing: { line: 500 }
  },
  lists: {
    events: { max: 5, fields: { id: 80, ceremony: 16, name: 180, punjabi: 100, date: 10, time: 5, venue: 180, address: 500, desc: 2000, dress: 500, mapsLink: 2000 }, key: "event" },
    "story.items": { max: 3, fields: { year: 80, title: 180, text: 2000 } },
    "family.groom": { max: 3, fields: { name: 80, role: 100, image: 2000 }, imageFields: ["image"] },
    "family.bride": { max: 3, fields: { name: 80, role: 100, image: 2000 }, imageFields: ["image"] },
    wishes: { max: 12, fields: { name: 80, role: 100, message: 600 } }
  },
  sections: [
    { id: "opening", label: "Palace gate", target: "gate", hint: "Edit the cover artwork and labels. Choose Opening preview to test the original gate sequence." },
    { id: "couple", label: "First page", target: "home", hint: "The couple’s names are shared throughout the invitation, while each occurrence keeps its own style." },
    { id: "invite", label: "Invitation card", target: "royal-card", hint: "Open the illustrated card using its golden cord." },
    { id: "blessing", label: "Blessing and countdown", target: "blessing", hint: "The countdown uses the wedding date, time and zone." },
    { id: "date", label: "Save the date", target: "date", hint: "Guests can scratch the card or use the reveal button." },
    { id: "portraits", label: "Couple portraits", target: "couple", hint: "Use Layers to replace and position each portrait and frame." },
    { id: "story", label: "Love story", target: "story", hint: "Share up to three moments from your story." },
    { id: "family", label: "Our family", target: "family", hint: "Add up to three relatives on each side." },
    { id: "events", label: "Festivities", target: "festivities", hint: "Each celebration has its own artwork, details, and calendar action." },
    { id: "photos", label: "Gallery", target: "gallery", core: "photos", hint: "Add up to twelve photographs. Guests can tap a photograph to open the gallery." },
    { id: "venue", label: "Venues and directions", target: "venues", hint: "Other venue cards use the locations entered in Festivities." },
    { id: "rsvp", label: "Guest replies", target: "rsvp", hint: "Replies and private blessings appear in your dashboard after publishing." },
    { id: "wishes", label: "Wishes wall", target: "wishes", hint: "Add messages you want everyone with the invitation link to see." },
    { id: "contact", label: "Family contacts", target: "contact", hint: "Add phone numbers including country code to enable call and WhatsApp links." },
    { id: "closing", label: "Closing note", target: "closing", hint: "Edit the closing note and style each couple name in Layers." }
  ],
  authorDefaults: {
    invite: { blessing: "Together with their families" },
    story: { heading: "Our Love Story" },
    rsvp: { heading: "Will you join us?" },
    closing: { line: "Made with ♥ by our families" }
  },
  defaults: {
    couple: { groom: "Rahul Verma", bride: "Priya Sharma", date: "2026-12-30", time: "19:00", timezone: "Asia/Kolkata", hashtag: "#RahulWedsPriya" },
    invite: {
      text: "request the honour of your presence to celebrate the union of two souls and the joining of two families.",
      groomFamily: "Son of Suresh Verma & Anita Verma", brideFamily: "Daughter of Rakesh Sharma & Sunita Sharma"
    },
    story: { items: [
      { year: "March 2019", title: "We First Met", text: "A mutual friend’s birthday party in Delhi — Rahul spilled chai on Priya’s dupatta." },
      { year: "June 2021", title: "First Trip Together", text: "A weekend in Manali that turned into a week — neither of us wanted to come back." },
      { year: "December 2025", title: "The Proposal", text: "On a rooftop in Udaipur, under fairy lights, with both families secretly watching." }
    ] },
    family: {
      groom: [{ name: "Suresh Verma", role: "Father of the Groom" }, { name: "Anita Verma", role: "Mother of the Groom" }, { name: "Rohan Verma", role: "Brother of the Groom" }],
      bride: [{ name: "Rakesh Sharma", role: "Father of the Bride" }, { name: "Sunita Sharma", role: "Mother of the Bride" }, { name: "Nisha Sharma", role: "Sister of the Bride" }]
    },
    events: [
      { id: "haldi", ceremony: "haldi", name: "Haldi", punjabi: "ਹਲਦੀ", date: "2026-12-27", time: "10:00", venue: "Sharma Residence", address: "B-12, Green Park, New Delhi", desc: "Family only", dress: "Yellow" },
      { id: "mehndi", ceremony: "mehndi", name: "Mehndi", punjabi: "ਮਹਿੰਦੀ", date: "2026-12-28", time: "16:00", venue: "The Grand Lawns", address: "Sector 44, Gurugram", dress: "Green & Gold" },
      { id: "sangeet", ceremony: "sangeet", name: "Sangeet", punjabi: "ਸੰਗੀਤ", date: "2026-12-29", time: "19:00", venue: "The Grand Lawns", address: "Sector 44, Gurugram", dress: "Festive Indo-Western" },
      { id: "wedding", ceremony: "wedding", name: "Wedding", punjabi: "ਵਿਆਹ", date: "2026-12-30", time: "19:00", venue: "Shubh Vivah Banquet Hall", address: "MG Road, Gurugram", dress: "Traditional Formal" },
      { id: "reception", ceremony: "reception", name: "Reception", punjabi: "ਰਿਸੈਪਸ਼ਨ", date: "2026-12-31", time: "20:00", venue: "Shubh Vivah Banquet Hall", address: "MG Road, Gurugram", dress: "Formal" }
    ],
    venue: { name: "Shubh Vivah Banquet Hall", address: "MG Road, Gurugram" },
    photos: [
      { src: "assets/gallery-couple-v2.webp", label: "THE COUPLE", caption: "Together, a beautiful beginning" },
      { src: "assets/courtyard-v2.webp", label: "SACRED MOMENTS", caption: "The sacred Anand Karaj" },
      { src: "assets/gallery-scenes-v3.webp", label: "WEDDING DETAILS", caption: "Crimson roses & shagun" },
      { src: "assets/haldi.webp", label: "CELEBRATIONS", caption: "A little sunshine and haldi" },
      { src: "assets/gallery-scenes-v3.webp", label: "CELEBRATIONS", caption: "A night alive with Jaago" },
      { src: "assets/gallery-scenes-v3.webp", label: "CELEBRATIONS", caption: "Songs, colour & phulkari" },
      { src: "assets/gallery-scenes-v3.webp", label: "WEDDING DETAILS", caption: "A jharokha dressed in roses" },
      { src: "assets/gallery-scenes-v3.webp", label: "WEDDING DETAILS", caption: "The palace by the lake" },
      { src: "assets/gallery-scenes-v3.webp", label: "WEDDING DETAILS", caption: "The sehra-bandi tradition" },
      { src: "assets/gallery-scenes-v3.webp", label: "CELEBRATIONS", caption: "One more dance together" },
      { src: "assets/gallery-scenes-v3.webp", label: "SACRED MOMENTS", caption: "A peaceful beginning in prayer" },
      { src: "assets/gallery-scenes-v3.webp", label: "WEDDING DETAILS", caption: "A grand celebration of love" }
    ],
    wishes: [
      { name: "Anjali Mehta", role: "Priya's college friend", message: "So happy for you both! Wishing you a lifetime of love and laughter." },
      { name: "Vikram Singh", role: "Rahul's cousin", message: "Finally! Can't wait to dance at your sangeet, bhai." },
      { name: "The Kapoor Family", role: "Family friends", message: "May your journey together be as beautiful as your love story." }
    ],
    contact: { groomName: "Rohan Verma", groomRole: "Groom's Brother", brideName: "Nisha Sharma", brideRole: "Bride's Sister" }
  }
});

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

/* The same field definitions are used by the editor, saved drafts and guest pages. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    day1: 'Ivory', day1Color: '#eee4cd',
    day2: 'Blush', day2Color: '#ddb5b3',
    day3: 'Champagne', day3Color: '#c7ab73',
    evening1: 'Emerald', evening1Color: '#315e4b',
    evening2: 'Plum', evening2Color: '#78475e',
    evening3: 'Gold', evening3Color: '#b9944e'
  };
  const address = 'Patiala, Punjab';
  const day = '2027-02-20';
  const eve = '2027-02-19';
  const scroll = (id, name, date, time, venue, desc, dress, durationMinutes) => ({
    id, ceremony: id, name, date, time, venue, address, desc, dress, durationMinutes
  });

  return {
    id: 'rang-mahal',
    name: 'Rang Mahal',
    family: 'keepsake',
    ui: { rangMahal: true },
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    repeatEventCeremonies: true,
    eventCeremonies: {
      mehndi: 'Mehndi', jaggo: 'Jaggo', 'anand-karaj': 'Anand Karaj', reception: 'Reception'
    },
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, brideSurname: 100, groomSurname: 100,
        brideFamily: 240, groomFamily: 240
      },
      details: {
        attire: 2000, arrival: 2000, stay: 2000, gifts: 2000,
        ...Object.fromEntries(Object.keys(palette).map(key => [key, key.endsWith('Color') ? 7 : 35]))
      },
      venue: {
        name: 180, city: 180, address: 500, mapsLink: 2000, note: 2000, arrivalTime: 5,
        eveningName: 180, eveningAddress: 500, eveningDate: 10, eveningTime: 5,
        eveningMapsLink: 2000, eveningNote: 500
      },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, ceremony: 24, name: 180, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    sections: [
      { id: 'opening', target: 'beginning', label: 'Ivory doors', hint: 'Use the opening preview to see the doors and camera movement.' },
      { id: 'couple', target: 'arrival', label: 'Names and first page', hint: 'The invitation uses these names throughout. Style each appearance in Layers.' },
      { id: 'invite', target: 'invitation', label: 'Family letter', hint: 'Add surnames, both families and your blessing inside the envelope.' },
      { id: 'date', target: 'our-day', label: 'Calendar and countdown', hint: 'The calendar downloads and countdown use the time zone of the wedding.' },
      { id: 'events', target: 'celebrations', label: 'Celebration scrolls', hint: 'Add up to twelve celebrations. Choose the artwork, location and time for each scroll.' },
      { id: 'photos', target: 'memories', label: 'Little moments', core: 'photos', hint: 'Choose up to twenty photographs. Guests can swipe or open each one.' },
      { id: 'details', target: 'attire', label: 'Guest guide', hint: 'Set the daytime and evening colours, arrival instructions and guest notes.' },
      { id: 'venue', target: 'venue', label: 'Venues and directions', hint: 'Add the ceremony venue and an optional evening location.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Published invitations collect replies in your dashboard.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Add your closing message to the evening garden.' }
    ],
    // Interface wording and colours are reusable. Personal details exist only in the demo.
    authorDefaults: {
      couple: { ceremony: 'Anand Karaj' },
      details: palette,
      rsvp: { heading: 'Your place is with us.' }
    },
    defaults: {
      couple: {
        bride: 'Meher', groom: 'Arjan', date: day, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj'
      },
      invite: {
        blessing: 'Together with our families, we invite you to celebrate the wedding of',
        text: 'Come with your blessings, stay for the laughter, and help us make a memory we will carry forever.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Harleen & Gurpreet Singh', groomFamily: 'Navjot & Harjit Singh'
      },
      events: [
        scroll('mehndi', 'Mehndi', eve, '15:00', 'The Family Courtyard', 'Henna, stories & little secrets', 'Saffron, sage and a little sparkle.', '120'),
        scroll('jaggo', 'Jaggo', eve, '19:00', 'The Haveli Terrace', 'The night belongs to the dhol', 'Bright dupattas. Warm lights. One more song.', '150'),
        scroll('anand-karaj', 'Anand Karaj', day, '10:00', 'Gurdwara Sahib', 'A beginning, with blessings', 'Please cover your head and leave your shoes at the entrance.', '90'),
        scroll('reception', 'Reception', day, '19:30', 'Haveli Courtyard', 'An evening to remember', 'Dinner, dancing and all our favourite people.', '180')
      ],
      photos: [
        { src: 'assets/garden-daylight.webp', label: 'IN THE GARDEN', caption: 'Where our forever begins.' },
        { src: 'assets/mehndi.webp', label: 'A LITTLE COLOUR', caption: 'A little colour. So much love.' },
        { src: 'assets/reception.webp', label: 'UNDER THE LIGHTS', caption: 'Our favourite place is together.' }
      ],
      details: {
        ...palette,
        attire: 'Festive pastels by day. Jewel tones for Jaggo and our reception.',
        arrival: 'Please cover your head and remove your shoes.',
        stay: 'Two beautiful settings. One very special day.',
        gifts: 'Your presence is our favourite gift.'
      },
      venue: {
        city: 'Patiala', name: 'Gurdwara Sahib', address, arrivalTime: '09:40',
        note: 'With heads covered and hearts full.',
        eveningName: 'Haveli Courtyard', eveningAddress: address, eveningDate: day,
        eveningTime: '19:30', eveningNote: 'Dinner, dancing and all our favourite people.'
      },
      rsvp: { heading: 'Your place is with us.', subtext: 'One little reply. A whole lot of happiness.' },
      closing: { line: 'And so, our forever begins.' }
    }
  };
})());

/* Keep content linked to the invitation model while styling each occurrence separately. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo dayDate dayWeekday',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        description: { label: 'Celebration introduction' },
        dress: { label: 'Celebration note or dress code' },
        photo: { label: 'Celebration illustration' },
        dayDate: { label: 'Day group date', sourceKey: 'date', inputType: 'date', whenPresent: true },
        dayWeekday: { label: 'Day group weekday', sourceKey: 'date', inputType: 'date', whenPresent: true }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500, dayDate: 10, dayWeekday: 10 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['rang-mahal'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('rang');
  const timeInput = { inputType: 'time', maxLength: 5 };
  const accent = { colorRole: 'accent' };
  const split = (id, label, selector) => [
    [id, label, selector + ' > [data-lead]'],
    [id + '-accent', label + ' · emphasis', selector + ' > em', null, accent]
  ];
  const names = (id, label, selector, separator = 'i') => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-separator', label + ' · joining symbol', selector + ' ' + separator, null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const seal = (id, label, selector) => [
    [id + '-bride', label + ' · bride initial', selector + ' [data-bride-initial]', 'couple.bride', nameInput],
    [id + '-separator', label + ' · joining symbol', selector + ' > i', null, accent],
    [id + '-groom', label + ' · groom initial', selector + ' [data-groom-initial]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-divider', label + ' · divider', selector + ' > [data-date-separator]'],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city']
  ];
  const guestCards = [
    ['dress', 'Dress code', 'details.attire'],
    ['venue', 'Meeting place'],
    ['arrival', 'Arrival time'],
    ['family', 'Family welcome']
  ];
  const venues = [
    ['morning', 'Morning', 'venue.name', 'venue.address', 'couple.date', 'couple.time', 'venue.note'],
    ['evening', 'Evening', 'venue.eveningName', 'venue.eveningAddress', 'venue.eveningDate', 'venue.eveningTime', 'venue.eveningNote']
  ];
  return [
    ...text('opening', [
      ['gate-kicker', 'Opening dedication', '.gate-dedication > .eyebrow'],
      ...names('gate', 'Opening', '.gate-names'),
      ...dateline('gate', 'Opening', '.gate-date'),
      ['gate-label', 'Touch prompt', '.gate-label', null, { pickPointerEvents: true }],
      ['gate-skip', 'Skip button', '#skip-opening']
    ]),
    ...images('opening', [
      ['gate-butterfly', 'Butterfly above the doors', '.door-butterfly'],
      ['gate-flowers-left', 'Left corner flowers', '#beginning .floral-corner:not(.right) > img'],
      ['gate-flowers-right', 'Right corner flowers', '#beginning .floral-corner.right > img']
    ]),
    ...text('couple', [
      ['arrival-invocation', 'Welcome invocation', '#arrival .invocation'],
      ['arrival-blessing', 'Welcome blessing', '#arrival .eyebrow'],
      ...names('arrival', 'Arrival', '#arrival h1'),
      ['arrival-caption', 'Welcome message', '.cinema-subtitle'],
      ...dateline('arrival', 'Arrival', '.cinema-date'),
      ['arrival-prompt', 'Scroll prompt', '.wander > span:last-child']
    ]),
    ...images('couple', [
      ['arrival-photo', 'Arrival portrait after the doors open', '.arrival-picture > img'],
      ['arrival-left-chanwar', 'Left chanwar', '#beginning .chanwar.left img'],
      ['arrival-right-chanwar', 'Right chanwar', '#beginning .chanwar.right img']
    ]),
    ...text('invite', [
      ['invite-overline', 'Family invitation introduction', '.family-overline'],
      ...split('invite-heading', 'Invitation heading', '#invitation-heading'),
      ...names('envelope', 'Envelope', '.envelope-address'),
      ['envelope-dedication', 'Envelope dedication', '.envelope-address > small'],
      ...seal('envelope-seal', 'Envelope seal', '.blessing-seal'),
      ['invite-invocation', 'Letter invocation', '.family-invocation'],
      ['invite-greeting', 'Family greeting', '.family-greeting', 'invite.blessing'],
      ...names('invite', 'Letter', '.family-names'),
      ['invite-bride-surname', 'Bride surname', '.family-person:first-child > small', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.family-person:last-child > small', 'invite.groomSurname'],
      ['invite-bride-label', 'Bride family label', '.family-parentage > p:first-child > span'],
      ['invite-groom-label', 'Groom family label', '.family-parentage > p:last-child > span'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily'],
      ['invite-date', 'Letter wedding date', '.family-wedding-day > time', 'couple.date', dateInput],
      ['invite-address', 'Letter wedding location', '.family-wedding-day > span', 'venue.address'],
      ['invite-blessing', 'Blessing title', '.blessing-heading'],
      ['invite-salutation', 'Letter salutation', '.blessing-salutation'],
      ['invite-message', 'Family message', '.blessing-note > p:nth-child(2)', 'invite.text'],
      ['invite-signature', 'Closing signature', '.blessing-signature'],
      ['invite-footnote', 'Family footnote', '.family-footnote > p'],
      ['invite-next', 'Continue to the date', '.family-footnote > a']
    ]),
    ...images('invite', [
      ['invite-envelope', 'Flowers on the envelope', '.envelope-botanical'],
      ['invite-flowers-left', 'Left letter flowers', '.family-paper > .paper-flowers:not(.right) img'],
      ['invite-flowers-right', 'Right letter flowers', '.family-paper > .paper-flowers.right img']
    ]),
    ...text('date', [
      ['date-kicker', 'Date subtitle', '.date-overline'],
      ...split('date-heading', 'Date heading', '#save-date-title'),
      ['date-intro', 'Date introduction', '.save-date-heading > p:last-child'],
      ...seal('calendar-seal', 'Calendar monogram', '.cover-monogram'),
      ['calendar-cover-label', 'Calendar cover label', '.cover-overline'],
      ...split('calendar-cover-title', 'Calendar inscription', '.cover-script'),
      ['calendar-month', 'Wedding month', '.calendar-month > span', 'couple.date', dateInput],
      ['calendar-year', 'Wedding year', '.calendar-month > i', 'couple.date', dateInput],
      ['calendar-day', 'Day of month', '.calendar-day', 'couple.date', dateInput],
      ['calendar-weekday', 'Wedding weekday', '.calendar-weekday', 'couple.date', dateInput],
      ['calendar-ceremony', 'Ceremony name', '.calendar-ceremony > p', 'couple.ceremony'],
      ['calendar-time', 'Ceremony time', '.calendar-ceremony > time', 'couple.time', timeInput],
      ['calendar-location', 'Ceremony location', '.calendar-ceremony > span', 'venue.address'],
      ['calendar-download', 'Download date label', '.date-download > [data-label]'],
      ['calendar-google', 'Google Calendar label', '.date-google'],
      ['countdown-heading', 'Countdown title', '.countdown-caption'],
      ...['days', 'hours', 'minutes', 'seconds'].flatMap(unit => [
        ['countdown-' + unit, 'Countdown · ' + unit, '[data-countdown="' + unit + '"]', null, derivedText],
        ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', '[data-countdown="' + unit + '"] + span']
      ]),
      ...split('date-closing', 'Calendar closing thought', '.date-closing')
    ]),
    ...images('date', [
      ['calendar-cover-flower', 'Calendar cover flowers', '.calendar-cover-front > img'],
      ['calendar-face-flower', 'Calendar page flowers', '.calendar-face-flower'],
      ['calendar-left-flower', 'Left flower spray', '.date-spray.left img'],
      ['calendar-right-flower', 'Right flower spray', '.date-spray.right img']
    ]),
    ...text('events', [
      ['events-kicker', 'Celebrations subtitle', '#celebrations > header > .eyebrow'],
      ...split('events-heading', 'Celebrations heading', '#celebrations-heading'),
      ['events-total', 'Number of celebrations', '.occasion-total', null, derivedText],
      ['events-intro', 'Celebrations introduction', '.occasion-total ~ span'],
      ...split('events-closing', 'Celebrations closing thought', '.occasion-closing')
    ]),
    ...text('photos', [
      ['gallery-kicker', 'Gallery subtitle', '#memories > header > .eyebrow'],
      ...split('gallery-heading', 'Gallery heading', '#memories-heading'),
      ['gallery-description', 'Gallery introduction', '#memories > header > p:last-child'],
      ['gallery-previous', 'Previous photograph', '[data-memory-prev]'],
      ['gallery-position', 'Photograph counter', '[data-memory-position]', null, derivedText],
      ['gallery-next', 'Next photograph', '[data-memory-next]'],
      ['gallery-instructions', 'Gallery instructions', '.memory-instruction']
    ]),
    ...images('photos', [['gallery-flowers', 'Gallery flowers', '.memory-atmosphere > img']]),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-rang-photo="' + position + '"]', [
      ['image', 'image', ' .memory-print img', 'image', 'src'],
      ['label', 'label', ' figcaption > small', 'text', 'label'],
      ['caption', 'caption', ' figcaption > span', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true } : {})
    })),
    ...text('details', [
      ['guide-kicker', 'Guest notes subtitle', '#attire > header > .eyebrow'],
      ...split('guide-heading', 'Guest notes heading', '#guest-folio-heading'),
      ['guide-intro', 'Guest notes introduction', '#attire > header > p:last-child'],
      ...guestCards.flatMap(([id, title, source]) => {
        const leaf = '[data-guest-leaf="' + id + '"] ';
        return [
          ['guide-' + id + '-cover', title + ' · front cover', leaf + '.guest-leaf-cover > p'],
          ['guide-' + id + '-signature', title + ' · cover sign-off', leaf + '.guest-cover-script'],
          ['guide-' + id + '-intro', title + ' · subtitle', leaf + '.guest-title > p', id === 'venue' ? 'venue.city' : null],
          ['guide-' + id + '-heading', title + ' · heading', leaf + '.guest-title > h3'],
          ...(id === 'arrival' ? [] : [
            ['guide-' + id + '-message', title + ' · message', leaf + '.guest-reading',
              id === 'venue' ? 'venue.name' : source]
          ])
        ];
      }),
      ['guide-palette-day', 'Day palette tab', '.guest-palette-tabs > [data-guest-tone="day"]'],
      ['guide-palette-evening', 'Evening palette tab', '.guest-palette-tabs > [data-guest-tone="evening"]'],
      ...[0, 1, 2].map(n => ['guide-swatch-' + (n + 1), 'Swatch name ' + (n + 1), '[data-guest-swatch-label="' + n + '"]', null, derivedText]),
      ['guide-venue-note', 'Meeting place note', '[data-guest-leaf="venue"] .guest-extra', 'details.stay'],
      ['guide-venue-link', 'Directions link', '.guest-arrival-link'],
      ['guide-arrival-label', 'Arrival invitation', '[data-arrival-intro]'],
      ['guide-arrival-time', 'Requested arrival time', '[data-arrival-time]', 'venue.arrivalTime', timeInput],
      ['guide-ceremony', 'Ceremony name in guest notes', '[data-guest-leaf="arrival"] [data-ceremony]', 'couple.ceremony'],
      ['guide-ceremony-label', 'Ceremony time preface', '[data-arrival-begins]'],
      ['guide-ceremony-time', 'Ceremony time in guest notes', '[data-ceremony-time]', 'couple.time', timeInput],
      ['guide-arrival-note', 'Arrival instructions', '[data-guest-leaf="arrival"] .guest-extra', 'details.arrival'],
      ['guide-gifts', 'Family gift note', '.guest-presence', 'details.gifts'],
      ...split('guide-closing', 'Guest notes closing thought', '.guest-folio-closing')
    ]),
    ...images('details', [['guide-flowers', 'Guest notes flowers', '.guest-folio-flowers > img']]),
    ...text('venue', [
      ['venue-kicker', 'Venue subtitle', '#venue > header > .eyebrow'],
      ['venue-heading', 'Venue heading', '#venue-heading > [data-lead]'],
      ['venue-city', 'City in venue heading', '#venue-heading > em', 'venue.city'],
      ['venue-intro', 'Venue introduction', '#venue > header > p:last-child'],
      ...venues.flatMap(([id, label, name, address, date, time, note]) => {
        const target = '#venue-' + id + ' ';
        const link = '.venue-moment-link[href="#venue-' + id + '"] ';
        const ceremony = id === 'morning' ? 'couple.ceremony' : null;
        return [
          ['venue-' + id + '-tab', label + ' · time of day', link + '> span'],
          ['venue-' + id + '-jump', label + ' · occasion link', link + '> strong', ceremony],
          ['venue-' + id + '-intro', label + ' · subtitle', target + '.venue-cinema-occasion'],
          ['venue-' + id + '-name', label + ' · venue name', target + 'h3', name],
          ['venue-' + id + '-address', label + ' · address', target + '[data-address]', address],
          ['venue-' + id + '-date', label + ' · date', target + '.venue-cinema-location time', date, dateInput],
          ['venue-' + id + '-occasion', label + ' · time label', target + '.venue-cinema-times > div:last-child > dt', ceremony],
          ['venue-' + id + '-time', label + ' · time', target + '.venue-cinema-times > div:last-child time', time, timeInput],
          ['venue-' + id + '-notes', label + ' · venue note', target + '[data-note]', note],
          ['venue-' + id + '-details', label + ' · additional instructions', target + '.venue-cinema-note > span']
        ];
      }),
      ['venue-arrival-label', 'Morning arrival label', '#venue-morning .venue-cinema-times > div:first-child > dt'],
      ['venue-arrival-time', 'Morning arrival time', '#venue-morning .venue-cinema-times > div:first-child time', 'venue.arrivalTime', timeInput],
      ['venue-interlude', 'Transition to evening', '.venue-cinema-interlude > p'],
      ...split('venue-signature', 'Venue sign-off', '.venue-cinema-footer > p:first-child'),
      ['venue-map', 'City map link', '[data-venue-link]', 'venue.city'],
      ['venue-evening-map', 'Evening directions link', '.rm-evening-map > span', 'venue.eveningName', { whenPresent: true }]
    ]),
    ...images('venue', venues.map(([id, label]) => ['venue-' + id + '-image', label + ' venue photograph', '#venue-' + id + ' img[data-venue-image]'])),
    ...text('rsvp', [
      ['rsvp-kicker', 'RSVP subtitle', '#reply > header > .eyebrow'],
      ['rsvp-heading', 'Reply invitation', '#reply-heading', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '[data-rsvp-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '[data-rsvp-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-ribbon-left', 'Ribbon · left inscription', '.reply-ribbon-left > span'],
      ['rsvp-ribbon-right', 'Ribbon · right inscription', '.reply-ribbon-right > span'],
      ...seal('rsvp-seal', 'Reply seal', '.reply-wax > span'),
      ...seal('rsvp-monogram', 'Reply letterhead', '.reply-monogram'),
      ['rsvp-greeting', 'Reply greeting', '[data-letter-greeting]'],
      ...names('rsvp', 'Reply addressee', '.reply-letterhead > p', '[data-letter-separator]'),
      ...split('rsvp-title', 'Letter heading', '.reply-letterhead h3'),
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '.reply-attendance > legend'],
      ['accept-label', 'Accept label', '.reply-attendance-options > label:first-child strong'],
      ['accept-note', 'Accept note', '.reply-attendance-options > label:first-child small'],
      ['decline-label', 'Decline label', '.reply-attendance-options > label:last-child strong'],
      ['decline-note', 'Decline note', '.reply-attendance-options > label:last-child small'],
      ['party-label', 'Party size question', 'label[for="guest-count"]'],
      ['party-note', 'Party size note', '.reply-party-field > p'],
      ['occasion-question', 'Occasion selection question', '.reply-occasions > legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] > span'],
      ...split('rsvp-signoff', 'Reply sign-off', '.reply-signoff > p:first-child'),
      ...split('rsvp-afterword', 'Reply closing thought', '.reply-afterword > p'),
      ['rsvp-afterword-caption', 'Afterword caption', '.reply-afterword > span']
    ]),
    ...images('rsvp', [
      ['reply-flowers-left', 'Left reply flowers', '#reply > .ambient .bough.left'],
      ['reply-flowers-right', 'Right reply flowers', '#reply > .ambient .bough.right']
    ]),
    ...text('closing', [
      ['closing-invocation', 'Closing invocation', '.farewell-copy .invocation'],
      ['closing-kicker', 'Closing dedication', '.farewell-copy .eyebrow'],
      ...names('closing', 'Farewell', '.farewell-names'),
      ['closing-date', 'Closing date', '.farewell-date > time', 'couple.date', dateInput],
      ['closing-place', 'Closing location', '.farewell-date > span', 'venue.address'],
      ...split('closing-thought', 'Farewell message', '.farewell-thought'),
      ['closing-line', 'Photograph caption', '.farewell-picture-caption', 'closing.line'],
      ...split('closing-keepsake', 'Closing keepsake', '.farewell-keepsake > p:first-child'),
      ['replay-label', 'Replay opening', '.farewell-replay > [data-label]']
    ]),
    ...images('closing', [
      ['farewell-photo', 'Closing garden photograph', '.farewell-picture > img'],
      ['farewell-flowers-left', 'Left garden flowers', '#farewell > .ambient .bough.left'],
      ['farewell-flowers-right', 'Right garden flowers', '#farewell > .ambient .bough.right']
    ])
  ];
});

/* The editor, save API and guest renderer use one model for Punjabi Chandni. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    day1: 'Powder blue', day1Color: '#dbe5e8',
    day2: 'Rose', day2Color: '#eedbd7',
    day3: 'Pearl', day3Color: '#e8e5db',
    night1: 'Sapphire', night1Color: '#34496f',
    night2: 'Mulberry', night2Color: '#795470',
    night3: 'Silver', night3Color: '#b6bfca'
  };
  const colors = Object.keys(palette).filter(key => key.endsWith('Color'));
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'Will you join us?', subtext: 'A NOTE FROM YOU' };
  const city = 'Amritsar';
  const address = city + ', Punjab';
  const date = '2027-03-21';
  const eve = '2027-03-20';
  const morning = 'Gurdwara Sahib';
  const night = 'The Moonlit Bagh';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, address: city, durationMinutes,
    artwork: id === 'anand-karaj' ? 'anand' : id
  });

  return {
    id: 'punjabi-chandni',
    name: 'Punjabi Chandni',
    family: 'keepsake',
    componentModule: true,
    ui: {
      punjabiChandni: true, customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, brideSurname: 100, groomSurname: 100,
        brideFamily: 240, groomFamily: 240
      },
      details: {
        attire: 2000, arrival: 2000, stay: 2000, gifts: 2000,
        ...Object.fromEntries(Object.keys(palette).map(key => [key, colors.includes(key) ? 7 : 35]))
      },
      venue: { name: 180, city: 180, address: 500, mapsLink: 2000, arrivalTime: 5, note: 2000 },
      evening: { name: 180, address: 500, mapsLink: 2000, time: 5, ceremony: 100 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      for (const key of colors) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      for (const time of [source.venue?.arrivalTime, source.evening?.time]) {
        if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.push('Choose a valid arrival or evening time.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'opening', label: 'Lotus opening', hint: 'Watch the lotus open in the opening preview.' },
      { id: 'couple', target: 'beginning', label: 'Names and first page', hint: 'The same names appear on the lotus opening, portrait, family letter and closing page.' },
      { id: 'invite', target: 'invitation', label: 'Family invitation', hint: 'Add your invitation, both families and a blessing.' },
      { id: 'date', target: 'our-day', label: 'Wedding date', hint: 'The countdown and calendar use the wedding time zone.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or your own photo for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Wedding moments', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'guest-guide', label: 'Guest guide', hint: 'Suggest colours for day and evening and add practical notes for guests.' },
      { id: 'venue', target: 'places', label: 'Venues and directions', hint: 'Add a ceremony venue and an optional evening location.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    // Reusable labels and colours belong to the design. Personal data lives only in the demo.
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Amrita', groom: 'Veer', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'We invite you to our wedding.', text: 'Your blessings mean the world to us.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Harleen & Jaswinder Kaur', groomFamily: 'Simran & Harjit Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'The Family Courtyard', '180'),
        event('jaggo', 'Jaggo', eve, '19:00', 'The Family Courtyard', '180'),
        event('anand-karaj', 'Anand Karaj', date, '10:00', morning, '120'),
        event('reception', 'Reception', date, '19:30', night, '240')
      ],
      photos: [
        { src: 'assets/hero.webp', label: 'A Sikh couple beside the moonlit garden pool', caption: 'Under the same moon.' },
        { src: 'assets/mehndi.webp', label: 'Fresh mehndi and delicate jasmine flowers', caption: 'Hands full of happiness.' },
        { src: 'assets/reception.webp', label: 'A couple celebrating under garden lights', caption: 'One more dance.' }
      ],
      details: {
        ...palette,
        attire: 'Pastels by day, jewel tones for the evening.',
        stay: 'Please cover your head and remove your shoes at the Gurdwara.',
        gifts: 'Your presence is our favourite gift.'
      },
      venue: { name: morning, city, address, arrivalTime: '09:40' },
      evening: { name: night, address, time: '19:30', ceremony: 'Reception' },
      rsvp: replies,
      closing: { line: 'Until then, with love.' }
    }
  };
})());

/* Style each appearance separately while keeping names, dates and locations linked. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration portrait' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['punjabi-chandni'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('chandni');
  const timeInput = { inputType: 'time', maxLength: 5 };
  const accent = { colorRole: 'accent' };
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-separator', label + ' · divider', selector + ' > [data-separator]'],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city']
  ];
  const flowers = (section, label, target) => images(section, ['left', 'right'].map(side => [
    section + '-jasmine-' + side, label + ' · ' + side + ' jasmine',
    target + ' > .scene-botanicals .botanical-' + side + ' > img'
  ]));
  const chapter = (section, label, target) => {
    const heading = target + ' > .section-heading ';
    return [
      ...text(section, [
        [section + '-kicker', label + ' · subtitle', heading + '> .kicker'],
        [section + '-heading', label + ' · heading', heading + 'h2 > [data-lead]', null, section === 'events' ? derivedText : undefined],
        [section + '-emphasis', label + ' · emphasis', heading + 'h2 > em', section === 'venue' ? 'venue.city' : null, accent]
      ]),
      ...flowers(section, label, target)
    ];
  };
  const places = [
    ['day', 'Day', '.place:not(.place-night)', 'venue', 'couple'],
    ['night', 'Evening', '.place-night', 'evening', 'evening']
  ];
  return [
    ...text('opening', [
      ['opening-kicker', 'Opening dedication', '.opening-copy > .kicker'],
      ...names('opening', 'Opening', '#opening-title'),
      ...dateline('opening', 'Opening', '.opening-date'),
      ['opening-prompt', 'Touch prompt', '.opening-cue > p'],
      ['opening-invitation', 'Opening invitation', '.opening-cue > span'],
      ['opening-skip', 'Skip opening label', '#skip-opening']
    ]).map(slot => ({ ...slot, pickPointerEvents: true })),
    ...text('couple', [
      ['hero-invocation', 'Welcome invocation', '.hero-copy > .invocation'],
      ['hero-blessing', 'Welcome blessing', '.hero-copy > .kicker'],
      ...names('hero', 'Welcome', '#hero-heading'),
      ['hero-line', 'Welcome message · first line', '.hero-line > span:first-child'],
      ['hero-line-end', 'Welcome message · second line', '.hero-line > span:last-child'],
      ['hero-date', 'Welcome date', '.hero-date > time', 'couple.date', dateInput],
      ['hero-address', 'Welcome location', '.hero-date > [data-city]', 'venue.address'],
      ['hero-continue', 'Scroll prompt', '.wander > [data-label]']
    ]),
    ...images('couple', [['hero-photo', 'Moonlit garden portrait', '.hero-photo > img']]),
    ...chapter('invite', 'Invitation', '#invitation'),
    ...text('invite', [
      ['invite-intro', 'Family invitation', '.family-intro', 'invite.blessing'],
      ...names('invite', 'Letter', '.family-names'),
      ['invite-bride-surname', 'Bride surname', '.family-names > p:first-child > small', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.family-names > p:last-child > small', 'invite.groomSurname'],
      ['invite-bride-label', 'Bride family label', '.parents > p:first-child > span'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-label', 'Groom family label', '.parents > p:last-child > span'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily'],
      ['invite-blessing', 'Family blessing', '.family-blessing', 'invite.text']
    ]),
    ...chapter('date', 'Wedding date', '#our-day'),
    ...text('date', [
      ['date-weekday', 'Wedding weekday', '.moon-date > p:first-child', 'couple.date', dateInput],
      ['date-day', 'Day of month', '.moon-date > strong', 'couple.date', dateInput],
      ['date-month', 'Wedding month', '.moon-date [data-month]', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.moon-date h3 > i', 'couple.date', dateInput],
      ['date-ceremony', 'Wedding ceremony', '.moon-date [data-ceremony]', 'couple.ceremony'],
      ['date-divider', 'Ceremony time divider', '.moon-date [data-separator]'],
      ['date-time', 'Wedding time', '.moon-date time', 'couple.time', timeInput],
      ['date-location', 'Wedding location', '.moon-date [data-location]', 'venue.address'],
      ...['days', 'hours', 'minutes', 'seconds'].flatMap(unit => [
        ['countdown-' + unit, 'Countdown · ' + unit, '[data-countdown="' + unit + '"]', null, derivedText],
        ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', '[data-countdown="' + unit + '"] + span']
      ]),
      ...[1, 2, 3].map(n => ['countdown-divider-' + n, 'Countdown divider ' + n, '.countdown > i:nth-of-type(' + n + ')']),
      ['date-save', 'Save the date label', '#save-date']
    ]),
    ...chapter('events', 'Celebrations', '#celebrations'),
    ...chapter('photos', 'Memories', '#moments'),
    ...text('photos', [
      ['gallery-previous', 'Previous photo', '#memory-prev'],
      ['gallery-instructions', 'Photo instructions', '.memory-controls > span'],
      ['gallery-next', 'Next photo', '#memory-next']
    ]),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-chandni-photo="' + position + '"]', [
      ['image', 'image', ' > img', 'image', 'src'],
      ['caption', 'caption', ' > span', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#guest-guide'),
    ...text('details', [
      ['guide-dress-heading', 'Dress code heading', '.guest-colour > h3'],
      ['guide-dress', 'Dress code', '.guest-colour > p', 'details.attire'],
      ['guide-day-tab', 'Day palette label', '.tone-buttons > [data-tone="day"]'],
      ['guide-night-tab', 'Evening palette label', '.tone-buttons > [data-tone="night"]'],
      ...[1, 2, 3].map(n => ['guide-colour-' + n, 'Swatch name ' + n, '.palette > div:nth-child(' + n + ') [data-swatch-label]', null, derivedText]),
      ...['respect', 'arrival', 'gifts'].flatMap((id, i) => {
        const item = '.guest-notes > article:nth-child(' + (i + 1) + ')';
        const label = ['Respect', 'Arrival', 'Gifts'][i];
        return [
          ['guide-' + id + '-star', label + ' · star', item + ' > .guest-note-mark', null, accent],
          ['guide-' + id + '-heading', label + ' · heading', item + ' > h3'],
          ['guide-' + id + '-note', label + ' · note', item + ' > p:last-child', ['details.stay', 'details.arrival', 'details.gifts'][i]]
        ];
      }),
      ['guide-arrival-intro', 'Please arrive label', '[data-arrival-intro]'],
      ['guide-arrival-time', 'Requested arrival time', '[data-arrival-time]', 'venue.arrivalTime', timeInput],
      ['guide-ceremony', 'Ceremony name in guest guide', '.guest-notes [data-ceremony]', 'couple.ceremony'],
      ['guide-begins', 'Ceremony time label', '[data-begins]'],
      ['guide-ceremony-time', 'Ceremony time in guest guide', '[data-ceremony-time]', 'couple.time', timeInput]
    ]),
    ...chapter('venue', 'Venues', '#places'),
    ...text('venue', [
      ...places.flatMap(([id, label, selector, place, occasion]) => {
        const target = selector + ' > .place-writing ';
        const prefix = 'venue-' + id + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', target + '> .kicker', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', target + '> h3', place + '.name'],
          [prefix + 'address', label + ' · venue address', target + '> h3 + p', place + '.address'],
          [prefix + 'time-label', label + ' · time label', target + 'dl > div:last-child > dt', occasion + '.ceremony'],
          [prefix + 'time', label + ' · start time', target + 'dl > div:last-child > dd', occasion + '.time', timeInput],
          [prefix + 'map', label + ' · directions link', '.places-footer [data-map="' + id + '"]', id === 'day' ? 'venue.city' : 'evening.name']
        ];
      }),
      ['venue-arrival-label', 'Arrival label', '.place:not(.place-night) dl > div:first-child > dt'],
      ['venue-arrival-time', 'Arrival time', '.place:not(.place-night) dl > div:first-child > dd', 'venue.arrivalTime', timeInput],
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note'],
      ['venue-interlude', 'Evening introduction', '.place-interlude']
    ]),
    ...images('venue', places.map(([id, label, selector]) => [
      'venue-' + id + '-image', label + ' venue photograph', selector + ' > figure > img'
    ])),
    ...flowers('rsvp', 'Reply', '#reply'),
    ...text('rsvp', [
      ['rsvp-kicker', 'Reply subtitle', '#reply > .section-heading > .kicker'],
      ['rsvp-heading', 'Reply invitation', '#reply-heading', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Guestbook heading', '.guestbook-heading > p', 'rsvp.subtext'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.attendance-choices > label:first-child > span'],
      ['decline-label', 'Decline label', '.attendance-choices > label:last-child > span'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '.reply-occasions > legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] > span']
    ]),
    ...text('closing', [
      ['closing-kicker', 'Closing dedication', '.farewell-copy > .kicker'],
      ...names('closing', 'Farewell', '.farewell-names'),
      ...dateline('closing', 'Farewell', '.farewell-date'),
      ['closing-line', 'Closing message', '.farewell-copy > h2', 'closing.line'],
      ['closing-replay', 'Replay label', '.farewell-actions > .replay']
    ]),
    ...images('closing', [['farewell-photo', 'Moonlit garden farewell', '.farewell-photo > img']])
  ];
});

/* The editor, save API and guest renderer use one model for Rangrez. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    day1: 'Saffron', day1Color: '#d6a146',
    day2: 'Rose', day2Color: '#c98273',
    day3: 'Cream', day3Color: '#eee0bd',
    night1: 'Wine', night1Color: '#733b44',
    night2: 'Emerald', night2Color: '#365e4e',
    night3: 'Bronze', night3Color: '#b28b55'
  };
  const colors = Object.keys(palette).filter(key => key.endsWith('Color'));
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'A place for you. A word from you.' };
  const city = 'Ludhiana';
  const address = city + ', Punjab';
  const date = '2027-04-18';
  const eve = '2027-04-17';
  const morning = 'Gurdwara Sahib';
  const night = 'The Saffron Bagh';
  const event = (id, name, date, time, venue, durationMinutes, desc) => ({
    id, name, date, time, venue, address, durationMinutes, desc,
    artwork: id === 'anand-karaj' ? 'anand' : id
  });

  return {
    id: 'rangrez',
    name: 'Rangrez',
    family: 'keepsake',
    componentModule: true,
    ui: {
      rangrez: true, customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, brideSurname: 100, groomSurname: 100,
        brideFamily: 240, groomFamily: 240
      },
      details: {
        attire: 2000, arrival: 2000, stay: 2000, gifts: 2000,
        ...Object.fromEntries(Object.keys(palette).map(key => [key, colors.includes(key) ? 7 : 35]))
      },
      venue: { name: 180, city: 180, address: 500, mapsLink: 2000, arrivalTime: 5, note: 2000 },
      evening: { name: 180, address: 500, mapsLink: 2000, time: 5, ceremony: 100 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      for (const key of colors) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      for (const time of [source.venue?.arrivalTime, source.evening?.time]) {
        if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.push('Choose a valid arrival or evening time.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.fieldStyles?.symbol?.text?.length > 8)) {
        errors.push('Use up to eight characters for a scroll seal.');
      }
    },
    sections: [
      { id: 'opening', target: 'opening', label: 'Phulkari canopy', hint: 'Preview the embroidered canopy as it lifts.' },
      { id: 'couple', target: 'beginning', label: 'Names and first page', hint: 'The same names appear on the opening, portrait, family letter and closing page.' },
      { id: 'invite', target: 'invitation', label: 'Family invitation', hint: 'Add your invitation, both families and a blessing.' },
      { id: 'date', target: 'our-day', label: 'Wedding date', hint: 'The countdown and calendar use the wedding time zone.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or your own photo for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Wedding moments', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'guest-guide', label: 'Guest guide', hint: 'Suggest colours for day and evening and add practical notes for guests.' },
      { id: 'venue', target: 'places', label: 'Venues and directions', hint: 'Add a ceremony venue and an optional evening location.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    // Reusable labels and colours belong to the design. Personal data lives only in the demo.
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Noor', groom: 'Fateh', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'Together with our families, we invite you to our wedding.', text: 'Come with your blessings. Stay for the joy.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Harleen & Gurpreet Kaur', groomFamily: 'Navjot & Harjit Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'The Family Courtyard', '180', 'Henna and happy hearts.'),
        event('jaggo', 'Jaggo', eve, '19:00', 'The Family Courtyard', '180', 'A night full of raunak.'),
        event('anand-karaj', 'Anand Karaj', date, '10:00', morning, '120', 'With faith. With love.'),
        event('reception', 'Reception', date, '19:30', night, '240', 'Dinner, dancing, togetherness.')
      ],
      photos: [
        { src: 'assets/hero.webp', label: 'A Sikh couple beneath a warm phulkari canopy', caption: 'Where our story begins.' },
        { src: 'assets/mehndi.webp', label: 'Henna, bangles and marigolds in a Punjabi courtyard', caption: 'A little colour. A lot of love.' },
        { src: 'assets/reception.webp', label: 'The couple celebrating beneath warm garden lights', caption: 'One more dance.' }
      ],
      details: {
        ...palette,
        attire: 'Pastels by day. Jewel tones by evening.',
        stay: 'Please cover your head and remove your shoes at the Gurdwara.'
      },
      venue: { name: morning, city, address, arrivalTime: '09:40' },
      evening: { name: night, address, time: '19:30', ceremony: 'Reception' },
      rsvp: replies,
      closing: { line: 'See you in the celebrations.' }
    }
  };
})());

/* Style each appearance separately while keeping names, dates and locations linked. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo symbol',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration emblem' },
        symbol: { label: 'Scroll seal', sourceKey: null, editableText: true }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500, symbol: 8 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['rangrez'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('rangrez');
  const timeInput = { inputType: 'time', maxLength: 5 };
  const accent = { colorRole: 'accent' };
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-separator', label + ' · divider', selector + ' > [data-separator]'],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city']
  ];
  const chapter = (section, label, target) => {
    const heading = target + ' > .section-heading ';
    return text(section, [
      [section + '-kicker', label + ' · subtitle', heading + '> .kicker'],
      [section + '-heading', label + ' · heading', heading + 'h2 > [data-lead]'],
      [section + '-emphasis', label + ' · emphasis', heading + 'h2 > em', section === 'venue' ? 'venue.city' : null, accent]
    ]);
  };
  const places = [
    ['day', 'Day', '.place-anand', 'venue', 'couple'],
    ['night', 'Evening', '.place-courtyard', 'evening', 'evening']
  ];
  return [
    ...text('opening', [
      ['opening-kicker', 'Opening dedication', '.opening-identity > .kicker'],
      ...names('opening', 'Opening', '#opening-title'),
      ...dateline('opening', 'Opening', '.opening-date'),
      ['opening-seal', 'Canopy ring symbol', '#lift-canopy > .stitched-ring', null, { ...accent, maxLength: 8 }],
      ['opening-prompt', 'Touch prompt', '#lift-canopy > span:last-child'],
      ['opening-invitation', 'Opening invitation', '#opening-description'],
      ['opening-skip', 'Skip opening label', '#skip-opening']
    ]).map(slot => ({ ...slot, pickPointerEvents: true })),
    ...images('opening', [
      ['opening-flowers-left', 'Left canopy flowers', '.opening-flower:first-child > img'],
      ['opening-flowers-right', 'Right canopy flowers', '.opening-flower-right > img']
    ]),
    ...text('couple', [
      ['hero-invocation', 'Welcome invocation', '.hero-identity > .invocation'],
      ['hero-blessing', 'Welcome blessing', '.hero-identity > .kicker'],
      ...names('hero', 'Welcome', '#hero-title'),
      ['hero-line', 'Welcome message', '.hero-line'],
      ...dateline('hero', 'Welcome', '.hero-date'),
      ['hero-continue', 'Scroll prompt', '.wander > [data-label]']
    ]),
    ...images('couple', [['hero-photo', 'Courtyard portrait', '.hero-photo']]),
    ...chapter('invite', 'Invitation', '#invitation'),
    ...text('invite', [
      ['invite-intro', 'Family invitation', '.family-intro', 'invite.blessing'],
      ...names('invite', 'Letter', '.family-names'),
      ['invite-bride-surname', 'Bride surname', '.family-names > p:first-child > small', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.family-names > p:last-child > small', 'invite.groomSurname'],
      ['invite-bride-label', 'Bride family label', '.parents > p:first-child > span'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-label', 'Groom family label', '.parents > p:last-child > span'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily'],
      ['invite-blessing', 'Family blessing', '.family-note', 'invite.text']
    ]),
    ...chapter('date', 'Wedding date', '#our-day'),
    ...text('date', [
      ['date-bride-initial', 'Date cover · bride initial', '[data-bride-initial]', 'couple.bride', nameInput],
      ['date-groom-initial', 'Date cover · groom initial', '[data-groom-initial]', 'couple.groom', nameInput],
      ['date-weekday', 'Wedding weekday', '.date-weekday', 'couple.date', dateInput],
      ['date-day', 'Day of month', '.date-day', 'couple.date', dateInput],
      ['date-month', 'Wedding month', '.date-month > [data-month]', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.date-month > em', 'couple.date', dateInput],
      ['date-ceremony', 'Wedding ceremony', '.date-ceremony > [data-ceremony]', 'couple.ceremony'],
      ['date-divider', 'Ceremony time divider', '.date-ceremony > [data-separator]'],
      ['date-time', 'Wedding time', '.date-ceremony > time', 'couple.time', timeInput],
      ['date-location', 'Wedding location', '.date-ceremony > [data-location]', 'venue.address'],
      ...['days', 'hours', 'minutes', 'seconds'].flatMap(unit => [
        ['countdown-' + unit, 'Countdown · ' + unit, '[data-countdown="' + unit + '"]', null, derivedText],
        ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', '[data-countdown="' + unit + '"] + span']
      ]),
      ...[1, 2, 3].map(n => ['countdown-divider-' + n, 'Countdown divider ' + n, '.countdown > i:nth-of-type(' + n + ')']),
      ['date-save', 'Save the date label', '#save-date']
    ]),
    ...chapter('events', 'Celebrations', '#celebrations'),
    ...chapter('photos', 'Memories', '#moments'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-rangrez-photo="' + position + '"]', [
      ['image', 'image', ' .memory-photo > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption > span', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#guest-guide'),
    ...text('details', [
      ['guide-dress-heading', 'Dress code heading', '.guest-colour > h3'],
      ['guide-dress', 'Dress code', '.guest-colour > p', 'details.attire'],
      ['guide-day-tab', 'Day palette label', '.tone-buttons > [data-tone="day"]'],
      ['guide-night-tab', 'Evening palette label', '.tone-buttons > [data-tone="night"]'],
      ...[1, 2, 3].map(n => ['guide-colour-' + n, 'Swatch name ' + n, '.palette > div:nth-child(' + n + ') [data-swatch-label]', null, derivedText]),
      ...['respect', 'arrival', 'gifts'].flatMap((id, i) => {
        const item = '.practical-notes > article:nth-child(' + (i + 1) + ')';
        const label = ['Respect', 'Arrival', 'Gifts'][i];
        return [
          ['guide-' + id + '-heading', label + ' · heading', item + ' > h3'],
          ['guide-' + id + '-note', label + ' · note', item + ' > p:last-child', ['details.stay', 'details.arrival', 'details.gifts'][i]]
        ];
      }),
      ['guide-arrival-intro', 'Please arrive label', '[data-arrival-intro]'],
      ['guide-arrival-time', 'Requested arrival time', '[data-arrival-time]', 'venue.arrivalTime', timeInput],
      ['guide-ceremony', 'Ceremony name in guest guide', '.guest-notes [data-ceremony]', 'couple.ceremony'],
      ['guide-begins', 'Ceremony time label', '[data-begins]'],
      ['guide-ceremony-time', 'Ceremony time in guest guide', '[data-ceremony-time]', 'couple.time', timeInput]
    ]),
    ...chapter('venue', 'Venues', '#places'),
    ...text('venue', [
      ...places.flatMap(([id, label, selector, place, occasion]) => {
        const target = selector + ' > .place-writing ';
        const prefix = 'venue-' + id + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', target + '> .kicker', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', target + '> h3', place + '.name'],
          [prefix + 'address', label + ' · venue address', target + '> .venue-city', place + '.address'],
          [prefix + 'date', label + ' · wedding date', target + '> .venue-day', 'couple.date', dateInput],
          [prefix + 'time-label', label + ' · time label', target + '.venue-timing > p:last-child > span'],
          [prefix + 'time', label + ' · start time', target + '.venue-timing > p:last-child > time', occasion + '.time', timeInput],
          [prefix + 'map', label + ' · directions link', '.places-footer [data-map="' + id + '"] > span', id === 'day' ? 'venue.city' : 'evening.name']
        ];
      }),
      ['venue-arrival-label', 'Arrival label', '.place-anand .venue-timing > p:first-child > span'],
      ['venue-arrival-time', 'Arrival time', '.place-anand .venue-timing > p:first-child > time', 'venue.arrivalTime', timeInput],
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note']
    ]),
    ...images('venue', places.map(([id, label, selector]) => [
      'venue-' + id + '-image', label + ' venue photograph', selector + ' .place-image > img'
    ])),
    ...text('rsvp', [
      ['rsvp-kicker', 'Reply subtitle', '#reply > .section-heading > .kicker'],
      ['rsvp-heading', 'Reply invitation', '#reply-heading', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.attendance-choices > label:first-child > span'],
      ['decline-label', 'Decline label', '.attendance-choices > label:last-child > span'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '.reply-occasions > legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] > span'],
      ['reply-seal', 'Reply button symbol', '.reply-submit > span:last-child', null, { ...accent, maxLength: 8 }]
    ]),
    ...text('closing', [
      ['closing-kicker', 'Closing dedication', '.farewell-copy > .kicker'],
      ...names('closing', 'Farewell', '.farewell-names'),
      ...dateline('closing', 'Farewell', '.farewell-date'),
      ['closing-line', 'Closing message', '.farewell-copy > h2', 'closing.line'],
      ['closing-replay', 'Replay label', '.farewell-actions > .replay']
    ]),
    ...images('closing', [['farewell-photo', 'Courtyard farewell', '.farewell-photo']])
  ];
});

/* The editor, save API and guest renderer use one model for Gulbagh. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    day1: 'Pistachio', day1Color: '#b9c3a1',
    day2: 'Rose', day2Color: '#d4a091',
    day3: 'Ivory', day3Color: '#ede5cf',
    night1: 'Forest', night1Color: '#385f4c',
    night2: 'Ruby', night2Color: '#8a4f59',
    night3: 'Champagne', night3Color: '#b59765'
  };
  const colors = Object.keys(palette).filter(key => key.endsWith('Color'));
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'Your reply.' };
  const city = 'Amritsar';
  const address = city + ', Punjab';
  const date = '2027-05-16';
  const eve = '2027-05-15';
  const morning = 'Gurdwara Sahib';
  const night = 'The Garden Pavilion';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, address, durationMinutes,
    artwork: id === 'anand-karaj' ? 'anand' : id
  });

  return {
    id: 'gulbagh',
    name: 'Gulbagh',
    family: 'keepsake',
    componentModule: true,
    ui: {
      gulbagh: true, customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, brideSurname: 100, groomSurname: 100,
        brideFamily: 240, groomFamily: 240
      },
      details: {
        attire: 2000, arrival: 2000, stay: 2000, gifts: 2000,
        ...Object.fromEntries(Object.keys(palette).map(key => [key, colors.includes(key) ? 7 : 35]))
      },
      venue: { name: 180, city: 180, address: 500, mapsLink: 2000, arrivalTime: 5, note: 2000 },
      evening: { name: 180, address: 500, mapsLink: 2000, time: 5, ceremony: 100 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      for (const key of colors) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      for (const time of [source.venue?.arrivalTime, source.evening?.time]) {
        if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.push('Choose a valid arrival or evening time.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'opening', label: 'Garden folio', hint: 'Preview your names on the painted cover as it opens.' },
      { id: 'couple', target: 'beginning', label: 'Names and first page', hint: 'The same names appear on the opening, portrait, family letter and closing page.' },
      { id: 'invite', target: 'invitation', label: 'Family invitation', hint: 'Add your invitation, both families and a blessing.' },
      { id: 'date', target: 'our-day', label: 'Wedding date', hint: 'The countdown and calendar use the wedding time zone.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or your own photo for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Wedding moments', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'guest-guide', label: 'Guest guide', hint: 'Suggest colours for day and evening and add practical notes for guests.' },
      { id: 'venue', target: 'places', label: 'Venues and directions', hint: 'Add a ceremony venue and an optional evening location.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    // Reusable labels and colours belong to the design. Personal data lives only in the demo.
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Ruhani', groom: 'Kabir', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'We invite you to our wedding', text: 'Your blessings make it beautiful.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Harleen & Gurdeep Sandhu', groomFamily: 'Navneet & Jaspreet Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'The Rose Courtyard', '180'),
        event('jaggo', 'Jaggo', eve, '19:00', 'The Rose Courtyard', '180'),
        event('anand-karaj', 'Anand Karaj', date, '10:00', morning, '120'),
        event('reception', 'Reception', date, '19:30', night, '240')
      ],
      photos: [
        { src: 'assets/hands.webp', label: 'Their hands holding jasmine and blush roses', caption: 'Jasmine for the wedding morning.' },
        { src: 'assets/hero.webp', label: 'Ruhani and Kabir walking hand in hand through the flowering courtyard', caption: 'A walk in the garden.' }
      ],
      details: {
        ...palette,
        attire: 'Pastels by day. Rich tones by evening.',
        stay: 'Please cover your head and remove your shoes at the Gurdwara.'
      },
      venue: { name: morning, city, address, arrivalTime: '09:40' },
      evening: { name: night, address, time: '19:30', ceremony: 'Reception' },
      rsvp: replies,
      closing: { line: 'WITH LOVE' }
    }
  };
})());

/* Style each appearance separately while keeping names, dates and locations linked. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration illustration' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['gulbagh'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('gulbagh');
  const timeInput = { inputType: 'time', maxLength: 5 };
  const accent = { colorRole: 'accent' };
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city']
  ];
  const chapter = (section, label, target) => {
    const heading = target + ' > .section-heading h2';
    return text(section, [
      [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
      [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
    ]);
  };
  const initials = (id, label, selector) => [
    [id + '-bride-initial', label + ' · bride initial', selector + ' [data-bride-initial]', 'couple.bride', nameInput],
    [id + '-groom-initial', label + ' · groom initial', selector + ' [data-groom-initial]', 'couple.groom', nameInput]
  ];
  const places = [
    ['day', 'Day', 'venue', 'couple'],
    ['night', 'Evening', 'evening', 'evening']
  ];
  return [
    ...text('opening', [
      ['opening-kicker', 'Opening dedication', '.cover-titles > p'],
      ...names('opening', 'Cover', '#opening-title'),
      ...dateline('opening', 'Cover', '.cover-dateline'),
      ['opening-prompt', 'Touch prompt', '.folio-open-label > [data-label]'],
      ['opening-skip', 'Skip opening label', '#skip-opening'],
      ['opening-location', 'Inside cover · location', '[data-leaf-place]', 'venue.address']
    ]).map(slot => ({ ...slot, pickPointerEvents: true })),
    ...images('opening', [
      ['opening-art', 'Painted book cover', '.folio-cover-art'],
      ['opening-jasmine', 'Cover jasmine', '.cover-jasmine'],
      ['opening-arch', 'Inside cover · arch', '.folio-plate .passage-arch'],
      ['opening-sprig', 'Inside cover · jasmine', '.folio-plate .passage-jasmine']
    ]),
    ...text('couple', [
      ['hero-invocation', 'Welcome invocation', '.spread-dedication > .invocation'],
      ['hero-blessing', 'Welcome blessing', '.spread-blessing'],
      ...names('hero', 'Welcome', '#hero-title'),
      ...dateline('hero', 'Welcome', '.spread-date'),
      ['hero-continue', 'Scroll prompt', '.story-link > [data-label]'],
      ['guide-kicker', 'Guide heading', '#guide > .kicker'],
      ...names('guide', 'Guide', '#guide-title')
    ]),
    ...images('couple', [
      ['hero-photo', 'Garden portrait', '.garden-portrait'],
      ['hero-jasmine', 'Welcome jasmine', '.landing-jasmine']
    ]),
    ...chapter('invite', 'Invitation', '#invitation'),
    ...text('invite', [
      ['invite-intro', 'Family invitation', '.family-intro', 'invite.blessing'],
      ...names('invite', 'Letter', '.dedication-names'),
      ['invite-bride-surname', 'Bride surname', '.dedication-names > div:first-child > small', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.dedication-names > div:last-child > small', 'invite.groomSurname'],
      ['invite-bride-label', 'Bride family label', '.parents > p:first-child > span'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-label', 'Groom family label', '.parents > p:last-child > span'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily'],
      ['invite-blessing', 'Family blessing', '.family-note', 'invite.text'],
      ...initials('invite', 'Vellum', '.vellum-monogram'),
      ['invite-monogram-join', 'Vellum · joining symbol', '.vellum-monogram > i', null, accent],
      ['invite-signature', 'Vellum · dedication', '.vellum-signature'],
      ['invite-families', 'Vellum · signature', '.vellum-families']
    ]),
    ...chapter('date', 'Wedding date', '#our-day'),
    ...images('date', [['date-peacock', 'Calendar peacock', '.almanac-peacock']]),
    ...text('date', [
      ['date-month', 'Wedding month', '.date-month > h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.date-month > span', 'couple.date', dateInput],
      ['date-day', 'Heart destination', '.date-grid tbody time', 'couple.date', dateInput],
      ...['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, n) =>
        ['calendar-' + day.toLowerCase(), 'Calendar · ' + day, '.date-grid th:nth-child(' + (n + 1) + ')', null, { maxLength: 3 }]),
      ['date-caption', 'Wedding day', '.date-caption > time', 'couple.date', dateInput],
      ['date-ceremony', 'Wedding ceremony', '.date-caption [data-ceremony]', 'couple.ceremony'],
      ['date-divider', 'Ceremony time divider', '.date-caption [data-separator]'],
      ['date-time', 'Wedding time', '.date-caption [data-ceremony-time]', 'couple.time', timeInput],
      ['date-location', 'Wedding location', '.date-caption [data-location]', 'venue.address'],
      ...['days', 'hours', 'minutes'].flatMap(unit => [
        ['countdown-' + unit, 'Countdown · ' + unit, '[data-countdown="' + unit + '"]', null, derivedText],
        ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', '[data-countdown="' + unit + '"] + span']
      ]),
      ...[1, 2].map(n => ['countdown-divider-' + n, 'Countdown divider ' + n, '.countdown > i:nth-of-type(' + n + ')']),
      ['date-save', 'Save the date label', '#save-date']
    ]),
    ...chapter('events', 'Celebrations', '#celebrations'),
    ...chapter('photos', 'Memories', '#moments'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-gulbagh-photo="' + position + '"]', [
      ['image', 'image', ' .memory-photo > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption > span', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#guest-guide'),
    ...text('details', [
      ['guide-dress-heading', 'Dress code heading', '.colour-note > h3'],
      ['guide-dress', 'Dress code', '.colour-note > p', 'details.attire'],
      ['guide-day-tab', 'Day palette label', '.tone-buttons > [data-tone="day"]'],
      ['guide-night-tab', 'Evening palette label', '.tone-buttons > [data-tone="night"]'],
      ...[1, 2, 3].map(n => ['guide-colour-' + n, 'Swatch name ' + n, '.palette > div:nth-child(' + n + ') [data-swatch-label]', null, derivedText]),
      ...['respect', 'arrival', 'gifts'].flatMap((id, i) => {
        const item = '.bookmarks > article:nth-child(' + (i + 1) + ') > div';
        const label = ['Respect', 'Arrival', 'Gifts'][i];
        return [
          ['guide-' + id + '-heading', label + ' · heading', item + ' > h3'],
          ['guide-' + id + '-note', label + ' · note', item + ' > p:last-child', ['details.stay', 'details.arrival', 'details.gifts'][i]]
        ];
      }),
      ['guide-arrival-intro', 'Please arrive label', '[data-arrival-intro]'],
      ['guide-arrival-time', 'Requested arrival time', '[data-arrival-time]', 'venue.arrivalTime', timeInput],
      ['guide-ceremony', 'Ceremony name in guest guide', '.guest-notes [data-ceremony]', 'couple.ceremony'],
      ['guide-begins', 'Ceremony time label', '[data-begins]'],
      ['guide-ceremony-time', 'Ceremony time in guest guide', '.guest-notes [data-ceremony-time]', 'couple.time', timeInput]
    ]),
    ...chapter('venue', 'Venues', '#places'),
    ...text('venue', [
      ...places.flatMap(([id, label, place, occasion], index) => {
        const target = '.venue-addresses > article:nth-child(' + (index + 1) + ') ';
        const prefix = 'venue-' + id + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', target + '> .kicker', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', target + '> h3', place + '.name'],
          [prefix + 'address', label + ' · venue address', target + '> .venue-city', place + '.address'],
          [prefix + 'date', label + ' · wedding date', target + '.venue-time > [data-day]', 'couple.date', dateInput],
          [prefix + 'divider', label + ' · time divider', target + '.venue-time > [data-separator]'],
          [prefix + 'time', label + ' · start time', target + '.venue-time > [data-time]', occasion + '.time', timeInput],
          [prefix + 'map', label + ' · directions link', '.places-footer [data-map="' + id + '"] > span', id === 'day' ? 'venue.city' : 'evening.name']
        ];
      }),
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note']
    ]),
    ...images('venue', [['venue-photo', 'Venue panorama', '.venue-picture > img']]),
    ...images('rsvp', [['reply-sprig', 'Letter jasmine', '.reply-sprig']]),
    ...text('rsvp', [
      ...initials('reply', 'Letterhead', '.reply-cypher'),
      ['rsvp-heading', 'Reply invitation', '#reply-heading', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.attendance-choices > label:first-child > span'],
      ['decline-label', 'Decline label', '.attendance-choices > label:last-child > span'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '.reply-occasions > legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] > span']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.farewell-copy > .kicker', 'closing.line'],
      ...names('closing', 'Farewell', '.farewell-names'),
      ...dateline('closing', 'Farewell', '.farewell-date'),
      ['closing-divider', 'Farewell · divider', '.farewell-date > [data-separator]'],
      ['closing-replay', 'Replay label', '.farewell-actions > .replay']
    ])
  ];
});

/* The editor, save API and guest renderer use the same Neel Chhaap fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = { dayColor: '#e7c1ab', nightColor: '#384d68' };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'A line from you.', subtext: '' };
  const city = 'Jaipur';
  const date = '2027-10-24';
  const eve = '2027-10-23';
  const courtyard = 'The Haveli Courtyard';
  const morning = 'Gurdwara Sahib';
  const night = 'The Indigo Pavilion';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, address: city, durationMinutes, artwork: id
  });
  const place = { name: 180, address: 500, mapsLink: 2000 };

  return {
    id: 'neel-chhaap',
    name: 'Neel Chhaap',
    family: 'keepsake',
    componentModule: true,
    ui: {
      neelChhaap: true, customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, brideSurname: 100, groomSurname: 100,
        brideFamily: 240, groomFamily: 240
      },
      details: { attire: 2000, eveningAttire: 2000, stay: 2000, dayColor: 7, nightColor: 7 },
      venue: { ...place, city: 180, note: 2000 },
      prelude: { ...place, ceremony: 100 },
      evening: { ...place, ceremony: 100 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      for (const key of Object.keys(palette)) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'opening', label: 'Printing block', hint: 'Preview your names as the block lifts from the cloth.' },
      { id: 'couple', target: 'beginning', label: 'Names and portrait', hint: 'Your names also appear on the cover, in the family invitation and on the closing page.' },
      { id: 'invite', target: 'invitation', label: 'Family invitation', hint: 'Add a blessing, both families and your invitation.' },
      { id: 'date', target: 'our-day', label: 'Wedding date', hint: 'The countdown and calendar use your wedding time zone.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'guest-guide', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'places', label: 'Venues and directions', hint: 'Add your ceremony venue and optional locations for earlier and evening celebrations.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Amrita', groom: 'Sehaj', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'With our families’ blessings.', text: 'We invite you to our Anand Karaj in Jaipur.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Surinder Kaur & Harpal Singh', groomFamily: 'Jasleen Kaur & Manpreet Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', courtyard, '180'),
        event('jaggo', 'Jaggo', eve, '19:00', courtyard, '180'),
        event('anand', 'Anand Karaj', date, '10:00', morning, '120'),
        event('reception', 'Reception', date, '19:30', night, '240')
      ],
      photos: [
        { src: 'assets/memory-ritual.webp', label: 'A saffron thread between the couple’s hands, with bridal henna and red chooda on indigo cloth.', caption: 'A thread between us' },
        { src: 'assets/memory-print.webp', label: 'A carved floral printing block beside madder and indigo prints on a sunlit worktable.', caption: 'Colour on cotton' }
      ],
      details: {
        ...palette,
        attire: 'Soft cottons and sunlit pastels.',
        eveningAttire: 'Deep indigo and jewel tones.',
        stay: 'For the Anand Karaj, please bring a scarf or rumal to cover your head.'
      },
      prelude: { ceremony: 'Mehndi & Jaggo', name: courtyard },
      venue: { name: morning, city, mapsLink: 'https://www.google.com/maps/search/?api=1&query=Jaipur%2C+Rajasthan%2C+India' },
      evening: { ceremony: 'Reception', name: night },
      rsvp: replies,
      closing: { line: 'With love,' }
    }
  };
})());

/* Style each appearance separately while keeping names, dates and locations linked. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration illustration' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['neel-chhaap'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('neel-chhaap');
  const timeInput = { inputType: 'time', maxLength: 5 };
  const accent = { colorRole: 'accent' };
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation', 'invitation'],
    ['date', 'Wedding date', 'our-day'],
    ['events', 'Celebrations', 'celebrations'],
    ['photos', 'Keepsakes', 'moments'],
    ['details', 'What to wear', 'guest-guide'],
    ['venue', 'Arrival', 'places'],
    ['rsvp', 'Guest replies', 'reply'],
    ['closing', 'Farewell', 'with-love']
  ];
  const places = [
    ['prelude', 'Pre-wedding', 'prelude'],
    ['venue', 'Ceremony', 'couple'],
    ['evening', 'Evening', 'evening']
  ];
  const pickable = { pickPointerEvents: true };
  return [
    ...text('opening', [
      ['opening-kicker', 'Opening dedication', '.press-heading > p:first-child'],
      ...names('opening', 'Cover', '#press-title'),
      ...dateline('opening', 'Cover', '.press-dateline'),
      ['opening-prompt', 'Touch prompt', '.press-action'],
      ['opening-skip', 'Skip opening label', '#skip-opening']
    ]).map(slot => ({ ...slot, ...pickable })),
    ...images('opening', [
      ['opening-block', 'Carved printing block', '.press-block', pickable],
      ['opening-impression', 'Lotus impression', '.press-impression', pickable]
    ]),
    ...text('couple', [
      ['hero-invocation', 'Welcome invocation', '.neel-invocation'],
      ['hero-blessing', 'Welcome blessing', '.neel-blessing'],
      ...names('hero', 'Welcome', '#neel-names'),
      ...dateline('hero', 'Welcome', '.neel-dateline'),
      ['hero-continue', 'Scroll prompt', '.neel-proceed > [data-label]'],
      ['guide-heading', 'Guide heading', '#nc-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#nc-guide a[href="#' + hash + '"]'
      ]),
      ['guide-gentle', 'Gentle motion label', '#nc-guide label > bdi'],
      ['guide-replay', 'Replay opening label', '#nc-guide .replay-print']
    ]),
    ...images('couple', [['hero-photo', 'Courtyard portrait', '.neel-portrait']]),
    ...text('invite', [
      ['invite-invocation', 'Family invocation', '.nc-invocation'],
      ['invite-intro', 'Family invitation', '#nc-family-title', 'invite.blessing'],
      ...names('invite', 'Letter', '.nc-spouses'),
      ['invite-bride-surname', 'Bride surname', '.nc-spouses > div:first-child > small', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.nc-spouses > div:last-child > small', 'invite.groomSurname'],
      ['invite-bride-label', 'Bride family label', '.nc-spouses > div:first-child [data-family-label]'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-label', 'Groom family label', '.nc-spouses > div:last-child [data-family-label]'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily'],
      ['invite-blessing', 'Invitation message', '.nc-dedi-line', 'invite.text']
    ]),
    ...chapter('date', 'Wedding date', '#nc-date-title'),
    ...images('date', [['date-swallow', 'Calendar swallow', '.nc-almanac-swallow', pickable]]),
    ...text('date', [
      ['date-month', 'Wedding month', '.nc-dial-reading > span', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.nc-date-year > [data-year]', 'couple.date', dateInput],
      ['date-day', 'Day on the dial', '.nc-date-roll > i:last-child', 'couple.date', dateInput],
      ['date-caption', 'Wedding day', '.nc-date-result > time', 'couple.date', dateInput],
      ['date-ceremony', 'Wedding ceremony', '.nc-date-result [data-ceremony]', 'couple.ceremony'],
      ['date-divider', 'Ceremony time divider', '.nc-date-result [data-separator]'],
      ['date-time', 'Wedding time', '.nc-date-result [data-ceremony-time]', 'couple.time', timeInput],
      ['date-save', 'Save the date label', '#our-day .nc-calendar-link'],
      ...['days', 'hours', 'minutes'].flatMap(unit => [
        ['countdown-' + unit, 'Countdown · ' + unit, '[data-countdown="' + unit + '"]', null, derivedText],
        ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', '[data-countdown="' + unit + '"] + bdi']
      ])
    ]),
    ...chapter('events', 'Celebrations', '#nc-events-title'),
    ...text('photos', [['photos-heading', 'Keepsakes heading', '#nc-album-title']]),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-nc-photo="' + position + '"]', [
      ['image', 'image', ' .nc-photo > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#nc-guest-title'),
    ...text('details', [
      ['guide-day-heading', 'Day attire heading', '.nc-fabric-note:first-child > h3'],
      ['guide-day-dress', 'Day dress code', '.nc-fabric-note:first-child > p', 'details.attire'],
      ['guide-night-heading', 'Evening attire heading', '.nc-fabric-note:last-child > h3'],
      ['guide-night-dress', 'Evening dress code', '.nc-fabric-note:last-child > p', 'details.eveningAttire'],
      ['guide-ceremony-note', 'Ceremony guidance', '.nc-ceremony-note', 'details.stay']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venues · heading', '#places [data-location-intro]'],
      ['venue-city', 'Venues · city', '#places [data-city]', 'venue.city', accent],
      ['venue-stop', 'Venues · punctuation', '#places [data-location-stop]', null, accent],
      ...places.flatMap(([place, label, occasion], index) => {
        const row = '.nc-route > div:nth-child(' + (index + 1) + ') ';
        const prefix = 'venue-' + place + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', row + '> dt', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', row + '[data-location-name]', place + '.name'],
          [prefix + 'address', label + ' · venue address', row + '[data-location-address]', place + '.address'],
          [prefix + 'map', label + ' · directions link', '#places [data-map="' + place + '"]']
        ];
      }),
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note']
    ]),
    ...images('rsvp', [['reply-flower', 'Letterhead flower', '.nc-lettermark > img']]),
    ...text('rsvp', [
      ['reply-bride-initial', 'Blotter · bride initial', '.nc-blotter [data-bride-initial]', 'couple.bride', { ...nameInput, ...pickable }],
      ['reply-join', 'Blotter · joining symbol', '.nc-blotter [data-join]', null, { ...accent, ...pickable }],
      ['reply-groom-initial', 'Blotter · groom initial', '.nc-blotter [data-groom-initial]', 'couple.groom', { ...nameInput, ...pickable }],
      ['rsvp-heading', 'Reply invitation', '#nc-reply-title', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply-form > fieldset .nc-choices > label:first-child > bdi'],
      ['decline-label', 'Decline label', '#reply-form > fieldset .nc-choices > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] > small'],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText]
    ]),
    ...images('closing', [['closing-flower', 'Farewell flower', '.nc-last-print']]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.nc-colophon > p', 'closing.line'],
      ...names('closing', 'Farewell', '.nc-colophon > h2'),
      ['closing-date', 'Farewell · wedding date', '.nc-colophon [data-date]', 'couple.date', dateInput],
      ['closing-divider', 'Farewell · divider', '.nc-colophon [data-separator]'],
      ['closing-city', 'Farewell · city', '.nc-colophon [data-city]', 'venue.city']
    ])
  ];
});

/* The editor, save API and guest renderer use the same Patang fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    dayColor1: '#e4a16b', dayColor2: '#eac1a3', dayColor3: '#a9cbd0',
    nightColor1: '#b44a38', nightColor2: '#487e7a', nightColor3: '#344c61'
  };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'A note from you.', subtext: '' };
  const city = 'Amritsar';
  const date = '2027-03-14';
  const eve = '2027-03-13';
  const courtyard = 'The Haveli Courtyard';
  const morning = 'Gurdwara Sahib';
  const night = 'The Terrace';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, address: city, durationMinutes, artwork: id
  });
  const place = { name: 180, address: 500, mapsLink: 2000, hours: 180 };

  return {
    id: 'patang',
    name: 'Patang',
    family: 'keepsake',
    componentModule: true,
    ui: {
      patang: true, customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, brideSurname: 100, groomSurname: 100,
        brideFamily: 240, groomFamily: 240
      },
      details: {
        attire: 2000, eveningAttire: 2000, stay: 2000,
        dayColor1: 7, dayColor2: 7, dayColor3: 7, nightColor1: 7, nightColor2: 7, nightColor3: 7
      },
      venue: { ...place, city: 180, state: 180, note: 2000 },
      prelude: { ...place, ceremony: 100 },
      evening: { ...place, ceremony: 100 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      for (const key of Object.keys(palette)) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'patang-opening', label: 'Kite opening', hint: 'Let the kite fly to reveal your portrait.' },
      { id: 'couple', target: 'beginning', label: 'Names and portrait', hint: 'Your names also appear on the cover, in the family invitation and on the closing page.' },
      { id: 'invite', target: 'invitation', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'our-day', label: 'Wedding date', hint: 'The heart follows the thread to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'guest-guide', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'places', label: 'Venues and directions', hint: 'Add your ceremony venue and optional locations for earlier and evening celebrations.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Simran', groom: 'Abeer', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'Dear family and friends,', text: 'With our families’ blessings, we invite you to our Anand Karaj in Amritsar.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Daughter of\nManjit Kaur &\nBaldev Singh', groomFamily: 'Son of\nHarleen Kaur &\nJaspreet Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', courtyard, '180'),
        event('jaggo', 'Jaggo', eve, '19:00', courtyard, '180'),
        event('anand', 'Anand Karaj', date, '10:00', morning, '120'),
        event('reception', 'Reception', date, '19:30', night, '240')
      ],
      photos: [
        { src: 'assets/keepsake-paper.webp', label: 'Paper, bamboo and the colours of a handmade patang.', caption: 'Paper wings' },
        { src: 'assets/keepsake-thread.webp', label: 'A length of kite string wound around a wooden spool.', caption: 'A length of dor' }
      ],
      details: {
        ...palette,
        attire: 'Saffron, rose and soft sky blue.',
        eveningAttire: 'Vermilion, peacock and midnight.',
        stay: 'For the Anand Karaj, please bring a scarf or rumal to cover your head.'
      },
      prelude: { ceremony: 'Mehndi & Jaggo', name: courtyard },
      venue: { name: morning, city, state: 'Punjab', mapsLink: 'https://www.google.com/maps/search/?api=1&query=Amritsar%2C+Punjab%2C+India' },
      evening: { ceremony: 'Reception', name: night },
      rsvp: replies,
      closing: { line: 'With love,' }
    }
  };
})());

/* Style each appearance separately while keeping names, dates and locations linked. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration illustration' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['patang'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('patang');
  const accent = { colorRole: 'accent' };
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation', 'invitation'],
    ['date', 'Wedding date', 'our-day'],
    ['events', 'Celebrations', 'celebrations'],
    ['photos', 'Keepsakes', 'moments'],
    ['details', 'What to wear', 'guest-guide'],
    ['venue', 'Arrival', 'places'],
    ['rsvp', 'Guest replies', 'reply'],
    ['closing', 'Farewell', 'with-love']
  ];
  const places = [
    ['prelude', 'Pre-wedding', 'prelude'],
    ['venue', 'Ceremony', 'couple'],
    ['evening', 'Evening', 'evening']
  ];
  const pickable = { pickPointerEvents: true };

  const cutout = { ...pickable, fixedFrame: true, preserveTransparency: true };
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return [
    ...text('opening', [
      ['opening-kicker', 'Opening dedication', '.pk-invite-line'],
      ...names('opening', 'Cover', '#pk-cover-title'),
      ...dateline('opening', 'Cover', '.pk-cover-type .pk-dateline'),
      ['opening-prompt', 'Flight prompt', '#let-kite-fly > span'],
      ['opening-skip', 'Skip opening label', '#skip-kite']
    ]).map(slot => ({ ...slot, ...pickable })),
    ...images('opening', [
      ['opening-kite', 'Flying kite', '.pk-kite-art', cutout],
      ['opening-roof', 'Distant rooftops', '.pk-roof-art', pickable]
    ]),
    ...text('couple', [
      ['hero-invocation', 'Welcome invocation', '.pk-invocation'],
      ['hero-blessing', 'Welcome blessing', '.pk-blessing'],
      ...names('hero', 'Welcome', '#pk-hero-title'),
      ...dateline('hero', 'Welcome', '.pk-hero-type .pk-dateline'),
      ['hero-continue', 'Scroll prompt', '.pk-proceed > [data-label]'],
      ['guide-heading', 'Guide heading', '#patang-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#patang-guide a[href="#' + hash + '"]'
      ]),
      ['guide-gentle', 'Gentle motion label', '#patang-guide label > bdi'],
      ['guide-replay', 'Replay opening label', '#patang-guide .replay']
    ]),
    ...images('couple', [['hero-photo', 'Rooftop portrait', '.pk-portrait']]),
    ...chapter('invite', 'Family invitation', '#pg-family-title'),
    ...images('invite', [['invite-wax', 'Kite wax seal', '.pg-wax-art', cutout]]),
    ...text('invite', [
      ['invite-invocation', 'Family invocation', '.pg-faith'],
      ['invite-intro', 'Letter greeting', '.pg-letter-address', 'invite.blessing'],
      ['invite-blessing', 'Invitation message', '.pg-letter-ink [data-invitation]', 'invite.text'],
      ...names('invite', 'Letter', '.pg-family-names'),
      ['invite-bride-surname', 'Bride surname', '.pg-family-names > div:first-child > span', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '.pg-family-names > div:last-child > span', 'invite.groomSurname'],
      ['invite-bride-family', 'Bride family names', '[data-family-bride]', 'invite.brideFamily'],
      ['invite-groom-family', 'Groom family names', '[data-family-groom]', 'invite.groomFamily']
    ]),
    ...chapter('date', 'Wedding date', '#pg-date-title'),
    ...text('date', [
      ['date-city', 'Calendar city', '.pg-date-city [data-city]', 'venue.city'],
      ['date-state', 'Calendar state', '.pg-date-city [data-state]', 'venue.state'],
      ['date-month', 'Wedding month', '.pg-calendar-top > h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.pg-calendar-top > span', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.pg-week > span:nth-child(' + (index + 1) + ')'
      ]),
      ['date-day', 'Day in the heart', '.pg-days > text.pg-wedding-day', 'couple.date', dateInput],
      ['date-caption', 'Wedding day', '.pg-date-final > time', 'couple.date', dateInput],
      ['date-save', 'Save the date label', '#our-day .pg-calendar-action']
    ]),
    ...chapter('events', 'Celebrations', '#pg-events-title'),
    ...chapter('photos', 'Keepsakes', '#pg-keepsakes-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '[data-pg-photo="' + position + '"]', [
      ['image', 'image', ' .pg-print > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#pg-notes-title'),
    ...text('details', [
      ['guide-day-heading', 'Day attire heading', '.pg-day > h3'],
      ['guide-day-dress', 'Day dress code', '.pg-day > p', 'details.attire'],
      ['guide-night-heading', 'Evening attire heading', '.pg-evening > h3'],
      ['guide-night-dress', 'Evening dress code', '.pg-evening > p', 'details.eveningAttire'],
      ['guide-ceremony-note', 'Ceremony guidance', '.pg-scarf', 'details.stay']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venues · heading', '#places [data-location-intro]'],
      ['venue-city', 'Venues · city', '#places [data-city]', 'venue.city', accent],
      ['venue-stop', 'Venues · punctuation', '#places [data-location-stop]', null, accent],
      ...places.flatMap(([place, label, occasion], index) => {
        const row = '.pg-route > div:nth-child(' + (index + 1) + ') ';
        const prefix = 'venue-' + place + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', row + '> dt', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', row + '[data-location-name]', place + '.name'],
          [prefix + 'address', label + ' · venue address', row + '[data-location-address]', place + '.address'],
          [prefix + 'hours', label + ' · visiting hours', row + '.pg-hours', place + '.hours'],
          [prefix + 'map', label + ' · directions link', '#places [data-map="' + place + '"]']
        ];
      }),
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note']
    ]),
    ...text('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#pg-reply-title', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ...names('reply-flap', 'Envelope', '.pg-top b').map(([id, label, selector, key, options]) =>
        [id, label, selector, key, { ...options, ...pickable }]),
      ...dateline('reply-flap', 'Postmark', '.pg-air-mark'),
      ['reply-greeting', 'Reply greeting', '.pg-letterhead [data-greeting]'],
      ...names('reply', 'Reply letter', '.pg-letterhead'),
      ['reply-comma', 'Reply punctuation', '.pg-letterhead [data-comma]'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"] > span'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply-form > fieldset .pg-choices > label:first-child > bdi'],
      ['decline-label', 'Decline label', '#reply-form > fieldset .pg-choices > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"] > span'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] small'],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText]
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.pg-signoff > p', 'closing.line'],
      ...names('closing', 'Farewell', '.pg-signoff h2'),
      ['closing-date', 'Farewell · wedding date', '.pg-signoff [data-date]', 'couple.date', dateInput],
      ['closing-divider', 'Farewell · divider', '.pg-signoff [data-separator]'],
      ['closing-city', 'Farewell · city', '.pg-signoff [data-city]', 'venue.city']
    ])
  ];
});

/* The editor, save API and guest renderer use the same Chiraag fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'A line from you.', subtext: '' };
  const city = 'Patiala';
  const date = '2027-11-06';
  const eve = '2027-11-05';
  const courtyard = 'Haveli Courtyard';
  const morning = 'Gurdwara Dukh Nivaran Sahib';
  const night = 'Haveli Terrace';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, address: city, durationMinutes, artwork: id
  });
  const place = { name: 180, address: 500, mapsLink: 2000, hours: 180 };

  return {
    id: 'chiraag',
    name: 'Chiraag',
    family: 'keepsake',
    componentModule: true,
    ui: {
      chiraag: true, customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, brideSurname: 100, groomSurname: 100,
        brideFamily: 240, groomFamily: 240
      },
      details: { attire: 2000, eveningAttire: 2000, stay: 2000 },
      venue: { ...place, city: 180, state: 180, note: 2000 },
      prelude: { ...place, ceremony: 100 },
      evening: { ...place, ceremony: 100 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'chiraag-cover', label: 'Lamp opening', hint: 'Follow the light to reveal your portrait.' },
      { id: 'couple', target: 'beginning', label: 'Names and portrait', hint: 'Your names also appear on the cover, in the family invitation and on the closing page.' },
      { id: 'invite', target: 'invitation', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'our-day', label: 'Wedding date', hint: 'The heart travels to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'guest-guide', label: 'Guest guide', hint: 'Suggest outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'places', label: 'Venues and directions', hint: 'Add your ceremony venue and optional locations for earlier and evening celebrations.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { rsvp: replies },
    defaults: {
      couple: { bride: 'Heer', groom: 'Dev', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'Dear family and friends,', text: 'With our families’ blessings, we invite you to our Anand Karaj in Patiala.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideFamily: 'Daughter of\nGurleen Kaur &\nHarminder Singh', groomFamily: 'Son of\nNavneet Kaur &\nArvinder Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', courtyard, '180'),
        event('jaggo', 'Jaggo', eve, '19:00', courtyard, '180'),
        event('anand', 'Anand Karaj', date, '10:00', morning, '120'),
        event('reception', 'Reception', date, '19:00', night, '240')
      ],
      photos: [
        { src: 'assets/keepsake-jasmine.webp', label: 'Jasmine being tucked into Heer\'s hair beside her gold-embroidered dupatta', caption: 'A little jasmine.' },
        { src: 'assets/keepsake-laughter.webp', label: 'Heer and Dev laughing together in the courtyard', caption: 'Just us.' },
        { src: 'assets/keepsake-terrace.webp', label: 'A row of diyas glowing along the sandstone terrace', caption: 'When the lamps came on.' }
      ],
      details: {
        attire: 'Ivory, sage & apricot',
        eveningAttire: 'Plum, peacock & garnet',
        stay: 'At the gurdwara, please cover your head with a scarf or rumal and leave your shoes at the entrance.'
      },
      prelude: { ceremony: 'Mehndi & Jaggo', name: courtyard },
      venue: {
        name: morning, city, state: 'Punjab', note: 'Our families will share directions to the haveli.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Gurdwara+Dukh+Nivaran+Sahib%2C+Patiala%2C+Punjab%2C+India'
      },
      evening: { ceremony: 'Reception', name: night },
      rsvp: replies,
      closing: { line: 'With love,' }
    }
  };
})());

/* Shared wording stays linked while each appearance has its own typography. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration illustration' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).chiraag = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('chiraag');
  const accent = { colorRole: 'accent' };
  const pickable = { pickPointerEvents: true };
  const stageText = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const cutout = { ...pickable, fixedFrame: true, preserveTransparency: true };
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation', 'invitation'],
    ['date', 'Wedding date', 'our-day'],
    ['events', 'Celebrations', 'celebrations'],
    ['photos', 'Keepsakes', 'moments'],
    ['details', 'What to wear', 'guest-guide'],
    ['venue', 'Arrival', 'places'],
    ['rsvp', 'Guest replies', 'reply'],
    ['closing', 'Farewell', 'with-love']
  ];
  const places = [
    ['prelude', 'Pre-wedding', 'prelude'],
    ['venue', 'Ceremony', 'couple'],
    ['evening', 'Evening', 'evening']
  ];
  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return [
    ...stageText('opening', [
      ['opening-kicker', 'Opening dedication', '.ch-label'],
      ...names('opening', 'Cover', '#cover-names'),
      ...dateline('opening', 'Cover', '.ch-cover-ink .ch-dateline'),
      ['opening-prompt', 'Light the lamp prompt', '.ch-lamp-label'],
      ['opening-skip', 'Skip opening label', '#skip-opening']
    ]),
    ...images('opening', [
      ['cover', 'Cover artwork', '.ch-alcove picture img', pickable],
      ['opening-diya', 'Brass diya', '.ch-brass', cutout],
      ['opening-vine', 'Jasmine vines', '.ch-sprig', { ...cutout, match: 'all' }]
    ]),
    ...stageText('couple', [
      ['hero-blessing', 'Blessing', '.ch-blessing'],
      ...names('hero', 'Portrait', '#portrait-names'),
      ...dateline('hero', 'Portrait', '#wedding-date'),
      ['hero-continue', 'Invitation link', '.ch-to-story'],
      ['hero-replay', 'Replay opening label', '#replay-opening'],
      ['guide-heading', 'Guide heading', '#ck-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#ck-guide a[href="#' + hash + '"]'
      ]),
      ['guide-replay', 'Guide replay label', '#ck-guide-replay']
    ]),
    ...images('couple', [['hero-photo', 'Portrait artwork', '.ch-courtyard picture img', pickable]]),
    ...chapter('invite', 'Family invitation', '#cf-letter-title'),
    ...text('invite', [
      ['invite-invocation', 'Family invocation', '.cf-ik'],
      ['invite-intro', 'Letter greeting', '.cf-greeting', 'invite.blessing'],
      ['invite-blessing', 'Invitation message', '.cf-letter-copy', 'invite.text'],
      ...names('invite', 'Letter', '.cf-families'),
      ['invite-bride-surname', 'Bride surname', '[data-bride-last]', 'invite.brideSurname'],
      ['invite-groom-surname', 'Groom surname', '[data-groom-last]', 'invite.groomSurname'],
      ['invite-bride-family', 'Bride family names', '[data-bride-family]', 'invite.brideFamily'],
      ['invite-groom-family', 'Groom family names', '[data-groom-family]', 'invite.groomFamily']
    ]),
    ...chapter('date', 'Wedding date', '#cf-date-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '.cf-month > span:first-child', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.cf-month > span:last-child', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.cf-grid th:nth-child(' + (index + 1) + ') > abbr'
      ]),
      ['date-day', 'Day in the heart', '.cf-wedding-day > time', 'couple.date', dateInput],
      ['date-caption', 'Wedding day', '.cf-chosen > [data-date]', 'couple.date', dateInput],
      ['date-divider', 'Calendar divider', '.cf-chosen > [data-separator]'],
      ['date-city', 'Calendar city', '.cf-chosen > [data-city]', 'venue.city'],
      ['date-save', 'Save the date label', '.cf-calendar-save [data-save-label]']
    ]),
    ...chapter('events', 'Celebrations', '#cl-program-heading'),
    ...chapter('photos', 'Keepsakes', '#ck-album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.ck-print[data-ck-photo="' + position + '"]', [
      ['image', 'image', ' .ck-window > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#cg-wardrobe-title'),
    ...images('details', [
      ['guide-day-silk', 'Day silk swatch', '.cg-swatch:first-child img'],
      ['guide-night-silk', 'Evening silk swatch', '.cg-swatch:last-child img']
    ]),
    ...text('details', [
      ['guide-day-heading', 'Day attire heading', '.cg-swatch:first-child figcaption > strong'],
      ['guide-day-dress', 'Day dress code', '.cg-swatch:first-child figcaption > span', 'details.attire'],
      ['guide-night-heading', 'Evening attire heading', '.cg-swatch:last-child figcaption > strong'],
      ['guide-night-dress', 'Evening dress code', '.cg-swatch:last-child figcaption > span', 'details.eveningAttire'],
      ['guide-ceremony-note', 'Ceremony guidance', '.cg-ceremony-note', 'details.stay']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venues · heading', '#cg-places-title [data-location-intro]'],
      ['venue-city', 'Venues · city', '#cg-places-title [data-city]', 'venue.city', accent],
      ['venue-stop', 'Venues · punctuation', '#cg-places-title [data-location-stop]', null, accent],
      ['venue-cover-city', 'Itinerary cover · city', '.cg-route-face > span', 'venue.city', pickable],
      ['venue-cover-state', 'Itinerary cover · state', '.cg-route-face > small', 'venue.state', pickable],
      ...places.flatMap(([place, label, occasion]) => {
        const row = '.cg-itinerary [data-location="' + place + '"] ';
        const prefix = 'venue-' + place + '-';
        return [
          [prefix + 'kicker', label + ' · occasion', row + '[data-location-ceremony]', occasion + '.ceremony'],
          [prefix + 'name', label + ' · venue name', row + '[data-location-name]', place + '.name'],
          [prefix + 'address', label + ' · venue address', row + '[data-location-address]', place + '.address'],
          [prefix + 'hours', label + ' · visiting hours', row + '.cg-when', place + '.hours'],
          [prefix + 'map', label + ' · directions link', '#places [data-map="' + place + '"] [data-map-label]']
        ];
      }),
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note']
    ]),
    ...text('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#cg-reply-title', 'rsvp.heading'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['reply-bride-initial', 'Scroll · bride initial', '.cg-binding [data-bride-initial]', 'couple.bride', { ...nameInput, ...pickable }],
      ['reply-initial-join', 'Scroll · joining symbol', '.cg-binding [data-join]', null, { ...accent, ...pickable }],
      ['reply-groom-initial', 'Scroll · groom initial', '.cg-binding [data-groom-initial]', 'couple.groom', { ...nameInput, ...pickable }],
      ['reply-greeting', 'Reply greeting', '.cg-salutation [data-greeting]'],
      ...names('reply', 'Reply letter', '.cg-salutation'),
      ['reply-comma', 'Reply punctuation', '.cg-salutation [data-comma]'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"] > span'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply-form > fieldset .cg-options > label:first-child > bdi'],
      ['decline-label', 'Decline label', '#reply-form > fieldset .cg-options > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"] > span'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] small'],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText]
    ]),
    ...images('closing', [['closing-blossom', 'Farewell jasmine', '.cg-final-flower img', cutout]]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.cg-final > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#cg-farewell-title'),
      ...dateline('closing', 'Farewell', '.cg-final-date'),
      ['closing-divider', 'Farewell · divider', '.cg-final-date > [data-separator]']
    ])
  ];
});

/* The editor, save API and guest renderer use the same Aarsi fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    dayColor1: '#e7ddc4', dayColor2: '#9eac98', dayColor3: '#c6a3a3',
    nightColor1: '#315258', nightColor2: '#733b4f', nightColor3: '#be9d6a'
  };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'A note from you', subtext: '' };
  const date = '2027-12-12';
  const eve = '2027-12-11';
  const event = (id, name, date, time, desc, durationMinutes) => ({
    id, name, date, time, desc, durationMinutes, artwork: id
  });

  return {
    id: 'aarsi',
    name: 'Aarsi',
    family: 'keepsake',
    componentModule: true,
    ui: {
      aarsi: true, customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, ending: 240,
        brideKinship: 100, groomKinship: 100, brideFamily: 240, groomFamily: 240,
        brideParent2: 240, groomParent2: 240
      },
      details: {
        attire: 2000, eveningAttire: 2000, stay: 2000, programmeNote: 2000,
        dayColor1: 7, dayColor2: 7, dayColor3: 7, nightColor1: 7, nightColor2: 7, nightColor3: 7
      },
      venue: { name: 180, address: 500, mapsLink: 2000, city: 180, state: 180, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      for (const key of Object.keys(palette)) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'aa-cover', label: 'Silver keepsake', hint: 'Lift the silver lid to reveal your portrait.' },
      { id: 'couple', target: 'beginning', label: 'Names and portrait', hint: 'Your names also appear on the cover, in the family invitation and on the closing page.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'The heart follows the thread to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Personalise the postcard with the venue and a map link.' },
      { id: 'rsvp', target: 'rsvp', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'with-love', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Sameera', groom: 'Ivaan', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'With our families’ blessings', text: 'We invite you to the', ending: 'of',
        brideKinship: 'Daughter of', brideFamily: 'Jasleen Kaur', brideParent2: 'Harjit Singh',
        groomKinship: 'Son of', groomFamily: 'Navleen Kaur', groomParent2: 'Manpreet Singh'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'Henna and dholki.', '180'),
        event('jaggo', 'Jaggo', eve, '19:00', 'Boliyan by lamplight.', '180'),
        event('anand', 'Anand Karaj', date, '10:00', 'The four laavan.', '120'),
        event('reception', 'Reception', date, '19:00', 'Dinner and dancing.', '240')
      ],
      photos: [
        { src: 'assets/album-zari.webp', label: 'Gold embroidery on an ivory sherwani beside folded silk and jasmine', caption: 'Silk & zari' },
        { src: 'assets/album-chooda.webp', label: 'Red and gold chooda bangles on a hennaed wrist against blue embroidered cloth', caption: 'The chooda' }
      ],
      details: {
        ...palette, attire: 'Pearl · Sage · Blush', eveningAttire: 'Teal · Wine · Gold',
        stay: 'Soft colours by day, jewel tones after dusk. Bring a head covering for the Anand Karaj.',
        programmeNote: 'Our families will share the venue details.'
      },
      venue: {
        city: 'Amritsar', state: 'Punjab', note: 'Our families will share the addresses for each celebration with you.',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Amritsar%2C+Punjab%2C+India'
      },
      rsvp: { ...replies, subtext: 'Will you be there? Save your reply on this device, then share it with the family.' },
      closing: { line: 'With love,' }
    }
  };
})());

/* Shared wording stays linked while each appearance has its own typography. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration illustration' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).aarsi = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('aarsi');
  const accent = { colorRole: 'accent' };
  const pickable = { pickPointerEvents: true };
  const stageText = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const cutout = { ...pickable, fixedFrame: true, preserveTransparency: true };
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const dateline = (id, label, selector) => [
    [id + '-date', label + ' · wedding date', selector + ' > time', 'couple.date', dateInput],
    [id + '-city', label + ' · city', selector + ' > [data-city]', 'venue.city'],
    [id + '-divider', label + ' · divider', selector + ' > [data-separator]', null, accent]
  ];
  const initials = (id, label, selector) => [
    [id + '-bride-initial', label + ' · bride initial', selector + ' [data-bride-initial]', 'couple.bride', { ...nameInput, ...pickable }],
    [id + '-initial-join', label + ' · joining symbol', selector + ' [data-join]', null, { ...accent, ...pickable }],
    [id + '-groom-initial', label + ' · groom initial', selector + ' [data-groom-initial]', 'couple.groom', { ...nameInput, ...pickable }]
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation', 'family'],
    ['date', 'Wedding date', 'date'],
    ['events', 'Celebrations', 'celebrations'],
    ['photos', 'Keepsakes', 'moments'],
    ['details', 'What to wear', 'details'],
    ['venue', 'Venue', 'venue'],
    ['rsvp', 'Guest replies', 'rsvp'],
    ['closing', 'Farewell', 'with-love']
  ];
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return [
    ...stageText('opening', [
      ['opening-kicker', 'Opening dedication', '.aa-intro'],
      ...names('opening', 'Cover', '#aa-cover-title'),
      ...dateline('opening', 'Cover', '.aa-cover-copy .aa-date'),
      ['opening-prompt', 'Lift the lid prompt', '#aa-open > span'],
      ['opening-skip', 'Skip opening label', '#aa-skip']
    ]),
    ...images('opening', [
      ['cover', 'Velvet background', '.aa-tabletop img', pickable],
      ['opening-jasmine', 'Jasmine sprig', '.aa-fresh-jasmine', cutout],
      ['opening-lid', 'Silver lid', '.aa-lid-front img', cutout],
      ['opening-tray', 'Keepsake tray', '.aa-tray', cutout],
      ['opening-mirror', 'Silver mirror', '.aa-lid-inside img', cutout]
    ]),
    ...stageText('couple', [
      ['hero-blessing', 'Blessing', '.aa-blessing', 'invite.blessing'],
      ...names('hero', 'Portrait', '#aa-portrait-title'),
      ...dateline('hero', 'Portrait', '.aa-portrait-copy .aa-date'),
      ['hero-continue', 'Invitation link', '.ac-enter [data-enter-label]'],
      ['hero-replay', 'Replay opening label', '#aa-replay'],
      ['guide-heading', 'Guide heading', '#ac-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#ac-guide a[href="#' + hash + '"]'
      ]),
      ['guide-replay', 'Guide replay label', '#ac-guide .ac-rewind']
    ]),
    ...images('couple', [
      ['hero-temple', 'Temple background', '.aa-portrait-art img', pickable],
      ['hero-photo', 'Couple portrait', '.aa-people img', cutout]
    ]),
    ...chapter('invite', 'Family invitation', '#af-family-title'),
    ...text('invite', [
      ['invite-intro', 'Invitation wording', '.af-invitation-line [data-intro]', 'invite.text'],
      ['invite-ceremony', 'Ceremony name', '.af-invitation-line em', 'couple.ceremony', accent],
      ['invite-ending', 'After the ceremony name', '.af-invitation-line [data-ending]', 'invite.ending'],
      ...names('invite', 'Letter', '.af-households'),
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const key = 'invite-' + side;
        return [
          [key + '-kinship', label + ' · family introduction', '[data-' + side + '-kinship]', 'invite.' + side + 'Kinship'],
          [key + '-family', label + ' · first parent', '[data-' + side + '-family]', 'invite.' + side + 'Family'],
          [key + '-family-join', label + ' · parents’ joining symbol', '[data-' + side + '-family] + em', null, accent],
          [key + '-parent2', label + ' · second parent', '[data-' + side + '-parent2]', 'invite.' + side + 'Parent2']
        ];
      }),
      ['invite-date', 'Letter · wedding date', '.af-letter-foot time', 'couple.date', dateInput],
      ['invite-city', 'Letter · city', '.af-letter-foot [data-city]', 'venue.city'],
      ['invite-separator', 'Letter · location separator', '.af-letter-foot [data-comma]'],
      ['invite-state', 'Letter · state', '.af-letter-foot [data-state]', 'venue.state']
    ]),
    ...chapter('date', 'Wedding date', '#af-date-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '.af-month > span:first-child', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.af-month > span:last-child', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.af-calendar th:nth-child(' + (index + 1) + ') > abbr'
      ]),
      ['date-day', 'Day in the heart', '.af-wedding-day > time', 'couple.date', dateInput],
      ...['days', 'hours', 'minutes'].flatMap(unit => {
        const selector = '[data-af-unit="' + unit + '"]';
        return [
          ['countdown-' + unit, 'Countdown · ' + unit, selector, null, derivedText],
          ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', selector + ' + small']
        ];
      }),
      ['date-save', 'Save the date label', '.af-calendar-link']
    ]),
    ...chapter('events', 'Celebrations', '#ap-programme-title'),
    ...text('events', [
      ['programme-overline', 'Programme · dates and time zone', '.ap-overline', null, derivedText],
      ...initials('programme', 'Programme', '.ap-cartouche'),
      ['programme-cover-date', 'Programme cover · dates', '.ap-cover-date', null, { ...derivedText, ...pickable }],
      ['programme-note', 'Celebration venue note', '.ap-venue-note', 'details.programmeNote']
    ]),
    ...chapter('photos', 'Keepsakes', '#ap-album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.ap-print[data-ap-photo="' + position + '"]', [
      ['image', 'image', ' .ap-mount img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#ag-details-heading'),
    ...text('details', [
      ['guide-ceremony-note', 'Guest guidance', '.ag-style-layout .ag-intro p', 'details.stay'],
      ['guide-day-heading', 'Day attire heading', '.ag-day figcaption > strong'],
      ['guide-day-dress', 'Day dress code', '.ag-day figcaption > span', 'details.attire'],
      ['guide-night-heading', 'Evening attire heading', '.ag-night figcaption > strong'],
      ['guide-night-dress', 'Evening dress code', '.ag-night figcaption > span', 'details.eveningAttire']
    ]),
    ...images('venue', [['venue-photo', 'Postcard photograph', '.ag-post-photo img', pickable]]),
    ...text('venue', [
      ['venue-heading', 'Venue · heading', '#ag-venue-heading [data-lead]'],
      ['venue-city', 'Venue · city', '#ag-venue-heading [data-city]', 'venue.city', accent],
      ['venue-stamp-city', 'Postmark · city', '.ag-postmark [data-city]', 'venue.city', pickable],
      ['venue-stamp-date', 'Postmark · wedding date', '.ag-postmark small', 'couple.date', { ...dateInput, ...pickable }],
      ['venue-name', 'Venue name', '[data-location-name]', 'venue.name'],
      ['venue-address', 'Venue address', '[data-location-address]', 'venue.address'],
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note'],
      ['venue-map', 'Directions link', '#venue [data-map-label]']
    ]),
    ...text('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#ag-reply-heading', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ...initials('reply', 'Register', '.ag-bookplate'),
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply-form > fieldset .ag-options > label:first-child > bdi'],
      ['decline-label', 'Decline label', '#reply-form > fieldset .ag-options > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] span'],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText],
      ['reply-edit', 'Edit reply label', '[data-reply-edit]'],
      ['reply-share', 'Share reply label', '[data-ag-share]'],
      ['reply-download', 'Download reply label', '[data-ag-download]']
    ]),
    ...images('closing', [['closing-lid', 'Farewell emblem', '.ac-emblem', cutout]]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.ac-farewell-inner > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#ac-farewell-title'),
      ...dateline('closing', 'Farewell', '.ac-home-date'),
      ['closing-credit', 'Photograph credit label', '.ac-credit']
    ])
  ];
});

/* The editor, save API and guest renderer use the same Pankhi fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    dayColor1: '#d0a45c', dayColor2: '#f6cfbd', dayColor3: '#ca8d66',
    nightColor1: '#d4b786', nightColor2: '#572d3e', nightColor3: '#78424b'
  };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'Your reply', subtext: '' };
  const date = '2028-04-16';
  const eve = '2028-04-15';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, durationMinutes, artwork: id
  });

  return {
    id: 'pankhi',
    name: 'Pankhi',
    family: 'keepsake',
    componentModule: true,
    ui: {
      pankhi: true, customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, ending: 240,
        brideSurname: 100, groomSurname: 100, note: 2000,
        brideKinship: 100, groomKinship: 100, brideFamily: 240, groomFamily: 240,
        brideParent2: 240, groomParent2: 240
      },
      details: {
        attire: 2000, eveningAttire: 2000, stay: 2000, programmeNote: 2000,
        dayColor1: 7, dayColor2: 7, dayColor3: 7, nightColor1: 7, nightColor2: 7, nightColor3: 7
      },
      venue: { name: 180, address: 500, mapsLink: 2000, city: 180, state: 180, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500, signoff: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    migrateDraft(draft, source) {
      // Older farewell edits wrote through to the city. Recover a multiline
      // sign-off only when its saved formatting identifies the same wording.
      const city = draft.venue.city;
      const farewell = draft.presentation?.['closing-city'];
      if (!Object.hasOwn(source.closing || {}, 'signoff') && /\n\s*\n/.test(city) &&
          farewell?.richText?.text === city && draft.presentation['closing-divider']?.text === '') {
        draft.closing.signoff = city;
        draft.venue.city = '';
      }
    },
    validateFields(source, errors) {
      for (const key of Object.keys(palette)) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'pk-cover', label: 'Silk and gold thread', hint: 'Pull the gold loop to reveal your portrait.' },
      { id: 'couple', target: 'pk-portrait', label: 'Names and portrait', hint: 'Your names also appear on the cover, in the family invitation and on the closing page.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'The heart follows the thread to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose embroidery or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Personalise the luggage tag with the venue and a map link.' },
      { id: 'rsvp', target: 'rsvp', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Reet', groom: 'Angad', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'With our families’ blessings', text: 'With love, we invite you to the', ending: 'of',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideKinship: 'Daughter of', brideFamily: 'Gurleen Kaur', brideParent2: 'Paramjit Singh',
        groomKinship: 'Son of', groomFamily: 'Simrat Kaur', groomParent2: 'Daljit Singh',
        note: 'Come to Patiala, sit beside us,\nand bless their new beginning.'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'The Family Courtyard', '180'),
        event('jaggo', 'Jaggo', eve, '19:00', 'The Garden Terrace', '180'),
        event('anand', 'Anand Karaj', date, '10:00', 'Gurdwara Dukh Nivaran Sahib', '120'),
        event('reception', 'Reception', date, '19:00', 'The Orchard Pavilion', '240')
      ],
      photos: [
        { src: 'assets/album-zari.webp', label: 'Pearls and gold embroidery on the ivory wedding sherwani beside a peach dupatta', caption: 'His wedding sherwani' },
        { src: 'assets/hands.webp', label: 'A sprig of pink roses and jasmine between two hands in the garden', caption: 'Flowers for her mehndi' }
      ],
      details: {
        ...palette, attire: 'Rose & marigold', eveningAttire: 'Mulberry & gold',
        stay: 'For the Anand Karaj, bring a scarf to cover your head and leave your shoes at the entrance.'
      },
      venue: {
        city: 'Patiala', name: 'Gurdwara Dukh Nivaran Sahib',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Gurudwara+Dukhniwaran+Sahib%2C+Patiala%2C+Punjab%2C+India'
      },
      rsvp: replies,
      closing: { line: 'With all our love,' }
    }
  };
})());

/* Shared wording stays linked while each appearance has its own typography. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration illustration' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).pankhi = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('pankhi');
  const accent = { colorRole: 'accent' };
  const pickable = { pickPointerEvents: true };
  const stageText = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation', 'family'],
    ['date', 'Wedding date', 'date'],
    ['events', 'Celebrations', 'celebrations'],
    ['photos', 'Keepsakes', 'moments'],
    ['details', 'What to wear', 'details'],
    ['venue', 'Venue', 'venue'],
    ['rsvp', 'Guest replies', 'rsvp'],
    ['closing', 'Farewell', 'farewell']
  ];
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return [
    ...stageText('opening', [
      ['cover-kicker', 'Opening dedication', '.pk-occasion'],
      ...names('cover', 'Cover', '#pk-cover-names'),
      ['cover-date', 'Cover · wedding date', '.pk-cover .pk-date time', 'couple.date', dateInput],
      ['cover-city', 'Cover · city', '.pk-cover .pk-date [data-city]', 'venue.city'],
      ['cover-prompt', 'Gold loop prompt', '#pk-open .pk-prompt'],
      ['cover-skip', 'Skip opening label', '#pk-skip']
    ]),
    ...images('opening', [['cover-silk', 'Embroidered silk', '.pk-textile img', pickable]]),
    ...stageText('couple', [
      ['hero-blessing', 'Blessing', '.pk-blessing', 'invite.blessing'],
      ...names('hero', 'Portrait', '#pk-garden-names'),
      ['hero-date', 'Portrait · wedding date', '.pk-garden .pk-date time', 'couple.date', dateInput],
      ['hero-city', 'Portrait · city', '.pk-garden .pk-date [data-city]', 'venue.city'],
      ['hero-continue', 'Invitation link', '.pf-enter [data-enter-label]'],
      ['hero-replay', 'Replay opening label', '#pk-replay'],
      ['guide-heading', 'Guide heading', '#pf-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#pf-guide a[href="#' + hash + '"]'
      ]),
      ['guide-replay', 'Guide replay label', '#pf-restart']
    ]),
    ...images('couple', [['hero-photo', 'Garden portrait', '.pk-photo img', pickable]]),
    ...chapter('invite', 'Family invitation', '#prf-family-title'),
    ...text('invite', [
      ['invite-salute', 'Family greeting', '.prf-salute'],
      ['invite-intro', 'Invitation wording', '.prf-invite [data-intro]', 'invite.text'],
      ['invite-ceremony', 'Ceremony name', '.prf-invite [data-ceremony]', 'couple.ceremony'],
      ['invite-ending', 'After the ceremony name', '.prf-invite [data-ending]', 'invite.ending'],
      ...names('invite', 'Letter', '.prf-parents'),
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const key = 'invite-' + side;
        return [
          [key + '-surname', label + ' · surname', '[data-' + side + '-surname]', 'invite.' + side + 'Surname'],
          [key + '-kinship', label + ' · family introduction', '[data-' + side + '-kinship]', 'invite.' + side + 'Kinship'],
          [key + '-family', label + ' · first parent', '[data-' + side + '-family]', 'invite.' + side + 'Family'],
          [key + '-family-join', label + ' · parents’ joining symbol', '[data-household="' + side + '"] [data-parent-join]', null, accent],
          [key + '-parent2', label + ' · second parent', '[data-' + side + '-parent2]', 'invite.' + side + 'Parent2']
        ];
      }),
      ['invite-note', 'Family message', '.prf-note', 'invite.note'],
      ['invite-signature', 'Family signature', '.prf-signature']
    ]),
    ...chapter('date', 'Wedding date', '#prf-date-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '.prf-month > span', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.prf-month > i', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.prf-calendar th:nth-child(' + (index + 1) + ') > abbr'
      ]),
      ['date-day', 'Day in the heart', '.prf-wedding-day > span', 'couple.date', dateInput],
      ['date-line', 'Calendar · wedding date', '.prf-dateline time', 'couple.date', dateInput],
      ...['days', 'hours', 'minutes'].flatMap(unit => {
        const selector = '[data-count="' + unit + '"]';
        return [
          ['countdown-' + unit, 'Countdown · ' + unit, selector, null, derivedText],
          ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', selector + ' + small']
        ];
      }),
      ['date-save', 'Calendar download label', '.prf-calendar-link [data-calendar-label]']
    ]),
    ...chapter('events', 'Celebrations', '#pg-celebrations-title'),
    ...text('events', [
      ['programme-overline', 'Programme · dates and city', '.pg-chapter > p:first-of-type', null, derivedText],
      ['programme-note', 'Celebration note', '.pg-programme-note', 'details.programmeNote']
    ]),
    ...chapter('photos', 'Keepsakes', '#pg-album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.pg-print[data-pg-photo="' + position + '"]', [
      ['image', 'image', ' .pg-photo img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#pkguest-dress-title'),
    ...text('details', [
      ['guide-day-heading', 'Day attire heading', '.pkguest-day figcaption > strong'],
      ['guide-day-dress', 'Day dress code', '.pkguest-day figcaption > span', 'details.attire'],
      ['guide-night-heading', 'Evening attire heading', '.pkguest-night figcaption > strong'],
      ['guide-night-dress', 'Evening dress code', '.pkguest-night figcaption > span', 'details.eveningAttire'],
      ['guide-ceremony-note', 'Guest guidance', '.pkguest-tip', 'details.stay']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue · heading', '#pkguest-place-title [data-lead]'],
      ['venue-city', 'Venue · city', '#pkguest-place-title [data-city]', 'venue.city', accent],
      ['venue-ceremony', 'Venue tag · ceremony', '.pkguest-small[data-ceremony]', 'couple.ceremony'],
      ['venue-name', 'Venue name', '[data-location-name]', 'venue.name'],
      ['venue-address', 'Venue address', '[data-location-address]', 'venue.address'],
      ['venue-state', 'State or region', '[data-location-state]', 'venue.state'],
      ['venue-date', 'Venue tag · wedding date', '[data-venue-date]', 'couple.date', dateInput],
      ['venue-time', 'Venue tag · wedding time', '[data-venue-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['venue-note', 'Venue note', '[data-venue-note]', 'venue.note'],
      ['venue-map', 'Directions link', '#venue [data-map-label]']
    ]),
    ...text('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#pkguest-rsvp-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['reply-salute', 'Reply greeting', '.pkguest-salutation [data-salute]'],
      ...names('reply', 'Reply', '.pkguest-salutation'),
      ['reply-comma', 'Reply punctuation', '.pkguest-salutation [data-comma]'],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply-form > fieldset .pkguest-options > label:first-child > bdi'],
      ['decline-label', 'Decline label', '#reply-form > fieldset .pkguest-options > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] span'],
      ['reply-mode', 'Reply privacy notice', '#pkguest-local-note', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText],
      ['reply-edit', 'Edit reply label', '[data-reply-edit]'],
      ['reply-download', 'Download reply label', '[data-pkguest-download]']
    ]),
    ...images('closing', [['closing-silk', 'Farewell silk', '.pkguest-silk img', pickable]]),
    ...text('closing', [
      ['closing-line', 'Closing message', '.pkguest-signoff > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#pkguest-farewell-title'),
      ['closing-date', 'Farewell · wedding date', '.pkguest-sign-date time', 'couple.date', dateInput],
      ['closing-divider', 'Farewell · divider', '.pkguest-sign-date [data-separator]', null, accent],
      // Retain the original layer ID so saved fonts and rich text stay intact.
      ['closing-city', 'Farewell · family note', '.pkguest-sign-date [data-signoff]', 'closing.signoff']
    ])
  ];
});

/* The editor, save API and guest renderer use the same Resham fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    dayColor1: '#b5bca2', dayColor2: '#d69d92',
    nightColor1: '#794050', nightColor2: '#827038'
  };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'Your reply.', subtext: '' };
  const date = '2029-11-18';
  const eve = '2029-11-17';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, durationMinutes, artwork: id
  });

  return {
    id: 'resham',
    name: 'Resham',
    family: 'keepsake',
    componentModule: true,
    ui: {
      resham: true, customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, text: 2000, connector: 100, ending: 240, signoff: 240,
        brideSurname: 100, groomSurname: 100, note: 2000,
        brideKinship: 100, groomKinship: 100, brideFamily: 240, groomFamily: 240,
        brideParent2: 240, groomParent2: 240
      },
      details: {
        attire: 2000, arrivalLead: 240, arrivalTime: 5, eveningAttire: 2000, stay: 2000, programmeNote: 2000,
        dayColor1: 7, dayColor2: 7, nightColor1: 7, nightColor2: 7
      },
      venue: {
        name: 180, address: 500, mapsLink: 2000, city: 180, state: 180, note: 2000,
        secondName: 180, secondAddress: 500, secondMapsLink: 2000,
        secondLabel: 180, secondTime: 5, secondNote: 2000
      },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      for (const time of [source.details?.arrivalTime, source.venue?.secondTime]) {
        if (time && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.push('Choose an arrival or second venue time in 24-hour HH:mm format.');
      }
      if (source.venue?.secondMapsLink) {
        try {
          const url = new URL(source.venue.secondMapsLink);
          if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error();
        } catch {
          errors.push('Enter a complete HTTP or HTTPS directions link for the second destination.');
        }
      }
      for (const key of Object.keys(palette)) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'rs-stage', label: 'Silk bow', hint: 'Pull the ribbon to reveal your embroidered portrait.' },
      { id: 'couple', target: 'rs-stage', label: 'Names and portrait', hint: 'Your names set the initials on the bow and the names throughout your invitation.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'The silk heart travels to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose embroidery or a photograph for each celebration.' },
      { id: 'photos', target: 'moments', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Share directions to the ceremony and an optional second destination.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Nimrat', groom: 'Armaan', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'With our families’ blessings', text: 'Please join us in', connector: 'for the', ending: 'of',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideKinship: 'Daughter of', brideFamily: 'Ravneet Kaur', brideParent2: 'Gurinder Singh',
        groomKinship: 'Son of', groomFamily: 'Jasleen Kaur', groomParent2: 'Manavdeep Singh',
        signoff: 'With love,', note: 'both our families'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'Family Courtyard, Patiala', '120'),
        event('jaggo', 'Jaggo', eve, '19:00', 'Family Courtyard, Patiala', '180'),
        event('anand', 'Anand Karaj', date, '10:00', 'Gurdwara Dukh Nivaran Sahib, Patiala', '90'),
        event('reception', 'Reception', date, '19:00', 'Garden Pavilion, Patiala', '210')
      ],
      photos: [
        { src: 'assets/album-choora.webp', label: 'In silk thread, a mother slips a red bridal bangle onto Nimrat’s wrist.', caption: 'Her mother’s hands' },
        { src: 'assets/album-palla.webp', label: 'Two embroidered hands hold the mulberry palla, its border picked out in gold.', caption: 'A fold of the palla' },
        { src: 'assets/album-jasmine.webp', label: 'Gold wedding juttis and a jasmine garland rest together on a courtyard step.', caption: 'Jasmine at the doorstep' }
      ],
      details: {
        ...palette, attire: 'Soft pastels for Mehndi and the ceremony.', eveningAttire: 'Rich jewel tones for Jaggo and the reception.',
        arrivalLead: 'Please arrive by', arrivalTime: '09:30', stay: 'for the Anand Karaj. Cover your head and leave your shoes at the entrance.'
      },
      venue: {
        city: 'Patiala', name: 'Gurdwara Dukh Nivaran Sahib',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Gurdwara+Dukh+Nivaran+Sahib%2C+Patiala%2C+Punjab%2C+India',
        secondTime: '19:00', secondName: 'Garden Pavilion', secondLabel: 'Reception', secondNote: 'Patiala · Private gathering'
      },
      rsvp: replies,
      closing: { line: 'With all our love,' }
    }
  };
})());

/* Shared wording stays linked while each appearance has its own typography. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration illustration' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).resham = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('resham');
  const accent = { colorRole: 'accent' };
  const pickable = { pickPointerEvents: true };
  const timeInput = { inputType: 'time', maxLength: 5 };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const stageText = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation', 'family'],
    ['date', 'Wedding date', 'date'],
    ['events', 'Celebrations', 'celebrations'],
    ['photos', 'Wedding album', 'moments'],
    ['details', 'Guest details', 'details'],
    ['venue', 'Venue', 'venue'],
    ['rsvp', 'Guest replies', 'reply'],
    ['closing', 'Farewell', 'farewell']
  ];
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return [
    ...stageText('opening', [
      ['cover-kicker', 'Opening dedication', '#rs-cover > p'],
      ['cover-bride-initial', 'Cover · bride initial', '#rs-cover [data-initial="bride"]', 'couple.bride', nameInput],
      ['cover-initial-join', 'Cover · joining symbol', '#rs-cover [data-join]', null, accent],
      ['cover-groom-initial', 'Cover · groom initial', '#rs-cover [data-initial="groom"]', 'couple.groom', nameInput],
      ['cover-prompt', 'Ribbon prompt', '[data-pull-label]'],
      ['cover-skip', 'Skip opening label', '#rs-skip']
    ]),
    ...images('opening', [['cover-flowers', 'Sleeve flowers', '#rs-flowers', cutout]]),
    ...stageText('couple', [
      ['hero-blessing', 'Blessing', '.rs-blessing', 'invite.blessing'],
      ...names('hero', 'Portrait', '#rs-names h1'),
      ['hero-date', 'Portrait · wedding date', '.rs-date time', 'couple.date', dateInput],
      ['hero-city', 'Portrait · city', '.rs-date [data-city]', 'venue.city'],
      ['hero-continue', 'Invitation link', '.rs-enter'],
      ['hero-replay', 'Replay opening label', '#rs-replay'],
      ['guide-heading', 'Guide heading', '#rs-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#rs-guide a[href="#' + hash + '"]'
      ]),
      ['guide-replay', 'Guide replay label', '#rs-start-over']
    ]),
    ...images('couple', [['hero-photo', 'Courtyard portrait', '#rs-art', pickable]]),
    ...chapter('invite', 'Family invitation', '#rsf-heading'),
    ...images('invite', [
      ['invite-envelope', 'Family envelope', '.rsf-flap i img, .rsf-pocket b img', { ...pickable, match: 'all' }]
    ]),
    ...text('invite', [
      ['invite-salute', 'Family greeting', '.rsf-salute'],
      ['invite-intro', 'Invitation wording', '.rsf-invite [data-intro]', 'invite.text'],
      ['invite-city', 'Family · city', '.rsf-invite [data-city]', 'venue.city'],
      ['invite-connector', 'Before the ceremony name', '.rsf-invite [data-for]', 'invite.connector'],
      ['invite-ceremony', 'Ceremony name', '.rsf-invite [data-ceremony]', 'couple.ceremony'],
      ['invite-ending', 'After the ceremony name', '.rsf-invite [data-ending]', 'invite.ending'],
      ['invite-bride', 'Letter · bride', '.rsf-parents [data-bride]', 'couple.bride', nameInput],
      ['invite-groom', 'Letter · groom', '.rsf-parents [data-groom]', 'couple.groom', nameInput],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const key = 'invite-' + side;
        return [
          [key + '-surname', label + ' · surname', '[data-' + side + '-surname]', 'invite.' + side + 'Surname'],
          [key + '-kinship', label + ' · family introduction', '[data-' + side + '-kinship]', 'invite.' + side + 'Kinship'],
          [key + '-family', label + ' · first parent', '[data-' + side + '-family]', 'invite.' + side + 'Family'],
          [key + '-family-join', label + ' · parents’ joining symbol', '[data-household="' + side + '"] [data-parent-join]', null, accent],
          [key + '-parent2', label + ' · second parent', '[data-' + side + '-parent2]', 'invite.' + side + 'Parent2']
        ];
      }),
      ['invite-signature', 'Family sign-off', '.rsf-signoff [data-signoff]', 'invite.signoff'],
      ['invite-note', 'Family signature', '.rsf-signoff em', 'invite.note']
    ]),
    ...chapter('date', 'Wedding date', '#rsd-heading'),
    ...images('date', [['date-heart', 'Silk calendar heart', '.rsd-heart img', cutout]]),
    ...text('date', [
      ['date-month', 'Wedding month', '.rsd-month > span:first-child', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.rsd-month > span:last-child', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.rsd-week span:nth-child(' + (index + 1) + ')'
      ]),
      ['date-day', 'Day in the heart', '.rsd-wedding-day > time', 'couple.date', dateInput],
      ['date-line', 'Calendar · wedding date', '.rsd-caption time', 'couple.date', dateInput],
      ['date-divider', 'Calendar · divider', '.rsd-caption [data-separator]', null, accent],
      ['date-city', 'Calendar · city', '.rsd-caption [data-city]', 'venue.city'],
      ...['days', 'hours', 'minutes'].flatMap(unit => {
        const selector = '[data-count="' + unit + '"]';
        return [
          ['countdown-' + unit, 'Countdown · ' + unit, selector, null, derivedText],
          ['countdown-' + unit + '-label', 'Countdown · ' + unit + ' label', selector + ' + small']
        ];
      }),
      ['date-save', 'Calendar download label', '.rsd-save']
    ]),
    ...chapter('events', 'Celebrations', '#rs-programme-title'),
    ...text('events', [
      ['programme-overline', 'Programme · dates and city', '.rs-programme-heading > p:first-of-type', null, derivedText],
      ['programme-note', 'Celebration note', '.rs-programme-note', 'details.programmeNote']
    ]),
    ...chapter('photos', 'Wedding album', '#rs-album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.rs-album-leaf[data-rs-photo="' + position + '"]', [
      ['image', 'image', ' img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#rs-details-title'),
    ...text('details', [
      ['guide-day-heading', 'Attire heading', '.rs-attire h3'],
      ['guide-day-dress', 'Day dress code', '.rs-attire [data-day]', 'details.attire'],
      ['guide-night-dress', 'Evening dress code', '.rs-attire [data-night]', 'details.eveningAttire'],
      ['guide-ceremony-heading', 'Ceremony guidance heading', '.rs-ceremony-note h3'],
      ['guide-arrival-lead', 'Arrival introduction', '[data-arrival-lead]', 'details.arrivalLead'],
      ['guide-arrival-time', 'Arrival time', '.rs-ceremony-note strong', 'details.arrivalTime', timeInput],
      ['guide-ceremony-note', 'Guest guidance', '[data-guidance]', 'details.stay']
    ]),
    ...images('venue', [['venue-map-art', 'Embroidered route', '.rs-route-backing img', pickable]]),
    ...text('venue', [
      ['venue-heading', 'Venue · heading', '#rs-place-title [data-lead]'],
      ['venue-city', 'Venue · city', '#rs-place-title [data-city]', 'venue.city', accent],
      ['venue-period', 'Venue · punctuation', '#rs-place-title [data-period]', null, accent],
      ['venue-date', 'Wedding date', '.rs-arrival-date', 'couple.date', dateInput],
      ['venue-time', 'Ceremony time', '[data-stop="ceremony"] time', 'couple.time', timeInput],
      ['venue-divider', 'Ceremony · divider', '[data-stop="ceremony"] [data-separator]', null, accent],
      ['venue-ceremony', 'Ceremony name', '[data-stop="ceremony"] [data-stop-label]', 'couple.ceremony'],
      ['venue-name', 'Venue name', '[data-stop="ceremony"] h3', 'venue.name'],
      ['venue-address', 'Venue address', '[data-stop="ceremony"] [data-location-address]', 'venue.address'],
      ['venue-state', 'State or region', '[data-stop="ceremony"] [data-location-state]', 'venue.state'],
      ['venue-note', 'Venue note', '[data-stop="ceremony"] [data-venue-note]', 'venue.note'],
      ['venue-map', 'Directions link', '[data-map="ceremony"]'],
      ['second-time', 'Second venue · time', '[data-stop="reception"] time', 'venue.secondTime', timeInput],
      ['second-divider', 'Second venue · divider', '[data-stop="reception"] [data-separator]', null, accent],
      ['second-label', 'Second venue · celebration', '[data-stop="reception"] [data-stop-label]', 'venue.secondLabel'],
      ['second-name', 'Second venue · name', '[data-stop="reception"] h3', 'venue.secondName'],
      ['second-address', 'Second venue · address', '[data-stop="reception"] [data-location-address]', 'venue.secondAddress'],
      ['second-note', 'Second venue · note', '[data-stop="reception"] [data-venue-note]', 'venue.secondNote'],
      ['second-map', 'Second venue · directions', '[data-map="reception"]']
    ]),
    ...stageText('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#rs-reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['reply-salute', 'Envelope dedication', '.rs-response-slip > span'],
      ...names('reply', 'Reply', '.rs-response-slip i'),
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '[data-rs-reply-editor] > fieldset > legend'],
      ['accept-label', 'Accept label', '[data-rs-reply-editor] > fieldset .rs-reply-options > label:first-child > bdi'],
      ['decline-label', 'Decline label', '[data-rs-reply-editor] > fieldset .rs-reply-options > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] span'],
      ['reply-mode', 'Reply privacy notice', '#rs-local-note', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText],
      ['reply-edit', 'Edit reply label', '[data-reply-edit]'],
      ['reply-download', 'Download reply label', '[data-rs-download-reply]']
    ]),
    ...images('closing', [['closing-flowers', 'Farewell flowers', 'img.rs-signature-flowers', { ...cutout, match: 'all' }]]),
    ...stageText('closing', [
      ['closing-line', 'Closing message', '.rs-signature-panel > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#rs-farewell-names'),
      ['closing-date', 'Farewell · wedding date', '.rs-signature-date time', 'couple.date', dateInput],
      ['closing-divider', 'Farewell · divider', '.rs-signature-date [data-separator]', null, accent],
      ['closing-city', 'Farewell · city', '.rs-signature-date [data-city]', 'venue.city']
    ])
  ];
});

/* The editor, save API and guest renderer use the same Sarson fields. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palette = {
    dayColor1: '#edad91', dayColor2: '#2e6760',
    nightColor1: '#b8792c', nightColor2: '#e1cba6'
  };
  const artworks = ['mehndi', 'jaggo', 'anand', 'reception'];
  const replies = { heading: 'Will you join us?', subtext: '' };
  const date = '2030-02-24';
  const eve = '2030-02-23';
  const event = (id, name, date, time, venue, durationMinutes) => ({
    id, name, date, time, venue, durationMinutes, artwork: id
  });

  return {
    id: 'sarson',
    name: 'Sarson',
    family: 'keepsake',
    componentModule: true,
    ui: {
      sarson: true, customWeddingFields: true, photoLabel: 'Photo label',
      photoLabelPlaceholder: 'The Jaggo'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    nativeMusic: { src: 'assets/haveli-strings.mp3', name: 'Haveli strings' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, blessing: 240, salute: 240, text: 2000, ending: 2000, signoff: 500,
        brideSurname: 100, groomSurname: 100,
        brideKinship: 100, groomKinship: 100, brideFamily: 240, groomFamily: 240,
        brideParent2: 240, groomParent2: 240
      },
      details: {
        attire: 2000, arrivalLead: 240, arrivalTime: 5, eveningAttire: 2000, stay: 2000, programmeNote: 2000,
        dayColor1: 7, dayColor2: 7, nightColor1: 7, nightColor2: 7
      },
      venue: {
        name: 180, address: 500, mapsLink: 2000, city: 180, state: 180, note: 2000,
        secondName: 180, secondAddress: 500, secondMapsLink: 2000,
        secondLabel: 180, secondTime: 5, secondNote: 2000
      },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      for (const time of [source.details?.arrivalTime, source.venue?.secondTime]) {
        if (time && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.push('Choose an arrival or second venue time in 24-hour HH:mm format.');
      }
      if (source.venue?.secondMapsLink) {
        try {
          const url = new URL(source.venue.secondMapsLink);
          if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error();
        } catch {
          errors.push('Enter a complete HTTP or HTTPS directions link for the second destination.');
        }
      }
      for (const key of Object.keys(palette)) {
        const color = source.details?.[key];
        if (color && !/^#[0-9a-f]{6}$/i.test(color)) errors.push('Choose a six-digit hex colour for the dress code.');
      }
      if (Array.isArray(source.events) && source.events.some(item => item?.artwork && !artworks.includes(item.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
    },
    sections: [
      { id: 'opening', target: 'sa-stage', label: 'Phulkari scroll', hint: 'Pull the tassel to reveal your embroidered portrait.' },
      { id: 'couple', target: 'sa-stage', label: 'Names and portrait', hint: 'Your names set the initials on the scroll and the names throughout your invitation.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Add a greeting, both families and your invitation.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'The stitched heart travels to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose embroidery or a photograph for each celebration.' },
      { id: 'photos', target: 'keepsakes', label: 'Little keepsakes', core: 'photos', hint: 'Add up to twenty photographs with labels and captions.' },
      { id: 'details', target: 'details', label: 'Guest guide', hint: 'Suggest colours and outfits for day and evening and share ceremony guidance.' },
      { id: 'venue', target: 'visit', label: 'Venue and directions', hint: 'Share directions to the ceremony and an optional second destination.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Send your guests a closing message.' }
    ],
    authorDefaults: { details: palette, rsvp: replies },
    defaults: {
      couple: { bride: 'Seerat', groom: 'Kabir', date, time: '10:00', timezone: 'Asia/Kolkata', ceremony: 'Anand Karaj' },
      invite: {
        blessing: 'With the blessings of our families', salute: 'Dear family and friends,',
        text: 'Please join us in', ending: 'as our children take their four laavan. We would love to share langar with you afterwards.',
        brideSurname: 'Kaur', groomSurname: 'Singh',
        brideKinship: 'Daughter of', brideFamily: 'Amrit Kaur', brideParent2: 'Harjit Singh Sethi',
        groomKinship: 'Son of', groomFamily: 'Jasleen Kaur', groomParent2: 'Amarjit Singh Gill',
        signoff: 'With love, both our families'
      },
      events: [
        event('mehndi', 'Mehndi', eve, '15:00', 'Sethi family courtyard', '120'),
        event('jaggo', 'Jaggo', eve, '19:00', 'Sethi family courtyard', '120'),
        event('anand', 'Anand Karaj', date, '10:00', 'Gurdwara Sri Guru Singh Sabha,\nModel Town', '120'),
        event('reception', 'Reception', date, '19:00', 'Gulmohar Lawns', '180')
      ],
      photos: [
        { src: 'assets/keepsake-mehndi.webp', label: 'Seerat’s mehndi', caption: 'Henna & silk' },
        { src: 'assets/keepsake-jaggo.webp', label: 'The Jaggo', caption: 'A light for the night' },
        { src: 'assets/keepsake-phulkari.webp', label: 'The trousseau', caption: 'Her wedding phulkari' }
      ],
      details: {
        ...palette, attire: 'Soft pastels for the morning.', eveningAttire: 'Deep jewel tones for an evening of Jaggo and dancing.',
        arrivalLead: 'Come by', arrivalTime: '09:30', stay: 'for the Anand Karaj. Please cover your head and leave your shoes at the entrance.'
      },
      venue: {
        city: 'Ludhiana', state: 'Punjab', name: 'Gurdwara Sri Guru Singh Sabha',
        address: 'Shaheed Baba Deep Singh Ji Chowk\nModel Town Extension, Ludhiana',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Gurudwara+Sri+Guru+Singh+Sabha%2C+Model+Town+Extension%2C+Ludhiana&destination_place_id=ChIJFTlHb-uDGjkRM489ivcCzhw',
        secondTime: '19:00', secondName: 'Gulmohar Lawns', secondLabel: 'Reception', secondNote: 'Ludhiana · Private gathering',
        note: 'For the courtyard and reception addresses, please check with the families.'
      },
      rsvp: replies,
      closing: { line: 'With all our love,' }
    }
  };
})());

/* Shared wording stays linked while each appearance has its own typography. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration illustration' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).sarson = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const text = nativeText('sarson');
  const accent = { colorRole: 'accent' };
  const pickable = { pickPointerEvents: true };
  const timeInput = { inputType: 'time', maxLength: 5 };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const stageText = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const names = (id, label, selector) => [
    [id + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [id + '-join', label + ' · joining symbol', selector + ' [data-join]', null, accent],
    [id + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation', 'family'],
    ['date', 'Wedding date', 'date'],
    ['events', 'Celebrations', 'celebrations'],
    ['photos', 'Little keepsakes', 'keepsakes'],
    ['details', 'Guest details', 'details'],
    ['venue', 'Venue', 'visit'],
    ['rsvp', 'Guest replies', 'reply']
  ];
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return [
    ...stageText('opening', [
      ['cover-kicker', 'Cover · invocation', '#sa-cover-blessing'],
      ['cover-bride-initial', 'Cover · bride initial', '.sa-monogram [data-initial="bride"]', 'couple.bride', nameInput],
      ['cover-initial-join', 'Cover · joining symbol', '.sa-monogram [data-join]', null, accent],
      ['cover-groom-initial', 'Cover · groom initial', '.sa-monogram [data-initial="groom"]', 'couple.groom', nameInput],
      ['cover-date', 'Cover · wedding date', '.sa-cover-date', 'couple.date', dateInput],
      ['cover-prompt', 'Tassel prompt', '.sa-cue'],
      ['cover-skip', 'Skip opening label', '#sa-skip']
    ]),
    ...images('opening', [
      ['cover-photo', 'Phulkari cover', '#sa-cover', pickable],
      ['cover-tassel', 'Silk tassel', '#sa-pull img', cutout]
    ]),
    ...stageText('couple', [
      ['hero-invocation', 'Portrait · invocation', '#sa-names .sa-invocation'],
      ['hero-blessing', 'Blessing', '#sa-names [data-blessing]', 'invite.blessing'],
      ...names('hero', 'Portrait', '#sa-names h1'),
      ['hero-date', 'Portrait · wedding date', '.sa-date time', 'couple.date', dateInput],
      ['hero-city', 'Portrait · city', '.sa-date [data-city]', 'venue.city'],
      ['hero-continue', 'Invitation link', '.sa-enter [data-enter-label]'],
      ['hero-replay', 'Replay opening label', '#sa-replay'],
      ['guide-heading', 'Guide heading', '#sa-guide-title'],
      ...guide.map(([id, label, hash]) => [
        'guide-link-' + id, 'Guide link · ' + label, '#sa-directory a[href="#' + hash + '"]'
      ])
    ]),
    ...images('couple', [['hero-photo', 'Mustard field portrait', '#sa-portrait', pickable]]),
    ...chapter('invite', 'Family invitation', '#sa-family-title'),
    ...images('invite', [
      ['invite-cloth', 'Folded handkerchief', '.sa-rumal-wing img', { ...pickable, match: 'all' }],
      ['invite-flower', 'Letter · mustard sprig', '.sa-letter-flower', cutout],
      ['invite-corner', 'Letter · corner sprig', '.sa-letter-corner', cutout]
    ]),
    ...text('invite', [
      ['invite-salute', 'Family greeting', '.sa-letter-salute', 'invite.salute'],
      ['invite-intro', 'Invitation wording', '.sa-letter-invite [data-intro]', 'invite.text'],
      ['invite-city', 'Family · city', '.sa-letter-invite [data-city]', 'venue.city'],
      ['invite-ending', 'Invitation after city', '.sa-letter-invite [data-ending]', 'invite.ending'],
      ['invite-bride', 'Letter · bride', '.sa-kin [data-bride]', 'couple.bride', nameInput],
      ['invite-groom', 'Letter · groom', '.sa-kin [data-groom]', 'couple.groom', nameInput],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const key = 'invite-' + side;
        return [
          [key + '-surname', label + ' · surname', '[data-' + side + '-surname]', 'invite.' + side + 'Surname'],
          [key + '-kinship', label + ' · family introduction', '[data-' + side + '-kinship]', 'invite.' + side + 'Kinship'],
          [key + '-family', label + ' · first parent', '[data-' + side + '-family]', 'invite.' + side + 'Family'],
          [key + '-family-join', label + ' · parents’ joining symbol', '[data-household="' + side + '"] [data-parent-join]', null, accent],
          [key + '-parent2', label + ' · second parent', '[data-' + side + '-parent2]', 'invite.' + side + 'Parent2']
        ];
      }),
      ['invite-signature', 'Family sign-off', '.sa-letter-sign', 'invite.signoff']
    ]),
    ...chapter('date', 'Wedding date', '#sa-calendar-heading'),
    ...images('date', [['date-flower', 'Calendar · mustard sprig', '.sa-date-flower', cutout]]),
    ...text('date', [
      ['date-city', 'Calendar · city', '.sa-date-intro [data-city]', 'venue.city'],
      ['date-divider', 'Calendar · divider', '.sa-date-intro [data-separator]', null, accent],
      ['date-state', 'State or region', '.sa-date-intro [data-state]', 'venue.state'],
      ['date-month', 'Wedding month', '.sa-calendar-month [data-month]', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '.sa-calendar-month [data-year]', 'couple.date', dateInput],
      ...weekdays.map((day, index) => [
        'date-weekday-' + index, day + ' abbreviation', '.sa-calendar-week abbr:nth-child(' + (index + 1) + ')'
      ]),
      ['date-day', 'Day in the heart', '.sa-calendar-days time', 'couple.date', dateInput],
      ['date-line', 'Calendar · wedding date', '.sa-calendar-hem time', 'couple.date', dateInput],
      ['date-save', 'Calendar download label', '.sa-date-download']
    ]),
    ...chapter('events', 'Celebrations', '#sa-celebrations-title'),
    ...text('events', [
      ['programme-overline', 'Programme · dates and city', '.sa-programme-heading > p:first-of-type', null, derivedText],
      ['programme-note', 'Celebration note', '.sa-programme-note', 'details.programmeNote']
    ]),
    ...chapter('photos', 'Little keepsakes', '#sa-keepsake-heading'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.sa-keepsake[data-sa-photo="' + position + '"]', [
      ['image', 'image', ' img', 'image', 'src'],
      ['label', 'label', ' > figcaption > span', 'text', 'label'],
      ['caption', 'caption', ' > figcaption > strong', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: slot.sourcePath[2] === 'label' ? 100 : 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#sg-details-title'),
    ...text('details', [
      ['guide-day-heading', 'Attire heading', '.sg-note:not(.sg-note-ceremony) h3'],
      ['guide-day-dress', 'Day dress code', '.sg-note:not(.sg-note-ceremony) [data-day]', 'details.attire'],
      ['guide-night-dress', 'Evening dress code', '.sg-note:not(.sg-note-ceremony) [data-night]', 'details.eveningAttire'],
      ['guide-ceremony-heading', 'Ceremony guidance heading', '.sg-note-ceremony h3'],
      ['guide-arrival-lead', 'Arrival introduction', '[data-arrival-lead]', 'details.arrivalLead'],
      ['guide-arrival-time', 'Arrival time', '[data-arrival-time]', 'details.arrivalTime', timeInput],
      ['guide-ceremony-note', 'Guest guidance', '[data-guidance]', 'details.stay']
    ]),
    ...images('venue', [['venue-cloth', 'Venue · embroidered cloth', '.sg-address-cloth', pickable]]),
    ...text('venue', [
      ['venue-heading', 'Venue · heading', '#sg-visit-title [data-lead]'],
      ['venue-city', 'Venue · city', '#sg-visit-title [data-city]', 'venue.city', accent],
      ['venue-period', 'Venue · punctuation', '#sg-visit-title [data-period]', null, accent],
      ['venue-date', 'Wedding date', '.sg-date-line', 'couple.date', dateInput],
      ['venue-time', 'Ceremony time', '[data-stop="ceremony"] time', 'couple.time', timeInput],
      ['venue-divider', 'Ceremony · divider', '[data-stop="ceremony"] [data-separator]', null, accent],
      ['venue-ceremony', 'Ceremony name', '[data-stop="ceremony"] [data-stop-label]', 'couple.ceremony'],
      ['venue-name', 'Venue name', '[data-stop="ceremony"] h3', 'venue.name'],
      ['venue-address', 'Venue address', '[data-stop="ceremony"] [data-location-address]', 'venue.address'],
      ['venue-note', 'Venue note', '.sg-address-note', 'venue.note'],
      ['venue-map', 'Directions link', '[data-map="ceremony"]'],
      ['second-time', 'Second venue · time', '[data-stop="reception"] time', 'venue.secondTime', timeInput],
      ['second-divider', 'Second venue · divider', '[data-stop="reception"] [data-separator]', null, accent],
      ['second-label', 'Second venue · celebration', '[data-stop="reception"] [data-stop-label]', 'venue.secondLabel'],
      ['second-name', 'Second venue · name', '[data-stop="reception"] h3', 'venue.secondName'],
      ['second-address', 'Second venue · address', '[data-stop="reception"] [data-location-address]', 'venue.secondAddress'],
      ['second-note', 'Second venue · note', '[data-stop="reception"] [data-venue-note]', 'venue.secondNote'],
      ['second-map', 'Second venue · directions', '[data-map="reception"]']
    ]),
    ...images('rsvp', [['reply-cloth', 'Reply · folded hem', '.sg-reply-pattern', pickable]]),
    ...stageText('rsvp', [
      ['rsvp-heading', 'Reply invitation', '#sg-reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '[data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '[data-reply-deadline]', 'rsvp.deadline', dateInput],
      ['guest-name-label', 'Guest name label', 'label[for="guest-name"]'],
      ['attendance-label', 'Attendance question', '[data-sg-editor] > fieldset > legend'],
      ['accept-label', 'Accept label', '[data-sg-editor] > fieldset .sg-options > label:first-child > bdi'],
      ['decline-label', 'Decline label', '[data-sg-editor] > fieldset .sg-options > label:last-child > bdi'],
      ['party-label', 'Party size label', 'label[for="guest-count"]'],
      ['occasion-question', 'Occasion selection prompt', '[data-joining] legend'],
      ['wish-label', 'Guest blessing prompt', '[data-wish-label]'],
      ['wish-optional', 'Optional message label', 'label[for="guest-wish"] span'],
      ['reply-mode', 'Reply privacy notice', '#sg-local-note', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-submit-label', null, derivedText],
      ['reply-edit', 'Edit reply label', '[data-reply-edit]'],
      ['reply-share', 'Share reply label', '[data-sg-share]'],
      ['reply-copy', 'Copy reply label', '[data-sg-copy]'],
      ['reply-download', 'Download reply label', '[data-sg-download]']
    ]),
    ...images('closing', [['closing-cloth', 'Farewell · phulkari backdrop', '.sg-farewell-cloth', pickable]]),
    ...stageText('closing', [
      ['closing-line', 'Closing message', '.sg-signature > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#sg-signature'),
      ['closing-date', 'Farewell · wedding date', '.sg-signature-date time', 'couple.date', dateInput],
      ['closing-divider', 'Farewell · divider', '.sg-signature-date [data-separator]', null, accent],
      ['closing-city', 'Farewell · city', '.sg-signature-date [data-city]', 'venue.city']
    ])
  ];
});

/* One model for Mogra's editing controls, server validation and guest invitation. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const artwork = ['mehndi', 'sangeet', 'haldi', 'wedding'];
  const swatches = ['color1', 'color2', 'color3'];
  const date = '2027-02-14';
  const eve = '2027-02-13';
  const invitation = {
    coverLabel: 'The wedding of',
    invocation: '॥ श्री गणेशाय नमः ॥',
    blessing: 'With the blessings\nof Lord Ganesha',
    openingLine: 'Invite you to their wedding',
    text: 'With the blessings of Lord Ganesha,\nwe invite you to the wedding of'
  };
  const couple = { tagline: 'We’re getting married', ceremony: 'Wedding' };
  const album = { kicker: 'Our little album', hint: 'Swipe the prints · Tap to enlarge' };
  const guide = { dayLabel: 'By day', eveningLabel: 'After dusk', footwearLabel: 'Footwear', arrivalLabel: 'When to arrive' };
  const reply = { heading: 'Will you join us?' };
  const farewell = { line: 'With all our love', invocation: '॥ शुभ विवाह ॥' };

  return {
    id: 'mogra',
    name: 'Mogra',
    family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for a guest using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    transitionHint: 'Pull either ribbon down or tap the seal to see the blessing and beach portrait.',
    nativeMusic: { src: 'art/mogra.mp3', name: 'Mogra' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventPhotos: true,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100, tagline: 180 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, blessing: 240, openingLine: 180,
        text: 2000, brideSurname: 100, groomSurname: 100, brideFamily: 240, groomFamily: 240, note: 2000
      },
      album: { kicker: 180, hint: 180 },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        footwearLabel: 80, footwearNote: 500, arrivalLabel: 80, arrivalNote: 500
      },
      venue: { heading: 180, name: 180, address: 500, mapsLink: 2000, area: 180, city: 180, state: 180, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500, invocation: 120 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, short: 40, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4, palette: 180, color1: 7, color2: 7, color3: 7
        }
      }
    },
    validateFields(source, errors) {
      if (!Array.isArray(source.events)) return;
      if (source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose an available illustration for each celebration.');
      }
      if (source.events.some(row => swatches.some(key => row?.[key] &&
          (typeof row[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(row[key]))))) {
        errors.push('Choose a six-digit hex colour for each outfit swatch.');
      }
    },
    sections: [
      { id: 'opening', target: 'cover', label: 'Silk envelope', hint: 'Pull a ribbon down to reveal Lord Ganesha’s blessing.' },
      { id: 'couple', target: 'home', label: 'Names and portrait', hint: 'Your names appear on the envelope, the portrait and the invitation.' },
      { id: 'invite', target: 'invite', label: 'Family invitation', hint: 'Add your family names and a personal invitation to your guests.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests brush the sand to reveal your wedding date and save it to their calendar.' },
      { id: 'events', target: 'events', label: 'Celebrations', hint: 'Each celebration has its own scroll, directions, dress guidance and colours.' },
      { id: 'photos', target: 'album', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs, with captions and alternative text.' },
      { id: 'details', target: 'attire', label: 'Guest guide', hint: 'Include packing tips and arrival advice. Edit the outfit and swatches for each occasion under Celebrations.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Help your guests reach the wedding and find the right entrance.' },
      { id: 'rsvp', target: 'rsvp', label: 'Guest replies', hint: 'Guests can confirm their plans after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Leave a final message for your guests.' }
    ],
    // New invitations keep the blessing and prompts, without any sample family or itinerary.
    authorDefaults: { couple, invite: invitation, album, details: guide, venue: { heading: 'Meet us there' }, rsvp: reply, closing: farewell },
    defaults: {
      couple: { ...couple, bride: 'Anaya', groom: 'Ishaan', date, time: '16:30', timezone: 'Asia/Kolkata', ceremony: 'Baraat & Pheras' },
      invite: {
        ...invitation, brideSurname: 'Kapoor', groomSurname: 'Malhotra',
        brideFamily: 'Daughter of Naina & Vivek Kapoor', groomFamily: 'Son of Kavita & Rohit Malhotra',
        note: 'Join us for two days of dancing, laughter\nand seven vows by the sea.'
      },
      events: [
        {
          id: 'mehndi', name: 'Mehndi', artwork: 'mehndi', date: eve, time: '11:00', venue: 'Garden terrace', durationMinutes: '150',
          desc: 'Henna on your hands, a sea breeze in your hair.', palette: 'Mint, peach & rani pink',
          color1: '#adc7ae', color2: '#f2b6a9', color3: '#bd2960',
          dress: 'A floral lehenga or a breezy kurta. Keep your sleeves short for the mehndi.'
        },
        {
          id: 'sangeet', name: 'Sangeet', artwork: 'sangeet', date: eve, time: '19:00', venue: 'The ballroom', durationMinutes: '270',
          desc: 'We’ve practised our steps. Bring your favourite ones.', palette: 'Emerald, midnight & gold',
          color1: '#07454a', color2: '#242444', color3: '#ac8b45',
          dress: 'Think jewel tones, a little shimmer and shoes you can dance in all evening.'
        },
        {
          id: 'haldi', name: 'Haldi', artwork: 'haldi', date, time: '10:00', venue: 'Poolside', durationMinutes: '120',
          desc: 'One bowl of haldi, two willing targets.', palette: 'Ivory, lemon & marigold',
          color1: '#fff6d7', color2: '#ffd857', color3: '#e68624',
          dress: 'Soft cottons, light drapes and something you don’t mind getting a little yellow.'
        },
        {
          id: 'wedding', name: 'Baraat & Pheras', short: 'Wedding', artwork: 'wedding', date, time: '16:30', venue: 'Beach lawn', durationMinutes: '330',
          desc: 'Dance in with the baraat. Stay for the vows and dinner by the sea.', palette: 'Champagne, blush & wine',
          color1: '#f1d4a7', color2: '#e39a9e', color3: '#8e2446',
          dress: 'Traditional Indian finery for sunset pheras. Choose flats or wedges for the beach lawn.'
        }
      ],
      album,
      photos: [
        { src: 'art/print0.webp', caption: 'That first coffee', label: 'Anaya and Ishaan sharing a coffee in a flower-filled courtyard.' },
        { src: 'art/print1.webp', caption: 'Barefoot in Goa', label: 'Holding hands on the beach beneath the palms at sunset.' },
        { src: 'art/print2.webp', caption: 'A promise to keep', label: 'A ring on Anaya’s hennaed hand beside the wedding garlands.' },
        { src: 'art/print3.webp', caption: 'Just the two of us', label: 'The newlyweds touch foreheads, smiling beneath the lights.' }
      ],
      details: {
        ...guide, dayNote: 'Mint for mehndi,\nlemon for haldi.', eveningNote: 'Try jewel tones for the sangeet.',
        footwearLabel: 'On the sand', footwearNote: 'Flats or wedges for the beach lawn.', arrivalLabel: 'For the baraat'
      },
      venue: {
        heading: 'Meet us by the sea', area: 'Arossim Beach', city: 'South Goa', state: 'India', name: 'ITC Grand Goa',
        address: 'Resort & Spa\nArossim, Cansaulim, Goa',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=ITC+Grand+Goa+Resort+and+Spa+Arossim+Goa',
        note: 'For the pheras, please join us on the beach lawn by 4.30 pm.'
      },
      rsvp: { ...reply, deadline: '2027-01-20' },
      closing: farewell
    }
  };
})());

/* Mogra follows one source for each name, date and invitation line. Their
   appearances in the envelope, letter and closing can be styled separately. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue moreLabel address description dress tabLabel mapLabel calendarLabel photo',
      overrides: {
        time: { inputType: 'time' },
        tabLabel: { label: 'Outfit tab label', sourceKey: 'short' },
        venue: { label: 'Venue name' },
        address: { label: 'Venue address' },
        photo: { label: 'Celebration picture' }
      },
      limits: { name: 180, date: 10, time: 5, venue: 180, address: 500, description: 2000, dress: 500, tabLabel: 40, moreLabel: 32, mapLabel: 32, calendarLabel: 32 }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).mogra = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('mogra');
  // Native wording takes its limit from the form schema. Short labels have
  // to fit within the ribbon, sand or calendar artwork even on a phone.
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const pickable = { pickPointerEvents: true };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const stageText = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const names = (key, label, selector) => [
    [key + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + ' [data-join]', null, join],
    [key + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const guide = [
    ['invite', 'Family invitation'], ['date', 'Save the date'], ['events', 'Celebrations'],
    ['album', 'Album'], ['attire', 'Guest guide'], ['venue', 'Directions'], ['rsvp', 'RSVP']
  ];
  const notes = [['day', 'By day'], ['evening', 'After dusk'], ['footwear', 'Footwear'], ['arrival', 'Arrival']];
  return [
    ...stageText('opening', [
      ['cover-kicker', 'Envelope dedication', '#flap .address > .caps', 'invite.coverLabel'],
      ...names('cover', 'Envelope', '#flap h1'),
      ['cover-prompt', 'Ribbon prompt', '#gesture > span', null, prompt],
      ['cover-hint', 'Tap instruction', '#gesture > small', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt],
      ['blessing-invocation', 'Ganesh invocation', '#card > .dev', 'invite.invocation'],
      ['blessing-wish', 'Opening blessing', '#card > .wish', 'invite.blessing'],
      ...names('blessing', 'Blessing', '#card .names'),
      ['blessing-invitation', 'Opening invitation', '#card > .caps', 'invite.openingLine']
    ]),
    ...images('opening', [['blessing-ganesh', 'Blessing · Ganesh artwork', '#card > .deity', cutout]]),
    ...stageText('couple', [
      ['hero-tagline', 'Portrait · dedication', '#title > .caps', 'couple.tagline'],
      ...names('hero', 'Portrait', '#title .names'),
      ['hero-city', 'Portrait · city', '#title .place [data-city]', 'venue.city'],
      ['hero-state', 'Portrait · region', '#title .place [data-state]', 'venue.state'],
      ['hero-continue', 'Scroll instruction', '#home .scroll [data-scroll-label]', null, prompt],
      ...guide.map(([hash, label]) => ['guide-link-' + hash, 'Menu link · ' + label, '#menu a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#repeat']
    ]),
    ...images('couple', [['hero-photo', 'Beach portrait', '#home picture img', pickable]]),
    ...images('invite', [['invite-ganesh', 'Letter · Ganesh artwork', '#invite .deity', cutout]]),
    ...text('invite', [
      ['invite-invocation', 'Letter · Ganesh invocation', '#invite .dev', 'invite.invocation'],
      ['invite-intro', 'Invitation wording', '#invite .intro', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        return [
          ['invite-' + side, 'Letter · ' + side, '#invite [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', '#invite [data-' + side + '-surname]', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-family', label + ' · family', '#invite [data-' + side + '-family]', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#invite .divider > i', null, join],
      ['invite-note', 'Invitation closing words', '#invite .welcome', 'invite.note']
    ]),
    ...chapter('date', 'Wedding date', '#date .dateTitle h2'),
    ...stageText('date', [
      ['date-kicker', 'Date overline', '#date .dateTitle .caps'],
      ['date-brush', 'Sand reveal prompt', '#brush > span', null, prompt],
      ['date-tap', 'Date tap instruction', '#brush > small', null, prompt],
      ['date-finish', 'Finish revealing label', '#touchHint', null, prompt],
      ['date-weekday', 'Wedding weekday', '#hiddenDate > span', 'couple.date', dateInput],
      ['date-day', 'Wedding day', '#hiddenDate > strong', 'couple.date', dateInput],
      ['date-month', 'Wedding month and year', '#hiddenDate > em', 'couple.date', dateInput],
      ['date-save', 'Wedding calendar label', '#keep [data-calendar-label]', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#events header h2'),
    ...text('events', [
      ['programme-overline', 'Programme · dates and city', '#events header .caps', null, derivedText],
      ['programme-note', 'Celebration instructions', '#events header p:last-of-type']
    ]),
    ...chapter('photos', 'Album', '#album header h2'),
    ...text('photos', [
      ['album-kicker', 'Album overline', '#album header .caps', 'album.kicker'],
      ['album-previous', 'Previous photograph label', '#album [data-dir="-1"]', null, prompt],
      ['album-next', 'Next photograph label', '#album [data-dir="1"]', null, prompt],
      ['album-hint', 'Photo swipe instructions', '#album > .quiet', 'album.hint']
    ]),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-mg-photo="' + (position - 1) + '"]', [
      ['image', 'image', ' > img', 'image', 'src'],
      ['caption', 'caption', ' > span', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Guest guide', '#guest-heading'),
    ...text('details', [
      ['details-kicker', 'Guide overline', '#attire header .caps'],
      ...notes.flatMap(([key, label]) => [
        ['guide-' + key + '-heading', label + ' · heading', '#attire [data-title="' + key + '"]', 'details.' + key + 'Label'],
        ['guide-' + key + '-note', label + ' · guidance', '#attire [data-note="' + key + '"]', 'details.' + key + 'Note']
      ]),
      ['attire-heading', 'Dress code heading', '#styles > h3'],
      ['attire-hint', 'Dress code instructions', '#styles > .palette-cue']
    ]),
    ...text('venue', [
      ['venue-area', 'Venue · neighbourhood', '#venue .caps [data-area]', 'venue.area'],
      ['venue-city', 'Venue · city', '#venue .caps [data-city]', 'venue.city'],
      ['venue-heading', 'Venue heading', '#venue .info > h2', 'venue.heading'],
      ['venue-name', 'Venue name', '#venue .info > h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .info > h3 + p', 'venue.address'],
      ['venue-map', 'Directions label', '#venue .info a.action', null, prompt],
      ['venue-note', 'Arrival note', '#venue .arrival', 'venue.note']
    ]),
    ...stageText('rsvp', [
      ['reply-kicker', 'Reply overline', '#rsvp header .caps'],
      ['rsvp-heading', 'Reply heading', '#reply-heading', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#rsvp [data-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#rsvp [data-deadline]', 'rsvp.deadline', dateInput],
      ['guest-name-label', 'Guest name label', '#reply > label.field:first-of-type > span:first-child'],
      ['attendance-label', 'Attendance question', '#reply > fieldset > legend'],
      ['accept-label', 'Accept label', '#reply > fieldset > label:first-of-type > span'],
      ['decline-label', 'Decline label', '#reply > fieldset > label:last-of-type > span'],
      ['party-label', 'Party size label', '#coming > label.field > span'],
      ['occasion-question', 'Occasion selection prompt', '#which > legend'],
      ['wish-label', 'Guest blessing prompt', '#reply > label.field:last-of-type > span:first-child'],
      ['reply-mode', 'Reply notice', '#reply .explain', null, derivedText],
      ['reply-submit', 'Reply button', '#reply > button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#edit']
    ]),
    ...images('closing', [['closing-ganesh', 'Farewell · Ganesh artwork', '#farewell > .deity', cutout]]),
    ...stageText('closing', [
      ['closing-line', 'Closing message', '#farewell > .caps', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .names'),
      ['closing-invocation', 'Farewell · invocation', '#farewell > .dev', 'closing.invocation'],
      ['closing-replay', 'Open envelope again label', '#again']
    ])
  ];
});

/* The storefront demo, editor, guest renderer and save API share one contract. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const fans = ['mehendi', 'sangeet', 'haldi', 'pheras'];
  const date = '2028-02-12';
  const eve = '2028-02-11';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: 'Rambagh Palace, Jaipur'
  });

  // Only non-personal wording and the colour scheme belong in a fresh invitation.
  const invite = {
    coverLabel: 'The wedding of', invocation: 'शुभ विवाह', greeting: 'Dear family and friends,',
    text: 'Come bless us as we take our seven steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#e79878', color2: '#e4a836', color3: '#9aac88', color4: '#13605b', color5: '#8f1e42'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'By night', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'pankhuri',
    name: 'Pankhuri',
    family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true,
    liveSectionNavigation: true,
    transitionHint: 'Pull either ribbon or tap the bow to unfold the invitation.',
    nativeMusic: { src: 'assets/garden-tones.mp3', name: 'Garden tones' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, greeting: 180, text: 2000,
        brideSurname: 100, groomSurname: 100, brideKinship: 100, groomKinship: 100,
        brideFamily: 240, groomFamily: 240, signoff: 180, note: 500
      },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        color1: 7, color2: 7, color3: 7, color4: 7, color5: 7
      },
      venue: { heading: 180, name: 180, address: 500, city: 180, mapsLink: 2000, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !fans.includes(row.artwork))) {
        errors.push('Choose one of the four illustrated fans for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] && !/^#[0-9a-f]{6}$/i.test(source.details[key]))) {
        errors.push('Choose a six-digit hex colour for each fabric swatch.');
      }
    },
    sections: [
      { id: 'opening', target: 'stage', label: 'Satin bow', hint: 'Pull either ribbon to lift the gold seal and open the floral folds.' },
      { id: 'couple', target: 'stage', label: 'Names and portrait', hint: 'Your names appear on the envelope, portrait, letter and farewell. Change the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write a letter from both families and add the names of your parents.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'The heart travels across the month to your wedding day.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a folding fan, time, venue and dress guidance for each event.' },
      { id: 'photos', target: 'keepsakes', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'What to wear', hint: 'Choose five fabric colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. You can replace the palace illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Leave a message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Aditi', groom: 'Rohan', date, time: '17:00', timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'We’ve saved a place for you in Jaipur. Come bless us as we take our seven steps together.',
        brideSurname: 'Sharma', groomSurname: 'Kapoor',
        brideFamily: 'Kavita & Anil\nSharma', groomFamily: 'Shaurya & Rajiv\nKapoor'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '14:30', '120'),
        event('sangeet', 'Sangeet', eve, '19:00', '180'),
        event('haldi', 'Haldi', date, '09:30', '90'),
        event('pheras', 'Pheras', date, '17:00', '120', 'Dinner to follow')
      ],
      photos: [
        { src: 'assets/together.webp', caption: 'Hand in hand', label: 'Aditi’s mehendi and red bangles beside Rohan’s embroidered sleeve as they hold hands.' },
        { src: 'assets/mandap.webp', caption: 'Under the mandap', label: 'Aditi and Rohan together under the flower mandap at dusk.' }
      ],
      details: {
        ...details, dayNote: 'Light cottons for Mehendi, a splash of yellow for Haldi.',
        eveningNote: 'Jewel tones for the Sangeet and festive Indian wear for the wedding.'
      },
      venue: {
        ...venue, name: 'Rambagh Palace', city: 'Jaipur', address: 'Bhawani Singh Road, Jaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Rambagh+Palace%2C+Bhawani+Singh+Road%2C+Jaipur%2C+Rajasthan%2C+India',
        note: 'All four celebrations are here. Please arrive by 4:30 pm on Saturday for the pheras.'
      },
      rsvp: { ...rsvp, deadline: '2028-01-20' },
      closing: { line: 'See you in Jaipur.' }
    }
  };
})());

/* Repeated names share wording. Their appearance is independent on each surface. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel',
      overrides: { time: { inputType: 'time' }, venue: { label: 'Venue name' } },
      limits: {
        name: 180, date: 10, time: 5, venue: 180, address: 500,
        description: 2000, dress: 500, mapLabel: 32, calendarLabel: 32
      }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).pankhuri = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('pankhuri');
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const pickable = { pickPointerEvents: true };
  const surface = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const names = (key, label, selector) => [
    [key + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + ' [data-join]', null, join],
    [key + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const when = (key, label, selector) => [
    [key + '-date', label + ' · wedding date', selector + ' .when [data-date]', 'couple.date', dateInput],
    [key + '-city', label + ' · city', selector + ' .when [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const menu = [
    ['family', 'Family invitation'], ['date', 'Wedding date'], ['celebrations', 'Celebrations'],
    ['keepsakes', 'Photos'], ['details', 'What to wear'], ['venue', 'Venue and directions'], ['reply', 'Guest replies']
  ];
  return [
    ...surface('opening', [
      ['cover-kicker', 'Envelope heading', '#parcel .prelude', 'invite.coverLabel'],
      ...names('cover', 'Envelope', '.outside-names'),
      ...when('cover', 'Envelope', '#parcel'),
      ['cover-prompt', 'Ribbon prompt', '#untie .hint [data-label]', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt]
    ]),
    ...surface('couple', [
      ['hero-invocation', 'Ganesh blessing', '#garden .prayer p', 'invite.invocation'],
      ...names('hero', 'Portrait', '#names'),
      ...when('hero', 'Portrait', '#garden'),
      ['hero-continue', 'Scroll instruction', '#continue [data-label]', null, prompt],
      ['hero-replay', 'Replay label', '#replay', null, prompt],
      ...menu.map(([hash, label]) => ['guide-link-' + hash, 'Menu · ' + label, '#guide nav a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#restart', null, prompt]
    ]),
    ...images('couple', [
      ['hero-photo', 'Garden portrait', '#garden .garden-base', { ...pickable, fixedFrame: true }],
      ['hero-ganesh', 'Ganesh artwork', '#garden .ganesha', cutout]
    ]),
    ...chapter('invite', 'Invitation', '#letter-title'),
    ...text('invite', [
      ['invite-greeting', 'Letter greeting', '#family .dear', 'invite.greeting'],
      ['invite-intro', 'Invitation wording', '#family .dear + p', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const row = '#family .two-families > div:' + (index ? 'last' : 'first') + '-of-type';
        return [
          ['invite-' + side, 'Letter · ' + side, row + ' h3 [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', row + ' h3 > span', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-kinship', label + ' · family label', row + ' > span', 'invite.' + side + 'Kinship'],
          ['invite-' + side + '-family', label + ' · family', row + ' > p', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#family .two-families > i', null, join],
      ['invite-signoff', 'Closing words', '#family .with-love', 'invite.signoff'],
      ['invite-note', 'Family signature', '#family .signature', 'invite.note']
    ]),
    ...chapter('date', 'Calendar', '#pn-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '#date .pn-month h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '#date .pn-month span', 'couple.date', dateInput],
      ['date-chosen', 'Wedding day', '#date .pn-chosen time', 'couple.date', dateInput],
      ['date-monogram', 'Calendar initials', '#date .pn-silk > span', null, derivedText],
      ['date-save', 'Wedding calendar label', '#date .pn-save', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#pk-programme-title'),
    ...chapter('photos', 'Album', '#album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-photo-index="' + (position - 1) + '"]', [
      ['image', 'image', ' .mount > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'What to wear', '#details-title'),
    ...text('details', [
      ['day-label', 'Day heading', '.wardrobe > div:first-child h3', 'details.dayLabel'],
      ['day-note', 'Day dress code', '.wardrobe > div:first-child p', 'details.dayNote'],
      ['evening-label', 'Evening heading', '.wardrobe > div:last-child h3', 'details.eveningLabel'],
      ['evening-note', 'Evening dress code', '.wardrobe > div:last-child p', 'details.eveningNote']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue heading', '#destination-title > [data-lead]', 'venue.heading'],
      ['venue-city', 'Venue city', '#destination-title > em', 'venue.city', accent],
      ['venue-name', 'Venue name', '#venue .arrive h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .arrive address', 'venue.address'],
      ['venue-note', 'Arrival note', '#venue .arrive p', 'venue.note'],
      ['venue-map', 'Directions label', '#venue .map-link', null, prompt]
    ]),
    ...images('venue', [['venue-art', 'Venue illustration', '#venue .landscape img', cutout]]),
    ...surface('rsvp', [
      ['rsvp-heading', 'Reply heading', '#pr-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#reply [data-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#reply [data-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-greeting', 'Greeting to the couple', '.pr-greeting p', null, derivedText],
      ['guest-name-label', 'Guest name label', '#pr-form label[for="pr-name"]'],
      ['attendance-label', 'Attendance question', '#pr-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.pr-choices label:first-child > span'],
      ['decline-label', 'Decline label', '.pr-choices label:last-child > span'],
      ['party-label', 'Party size label', '#pr-form label[for="pr-count"]'],
      ['occasion-question', 'Celebration selection prompt', '.pr-events legend'],
      ['wish-label', 'Guest blessing prompt', '#pr-form label[for="pr-message"]'],
      ['reply-mode', 'Reply notice', '#pr-form [role="status"]', null, derivedText],
      ['reply-submit', 'Reply button', '#pr-form button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#pr-edit']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '#farewell .sign-off > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .autograph'),
      ['closing-link', 'Back to beginning label', '#farewell .return-link', null, prompt]
    ])
  ];
});

/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const palaceWindows = {
    mehendi: 'Mehendi hand', sangeet: 'Dhol', haldi: 'Haldi bowl', pheras: 'Ceremonial fire'
  };
  const artwork = Object.keys(palaceWindows);
  const date = '2028-11-24';
  const eve = '2028-11-23';
  const weddingTime = '17:30';
  const palace = 'Jagmandir Island Palace';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: palace
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'The wedding of', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'Join us and bless our first seven steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#f1c760', color2: '#e98877', color3: '#67aa96', color4: '#284d84', color5: '#921b42'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'By night', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'mayur', name: 'Mayur', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, palaceWindows, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Slide the jewelled pin up or tap it to open the velvet cover.',
    nativeMusic: { src: 'assets/lake-song.mp3', name: 'Lake song' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, greeting: 180, text: 2000,
        brideSurname: 100, groomSurname: 100, brideKinship: 100, groomKinship: 100,
        brideFamily: 240, groomFamily: 240, signoff: 180, note: 500
      },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        color1: 7, color2: 7, color3: 7, color4: 7, color5: 7
      },
      venue: { heading: 180, name: 180, address: 500, city: 180, mapsLink: 2000, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose one of the four palace window illustrations for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Choose a six-digit hex colour for each fabric swatch.');
      }
    },
    sections: [
      { id: 'opening', target: 'folio', label: 'Kundan pin', hint: 'Lift the pin on the velvet cover to reveal your portrait.' },
      { id: 'couple', target: 'pichola', label: 'Names and portrait', hint: 'Your names appear on the cover, portrait, invitation and farewell. Replace the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a palace window illustration and add the time, venue and dress guidance for each event.' },
      { id: 'photos', target: 'keepsakes', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'What to wear', hint: 'Choose five fabric colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Replace the palace illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Kavya', groom: 'Arjun', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'As the lamps glow on Lake Pichola, join us and bless our first seven steps together.',
        brideSurname: 'Sharma', groomSurname: 'Rathore',
        brideFamily: 'Vandana & Sanjay Sharma', groomFamily: 'Devika & Vikram Rathore'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '14:30', '120'),
        event('sangeet', 'Sangeet', eve, '19:00', '180'),
        event('haldi', 'Haldi', date, '09:30', '90'),
        event('pheras', 'Pheras', date, weddingTime, '120', 'Dinner to follow')
      ],
      photos: [
        { src: 'assets/henna.webp', caption: 'Fresh mehendi', label: 'Kavya’s hennaed hand rests on Arjun’s, with red and gold bangles at her wrist.' },
        { src: 'assets/steps.webp', caption: 'A walk at dusk', label: 'Kavya and Arjun seen from behind on the stone steps at dusk.' },
        { src: 'assets/garlands.webp', caption: 'Under the mandap', label: 'Kavya and Arjun seen from behind beneath a canopy of flower garlands.' }
      ],
      details: {
        ...details, dayNote: 'Light cottons for Mehendi and a touch of yellow for Haldi.',
        eveningNote: 'Jewel tones for Sangeet. Bring a shawl for the evening breeze by the lake.'
      },
      venue: {
        ...venue, name: palace, city: 'Udaipur', address: 'Lake Pichola, Udaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Jagmandir+Island+Palace%2C+Lake+Pichola%2C+Udaipur%2C+Rajasthan%2C+India',
        note: 'Please reach the jetty 30 minutes before each celebration. A boat will take you across the lake.'
      },
      rsvp: { ...rsvp, deadline: '2028-11-01' },
      closing: { line: 'See you by the lake.' }
    }
  };
})());

/* Repeated names share wording. Their appearance is independent on each surface. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel',
      overrides: { time: { inputType: 'time' }, venue: { label: 'Venue name' } },
      limits: {
        name: 180, date: 10, time: 5, venue: 180, address: 500,
        description: 2000, dress: 500, mapLabel: 32, calendarLabel: 32
      }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).mayur = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('mayur');
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const pickable = { pickPointerEvents: true };
  const surface = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const names = (key, label, selector) => [
    [key + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + ' [data-and]', null, join],
    [key + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const when = (key, label, selector) => [
    [key + '-date', label + ' · wedding date', selector + ' .details time', 'couple.date', dateInput],
    [key + '-city', label + ' · city', selector + ' .details [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const menu = [
    ['family', 'Family invitation'], ['date', 'Wedding date'], ['celebrations', 'Celebrations'],
    ['keepsakes', 'Photos'], ['details', 'What to wear'], ['venue', 'Venue and directions'], ['reply', 'Guest replies']
  ];
  return [
    ...surface('opening', [
      ['cover-kicker', 'Cover heading', '#folio [data-heading]', 'invite.coverLabel'],
      ...names('cover', 'Cover', '#folio .pair'),
      ...when('cover', 'Cover', '#folio'),
      ['cover-prompt', 'Pin prompt', '#folio .instructions span', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt]
    ]),
    ...surface('couple', [
      ['hero-invocation', 'Ganesh blessing', '#pichola [data-invocation]', 'invite.invocation'],
      ...names('hero', 'Portrait', '#names'),
      ...when('hero', 'Portrait', '#pichola'),
      ['hero-continue', 'Scroll instruction', '#continue [data-label]', null, prompt],
      ['hero-replay', 'Replay label', '#replay', null, prompt],
      ...menu.map(([hash, label]) => ['guide-link-' + hash, 'Menu · ' + label, '#guide nav a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#restart', null, prompt]
    ]),
    ...images('couple', [
      ['hero-photo', 'Lake portrait', '#portrait', { ...pickable, fixedFrame: true }],
      ['hero-ganesh', 'Ganesh artwork', '#pichola .prayer img', cutout]
    ]),
    ...chapter('invite', 'Invitation', '#letter-title'),
    ...text('invite', [
      ['invite-greeting', 'Letter greeting', '#family .dear', 'invite.greeting'],
      ['invite-intro', 'Invitation wording', '#family .dear + p', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const row = '#family .two-families > div:' + (index ? 'last' : 'first') + '-of-type';
        return [
          ['invite-' + side, 'Letter · ' + side, row + ' h3 [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', row + ' h3 > span', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-kinship', label + ' · family label', row + ' > span', 'invite.' + side + 'Kinship'],
          ['invite-' + side + '-family', label + ' · family', row + ' > p', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#family .two-families > i', null, join],
      ['invite-signoff', 'Closing words', '#family .with-love', 'invite.signoff'],
      ['invite-note', 'Family signature', '#family .signature', 'invite.note']
    ]),
    ...chapter('date', 'Calendar', '#moon-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '#date .moon-month h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '#date .moon-month span', 'couple.date', dateInput],
      ['date-chosen', 'Wedding day', '#date .moon-chosen time', 'couple.date', dateInput],
      ['date-monogram', 'Calendar initials', '#date .moon-seal > span', null, derivedText],
      ['date-save', 'Wedding calendar label', '#date .moon-save', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#programme-title'),
    ...chapter('photos', 'Album', '#album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-photo-index="' + (position - 1) + '"]', [
      ['image', 'image', ' .mount > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'What to wear', '#details-title'),
    ...text('details', [
      ['day-label', 'Day heading', '.wardrobe > div:first-child h3', 'details.dayLabel'],
      ['day-note', 'Day dress code', '.wardrobe > div:first-child p', 'details.dayNote'],
      ['evening-label', 'Evening heading', '.wardrobe > div:last-child h3', 'details.eveningLabel'],
      ['evening-note', 'Evening dress code', '.wardrobe > div:last-child p', 'details.eveningNote']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue heading', '#destination-title > [data-lead]', 'venue.heading'],
      ['venue-city', 'Venue city', '#destination-title > em', 'venue.city', accent],
      ['venue-name', 'Venue name', '#venue .arrive h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .arrive address', 'venue.address'],
      ['venue-note', 'Arrival note', '#venue .arrive p', 'venue.note'],
      ['venue-map', 'Directions label', '#venue .map-link', null, prompt]
    ]),
    ...images('venue', [['venue-art', 'Venue illustration', '#venue .island img', cutout]]),
    ...surface('rsvp', [
      ['rsvp-heading', 'Reply heading', '#reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#reply [data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#reply [data-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-greeting', 'Greeting to the couple', '#reply [data-reply-greeting]', null, derivedText],
      ['guest-name-label', 'Guest name label', '#reply-form label[for="reply-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.reply-choices label:first-child > span'],
      ['decline-label', 'Decline label', '.reply-choices label:last-child > span'],
      ['party-label', 'Party size label', '#reply-form label[for="reply-count"]'],
      ['occasion-question', 'Celebration selection prompt', '.reply-events legend'],
      ['wish-label', 'Guest blessing prompt', '#reply-form label[for="reply-message"]'],
      ['reply-mode', 'Reply notice', '#reply-form [role="status"]', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-form button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#reply-edit']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '#farewell .sign-off > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .autograph'),
      ['closing-link', 'Back to beginning label', '#farewell .return-link', null, prompt]
    ])
  ];
});

/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const paperIcons = {
    mehendi: 'Mehendi hand', sangeet: 'Dhol', haldi: 'Haldi bowl', pheras: 'Ceremonial fire'
  };
  const artwork = Object.keys(paperIcons);
  const date = '2029-02-18';
  const eve = '2029-02-17';
  const weddingTime = '17:00';
  const palace = 'Rambagh Palace';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: palace
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'Please join us for our wedding and bless our first steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#fbb34b', color2: '#f08074', color3: '#aed4ec', color4: '#1d928b', color5: '#c5395d'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'By night', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'aangan', name: 'Aangan', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, paperIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Pull the blue tassel down or tap the lotus seal to open the envelope.',
    nativeMusic: { src: 'assets/celebration.mp3', name: 'Celebration' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, greeting: 180, text: 2000,
        brideSurname: 100, groomSurname: 100, brideKinship: 100, groomKinship: 100,
        brideFamily: 240, groomFamily: 240, signoff: 180, note: 500
      },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        color1: 7, color2: 7, color3: 7, color4: 7, color5: 7
      },
      venue: { heading: 180, name: 180, address: 500, city: 180, mapsLink: 2000, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose a paper illustration for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Choose a six-digit hex colour for each flag in the bunting.');
      }
    },
    sections: [
      { id: 'opening', target: 'letter', label: 'Lotus seal', hint: 'Pull the silk tassel down or tap the seal to open the envelope.' },
      { id: 'couple', target: 'courtyard', label: 'Names and portrait', hint: 'Your names appear on the envelope, garden portrait, invitation and farewell. Replace the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a paper illustration for each fold, then add the time, venue and dress guidance.' },
      { id: 'photos', target: 'keepsakes', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'What to wear', hint: 'Pick five colours for the bunting and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Replace the palace illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Diya', groom: 'Rohan', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Join us in Jaipur for our wedding. Come dance with us and bless our seven steps together.',
        brideSurname: 'Mehta', groomSurname: 'Kapoor',
        brideFamily: 'Leena & Raj Mehta', groomFamily: 'Ritu & Ajay Kapoor'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '14:30', '120'),
        event('sangeet', 'Sangeet', eve, '19:00', '180'),
        event('haldi', 'Haldi', date, '09:30', '90'),
        event('pheras', 'Pheras', date, weddingTime, '120', 'Dinner to follow')
      ],
      photos: [
        { src: 'assets/henna.webp', caption: 'Hand in hand', label: 'Diya and Rohan hold hands, showing the mehendi on her hand.' },
        { src: 'assets/swing.webp', caption: 'On the flower swing', label: 'Diya and Rohan on a swing decorated with flowers, seen from behind.' },
        { src: 'assets/mandap.webp', caption: 'Under the mandap', label: 'Diya and Rohan beneath the mandap, seen from behind.' }
      ],
      details: {
        ...details, dayNote: 'Florals for Mehendi and a splash of marigold for Haldi.',
        eveningNote: 'Bring your dancing shoes for Sangeet and a shawl for the garden at dusk.'
      },
      venue: {
        ...venue, name: palace, city: 'Jaipur', address: 'Bhawani Singh Road, Jaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Rambagh+Palace%2C+Bhawani+Singh+Road%2C+Jaipur%2C+Rajasthan%2C+India',
        note: 'Please arrive by 4:30 pm on Sunday for the walk to the mandap.'
      },
      rsvp: { ...rsvp, deadline: '2029-02-01' },
      closing: { line: 'See you in Jaipur!' }
    }
  };
})());

/* Repeated names share wording. Their appearance is independent on each surface. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel',
      overrides: { time: { inputType: 'time' }, venue: { label: 'Venue name' } },
      limits: {
        name: 180, date: 10, time: 5, venue: 180, address: 500,
        description: 2000, dress: 500, mapLabel: 32, calendarLabel: 32
      }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).aangan = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('aangan');
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const pickable = { pickPointerEvents: true };
  const surface = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const names = (key, label, selector) => [
    [key + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + ' [data-and]', null, join],
    [key + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const when = (key, label, selector) => [
    [key + '-date', label + ' · wedding date', selector + ' .details time', 'couple.date', dateInput],
    [key + '-city', label + ' · city', selector + ' .details [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const menu = [
    ['family', 'Family invitation'], ['date', 'Wedding date'], ['celebrations', 'Celebrations'],
    ['keepsakes', 'Photos'], ['details', 'What to wear'], ['venue', 'Venue and directions'], ['reply', 'Guest replies']
  ];
  return [
    ...surface('opening', [
      ['cover-kicker', 'Cover heading', '#letter .label', 'invite.coverLabel'],
      ...names('cover', 'Cover', '#pair'),
      ...when('cover', 'Cover', '#letter'),
      ['cover-prompt', 'Tassel prompt', '#letter .direction [data-label]', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt]
    ]),
    ...surface('couple', [
      ['hero-invocation', 'Ganesh blessing', '#courtyard .prayer [data-invocation]', 'invite.invocation'],
      ...names('hero', 'Portrait', '#names'),
      ...when('hero', 'Portrait', '#courtyard'),
      ['hero-continue', 'Scroll instruction', '#continue [data-label]', null, prompt],
      ...menu.map(([hash, label]) => ['guide-link-' + hash, 'Menu · ' + label, '#guide nav a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#restart', null, prompt]
    ]),
    ...images('couple', [
      ['hero-photo', 'Garden portrait', '#portrait', { ...pickable, fixedFrame: true }],
      ['hero-ganesh', 'Ganesh artwork', '#courtyard .prayer img', cutout]
    ]),
    ...chapter('invite', 'Invitation', '#letter-title'),
    ...text('invite', [
      ['invite-greeting', 'Letter greeting', '#family .dear', 'invite.greeting'],
      ['invite-intro', 'Invitation wording', '#family .dear + p', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const row = '#family .two-families > div:' + (index ? 'last' : 'first') + '-of-type';
        return [
          ['invite-' + side, 'Letter · ' + side, row + ' h3 [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', row + ' h3 > span', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-kinship', label + ' · family label', row + ' > span', 'invite.' + side + 'Kinship'],
          ['invite-' + side + '-family', label + ' · family', row + ' > p', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#family .two-families > i', null, join],
      ['invite-signoff', 'Closing words', '#family .with-love', 'invite.signoff'],
      ['invite-note', 'Family signature', '#family .signature', 'invite.note']
    ]),
    ...chapter('date', 'Calendar', '#moon-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '#date .moon-month h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '#date .moon-month span', 'couple.date', dateInput],
      ['date-chosen', 'Wedding day', '#date .moon-chosen time', 'couple.date', dateInput],
      ['date-monogram', 'Calendar initials', '#date .moon-seal > span', null, derivedText],
      ['date-save', 'Wedding calendar label', '#date .moon-save', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#programme-title'),
    ...chapter('photos', 'Album', '#album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-photo-index="' + (position - 1) + '"]', [
      ['image', 'image', ' .mount > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'What to wear', '#details-title'),
    ...text('details', [
      ['day-label', 'Day heading', '.wardrobe > div:first-child h3', 'details.dayLabel'],
      ['day-note', 'Day dress code', '.wardrobe > div:first-child p', 'details.dayNote'],
      ['evening-label', 'Evening heading', '.wardrobe > div:last-child h3', 'details.eveningLabel'],
      ['evening-note', 'Evening dress code', '.wardrobe > div:last-child p', 'details.eveningNote']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue heading', '#destination-title > [data-lead]', 'venue.heading'],
      ['venue-city', 'Venue city', '#destination-title > em', 'venue.city', accent],
      ['venue-name', 'Venue name', '#venue .arrive h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .arrive address', 'venue.address'],
      ['venue-note', 'Arrival note', '#venue .arrive p', 'venue.note'],
      ['venue-map', 'Directions label', '#venue .map-link', null, prompt]
    ]),
    ...images('venue', [['venue-art', 'Venue illustration', '#venue .island img', cutout]]),
    ...surface('rsvp', [
      ['rsvp-heading', 'Reply heading', '#reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#reply [data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#reply [data-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-greeting', 'Greeting to the couple', '#reply [data-reply-greeting]', null, derivedText],
      ['guest-name-label', 'Guest name label', '#reply-form label[for="reply-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.reply-choices label:first-child > span'],
      ['decline-label', 'Decline label', '.reply-choices label:last-child > span'],
      ['party-label', 'Party size label', '#reply-form label[for="reply-count"]'],
      ['occasion-question', 'Celebration selection prompt', '.reply-events legend'],
      ['wish-label', 'Guest blessing prompt', '#reply-form label[for="reply-message"]'],
      ['reply-mode', 'Reply notice', '#reply-form [role="status"]', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-form button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#reply-edit']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '#farewell .sign-off > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .autograph'),
      ['closing-link', 'Back to beginning label', '#farewell .return-link', null, prompt]
    ])
  ];
});

/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehendi cone', sangeet: 'Dhol', haldi: 'Haldi bowl', pheras: 'Ceremonial fire'
  };
  const artwork = Object.keys(jewelIcons);
  const date = '2029-12-02';
  const eve = '2029-12-01';
  const weddingTime = '17:00';
  const palace = 'Jagmandir Island Palace';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: palace
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'Please join us for our wedding and bless our first steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#eba3a4', color2: '#e7b43d', color3: '#87bfab', color4: '#117b77', color5: '#aa3056'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'By night', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'padma', name: 'Padma', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Swipe up on the lotus or tap the ruby to unfold it.',
    nativeMusic: { src: 'assets/lake-song.mp3', name: 'Lake Song' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, greeting: 180, text: 2000,
        brideSurname: 100, groomSurname: 100, brideKinship: 100, groomKinship: 100,
        brideFamily: 240, groomFamily: 240, signoff: 180, note: 500
      },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        color1: 7, color2: 7, color3: 7, color4: 7, color5: 7
      },
      venue: { heading: 180, name: 180, address: 500, city: 180, mapsLink: 2000, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose a jewel pin for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Choose a six-digit hex colour for each jewel inlay.');
      }
    },
    sections: [
      { id: 'opening', target: 'pond', label: 'Lotus jewel', hint: 'Swipe up on the lotus or tap the ruby to unfold it.' },
      { id: 'couple', target: 'lake', label: 'Names and portrait', hint: 'Your names appear on the lotus pond, lake portrait, invitation and farewell. Replace the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a jewel pin for each velvet box, then add the time, venue and dress guidance.' },
      { id: 'photos', target: 'keepsakes', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'What to wear', hint: 'Pick five colours for the jewel inlays and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Replace the boat illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Avni', groom: 'Ishaan', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Join us by Lake Pichola for our wedding and bless our seven steps together.',
        brideSurname: 'Shah', groomSurname: 'Mehra',
        brideFamily: 'Kavita & Nitin Shah', groomFamily: 'Ritu & Ajay Mehra'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '14:30', '120'),
        event('sangeet', 'Sangeet', eve, '19:00', '180'),
        event('haldi', 'Haldi', date, '09:30', '90'),
        event('pheras', 'Pheras', date, weddingTime, '120', 'Dinner to follow')
      ],
      photos: [
        { src: 'assets/henna.webp', caption: 'The first traces of mehendi', label: 'Mehendi patterns on the bride’s hands.' },
        { src: 'assets/swing.webp', caption: 'On the flower swing', label: 'Avni and Ishaan on a swing decorated with flowers, seen from behind.' },
        { src: 'assets/mandap.webp', caption: 'Under the mandap', label: 'Avni and Ishaan beneath the mandap, seen from behind.' }
      ],
      details: {
        ...details, dayNote: 'Lotus pink for Mehendi and marigold yellow for Haldi.',
        eveningNote: 'Jewel tones for Sangeet and a warm shawl for the evening by the lake.'
      },
      venue: {
        ...venue, name: palace, city: 'Udaipur', address: 'Boat departure · Rameshwar Ghat, Udaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Rameshwar+Ghat%2C+Udaipur%2C+Rajasthan%2C+India',
        note: 'Meet us at the ghat by 4 pm on Sunday. The boat leaves for the island at 4:15 pm.'
      },
      rsvp: { ...rsvp, deadline: '2029-11-15' },
      closing: { line: 'See you in Udaipur!' }
    }
  };
})());

/* Repeated names share wording. Their appearance is independent on each surface. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel',
      overrides: { time: { inputType: 'time' }, venue: { label: 'Venue name' } },
      limits: {
        name: 180, date: 10, time: 5, venue: 180, address: 500,
        description: 2000, dress: 500, mapLabel: 32, calendarLabel: 32
      }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).padma = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('padma');
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const pickable = { pickPointerEvents: true };
  const surface = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const names = (key, label, selector) => [
    [key + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + ' [data-and]', null, join],
    [key + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const when = (key, label, selector) => [
    [key + '-date', label + ' · wedding date', selector + ' .details time', 'couple.date', dateInput],
    [key + '-city', label + ' · city', selector + ' .details [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const menu = [
    ['family', 'Family invitation'], ['date', 'Wedding date'], ['celebrations', 'Celebrations'],
    ['keepsakes', 'Photos'], ['details', 'What to wear'], ['venue', 'Venue and directions'], ['reply', 'Guest replies']
  ];
  return [
    ...surface('opening', [
      ['cover-kicker', 'Cover heading', '#pond [data-heading]', 'invite.coverLabel'],
      ...names('cover', 'Cover', '#pair'),
      ...when('cover', 'Cover', '#pond'),
      ['cover-prompt', 'Lotus prompt', '#pond [data-hint]', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt]
    ]),
    ...surface('couple', [
      ['hero-invocation', 'Ganesh blessing', '#lake .prayer [data-invocation]', 'invite.invocation'],
      ...names('hero', 'Portrait', '#names'),
      ...when('hero', 'Portrait', '#lake'),
      ['hero-continue', 'Scroll instruction', '#continue [data-label]', null, prompt],
      ...menu.map(([hash, label]) => ['guide-link-' + hash, 'Menu · ' + label, '#guide nav a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#restart', null, prompt]
    ]),
    ...images('couple', [
      ['hero-photo', 'Lake portrait', '#portrait', { ...pickable, fixedFrame: true }],
      ['hero-ganesh', 'Ganesh artwork', '#lake .prayer img', cutout]
    ]),
    ...chapter('invite', 'Invitation', '#letter-title'),
    ...text('invite', [
      ['invite-greeting', 'Letter greeting', '#family .dear', 'invite.greeting'],
      ['invite-intro', 'Invitation wording', '#family .dear + p', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const row = '#family .two-families > div:' + (index ? 'last' : 'first') + '-of-type';
        return [
          ['invite-' + side, 'Letter · ' + side, row + ' h3 [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', row + ' h3 > span', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-kinship', label + ' · family label', row + ' > span', 'invite.' + side + 'Kinship'],
          ['invite-' + side + '-family', label + ' · family', row + ' > p', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#family .two-families > i', null, join],
      ['invite-signoff', 'Closing words', '#family .with-love', 'invite.signoff'],
      ['invite-note', 'Family signature', '#family .signature', 'invite.note']
    ]),
    ...chapter('date', 'Calendar', '#moon-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '#date .moon-month h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '#date .moon-month span', 'couple.date', dateInput],
      ['date-chosen', 'Wedding day', '#date .moon-chosen time', 'couple.date', dateInput],
      ['date-monogram', 'Calendar initials', '#date .moon-seal > span', null, derivedText],
      ['date-save', 'Wedding calendar label', '#date .moon-save', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#programme-title'),
    ...chapter('photos', 'Album', '#album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-photo-index="' + (position - 1) + '"]', [
      ['image', 'image', ' .mount > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'What to wear', '#details-title'),
    ...text('details', [
      ['day-label', 'Day heading', '.wardrobe > div:first-child h3', 'details.dayLabel'],
      ['day-note', 'Day dress code', '.wardrobe > div:first-child p', 'details.dayNote'],
      ['evening-label', 'Evening heading', '.wardrobe > div:last-child h3', 'details.eveningLabel'],
      ['evening-note', 'Evening dress code', '.wardrobe > div:last-child p', 'details.eveningNote']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue heading', '#destination-title > [data-lead]', 'venue.heading'],
      ['venue-city', 'Venue city', '#destination-title > em', 'venue.city', accent],
      ['venue-name', 'Venue name', '#venue .arrive h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .arrive address', 'venue.address'],
      ['venue-note', 'Arrival note', '#venue .arrive p', 'venue.note'],
      ['venue-map', 'Directions label', '#venue .map-link', null, prompt]
    ]),
    ...images('venue', [['venue-art', 'Venue illustration', '#venue .island img', cutout]]),
    ...surface('rsvp', [
      ['rsvp-heading', 'Reply heading', '#reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#reply [data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#reply [data-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-greeting', 'Greeting to the couple', '#reply [data-reply-greeting]', null, derivedText],
      ['guest-name-label', 'Guest name label', '#reply-form label[for="reply-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.reply-choices label:first-child > span'],
      ['decline-label', 'Decline label', '.reply-choices label:last-child > span'],
      ['party-label', 'Party size label', '#reply-form label[for="reply-count"]'],
      ['occasion-question', 'Celebration selection prompt', '.reply-events legend'],
      ['wish-label', 'Guest blessing prompt', '#reply-form label[for="reply-message"]'],
      ['reply-mode', 'Reply notice', '#reply-form [role="status"]', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-form button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#reply-edit']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '#farewell .sign-off > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .autograph'),
      ['closing-link', 'Back to beginning label', '#farewell .return-link', null, prompt]
    ])
  ];
});

/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehendi cone', sangeet: 'Dhol', haldi: 'Haldi bowl', pheras: 'Ceremonial fire'
  };
  const artwork = Object.keys(jewelIcons);
  const date = '2030-02-10';
  const eve = '2030-02-09';
  const weddingTime = '10:30';
  const palace = 'Lalitha Mahal Palace';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: palace
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'Please join us for our wedding and bless our first steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#fff0ce', color2: '#eda530', color3: '#d66772', color4: '#a52339', color5: '#216450'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'By night', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Wedding' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'toran', name: 'Toran', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Pull the kundan pendant down or tap it to unroll the silk scroll.',
    nativeMusic: { src: 'assets/shaadi.mp3', name: 'Jasmine and silk' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, greeting: 180, text: 2000,
        brideSurname: 100, groomSurname: 100, brideKinship: 100, groomKinship: 100,
        brideFamily: 240, groomFamily: 240, signoff: 180, note: 500
      },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        color1: 7, color2: 7, color3: 7, color4: 7, color5: 7
      },
      venue: { heading: 180, name: 180, address: 500, city: 180, mapsLink: 2000, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose an illustration for each wedding pennant.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Choose a six-digit hex colour for each silk swatch.');
      }
    },
    sections: [
      { id: 'opening', target: 'cover', label: 'Silk scroll', hint: 'Pull the kundan pendant down or tap it to unroll the silk scroll.' },
      { id: 'couple', target: 'courtyard', label: 'Names and portrait', hint: 'Your names appear on the scroll, portrait, invitation and farewell. Replace the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration for each pennant, then add the time, venue and dress guidance.' },
      { id: 'photos', target: 'keepsakes', label: 'Wedding album', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'What to wear', hint: 'Choose five silk swatches and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Replace the palace illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Tara', groom: 'Arjun', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Come to Mysuru for our wedding. We’d love to have you beside us as we take our seven steps.',
        brideSurname: 'Rao', groomSurname: 'Iyer',
        brideFamily: 'Veena & Mohan Rao', groomFamily: 'Lakshmi & Ravi Iyer'
      },
      events: [
        event('haldi', 'Haldi', eve, '08:30', '90', 'Breakfast in the courtyard'),
        event('mehendi', 'Mehendi', eve, '11:30', '120', 'Henna and lunch on the lawns'),
        event('sangeet', 'Sangeet', eve, '19:00', '180', 'Dancing and dinner in the ballroom'),
        event('pheras', 'Wedding', date, weddingTime, '120', 'A banana leaf lunch follows the ceremony')
      ],
      photos: [
        { src: 'assets/braid.webp', caption: 'A braid of jasmine', label: 'Jasmine and gold ornaments adorn the bride’s long braid.' },
        { src: 'assets/hands.webp', caption: 'Red bangles and wedding threads', label: 'The bride’s mehendi-covered hand rests on the groom’s hand, a red thread around his wrist.' },
        { src: 'assets/garlands.webp', caption: 'After the garland exchange', label: 'Seen from behind, the garlanded couple sit together before the sacred fire.' }
      ],
      details: {
        ...details, dayNote: 'Marigold yellow for Haldi and your favourite silk for the wedding.',
        eveningNote: 'Crimson or emerald for Sangeet, with shoes you can dance in.'
      },
      venue: {
        ...venue, name: palace, city: 'Mysuru', address: 'Lalitha Mahal Road, Mysuru, Karnataka',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Lalitha+Mahal+Palace%2C+Mysuru%2C+Karnataka%2C+India',
        note: 'Please join us by 10 am on Sunday. Follow the jasmine garlands to the mandap.'
      },
      rsvp: { ...rsvp, deadline: '2030-01-20' },
      closing: { line: 'See you in Mysuru!' }
    }
  };
})());

/* Repeated names share wording. Their appearance is independent on each surface. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel',
      overrides: { time: { inputType: 'time' }, venue: { label: 'Venue name' } },
      limits: {
        name: 180, date: 10, time: 5, venue: 180, address: 500,
        description: 2000, dress: 500, mapLabel: 32, calendarLabel: 32
      }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).toran = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('toran');
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const pickable = { pickPointerEvents: true };
  const surface = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const names = (key, label, selector, fields = false) => [
    [key + '-bride', label + ' · bride', selector + (fields ? ' [data-field="bride"]' : ' [data-bride]'), 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + (fields ? ' .amp' : ' [data-and]'), null, join],
    [key + '-groom', label + ' · groom', selector + (fields ? ' [data-field="groom"]' : ' [data-groom]'), 'couple.groom', nameInput]
  ];
  const when = (key, label, selector) => [
    [key + '-date', label + ' · wedding date', selector + ' time', 'couple.date', dateInput],
    [key + '-city', label + ' · city', selector + ' [data-field="city"]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const menu = [
    ['family', 'Family invitation'], ['date', 'Wedding date'], ['celebrations', 'Celebrations'],
    ['keepsakes', 'Photos'], ['details', 'What to wear'], ['venue', 'Venue and directions'], ['reply', 'Guest replies'],
    ['farewell', 'Farewell']
  ];
  return [
    ...surface('opening', [
      ['cover-kicker', 'Cover heading', '#inscription .devanagari', 'invite.coverLabel'],
      ...names('cover', 'Cover', '#pair', true),
      ...when('cover', 'Cover', '#inscription .when'),
      ['cover-prompt', 'Pendant prompt', '#cue', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt]
    ]),
    ...images('opening', [['cover-ganesh', 'Cover Ganesh artwork', '#inscription .ganesh', cutout]]),
    ...surface('couple', [
      ['hero-invocation', 'Ganesh blessing', '#blessing .devanagari', 'invite.invocation'],
      ...names('hero', 'Portrait', '#names', true),
      ...when('hero', 'Portrait', '#wedding'),
      ['hero-continue', 'Scroll instruction', '#continue [data-label]', null, prompt],
      ['hero-replay', 'Portrait replay label', '#replay', null, prompt],
      ...menu.map(([hash, label]) => ['guide-link-' + hash, 'Menu · ' + label, '#guide nav a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#restart', null, prompt]
    ]),
    ...images('couple', [
      ['hero-photo', 'Courtyard portrait', '#portrait', { ...pickable, fixedFrame: true }],
      ['hero-ganesh', 'Ganesh artwork', '#blessing .ganesh', cutout]
    ]),
    ...chapter('invite', 'Invitation', '#letter-title'),
    ...text('invite', [
      ['invite-greeting', 'Letter greeting', '#family .dear', 'invite.greeting'],
      ['invite-intro', 'Invitation wording', '#family .dear + p', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const row = '#family .two-families > div:' + (index ? 'last' : 'first') + '-of-type';
        return [
          ['invite-' + side, 'Letter · ' + side, row + ' h3 [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', row + ' h3 > span', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-kinship', label + ' · family label', row + ' > span', 'invite.' + side + 'Kinship'],
          ['invite-' + side + '-family', label + ' · family', row + ' > p', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#family .two-families > i', null, join],
      ['invite-signoff', 'Closing words', '#family .with-love', 'invite.signoff'],
      ['invite-note', 'Family signature', '#family .signature', 'invite.note']
    ]),
    ...chapter('date', 'Calendar', '#moon-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '#date .moon-month h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '#date .moon-month span', 'couple.date', dateInput],
      ['date-chosen', 'Wedding day', '#date .moon-chosen time', 'couple.date', dateInput],
      ['date-monogram', 'Calendar initials', '#date .moon-seal > span', null, derivedText],
      ['date-save', 'Wedding calendar label', '#date .moon-save', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#programme-title'),
    ...chapter('photos', 'Album', '#album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-photo-index="' + (position - 1) + '"]', [
      ['image', 'image', ' .mount > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'What to wear', '#details-title'),
    ...text('details', [
      ['day-label', 'Day heading', '.wardrobe > div:first-child h3', 'details.dayLabel'],
      ['day-note', 'Day dress code', '.wardrobe > div:first-child p', 'details.dayNote'],
      ['evening-label', 'Evening heading', '.wardrobe > div:last-child h3', 'details.eveningLabel'],
      ['evening-note', 'Evening dress code', '.wardrobe > div:last-child p', 'details.eveningNote']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue heading', '#destination-title > [data-lead]', 'venue.heading'],
      ['venue-city', 'Venue city', '#destination-title > em', 'venue.city', accent],
      ['venue-name', 'Venue name', '#venue .arrive h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .arrive address', 'venue.address'],
      ['venue-note', 'Arrival note', '#venue .arrive p', 'venue.note'],
      ['venue-map', 'Directions label', '#venue .map-link', null, prompt]
    ]),
    ...images('venue', [['venue-art', 'Venue illustration', '#palace', cutout]]),
    ...surface('rsvp', [
      ['rsvp-heading', 'Reply heading', '#reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#reply [data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#reply [data-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-greeting', 'Greeting to the couple', '#reply [data-reply-greeting]', null, derivedText],
      ['guest-name-label', 'Guest name label', '#reply-form label[for="reply-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.reply-choices label:first-child > span'],
      ['decline-label', 'Decline label', '.reply-choices label:last-child > span'],
      ['party-label', 'Party size label', '#reply-form label[for="reply-count"]'],
      ['occasion-question', 'Celebration selection prompt', '.reply-events legend'],
      ['wish-label', 'Guest blessing prompt', '#reply-form label[for="reply-message"]'],
      ['reply-mode', 'Reply notice', '#reply-form [role="status"]', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-form button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#reply-edit']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '#farewell .sign-off > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .autograph'),
      ['closing-link', 'Back to beginning label', '#farewell .return-link', null, prompt]
    ])
  ];
});

/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehendi by the rose tree', sangeet: 'Dancers and musicians', haldi: 'Haldi with marigolds', pheras: 'Wedding procession'
  };
  const artwork = Object.keys(jewelIcons);
  const date = '2029-12-09';
  const eve = '2029-12-08';
  const weddingTime = '16:30';
  const palace = 'The Leela Palace Udaipur';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: palace
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'Please join us as we exchange garlands and take our seven steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#f9c7bd', color2: '#efb24a', color3: '#90baa3', color4: '#a32b51', color5: '#165851'
  };
  const details = { dayLabel: 'In the sunshine', eveningLabel: 'After sunset', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Wedding' };
  const venue = { heading: 'Join us in' };

  return {
    id: 'jaimala', name: 'Jaimala', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Tap the clasp or lift it to open the jewellery box.',
    nativeMusic: { src: 'assets/rose-jasmine.mp3', name: 'Rose and jasmine' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, greeting: 180, text: 2000,
        brideSurname: 100, groomSurname: 100, brideKinship: 100, groomKinship: 100,
        brideFamily: 240, groomFamily: 240, signoff: 180, note: 500
      },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        color1: 7, color2: 7, color3: 7, color4: 7, color5: 7
      },
      venue: { heading: 180, name: 180, address: 500, city: 180, mapsLink: 2000, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose an illustration for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Enter a six-digit hex code for each colour.');
      }
    },
    sections: [
      { id: 'opening', target: 'case', label: 'Jewellery box', hint: 'Tap the clasp or lift it to open the jewellery box.' },
      { id: 'couple', target: 'inner', label: 'Names and varmala', hint: 'Your names appear above the garland exchange and on the cover, invitation and farewell. Use Layers to change the Ganesh artwork.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose an illustration, time and venue for each celebration.' },
      { id: 'photos', target: 'keepsakes', label: 'Little moments', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Wedding colours', hint: 'Choose five colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Replace the palace illustration in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Naina', groom: 'Veer', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'We’re getting married by Lake Pichola. Come dance with us and bless our first steps together.',
        brideSurname: 'Sharma', groomSurname: 'Rathore',
        brideFamily: 'Kavita & Rajesh Sharma', groomFamily: 'Shaurya & Vikram Rathore'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '11:00', '150', 'Henna and lunch by the lake'),
        event('sangeet', 'Sangeet', eve, '19:00', '180', 'Our families take the stage'),
        event('haldi', 'Haldi', date, '09:00', '90', 'Turmeric, petals and a courtyard breakfast'),
        event('pheras', 'Wedding', date, weddingTime, '150', 'Varmala and pheras, followed by dinner')
      ],
      photos: [
        { src: 'assets/henna.webp', caption: 'Written in mehendi', label: 'Delicate mehendi patterns cover the bride’s hands.' },
        { src: 'assets/sindoor.webp', caption: 'A touch of gold', label: 'A close view of the bride’s jewellery and red veil.' },
        { src: 'assets/pheras.webp', caption: 'Seven steps together', label: 'The couple face the sacred fire, seen from behind.' }
      ],
      details: {
        ...details, dayNote: 'Soft pastels for Mehendi and a splash of yellow for Haldi.',
        eveningNote: 'Jewel tones for Sangeet. Bring a shawl for the lakeside ceremony.'
      },
      venue: {
        ...venue, name: palace, city: 'Udaipur', address: 'Lake Pichola, Udaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=The+Leela+Palace+Udaipur%2C+Rajasthan%2C+India',
        note: 'Please arrive by 4 pm on Sunday for the varmala.'
      },
      rsvp: { ...rsvp, deadline: '2029-11-15' },
      closing: { line: 'Until we meet by the lake.' }
    }
  };
})());

/* Repeated names share wording. Their appearance is independent on each surface. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel',
      overrides: { time: { inputType: 'time' }, venue: { label: 'Venue name' } },
      limits: {
        name: 180, date: 10, time: 5, venue: 180, address: 500,
        description: 2000, dress: 500, mapLabel: 32, calendarLabel: 32
      }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).jaimala = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('jaimala');
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const pickable = { pickPointerEvents: true };
  const surface = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const names = (key, label, selector) => [
    [key + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + ' [data-and]', null, join],
    [key + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const when = (key, label, selector) => [
    [key + '-date', label + ' · wedding date', selector + ' time', 'couple.date', dateInput],
    [key + '-city', label + ' · city', selector + ' [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const menu = [
    ['family', 'Family invitation'], ['date', 'Wedding date'], ['celebrations', 'Celebrations'],
    ['keepsakes', 'Little moments'], ['details', 'Wedding colours'], ['venue', 'Venue and directions'], ['reply', 'Guest replies'],
    ['farewell', 'Farewell']
  ];
  return [
    ...surface('opening', [
      ['cover-kicker', 'Cover heading', '#case .prayer [data-field="coverLabel"]', 'invite.coverLabel'],
      ...names('cover', 'Cover', '#pair'),
      ...when('cover', 'Cover', '#case .details'),
      ['cover-prompt', 'Clasp prompt', '#hint [data-hint]', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt]
    ]),
    ...images('opening', [['cover-ganesh', 'Cover Ganesh artwork', '#case .ganesh', cutout]]),
    ...surface('couple', [
      ['hero-invocation', 'Ganesh blessing', '#title [data-field="invocation"]', 'invite.invocation'],
      ...names('hero', 'Varmala', '#names'),
      ...when('hero', 'Varmala', '#title .details'),
      ['hero-continue', 'Scroll instruction', '#continue [data-label]', null, prompt],
      ...menu.map(([hash, label]) => ['guide-link-' + hash, 'Menu · ' + label, '#guide nav a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#restart', null, prompt]
    ]),
    ...images('couple', [
      ['hero-ganesh', 'Ganesh artwork', '#title .ganesh', cutout]
    ]),
    ...chapter('invite', 'Invitation', '#letter-title'),
    ...text('invite', [
      ['invite-greeting', 'Letter greeting', '#family .dear', 'invite.greeting'],
      ['invite-intro', 'Invitation wording', '#family .dear + p', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const row = '#family .two-families > div:' + (index ? 'last' : 'first') + '-of-type';
        return [
          ['invite-' + side, 'Letter · ' + side, row + ' h3 [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', row + ' h3 > span', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-kinship', label + ' · family label', row + ' > span', 'invite.' + side + 'Kinship'],
          ['invite-' + side + '-family', label + ' · family', row + ' > p', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#family .two-families > i', null, join],
      ['invite-signoff', 'Closing words', '#family .with-love', 'invite.signoff'],
      ['invite-note', 'Family signature', '#family .signature', 'invite.note']
    ]),
    ...chapter('date', 'Calendar', '#moon-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '#date .moon-month h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '#date .moon-month span', 'couple.date', dateInput],
      ['date-chosen', 'Wedding day', '#date .moon-chosen time', 'couple.date', dateInput],
      ['date-monogram', 'Calendar initials', '#date .moon-seal > span', null, derivedText],
      ['date-save', 'Wedding calendar label', '#date .moon-save', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#programme-title'),
    ...chapter('photos', 'Album', '#album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-photo-index="' + (position - 1) + '"]', [
      ['image', 'image', ' .mount > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Wedding colours', '#details-title'),
    ...text('details', [
      ['day-label', 'Day heading', '.wardrobe > div:first-child h3', 'details.dayLabel'],
      ['day-note', 'Day dress code', '.wardrobe > div:first-child p', 'details.dayNote'],
      ['evening-label', 'Evening heading', '.wardrobe > div:last-child h3', 'details.eveningLabel'],
      ['evening-note', 'Evening dress code', '.wardrobe > div:last-child p', 'details.eveningNote']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue heading', '#destination-title > [data-lead]', 'venue.heading'],
      ['venue-city', 'Venue city', '#destination-title > em', 'venue.city', accent],
      ['venue-name', 'Venue name', '#venue .arrive h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .arrive address', 'venue.address'],
      ['venue-note', 'Arrival note', '#venue .arrive p', 'venue.note'],
      ['venue-map', 'Directions label', '#venue .map-link', null, prompt]
    ]),
    ...images('venue', [['venue-art', 'Venue illustration', '#palace', cutout]]),
    ...surface('rsvp', [
      ['rsvp-heading', 'Reply heading', '#reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#reply [data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#reply [data-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-greeting', 'Greeting to the couple', '#reply [data-reply-greeting]', null, derivedText],
      ['guest-name-label', 'Guest name label', '#reply-form label[for="reply-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.reply-choices label:first-child > span'],
      ['decline-label', 'Decline label', '.reply-choices label:last-child > span'],
      ['party-label', 'Party size label', '#reply-form label[for="reply-count"]'],
      ['occasion-question', 'Celebration selection prompt', '.reply-events legend'],
      ['wish-label', 'Guest blessing prompt', '#reply-form label[for="reply-message"]'],
      ['reply-mode', 'Reply notice', '#reply-form [role="status"]', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-form button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#reply-edit']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '#farewell .sign-off > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .autograph'),
      ['closing-link', 'Back to beginning label', '#farewell .return-link', null, prompt]
    ])
  ];
});

/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehendi paisley', sangeet: 'Bells', haldi: 'Flower', pheras: 'Sacred fire'
  };
  const artwork = Object.keys(jewelIcons);
  const date = '2030-04-14';
  const eve = '2030-04-13';
  const weddingTime = '16:30';
  const hotel = 'The Savoy';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: hotel
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'We’d love to have you with us as we take our seven steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Both our families'
  };
  const palette = {
    color1: '#fff0da', color2: '#eeb8ac', color3: '#c8adda', color4: '#ba8b46', color5: '#852a57'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'At dusk', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'dori', name: 'Dori', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Pull the pearls down or tap the bow to open the invitation.',
    nativeMusic: { src: 'assets/rose-jasmine.mp3', name: 'Rose and jasmine' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, greeting: 180, text: 2000,
        brideSurname: 100, groomSurname: 100, brideKinship: 100, groomKinship: 100,
        brideFamily: 240, groomFamily: 240, signoff: 180, note: 500
      },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        color1: 7, color2: 7, color3: 7, color4: 7, color5: 7
      },
      venue: { heading: 180, name: 180, address: 500, city: 180, mapsLink: 2000, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose a gold motif for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Enter a six-digit hex code for each colour.');
      }
    },
    sections: [
      { id: 'opening', target: 'trousseau', label: 'Satin bow', hint: 'Pull the pearls down or tap the bow to open the invitation.' },
      { id: 'couple', target: 'garden', label: 'Names and portrait', hint: 'Edit your names here for the cover, portrait, family invitation and farewell. Change the portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a gold motif, time and venue for each celebration.' },
      { id: 'photos', target: 'keepsakes', label: 'Little moments', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Wedding colours', hint: 'Choose five colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Change the venue artwork in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Mira', groom: 'Ishaan', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Come spend a weekend in the hills with us. We’d love your blessings as we take our seven steps together.',
        brideSurname: 'Kapoor', groomSurname: 'Malhotra',
        brideFamily: 'Anjali & Rakesh Kapoor', groomFamily: 'Nandita & Sameer Malhotra'
      },
      events: [
        event('mehendi', 'Mehendi', eve, '11:00', '150', 'Henna and lunch on the lawn'),
        event('sangeet', 'Sangeet', eve, '19:00', '180', 'Family performances, dinner and dancing'),
        event('haldi', 'Haldi', date, '09:00', '90', 'A shower of marigolds before breakfast'),
        event('pheras', 'Pheras', date, weddingTime, '150', 'Dinner follows the ceremony')
      ],
      photos: [
        { src: 'assets/henna.webp', caption: 'The first lines of mehendi', label: 'Henna patterns and an engagement ring on the bride’s hand.' },
        { src: 'assets/bangles.webp', caption: 'Bridal bangles', label: 'Lilac and gold bangles beside a pearl earring on embroidered silk.' },
        { src: 'assets/knots.webp', caption: 'Tied together', label: 'The bridal dupatta and the groom’s stole tied in a wedding knot.' }
      ],
      details: {
        ...details, dayNote: 'Florals for Mehendi and a touch of yellow for Haldi.',
        eveningNote: 'Lilac, gold or berry silk. Bring a shawl for the hill breeze.'
      },
      venue: {
        ...venue, name: hotel, city: 'Mussoorie', address: 'Library Bazaar, Gandhi Chowk, Mussoorie, Uttarakhand',
        mapsLink: 'https://www.google.com/maps/dir/?api=1&destination=Welcomhotel+The+Savoy%2C+Library+Bazaar%2C+Mussoorie%2C+Uttarakhand%2C+India',
        note: 'Please join us at the mandap by 4 pm on Sunday.'
      },
      rsvp: { ...rsvp, deadline: '2030-03-20' },
      closing: { line: 'See you in the hills.' }
    }
  };
})());

/* Repeated names share wording. Their appearance is independent on each surface. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel',
      overrides: { time: { inputType: 'time' }, venue: { label: 'Venue name' } },
      limits: {
        name: 180, date: 10, time: 5, venue: 180, address: 500,
        description: 2000, dress: 500, mapLabel: 32, calendarLabel: 32
      }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).dori = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('dori');
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const pickable = { pickPointerEvents: true };
  const surface = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const names = (key, label, selector) => [
    [key + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + ' [data-and]', null, join],
    [key + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const when = (key, label, selector) => [
    [key + '-date', label + ' · wedding date', selector + ' time', 'couple.date', dateInput],
    [key + '-city', label + ' · city', selector + ' [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const menu = [
    ['family', 'Family invitation'], ['date', 'Wedding date'], ['celebrations', 'Celebrations'],
    ['keepsakes', 'Little moments'], ['details', 'Wedding colours'], ['venue', 'Venue and directions'], ['reply', 'Guest replies'],
    ['farewell', 'Farewell']
  ];
  return [
    ...surface('opening', [
      ['cover-kicker', 'Cover heading', '#ink .prayer span', 'invite.coverLabel'],
      ...names('cover', 'Cover', '#pair'),
      ...when('cover', 'Cover', '#ink .details'),
      ['cover-prompt', 'Pearl prompt', '#cue [data-hint]', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt]
    ]),
    ...images('opening', [['cover-ganesh', 'Cover Ganesh artwork', '#ink .ganesh', cutout]]),
    ...surface('couple', [
      ['hero-invocation', 'Ganesh blessing', '#garden .blessing .prayer', 'invite.invocation'],
      ...names('hero', 'Portrait', '#names'),
      ...when('hero', 'Portrait', '#garden .blessing .details'),
      ['hero-continue', 'Scroll instruction', '#continue [data-label]', null, prompt],
      ...menu.map(([hash, label]) => ['guide-link-' + hash, 'Menu · ' + label, '#guide nav a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#restart', null, prompt]
    ]),
    ...images('couple', [
      ['hero-photo', 'Hillside portrait', '#portrait', { ...pickable, fixedFrame: true }],
      ['hero-ganesh', 'Ganesh artwork', '#garden .blessing .ganesh', cutout]
    ]),
    ...chapter('invite', 'Invitation', '#letter-title'),
    ...text('invite', [
      ['invite-greeting', 'Letter greeting', '#family .dear', 'invite.greeting'],
      ['invite-intro', 'Invitation wording', '#family .dear + p', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const row = '#family .two-families > div:' + (index ? 'last' : 'first') + '-of-type';
        return [
          ['invite-' + side, 'Letter · ' + side, row + ' h3 [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', row + ' h3 > span', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-kinship', label + ' · family label', row + ' > span', 'invite.' + side + 'Kinship'],
          ['invite-' + side + '-family', label + ' · family', row + ' > p', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#family .two-families > i', null, join],
      ['invite-signoff', 'Closing words', '#family .with-love', 'invite.signoff'],
      ['invite-note', 'Family signature', '#family .signature', 'invite.note']
    ]),
    ...chapter('date', 'Calendar', '#pearl-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '#date .pearl-month h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '#date .pearl-month span', 'couple.date', dateInput],
      ['date-chosen', 'Wedding day', '#date .pearl-chosen time', 'couple.date', dateInput],
      ['date-monogram', 'Calendar initials', '#date .pearl-seal > span', null, derivedText],
      ['date-save', 'Wedding calendar label', '#date .pearl-save', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#programme-title'),
    ...chapter('photos', 'Album', '#album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-photo-index="' + (position - 1) + '"]', [
      ['image', 'image', ' .mount > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Wedding colours', '#details-title'),
    ...text('details', [
      ['day-label', 'Day heading', '.wardrobe > div:first-child h3', 'details.dayLabel'],
      ['day-note', 'Day dress code', '.wardrobe > div:first-child p', 'details.dayNote'],
      ['evening-label', 'Evening heading', '.wardrobe > div:last-child h3', 'details.eveningLabel'],
      ['evening-note', 'Evening dress code', '.wardrobe > div:last-child p', 'details.eveningNote']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue heading', '#destination-title > [data-lead]', 'venue.heading'],
      ['venue-city', 'Venue city', '#destination-title > em', 'venue.city', accent],
      ['venue-name', 'Venue name', '#venue .arrive h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .arrive address', 'venue.address'],
      ['venue-note', 'Arrival note', '#venue .arrive p', 'venue.note'],
      ['venue-map', 'Directions label', '#venue .map-link', null, prompt]
    ]),
    ...images('venue', [['venue-art', 'Venue illustration', '#palace', cutout]]),
    ...surface('rsvp', [
      ['rsvp-heading', 'Reply heading', '#reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#reply [data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#reply [data-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-greeting', 'Greeting to the couple', '#reply [data-reply-greeting]', null, derivedText],
      ['guest-name-label', 'Guest name label', '#reply-form label[for="reply-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.reply-choices label:first-child > span'],
      ['decline-label', 'Decline label', '.reply-choices label:last-child > span'],
      ['party-label', 'Party size label', '#reply-form label[for="reply-count"]'],
      ['occasion-question', 'Celebration selection prompt', '.reply-events legend'],
      ['wish-label', 'Guest blessing prompt', '#reply-form label[for="reply-message"]'],
      ['reply-mode', 'Reply notice', '#reply-form [role="status"]', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-form button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#reply-edit']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '#farewell .sign-off > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .autograph'),
      ['closing-link', 'Back to beginning label', '#farewell .return-link', null, prompt]
    ])
  ];
});

/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehndi paisley', sangeet: 'Sangeet bells', haldi: 'Haldi flower', pheras: 'Sacred fire'
  };
  const artwork = Object.keys(jewelIcons);
  const date = '2030-11-22';
  const eve = '2030-11-21';
  const weddingTime = '17:00';
  const hotel = 'The Oberoi Udaivilas';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: hotel
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'Please join us at the mandap and bless our first steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Our families'
  };
  const palette = {
    color1: '#fff5df', color2: '#f4cb53', color3: '#ddeccc', color4: '#991946', color5: '#144d42'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'In the evening', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'jhoola', name: 'Jhoola', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint: 'Turn the kundan flower clockwise or tap it to open the doors.',
    nativeMusic: { src: 'assets/lake-song.mp3', name: 'Lake song' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, greeting: 180, text: 2000,
        brideSurname: 100, groomSurname: 100, brideKinship: 100, groomKinship: 100,
        brideFamily: 240, groomFamily: 240, signoff: 180, note: 500
      },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        color1: 7, color2: 7, color3: 7, color4: 7, color5: 7
      },
      venue: { heading: 180, name: 180, address: 500, city: 180, mapsLink: 2000, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose a motif for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Enter a six-digit hex code for each colour.');
      }
    },
    sections: [
      { id: 'opening', target: 'gate', label: 'Kundan flower', hint: 'Turn the kundan flower clockwise or tap it to open the doors.' },
      { id: 'couple', target: 'terrace', label: 'Names and portrait', hint: 'Your names appear on the doors, above the swing, in the invitation and at the end. Use Layers to change the lake backdrop or Ganesh artwork.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a motif, time and venue for each celebration.' },
      { id: 'photos', target: 'keepsakes', label: 'Little moments', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Wedding colours', hint: 'Choose five colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Change the venue artwork in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Tara', groom: 'Veer', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Join us by Lake Pichola for two days of music and laughter. We’d love your blessings as we take our pheras.',
        brideSurname: 'Mehta', groomSurname: 'Rathore',
        brideFamily: 'Leena & Anand Mehta', groomFamily: 'Asha & Dev Rathore'
      },
      events: [
        event('mehendi', 'Mehndi', eve, '11:30', '150', 'Henna and chaat in the garden'),
        event('sangeet', 'Sangeet', eve, '19:00', '180', 'Our families have a dance ready for you'),
        event('haldi', 'Haldi', date, '09:30', '90', 'Breakfast and marigold showers'),
        event('pheras', 'Pheras', date, weddingTime, '150', 'Seven steps, then dinner by the lake')
      ],
      photos: [
        { src: 'assets/alta.webp', caption: 'His name in my mehndi', label: 'The bride’s hands with intricate henna and gold bangles.' },
        { src: 'assets/gajra.webp', caption: 'Roses tucked into jasmine', label: 'A rose and jasmine garland wraps around the bride’s bun.' },
        { src: 'assets/vows.webp', caption: 'Our wedding knot', label: 'The couple’s dupatta and stole tied together beside the sacred fire.' }
      ],
      details: {
        ...palette, dayLabel: 'In the garden', eveningLabel: 'By the lake',
        dayNote: 'Think pistachio and ivory for Mehndi, marigold yellow for Haldi.',
        eveningNote: 'Wear your favourite silk in rose or jade. The lake gets breezy after sunset.'
      },
      venue: {
        ...venue, name: hotel, city: 'Udaipur', address: 'Haridasji Ki Magri, Mulla Talai, Udaipur, Rajasthan 313001',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Oberoi+Udaivilas%2C+Haridasji+Ki+Magri%2C+Udaipur%2C+Rajasthan',
        note: 'Please be at the mandap by 4.30 pm on Friday.'
      },
      rsvp: { ...rsvp, deadline: '2030-10-31' },
      closing: { line: 'Save us a dance.' }
    }
  };
})());

/* Repeated names share wording. Their appearance is independent on each surface. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel',
      overrides: { time: { inputType: 'time' }, venue: { label: 'Venue name' } },
      limits: {
        name: 180, date: 10, time: 5, venue: 180, address: 500,
        description: 2000, dress: 500, mapLabel: 32, calendarLabel: 32
      }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).jhoola = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('jhoola');
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const pickable = { pickPointerEvents: true };
  const surface = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const names = (key, label, selector) => [
    [key + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + ' [data-and]', null, join],
    [key + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const when = (key, label, selector) => [
    [key + '-date', label + ' · wedding date', selector + ' time', 'couple.date', dateInput],
    [key + '-city', label + ' · city', selector + ' [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const menu = [
    ['family', 'Family invitation'], ['date', 'Wedding date'], ['celebrations', 'Celebrations'],
    ['keepsakes', 'Little moments'], ['details', 'Wedding colours'], ['venue', 'Venue and directions'], ['reply', 'Guest replies'],
    ['farewell', 'Farewell']
  ];
  return [
    ...surface('opening', [
      ['cover-kicker', 'Cover heading', '#ink .prayer [data-field="coverLabel"]', 'invite.coverLabel'],
      ...names('cover', 'Cover', '#pair'),
      ...when('cover', 'Cover', '#ink .date'),
      ['cover-prompt', 'Flower prompt', '#cue [data-hint]', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt]
    ]),
    ...images('opening', [['cover-ganesh', 'Cover Ganesh artwork', '#ink .ganesh', cutout]]),
    ...surface('couple', [
      ['hero-invocation', 'Ganesh blessing', '#blessing [data-field="invocation"]', 'invite.invocation'],
      ...names('hero', 'Portrait', '#names'),
      ...when('hero', 'Portrait', '#blessing .date'),
      ['hero-continue', 'Scroll instruction', '#continue [data-label]', null, prompt],
      ...menu.map(([hash, label]) => ['guide-link-' + hash, 'Menu · ' + label, '#guide nav a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#restart', null, prompt]
    ]),
    ...images('couple', [
      ['hero-photo', 'Lakeside backdrop', '#lake', { ...pickable, fixedFrame: true }],
      ['hero-ganesh', 'Ganesh artwork', '#blessing .ganesh', cutout]
    ]),
    ...chapter('invite', 'Invitation', '#letter-title'),
    ...text('invite', [
      ['invite-greeting', 'Letter greeting', '#family .dear', 'invite.greeting'],
      ['invite-intro', 'Invitation wording', '#family .dear + p', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const row = '#family .two-families > div:' + (index ? 'last' : 'first') + '-of-type';
        return [
          ['invite-' + side, 'Letter · ' + side, row + ' h3 [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', row + ' h3 > span', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-kinship', label + ' · family label', row + ' > span', 'invite.' + side + 'Kinship'],
          ['invite-' + side + '-family', label + ' · family', row + ' > p', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#family .two-families > i', null, join],
      ['invite-signoff', 'Closing words', '#family .with-love', 'invite.signoff'],
      ['invite-note', 'Family signature', '#family .signature', 'invite.note']
    ]),
    ...chapter('date', 'Calendar', '#lake-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '#date .lake-month h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '#date .lake-month span', 'couple.date', dateInput],
      ['date-chosen', 'Wedding day', '#date .lake-chosen time', 'couple.date', dateInput],
      ['date-monogram', 'Calendar initials', '#date .lake-seal > span', null, derivedText],
      ['date-save', 'Wedding calendar label', '#date .lake-save', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#programme-title'),
    ...chapter('photos', 'Album', '#album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-photo-index="' + (position - 1) + '"]', [
      ['image', 'image', ' .mount > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Wedding colours', '#details-title'),
    ...text('details', [
      ['day-label', 'Day heading', '.wardrobe > div:first-child h3', 'details.dayLabel'],
      ['day-note', 'Day dress code', '.wardrobe > div:first-child p', 'details.dayNote'],
      ['evening-label', 'Evening heading', '.wardrobe > div:last-child h3', 'details.eveningLabel'],
      ['evening-note', 'Evening dress code', '.wardrobe > div:last-child p', 'details.eveningNote']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue heading', '#destination-title > [data-lead]', 'venue.heading'],
      ['venue-city', 'Venue city', '#destination-title > em', 'venue.city', accent],
      ['venue-name', 'Venue name', '#venue .arrive h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .arrive address', 'venue.address'],
      ['venue-note', 'Arrival note', '#venue .arrive p', 'venue.note'],
      ['venue-map', 'Directions label', '#venue .map-link', null, prompt]
    ]),
    ...images('venue', [['venue-art', 'Venue illustration', '.valley img#palace', cutout]]),
    ...surface('rsvp', [
      ['rsvp-heading', 'Reply heading', '#reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#reply [data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#reply [data-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-greeting', 'Greeting to the couple', '#reply [data-reply-greeting]', null, derivedText],
      ['guest-name-label', 'Guest name label', '#reply-form label[for="reply-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.reply-choices label:first-child > span'],
      ['decline-label', 'Decline label', '.reply-choices label:last-child > span'],
      ['party-label', 'Party size label', '#reply-form label[for="reply-count"]'],
      ['occasion-question', 'Celebration selection prompt', '.reply-events legend'],
      ['wish-label', 'Guest blessing prompt', '#reply-form label[for="reply-message"]'],
      ['reply-mode', 'Reply notice', '#reply-form [role="status"]', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-form button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#reply-edit']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '#farewell .sign-off > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .autograph'),
      ['closing-link', 'Back to beginning label', '#farewell .return-link', null, prompt]
    ])
  ];
});

/* The cover, guest invitation and editor share one model. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const jewelIcons = {
    mehendi: 'Mehndi paisley', sangeet: 'Sangeet bells', haldi: 'Haldi flower', pheras: 'Sacred fire'
  };
  const artwork = Object.keys(jewelIcons);
  const transitionHint = 'Swing the kaleera to either side or tap it to open your invitation.';
  const date = '2031-02-14';
  const eve = '2031-02-13';
  const weddingTime = '17:30';
  const hotel = 'Rambagh Palace';
  const event = (id, name, date, time, durationMinutes, desc = '') => ({
    id, name, artwork: id, date, time, durationMinutes, desc, venue: hotel
  });

  // New drafts keep the greeting and colours without inheriting the sample family or itinerary.
  const invite = {
    coverLabel: 'शुभ विवाह', invocation: '॥ श्री गणेशाय नमः ॥', greeting: 'Dear family and friends,',
    text: 'We’d love your company and blessings as we take our seven steps together.',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    signoff: 'With love,', note: 'Our families'
  };
  const palette = {
    color1: '#f5a782', color2: '#f9b223', color3: '#fff6df', color4: '#971a42', color5: '#126b62'
  };
  const details = { dayLabel: 'By day', eveningLabel: 'In the evening', ...palette };
  const rsvp = { heading: 'Your reply' };
  const couple = { ceremony: 'Pheras' };
  const venue = { heading: 'Meet us in' };

  return {
    id: 'kaleera', name: 'Kaleera', family: 'keepsake',
    componentModule: true,
    ui: {
      customWeddingFields: true, jewelIcons, photoLabel: 'Photo alt text',
      photoLabelPlaceholder: 'Describe the picture for guests using a screen reader'
    },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/rose-song.mp3', name: 'Rose song' },
    maxPhotos: 20,
    photoLabelLimit: 100,
    eventTimeInput: true,
    eventAddress: true,
    schema: {
      couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, ceremony: 100 },
      invite: {
        show: true, coverLabel: 80, invocation: 120, greeting: 180, text: 2000,
        brideSurname: 100, groomSurname: 100, brideKinship: 100, groomKinship: 100,
        brideFamily: 240, groomFamily: 240, signoff: 180, note: 500
      },
      details: {
        dayLabel: 80, dayNote: 500, eveningLabel: 80, eveningNote: 500,
        color1: 7, color2: 7, color3: 7, color4: 7, color5: 7
      },
      venue: { heading: 180, name: 180, address: 500, city: 180, mapsLink: 2000, note: 2000 },
      rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
      closing: { line: 500 }
    },
    lists: {
      events: {
        max: 12, key: 'event',
        fields: {
          id: 80, name: 180, artwork: 24, date: 10, time: 5, venue: 180, address: 500,
          desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4
        }
      }
    },
    validateFields(source, errors) {
      if (Array.isArray(source.events) && source.events.some(row => row?.artwork && !artwork.includes(row.artwork))) {
        errors.push('Choose a motif for each celebration.');
      }
      if (Object.keys(palette).some(key => source.details?.[key] &&
          (typeof source.details[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(source.details[key])))) {
        errors.push('Enter a six-digit hex code for each colour.');
      }
    },
    sections: [
      { id: 'opening', target: 'cover', label: 'Bridal kaleera', hint: transitionHint },
      { id: 'couple', target: 'portrait', label: 'Names and portrait', hint: 'Your names appear on the cover, portrait, family invitation and farewell. Change your portrait or Ganesh artwork in Layers.' },
      { id: 'invite', target: 'family', label: 'Family invitation', hint: 'Write your invitation and add the names of both families.' },
      { id: 'date', target: 'date', label: 'Wedding date', hint: 'Guests can save the date and time of your ceremony to their calendar.' },
      { id: 'events', target: 'celebrations', label: 'Celebrations', hint: 'Choose a motif, time and venue for each celebration.' },
      { id: 'photos', target: 'keepsakes', label: 'Our keepsakes', core: 'photos', hint: 'Add up to twenty photographs with captions and alternative text.' },
      { id: 'details', target: 'details', label: 'Wedding colours', hint: 'Choose five colours and suggest outfits for day and evening.' },
      { id: 'venue', target: 'venue', label: 'Venue and directions', hint: 'Add directions and arrival advice. Change the venue artwork in Layers.' },
      { id: 'rsvp', target: 'reply', label: 'Guest replies', hint: 'Guests can confirm their attendance after you publish.' },
      { id: 'closing', target: 'farewell', label: 'Farewell', hint: 'Write a short message above your signatures.' }
    ],
    authorDefaults: { couple, invite, details, venue, rsvp, closing: { line: 'See you soon.' } },
    defaults: {
      couple: { ...couple, bride: 'Diya', groom: 'Kunal', date, time: weddingTime, timezone: 'Asia/Kolkata' },
      invite: {
        ...invite, text: 'Come dance with us in Jaipur and bless us as we take our pheras.',
        brideSurname: 'Sharma', groomSurname: 'Kapoor',
        brideFamily: 'Neha & Rajesh Sharma', groomFamily: 'Seema & Vikram Kapoor'
      },
      events: [
        event('mehendi', 'Mehndi', eve, '11:00', '150', 'Mehndi and kachoris on the lawn'),
        event('sangeet', 'Sangeet', eve, '19:00', '180', 'The cousins open the dance floor'),
        event('haldi', 'Haldi', date, '09:30', '90', 'Wear a little yellow and come hungry'),
        event('pheras', 'Pheras', date, weddingTime, '150', 'Dinner follows the ceremony')
      ],
      photos: [
        { src: 'assets/kangan.webp', caption: 'The first chime', label: 'Gold kaleere and red bangles on the bride’s hennaed wrist.' },
        { src: 'assets/saath.webp', caption: 'Hand in hand', label: 'The couple walk hand in hand through a rose-lined palace arcade.' },
        { src: 'assets/mandap.webp', caption: 'Seven steps under the roses', label: 'A sacred fire burns under a mandap draped in roses and jasmine.' }
      ],
      details: {
        ...palette, dayLabel: 'In the sunshine', eveningLabel: 'After sunset',
        dayNote: 'Peach and ivory for Mehndi, a touch of marigold for Haldi.',
        eveningNote: 'Garnet or peacock green. Bring a shawl for a cool Jaipur evening.'
      },
      venue: {
        ...venue, name: hotel, city: 'Jaipur', address: 'Bhawani Singh Road, Jaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Rambagh+Palace%2C+Bhawani+Singh+Road%2C+Jaipur%2C+Rajasthan',
        note: 'Please join us at the mandap by 5 pm on Friday.'
      },
      rsvp: { ...rsvp, deadline: '2031-01-20' },
      closing: { line: 'See you in the Pink City.' }
    }
  };
})());

/* Repeated names share wording. Their appearance is independent on each surface. */
(function (root, create) {
  const presentation = {
    family: 'keepsakes', create,
    events: {
      order: 'name date time venue address description dress mapLabel calendarLabel',
      overrides: { time: { inputType: 'time' }, venue: { label: 'Venue name' } },
      limits: {
        name: 180, date: 10, time: 5, venue: 180, address: 500,
        description: 2000, dress: 500, mapLabel: 32, calendarLabel: 32
      }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null)).kaleera = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, collection, nameInput, dateInput, derivedText }) {
  const native = nativeText('kaleera');
  const text = (section, rows) => native(section, rows).map(slot =>
    slot.nativeText ? slot : { maxLength: 80, ...slot });
  const pickable = { pickPointerEvents: true };
  const surface = (section, rows) => text(section, rows).map(slot => ({ ...slot, ...pickable }));
  const prompt = { maxLength: 32 };
  const join = { colorRole: 'accent', maxLength: 12 };
  const accent = { colorRole: 'accent' };
  const cutout = { ...pickable, preserveTransparency: true, fixedFrame: true };
  const names = (key, label, selector) => [
    [key + '-bride', label + ' · bride', selector + ' [data-bride]', 'couple.bride', nameInput],
    [key + '-join', label + ' · joining symbol', selector + ' [data-and]', null, join],
    [key + '-groom', label + ' · groom', selector + ' [data-groom]', 'couple.groom', nameInput]
  ];
  const when = (key, label, selector) => [
    [key + '-date', label + ' · wedding date', selector + ' time', 'couple.date', dateInput],
    [key + '-city', label + ' · city', selector + ' [data-city]', 'venue.city']
  ];
  const chapter = (section, label, heading) => text(section, [
    [section + '-heading', label + ' · heading', heading + ' > [data-lead]'],
    [section + '-emphasis', label + ' · emphasis', heading + ' > em', null, accent]
  ]);
  const menu = [
    ['family', 'Family invitation'], ['date', 'Wedding date'], ['celebrations', 'Celebrations'],
    ['keepsakes', 'Our keepsakes'], ['details', 'Wedding colours'], ['venue', 'Venue and directions'], ['reply', 'Guest replies'],
    ['farewell', 'Farewell']
  ];
  return [
    ...surface('opening', [
      ['cover-kicker', 'Cover heading', '#letterpress [data-field="coverLabel"]', 'invite.coverLabel'],
      ...names('cover', 'Cover', '#pair'),
      ...when('cover', 'Cover', '#letterpress .when'),
      ['cover-prompt', 'Swing prompt', '#hint [data-hint]', null, prompt],
      ['cover-skip', 'Skip opening label', '#skip', null, prompt]
    ]),
    ...images('opening', [['cover-ganesh', 'Cover Ganesh artwork', '#letterpress .ganesh', cutout]]),
    ...surface('couple', [
      ['hero-invocation', 'Ganesh blessing', '#blessing [data-field="invocation"]', 'invite.invocation'],
      ...names('hero', 'Portrait', '#names'),
      ...when('hero', 'Portrait', '#blessing .when'),
      ['hero-continue', 'Scroll instruction', '#continue [data-label]', null, prompt],
      ...menu.map(([hash, label]) => ['guide-link-' + hash, 'Menu · ' + label, '#guide nav a[href="#' + hash + '"]']),
      ['guide-replay', 'Menu replay label', '#restart', null, prompt]
    ]),
    ...images('couple', [
      ['hero-photo', 'Wedding portrait', '#wedding', { ...pickable, fixedFrame: true }],
      ['hero-ganesh', 'Ganesh artwork', '#blessing .ganesh', cutout]
    ]),
    ...chapter('invite', 'Invitation', '#letter-title'),
    ...text('invite', [
      ['invite-greeting', 'Letter greeting', '#family .dear', 'invite.greeting'],
      ['invite-intro', 'Invitation wording', '#family .dear + p', 'invite.text'],
      ...['bride', 'groom'].flatMap((side, index) => {
        const label = index ? 'Groom' : 'Bride';
        const row = '#family .two-families > div:' + (index ? 'last' : 'first') + '-of-type';
        return [
          ['invite-' + side, 'Letter · ' + side, row + ' h3 [data-' + side + ']', 'couple.' + side, nameInput],
          ['invite-' + side + '-surname', label + ' · surname', row + ' h3 > span', 'invite.' + side + 'Surname'],
          ['invite-' + side + '-kinship', label + ' · family label', row + ' > span', 'invite.' + side + 'Kinship'],
          ['invite-' + side + '-family', label + ' · family', row + ' > p', 'invite.' + side + 'Family']
        ];
      }),
      ['invite-join', 'Letter · joining symbol', '#family .two-families > i', null, join],
      ['invite-signoff', 'Closing words', '#family .with-love', 'invite.signoff'],
      ['invite-note', 'Family signature', '#family .signature', 'invite.note']
    ]),
    ...chapter('date', 'Calendar', '#date-title'),
    ...text('date', [
      ['date-month', 'Wedding month', '#date .calendar-month h3', 'couple.date', dateInput],
      ['date-year', 'Wedding year', '#date .calendar-month span', 'couple.date', dateInput],
      ['date-chosen', 'Wedding day', '#date .calendar-chosen time', 'couple.date', dateInput],
      ['date-monogram', 'Calendar initials', '#date .calendar-seal > span', null, derivedText],
      ['date-save', 'Wedding calendar label', '#date .calendar-save', null, prompt]
    ]),
    ...chapter('events', 'Celebrations', '#programme-title'),
    ...chapter('photos', 'Album', '#album-title'),
    ...collection('photos', 'gallery-photo', 'Photograph', 20, position => '.print[data-photo-index="' + (position - 1) + '"]', [
      ['image', 'image', ' .mount > img', 'image', 'src'],
      ['caption', 'caption', ' > figcaption', 'text', 'caption']
    ], ['photos']).map(slot => ({
      ...slot, presencePath: [...slot.presencePath, 'src'], sourcePresenceOnly: true,
      ...(slot.kind === 'text' ? { nativeText: true, maxLength: 500 } : {})
    })),
    ...chapter('details', 'Wedding colours', '#details-title'),
    ...text('details', [
      ['day-label', 'Day heading', '.wardrobe > div:first-child h3', 'details.dayLabel'],
      ['day-note', 'Day dress code', '.wardrobe > div:first-child p', 'details.dayNote'],
      ['evening-label', 'Evening heading', '.wardrobe > div:last-child h3', 'details.eveningLabel'],
      ['evening-note', 'Evening dress code', '.wardrobe > div:last-child p', 'details.eveningNote']
    ]),
    ...text('venue', [
      ['venue-heading', 'Venue heading', '#destination-title > [data-lead]', 'venue.heading'],
      ['venue-city', 'Venue city', '#destination-title > em', 'venue.city', accent],
      ['venue-name', 'Venue name', '#venue .arrive h3', 'venue.name'],
      ['venue-address', 'Venue address', '#venue .arrive address', 'venue.address'],
      ['venue-note', 'Arrival note', '#venue .arrive p', 'venue.note'],
      ['venue-map', 'Directions label', '#venue .map-link', null, prompt]
    ]),
    ...images('venue', [['venue-art', 'Venue illustration', '#palace', cutout]]),
    ...surface('rsvp', [
      ['rsvp-heading', 'Reply heading', '#reply-title', 'rsvp.heading'],
      ['rsvp-note', 'Reply instructions', '#reply [data-reply-subtext]', 'rsvp.subtext'],
      ['rsvp-deadline', 'Reply deadline', '#reply [data-deadline]', 'rsvp.deadline', dateInput],
      ['rsvp-greeting', 'Greeting to the couple', '#reply [data-reply-greeting]', null, derivedText],
      ['guest-name-label', 'Guest name label', '#reply-form label[for="reply-name"]'],
      ['attendance-label', 'Attendance question', '#reply-form > fieldset > legend'],
      ['accept-label', 'Accept label', '.reply-choices label:first-child > span'],
      ['decline-label', 'Decline label', '.reply-choices label:last-child > span'],
      ['party-label', 'Party size label', '#reply-form label[for="reply-count"]'],
      ['occasion-question', 'Celebration selection prompt', '.reply-events legend'],
      ['wish-label', 'Guest blessing prompt', '#reply-form label[for="reply-message"]'],
      ['reply-mode', 'Reply notice', '#reply-form [role="status"]', null, derivedText],
      ['reply-submit', 'Reply button', '#reply-form button[type="submit"]', null, derivedText],
      ['reply-edit', 'Edit reply label', '#reply-edit']
    ]),
    ...text('closing', [
      ['closing-line', 'Closing message', '#farewell .sign-off > p:first-of-type', 'closing.line'],
      ...names('closing', 'Farewell', '#farewell .autograph'),
      ['closing-link', 'Back to beginning label', '#farewell .return-link', null, prompt]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Swipe up or tap the pearl clasp to open the jewellery case.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'The engagement of', greeting: 'Together with our families', text: 'Join us for our'
  };

  return {
    id: 'pearl-vow', name: 'Pearl Vow', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/strings.mp3', name: 'Strings' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'case', label: 'Jewellery case', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Your names appear on both the case and the card. Change the lakeside portrait in Layers.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Guests can save your engagement to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Aanya', groom: 'Kabir', date: '2027-02-14', time: '17:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Dinner to follow' },
      venue: {
        name: 'The Leela Palace', address: 'Lake Pichola, Udaipur',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Leela+Palace%2C+Udaipur'
      }
    }
  };
})());

/* Names share the same wording on the box and the card but retain independent styling. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['pearl-vow'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('pearl-vow');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const cutout = { ...artwork, preserveTransparency: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  const names = (key, label, root) => [
    [key + '-bride', label + ' · bride', root + ' .names [data-bride]', 'couple.bride', name],
    [key + '-join', label + ' · joining symbol', root + ' .names [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
    [key + '-groom', label + ' · groom', root + ' .names [data-groom]', 'couple.groom', name]
  ];

  return [
    ...text('opening', [
      ['cover-heading', 'Cover heading', '#case [data-cover-label]', 'invite.coverLabel', { maxLength: 62 }],
      ...names('cover', 'Cover', '#case'),
      ['cover-prompt', 'Pearl prompt', '#prompt', null, action],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['case-lid', 'Jewellery case lid', '#lid-art', cutout],
      ['case-rings', 'Open case with rings', '#rings', cutout]
    ]),
    ...text('couple', [
      ['card-greeting', 'Greeting', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ...names('card', 'Engagement card', '#announcement'),
      ['card-invite', 'Invitation wording', '#announcement [data-invite]', 'invite.text', { maxLength: 62 }],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay', null, action]
    ]),
    ...images('couple', [['card-portrait', 'Lakeside portrait', '#lake', artwork]]),
    ...text('date', [
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Tap or hold the heart on the camera to print the invitation.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'Save the date', greeting: 'With our families', text: 'Join us for our'
  };

  return {
    id: 'first-frame', name: 'First Frame', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/serenade.mp3', name: 'Serenade' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Instant camera', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Your names appear on the opening and the print. Replace the engagement photo in Layers.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Your date appears on both screens. Guests can save the engagement to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Mira', groom: 'Rohan', date: '2027-11-28', time: '18:00', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Dinner & dancing to follow' },
      venue: {
        name: 'Rambagh Palace', address: 'Jaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Rambagh+Palace%2C+Jaipur%2C+Rajasthan'
      }
    }
  };
})());

/* Names and date share values across the camera and the print, with independent styling. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['first-frame'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('first-frame');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const cutout = { ...artwork, preserveTransparency: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  const names = (key, label, root) => [
    [key + '-bride', label + ' · bride', root + ' .names [data-bride]', 'couple.bride', name],
    [key + '-join', label + ' · joining symbol', root + ' .names [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
    [key + '-groom', label + ' · groom', root + ' .names [data-groom]', 'couple.groom', name]
  ];

  return [
    ...text('opening', [
      ['cover-heading', 'Cover heading', '#opening [data-cover-label]', 'invite.coverLabel', { maxLength: 62 }],
      ...names('cover', 'Cover', '#opening'),
      ['cover-date', 'Cover date', '#opening [data-date]', 'couple.date', dateInput],
      ['cover-prompt', 'Shutter prompt', '#prompt', null, action],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['camera-art', 'Instant camera', '#camera-art', cutout]
    ]),
    ...text('couple', [
      ['card-greeting', 'Greeting', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ...names('card', 'Engagement card', '#announcement'),
      ['card-invite', 'Invitation wording', '#announcement [data-invite]', 'invite.text', { maxLength: 62 }],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay', null, action]
    ]),
    ...images('couple', [['card-portrait', 'Engagement photo', '#portrait', artwork]]),
    ...text('date', [
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Tap the palace doors to enter the garden, then tap the blossoms to reveal the date.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'Save the date', greeting: '', text: ''
  };

  return {
    id: 'jasmine-fan', name: 'Jasmine Fan', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/garden-song.mp3', name: 'Garden Song' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Palace doors', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Your heading and names appear above the painted arch. Change the garden portrait in Layers.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Guests tap the blossoms to reveal the date and time, then save them to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Ira', groom: 'Vihaan', date: '2028-01-16', time: '17:00', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'An evening of music & dinner' },
      venue: {
        name: 'Bangalore Palace', address: 'Bengaluru, Karnataka',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Bangalore+Palace%2C+Bengaluru%2C+Karnataka'
      }
    }
  };
})());

/* The palace doors carry the prompt. All personal details belong to the garden card. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['jasmine-fan'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('jasmine-fan');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['fan-art', 'Palace entrance', '#fan-art', artwork],
      ['card-portrait', 'Garden portrait', '#portrait', artwork]
    ]),
    ...text('couple', [
      ['cover-heading', 'Card heading', '#announcement [data-cover-label]', 'invite.coverLabel', { maxLength: 62 }],
      ['card-greeting', 'Greeting', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement .names [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement .names [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement .names [data-groom]', 'couple.groom', name],
      ['card-invite', 'Invitation wording', '#announcement [data-invite]', 'invite.text', { maxLength: 62 }],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
    ...text('date', [
      ['brush-prompt', 'Jasmine prompt', '#brush-label', null, action],
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Press the perfume bulb, then wipe the misted mirror to reveal the couple and their engagement date.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'Save the date', greeting: '', text: ''
  };

  return {
    id: 'rosewater', name: 'Rosewater', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/rosewater.mp3', name: 'Rosewater' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Perfume bottle', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the engagement card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Guests wipe the mist from the mirror to reveal the date and time, then save them to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Mira', groom: 'Kabir', date: '2027-11-21', time: '17:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Champagne & dinner to follow' },
      venue: {
        name: 'City Palace', address: 'Udaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=City+Palace%2C+Udaipur%2C+Rajasthan'
      }
    }
  };
})());

/* Guests press the perfume bulb before the names appear on the engagement card. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['rosewater'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('rosewater');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['vanity', 'Floral backdrop', '#vanity', artwork],
      ['card-portrait', 'Mirror portrait', '#portrait', artwork]
    ]),
    ...text('couple', [
      ['cover-heading', 'Card heading', '#announcement [data-cover-label]', 'invite.coverLabel', { maxLength: 62 }],
      ['card-greeting', 'Greeting', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement .names [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement .names [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement .names [data-groom]', 'couple.groom', name],
      ['card-invite', 'Invitation wording', '#announcement [data-invite]', 'invite.text', { maxLength: 62 }],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
    ...text('date', [
      ['brush-prompt', 'Mirror prompt', '#brush-label', null, action],
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Swipe up or tap the lantern to send it into the evening sky and reveal the engagement card.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'Save the date', greeting: '', text: ''
  };

  return {
    id: 'skywish', name: 'Skywish', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/skywish.mp3', name: 'Skywish' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Sky lantern', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the engagement card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Choose the date and local time guests can save to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Tara', groom: 'Arjun', date: '2028-02-13', time: '18:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Dinner under the stars' },
      venue: {
        name: 'Jai Mahal Palace', address: 'Jaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Jai+Mahal+Palace%2C+Jaipur%2C+Rajasthan'
      }
    }
  };
})());

/* Guests release the lantern before the names appear on the engagement card. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['skywish'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('skywish');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-wish', 'Opening wish', '#wish', null, action],
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['terrace', 'Palace terrace', '#terrace', artwork],
      ['card-portrait', 'Garden portrait', '#portrait', artwork]
    ]),
    ...text('couple', [
      ['cover-heading', 'Card heading', '#announcement [data-cover-label]', 'invite.coverLabel', { maxLength: 62 }],
      ['card-greeting', 'Greeting', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement .names [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement .names [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement .names [data-groom]', 'couple.groom', name],
      ['card-invite', 'Invitation wording', '#announcement [data-invite]', 'invite.text', { maxLength: 62 }],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
    ...text('date', [
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Tap the record to play the song and reveal your engagement card.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'Save the date', greeting: '', text: ''
  };

  return {
    id: 'serenade', name: 'Serenade', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/serenade.mp3', name: 'Serenade' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Record player', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the engagement card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Choose the date and local time guests can save to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Leela', groom: 'Dev', date: '2028-03-26', time: '16:00', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Tea, dancing & a little cake' },
      venue: {
        name: 'The Savoy', address: 'Mussoorie, Uttarakhand',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Savoy%2C+Mussoorie%2C+Uttarakhand'
      }
    }
  };
})());

/* The record has its own title. The names and engagement date belong to the card. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['serenade'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('serenade');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-title', 'Record title', '#wish', null, action],
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['deck', 'Turntable backdrop', '#deck', artwork],
      ['card-portrait', 'Couple portrait', '#portrait', artwork]
    ]),
    ...text('couple', [
      ['cover-heading', 'Card heading', '#announcement [data-cover-label]', 'invite.coverLabel', { maxLength: 62 }],
      ['card-greeting', 'Greeting', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement .names [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement .names [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement .names [data-groom]', 'couple.groom', name],
      ['card-invite', 'Invitation wording', '#announcement [data-invite]', 'invite.text', { maxLength: 62 }],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
    ...text('date', [
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Slide the strip to the right or tap it to open your engagement postcard.';
  const couple = { ceremony: 'Engagement' };
  const invite = {
    coverLabel: 'Save the date', greeting: '', text: ''
  };

  return {
    id: 'postmark', name: 'Postmark', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/postmark.mp3', name: 'Postmark' },
    fieldLabels: { 'couple.date': 'the engagement date' },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 62, greeting: 62, text: 62, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    // The shared keepsake model expects an events list. This card has one date and venue.
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Airmail envelope', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the postcard.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Choose the date and local time guests can save to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Naina', groom: 'Veer', date: '2028-11-12', time: '17:00', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Sunset drinks by the sea' },
      venue: {
        name: 'Taj Fort Aguada', address: 'Candolim, Goa',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Taj+Fort+Aguada%2C+Candolim%2C+Goa'
      }
    }
  };
})());

/* The envelope has its own wording. Keep names and the date inside the postcard. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['postmark'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('postmark');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-title', 'Envelope title', '#wish', null, action],
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['card-message', 'Postcard message', '#message', null, { maxLength: 48 }],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['linen', 'Tabletop backdrop', '#linen', artwork],
      ['card-coast', 'Postcard illustration', '#coast', artwork],
      ['card-portrait', 'Couple portrait', '#portrait', artwork]
    ]),
    ...text('couple', [
      ['cover-heading', 'Card heading', '#announcement [data-cover-label]', 'invite.coverLabel', { maxLength: 62 }],
      ['card-greeting', 'Greeting', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement .names [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement .names [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement .names [data-groom]', 'couple.groom', name],
      ['card-invite', 'Invitation wording', '#announcement [data-invite]', 'invite.text', { maxLength: 62 }],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
    ...text('date', [
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Swipe left or right on the snow globe, or tap it to reveal your engagement card.';
  const couple = { ceremony: 'Engagement' };
  const invite = { coverLabel: 'A winter wish', text: 'We’re engaged!', greeting: 'Save the date' };

  return {
    id: 'snowfall', name: 'Snowfall', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/snowfall.mp3', name: 'Snowfall' },
    fieldLabels: {
      'couple.date': 'the engagement date',
      'couple.time': 'the engagement time',
      'invite.coverLabel': 'the opening title',
      'invite.text': 'the snow globe message',
      'invite.greeting': 'the card heading',
      'invite.note': 'the short note'
    },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 32, greeting: 62, text: 48, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Snow globe', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Choose the date and local time guests can save to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Siya', groom: 'Viraj', date: '2028-12-16', time: '16:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'An evening in the snow' },
      venue: {
        name: 'The Khyber', address: 'Gulmarg, Kashmir',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Khyber%2C+Gulmarg%2C+Kashmir'
      }
    }
  };
})());

(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['snowfall'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('snowfall');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-title', 'Opening title', '#wish', 'invite.coverLabel', { maxLength: 32 }],
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['globe-message', 'Snow globe message', '#message', 'invite.text', { maxLength: 48 }],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['terrace', 'Winter backdrop', '#terrace', artwork],
      ['card-portrait', 'Couple portrait', '#portrait', artwork]
    ]),
    ...text('couple', [
      ['card-greeting', 'Card heading', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement [data-groom]', 'couple.groom', name],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
    ...text('date', [
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Swipe up on the peacock or tap it to unfold its feathers and reveal the card.';
  const couple = { ceremony: 'Engagement' };
  const invite = { coverLabel: 'A royal invitation', text: 'She said yes!', greeting: 'Save the date' };

  return {
    id: 'morbagh', name: 'Morbagh', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/morbagh.mp3', name: 'Morbagh' },
    fieldLabels: {
      'couple.date': 'the engagement date',
      'couple.time': 'the engagement time',
      'invite.coverLabel': 'the opening title',
      'invite.text': 'the fan message',
      'invite.greeting': 'the card heading',
      'invite.note': 'the short note'
    },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 32, greeting: 62, text: 48, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Peacock fan', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Choose the date and local time guests can save to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Rhea', groom: 'Aditya', date: '2029-02-11', time: '17:00', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Stay for the music & dinner' },
      venue: {
        name: 'Rambagh Palace', address: 'Jaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=Rambagh+Palace%2C+Jaipur%2C+Rajasthan'
      }
    }
  };
})());

(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['morbagh'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('morbagh');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-title', 'Opening title', '#wish', 'invite.coverLabel', { maxLength: 32 }],
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['fan-message', 'Fan message', '#message', 'invite.text', { maxLength: 48 }],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['court', 'Courtyard backdrop', '#court', artwork]
    ]),
    ...text('couple', [
      ['card-greeting', 'Card heading', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement [data-groom]', 'couple.groom', name],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
    // Guests still see the portrait when the opening is switched off.
    ...images('couple', [['card-portrait', 'Couple portrait', '#portrait', artwork]]),
    ...text('date', [
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Hold or tap the sparkler to draw a heart and reveal your card.';
  const couple = { ceremony: 'Engagement' };
  const invite = { coverLabel: 'An evening of sparks', text: 'She said yes!', greeting: 'Save the date' };

  return {
    id: 'phuljhari', name: 'Phuljhari', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/phuljhari.mp3', name: 'Phuljhari' },
    fieldLabels: {
      'couple.date': 'the engagement date',
      'couple.time': 'the engagement time',
      'invite.coverLabel': 'the opening title',
      'invite.text': 'the sparkler message',
      'invite.greeting': 'the card heading',
      'invite.note': 'the short note'
    },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 32, greeting: 62, text: 48, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Sparkler heart', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Choose the date and local time guests can save to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Ishani', groom: 'Veer', date: '2029-03-10', time: '18:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Dinner & dancing to follow' },
      venue: {
        name: 'The Leela Palace', address: 'Udaipur, Rajasthan',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Leela+Palace%2C+Udaipur%2C+Rajasthan'
      }
    }
  };
})());

(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['phuljhari'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('phuljhari');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-title', 'Opening title', '#wish', 'invite.coverLabel', { maxLength: 32 }],
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['sparkler-message', 'Sparkler message', '#message', 'invite.text', { maxLength: 48 }],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['court', 'Lake backdrop', '#court', artwork]
    ]),
    ...text('couple', [
      ['card-greeting', 'Card heading', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement [data-groom]', 'couple.groom', name],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
    // Guests still see the portrait when the opening is switched off.
    ...images('couple', [['card-portrait', 'Couple portrait', '#portrait', artwork]]),
    ...text('date', [
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, (() => {
  const transitionHint = 'Pull the pearl or tap the clasp to open the peacock jewellery box.';
  const couple = { ceremony: 'Engagement' };
  const invite = { coverLabel: 'Kudmai', text: 'An engagement invitation', greeting: 'With our families’ blessings' };

  return {
    id: 'kudmai', name: 'Kudmai', family: 'keepsake',
    componentModule: true,
    ui: { customWeddingFields: true },
    linkedLayerWording: true, liveSectionNavigation: true,
    transitionHint,
    nativeMusic: { src: 'assets/kudmai.mp3', name: 'Kudmai' },
    fieldLabels: {
      'couple.date': 'the engagement date',
      'couple.time': 'the engagement time',
      'invite.coverLabel': 'the opening title',
      'invite.text': 'the opening message',
      'invite.greeting': 'the card heading',
      'invite.note': 'the short note'
    },
    schema: {
      couple: { bride: 48, groom: 48, ceremony: 40, date: 10, time: 5, timezone: 80 },
      invite: { coverLabel: 32, greeting: 62, text: 48, note: 80 },
      venue: { name: 80, address: 128, mapsLink: 2000 }
    },
    lists: { events: { max: 0, fields: {} } },
    sections: [
      { id: 'opening', target: 'opening', label: 'Peacock jewellery box', hint: transitionHint },
      { id: 'couple', target: 'announcement', label: 'Engagement card', hint: 'Add your names and a short message to the card.' },
      { id: 'date', target: 'when', label: 'Date and time', hint: 'Choose the date and local time guests can save to their calendar.' },
      { id: 'venue', target: 'where', label: 'Venue and directions', hint: 'Add a map link to show directions on the card.' }
    ],
    authorDefaults: { couple, invite },
    defaults: {
      couple: { ...couple, bride: 'Mehar', groom: 'Arjan', date: '2029-02-11', time: '12:30', timezone: 'Asia/Kolkata' },
      invite: { ...invite, note: 'Lunch to follow' },
      venue: {
        name: 'The Baradari Palace', address: 'Patiala, Punjab',
        mapsLink: 'https://www.google.com/maps/search/?api=1&query=The+Baradari+Palace%2C+Patiala%2C+Punjab'
      }
    }
  };
})());

(function (root, create) {
  const presentation = { family: 'keepsakes', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['kudmai'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ nativeText, images, nameInput, dateInput }) {
  const native = nativeText('kudmai');
  const text = (section, rows) => native(section, rows).map(slot => ({ ...slot, pickPointerEvents: true }));
  const artwork = { pickPointerEvents: true, fixedFrame: true };
  const name = { ...nameInput, maxLength: 48 };
  const action = { maxLength: 32 };
  return [
    ...text('opening', [
      ['cover-title', 'Opening title', '#wish', 'invite.coverLabel', { maxLength: 32 }],
      ['cover-prompt', 'Opening prompt', '#prompt', null, action],
      ['cover-message', 'Opening message', '#message', 'invite.text', { maxLength: 48 }],
      ['cover-skip', 'Skip opening label', '#skip', null, action]
    ]),
    ...images('opening', [
      ['court', 'Phulkari backdrop', '#court', artwork]
    ]),
    ...text('couple', [
      ['card-greeting', 'Card heading', '#announcement [data-greeting]', 'invite.greeting', { maxLength: 62 }],
      ['card-bride', 'Engagement card · bride', '#announcement [data-bride]', 'couple.bride', name],
      ['card-join', 'Engagement card · joining symbol', '#announcement [data-and]', null, { colorRole: 'accent', maxLength: 12 }],
      ['card-groom', 'Engagement card · groom', '#announcement [data-groom]', 'couple.groom', name],
      ['card-ceremony', 'Occasion', '#announcement [data-ceremony]', 'couple.ceremony', { colorRole: 'heading', maxLength: 40 }],
      ['card-note', 'Short note', '#announcement [data-note]', 'invite.note', { maxLength: 80 }],
      ['card-replay', 'Replay opening label', '#replay [data-label]', null, action]
    ]),
    // Guests still see the portrait when the opening is switched off.
    ...images('couple', [['card-portrait', 'Couple portrait', '#portrait', artwork]]),
    ...text('date', [
      ['card-date', 'Engagement date', '#when [data-date]', 'couple.date', dateInput],
      ['card-time', 'Start time', '#when [data-time]', 'couple.time', { inputType: 'time', maxLength: 5 }],
      ['card-calendar', 'Calendar label', '#calendar [data-label]', null, action]
    ]),
    ...text('venue', [
      ['card-venue', 'Venue name', '#where [data-venue]', 'venue.name', { maxLength: 80 }],
      ['card-address', 'Address', '#where [data-address]', 'venue.address', { maxLength: 128 }],
      ['card-directions', 'Directions label', '#directions [data-label]', null, action]
    ])
  ];
});

window.EverafterTemplateBuilderAssets = Object.freeze({"haveli-dusk":"/wedding-invitations/uploads/builder-templates/Haveli%20Dusk/editor/Builder.jsx?v=95b34e6681d93d4e","royal-pichwai":"/wedding-invitations/uploads/builder-templates/Royal%20Pichwai/editor/Builder.jsx?v=8ba139e87d9a0b2b","moonlit-mehfil":"/wedding-invitations/uploads/builder-templates/Moonlit%20Mehfil/editor/Builder.jsx?v=47222090e9c04b12","vivaha":"/wedding-invitations/uploads/builder-templates/Vivaha/editor/Builder.jsx?v=b4c5cc44ebe51e29","dear-you":"/wedding-invitations/uploads/builder-templates/Dear%20You/editor/Builder.jsx?v=9bcadb9e9989c177","moti-jharokha":"/wedding-invitations/uploads/builder-templates/Moti%20Jharokha/editor/Builder.jsx?v=1843ff8d150f35c0","save-the-date":"/wedding-invitations/uploads/builder-templates/Save%20the%20Date/editor/Builder.jsx?v=ba3d4ac8f41d6d91","royal-gateway":"/wedding-invitations/uploads/builder-templates/Royal%20Gateway/editor/Builder.jsx?v=f6dc9b0a35300528","punjabi-chandni":"/wedding-invitations/uploads/builder-templates/Punjabi%20Chandni/editor/Builder.jsx?v=331fe57d992dc06c","rangrez":"/wedding-invitations/uploads/builder-templates/Rangrez/editor/Builder.jsx?v=9fad1211ab0db611","gulbagh":"/wedding-invitations/uploads/builder-templates/Gulbagh/editor/Builder.jsx?v=047eb6eb2ea7aba9","neel-chhaap":"/wedding-invitations/uploads/builder-templates/Neel%20Chhaap/editor/Builder.jsx?v=c97b73b65d494101","patang":"/wedding-invitations/uploads/builder-templates/Patang/editor/Builder.jsx?v=acb0db8f9784a20a","chiraag":"/wedding-invitations/uploads/builder-templates/Chiraag/editor/Builder.jsx?v=61b5cc8f94bb0efe","aarsi":"/wedding-invitations/uploads/builder-templates/Aarsi/editor/Builder.jsx?v=945c7a61d03e20a9","pankhi":"/wedding-invitations/uploads/builder-templates/Pankhi/editor/Builder.jsx?v=f4a0697b49d520c3","resham":"/wedding-invitations/uploads/builder-templates/Resham/editor/Builder.jsx?v=9ff6aeaa999a1e23","sarson":"/wedding-invitations/uploads/builder-templates/Sarson/editor/Builder.jsx?v=f756c246d2193597","mogra":"/wedding-invitations/uploads/builder-templates/Mogra/editor/Builder.jsx?v=3794dda2eeaaa9e7","pankhuri":"/wedding-invitations/uploads/builder-templates/Pankhuri/editor/Builder.jsx?v=9bdbd1a7349c75c0","mayur":"/wedding-invitations/uploads/builder-templates/Mayur/editor/Builder.jsx?v=8137b8e3e4de1c82","aangan":"/wedding-invitations/uploads/builder-templates/Aangan/editor/Builder.jsx?v=660e6ecbbc9ca671","padma":"/wedding-invitations/uploads/builder-templates/Padma/editor/Builder.jsx?v=cc6f62d383a76487","toran":"/wedding-invitations/uploads/builder-templates/Toran/editor/Builder.jsx?v=c243d18f9a920b3c","jaimala":"/wedding-invitations/uploads/builder-templates/Jaimala/editor/Builder.jsx?v=bb67ecf857b7fde2","dori":"/wedding-invitations/uploads/builder-templates/Dori/editor/Builder.jsx?v=d9acd300244970c3","jhoola":"/wedding-invitations/uploads/builder-templates/Jhoola/editor/Builder.jsx?v=74db53f995391df3","kaleera":"/wedding-invitations/uploads/builder-templates/Kaleera/editor/Builder.jsx?v=97091f499e867d8e","pearl-vow":"/wedding-invitations/uploads/builder-templates/Pearl%20Vow/editor/Builder.jsx?v=03b2a83452214434","first-frame":"/wedding-invitations/uploads/builder-templates/First%20Frame/editor/Builder.jsx?v=29a91800b7c8d0c6","jasmine-fan":"/wedding-invitations/uploads/builder-templates/Jasmine%20Fan/editor/Builder.jsx?v=bf2da173994305ab","rosewater":"/wedding-invitations/uploads/builder-templates/Rosewater/editor/Builder.jsx?v=f1ceeac34537b74d","skywish":"/wedding-invitations/uploads/builder-templates/Skywish/editor/Builder.jsx?v=d7a08b1ee454a9f7","serenade":"/wedding-invitations/uploads/builder-templates/Serenade/editor/Builder.jsx?v=9857282d1bbc0e98","postmark":"/wedding-invitations/uploads/builder-templates/Postmark/editor/Builder.jsx?v=948e060973bcbd05","snowfall":"/wedding-invitations/uploads/builder-templates/Snowfall/editor/Builder.jsx?v=2f91be3e1e210467","morbagh":"/wedding-invitations/uploads/builder-templates/Morbagh/editor/Builder.jsx?v=c4c297695891d995","phuljhari":"/wedding-invitations/uploads/builder-templates/Phuljhari/editor/Builder.jsx?v=584df3160df1997f","kudmai":"/wedding-invitations/uploads/builder-templates/Kudmai/editor/Builder.jsx?v=dcbf8d4c7f20d501"});