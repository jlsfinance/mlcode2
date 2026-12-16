/* Add the separate door artwork used by the supplied Royal Gateway reference.
   The gate backdrop stays aligned with these pieces at every viewport size. */
(() => {
  if(!window.RoyalGatewayRuntime?.ready)return;
  const entrance = document.getElementById('entrance');
  const scene = entrance?.querySelector('.gateway-scene');
  if (!scene) return;

  const windowFrame = document.createElement('div');
  windowFrame.className = 'royal-door-window';
  windowFrame.setAttribute('aria-hidden', 'true');

  const opening = document.createElement('div');
  opening.className = 'royal-door-opening';
  windowFrame.append(opening);

  for (const side of ['left', 'right']) {
    const leaf = document.createElement('img');
    leaf.className = `royal-door-leaf ${side}`;
    leaf.src = `assets/reference/gate/peacock-${side}.webp`;
    leaf.setAttribute('data-ea-required-art', '');
    leaf.alt = '';
    leaf.draggable = false;
    windowFrame.append(leaf);
  }

  const seam = document.createElement('div');
  seam.className = 'royal-door-seam';
  seam.setAttribute('aria-hidden', 'true');
  scene.append(windowFrame, seam);

  const vignette = document.createElement('div');
  vignette.className = 'royal-gate-vignette';
  vignette.setAttribute('aria-hidden', 'true');
  entrance.append(vignette);

  const sparks = document.createElement('div');
  sparks.className = 'royal-gate-sparks';
  sparks.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 16; i += 1) {
    const spark = document.createElement('span');
    spark.style.setProperty('--spark-x', `${(53 * i + 7) % 100}%`);
    spark.style.setProperty('--spark-delay', `${i * 0.55}s`);
    spark.style.setProperty('--spark-time', `${7 + (i % 5) * 1.6}s`);
    sparks.append(spark);
  }
  entrance.append(sparks);
})();
