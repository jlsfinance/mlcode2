// Cut-paper hearts drift in the unprinted space around each invitation chapter.
// A bank is a loose arrangement across the two margins, positioned for a phone first.
const marginHearts = [
  ['left', 10, 12, 'near', 'rose', 11.5, .40],
  ['right', 9, 20, 'far', 'rose', 14.3, .74],
  ['left', 4, 40, 'far', 'gold', 15.6, .65],
  ['right', 7, 51, 'near', 'rose', 10.1, .28],
  ['left', 7, 68, 'middle', 'amber', 13.6, .34],
  ['right', 3, 83, 'middle', 'gold', 12.1, .92],
  ['left', 13, 93, 'far', 'rose', 16.9, .19],
];
// Drift beside the stationery, with a small accent above the printed heading.
const stationeryHearts = [
  ['left', 10, 28, 'near', 'rose', 11.5, .40],
  ...marginHearts.slice(1),
  ['right', 18, 1, 'middle', 'rose', 12.7, .33],
  ['left', 2, 25, 'near', 'amber', 14.8, .13],
  ['right', 2, 91, 'near', 'rose', 13.4, .48],
];

function makeAir(sceneIndex, bands, stationery) {
  const air = document.createElement('div');
  air.className = 'pk-heart-air';
  air.setAttribute('aria-hidden', 'true');
  const hearts = stationery ? stationeryHearts : marginHearts;
  for (let band = 0; band < bands; band++) {
    for (const [side, inset, y, depth, tone, period, phase] of hearts) {
      const heart = document.createElement('span');
      const flip = (sceneIndex + band) % 2 === 1;
      const fromRight = (side === 'right') !== flip;
      heart.className = 'pk-paper-heart';
      heart.dataset.side = fromRight ? 'right' : 'left';
      heart.dataset.depth = depth;
      heart.dataset.tone = tone;
      heart.style.setProperty('--heart-edge', inset + '%');
      heart.style.top = ((band + y / 100) / bands * 100) + '%';
      heart.style.setProperty('--wind-time', period + 's');
      const offset = (phase + sceneIndex * .143 + band * .211) % 1;
      heart.style.setProperty('--wind-start', (-offset * period).toFixed(2) + 's');
      air.append(heart);
    }
  }
  return air;
}

export function initHearts() {
  const opening = document.querySelector('.pk-sky-sheet');
  const portrait = document.getElementById('beginning');
  const chapters = document.querySelectorAll('#journey > .pg-chapter, #journey > .pg-guest-chapter');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.toggleAttribute('data-in-view', entry.isIntersecting);
    }
  });
  [opening, portrait, ...chapters].forEach((scene, index) => {
    if (!scene || scene.querySelector(':scope > .pk-heart-air')) return;
    const air = makeAir(index, scene.id === 'celebrations' ? 3 : 1, scene.matches('#invitation,#reply'));
    if (scene === opening) scene.querySelector('.pk-horizon-deck').before(air);
    else if (scene === portrait) scene.querySelector('.pk-distant-kite').before(air);
    else scene.prepend(air);
    observer.observe(air);
  });
  return () => observer.disconnect();
}
