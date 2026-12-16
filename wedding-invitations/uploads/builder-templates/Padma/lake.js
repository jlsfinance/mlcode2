/* The still negative remains fixed. Redraw only exposed strips of the lake
   between the far shore and the couple, in original photograph coordinates. */
window.padmaLake = function(stage,constrained) {
  'use strict';
  const lake=stage.querySelector('#reflections').getContext('2d');
  const sky=stage.querySelector('#skylife').getContext('2d');
  const pool=stage.querySelector('#shoal').getContext('2d');
  const spark=stage.querySelector('#light').getContext('2d');
  const image=stage.querySelector('#portrait');
  const current=stage.querySelector('#current'), bed=stage.querySelector('#pool'), fish=stage.querySelector('#fish');
  const {sin,cos,PI}=Math, tau=PI*2;
  let w,h,ratio,swim,pond,last=-1,boatFrame=-1,waterScale=0;
  let poolActive=false,lakeActive=false,sparksActive=false;
  const region=new Path2D(
    'M0 934H216L241 939Q195 964 197 1008L219 1052L178 1151 136 1169 114 1196 65 1225 40 1310 0 1363Z '+
    'M362 934H911V1360L865 1315 825 1259 777 1230 743 1158 699 1143 676 1168 638 1110 628 1064 '+
    'Q568 972 499 1051L492 1065 464 1025 462 1009 442 1009 429 1063 374 1094 354 1089 392 984Z');
  function shrink(canvas){
    if(canvas&&(canvas.width!==1||canvas.height!==1))canvas.width=canvas.height=1;
  }
  function surface(ctx,density){
    if(!ctx)return;
    const width=Math.round(w*density),height=Math.round(h*density);
    if(ctx.canvas.width!==width||ctx.canvas.height!==height){
      ctx.canvas.width=width;
      ctx.canvas.height=height;
      ctx.setTransform(width/w,0,0,height/h,0,0);
    }
  }
  function sizeLake(){
    surface(sky,ratio);
    if(!lake)return;
    // Keep the crop in the original 911 x 1727 photograph coordinates.
    // A guest's replacement photo has no matching strip of water.
    const strip=lake.canvas;
    if(!image.src.endsWith('/hero.webp')){shrink(strip);return}
    const scale=Math.max(w/911,h/1727);
    waterScale=Math.min(1,scale*Math.min(devicePixelRatio||1,constrained?1.5:2.5));
    const width=Math.round(911*waterScale),height=Math.round(440*waterScale);
    if(strip.width!==width||strip.height!==height){
      strip.width=width;strip.height=height;
      lake.setTransform(width/911,0,0,height/440,0,-930*height/440);
    }
    strip.style.width=(911*scale)+'px';
    strip.style.height=(440*scale)+'px';
    strip.style.left=((w-911*scale)/2)+'px';
    strip.style.top=((h-1727*scale)/2+930*scale)+'px';
  }
  function resize(){
    w=stage.clientWidth;h=stage.clientHeight;
    if(!w||!h)return;
    ratio=Math.min(constrained?1.15:1.5,devicePixelRatio||1);
    if(poolActive)surface(pool,ratio);
    if(sparksActive)surface(spark,constrained?1:ratio);
    if(lakeActive)sizeLake();
    last=boatFrame=-1;
  }
  function releasePool(){
    if(!poolActive)return;
    pond?.destroy();
    swim?.release?.();
    pond=swim=null;
    shrink(current);shrink(pool?.canvas);
    poolActive=false;
    last=-1;
  }
  function release(){
    releasePool();
    for(const c of [sky,pool,spark,lake])shrink(c?.canvas);
    shrink(current);
    sparksActive=lakeActive=false;
    boatFrame=-1;
  }
  function twinkle(c,x,y,s,opacity) {
    if(opacity<.035)return;
    c.save();
    c.globalAlpha=opacity;
    c.translate(x,y);
    const gradient=c.createRadialGradient(0,0,0,0,0,s);
    gradient.addColorStop(0,'#fff');gradient.addColorStop(.22,'#fffec495');gradient.addColorStop(1,'#ffe69800');
    c.fillStyle=gradient;
    c.fillRect(-s,-s,2*s,2*s);
    c.rotate(.19);c.scale(s,s);
    c.fillStyle='#fffde4';c.beginPath();
    c.moveTo(-1,0);c.quadraticCurveTo(0,-.045,0,-1);
    c.quadraticCurveTo(.025,-.04,1,0);c.quadraticCurveTo(.025,.04,0,1);
    c.quadraticCurveTo(-.03,.035,-1,0);c.fill();
    c.restore();
  }
  function petal(c,x,y,r,spin,depth,tint) {
    c.save();c.translate(x,y);c.rotate(spin);
    c.scale(r,r*depth);
    const grad=c.createLinearGradient(-1,-1,.65,.8);
    grad.addColorStop(0,tint?'#fffcf1':'#ffe5be');grad.addColorStop(.4,tint?'#ffd6d0':'#f7a699');
    grad.addColorStop(1,tint?'#e57487':'#ca314d');
    c.fillStyle=grad;c.beginPath();
    c.moveTo(-.99,.06);c.bezierCurveTo(-.4,-.36,.04,-.98,.92,-.52);
    c.bezierCurveTo(1.31,.34,.42,.88,-.99,.06);c.fill();c.restore();
  }
  function poolView(t,age,cx,cy) {
    if(!poolActive){
      surface(pool,ratio);
      if(fish.naturalWidth&&window.padmaKoi)swim=window.padmaKoi(fish,constrained);
      pond=window.padmaPond?.(current,bed,constrained);
      poolActive=true;
    }
    const rippling=pond?.draw(w,h,t,age,cx,cy);
    if(!pool||t-last<.03 && last>=0)return;
    last=t;
    pool.clearRect(0,0,w,h);
    // Give the same contact feedback when WebGL is unavailable or recovering.
    if(!rippling){
      pool.save();
      for(let i=0;i<3;i++){
        const p=(t*.37+i/3)%1;
        pool.strokeStyle='rgba(255,255,220,'+(.45*Math.sin(PI*p))+')';
        pool.lineWidth=1.2;
        pool.beginPath();pool.arc(cx,cy,w*(.27+.26*p),0,tau);pool.stroke();
      }
      if(age>=0&&age<2){
        pool.strokeStyle='rgba(255,249,211,'+(.7*Math.sin(age*PI/2))+')';
        pool.lineWidth=2;
        pool.beginPath();pool.arc(cx,cy,w*(.26+.30*age),0,tau);pool.stroke();
      }
      pool.restore();
    }
    swim?.(pool,w,h,t);
    for(let i=0;i<13;i++){
      const k=t*(.28+i%3*.05)+i*17;
      const x=(i%2 ? .9 : .08)+sin(k*.54)*.089;
      const y=(.13+i*.289)%1+.032*cos(k*.85);
      if(y<.10 || y>.91 || (y<.34 && x>.78))continue;
      const size=w*(.0105+(i%3)*.004);
      pool.shadowColor='#5c512850';pool.shadowBlur=3;pool.shadowOffsetY=4;
      petal(pool,w*x,y*h,size,2.5*sin(k*.5)+i,.78+.15*cos(k),i%2);
      pool.shadowColor='transparent';
    }
    for(let i=0;i<22;i++){
      const shine=Math.max(0,sin(t*1.63+i*2.611))**12;
      const x=(i*.218+.039)%1, y=(i*.39+.014)%1;
      twinkle(pool,(x+.008*sin(t+i))*w,y*h,(.012+i%3*.009)*w,shine*.95);
    }
  }

  function reflections(t) {
    if(!lake||!image.naturalWidth||!image.src.endsWith('/hero.webp'))return;
    lake.clearRect(0,930,911,440);
    lake.save();
    lake.clip(region);
    // Fractional, overlapping slices prevent hairline seams at fractional DPR.
    const stride=Math.max(3,Math.round((constrained?3.5:2.75)/waterScale));
    for(let y=934;y<1363;y+=stride) {
      const depth=(y-923)/440;
      const dx=(.82+depth*2.94)*(sin(y*.108+t*2.73)+.57*cos(.18*y-t*2.6));
      const dy=(.5+.52*depth)*sin(.192*y+t*2);
      lake.drawImage(image,0,y+dy,911,stride+2,dx,y,911,stride+2);
    }
    for(let i=0;i<109;i++){
      const q=(i*127%107)/107,x=(i*307)%908,y=939+331*q*q;
      const light=Math.max(0,cos(2.4*t+i*3.73))**4;
      if(light<.005)continue;
      lake.globalAlpha=light*.73;
      lake.fillStyle=i%2?'#fffce5':'#fff2c2';
      lake.beginPath();lake.ellipse(x+sin(t*1.8+i)*5,y+i%7,4+9*light,1+light,0,0,tau);lake.fill();
      if(i%5===0)twinkle(lake,x,y,14,light);
    }
    lake.restore();
  }
  // Body, shoulder and wing tip for each distant lake bird.
  function flight(t,i) {
    const k=t+.63*i;
    const x=(k/(23+i*.37)+.15+.032*i)%1;
    const y=.369+.012*(i%3)+.016*sin(k*.52+i);
    const size=w*(.012+.003*(i%3))*(.8+.28*sin(x*3));
    const beat=t*6.1+i*1.32;
    const lift=(.27+.68*Math.max(0,sin(.89*t+i*.91)))*sin(beat);
    sky.save();sky.translate(w*(x*1.4-.2),h*y);sky.scale(size,size);
    sky.rotate(-.11+.11*cos(.97*k));
    sky.strokeStyle='#78533dbe';sky.lineWidth=.125;sky.lineCap='round';
    sky.beginPath();
    sky.moveTo(-1,-lift);sky.quadraticCurveTo(-.53,-.46-lift*.37,0,.05);
    sky.quadraticCurveTo(.55,-.5-lift*.3,1,-lift*.9);sky.stroke();
    sky.restore();
  }
  function lakeView(t) {
    if(!lakeActive){
      sizeLake();
      lakeActive=true;
    }
    if(t-boatFrame<(constrained ? .04 : .032)&&boatFrame>=0)return;
    boatFrame=t;
    reflections(t);
    if(!sky)return;
    sky.clearRect(0,0,w,h);
    for(let i=0;i<5;i++)flight(t,i);
    for(let i=0;i<17;i++){
      const v=(t/(10+i%5*1.68)+i*.382)%1;
      const edge=i%2?.06:.94;
      const x=edge+.079*sin(t*.79-i*2.72)+.047*cos(t*1.77-i);
      const y=-.02+v*.88;
      sky.globalAlpha=Math.min(1,v*9,(1-v)*5)*.84;
      petal(sky,x*w,y*h,w*(.008+i%4*.003),t*.98+i*1.65,.72*sin(t*2.15+i),i%3>0);
    }
    sky.globalAlpha=1;
  }
  function gleam(t,ms,x,y,r) {
    if(!spark)return;
    if(!sparksActive){
      surface(spark,constrained?1:ratio);
      sparksActive=true;
    }
    spark.clearRect(0,0,w,h);
    const burst=Math.min(1,Math.max(0,(ms-840)/3500));
    const count=ms>750?46:15;
    for(let i=0;i<count;i++){
      const a=i*2.45+t*.16;
      const d=r*(.69+.26*sin(i*28)+burst*burst*(2+(i%5)));
      const light=Math.max(0,cos(t*2.27+i*1.6))**9*(1-burst);
      twinkle(spark,x+cos(a)*d,y+sin(a)*d,w*(.015+.009*(i%3)),light);
    }
  }
  // The lotus conceals the lake until the ruby tilts. Only keep both sets
  // of drawing surfaces during the short move through the gold rim.
  function draw(t,ms,age,point){
    if(!(w&&h))return;
    if(ms<5360)poolView(t,age,point.x,point.y);
    else releasePool();
    if(ms<4340)gleam(t,ms,point.x,point.y,point.radius);
    else if(sparksActive){shrink(spark.canvas);sparksActive=false}
    if(ms>=2050)lakeView(t);
    else if(lakeActive){
      shrink(sky?.canvas);shrink(lake?.canvas);
      lakeActive=false;
      boatFrame=-1;
    }
  }
  release();
  return {resize,draw,release};
};
