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
