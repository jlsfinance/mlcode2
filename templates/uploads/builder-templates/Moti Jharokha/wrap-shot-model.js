const width = 390;
const height = 844;
const knotY = 420;
const columns = 42;
const rows = 84;
const fps = 24;
const finalFrame = 118;
export const wrapShotDuration = finalFrame / fps;

// The original paint stays attached to the mesh. Measured positions from the
// 24 fps reference are for the gathers and the upper and lower cloth tips in
// the 390 × 844 center crop. The corners pull away after their tips reach the rim.
const peelPoses = [
  // Frame, gather x left/right and y, top x/y/spread, bottom x/y/spread, roll.
  [  0, 194, 194, 420, 194, 386,   0, 194, 448,   0, 0   ],
  [ 51, 194, 194, 420, 194, 386,   0, 194, 448,   0, 0   ],
  [ 57, 210, 210, 420, 209, 374,   0, 211, 456,   0, 0   ],
  [ 60, 204, 222, 420, 210, 350,   0, 212, 466,   0, .22 ],
  [ 64, 194, 229, 421, 207, 337,   0, 210, 485,   0, .35 ],
  [ 67, 191, 232, 421, 204, 303,   0, 209, 499,   0, .47 ],
  [ 70, 175, 242, 421, 201, 278,   0, 208, 516,   0, .66 ],
  [ 74, 157, 275, 423, 201, 228,   0, 205, 568,   0, .84 ],
  [ 78, 132, 301, 424, 196, 181,   0, 208, 623,   0, .94 ],
  [ 82, 100, 331, 425, 195, 140,   0, 199, 660,   0, 1   ],
  [ 86,  70, 360, 427, 193, 100,   0, 200, 697,   0, 1   ],
  [ 90,  33, 395, 427, 191,  57,   0, 201, 730,   0, .99 ],
  [ 94, -10, 435, 429, 190,   0,  12, 200, 762,   0, .93 ],
  [ 98, -56, 463, 430, 190,   0,  95, 200, 797,   0, .86 ],
  [102,-109, 503, 430, 191,   0, 172, 200, 842,   0, .78 ],
  [106,-162, 544, 430, 191,   0, 232, 198, 844, 122, .67 ],
  [110,-207, 591, 430, 191,   0, 288, 197, 844, 214, .55 ],
  [114,-213, 600, 430, 192,   0, 358, 197, 844, 318, .45 ],
  [finalFrame, -250, 640, 430, 192, 0, 434, 197, 844, 428, .38 ]
].map(([frame, left, right, y, topX, topY, topSpread, bottomX, bottomY, bottomSpread, roll]) =>
  ({ frame, left, right, y, topX, topY, topSpread, bottomX, bottomY, bottomSpread, roll }));

const mix = (a, b, amount) => a + (b - a) * amount;
const poseFields = ['left', 'right', 'y', 'topX', 'topY', 'topSpread', 'bottomX', 'bottomY', 'bottomSpread', 'roll'];

function poseSlope(key, field, index) {
  const previous = peelPoses[index - 1];
  const next = peelPoses[index + 1];
  if (!previous || !next) return 0;
  // Both edges arrive at the same closed seam before they start to separate.
  if (key.frame === 57 && (field === 'left' || field === 'right')) return 0;
  const beforeLength = key.frame - previous.frame;
  const afterLength = next.frame - key.frame;
  const before = (key[field] - previous[field]) / beforeLength;
  const after = (next[field] - key[field]) / afterLength;
  if (before * after <= 0) return 0;
  const beforeWeight = 2 * afterLength + beforeLength;
  const afterWeight = afterLength + 2 * beforeLength;
  return (beforeWeight + afterWeight) / (beforeWeight / before + afterWeight / after);
}

const peelSlopes = peelPoses.map((key, index) =>
  Object.fromEntries(poseFields.map(field => [field, poseSlope(key, field, index)])));

function peelPose(frame, pose, velocity) {
  const upper = peelPoses.findIndex(key => key.frame > frame);
  if (upper === 0 || upper < 0) {
    if (velocity) for (const field of poseFields) velocity[field] = 0;
    return upper === 0 ? peelPoses[0] : peelPoses[peelPoses.length - 1];
  }
  const start = peelPoses[upper - 1];
  const end = peelPoses[upper];
  const span = end.frame - start.frame;
  const amount = (frame - start.frame) / span;
  const inverse = 1 - amount;
  const progress = amount * amount * (3 - 2 * amount);
  // Shape-preserving Hermite passes through every key. A shared tangent at
  // each measured pose keeps a subframe from changing speed at that pose.
  for (const field of poseFields) {
    const startSlope = peelSlopes[upper - 1][field];
    const endSlope = peelSlopes[upper][field];
    pose[field] = mix(start[field], end[field], progress) +
      span * amount * inverse * (startSlope * inverse - endSlope * amount);
    if (velocity) {
      velocity[field] = 6 * amount * inverse * (end[field] - start[field]) / span +
        inverse * (1 - 3 * amount) * startSlope +
        amount * (3 * amount - 2) * endSlope;
    }
  }
  return pose;
}

// Frame and velocities are in native 24 fps reference-frame units.
export function sampleWrapGather(frame) {
  const velocity = {};
  const { left, right, y } = peelPose(frame, {}, velocity);
  return {
    leftX: left, rightX: right, y,
    leftVelocity: velocity.left, rightVelocity: velocity.right, yVelocity: velocity.y
  };
}

