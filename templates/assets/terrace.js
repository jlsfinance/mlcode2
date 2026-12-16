/* The bench moves on two chains. The masonry stays registered behind it. */
window.createJhoolaTerrace = function (root, density) {
  'use strict';
  const get = id => root.querySelector('#' + id);
  const swing = get('swing'), shadow = get('shadow'), couple = get('couple');
  const lake = get('lake'), water = get('water'), sky = get('birds'), chains = get('chains');
  const w = water.getContext('2d'), b = sky.getContext('2d'), chain = chains.getContext('2d');
  const {sin, cos, PI} = Math;
  let last = -1, height = 0;
  function resize() {
    height = root.clientHeight;
    for (const el of [chains, water, sky]) {
      el.width = Math.round(el.clientWidth * density);
      el.height = Math.round(el.clientHeight * density);
    }
    // Continue the two actual links up to the lintel at their original pitch.
    if (chain && couple.naturalWidth && chains.width) {
      const width = chains.width;
      const stride = Math.max(1, Math.round(width * .186));
      for (let y = chains.height - stride; y > -stride; y -= stride) {
        chain.drawImage(couple, 0, 1, couple.naturalWidth, couple.naturalWidth * .186, 0, y, width, stride + .5);
      }
    }
    last = -1;
  }

  function ripple(t) {
    if (!w || lake.hasAttribute('data-ea-custom-image') || !lake.naturalWidth || !water.height) return;
    const width = water.width, height = water.height;
    const sourceY = lake.naturalHeight * .58;
    const ratio = lake.naturalHeight * .11 / height;
    // Restrict refraction to the lake between the trees. The pier and flowers stay fixed.
    const band = Math.max(1, Math.round(height / 55));
    for (let y=0; y < height * .76; y+=band) {
      const p = y / height;
      const left = p < .35 ? .13 : .045;
      const right = p < .48 ? 1 : .88;
      const dx = (sin(y*.81 + t*2) + .68*cos(y*.19 - t*1.3)) * width * .0043;
      w.drawImage(lake, left*lake.naturalWidth, sourceY+y*ratio, (right-left)*lake.naturalWidth, band*ratio,
        left*width+dx, y, (right-left)*width, band);
    }
    for(let i=0; i<31; i++){
      const flash = Math.max(0,cos(i*2.3+t*2.8))**4;
      const x = .19+.087*sin(i*1.36+t*.7);
      const y = .115 + (i*.61803)% .48;
      w.fillStyle = 'rgba(255,255,224,'+flash*.91+')';
      w.fillRect(x*width, y*height, width*.026*flash, 1.4*density);
    }
  }

  // A pair of rose-ringed parakeets has a short rising flight and a longer glide.
  const wing = new Path2D('M-2 0 Q-7 -4 -11 -11 Q-6 -10 -3 -8 Q1 -8 2 0 Z');
  const tips = new Path2D('M-3 -5 Q-9 -9 -11 -11 L-7 -10 -4 -8 -2 -8 Z');
  const tail = new Path2D('M-1 -.9 L-15 2 -6 2.1 -1 1.3 Z');
  function fly(t, start, dir, far) {
    const p = (t + start) % 16.2 / (far ? 7.9 : 6.35);
    if (p > 1) return;
    const x = .5 + dir*(p-.5)*1.24;
    const y = .67 - .19*sin(p*PI) + .057*sin(p*10+start) + (far ? .11 : 0);
    const scale = sky.width * (far ? .00214 : .00338) * (.65+.36*sin(p*PI));
    const up = sin(t*23+start) * (.55+.44*sin(t*4.2+start)) + .1;
    b.save();
    b.translate(sky.width*x, sky.height*y);
    b.scale(scale*dir,scale);
    b.rotate(-.1+.14*sin(p*8));
    b.globalAlpha = far ? .56 : .87;
    b.save();
    b.scale(-.38,.7*up+.26);
    b.fillStyle = '#527557'; b.fill(wing);
    b.restore();
    b.fillStyle = '#226557'; b.fill(tail);
    b.fillStyle = '#79963a'; b.beginPath(); b.ellipse(-1,0,5.5,1.76,-.16,0,2*PI); b.fill();
    b.beginPath(); b.arc(3,-1.34,1.73,0,2*PI); b.fill();
    b.fillStyle = '#ad4318'; b.beginPath(); b.arc(4.85,-1.12,.78,0,2*PI); b.fill();
    b.scale(1,up);
    b.fillStyle = up > 0 ? '#527a36' : '#b5bf53'; b.fill(wing);
    b.fillStyle = '#175c50'; b.fill(tips);
    b.restore();
  }
  function draw(t, still) {
    const a = still ? 0 : sin(2*PI*t/3.94);
    // Small-angle pendulum in depth, projected around the suspension point.
    const roll = still ? 0 : .29*sin(t*.94);
    const lift = a*a*.0021*height;
    swing.style.transform = still ? 'none' : 'translateY('+(-lift)+'px) rotate('+roll+'deg) scale('+(1+.014*a)+')';
    shadow.style.transform = 'translateY('+a*34+'%) scale('+(1+.065*a)+')';
    shadow.style.opacity = .83+.16*a;
    if (still || t-last < .054) return;
    last = t;
    ripple(t);
    if (!b) return;
    b.clearRect(0,0,sky.width,sky.height);
    fly(t,1.15,1,false); fly(t,.42,1,false);
    fly(t,9.03,-1,true); fly(t,8.27,-1,true); fly(t,7.61,-1,true);
  }
  function reset() {
    last = -1;
    b?.clearRect(0,0,sky.width,sky.height);
    w?.clearRect(0,0,water.width,water.height);
    draw(0,true);
  }
  return {resize, draw, reset};
};
