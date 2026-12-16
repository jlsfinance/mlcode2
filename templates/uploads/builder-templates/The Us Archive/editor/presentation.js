/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'letters', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['the-us-archive'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, native, story, core, promises, photoLayers, openingTitle, archive }) {
  const omitArchive = new Set(['openingTitle', 'pageTitle', 'chimeActionLabel', 'cameraReadyStatus',
    'cameraDevelopingStatus', 'cameraStartStatus', 'cameraTeddyStatus', 'openingFilmStatus',
    'memoryDevelopingStatus', 'memoryWaitHint', 'memoryTurnHint', 'memoryBackHint',
    'flowerProgressCount', 'jarFullName', 'memoryWhisper1', 'memoryWhisper2', 'memoryWhisper3']);
  return [
      ...openingTitle, ...story(archive, omitArchive),
      core('hero', 'headline', 'Archive first-page headline'), core('apology', 'message', 'Handwritten apology'),
      core('closing', 'closing', 'Final letter'), ...promises(),
      native('hero', 'recipient', 'Recipient name throughout the story', '[data-copy="to"], [data-ea-story-name="to"]', ['to']),
      native('hero', 'sender', 'Sender name throughout the story', '[data-copy="from"], [data-ea-story-name="from"]', ['from']),
      native('memories', 'development-hint', 'Photograph developing message', '.development-status', ['copy', 'memoryDevelopingStatus']),
      native('memories', 'turn-hint', 'Photograph turning instructions', '#photo-turn-hint'),
      { ...native('memories', 'memory-captions', 'Developing photo captions', '#developing [data-caption]'), groupStyle: true },
      ...photoLayers('memories', 'Archive photograph', 20, 'photos'),
      native('memories', 'memory-notes', 'Developing photo notes', '#developing [data-memory-note], #developing [data-memory-whisper]'),
      native('reasons', 'flower-counter', 'Opened flower counter', '.flower-progress:not([data-story])', ['copy', 'flowerProgressCount']),
      { ...native('keepsake', 'keepsake-captions', 'Keepsake photograph captions', '.reunion-section [data-caption]'), groupStyle: true },
      native('fireflies', 'jar-name', 'Firefly name dedication', '.firefly-full-name', ['copy', 'jarFullName']),
      ...images('memories', [['tray-art', 'Photograph developing tray', '.tray-art']]),
      ...images('apology', [['letter-flowers', 'Flowers beside the letter', '.words-botanical']]),
      ...images('promises', [
        ['water-art', 'Water beneath the boats', '.water-surface'], ['first-boat', 'First paper boat', '.boat-one .paper-boat'],
        ['second-boat', 'Second paper boat', '.boat-two .paper-boat']
      ]),
      ...images('reasons', [['pressed-flowers', 'Pressed flowers', '.flower-botanical']]),
      ...images('quiet', [
        ['chime-crown', 'Wind chime crown', '.chime-crown'], ['chime-heart', 'Wind chime heart', '.chime-heart'],
        ['chime-first', 'First wind chime tube', '.tube-one .chime-tube'],
        ['chime-second', 'Second wind chime tube', '.tube-two .chime-tube'],
        ['chime-third', 'Third wind chime tube', '.tube-three .chime-tube']
      ]),
      ...images('keepsake', [['shore-picture', 'Keepsake shoreline scene', '.reunion-shore > img']]),
      ...images('fireflies', [
        ['garden-night', 'Night garden backdrop', '.night-backdrop > img'],
        ['jar-glass', 'Firefly jar', '.jar-glass'], ['jar-lid', 'Firefly jar lid', '.jar-cork']
      ])
    ];
});
