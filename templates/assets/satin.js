/* The pearl latkan is tied into the right turn. A pull first loads the
   centre, feeds each loop into its tail and releases the two side bands. */
window.createDoriSatin = function (canvas, silk, latkan) {
  'use strict';
  const c = canvas.getContext('2d');
  const modest = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
  const {sin,cos,PI} = Math;
  const clamp = t => Math.max(0,Math.min(1,t));
  const ease = (a,b,v) => {const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  const mix = (x,y,t) => x+(y-x)*t;
  let w=0,h=0,s=1;
  if(!c||!silk.naturalWidth||!latkan.naturalWidth) return null;

  // Masks run inside the actual photographed folds. Keep the extra few
  // pixels beneath the knot so a rotating end never exposes a light crack.
  function cut(x,y,width,height,shape){
    const tile=document.createElement('canvas');
    const r=Math.min(silk.naturalWidth/982,modest?.42:1);
    tile.width=Math.ceil(width*r);tile.height=Math.ceil(height*r);
    const ctx=tile.getContext('2d');
    ctx.scale(r,r);
    ctx.translate(-x,-y);
    ctx.clip(new Path2D(shape));
    ctx.drawImage(silk,0,0,982,990);
    // Bake the occlusion shadow onto each piece once. Blurring a device-
    // sized transparent canvas twice per frame is costly on mobile WebKit.
    const margin = 32;
    const shaded = document.createElement('canvas');
    shaded.width = Math.ceil((width+margin*2)*r);
    shaded.height = Math.ceil((height+margin*2)*r);
    const brush = shaded.getContext('2d');
    brush.shadowColor = '#54203680';
    brush.shadowOffsetX = 6*r;
    brush.shadowOffsetY = 15*r;
    brush.shadowBlur = 17*r;
    brush.drawImage(tile,margin*r,margin*r);
    return {tile:shaded,x:x-488-margin,y:y-340-margin,width:width+margin*2,height:height+margin*2};
  }
  const core=cut(391,230,194,218,'M429 255 Q446 247 483 245 Q518 232 537 251 Q573 266 574 347 Q580 404 521 415 Q498 434 458 438 Q448 438 441 425 Q394 415 403 345 Q405 301 429 255Z');
  const sides=[
    {d:-1,loop:cut(0,0,484,573,'M0 0H473L451 265Q420 319 411 394Q343 450 210 527L0 613Z'),
      tail:cut(0,326,470,664,'M0 811L155 573L213 525Q326 452 410 387L452 351L480 994H0Z')},
    {d:1,loop:cut(520,0,462,583,'M525 0H986V615L789 545Q648 454 558 391L543 290Z'),
      tail:cut(494,330,488,660,'M504 351L557 380Q660 472 734 524L782 590L982 801V995H481Z')}
  ];
  function resize(){
    const W=canvas.clientWidth,H=canvas.clientHeight;
    if(!W||!H)return;
    const r=Math.min(modest?1.28:2,window.devicePixelRatio||1,1700/H);
    canvas.width=w=Math.round(W*r);canvas.height=h=Math.round(H*r);
    s=Math.min(.565*w,.282*h)/982;
  }
  const dot=document.createElement('canvas');
  dot.width=dot.height=38;
  const g=dot.getContext('2d');
  const glow=g.createRadialGradient(12,10,.5,18,17,18);
  ['#ffffff','#fffef3','#f8e7d0','#ceaa95','#a07156','#ffe3aa'].forEach((v,i)=>glow.addColorStop(i/5,v));
  g.fillStyle=glow;g.beginPath();g.arc(18,18,17,0,2*PI);g.fill();
  function pearls(side,t,pass) {
    // Even spacing measured along the drape rather than along the screen.
    const {d,x,y,loose,unwind}=side;
    const x0=w*(.5+d*(.52+.13*loose)),y0=h*.495+w*(pass?.092:.057);
    const endY=y+(.02+.015*pass)*w;
    const sag=w*((pass?.108:.082)+.009*sin(t*1.76+d+pass*.41)+unwind*.03+loose*.20);
    const radius=w*(pass?.0061:.0084);
    const path=new Path2D();
    path.moveTo(x0,y0);
    path.quadraticCurveTo((x0+x)*.5,(y0+endY)*.5+sag*2,x,endY);
    c.strokeStyle='#aa6a41';c.lineWidth=w*.003;c.stroke(path);
    let n=0;
    for(let u=0;u<=1;){
      const px=mix(x0,x,u),py=mix(y0,endY,u)+4*u*(1-u)*sag;
      const size=radius*(n%7===3?1.16:1);
      c.drawImage(dot,px-size,py-size,2*size,2*size);
      const speed=Math.hypot(x-x0,endY-y0+4*(1-2*u)*sag);
      u+=Math.max(.015,radius*2.08/Math.max(1,speed));
      if(++n>75)break;
    }
  }
  // Reuse the colour stops for all the small sections along both ribbons.
  const grad=c.createLinearGradient(0,0,0,1);
  const palette=['#652641','#d492ab','#a14d71','#da90aa','#f4bfd0','#d68baa','#ba6d91','#a25074','#864163','#70314c','#ca779d','#793055'];
  const frac=[0,.027,.057,.145,.27,.37,.62,.77,.88,.93,.97,1];
  palette.forEach((v,j)=>grad.addColorStop(frac[j],v));
  function band(side,t) {
    const {d,x,y,unwind,loose}=side;
    const start=w*(.5+d*(.52+.3*loose)), at=h*.495;
    const width=w*.09;
    const edges=[[],[]];
    const steps=modest?12:28;
    // The satin is wrapped around the edge. Shade across the tangent
    // of the strip so its rolled selvedge follows the falling slack.
    for(let i=0;i<=steps;i++){
      const u=i/steps, f=u*u*(1.6-.6*u);
      const px=mix(start,x,u),py=mix(at,y,f)+sin(PI*u)*width*(.026*sin(t*1.2+d)+.08*unwind+.74*loose);
      const wide=width*(1-.57*Math.pow(u,3)*(1-loose)-.12*unwind*sin(u*PI));
      for(let k=0;k<2;k++)edges[k].push([px,py+(k-.5)*wide]);
    }
    c.save();
    const shape = new Path2D();
    for(const p of edges[0])shape.lineTo(...p);
    for(let i=steps;i>=0;i--)shape.lineTo(...edges[1][i]);
    shape.closePath();
    c.save();
    c.translate(0,w*.009);
    c.fillStyle='#50133644';
    c.fill(shape);
    c.restore();
    c.clip(shape);
    for(let i=0;i<steps;i++){
      const [a,top]=edges[0][i],[b,next]=edges[0][i+1];
      const length=b-a, tall=edges[1][i][1]-top;
      c.save();c.transform(length,(next-top),0,tall,a,top);
      c.fillStyle=grad;c.fillRect(-.11,-.06,1.22,1.12);
      c.restore();
    }
    const strip=c.createLinearGradient(0,0,w,0);
    strip.addColorStop(0,'#6b1b4a69');strip.addColorStop(.23,'#ffdfb818');strip.addColorStop(.51,'#45082c96');strip.addColorStop(.82,'#fffdd117');strip.addColorStop(1,'#5a113c63');
    c.fillStyle=strip;c.fillRect(0,0,w,h);c.restore();
  }
  function piece(part){
    c.drawImage(part.tile,part.x,part.y,part.width,part.height);
  }
  function tail(side,t) {
    const {tail:part,x,y,d,unwind:u,loose:q}=side;
    c.save();c.translate(x,y);c.scale(s,s);
    // Follow the centreline down the grain. The length drawn out of the knot
    // changes the free end's fall, then the end trails its moving anchor.
    const wave=sin(t*1.78+d)*.033;
    c.rotate(d*(.34*u+.11*q+wave*(1-u)));
    const chunks=modest?14:42;
    const height=part.height/chunks;
    const point=f=>f*f*(d*(sin(f*4.1-5*u)*83*u-130*q)+42*wave);
    const drop=1+.29*u+.21*q;
    for(let i=0;i<chunks;i++){
      const v=i/chunks;
      const offset=point(v),step=point(v+1/chunks)-offset;
      const fold=1-.34*u*(.65+.35*cos(7*v+t*2.3))-.19*q;
      c.save();
      c.transform(fold,0,step/height,drop,offset+d*v*310*(1-fold),drop*(part.y+i*height));
      c.drawImage(part.tile,0,i*part.tile.height/chunks,part.tile.width,part.tile.height/chunks,part.x,-.72,part.width,height+1.46);
      c.restore();
    }
    c.restore();
  }
  // As the loops empty, the reverse face of the silk turns from the
  // horizontal wrap into the two free ends, hiding the cinched seams.
  function turnBack(side) {
    const {x,y,d,unwind:u}=side;
    if(u<.01)return;
    c.save();c.translate(x,y);c.scale(s*d,s);
    c.globalAlpha=ease(.12,.82,u);
    const sheen=c.createLinearGradient(-15,28,85,91);
    ['#7b3454','#9e5579','#d593a9','#ae6885','#833b55','#6c2641'].forEach((v,i)=>sheen.addColorStop(i/5,v));
    c.fillStyle=sheen;
    c.beginPath();
    c.moveTo(85,-64);
    c.quadraticCurveTo(-33,-53,-31,27);
    c.quadraticCurveTo(-30,69,-13,138);
    c.lineTo(132,112);
    c.quadraticCurveTo(81,40,85,-64);
    c.fill();
    c.restore();
  }
  function draw(ms,t,hand=0) {
    c.clearRect(0,0,w,h);
    if(!w||!h||ms>=3660)return;
    const pull=ease(0,920,ms);
    const turn=ease(1540,2380,ms);
    const lean=Math.sin(pull*PI)*w*.018;
    const mx=w*(.5+hand)+lean;
    const my=h*.495+w*(.15*pull+.044*turn+.004*sin(t*1.82)*(1-pull));
    for(const side of sides){
      const right=side.d===1;
      side.unwind=right?ease(520,1580,ms):ease(1060,2130,ms);
      const q=side.loose=right?ease(2140,3650,ms):ease(1990,3400,ms);
      side.x=mx+side.d*w*.91*q;
      side.y=my+w*(.135*sin(q*PI)+.075*q);
      if(q>.95)continue;
      pearls(side,t,1);pearls(side,t,0);
      band(side,t);
    }
    for(const side of sides){
      if(side.loose>.95)continue;
      turnBack(side);
      tail(side,t);
      const f=side.unwind;
      if(f>=.998)continue;
      c.save();
      c.translate(side.x,side.y);
      c.rotate(side.d*(sin(PI*f)*.35+.65*f+.018*sin(1.76*t+side.d)));
      c.scale(s*(1-f),s*(1-.76*f));
      piece(side.loop);
      c.restore();
    }
    // The bell travels with the right end. Its crown moves ahead of the
    // pearls, which swing out on the inertial follow-through.
    const right=sides[1], q=right.loose;
    c.save();
    c.translate(right.x,right.y);
    const arc=.148*sin(1.78*t+.51)*(.84+.16*cos(2.4*t))*(1-pull)+hand*1.6+
      .168*sin(PI*pull)+.14*sin(turn*PI*2)-.18*sin(PI*q)+1.18*q;
    c.rotate(arc);
    const wide=169*s;
    c.drawImage(latkan,-wide*.5,25*s,wide,wide*latkan.naturalHeight/latkan.naturalWidth);
    c.restore();
    c.save();c.translate(right.x,right.y);c.rotate(-.24*pull+turn*1.1+q*.64);
    c.scale(s*(1-.22*turn),s*(1-.42*turn));
    piece(core);c.restore();
  }
  return {draw,resize,clear:()=>c.clearRect(0,0,w,h)};
};
