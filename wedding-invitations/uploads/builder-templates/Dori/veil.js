/* The weighted lace lags behind the first lift through the centre. Its upper
   row of pearls shares the fabric's changing hem, including during a replay. */
window.createDoriVeil = function (canvas, trimImage) {
  'use strict';
  const c = canvas.getContext('2d');
  if (!c) return {resize() {}, draw() {}, clear() {}};
  const { sin, cos, PI } = Math;
  const clamp = x => Math.min(1, Math.max(0, x));
  const modest = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
  let w = 0, h = 0, net, bead, width, cloth;
  const seed = 3.8;
  const swell = (x,t) => .028*cos(5.45*x+t*1.87)+.014*sin(11*x-1.5*t)+.006*sin(21*x+1.67*t);

  function resize() {
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw || !ch) return;
    const scale = Math.min(window.devicePixelRatio || 1, modest ? 1.25 : 2, 1680 / ch);
    const x = Math.round(cw * scale), y = Math.round(ch * scale);
    if (w === x && h === y) return;
    canvas.width = w = x;
    canvas.height = h = y;
    width = Math.max(4, Math.round(w / 68));
    cloth = null;

    // One repeating diamond. Keeping it at device resolution prevents the
    // net from beating against itself as the border moves.
    const tile = document.createElement('canvas');
    tile.width = width;
    tile.height = Math.round(width * 1.14);
    const g = tile.getContext('2d');
    g.lineWidth = Math.max(.62, width * .09);
    g.strokeStyle = '#fffbf3a0';
    g.beginPath();
    g.moveTo(0, tile.height / 2);
    g.lineTo(width / 2, 0);
    g.lineTo(width, tile.height / 2);
    g.lineTo(width / 2, tile.height);
    g.closePath();
    g.stroke();
    g.fillStyle = '#9972964a';
    g.fillRect(0, tile.height / 2, g.lineWidth, g.lineWidth);
    net = c.createPattern(tile, 'repeat');

    bead = c.createRadialGradient(-.26, -.38, 0, 0, 0, 1);
    ['#fffef7','#ffefbb','#c99d56','#90562b','#fff5d5'].forEach((colour, i) =>
      bead.addColorStop(i / 4, colour));
  }

  function clear() {
    canvas.style.transform = '';
    if (!modest) c.clearRect(0, 0, w, h);
  }

  // Freeze the woven pattern, the sewn butis and the lace into the same
  // material before the guest opens the covers. During the lift each strip
  // follows its local point on the hem, without repainting the gradients.
  function draw(progress, seconds) {
    if (!w || !h) resize();
    if (!w || !h) return;
    const t = seconds || 0;
    const lift = .5 - .5*cos(PI*clamp(progress)), strain = sin(PI*lift);
    if (!cloth) {
      paint();
      if (modest) {
        cloth = canvas;
      } else {
        cloth = document.createElement('canvas');
        cloth.width = w;
        cloth.height = h;
        cloth.getContext('2d').drawImage(canvas,0,0);
      }
    }
    if (modest) {
      // Let the compositor carry a single woven layer on smaller devices.
      const angle = 1.16*sin(t*1.37) + 2.15*strain*sin(6*progress);
      const y = -2 - 107.4*lift + .42*sin(t*2.13);
      canvas.style.transform = 'translate3d(0,'+y+'%,0) scaleX(1.16) rotate('+angle+'deg)';
      return;
    }
    clear();
    if(progress>=1)return;
    const width=38;
    const centre=.49+.13*sin(progress*5.8+.61);
    const height=x=>{
      const d=x-centre;
      const up=strain*(.23*d*d-.087*cos(4.5*d)+.065*sin(5.7*progress+.9)*(x-.5));
      return w*(swell(x,t)-swell(x,seed)+up)-h*1.074*lift;
    };
    let left=height(0);
    c.save();
    for(let i=0;i<width;i++){
      const x=Math.round(i*w/width),x1=Math.round((i+1)*w/width),right=height(x1/w);
      if(left>-h || right>-h){
        const shear=(right-left)/(x1-x);
        c.setTransform(1,shear,0,1,x,left);
        if(Math.max(left,right)>0){
          c.drawImage(cloth,x,0,x1-x,1,0,-h*.2,x1-x,h*.2+1);
        }
        c.drawImage(cloth,x,0,x1-x,h,0,0,x1-x,h);
      }
      left=right;
    }
    c.restore();
  }
  function paint() {
    c.clearRect(0, 0, w, h);
    const t = seed, vertical = h * .862;
    const length = w * 1.095;
    const depth = length * (trimImage?.naturalWidth ? trimImage.naturalHeight / trimImage.naturalWidth : .20);
    const swing = .018 * sin(1.47 * t);
    const hem = u => vertical + w * swell(u,t);
    const step = Math.max(3, Math.round(w / (modest ? 38 : 68)));
    const top = hem(0);
    c.save();
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, top + depth * .12);
    for (let x = step; x < w + step; x += step) {
      const end = Math.min(x, w);
      c.lineTo(end, hem(end / w) + depth * .12);
    }
    c.lineTo(w, 0);
    c.closePath();
    c.clip();
    const light = c.createLinearGradient(0, vertical - h * .9, w, vertical);
    light.addColorStop(0, '#fff8eebe');
    light.addColorStop(.55, '#fbe9f5b2');
    light.addColorStop(1, '#f6ddecba');
    c.fillStyle = light;
    c.fillRect(0, 0, w, h);

    // A fold has a lit ridge and a narrow shadow on its far side.
    const crests = [-.06, .087, .18, .34, .49, .598, .756, .88, 1.06];
    for (let i = 0; i < crests.length; i++) {
      const phase = t * (1.1 + .06 * i) + i * 2.41;
      const foot = crests[i] + .018 * sin(phase) + swing;
      const root = foot + .075 * cos(phase * .75);
      const radius = w * (.085 + .046 * (.5 + .5 * sin(i * 3.85 + .42 * t)));
      const x = foot * w;
      c.save();
      c.translate(x, vertical);
      c.transform(1, 0, (foot - root) * w / h, 1, 0, 0);
      const fold = c.createLinearGradient(-radius, 0, radius, 0);
      fold.addColorStop(0, '#fff9fb00');
      fold.addColorStop(.21, '#fff9f751');
      fold.addColorStop(.39, '#fffdf894');
      fold.addColorStop(.55, '#fffcf32b');
      fold.addColorStop(.73, '#a7799937');
      fold.addColorStop(1, '#b793a200');
      c.fillStyle = fold;
      c.fillRect(-radius, -h, 2 * radius, h + .44 * w);
      c.restore();
    }
    c.save();
    c.globalAlpha = .38;
    c.translate(w * swing, vertical);
    c.fillStyle = net;
    c.fillRect(-w * .2, -h, w * 1.4, h + .44 * w);
    c.restore();

    // Scattered tiny gold butis travel with the weave.
    for (let row = 0; row < 13; row++) {
      for (let col = 0; col < 6; col++) {
        const i = row * 6 + col;
        const u = (col + .26 + (row % 2) * .5) / 6;
        const distance = (row + .56) * w * .171;
        const y = vertical - distance + (hem(u) - vertical) * Math.exp(-distance / w);
        if (y < -width) continue;
        const x = (u + swing + sin(y / w * 2 + t + col) * .02) * w;
        const shine = Math.max(0, cos(t * 2.4 + i * 3.77)) ** 12;
        const r = width * (.28 + .18 * shine);
        c.save();
        c.translate(x, y);
        c.scale(r, r);
        c.globalAlpha = .62 + .38 * shine;
        c.fillStyle = bead;
        c.beginPath();
        c.arc(0, 0, 1, 0, PI * 2);
        c.fill();
        if (i % 3 === row % 2 || shine > .05) {
          c.fillStyle = '#fffdec';
          const long = 1.88 + shine * 1.67;
          c.beginPath();
          c.moveTo(-long, 0);
          c.quadraticCurveTo(0, .18, 0, -long);
          c.quadraticCurveTo(0, .18, long, 0);
          c.quadraticCurveTo(0, -.18, 0, long);
          c.quadraticCurveTo(0, -.18, -long, 0);
          c.fill();
        }
        c.restore();
      }
    }
    c.restore();

    if (!trimImage?.naturalWidth || !trimImage.complete) return;
    // Adjacent slices meet at the same integer screen column and height.
    // Shearing preserves the hanging direction of the little pearl drops.
    const source = trimImage.naturalWidth / length;
    const offset = (length - w) / 2 - swing * w;
    let left = top;
    c.save();
    for (let x = 0; x < w; x += step) {
      const size = Math.min(step, w - x);
      const right = hem((x + size) / w);
      c.setTransform(1, (right - left) / size, 0, 1, x, left);
      c.drawImage(trimImage, (x + offset) * source, 0, size * source, trimImage.naturalHeight, 0, 0, size, depth);
      left = right;
    }
    c.restore();
  }
  return {resize, draw, clear};
};
