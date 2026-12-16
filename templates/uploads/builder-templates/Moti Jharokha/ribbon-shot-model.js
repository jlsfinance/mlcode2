import { sampleWrapGather } from './wrap-shot-model.js';

const framesPerSecond = 24;
const tiedPoses = [
  // Frame, then left and right loop reach, lift, fullness, and tail length, spread, fullness.
  [0, [1, 0, 1, 1, 1, 1], [1, 0, 1, 1, 1, 1]],
  [23, [1, 0, 1, 1, 1, 1], [1, 0, 1, 1, 1, 1]],
  [28, [.86, -7, .9, 1.04, .89, 1.018], [.975, 6, 1.014, .94, 1.041, 1]],
  [32, [.70, -14, .72, 1.10, .77, 1.044], [.96, 16, 1.044, .79, 1.15, 1]],
  [36, [.24, -8, .35, 1.13, .73, 1.07], [1.24, 9, .90, .53, 1.47, .91]],
  [40, [0, 0, 0, 1.08, .82, 1.05], [1.53, -4, .50, .19, 2.2, .76]],
  [44, [0, 0, 0, 1.02, .79, 1.01], [1.63, -5, 0, 0, 2.2, 0]],
  [48, [0, 0, 0, .88, .86, 1.08], [0, 0, 0, 0, 0, 0]],
  [52, [0, 0, 0, .72, .94, 1.07], [0, 0, 0, 0, 0, 0]],
  [56, [0, 0, 0, .29, .90, .95], [0, 0, 0, 0, 0, 0]],
  [58, [0, 0, 0, .15, .76, .82], [0, 0, 0, 0, 0, 0]],
  [60, [0, 0, 0, 0, .68, 0], [0, 0, 0, 0, 0, 0]]
];

const knotPoses = [
  // Frame, horizontal centre, vertical centre, and bulk.
  [0, 194, 420, 1], [48, 194, 420, 1], [52, 197, 421, .99], [54, 201, 423, .92],
  [56, 205, 425, .77], [58, 209, 425, .52], [60, 215, 423, .44], [64, 225, 421, .29],
  [67, 231, 421, .07], [68, 237, 422, 0]
];

const tiedEnds = [
  // Frame, left gather x, right gather x, and gather y.
  [0, 191, 198, 420], [48, 191, 198, 420], [52, 190, 206, 421], [56, 189, 219, 425],
  [60, 204, 222, 420]
];

const lerp = (a, b, t) => a + (b - a) * t;

