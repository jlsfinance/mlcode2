/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'keepsakes', create, events: {
    "order": "name symbol eventLabel date time venue description dress dressLabel mapLabel",
    "limits": {
      "name": 100,
      "symbol": 12,
      "time": 80,
      "venue": 180,
      "description": 300,
      "dress": 120
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['royal-gateway'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, collection }) {
  // Motion splits these text runs into word and letter elements.
  const splitText = new Set([
    'date-weekday', 'date-display', 'invitation-message', 'couple-heading', 'story-heading',
    'family-heading', 'celebrations-heading', 'gallery-heading', 'venues-heading', 'reply-heading', 'contact-heading'
  ]);
  return [
      ...text('opening', [
        ['gate-heading', 'Gateway heading', '.gate-copy > p'],
        ['gate-first-name', 'First name on the gateway', '.gate-copy h1 > [data-groom]'],
        ['gate-separator', 'Gateway name separator', '.gate-copy h1 > i'],
        ['gate-second-name', 'Second name on the gateway', '.gate-copy h1 > [data-bride]'],
        ['gate-instruction', 'Gateway opening instruction', '.gate-tap > .tap-label']
      ]),
      ...text('hero', [
        ['hero-blessing', 'First-page blessing', '.hero-copy > .script'],
        ['hero-first-name', 'First name on the first page', '.hero-copy h2 > [data-groom]'],
        ['hero-separator', 'First-page name separator', '.hero-copy h2 > .ampersand'],
        ['hero-second-name', 'Second name on the first page', '.hero-copy h2 > [data-bride]'],
        ['hero-link', 'Scroll link wording', '#home .scroll-cue > span']
      ]),
      ...images('hero', [['palace-image', 'Palace hero illustration', '#home .palace-cutout']]),
      ...text('date', [
        ['date-weekday', 'Date plaque weekday display', '#invitation .date-plaque [data-weekday]'],
        ['date-display', 'Date plaque date display', '#invitation .date-plaque [data-date-long]'],
        ['date-venue', 'Date plaque venue wording', '.plaque-venue']
      ]),
      ...text('invite', [
        ['invitation-blessing', 'Invitation blessing display', '#invitation .section-heading .script'],
        ['invitation-message', 'Invitation message styling', '.invitation-message']
      ]),
      ...text('countdown', [
        ['countdown-heading', 'Countdown heading display', '.countdown > .eyebrow'],
        ['countdown-days-label', 'Countdown days label', '.countdown-items > div:nth-of-type(1) > span'],
        ['countdown-hours-label', 'Countdown hours label', '.countdown-items > div:nth-of-type(2) > span'],
        ['countdown-minutes-label', 'Countdown minutes label', '.countdown-items > div:nth-of-type(3) > span'],
        ['countdown-seconds-label', 'Countdown seconds label', '.countdown-items > div:nth-of-type(4) > span']
      ]),
      ...text('scratch', [
        ['scratch-heading', 'Scratch card heading display', '.scratch-card > h3'],
        ['scratch-instruction', 'Scratch card instruction display', '.scratch-instruction'],
        ['scratch-reveal', 'Reveal button wording', '#reveal-date'],
        ['scratch-headline', 'Revealed heading display', '.revealed-date > .script'],
        ['scratch-date', 'Revealed date display', '.revealed-date > [data-date-long]'],
        ['scratch-time', 'Revealed ceremony time', '.revealed-date [data-wedding-time]', 'couple.time', { inputType: 'time' }],
        ['scratch-note', 'Revealed closing note', '.revealed-date > .ea-scratch-note']
      ]),
      ...text('couple', [
        ['couple-eyebrow', 'Couple subtitle display', '#couple .section-heading > .script'],
        ['couple-heading', 'Couple heading display', '#couple .section-heading > h2'],
        ['couple-first-role', 'First partner label display', '.person:first-child .person-role'],
        ['couple-first-name', 'First full name display', '#couple [data-groom-full]'],
        ['couple-first-family', 'First family line display', '#groom-lineage'],
        ['couple-second-role', 'Second partner label display', '.person:last-child .person-role'],
        ['couple-second-name', 'Second full name display', '#couple [data-bride-full]'],
        ['couple-second-family', 'Second family line display', '#bride-lineage']
      ]),
      ...images('couple', [
        ['groom-portrait', 'First partner portrait', '#couple .person:first-child .portrait-photo'],
        ['bride-portrait', 'Second partner portrait', '#couple .person:last-child .portrait-photo']
      ]),
      ...text('story', [
        ['story-eyebrow', 'Story subtitle display', '#story .section-heading > .script'],
        ['story-heading', 'Story heading display', '#story .section-heading > h2']
      ]),
      ...collection('story', 'story-memory', 'Story moment', 8, position =>
        '.story-timeline > .story-row:nth-child(' + position + ')', [
        ['year', 'year', ' .story-window > span', 'text', 'year'],
        ['date', 'date', ' .story-date', 'text', 'date'],
        ['title', 'heading', ' .story-copy > h3', 'text', 'title'],
        ['description', 'text', ' .story-copy > p', 'text', 'text'],
        ['art', 'illustration', ' .story-art > img', 'image']
      ], ['story']),
      ...text('families', [
        ['family-eyebrow', 'Family subtitle display', '#families .section-heading > .script'],
        ['family-heading', 'Family heading display', '#families .section-heading > h2']
      ]),
      ...collection('families', 'family-member', 'Family member', 20, position =>
        '#families [data-ea-family-index="' + position + '"]', [
        ['name', 'name', ' .family-name', 'text', 'name'],
        ['relation', 'relationship', ' .family-ribbon > span', 'text', 'relation'],
        ['portrait', 'portrait', ' .family-portrait', 'image']
      ], ['families']),
      ...collection('families', 'family-group', 'Family group', 20, position =>
        '#families > .family-group:nth-child(' + position + ' of .family-group)', [
        ['title', 'heading', ' > .family-group-title']
      ]),
      { id: 'celebrations-eyebrow', section: 'events', label: 'Celebrations introduction', selector: '#celebrations .section-heading > .script',
        kind: 'text', editorWording: true, sourcePath: ['copy', 'eventsEyebrow'], sourceMaxLength: 240 },
      { id: 'celebrations-heading', section: 'events', label: 'Celebrations heading', selector: '#celebrations .section-heading > h2',
        kind: 'text', editorWording: true, sourcePath: ['copy', 'eventsTitle'], sourceMaxLength: 240 },
      ...text('photos', [
        ['gallery-eyebrow', 'Gallery subtitle display', '#gallery .section-heading > .script'],
        ['gallery-heading', 'Gallery heading display', '#gallery .section-heading > h2']
      ]),
      ...collection('photos', 'gallery-photo', 'Photo frame', 40, position =>
        '#gallery-track > [data-ea-royal-gallery-index="' + position + '"]', [
        ['image', 'image', ' .gallery-photo', 'image', 'src'],
        ['caption', 'caption', ' figcaption', 'text', 'caption']
      ], ['photos']).map(slot => ({ ...slot, sourceRole: 'gallery' })),
      ...text('venues', [
        ['venues-eyebrow', 'Venues subtitle display', '#venue .section-heading > .script'],
        ['venues-heading', 'Venues heading display', '#venue .section-heading > h2']
      ]),
      ...collection('venues', 'venue-card', 'Venue', 8, position =>
        '.venue-stack > .venue-card:nth-child(' + position + ')', [
        ['title', 'name', ' h3', 'text', 'name'],
        ['occasion', 'celebration', ' .venue-details > div:nth-child(1) > dd', 'text', 'celebration'],
        ['address', 'address', ' .venue-details > div:nth-child(2) > dd', 'text', 'address'],
        ['date', 'date', ' .venue-details > div:nth-child(3) > dd'],
        ['time', 'time', ' .venue-details > div:nth-child(4) > dd', 'text', 'time'],
        ['directions', 'directions link', ' a.gold-button']
      ], ['venues']),
      ...text('rsvp', [
        ['reply-eyebrow', 'Reply subtitle display', '#rsvp .section-heading > .script'],
        ['reply-heading', 'Reply heading display', '#rsvp .section-heading > h2'],
        ['reply-monogram', 'Reply seal initials', '.rsvp-card .rsvp-seal .seal-monogram'],
        ['reply-invitation', 'Reply invitation display', '.rsvp-card > h3'],
        ['reply-first-name', 'First name on the reply card', '.rsvp-names > [data-groom]'],
        ['reply-separator', 'Reply card name separator', '.rsvp-names > .ea-name-separator'],
        ['reply-second-name', 'Second name on the reply card', '.rsvp-names > [data-bride]'],
        ['reply-note', 'Reply note display', '.royal-rsvp-note']
      ]),
      ...text('wishes', [['wishes-heading', 'Wishes heading display', '.wishes-panel > h2']]),
      ...text('contacts', [
        ['contact-eyebrow', 'Contact subtitle display', '#contacts .section-heading > .script'],
        ['contact-heading', 'Contact heading display', '#contacts .section-heading > h2']
      ]),
      ...collection('contacts', 'contact', 'Contact', 8, position =>
        '.contact-grid > article:nth-child(' + position + ')', [
        ['name', 'name', ' h3', 'text', 'name'],
        ['relationship', 'relationship', ' .script', 'text', 'relation'],
        ['phone', 'phone display', ' .contact-number', 'text', 'phone'],
        ['call', 'call button', ' a[href^="tel:"]'],
        ['whatsapp', 'WhatsApp button', ' a[href^="https://wa.me/"]']
      ], ['contacts']),
      ...text('closing', [
        ['closing-message', 'Closing note styling', '.footer-copy > .script'],
        ['closing-first-name', 'First name in the closing', '.footer-copy [data-groom]'],
        ['closing-separator', 'Closing name separator', '.footer-copy .ea-name-separator'],
        ['closing-second-name', 'Second name in the closing', '.footer-copy [data-bride]'],
        ['closing-date', 'Closing date display', '.footer-date [data-date-long]'],
        ['closing-hashtag', 'Closing hashtag display', '.footer-hashtag']
      ]),
      ...images('closing', [['closing-art', 'Closing landscape', '.closing-landscape']])
    ].map(slot => splitText.has(slot.id) || /^family-member-\d+-name$/.test(slot.id)
      ? { ...slot, replaceContents: true } : slot);
});
