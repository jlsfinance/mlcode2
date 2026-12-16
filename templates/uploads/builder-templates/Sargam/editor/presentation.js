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
