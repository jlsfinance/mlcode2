(function (root) {
  'use strict';

  // Five independent drifts keep the garden alive without a particle clock.
  // Negative phases mean the first view already has leaves at different depths.
  const leaves = [
    { x: 10, width: 29, drift: 34, duration: 19.7, delay: -6.2, turn: -32, light: .23 },
    { x: 82, width: 33, drift: -46, duration: 25.3, delay: -17.6, turn: 27, light: .20 },
    { x: 29, width: 23, drift: 29, duration: 17.9, delay: -13.4, turn: -54, light: .18 },
    { x: 67, width: 27, drift: -37, duration: 22.1, delay: -3.1, turn: 43, light: .22 },
    { x: 47, width: 21, drift: 41, duration: 27.7, delay: -11.3, turn: -17, light: .14 }
  ];
  const svgNS = 'http://www.w3.org/2000/svg';

  function create(stage) {
    if (!stage || typeof stage.append !== 'function') return null;
    const doc = stage.ownerDocument || root.document;
    const node = doc.createElement('div');
    node.className = 'lotus-falling-leaves';
    node.setAttribute('aria-hidden', 'true');
    node.setAttribute('data-leaves-active', 'false');
    node.setAttribute('inert', '');

    leaves.forEach((leaf, index) => {
      const drift = doc.createElement('span');
      drift.className = 'lotus-leaf-drift';
      const variables = {
        '--leaf-x': leaf.x + '%',
        '--leaf-width': leaf.width + 'px',
        '--leaf-drift': leaf.drift + 'px',
        '--leaf-duration': leaf.duration + 's',
        '--leaf-delay': leaf.delay + 's',
        '--leaf-turn': leaf.turn + 'deg',
        '--leaf-light': String(leaf.light),
        '--leaf-flutter': (7.3 + index * 1.13).toFixed(2) + 's'
      };
      Object.entries(variables).forEach(([key, value]) => drift.style.setProperty(key, value));

      const svg = doc.createElementNS(svgNS, 'svg');
      svg.classList.add('lotus-leaf-blade');
      svg.setAttribute('viewBox', '0 0 36 62');
      svg.setAttribute('focusable', 'false');
      const paths = [
        // A curved garden leaf, with a folded side rather than a flat icon.
        ['M29 2C10 5 2 16 5 31C7 43 16 46 20 54C25 40 35 21 29 2Z', 'lotus-leaf-body'],
        ['M29 2C23 20 16 34 20 54C14 45 7 43 5 31C2 16 10 5 29 2Z', 'lotus-leaf-fold'],
        ['M29 3C24 20 14 37 20 60M23 20L14 16M19 30L10 26M18 38L11 36M24 18L28 14M20 29L27 24M18 40L23 35', 'lotus-leaf-veins']
      ];
      paths.forEach(([d, name]) => {
        const path = doc.createElementNS(svgNS, 'path');
        path.setAttribute('d', d);
        path.setAttribute('class', name);
        svg.append(path);
      });
      drift.append(svg);
      node.append(drift);
    });
    stage.append(node);

    let destroyed = false;
    let activeState = false;
    return {
      node,
      setActive(active) {
        const next = Boolean(active);
        if (destroyed || next === activeState) return;
        activeState = next;
        node.setAttribute('data-leaves-active', next ? 'true' : 'false');
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        node.remove();
      }
    };
  }

  root.NeelanganLotusLeaves = { create };
})(window);
