/* Text and photo layer definitions shared by the editor and renderer. */
(function (root, create) {
  const presentation = { family: 'letters', create };
  if (typeof module === 'object' && module.exports) module.exports = presentation;
  else (root.EverafterTemplatePresentations ||= Object.create(null))['dear-you'] = presentation;
})(typeof globalThis !== 'undefined' ? globalThis : this, function ({ text, images, native }) {
  function door(id, name, selector) {
    return text('doors', [
      [id + '-eyebrow', name + ' small heading', selector + ' .door-eyebrow'],
      [id + '-label', name + ' button wording', selector + ' .door-label'],
      [id + '-note', name + ' note', selector + ' .door-sub']
    ]);
  }
  return [
      ...text('opening', [
        ['opening-title', 'Curtain invitation', '.gate-title em'],
        ['opening-eyebrow', 'Curtain introduction', '.gate-eyebrow'],
        ['opening-hint', 'Curtain gesture instruction', '.gate-sub']
      ]),
      ...text('essentials', [
        ['cover-intro', 'Cover introduction', '.cover-eyebrow'],
        ['cover-greeting', 'Cover greeting', '.cover-title-word:first-child'],
        ['cover-name', 'Name on the cover', '#coverToName'],
        ['cover-note', 'Cover note', '.cover-sub'],
        ['cover-hint', 'Scroll instruction', '.scroll-hint-label'],
        ['apart-intro', 'Days apart introduction', '.scene-stats p:nth-of-type(1)'],
        ['apart-unit', 'Days apart unit', '#statDaysApart + .paper-unit'],
        ['apart-ending', 'Days apart sentence', '.scene-stats p:nth-of-type(3)'],
        ['last-seen', 'Last meeting description', '#statLastSeen'],
        ['together-intro', 'Days together introduction', '.scene-stats p:nth-of-type(5)'],
        ['together-unit', 'Days together unit', '#statDaysTogether + .paper-unit'],
        ['together-ending', 'Days together sentence', '.scene-stats p:nth-of-type(7)'],
        ['stats-note', 'Time together closing note', '.scene-stats p:nth-of-type(8)']
      ]),
      native('essentials', 'apart-count', 'Days apart number', '#statDaysApart'),
      native('essentials', 'together-count', 'Days together number', '#statDaysTogether'),
      ...text('letter', [
        ['unfold-first', 'First line on the unfolding letter', '#unfoldFirstLine'],
        ['unfold-last', 'Second line on the unfolding letter', '.unfold-caption .caption-2'],
        ['tear-line', 'Apology line', '#tearLine'], ['tear-note', 'Apology note', '#tearSub'],
        ['reconcile-1', 'Reconciliation first line', '#reconcile1'],
        ['reconcile-2', 'Reconciliation second line', '#reconcile2'],
        ['reconcile-3', 'Reconciliation final line', '#reconcile3']
      ]),
      ...images('letter', [
        ['unfold-art', 'Unfolding letter background photograph', '#unfoldPhoto'],
        ['tear-art', 'Apology background photograph', '#tearPhoto']
      ]),
      ...text('memories', [
        ['album-kicker', 'Album introduction', '.album-kicker'],
        ['album-heading', 'Album heading', '.album-headline > span'],
        ['album-accent', 'Album heading ending', '.album-headline em']
      ]),
      { ...native('memories', 'album-captions', 'Album photo captions', '.pl-caption'), groupStyle: true },
      { ...native('memories', 'album-notes', 'Album photo notes', '.pl-note'), groupStyle: true },
      ...Array.from({ length: 20 }, (_, index) => {
        const item = '#photoLadder > [data-ea-memory-source="' + index + '"]';
        const label = 'Album photograph ' + (index + 1);
        return [
          { id: 'album-image-' + index, section: 'memories', label, selector: item + ' .pl-frame img',
            kind: 'image', whenPresent: true, sourcePath: ['memories', index, 'src'] },
          { ...native('memories', 'album-caption-' + index, label + ' caption', item + ' .pl-caption',
            ['memories', index, 'caption']), whenPresent: true },
          { ...native('memories', 'album-note-' + index, label + ' note', item + ' .pl-note',
            ['memories', index, 'note']), whenPresent: true }
        ];
      }).flat(),
      ...text('polaroids', [
        ['polaroid-intro', 'Polaroid introduction', '.polaroids-kicker'],
        ['polaroid-heading', 'Polaroid heading', '.polaroids-headline > span'],
        ['polaroid-accent', 'Polaroid heading ending', '.polaroids-headline em']
      ]),
      native('polaroids', 'polaroid-titles', 'Polaroid titles', '.polaroid-title'),
      native('polaroids', 'polaroid-fronts', 'Polaroid front notes', '.polaroid-front-sub'),
      native('polaroids', 'polaroid-backs', 'Polaroid back messages', '.polaroid-back-text'),
      ...text('scratch', [
        ['scratch-label', 'Scratch introduction', '#scratchKicker'], ['scratch-heading', 'Scratch heading', '#scratchHeadline'],
        ['scratch-reveal', 'Revealed message', '#scratchHidden'], ['scratch-note', 'Revealed note', '#scratchSubhidden'],
        ['scratch-hint', 'Scratch gesture instruction', '#scratchPrompt']
      ]),
      ...text('doors', [
        ['doors-intro', 'Choices introduction', '#doorsClosing'], ['signoff', 'Sign-off', '#doorsSignoff'],
        ['signature', 'Letter signature', '#doorsSignature'], ['postscript', 'Postscript', '#doorsPs'],
        ['replay-label', 'Replay button', '#replayButton > span']
      ]),
      ...door('time', 'First door', '#doorTime'), ...door('call', 'Second door', '#doorCall'),
      ...door('visit', 'Third door', '#doorCome')
    ];
});
