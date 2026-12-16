import { createSatinSurface } from './ribbon-satin.js';
import { referenceRibbonDuration, ribbonSourceTime } from './opening-timing.js';

(() => {
  'use strict';

  const stage = document.querySelector('#opening-stage');
  const ribbon = stage.querySelector('.ribbon');
  const canvas = ribbon.querySelector('.ribbon-mesh');
  const satinCanvas = ribbon.querySelector('.ribbon-satin');
  const bow = ribbon.querySelector('.bow-wide');
  const context = canvas.getContext('2d');
  if (!context) return;

  const columns = 24;
  const rows = 18;
  const knotX = .495;
  const knotY = .25;
  const motionStart = 1120;
  const motionEnd = 2670;
  const style = getComputedStyle(ribbon);
  const offsetX = parseFloat(style.getPropertyValue('--bow-start')) / 100;
  const offsetY = parseFloat(style.getPropertyValue('--bow-top')) / 100;
  const artWidth = parseFloat(style.getPropertyValue('--bow-span')) / 100;
  const artHeight = parseFloat(style.getPropertyValue('--bow-height')) / 100;
  const envelopeDuration = parseFloat(style.getPropertyValue('--silk-duration'));
  const ribbonDuration = parseFloat(style.getPropertyValue('--card-duration')) || referenceRibbonDuration;
  // The right tail pulls clear first. The left tail drapes, then feeds into the knot.
  // Pose columns are loop height, tail length, tail spread and outward sweep.
  const poses = [
    { time: 1120, left: [1, 1, 1, 0], right: [1, 1, 1, 0] },
    { time: 1410, left: [.49, 1.28, .77, .005], right: [1.15, .66, 1.02, .10] },
    { time: 1700, left: [.35, 1.1, .92, .012], right: [.66, .25, .91, .20] },
    { time: 1930, left: [.22, .87, .86, .013], right: [.19, .035, .78, .20] },
    { time: 2120, left: [.12, .84, .90, .017], right: [.1, .015, .65, .19] },
    { time: 2350, left: [.10, .32, .51, .007], right: [.08, .01, .55, .15] },
    { time: 2670, left: [.08, .025, .29, 0], right: [.08, .01, .45, .12] }
  ];
  const mesh = Array.from({ length: (columns + 1) * (rows + 1) }, () => [0, 0, 0]);
  const cellSize = 8;
  let visibleCells;
  let satin;
  let frameId = 0;
  let clock;
  let lastTime = -1;
  let dimensions;

  const mix = (first, second, progress) => first + (second - first) * progress;

  function ease(start, end, value) {
    const progress = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return progress * progress * (3 - 2 * progress);
  }

  function poseAt(time) {
    const next = poses.findIndex(pose => pose.time >= time);
    if (next <= 0) return poses[next === -1 ? poses.length - 1 : 0];
    const start = poses[next - 1], end = poses[next];
    const progress = (time - start.time) / (end.time - start.time);
    return {
      left: start.left.map((value, index) => mix(value, end.left[index], progress)),
      right: start.right.map((value, index) => mix(value, end.right[index], progress))
    };
  }

  function moveMesh(time, width, height) {
    const pose = poseAt(time);
    const knotShift = .023 * ease(1920, 2660, time);
    const leftTurn = ease(1140, 1930, time) * (1 - ease(2130, 2655, time));
    const rightTurn = ease(1140, 1480, time) * (1 - ease(1680, 2090, time));
    const shade = ease(1120, 1340, time);
    for (let row = 0; row <= rows; row++) {
      const v = row / rows;
      const vertical = v - knotY;
      const tailPosition = Math.max(0, vertical / (1 - knotY));
      for (let column = 0; column <= columns; column++) {
        const u = column / columns;
        const offset = u - knotX;
        const reach = Math.abs(offset) * 2;
        const side = offset < 0 ? -1 : 1;
        const [loop, length, spread, sweep] = side < 0 ? pose.left : pose.right;
        const anchor = ease(.01, .20, reach);
        const outerHold = ease(.72, 1, reach);
        const loopSection = anchor * (1 - outerHold);
        const tail = ease(.05, .26, vertical) * anchor;
        const foldedLoop = offset * (1 - .44 * (1 - loop) * loopSection);
        const trailingCloth = offset * spread + side * sweep * mix(.35, 1, reach);
        const turn = side < 0 ? leftTurn : rightTurn;
        const transverse = Math.max(-.145, Math.min(.145, offset - side * .426 * Math.pow(tailPosition, .81)));
        const angle = turn * side * (1.49 * tailPosition + .35 * Math.sin(tailPosition * Math.PI));
        const lifted = Math.sin(tailPosition * Math.PI) * turn;
        const billow = side < 0 ? 1 + .58 * lifted : 1;
        const x = knotX + mix(foldedLoop, trailingCloth, tail) + knotShift * (1 - outerHold)
          + transverse * (Math.cos(angle) * billow - 1) * tail;
        const y = knotY + vertical * mix(mix(1, loop, loopSection), length, tail)
          + .17 * transverse * Math.sin(angle) * tail - .047 * lifted * tail;
        const tailDepth = (.78 * transverse * Math.sin(angle) * artWidth * width + .034 * height * lifted) * tail;
        const loopDepth = Math.sin(reach * Math.PI) * .022 * height * loopSection * (1 - tail)
          * ease(-.01, .20, Math.abs(vertical)) * (side < 0 ? leftTurn : rightTurn);
        const point = mesh[row * (columns + 1) + column];
        point[0] = (offsetX + x * artWidth) * width;
        point[1] = (offsetY + y * artHeight) * height;
        point[2] = (tailDepth + loopDepth) * shade;
      }
    }
  }

  function drawTriangle(corners, origin, horizontal, vertical, sourceX, sourceY, cellWidth, cellHeight, feather) {
    const [a, b, c] = corners;
    const centerX = (a[0] + b[0] + c[0]) / 3;
    const centerY = (a[1] + b[1] + c[1]) / 3;
    const xx = horizontal[0] / cellWidth, xy = horizontal[1] / cellWidth;
    const yx = vertical[0] / cellHeight, yy = vertical[1] / cellHeight;
    context.save();
    context.beginPath();
    for (const point of corners) {
      const dx = point[0] - centerX, dy = point[1] - centerY;
      const expansion = 1 + feather / Math.max(1, Math.hypot(dx, dy));
      context.lineTo(centerX + dx * expansion, centerY + dy * expansion);
    }
    context.closePath();
    context.clip();
    context.setTransform(xx, xy, yx, yy, origin[0] - xx * sourceX - yx * sourceY, origin[1] - xy * sourceX - yy * sourceY);
    context.drawImage(bow, 0, 0);
    context.restore();
  }

  const difference = (a, b) => [a[0] - b[0], a[1] - b[1]];

  function sampleVisibleCells() {
    const mask = document.createElement('canvas');
    mask.width = columns * cellSize;
    mask.height = rows * cellSize;
    const pixels = mask.getContext('2d');
    pixels.drawImage(bow, 0, 0, mask.width, mask.height);
    const { data } = pixels.getImageData(0, 0, mask.width, mask.height);
    const cells = [];
    for (let y = 0; y < mask.height; y++) {
      for (let x = 0; x < mask.width; x++) {
        if (data[(y * mask.width + x) * 4 + 3] > 1) {
          const column = Math.floor(x / cellSize), row = Math.floor(y / cellSize);
          cells[row * columns + column] = [row, column];
        }
      }
    }
    visibleCells = cells.filter(Boolean);
  }

  function render(time) {
    const { width, height } = dimensions;
    moveMesh(time, width, height);
    const fade = 1 - ease(2350, 2665, time);
    if (satin?.draw(mesh, ease(1120, 1480, time))) {
      satinCanvas.style.opacity = fade;
      ribbon.dataset.satin = 'active';
      return;
    }
    delete ribbon.dataset.satin;
    const cellWidth = bow.naturalWidth / columns;
    const cellHeight = bow.naturalHeight / rows;
    context.clearRect(0, 0, width, height);
    canvas.style.opacity = fade;
    for (const [row, column] of visibleCells) {
      const first = row * (columns + 1) + column;
      const topLeft = mesh[first], topRight = mesh[first + 1];
      const bottomLeft = mesh[first + columns + 1], bottomRight = mesh[first + columns + 2];
      const x = column * cellWidth, y = row * cellHeight;
      drawTriangle([topLeft, topRight, bottomLeft], topLeft, difference(topRight, topLeft), difference(bottomLeft, topLeft), x, y, cellWidth, cellHeight, .32);
      drawTriangle([topRight, bottomRight, bottomLeft], bottomRight, difference(bottomRight, bottomLeft), difference(bottomRight, topRight), x + cellWidth, y + cellHeight, cellWidth, cellHeight, .32);
    }
  }

  function resize() {
    const resolution = Math.min(window.devicePixelRatio || 1, 1.6);
    const width = Math.max(1, Math.round(stage.clientWidth * resolution));
    const height = Math.max(1, Math.round(stage.clientHeight * resolution));
    if (dimensions?.width === width && dimensions?.height === height) return;
    canvas.width = width;
    canvas.height = height;
    satinCanvas.width = width;
    satinCanvas.height = height;
    dimensions = { width, height };
    lastTime = -1;
  }

  function tick() {
    if (stage.dataset.motiScene !== 'opening') {
      frameId = 0;
      delete ribbon.dataset.untie;
      return;
    }
    clock ||= ribbon.getAnimations().find(animation => animation.animationName === 'ribbon-clock');
    const elapsed = Number(clock?.currentTime);
    // The ribbon remains stationary until the envelope has cleared the card.
    const time = ribbonSourceTime(elapsed - envelopeDuration, ribbonDuration);
    if (stage.dataset.ribbonShot === 'ready' || stage.dataset.ribbonFrames === 'active') {
      delete ribbon.dataset.untie;
    } else if (visibleCells && time >= motionStart && time < motionEnd) {
      if (time !== lastTime) {
        render(time);
        ribbon.dataset.untie = 'pulling';
        lastTime = time;
      }
    } else if (visibleCells && time >= motionEnd) {
      if (ribbon.dataset.untie !== 'released') ribbon.dataset.untie = 'released';
    } else {
      delete ribbon.dataset.untie;
    }
    frameId = requestAnimationFrame(tick);
  }

  new ResizeObserver(resize).observe(stage);
  bow.decode().then(() => {
    sampleVisibleCells();
    satin = createSatinSurface(satinCanvas, bow, columns, rows);
  }).catch(() => {});
  resize();
  function play() {
    if (stage.dataset.motiScene === 'opening') {
      clock = null;
      lastTime = -1;
      if (!frameId) frameId = requestAnimationFrame(tick);
    }
  }
  new MutationObserver(play).observe(stage, { attributes: true, attributeFilter: ['data-moti-scene'] });
  play();
})();
