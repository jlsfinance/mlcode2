/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name date dateTime venue description symbol eventLabel mapLabel photo",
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
