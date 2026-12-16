/* The lake, sky and velvet have independent clocks. No viewport scroll is needed. */
window.mayurEvening = function (stage) {
  'use strict';
  const portrait = stage.querySelector('#portrait');
  const dust = stage.querySelector('#dust').getContext('2d');
  const sky = stage.querySelector('#sky').getContext('2d');
  const water = stage.querySelector('#water').getContext('2d');
  const constrained = navigator.deviceMemory<=4 || navigator.hardwareConcurrency<=4;
  const current = document.createElement('canvas').getContext('2d');
  const PI = Math.PI, TAU = PI*2, {sin,cos} = Math;
  let w=0, h=0, shore=0, lakeWidth=0, lakeHeight=0, dpr=1, lastWater=-1;
  const clamp=n=>Math.min(1,Math.max(0,n));
  function release(ctx){
    if(ctx.canvas.width)ctx.canvas.width=ctx.canvas.height=0;
  }
  function dispose(){
    for(const ctx of [dust,sky,water,current])release(ctx);
  }
  function resize(){
    w=stage.clientWidth;
    h=stage.clientHeight;
    dpr=window.devicePixelRatio||1;
    shore=h-portrait.offsetHeight*(1-.5722);
    // The mask follows the stock photograph only. An uploaded portrait may
    // have the same dimensions but entirely different subjects.
    const lake=portrait.getAttribute('src')==='assets/pichola.webp' &&
      portrait.naturalWidth===852 && portrait.naturalHeight===1847;
    const density=Math.min(dpr,constrained?1.5:2);
    lakeWidth=lake?Math.round(water.canvas.clientWidth*density):0;
    lakeHeight=lake?Math.round(water.canvas.clientHeight*density):0;
    if(!lake){release(water);release(current)}
  }
  function fitLayer(ctx,limit){
    const density=Math.min(dpr,limit);
    const width=Math.ceil(w*density),height=Math.ceil(h*density);
    if(ctx.canvas.width===width&&ctx.canvas.height===height)return;
    ctx.canvas.width=width;
    ctx.canvas.height=height;
    ctx.setTransform(density,0,0,density,0,0);
  }
  // Cache only the reflection strip while the photo is warm. A phone can
  // evict the full decoded image before the guest finishes lifting the pin.
  function sampleLake(){
    const width=lakeWidth,height=lakeHeight,source=current.canvas;
    if(!width||!height||(source.width===width&&source.height===height))return;
    source.width=width;
    source.height=height;
    current.drawImage(portrait,0,.5722*1847,852,.306*1847,0,0,width,height);
  }
  function prepareLake(){
    const width=lakeWidth,height=lakeHeight,area=water.canvas;
    if(!width||!height||(area.width===width&&area.height===height))return;
    area.width=width;
    area.height=height;
    water.save();
    water.scale(width/852,height/(.306*1847));
    water.translate(0,-.5722*1847);
    const mask=new Path2D('M0 1060H852V1533L795 1534L744 1571V1616H671L574 1302L561 1245L528 1156L508 1141L480 1150L418 1317L385 1201L348 1183L357 1094L327 1081L291 1095L268 1110L274 1182L221 1201L208 1616H112L99 1550L0 1529ZM357 1080L458 1080L440 1199L414 1289L392 1197L350 1179Z');
    water.fillStyle='#fff';
    water.fill(mask);
    water.restore();
    water.globalCompositeOperation='source-in';
    water.drawImage(current.canvas,0,0);
    water.globalCompositeOperation='source-atop';
    lastWater=-1;
  }
  function ripple(t){
    if(!lakeWidth||!lakeHeight||t-lastWater<.048)return;
    lastWater=t;
    const {width,height}=water.canvas;
    const slice=Math.max(1,Math.round(height/(constrained?112:180)));
    for(let y=0;y<height;y+=slice){
      const v=y/height;
      const phase=2.35*t+v*137+sin(v*82-t)*2;
      const dx=width*(.0011+.0038*v)*(
        sin(phase)+.8*sin(v*288-t*1.9)+.48*sin(phase*2.3+t)
      );
      const sourceY=Math.round(y+(.45+v)*sin(t*2.8-v*164)*height/400);
      water.drawImage(current.canvas,0,sourceY,width,slice,dx,y,width,slice);
    }
  }
  function glow(ctx,x,y,r,color,opacity) {
    if(opacity<=0||r<=0)return;
    ctx.globalAlpha=clamp(opacity);
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(.29,color+'72');
    gradient.addColorStop(1,color+'00');
    ctx.fillStyle=gradient;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function point(ctx,x,y,r,color,alpha) {
    ctx.globalAlpha=clamp(alpha);
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,TAU);
    ctx.fill();
  }
  function star(ctx,x,y,size,alpha){
    if(alpha<.03)return;
    glow(ctx,x,y,size*1.25,'#ffbd5d',alpha*.64);
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.translate(x,y);ctx.rotate(.16);
    ctx.scale(size*.68,size);
    ctx.beginPath();
    ctx.moveTo(0,-1);ctx.quadraticCurveTo(.05,-.04,1,0);
    ctx.quadraticCurveTo(.05,.04,0,1);ctx.quadraticCurveTo(-.05,.04,-1,0);
    ctx.quadraticCurveTo(-.05,-.04,0,-1);ctx.fillStyle='#fff9d6';ctx.fill();
    ctx.restore();
  }

  // Small distant paper lights rise from the shore at different depths.
  function lantern(x,y,size,t,intensity){
    sky.save();
    sky.translate(x,y);
    sky.rotate(.1*sin(1.9*t));
    sky.scale(size,size);
    glow(sky,0,0,3.2,'#ff992d',.53*intensity);
    const gold=sky.createLinearGradient(0,-.63,0,.58);
    gold.addColorStop(0,'#f37830');gold.addColorStop(.45,'#ffaf42');gold.addColorStop(.83,'#fff3a4');gold.addColorStop(1,'#ffad4b');
    sky.globalAlpha=intensity;sky.fillStyle=gold;sky.beginPath();
    sky.moveTo(-.29,.58);sky.lineTo(-.46,-.24);
    sky.quadraticCurveTo(-.5,-.61,0,-.61);sky.quadraticCurveTo(.5,-.61,.46,-.24);
    sky.lineTo(.29,.58);sky.closePath();sky.fill();
    point(sky,0,.32,.17,'#fffde1',intensity);
    sky.restore();
  }

  function evening(t){
    sky.clearRect(0,0,w,h);
    for(let i=0;i<86;i++){
      const x=w*((i*.61803+.143)%1), y=shore*((i*.3978+.53)% .81);
      const a=.34+.28*sin(i*849+t*(1+i%6*.21));
      if(i%11===0)star(sky,x,y,w*.008,a);
      else point(sky,x,y,w*(.0008+(i%4)*.00035),'#fff4c5',a);
    }
    for(let i=0;i<16;i++){
      const depth=.32+(i*41%73)/100;
      const progress=(t/(19+10*(1-depth))+(i*.38197+.137)%1)%1;
      const spread=clamp((progress-.13)*3);
      const side=i%2===0?1:-1;
      const x=w*(.5+side*(.07+(i*17%41)/100+spread*.23)+.033*sin(5*progress+i));
      const y=shore*(.92-progress*.91);
      const fade=clamp(progress*11)*clamp((.86-progress)*6)*clamp((Math.abs(.5-x/w)-.33)*13+clamp((y/h-.32)*21));
      if(fade>0 && x>-w*.04 && x<w*1.04)lantern(x,y,w*.027*depth,t+i,fade*.95);
    }
    // A few falling bougainvillea petals stay close to the flowering boughs.
    for(let i=0;i<14;i++){
      const phase=(t/(12+i%6)+i*.276)%1;
      const x=w*((i%2?.91:.06)+.09*sin(i*13+phase*4)+.04*sin(phase*14));
      const y=h*(-.04+phase*.95);
      sky.save();
      sky.translate(x,y);sky.rotate(i*9+phase*17);
      sky.scale(w*.01,w*.014*(.24+.76*Math.abs(cos(i*3+phase*20))));
      sky.globalAlpha=.78*clamp(phase*10)*clamp((1-phase)*5);
      sky.fillStyle=['#ee668c','#b42a61','#f3c882','#e5898a'][i%4];
      sky.beginPath();sky.moveTo(0,1);sky.bezierCurveTo(-1.5,-.5,.25,-1.6,.63,-.4);
      sky.quadraticCurveTo(.56,.46,0,1);sky.fill();sky.restore();
    }
    sky.globalAlpha=1;
    ripple(t);
  }

  // Points of light follow the beads stitched into the cover.
  const gems=[[.13,.064],[.327,.059],[.75,.035],[.933,.177],[.041,.314],[.224,.447],
    [.784,.448],[.856,.535],[.15,.553],[.105,.671],[.891,.688],[.702,.81],[.313,.88],[.22,.917],[.748,.94]];
  function shimmer(t,p){
    dust.clearRect(0,0,w,h);
    const fade=clamp(1-(p-2380)/950);
    for(let i=0;i<32;i++){
      const phase=(i*.437+t/(9+i%7))%1;
      const x=w*((i*.731)%1+sin(t*.51+i)*.05);
      const y=h*(1.04-1.08*phase);
      const intensity=Math.pow(sin(phase*PI),2)*(.58+.32*cos(i+t*2))*fade;
      if(x>w*.24 && x<w*.76 && y>h*.13 && y<h*.4)continue;
      const r=w*(.0012+i%7*.00049);
      glow(dust,x,y,r*5,'#ffad48',intensity*.62);
      point(dust,x,y,r,'#fff4b4',intensity*.96);
    }
    for(const [i,[x,y]] of gems.entries()){
      const a=Math.pow(Math.max(0,sin(t*1.6+i*5.27)),16);
      star(dust,x*w,y*h,w*.019,a*clamp(1-p/2500));
    }
    const shine=(t%4.5)/1.63;
    if(shine<1&&p<1900){
      const x=w*(.446+.102*shine),y=.48*h+w*(-.058+.011*sin(shine*6)-.23*p/1870);
      star(dust,x,y,.034*w,sin(PI*shine));
    }
    dust.globalAlpha=1;
  }
  function draw(t,p){
    if(!w||!h)return;
    sampleLake();
    if(p<3350){
      fitLayer(dust,constrained?1.25:1.5);
      shimmer(t,p);
    }else release(dust);

    // Warm the masked reflection as the pin swings clear. Only the brief
    // overlap between the velvet and the sky needs both particle layers.
    if(p>=1870){
      prepareLake();
      if(p>2380){
        fitLayer(sky,constrained?1.5:2);
        evening(t);
      }
    }else{
      release(sky);
      release(water);
    }
  }
  dispose();
  return {resize,draw,dispose};
};
