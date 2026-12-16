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
