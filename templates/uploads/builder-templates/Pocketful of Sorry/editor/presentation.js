/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'letters', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['pocketful-of-sorry'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, native, story, core, promises, photoLayers, openingTitle, pocketful }) {
  const omitPocketful = new Set(['openingTitle', 'pageTitle', 'celebrationStatus']);
  return [
      ...openingTitle, ...story(pocketful, omitPocketful),
      core('hero', 'headline', 'First-page headline'), core('delivery', 'message', 'Handwritten apology'),
      core('closing', 'closing', 'Closing message'), ...promises(),
      native('hero', 'recipient', 'Recipient name throughout the story', '[data-copy="to"], [data-ea-story-name="to"]', ['to']),
      native('hero', 'sender', 'Sender name throughout the story', '[data-copy="from"], [data-ea-story-name="from"]', ['from']),
      { ...native('memories', 'photo-captions', 'All filmstrip captions', '.memory-frame figcaption'), groupStyle: true },
      ...photoLayers('memories', 'Filmstrip photograph', 20, 'photos'),
      ...images('hero', [['hero-art', 'First-page background photograph', '.hero-poster']]),
      ...images('delivery', [
        ['delivery-flower', 'Delivery corner flowers', '#delivery .edge-botanical'],
        ['envelope-flower', 'Envelope flowers', '.envelope-botanical']
      ]),
      ...images('tea', [['tea-art', 'Tea scene photograph', '.tea-pour-poster']]),
      ...images('promises', [
        ['promise-flower', 'Promises corner flowers', '#little-promises .edge-botanical'],
        ['promise-time-art', 'First promise illustration', '[data-ritual-scene="0"] > img'],
        ['promise-heart-art', 'Second promise illustration', '[data-ritual-scene="1"] > img'],
        ['promise-bloom-art', 'Third promise illustration', '[data-ritual-scene="2"] > img']
      ]),
      ...images('memories', [['memory-flower', 'Filmstrip corner flowers', '#memory-section .edge-botanical']]),
      ...images('closing', [
        ['teddy-art', 'Teddy hug photograph', '.teddy-stage > img'],
        ['closing-flower-left', 'Closing flowers on the left', '.edge-closing-left'],
        ['closing-flower-right', 'Closing flowers on the right', '.edge-closing-right']
      ])
    ];
});
