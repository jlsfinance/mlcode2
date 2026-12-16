/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name date dateTime venue description dress dressLabel mapLabel photo"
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
