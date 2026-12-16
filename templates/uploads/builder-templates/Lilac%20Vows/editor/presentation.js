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
