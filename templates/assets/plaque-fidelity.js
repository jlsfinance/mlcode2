/* Scroll-triggered painted doors over the wedding date plaque. */
(() => {
  if(!window.RoyalGatewayRuntime?.ready)return;
  const board = document.querySelector('.date-plaque');
  const panel = board?.querySelector(':scope > div');
  if (!panel || panel.querySelector('.plaque-door')) return;

  // Normalized scalloped window outline from the 320:150 plaque geometry.
  const outline = 'M0 1 L0 0.3137 A0.0164 0.0437 0 0 1 0.0087 0.2471 A0.0202 0.0539 0 0 1 0.0334 0.1905 A0.0266 0.0709 0 0 1 0.0724 0.1431 A0.0331 0.0883 0 0 1 0.1238 0.1038 A0.0390 0.1041 0 0 1 0.1856 0.0719 A0.0440 0.1175 0 0 1 0.256 0.0465 A0.0480 0.1281 0 0 1 0.3331 0.0266 A0.0509 0.1358 0 0 1 0.4151 0.0114 A0.0527 0.1406 0 0 1 0.5 0 A0.0527 0.1406 0 0 1 0.5849 0.0114 A0.0509 0.1358 0 0 1 0.6669 0.0266 A0.0480 0.1281 0 0 1 0.744 0.0465 A0.0440 0.1175 0 0 1 0.8144 0.0719 A0.0390 0.1041 0 0 1 0.8762 0.1038 A0.0331 0.0883 0 0 1 0.9276 0.1431 A0.0266 0.0709 0 0 1 0.9666 0.1905 A0.0202 0.0539 0 0 1 0.9913 0.2471 A0.0164 0.0437 0 0 1 1 0.3137 L1 1 Z';
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  const defs = document.createElementNS(svgNS, 'defs');
  const clip = document.createElementNS(svgNS, 'clipPath');
  clip.id = 'plaque-window-clip';
  clip.setAttribute('clipPathUnits', 'objectBoundingBox');
  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', outline);
  clip.append(path);
  defs.append(clip);
  svg.append(defs);
  document.body.append(svg);

  for (const side of ['left', 'right']) {
    const leaf = document.createElement('div');
    leaf.className = `plaque-door plaque-door-${side}`;
    leaf.setAttribute('aria-hidden', 'true');
    panel.append(leaf);
  }

  if (!('IntersectionObserver' in window)) {
    board.classList.add('plaque-open');
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if(entry.isIntersecting){board.classList.add('plaque-open');observer.unobserve(board);}
  }, { threshold: .6 });
  observer.observe(board);
})();
