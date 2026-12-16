// The original three-page album has two slightly different turns. Keep their
// exact curves and intervals and insert one extra hold and turn per new page.
export function initProgramme({ inline, params, signal }) {
  const root = document.documentElement;
  const album = document.getElementById('moments');
  const leaves = [...album.querySelectorAll('.rs-album-leaf')];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const still = inline || params?.has('staticPreview');
  const length = 1 + .38 * (leaves.length - 3);
  let animated = false, lastProgress;
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { const t=clamp(n); return t*t*(3-2*t); };
  album.style.setProperty('--rs-album-height', (100 + 170 * Math.max(0, length)) + 'svh');

  function displayMode() {
    animated = !album.hidden && leaves.length > 1 && !still && !reduced.matches && root.clientHeight >= 460;
    lastProgress = undefined;
    root.toggleAttribute('data-album-motion', animated);
    leaves.forEach((leaf, index) => {
      leaf.style.zIndex = animated ? String(leaves.length - index) : '';
      if (!animated) {
        leaf.style.removeProperty('--turn');
        leaf.inert = false;
      }
    });
  }

  function updateAlbum(top, height) {
    if (!animated) return;
    const box = album.getBoundingClientRect();
    const progress = clamp((top - box.top) / Math.max(1, box.height - height)) * length;
    // Scrolling through the other chapters needn't touch the album at all.
    if (progress === lastProgress) return;
    lastProgress = progress;
    let visible = 0;
    for (let i=0; i<leaves.length - 1; i++) {
      const value = ease((progress - (.18 + i * .38)) / (i === 0 ? .19 : .20));
      const turn = value.toFixed(4);
      if (leaves[i].style.getPropertyValue('--turn') !== turn) leaves[i].style.setProperty('--turn', turn);
      if (value >= 90 / 94) visible = i + 1;
    }
    // Only the top print should be clickable through a stacked album.
    leaves.forEach((leaf, index) => {
      if (leaf.inert !== (index !== visible)) leaf.inert = index !== visible;
    });
  }

  signal.addEventListener('abort', () => root.removeAttribute('data-album-motion'), { once: true });
  return { displayMode, updateAlbum };
}
