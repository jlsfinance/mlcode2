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
