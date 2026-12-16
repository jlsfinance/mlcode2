/* Three folded-paper doves. Coordinates local to each bird are in half-spans. */
window.aanganBirds = function (ctx, w, h, time) {
  'use strict';
  if (!(w > 0 && h > 0)) return;
  const { sin, cos, PI } = Math;
  const tall = Math.min(1, Math.max(0, (h/w - 16/9) / (19/9 - 16/9)));
  function paper(colour, x, y, ...vertices) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < vertices.length; j += 2) ctx.lineTo(vertices[j], vertices[j+1]);
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.stroke();
  }

  // Keep formation even on a long hold, with independent surges and glides.
  function dove(i, span, lead, level) {
    const t = time + 4.2*i;
    const travel = time/16.7 + lead + .019*sin(.68*t) + .007*sin(1.2*t);
    const x = (travel - Math.floor(travel))*1.18 - .09;
    if (x < -.05 || x > 1.05) return;
    const size = w*span*.5*(.94 + .06*sin(t*.92));
    const bank = .52 + .23*sin(.99*t);
    const beat = (3.15 + .24*i)*2*PI*t + .63*sin(t*2);
    const power = Math.max(0, Math.min(1, .67 + .8*sin(1.65*t)));
    const flap = power*power*(3-2*power);
    const angle = .22 + .83*flap*sin(beat);
    const centre = .27 + .02*tall;
    const room = (.02 + .01*tall)*h - 1.11*size;
    const y = centre*h + room*(level + .38*sin(t*.94) + .12*flap*sin(beat-.8));
    ctx.save();
    ctx.translate(x*w, y);
    ctx.rotate(-.08 + .095*cos(.94*t));
    ctx.scale(size, size);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(76,105,131,.48)';
    ctx.lineWidth = .42/size;

    // The tips trail the elbows; the nearer paper face turns gold on the upstroke.
    function wing(side) {
      const pitch = angle - side*bank;
      const tip = pitch - flap*.39*cos(beat-.26);
      const ex = .15 + side*.23*cos(pitch), ey = -.55*sin(pitch);
      const tx = -.26 + side*.49*cos(tip), ty = -sin(tip);
      paper(side < 0 ? '#d1dfed' : pitch > 0 ? '#f5d8a0' : '#fffdf4',
        -.30,.035, tx,ty, ex,ey, .20,0);
      paper(side < 0 ? '#fff8df' : '#dae6ee', -.30,.035, tx,ty, ex*.55,ey*.6);
    }
    wing(-1);
    paper('#fff7e1', -.16,.025, -.92,-.19, -.80,.02, -.90,.21);
    paper('#fbfdff', -.53,0, .11,-.13, .43,-.26, .60,-.22, .67,-.11, .33,.07, -.03,.15);
    paper('#c5d9ea', -.53,0, .33,.07, -.03,.15);
    paper('#daa04b', .59,-.18, .82,-.10, .61,-.07);
    wing(1);
    ctx.restore();
  }
  dove(2,.032,.75,-.48);
  dove(1,.042,.56,.48);
  dove(0,.060,.32,-.08);
};