function smooth(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function makePoseSampler(keys) {
  // A shared slope on both sides of every key keeps cloth velocity continuous.
  // The weighted harmonic mean stops overshoot when a part reverses or rests.
  const slopes = keys.map(([frame, ...values], i) => {
    if (i === 0 || i === keys.length - 1) return values.map(() => 0);
    const [before, ...previous] = keys[i - 1];
    const [after, ...next] = keys[i + 1];
    const leftFrames = frame - before;
    const rightFrames = after - frame;
    const leftWeight = 2 * rightFrames + leftFrames;
    const rightWeight = rightFrames + 2 * leftFrames;
    return values.map((value, field) => {
      const left = (value - previous[field]) / leftFrames;
      const right = (next[field] - value) / rightFrames;
      return left * right > 0 ? (leftWeight + rightWeight) / (leftWeight / left + rightWeight / right) : 0;
    });
  });

  return frame => {
    const next = keys.findIndex(([at]) => frame <= at);
    if (next < 0) return keys[keys.length - 1].slice(1);
    if (next === 0) return keys[0].slice(1);
    const [from, ...start] = keys[next - 1];
    const [to, ...end] = keys[next];
    const span = to - from;
    const t = (frame - from) / span;
    const firstHandle = t * (1 - t) * (1 - t) * span;
    const secondHandle = -t * t * (1 - t) * span;
    return start.map((value, i) => lerp(value, end[i], smooth(t))
      + firstHandle * slopes[next - 1][i] + secondHandle * slopes[next][i]);
  };
}

const sampleLeftBow = makePoseSampler(tiedPoses.map(([frame, left]) => [frame, ...left]));
const sampleRightBow = makePoseSampler(tiedPoses.map(([frame, , right]) => [frame, ...right]));
const sampleKnot = makePoseSampler(knotPoses);
const wrapGather = frame => {
  const { leftX, rightX, y } = sampleWrapGather(frame);
  return [leftX, rightX, y];
};
// The wrap's following pose carries the same f64 tangent through the handoff.
const sampleTiedGather = makePoseSampler([...tiedEnds, ...[64, 67].map(frame => [frame, ...wrapGather(frame)])]);

function makeSurface(THREE, material, name, lengthSteps, widthSteps) {
  const length = (lengthSteps + 1) * (widthSteps + 1);
  const positions = new Float32Array(length * 3);
  const uv = new Float32Array(length * 2);
  const indices = [];
  for (let i = 0; i <= lengthSteps; i++) {
    for (let j = 0; j <= widthSteps; j++) {
      const index = i * (widthSteps + 1) + j;
      uv[index * 2] = i / lengthSteps;
      uv[index * 2 + 1] = j / widthSteps;
      if (i < lengthSteps && j < widthSteps) {
        const next = index + widthSteps + 1;
        indices.push(index, next, index + 1, next, next + 1, index + 1);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', position);
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.frustumCulled = false;

  // Each row has a single longitudinal frame. Its vertices span the actual 3D cloth width.
  function reshape(rowAt) {
    for (let i = 0; i <= lengthSteps; i++) {
      const across = rowAt(i / lengthSteps);
      for (let j = 0; j <= widthSteps; j++) {
        const point = across(j / widthSteps - .5);
        position.setXYZ(i * (widthSteps + 1) + j, point.x, point.y, point.z);
      }
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  return { mesh, reshape };
}

function widthAt(widths, u) {
  const step = u * (widths.length - 1);
  const i = Math.min(widths.length - 2, Math.floor(step));
  const t = step - i;
  const a = widths[i], b = widths[i + 1];
  const slopeA = (b - widths[Math.max(0, i - 1)]) * .5;
  const slopeB = (widths[Math.min(widths.length - 1, i + 2)] - a) * .5;
  return Math.max(.001, lerp(a, b, smooth(t)) + t * (1 - t) * ((1 - t) * slopeA - t * slopeB));
}

function bendStrip(THREE, surface, points, widths, twist, fold, { turnSide = 0, hemAngle = 0 } = {}) {
  const centreline = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)), false, 'centripetal');
  const centre = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const across = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const point = new THREE.Vector3();

  surface.reshape(u => {
    centreline.getPoint(u, centre);
    centreline.getTangent(u, tangent);
    // Loop cloth bends around the outer turn in x/z. Its width stays aligned along the fabric grain.
    if (turnSide) across.set(0, 1, 0).addScaledVector(tangent, -tangent.y);
    else across.set(-tangent.y, tangent.x, 0);
    across.normalize().applyAxisAngle(tangent, twist(u));
    normal.crossVectors(tangent, across).normalize();
    const width = widthAt(widths, u);
    const turn = Math.pow(Math.sin(Math.PI * u), 4);
    const outwards = turnSide * width * .16 * turn;
    const hem = hemAngle * width * smooth((u - .78) / .22);
    return v => {
      const ridge = Math.exp(-Math.pow((v + .17 - .12 * u) / .19, 2));
      const trough = Math.exp(-Math.pow((v - .20 + .08 * u) / .15, 2));
      const rolledRim = Math.abs(turnSide) * turn * Math.pow(Math.abs(v * 2), 3) * .018;
      const loft = width * (fold * (.85 * ridge - .43 * trough + .44 * Math.cos(Math.PI * v)) + rolledRim);
      point.copy(centre).addScaledVector(across, width * v).addScaledVector(normal, loft);
      point.addScaledVector(tangent, hem * (v + .18 * Math.sin(Math.PI * v)));
      point.x += outwards * (1 - 4 * v * v);
      return point;
    };
  });
}

function updateBand(THREE, surface, side, end, gatherY, tautness) {
  const edge = side < 0 ? -57 : 447;
  const length = Math.abs(end - edge);
  const at = u => lerp(edge, end, u);
  surface.mesh.visible = length > 15;
  if (!surface.mesh.visible) return;
  bendStrip(THREE, surface, [
    [edge, 415 + side * 2, 3.2],
    [at(.24), lerp(415, gatherY, .24) + side * 2.4, 6.6],
    [at(.56), lerp(415, gatherY, .56) + side * 1.3, 9.8],
    [at(.84), lerp(415, gatherY, .84), 15.3],
    [end, gatherY, lerp(22.5, 12, tautness)]
  ], [lerp(43, 109, tautness), lerp(39, 88, tautness), lerp(30, 65, tautness), 29, lerp(22, 1.6, tautness)],
  u => side * (.08 + .19 * u), lerp(.063, .053, tautness));
}

function updateLoop(THREE, surface, side, knotX, knotY, [reach, lift, fullness]) {
  surface.mesh.visible = fullness > .001;
  if (!surface.mesh.visible) return;
  const left = side < 0;
  const point = (x, y, z) => [knotX + side * x * reach, knotY + y * fullness - lift * Math.min(1, x / 124), 17 + z * fullness];
  const controls = left ? [
    [7, -3, 5], [35, -15, 20], [76, -35, 28], [116, -39, 25], [141, -21, 14],
    [149, 4, 5], [114, -1, 1], [54, 2, 4], [7, 4, 2]
  ] : [
    [7, -2, 4], [39, -12, 18], [80, -29, 27], [119, -40, 28], [140, -28, 19],
    [148, 3, 5], [115, 5, 1], [51, 4, 4], [7, 3, 2]
  ];
  const widths = left ? [18, 38, 65, 84, 89, 72, 62, 40, 14] : [16, 40, 67, 82, 91, 79, 65, 43, 14];
  bendStrip(THREE, surface, controls.map(control => point(...control)), widths.map(width => width * fullness),
    u => side * (.13 + .30 * Math.sin(2.25 * Math.PI * u + (left ? .15 : .63))), .044, { turnSide: side });
}

function updateTail(THREE, surface, side, knotX, knotY, [, , , length, sideways, fullness], frame) {
  surface.mesh.visible = length * fullness > .0001;
  if (!surface.mesh.visible) return;
  const left = side < 0;
  const spread = Math.pow(length, left ? .61 : .54) * sideways;
  // The right tail threads through first. The left hangs below the knot
  // until the latter pull, then its crease climbs as the loose hem follows.
  const draw = left ? smooth((frame - 43) / 17) : smooth((frame - 24) / 20);
  const pull = Math.sin(Math.PI * draw) * smooth(length / .5);
  const tuck = smooth((draw - .29) / .71);
  const controls = left ? [
    [8, 5, 18], [27, 39, 26], [49, 100, 20], [94, 156, 13], [161, 196, 6], [205, 233, 3]
  ] : [
    [8, 6, 19], [27, 30, 25], [63, 78, 17], [112, 130, 16], [166, 186, 9], [216, 239, 2]
  ];
  const widths = left ? [21, 62, 108, 116, 83, 31] : [19, 66, 103, 109, 87, 41];
  const points = controls.map(([x, y, z], i) => {
    const u = i / (controls.length - 1);
    const drape = 4 * u * (1 - u);
    return [
      knotX + side * x * spread,
      knotY + y * length - (left ? 18 : 29) * pull * drape,
      7 + z - (left ? 10 : 15) * tuck * (1 - u) * (1 - u)
    ];
  });
  const folded = widths.map((width, i) => {
    const u = i / (widths.length - 1);
    const arriving = (1 - u) * draw;
    return width * Math.sqrt(length) * fullness * (1 - (left ? .25 : .38) * arriving);
  });
  bendStrip(THREE, surface, points, folded,
    u => side * (.13 + Math.sin(5.4 * u + (left ? .05 : .77) + draw * (left ? .92 : -1.18)) * .42), .048,
    { hemAngle: (left ? .97 : -.79) * lerp(.58, 1, length) });
}

function updateKnot(THREE, wraps, knotX, knotY, bulk) {
  wraps.forEach((surface, number) => {
    surface.mesh.visible = bulk > .001;
    if (!surface.mesh.visible) return;
    const point = new THREE.Vector3();
    const centre = (number - (wraps.length - 1) / 2) * 9.6;
    const fullness = [.76, 1.07, .95, .81][number];
    const crease = [-2, 1.2, 2.8, -1.6][number];
    surface.reshape(u => {
      const angle = u * 2 * Math.PI + .18 * number;
      const curl = Math.sin(angle);
      const over = Math.cos(angle);
      return v => {
        const packed = Math.cos(v * Math.PI) * 2.8;
        return point.set(
          knotX + (centre + v * 16.5 + curl * (3.8 + crease)) * bulk,
          knotY + (curl * (19.5 * fullness + packed) + v * (3.8 + crease) + crease) * bulk,
          lerp(17, 34, bulk) + over * (10.2 * fullness + packed) * bulk
        );
      };
    });
  });
}

export function createRibbonShot(THREE, material) {
  const group = new THREE.Group();
  group.name = 'Organza bow and tension bands';
  const left = {
    band: makeSurface(THREE, material, 'Left tension band', 32, 16),
    loop: makeSurface(THREE, material, 'Left bow loop', 48, 12),
    tail: makeSurface(THREE, material, 'Left free tail', 36, 12)
  };
  const right = {
    band: makeSurface(THREE, material, 'Right tension band', 32, 16),
    loop: makeSurface(THREE, material, 'Right bow loop', 48, 12),
    tail: makeSurface(THREE, material, 'Right free tail', 36, 12)
  };
  const wraps = Array.from({ length: 4 }, (_, i) => makeSurface(THREE, material, `Knot fold ${i + 1}`, 36, 8));
  group.add(left.band.mesh, right.band.mesh, left.loop.mesh, right.loop.mesh, left.tail.mesh, right.tail.mesh,
    ...wraps.map(surface => surface.mesh));

  function update(bridgeSeconds) {
    const frame = Math.max(0, bridgeSeconds * framesPerSecond);
    group.visible = frame < 98;
    if (!group.visible) return;
    const [knotX, knotY, bulk] = sampleKnot(frame);
    const tension = smooth((frame - 47) / 18);
    const leftPose = sampleLeftBow(frame);
    const rightPose = sampleRightBow(frame);
    const [leftEnd, rightEnd, gatherY] = frame < 64 ? sampleTiedGather(frame) : wrapGather(frame);
    updateBand(THREE, left.band, -1, leftEnd, gatherY, tension);
    updateBand(THREE, right.band, 1, rightEnd, gatherY, tension);
    updateLoop(THREE, left.loop, -1, knotX, knotY, leftPose);
    updateLoop(THREE, right.loop, 1, knotX, knotY, rightPose);
    updateTail(THREE, left.tail, -1, knotX, knotY, leftPose, frame);
    updateTail(THREE, right.tail, 1, knotX, knotY, rightPose, frame);
    updateKnot(THREE, wraps, knotX, knotY, bulk);
  }

  update(0);
  return { group, update };
}