function panel(THREE, material, isLeft) {
  const rowSize = columns + 1;
  const vertexCount = rowSize * (rows + 1);
  const uv = new Float32Array(vertexCount * 2);
  const indices = [];

  for (let row = 0; row <= rows; row++) {
    const vertical = row / rows;
    const sourceY = vertical < .5 ? knotY * vertical * 2 : mix(knotY, height, vertical * 2 - 1);
    for (let column = 0; column <= columns; column++) {
      const index = row * rowSize + column;
      const across = column / columns;
      uv[index * 2] = isLeft ? across / 2 : 1 - across / 2;
      uv[index * 2 + 1] = 1 - sourceY / height;
      if (row < rows && column < columns) {
        const below = index + rowSize;
        if (isLeft) indices.push(index, index + 1, below, below, index + 1, below + 1);
        else indices.push(index, below, index + 1, below, below + 1, index + 1);
      }
    }
  }

  const position = new THREE.BufferAttribute(new Float32Array(vertexCount * 3), 3);
  position.setUsage(THREE.DynamicDrawUsage);
  const fold = new THREE.BufferAttribute(new Float32Array(vertexCount * 2), 2);
  fold.setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setAttribute('fold', fold);
  geometry.setIndex(indices);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = isLeft ? 'Left organza panel' : 'Right organza panel';
  mesh.frustumCulled = false;
  return { mesh, position, fold, geometry, isLeft };
}

function shapePanel(sheet, pose, seconds) {
  const sign = sheet.isLeft ? -1 : 1;
  const gather = sheet.isLeft ? pose.left : pose.right;
  const outer = sheet.isLeft ? Math.min(0, gather - width * .44) : Math.max(width, gather + width * .44);
  const totalGap = pose.right - pose.left;
  const tension = Math.min(1, totalGap / 95) * pose.roll;
  for (let row = 0; row <= rows; row++) {
    const rowFraction = row / rows;
    const upper = rowFraction < .5;
    const y = upper ? pose.y * rowFraction * 2 : mix(pose.y, height, rowFraction * 2 - 1);
    const tipX = upper ? pose.topX : pose.bottomX;
    const tipY = upper ? pose.topY : pose.bottomY;
    const tipSpread = upper ? pose.topSpread : pose.bottomSpread;
    const distanceFromKnot = y - pose.y;
    const distance = Math.abs(distanceFromKnot) / Math.abs(tipY - pose.y);
    // A small round at the gather and a shallow curve at the two tips keep
    // the opening soft, while the folds remain attached to the parent sheet.
    const contour = Math.max(0, 1 - (Math.hypot(distance, .035) - .035) / (Math.hypot(1, .035) - .035));
    const tipTaper = Math.min(1, contour / .038);
    const opening = Math.pow(contour, .86) * tipTaper * (2 - tipTaper);
    const flutter = Math.sin(y * .027 + sign * .65 - seconds * 3.7);
    const bow = 7.2 * tension * Math.sin(Math.PI * opening) * (.8 + .42 * flutter);
    const edge = mix(tipX + sign * tipSpread / 2, gather, opening) + sign * bow;
    const span = Math.abs(outer - edge);
    // The lifted hem is broad near the gathers and thins toward the tips.
    const hemFullness = Math.max(Math.sqrt(opening), Math.min(1, tipSpread / 270));
    const curlRadius = 15 + (22 + 3 * flutter) * hemFullness;
    const turn = pose.roll * (1.34 + .11 * flutter) * (opening + Math.min(.73, tipSpread / 245) * (1 - opening));
    const rolled = turn > .0001;
    const arcScale = rolled ? curlRadius / turn : 0;
    const sinTurn = Math.sin(turn);
    const slack = Math.min(1, totalGap / 85) * pose.roll * opening;
    const openingWidth = mix(tipSpread, totalGap, opening);

    for (let column = 0; column <= columns; column++) {
      const inward = 1 - column / columns;
      const fromHem = span * inward;
      const rollProgress = Math.min(1, fromHem / curlRadius);
      const bend = turn * (1 - rollProgress);
      const compression = rolled ? curlRadius * rollProgress - arcScale * (sinTurn - Math.sin(bend)) : 0;
      const lifted = rolled ? arcScale * (1 - Math.cos(bend)) : 0;
      const distanceFromHem = fromHem - compression * (1 - inward);
      const x = edge + sign * distanceFromHem;
      const hemPull = 4.2 * slack * Math.sin(distanceFromKnot / 56) * (1 - inward) ** 3;
      const folds = 2.7 * slack * Math.sin(y * .105 + sign * .9 + inward * 14) *
        Math.sin(Math.PI * rollProgress) * (1 - inward);
      const wrinkle = 4.1 * tension * Math.sin(Math.PI * inward) *
        Math.sin(distanceFromKnot * .038 - inward * 14 + sign * .85);
      const index = row * (columns + 1) + column;
      sheet.position.setXYZ(index, x, y + hemPull, 2 + lifted + folds + wrinkle);
      sheet.fold.setXY(index, distanceFromHem, openingWidth);
    }
  }
  sheet.position.needsUpdate = true;
  sheet.fold.needsUpdate = true;
  sheet.geometry.computeVertexNormals();
}

export function createWrapShot(THREE, material) {
  const group = new THREE.Group();
  group.name = 'Organza peel';
  const panels = [panel(THREE, material, true), panel(THREE, material, false)];
  group.add(...panels.map(sheet => sheet.mesh));
  const poseBuffer = {};

  function update(seconds) {
    group.visible = seconds < wrapShotDuration;
    if (!group.visible) return;
    const pose = peelPose(seconds * fps, poseBuffer);
    for (const sheet of panels) shapePanel(sheet, pose, seconds);
  }

  update(0);
  return { group, update };
}
