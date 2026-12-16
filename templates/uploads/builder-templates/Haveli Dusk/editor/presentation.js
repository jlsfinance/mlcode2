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
