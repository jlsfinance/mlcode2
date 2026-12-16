/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'classic', create, events: {
    "order": "name category description dateLabel date venueLabel venue directionsLabel mapLabel",
    "overrides": {
      "name": {
        "sourceKey": "title"
      },
      "description": {
        "sourceKey": "subtitle"
      },
      "date": {
        "inputType": "text"
      }
    }
  } };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['vivaha'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ slots, numbered }) {
  return [
      ...slots('First page', [
        ['hero-intro', 'First page introduction', '[data-vivaha-hero-eyebrow]'],
        ['hero-subtitle', 'First page subtitle', '.vivaha-hero-subtitle'],
        ['hero-bride', 'Bride name', '.vivaha-hero-names > .vivaha-hero-name:first-child'],
        ['hero-groom', 'Groom name', '.vivaha-hero-names > .vivaha-hero-name:last-child'],
        ['hero-date', 'Date as displayed', '.vivaha-hero-date'],
        ['hero-details', 'Date and venue line', '.vivaha-hero-meta'],
        ['hero-instruction', 'Scroll cue', '.vivaha-hero-hint > span:first-child'],
        ['hero-picture', 'First page photograph', '.vivaha-hero-art img', 'image'],
      ]),
      ...slots('Story', [
        ['laptop-chapter', 'How we met introduction', '.vivaha-laptop-chapter'],
        ['laptop-title', 'How we met heading', '.vivaha-laptop-title'],
        ['laptop-introduction', 'How we met paragraph', '.vivaha-laptop-intro'],
        ['laptop-scroll', 'How we met scroll instruction', '.vivaha-laptop-scroll'],
      ]),
      { id: 'laptop-photo', section: 'Story', label: 'Laptop story portrait', selector: '#story-start img',
        kind: 'image', sourcePath: ['story', 'photos', 'groomLaptop'] },
      ...slots('Groom portrait', [
        ['groom-scene-name', 'Groom name as displayed', '#boy .vivaha-portrait-name'],
        ['groom-scene-name-hindi', 'Groom name in Devanagari', '#boy .vivaha-portrait-copy h2 > span:not(.vivaha-portrait-name)'],
        ['groom-scene-quote', 'Groom quote', '#boy .vivaha-portrait-copy > p'],
      ]),
      { id: 'groom-scene-image', section: 'Groom portrait', label: 'Groom portrait', selector: '#boy img',
        kind: 'image', sourcePath: ['story', 'photos', 'groomPortrait'] },
      ...slots('Bride portrait', [
        ['bride-scene-name', 'Bride name as displayed', '#girl .vivaha-portrait-name'],
        ['bride-scene-name-hindi', 'Bride name in Devanagari', '#girl .vivaha-portrait-copy h2 > span:not(.vivaha-portrait-name)'],
        ['bride-scene-quote', 'Bride quote', '#girl .vivaha-portrait-copy > p'],
      ]),
      { id: 'bride-scene-image', section: 'Bride portrait', label: 'Bride portrait', selector: '#girl img',
        kind: 'image', sourcePath: ['story', 'photos', 'bridePortrait'] },
      ...slots('Photographs', [
        ['album-heading', 'Photograph section heading', '[data-vivaha-photo-strip] h2'],
      ]),
      ...numbered('Photographs', 'photo-frame', 'Photo frame', 20, position =>
        '[data-vivaha-photo-strip] [data-ea-vivaha-photo="' + position + '"]', [
        ['year', 'year', ' [data-ea-photo-year]'],
        ['caption', 'caption', ' [data-ea-photo-caption]'],
        ['image', 'image', ' img', 'image'],
      ], ['story', 'photoStrip', 'frames']),
      ...slots('Scratch the date', [
        ['scratch-title', 'Scratch card heading', '[data-screen-label="04 Scratch Date"] h2'],
        ['scratch-intro', 'Scratch card introduction', '[data-vivaha-scratch-eyebrow]'],
        ['scratch-instruction', 'Scratch card instruction', '[data-vivaha-scratch-instruction]'],
      ]),
      // Retain legacy presentation keys for invitations that already saved them.
      ...[
        ['mehendi', 'Mehendi heading'],
        ['haldi', 'Haldi heading'],
        ['pheras', 'Pheras heading'],
      ].map(([eventTitleScene, label]) => ({
        id: eventTitleScene + '-heading', section: 'Celebrations', label,
        selector: '#' + eventTitleScene + ' h2', kind: 'text', eventTitleScene
      })),
      ...slots('Fireworks', [['fireworks-title', 'Fireworks heading', '[data-screen-label="06 Pull Rope"] h2']]),
      ...slots('Closing', [
        ['closing-intro', 'Closing introduction', '#rsvp > div.text-center > p:first-child'],
        ['closing-bride', 'Bride name', '#rsvp h2 > span:first-child'],
        ['closing-groom', 'Groom name', '#rsvp h2 > span:last-child'],
        ['closing-message', 'Closing invitation wording', '#rsvp p.max-w-xl'],
        ['closing-reply', 'Reply button label', '#rsvp [data-ea-rsvp] > span:first-child'],
        ['closing-blessing', 'Closing blessing', '[data-vivaha-closing-blessing]'],
      ]),
    ];
});
