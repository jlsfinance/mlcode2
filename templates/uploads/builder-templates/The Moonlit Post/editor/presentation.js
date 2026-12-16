/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'cinematic', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['the-moonlit-post'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ native, artwork, labels, wording, moonlit }) {
  function moonlitPostcards() {
    return Array.from({ length: 20 }, (_, index) => {
      const label = 'Postcard ' + (index + 1);
      const selector = '[data-ea-postcard-source="' + index + '"]';
      const slots = [
        { id: 'postcard-image-' + index, label: label + ' photograph', section: 'photos', selector: selector + ' img',
          kind: 'image', sourcePath: ['photos', index, 'src'] },
        ...[['caption', 'caption', ' .postcard-front > span'], ['label', 'reverse heading', ' .postcard-back > small'], ['note', 'reverse message', ' .postcard-back > strong']]
          .map(([key, name, target]) => native('photos', 'postcard-' + key + '-' + index, label + ' ' + name, selector + target, ['photos', index, key]))
      ];
      return slots.map(slot => ({ ...slot, whenPresent: true }));
    }).flat();
  }
  function moonlitSelector({key}) {
    // Each postcard owns its caption, reverse label and note in the Photos chapter.
    if (/^memory(Label|Note)\d+$/.test(key) || key === 'pageTitle') return null;
    return '[data-moonlit-word="' + key + '"]';
  }
  return [
      ...labels('opening', [
        ['opening-overline', 'Postbox opening overline', '.intro > .eyebrow'],
        ['postbox-inscription', 'Postbox inscription first line', '.post-inscription > span'],
        ['postbox-heart', 'Postbox inscription second line', '.post-inscription > strong'],
        ['brass-nameplate', 'Brass nameplate wording', '.brass-label'],
        ['portrait-skip', 'Skip portrait instruction', '[data-skip]'],
        ['portrait-replay', 'Replay portrait instruction', '[data-replay]']
      ]),
      ...wording(moonlit, moonlitSelector),
      ...moonlitPostcards(),
      ...labels('hero', [['studio-name', 'Story studio name', '.story-topline > span']]),
      ...labels('letter', [
        ['spacebar', 'Typewriter spacebar label', '[data-tw-start] .tw-status'],
        ['paper-cue', 'Turn the paper instruction', '[data-tw-cue]'],
        ...['waiting', 'typing', 'finished', 'turned', 'turning'].map(state =>
          ['typewriter-' + state, 'Typewriter instruction · ' + state, '[data-tw-instruction][data-copy-state="' + state + '"]'])
      ]),
      ...labels('rose', [
        ...['waiting','writing','arriving-second','gathering','letter','complete'].map(state =>
          ['rose-hint-' + state, 'Rose instruction · ' + state, '[data-rose-status][data-copy-state="' + state + '"]']),
        ['rose-first-count','First petal counter wording', '.petal-count[data-copy-state="single"]'],
        ['rose-many-count','Petal assembly counter wording', '.petal-count[data-copy-state="many"]']
      ]),
      native('hero','main-heading','First-page headline','#story-title',['headline']),
      native('letter','personal-letter','Letter body','.tw-letter-paragraph',['message']),
      native('closing','farewell','Farewell on the bird card','[data-birds-message]',['closing']),
      ...artwork('opening', [
        ['garden','Garden backdrop','.garden'],
        ['near-rose','Foreground rose','.rose-near'],
        ['far-rose','Distant rose','.rose-far'],
        ['letterbox','Postbox artwork','.box-art, .slot-foreground','all'],
        ['clouds','Letter clouds','.cloud-bank'],
        ['brush','Portrait brush','.artist-brush img'],
        ['seal','Moon seal','.moon-tab img']
      ]),
      ...artwork('hero', [
        ['linen','Studio backdrop','.studio-ground'],
        ['fine-brush','Painting brush','.hero-fine-brush'],
        ['teddy','Teddy illustration','.teddy-body'],
        ['balloon','Teddy’s heart balloon','.teddy-love-heart']
      ]),
      ...artwork('letter', [['typewriter','Typewriter illustration','.tw-machine-art']]),
      ...artwork('promises', [['hoop','Embroidery hoop','.stitch-hoop']]),
      ...artwork('closing', [
        ['ivory-bird','Ivory paper bird','.lovebird-ivory img'],
        ['blush-bird','Blush paper bird','.lovebird-blush img']
      ])
    ];
});
