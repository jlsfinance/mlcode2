/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name date dateTime venue description dress dressLabel mapLabel photo"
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
