/* The portrait supplies the still airspace. Its owner advances one clock for
   the flight, the breeze and the rest of the opening. All measures are local. */
window.createDoriGarden = function (canvas) {
  'use strict';
  const ctx = canvas.getContext('2d');
  if (!ctx) return { resize() {}, draw() {}, clear() {} };
  const { cos, sin, PI } = Math;
  const tau = 2 * PI;
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => { const a = clamp(n); return a * a * (3 - 2 * a); };
  const modest = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
  let w = 0, h = 0;
  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, modest ? 1.25 : 2, 1850 / height);
    const x = Math.round(width * scale), y = Math.round(height * scale);
    if (x !== w || y !== h) {
      canvas.width = w = x;
      canvas.height = h = y;
      ctx.lineJoin = 'round';
    }
  }
  function clear() { ctx.clearRect(0, 0, w, h); }

  // The long wisteria wing and the cupped rose turn on different axes.
  const petals = [
    new Path2D('M-1 0 Q-.53 -.15 -.24 -.51 C.34 -1.19 1.24 -.25 .89 .04 Q.95 .71 .21 .62 Q-.19 .7 -.55 .28Z'),
    new Path2D('M-.98 .08 C-.67 -.05 -.53 -.39 -.11 -.47 C.46 -.64 1.05 -.35 .94 .04 C.7 .39 .14 .38 -.19 .24 Q-.72 .22 -.98 .08')
  ];
  const folds = [
    new Path2D('M-.92 0 Q-.37 -.37 .58 -.25 Q-.23 -.15 -.92 0'),
    new Path2D('M-.95 .09 Q-.23 .14 .75 -.22 Q.16 .17 -.95 .09')
  ];
  const dyes = [
    ['#b4556b', '#f59da4', '#ffe9cd'],
    ['#724387', '#be92c7', '#fff1f7'],
    ['#c97571', '#ffc09d', '#fffdea'],
    ['#805896', '#dfacd6', '#fffbea']
  ].map(([inner, face, rim]) => {
    const pigment = ctx.createLinearGradient(-.4, .5, .65, -.45);
    pigment.addColorStop(0, inner);
    pigment.addColorStop(.61, face);
    pigment.addColorStop(1, rim);
    return pigment;
  });

  function drift(t, alpha, near) {
    const count = modest ? 19 : 25;
    for (let i = 0; i < count; i++) {
      if ((i % 3 === 0) !== near) continue;
      const q = i * 2.39996;
      const age = (t / ((near ? 10.7 : 15.3) + i % 7) + i * .618034) % 1;
      const gust = sin(.92 * t + 13 * age + q);
      const y = age * 1.12 - .06 + .011 * gust;
      if (y <= -.02 || y >= 1.02) continue;
      const edge = (i * .193 + .03) % .46;
      const x = (i % 2 ? 1 - edge : edge) + .084 * sin(8 * age + q) + .038 * gust;
      // Keep the centre clear while passing the lettering and the couple.
      const inset = Math.abs(x - .5);
      const copy = smooth((.145 - Math.abs(y - .188)) * 33) * smooth((.46 - inset) * 13);
      const faces = smooth((.098 - Math.abs(y - .59)) * 33) * smooth((.30 - inset) * 11);
      const fade = alpha * (1 - copy) * (1 - faces);
      if (fade <= .01 || x < -.04 || x > 1.04) continue;
      const roll = cos(t * (1.5 + .12 * (i % 6)) + q + .55 * gust);
      const size = w * (near ? .0188 : .0103) * (1 + .21 * sin(4 * q));
      ctx.save();
      ctx.translate(x * w, y * h);
      ctx.rotate(q + t * (i % 2 ? .74 : -.56) + .93 * gust);
      ctx.scale(size, size * (roll < 0 ? -1 : 1) * (.09 + .91 * Math.abs(roll)));
      ctx.globalAlpha = fade * (near ? .9 : .67);
      ctx.fillStyle = dyes[i % 4];
      ctx.fill(petals[i % 2]);
      ctx.fillStyle = roll > 0 ? '#fff9e4bc' : '#98406575';
      ctx.fill(folds[i % 2]);
      ctx.restore();
    }
  }

  const tail = new Path2D('M-.24 -.06 Q-.54 -.06 -.91 -.23 L-.98 -.14 Q-.98 -.09 -.96 -.08 Q-1.07 -.02 -1 .04 Q-1.04 .17 -.96 .2 L-.89 .25 Q-.64 .12 -.2 .09Z');
  const body = new Path2D('M-.59 .025 Q-.42 -.095 -.05 -.12 Q.12 -.12 .28 -.26 Q.48 -.4 .575 -.24 Q.61 -.17 .565 -.09 Q.48 -.04 .38 .07 Q.24 .23 -.08 .15 Z');
  const breast = new Path2D('M-.59 .025 Q-.16 -.036 .08 .047 Q.27 .14 .42 .022 Q.22 .255 -.08 .15Z');
  const beak = new Path2D('M.544 -.205 L.735 -.112 L.546 -.103Z');

  // Project the two articulated wings independently. The tips trail the
  // wrists on each power stroke, and bank exposes the shaded far wing.
  function wing(side, beat, power, bank, yaw) {
    const arm = .19 + .86 * power * sin(beat) + side * bank;
    const tip = .12 + 1.13 * power * sin(beat - .7) + side * bank;
    const dx = side * yaw;
    const wx = .14 + .48 * dx * cos(arm);
    const wy = -.53 * sin(arm);
    const tx = wx - .43 + .64 * dx * cos(tip);
    const ty = wy - .66 * sin(tip);
    const bend = .13 * cos(arm);
    ctx.beginPath();
    ctx.moveTo(.18, -.055);
    ctx.quadraticCurveTo(wx + .10, wy * .52 - bend, wx, wy);
    ctx.quadraticCurveTo((wx + tx) / 2 + .055, (wy + ty) / 2 - .09, tx, ty);
    ctx.quadraticCurveTo(tx - .075, ty + .045, tx - .13, ty * .87);
    ctx.quadraticCurveTo(tx - .23, ty * .89, tx - .27, ty * .70);
    ctx.quadraticCurveTo(tx - .36, ty * .69, wx - .51, wy + bend * .38);
    ctx.quadraticCurveTo(wx - .53, wy * .5 + .12, -.33, .025);
    ctx.closePath();
    ctx.fillStyle = side < 0 ? '#c1b0ba' : (ty < -.03 ? '#fffcf4' : '#e1d4d0');
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-.29, -.04);
    ctx.quadraticCurveTo(wx - .12, wy * .74 - .03, tx - .06, ty * .88);
    ctx.quadraticCurveTo(tx - .23, ty * .5, -.29, -.04);
    ctx.fillStyle = ty < 0 ? '#b8949c66' : '#fffaebc0';
    ctx.fill();
  }
  function dove(t, mate, alpha) {
    // The pair crosses together, leaves an interval of empty sky, then
    // enters from beyond the frame. Active time may start deep into a pass.
    const u = ((t + 2.65 - .91 * mate) % 14.3) / 9.15;
    if (u < 0 || u > 1) return;
    const phase = t + mate * .57;
    const power = .13 + .87 * smooth(.63 + 1.16 * sin(phase * 1.91));
    const beat = phase * tau * (3.03 + .23 * mate) + .48 * sin(phase * 2.4);
    const bank = .35 + .18 * sin(phase * 1.09);
    const yaw = .46 + .17 * sin(phase * .74 - .85);
    const size = Math.min(.039 * w, .022 * h) * (mate ? .78 : 1) * (.8 + .23 * sin(PI * u));
    const x = 1.18 * u - .09 + .009 * cos(phase * 1.64);
    const y = .38 + .036 * mate + .016 * cos(6.2 * u - .6) + .004 * sin(phase * 1.49);
    ctx.save();
    ctx.translate(x * w, y * h + size * .055 * power * sin(beat - 1.29));
    ctx.rotate(-.11 * sin(6.2 * u - .6) + .05 * cos(phase * 1.49));
    ctx.scale(size, size);
    ctx.globalAlpha = alpha * (mate ? .84 : .97);
    ctx.lineWidth = .042;
    ctx.strokeStyle = '#835f72a8';
    wing(-1, beat, power, bank, yaw);
    ctx.fillStyle = '#efe8e2';
    ctx.fill(tail);
    ctx.stroke(tail);
    ctx.fillStyle = '#fffcf0';
    ctx.fill(body);
    ctx.stroke(body);
    ctx.fillStyle = '#c5abb6';
    ctx.fill(breast);
    ctx.fillStyle = '#bc7b4e';
    ctx.fill(beak);
    ctx.fillStyle = '#613e4a';
    ctx.beginPath();
    ctx.arc(.475, -.208, .038, 0, tau);
    ctx.fill();
    wing(1, beat, power, bank, yaw);
    ctx.restore();
  }
  function draw(seconds, reveal = 1) {
    if (!w || !h) resize();
    if (!w || !h) return;
    clear();
    const alpha = clamp(reveal);
    if (!alpha) return;
    drift(seconds, alpha, false);
    dove(seconds, 1, alpha);
    dove(seconds, 0, alpha);
    drift(seconds, alpha, true);
  }
  return { resize, draw, clear };
};
