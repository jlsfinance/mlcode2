/* Two small flights cross the sunlit gap between the lettering and the skyline. */
window.paintKaleeraDoves = (() => {
  'use strict';
  const {sin, cos, PI, min, max} = Math;
  const tail = new Path2D('M-3 -1 L-10 .2 Q-10 2.3 -9 3.3 L-3 1Z');
  const body = new Path2D('M-6 .4 Q-2 -2.5 1 -1.8 Q3.4 -2.1 3.9 -3 Q6 -4.2 6.5 -2 L8 -1.2 L6.3 -1 Q4.8 2.3 .6 2.2 Q-3 2 -6 .4Z');
  const light = new Path2D('M-5 0 Q-1 -2.8 1 -1.65 Q3.4 -2.1 3.9 -3 Q6 -4.2 6.5 -2 Q3.7 -2.3 2 .2Z');

  // Project the wrist and primary feathers separately. Tips trail the wrist on
  // the upstroke, while banking turns one wing into the light and the other away.
  function wing(c, side, yaw, bank, lift, tip, fold) {
    const a = lift + side*bank, b = tip + side*bank;
    const x = side*yaw*7*cos(a), y = -7*sin(a);
    const dx = side*yaw*9*cos(b) - 3*fold, dy = -9*sin(b);
    const X = x + dx, Y = y + dy;
    c.beginPath();
    c.moveTo(2,-.6);
    c.quadraticCurveTo(x*.6+3, y*.7, x+2.2,y);
    c.quadraticCurveTo(x+dx*.66+2,y+dy*.62,X,Y);
    c.lineTo(X-1.6,Y-dy*.16);
    c.lineTo(X-1.2,Y-dy*.08);
    c.lineTo(X-3.2,Y-dy*.32);
    c.lineTo(X-2.6,Y-dy*.19);
    c.quadraticCurveTo(x+dx*.35-4.5,y+dy*.34,x-4,y+.45);
    c.quadraticCurveTo(x*.46-4.9,y*.6+1.6,-3,.65);
    c.closePath();
    const lit = min(1,max(0,.5 - side*lift));
    const opacity = c.globalAlpha;
    c.fillStyle = '#8f7e7c';
    c.fill();
    c.beginPath();
    c.moveTo(2,-.6);
    c.quadraticCurveTo(x*.6+3,y*.7,x+2.2,y);
    c.quadraticCurveTo(x+dx*.66+2,y+dy*.62,X,Y);
    c.quadraticCurveTo(x+dx*.32-.3,y+dy*.26,x-1.8,y+.75);
    c.lineTo(-2,0);
    c.globalAlpha = opacity*(.38+.62*lit);
    c.fillStyle = '#fffbee';
    c.fill();
    c.globalAlpha = opacity;
  }

  return function paintKaleeraDoves(c, width, height, t) {
    const wide = width/height > .51;
    function fly(start, travel, direction, distance, lane, seed) {
      const p = ((t - start + 12) % 12) / travel;
      if (p > 1) return;
      const phase = p * travel;
      const beat = phase*(19+seed*.39)+seed;
      const flap = min(1, max(0, .72+1.43*sin(phase*2.14+seed)));
      const yaw = .75 + .18*sin(p*5.3+seed);
      const bank = .36*sin(p*7+seed);
      const lift = .17 + .94*flap*sin(beat);
      const tips = .07 + 1.09*flap*sin(beat-.53);
      const fold = .25 + flap*.37*(1+cos(beat));
      const size = distance*(.72+.28*sin(PI*p))*width/390;
      const x = .5 + direction*(p-.5)*1.14;
      const bob = .55*sin(p*PI*2+seed) + .45*sin(p*12+seed);
      const y = wide ? .4+.009*lane+.004*bob : .422+.017*lane+.009*bob;
      c.save();
      c.translate(width*x,height*y + .8*flap*sin(beat-.24)*size);
      c.scale(direction*size,size);
      c.rotate(.12*cos(p*6+seed));
      c.globalAlpha *= .58+.4*distance;
      wing(c,1,yaw,bank,lift,tips,fold);
      c.fillStyle = '#9b8580'; c.fill(tail);
      c.fillStyle = '#aa9892'; c.fill(body);
      c.fillStyle = '#fff7de'; c.fill(light);
      wing(c,-1,yaw,bank,lift,tips,fold);
      c.restore();
    }
    fly(-.84,6.24,1,.45,-1,1.3);
    fly(-.12,6.37,1,.99,.32,.2);
    fly(.47,6.67,1,.69,-.64,4.3);
    fly(6.29,5.91,-1,.52,.83,2.4);
    fly(7.08,5.78,-1,.86,-.35,5);
  };
})();
