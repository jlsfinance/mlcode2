(() => {
  'use strict';
  const bounded = n => Math.min(1, Math.max(0,n));
  const rand = () => {
    let s = 1978;
    return () => (s = s*16807 % 2147483647)/2147483647;
  };

  // Accelerate from the brass outlet, then lose momentum to the air.
  // Reuse one soft sprite for the suspended perfume and tiny bright glints.
  window.rosewaterSpray = function(canvas, tip) {
    const ctx = canvas.getContext('2d'), random = rand();
    const vapour = document.createElement('canvas');
    vapour.width = vapour.height = 128;
    const c = vapour.getContext('2d');
    const grad = c.createRadialGradient(64,64,0,64,64,64);
    for (const [r,color] of [[0,'#fff5ea'],[.36,'#fcece4b5'],[.71,'#ffe5e044'],[1,'#fffaf000']]) grad.addColorStop(r,color);
    c.fillStyle=grad;
    c.fillRect(0,0,128,128);
    const cloud = Array.from({length:165},(_,i)=>({
      puff:i<32,delay:random()*665, life:850+random()*1310,
      speed:.45+random()*.86, spread:(random()-.5)*.83, drift:random(), size:random()
    }));
    let width, height;
    function resize() {
      const box=canvas.getBoundingClientRect();
      const ratio=Math.min(1,320/box.width,660/box.height);
      width=canvas.width=Math.round(box.width*ratio);
      height=canvas.height=Math.round(box.height*ratio);
    }
    function draw(t) {
      if (!ctx || t<120 || t>3510) {
        canvas.hidden=true;
        return;
      }
      canvas.hidden=false;
      if (!width) resize();
      const tipBox=tip.getBoundingClientRect(), box=canvas.getBoundingClientRect();
      const x0=(tipBox.left-box.left)*width/box.width, y0=(tipBox.top-box.top)*height/box.height;
      const reach=Math.min(width,height*.64);
      ctx.clearRect(0,0,width,height);
      for (const p of cloud) {
        const u=(t-145-p.delay)/p.life;
        if (u<=0 || u>=1) continue;
        const distance=(1-(1-u)**3)*p.speed*reach;
        const x=x0-distance*.48 + reach*(p.drift*1.25)*u*u;
        const y=y0+distance*(p.spread-.16)-reach*u*.13;
        const r=p.puff?1+reach*(.09+p.size*.47)*u:Math.max(.65,reach*.005*p.size*(1+u));
        ctx.globalAlpha=(p.puff ? .18 : .89)*Math.sin(Math.PI*Math.pow(u,.61));
        if (p.puff) ctx.drawImage(vapour,x-r,y-r,r*2,r*2);
        else {
          ctx.fillStyle=p.drift<.55?'#fffef4':'#fce0bd';
          ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
        }
      }
      // The overlapping plumes diffuse the entire scene during the change
      // of focus. The silhouette behind them belongs to only one scene.
      const haze=bounded((t-740)/1150);
      if (haze>0){
        ctx.globalAlpha=.98*haze*haze;
        const wash=ctx.createLinearGradient(0,0,width,height);
        wash.addColorStop(0,'#c9e5ef');wash.addColorStop(.47,'#ffead9');wash.addColorStop(1,'#e9b4ac');
        ctx.fillStyle=wash;ctx.fillRect(0,0,width,height);
        for(let i=0;i<9;i++){
          const p=cloud[i],age=bounded((t-p.delay*.8-555)/1600);
          const x=width*(.15+age*(p.drift*1.36-.23));
          const y=height*(.47+p.spread*1.55*age-.15*age);
          const r=reach*(.08+.75*age)*p.speed;
          ctx.globalAlpha=.29*haze*(1-.36*age);
          ctx.drawImage(vapour,x-r,y-r,r*2,r*2);
        }
        for(let i=66;i<119;i++) {
          const p=cloud[i], z=bounded((t-650-p.delay)/1800);
          const x=width*(p.drift-.05*z), y=height*(p.size-.135*z);
          const r=reach*.047*(1+z)*(p.speed-.27);
          ctx.globalAlpha=haze*.57*Math.sin(Math.PI*z);
          ctx.drawImage(vapour,x-r,y-r,r*2,r*2);
          ctx.globalAlpha=haze*.86*Math.sin(Math.PI*z);
          ctx.beginPath();ctx.fillStyle='#fffaf4';ctx.arc(x,y,r*.1,0,Math.PI*2);ctx.fill();
        }
      }
      ctx.globalAlpha=1;
    }
    return {draw,resize};
  };

  // Use the room in the condensation. Even its softest reflection should
  // give away nothing about the portrait on the other side of the glass.
  window.rosewaterGlass = function(canvas,reflection,button,onClear,signal,onTouch) {
    const ctx=canvas.getContext('2d');
    const soft=document.createElement('canvas');
    soft.width=13; soft.height=20;
    const points=[], wiped=new Set();
    const heart=new Path2D(button.querySelector('#trace path').getAttribute('d'));
    let aperture=0;
    let down=null, startIndex=0, active=false, ready=false, w,h;
    const track=(x,y)=>{
      // Measure only new areas of the glass so repeated taps do not
      // inadvertently finish a partially wiped portrait.
      for(let a=-3;a<=3;a++) for(let b=-2;b<=2;b++){
        const u=Math.floor(x*24)+a, v=Math.floor(y*24)+b;
        if(a*a+b*b*2.1<=10 && (u-11.5)**2+(v-11.5)**2<=144)wiped.add(24*v+u);
      }
    };
    function stroke(x,y,width) {
      const r=Math.min(w,h)*width;
      const eraser=ctx.createRadialGradient(x*w,y*h,0,x*w,y*h,r);
      eraser.addColorStop(0,'#000');eraser.addColorStop(.66,'#000e');eraser.addColorStop(1,'#0000');
      ctx.globalCompositeOperation='destination-out';ctx.fillStyle=eraser;
      ctx.fillRect(x*w-r,y*h-r,2*r,2*r);
      ctx.globalCompositeOperation='source-over';
    }
    function paint() {
      if (!ctx || !canvas.clientWidth) return;
      const random=rand(), scale=Math.min(2,devicePixelRatio||1,680/canvas.clientWidth);
      w=canvas.width=Math.max(1,Math.round(canvas.clientWidth*scale));
      h=canvas.height=Math.max(1,Math.round(canvas.clientHeight*scale));
      ctx.fillStyle='#ebe7df';
      ctx.fillRect(0,0,w,h);
      if(reflection.complete && reflection.naturalWidth) {
        const dw=reflection.naturalWidth, dh=reflection.naturalHeight;
        const blur=soft.getContext('2d');
        blur.imageSmoothingQuality='high';
        blur.drawImage(reflection,0,dh*.11,dw,dh*.61,0,0,soft.width,soft.height);
        ctx.save();
        ctx.translate(w,0);
        ctx.scale(-1,1);
        ctx.drawImage(soft,0,0,w,h);
        ctx.globalAlpha=.27;
        for(const offset of [-1,1])ctx.drawImage(soft,offset*w*.025,offset*h*.018,w,h);
        ctx.restore();
      }
      const fog=ctx.createLinearGradient(0,0,w*.45,h);
      fog.addColorStop(0,'#ecf4f6ce');fog.addColorStop(.44,'#e2f0f392');fog.addColorStop(.81,'#fbeddfb8');fog.addColorStop(1,'#fff5e5cc');
      ctx.fillStyle=fog;ctx.fillRect(0,0,w,h);
      for(let i=0;i<2100;i++){
        const x=random()*w,y=random()*h;
        const r=(.3+random()**5*1.8)*scale;
        ctx.fillStyle='rgba(255,255,255,'+(.08+random()*.21)+')';
        ctx.fillRect(x,y,r,r);
      }
      for(let i=0;i<360;i++){
        const x=random()*w,y=random()*h,r=w*(.0014+.011*random()**3);
        const bead=ctx.createRadialGradient(x-r*.1,y+r*.5,.1,x,y,r);
        bead.addColorStop(0,'#fffefa95');bead.addColorStop(.7,'#a999880e');bead.addColorStop(.98,'#51464c61');
        ctx.fillStyle=bead;
        ctx.beginPath();ctx.ellipse(x,y,r,r*(1+random()*.28),0,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.fillStyle='#fffdf6c7';ctx.arc(x-r*.32,y-r*.43,r*.26,0,Math.PI*2);ctx.fill();
      }
      for(const p of points)stroke(p.x,p.y,p.width);
      if(aperture)trace(aperture);
      ready=true;
    }
    function add(x,y,width=.16) {
      if(!ctx)return;
      if(points.length>=1800)return finish(false);
      if(!points.length)onTouch();
      points.push({x,y,width});track(x,y);stroke(x,y,width);
    }
    function point(e) {
      const b=button.getBoundingClientRect();
      return {x:bounded((e.clientX-b.x)/b.width),y:bounded((e.clientY-b.y)/b.height)};
    }
    function move(e){
      if (!active || down!==e.pointerId) return;
      const {x,y}=point(e),prev=points.at(-1);
      if(!prev) return;
      const dx=x-prev.x,dy=y-prev.y;
      const steps=Math.floor(Math.hypot(dx,dy*h/w)/.025);
      for(let i=1;i<=steps;i++) add(prev.x+dx*i/steps,prev.y+dy*i/steps);
      if(wiped.size>=82)finish(false);
    }
    function finish(auto){
      if(!active) return;
      active=false;down=null;onClear(auto);
    }
    // Consume only this glass gesture. A native fling can otherwise swallow
    // the first tap on the calendar or directions after a long swipe.
    button.addEventListener('touchstart',e=>{
      if(active&&e.cancelable&&e.touches.length===1)e.preventDefault();
    },{passive:false,signal});
    button.addEventListener('pointerdown',e=>{
      if (!active || down!==null || !e.isPrimary || e.button!==0) return;
      e.preventDefault();
      down=e.pointerId;startIndex=points.length;
      button.setPointerCapture(down);
      const p=point(e);add(p.x,p.y,.085);
      button.classList.add('writing','touched');
    },{signal});
    button.addEventListener('pointermove',move,{signal});
    button.addEventListener('pointerup',e=>{
      if(e.pointerId!==down) return;
      move(e);down=null;
      if(points.length-startIndex<=2)finish(true);
      else if(active) button.classList.remove('writing');
    },{signal});
    button.addEventListener('lostpointercapture',e=>{
      if(down===e.pointerId){down=null;button.classList.remove('writing')}
    },{signal});
    button.addEventListener('click',e=>{if(!e.detail)finish(true)},{signal});
    function trace(amount){
      if(!ctx||!amount)return;
      // A tap opens one continuous heart-shaped window from the fingertip.
      // Use the cue's own contour, keeping both heads inside the lobes.
      aperture=amount;
      const tap=points.at(-1)||{x:.5,y:.43};
      ctx.save();
      ctx.globalCompositeOperation='destination-out';
      ctx.translate(w*(tap.x+(.52-tap.x)*amount),h*(tap.y+(.39-tap.y)*amount));
      ctx.scale(w*.0094*amount,h*.0088*amount);
      ctx.translate(-50,-46);
      ctx.fillStyle=ctx.strokeStyle='#000';
      ctx.fill(heart);
      ctx.lineJoin='round';
      for(const width of [4,2,1]){
        ctx.lineWidth=width;ctx.globalAlpha=.18;ctx.stroke(heart);
      }
      ctx.restore();
    }
    function disperse(progress){
      // The last stroke becomes the centre of the clearing, even after rotation.
      const at=aperture?{x:.52,y:.39}:points.at(-1);
      if(!at||progress<=0){
        canvas.style.maskImage='';
        return;
      }
      const edge=progress*125-34;
      canvas.style.maskImage='radial-gradient(farthest-corner at '+at.x*100+'% '+at.y*100+'%,transparent '+edge+'%,black '+(edge+35)+'%)';
    }
    function reset(){
      down=null;active=false;ready=false;aperture=0;disperse(0);
      points.length=0;wiped.clear();button.classList.remove('writing','touched');
    }
    reflection.addEventListener('load',()=>{ if(ready)paint() },{signal});
    return {
      get touched(){return points.length>0},
      reset,trace,disperse,prepare(){if(!ready)paint()},resize(){if(ready)paint()},
      enable(){active=true}
    };
  };
})();
