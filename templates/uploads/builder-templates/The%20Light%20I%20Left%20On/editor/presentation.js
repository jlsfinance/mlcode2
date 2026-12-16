/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'cinematic', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['the-light-i-left-on'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ native, artwork, labels, wording, light }) {
  function lightAlbumPhotos() {
    return Array.from({ length: 20 }, (_, index) => {
      const label = 'Album photograph ' + (index + 1);
      const selector = attribute => '.memory-photo [' + attribute + '="' + index + '"], .static-book-page [' + attribute + '="' + index + '"]';
      return [
        { id: 'album-photo-' + index, label, section: 'album', selector: selector('data-photo'), kind: 'image',
          match: 'all', sourcePath: ['photos', index, 'src'], whenPresent: true },
        native('album', 'album-photo-caption-' + index, label + ' caption', selector('data-caption'),
          ['photos', index, 'caption'], { match: 'all', whenPresent: true }),
        native('album', 'album-photo-note-' + index, label + ' note', selector('data-memory-note'),
          ['memoryNotes', index], { match: 'all', whenPresent: true }),
      ];
    }).flat();
  }
  const lightCanvas = new Set(['openingNoteWord','albumCoverTitle','albumCoverAccent','albumCoverFooter','phoneCanvasTitle','phoneCanvasSubtitle']);
  const lightInternal = new Set(['openingText5','openingText6','phoneText24','phoneText34','dateText5']);
  function lightSelector({key}) {
    if (lightInternal.has(key) || lightCanvas.has(key)) return null;
    if (/^albumText(19|21|23)$/.test(key)) return '[data-story="' + key + '"], [data-light-word="' + key + '"]';
    if (/^(keepBeat|memory(Photo|Receipt|Flower)(Title|Body))/.test(key)) return '[data-light-word="' + key + '"]';
    return '[data-story="' + key + '"], [data-light-story="' + key + '"]';
  }
  return [
      ...wording(light, lightSelector),
      ...labels('album', [
        ['photo-tap-hint', 'Photograph note instruction', '[data-book-hint]'],
        ['book-swipe-hint', 'Album swipe instruction', '.memory-book-swipe-copy']
      ]),
      ...lightAlbumPhotos(),
      ...labels('phone', [['phone-guide', 'Phone opening instruction', '[data-pw-guide]']]),
      ...labels('keepsakes', [['key-guide', 'Instruction beside the keepsake key', '.kb-key-guide']]),
      ...labels('promises', [['promise-cover', 'Promise book cover title', '.am-promise-cover-copy > [data-promise-title]']]),
      ...['walk', 'film', 'table'].flatMap(kind => labels('plans', [
        [kind + '-invitation', 'Invitation to keep the ' + kind + ' plan', '[data-am-wish="' + kind + '"] .am-wish-invitation em'],
        [kind + '-kept', 'Saved ' + kind + ' plan label', '[data-am-wish="' + kind + '"] .am-plan-kept']
      ])),
      ...light.flatMap(section => section.fields.filter(field => lightCanvas.has(field.key)).map(field =>
        native(section.id, field.key, field.label, field.key.startsWith('album') ? '[data-book-cover-image]' : 'canvas[data-scene]',
          ['copy', field.key], { nativeSurface: true, maxLength: field.maxLength }))),
      ...[
        ['album-overline', 'Album cover overline', 'A FEW FAVOURITE THINGS'],
        ['album-volume', 'Album volume inscription', 'VOLUME ONE · STILL US'],
        ['album-collected', 'Album top inscription', 'COLLECTED WITH LOVE'],
        ['album-dedication', 'Album dedication', '']
      ].map(([id, label, defaultText]) => ({ id, label, section: 'album', kind: 'text', selector: '[data-book-cover-image]',
        nativeText: true, nativeOverride: true, nativeSurface: true, defaultText })),
      native('letter-title','personal-heading','Handwritten letter heading','#am-letter-title',['headline']),
      native('letter','personal-letter','Handwritten letter body','[data-copy="message"]',['message']),
      native('ending','farewell','Sofa farewell','.am-ending-main',['closing']),
      ...artwork('phone', [
        ['cafe-picture','First-date café photograph','.pw-cafe-hero img'],
        ['first-dish','First dish photograph','.pw-food:first-of-type img'],
        ['second-dish','Second dish photograph','.pw-food:nth-of-type(2) img'],
        ['table-sprig','Flower beside the phone','.pw-table-sprig']
      ]),
      ...artwork('date', [['static-cafe','Café photograph on the static date card','.static-date > img']]),
      ...artwork('keepsakes', [
        ['keepsake-photo-box','Keepsake box photograph','.am-box-image'],
        ['pressed-flower','Pressed flower in the box','.am-box-flower > img']
      ]),
      ...artwork('letter', [
        ['writing-desk','Writing desk photograph','.am-writing-backdrop img'],
        ['letter-flower','Flower beside the letter','.am-letter-flower']
      ]),
      ...artwork('plans', [
        ['walk-photo','Walk scene background','[data-am-world-image="walk"]'],
        ['film-photo','Film scene background','[data-am-world-image="film"]'],
        ['table-photo','Table scene background','[data-am-world-image="table"]'],
        ['film-print','Film keepsake photograph','.am-plan-print-film img'],
        ['table-print','Table keepsake photograph','.am-plan-print-table img']
      ]),
      ...artwork('ending', [
        ['sofa-dark','Sofa before the light turns on','.am-sofa-off'],
        ['sofa-lit','Sofa with the light on','.am-sofa-on'],
        ['sofa-teddy','Teddy on the sofa','.am-sofa-teddy img']
      ])
    ];
});
