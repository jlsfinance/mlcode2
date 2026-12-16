/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name date dateTime venue description mapLabel photo"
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
