(() => {
  'use strict';
  const { sin, cos, PI } = Math;
  const circle = PI * 2;
  const frac = x => x - Math.floor(x);
  function ramp(t, a, b) {
    const x = Math.min(1, Math.max(0, (t-a)/(b-a)));
    return x*x*(3-2*x);
  }
  // Cache soft light and out-of-focus crystals once, not per flake.
  function sprite(colours) {
    const s = document.createElement('canvas');
    s.width = s.height = 96;
    const ctx = s.getContext('2d'), grad = ctx.createRadialGradient(48,48,0,48,48,48);
    for (const [p,colour] of colours) grad.addColorStop(p,colour);
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,96,96);
    return s;
  }
  window.snowfallScene = (canvas, portrait) => {
    const ctx = canvas.getContext('2d');
    const gold = sprite([[0,'#fffbe5'],[.08,'#fff4bbee'],[.3,'#ffb04661'],[1,'#ff962200']]);
    const ice = sprite([[0,'#ffffff'],[.23,'#ffffffda'],[.63,'#fffafc70'],[1,'#f6f4ff00']]);
    const halo = sprite([[0,'#fff8e5'],[.5,'#ffe39e40'],[1,'#ffb04c00']]);
    // Seed once to avoid locking the tumble phase to the depth of a flake.
    const seeds=Array.from({length:164},(_,i)=>({
      phase:frac(i*.381966)*circle, depth:frac(sin(11.27*i+1.24)*7218),
      vertical:frac(sin(17.85*i)*5037), radius:445*Math.sqrt(frac(sin(3.77*i+1)*9921))
    }));
    const ray = new Path2D('M0 -1Q.03 -.06 .68 0Q.03 .06 0 1Q-.03 .06 -.68 0Q-.03 -.06 0 -1');
    let width=0,height=0,u=0,veil;
    function resize(w,h){
      width=w;height=h;u=Math.min(w/390,h/560);
      // Only soft atmospheric light lives here. Keep the camera buffer within a
      // phone-sized budget regardless of the device pixel ratio or glass zoom.
      const dpr=Math.min(1.25,devicePixelRatio||1,Math.sqrt(342000/(w*h||1)));
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      veil=ctx.createLinearGradient(0,0,0,h);
      veil.addColorStop(0,'#d0dced');veil.addColorStop(.5,'#ffe8d5');veil.addColorStop(1,'#e7e5f3');
    }
    function clear(){ctx.clearRect(0,0,width,height)}
    function spot(tex,x,y,size,a){
      if(a<=.003||size<=0)return;
      ctx.globalAlpha=Math.min(a,1);ctx.drawImage(tex,x-size,y-size,2*size,2*size);
    }
    function star(x,y,s,a,angle){
      if(a<.02)return;
      spot(gold,x,y,1.3*s,a);
      ctx.save();
      ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,s);ctx.globalAlpha=a;
      ctx.fillStyle='#fffdf6';ctx.fill(ray);ctx.rotate(PI/4);ctx.scale(.49,.54);ctx.fill(ray);
      ctx.restore();
    }
    // Batch each depth band in one draw. Hundreds of individual translucent
    // path fills are disproportionately expensive over the glass clip.
    const bands=Array.from({length:5},()=>[]);
    function dot(x,y,size,alpha){
      if(alpha>.05)bands[Math.min(4,Math.floor(5*alpha))].push(x,y,size);
    }
    function dust(){
      for(let b=0;b<bands.length;b++){
        const list=bands[b];
        if(!list.length)continue;
        ctx.globalAlpha=(b+.5)/5;
        ctx.beginPath();
        for(let i=0;i<list.length;i+=3){
          const x=list[i],y=list[i+1],r=list[i+2];
          ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,circle);
        }
        ctx.fill();list.length=0;
      }
    }
    // The photo, the glass reflection and the chamber use one local space.
    // Relative to the foot, the sphere's centre is 756px up on a 1199px plate.
    function glass(t,ms,pose){
      if(!pose.span)return;
      const {span,angle,scale}=pose;
      ctx.save();
      ctx.translate(pose.x,pose.y);ctx.rotate(angle);
      const k=span*scale/1199;
      ctx.scale(k,k);ctx.translate(-600,-1286);
      const wake=ramp(ms,0,1150)*(1-ramp(ms,2600,5350));
      const heat=ramp(ms,350,2380);
      const swirl=ramp(ms,0,3270)*1.25+ramp(ms,4180,6730)*.63;
      const drawHeart=ramp(ms,1440,2870)*(1-ramp(ms,4200,5480));
      const dive=ramp(ms,4950,6600);
      const jiggle=Math.abs(angle)*4;
      // Small tungsten sources, placed on the toy chalet and fairy lights.
      for(const [x,y] of [[565,562],[646,564],[601,650],[482,670],[714,665],[600,476]]){
        spot(gold,x,y,54+heat*46,.34+.15*sin(t*2.6+x)+heat*.37);
      }
      ctx.save();
      ctx.beginPath();ctx.arc(595,529,493,0,circle);
      ctx.clip();ctx.beginPath();ctx.rect(90,30,1030,910);ctx.clip();
      ctx.fillStyle='#fffded';
      // Convection in a sphere. Near crystals fall faster, the back half
      // counter-rotates on shake, then buoyancy loses to gravity.
      const count=ms>0||jiggle>.04?seeds.length:52;
      for(let i=0;i<count;i++){
        const {phase,depth:d,vertical,radius:radial}=seeds[i];
        const lift=frac(vertical+t*(.082+.063*d));
        const a=phase+swirl*circle*(.72+d*.41)+(d-.48)*t*.49-angle*1.8;
        let y=(lift-.5)*895;
        let x=sin(a)*radial*Math.sqrt(Math.max(0,1-y*y/225625));
        const force=Math.min(1,wake*.86+jiggle*.67);
        const depth=(.5+.5*cos(a));
        const offset=cos(a)*radial;
        y+=(offset*.9-y)*force;
        x+=force*33*sin(a+t*1.5);
        if(i<108&&drawHeart>0){
          const q=i*circle/108;
          const hx=316*sin(q)**3;
          const hy=-(13*cos(q)-5*cos(2*q)-2*cos(3*q)-cos(4*q))*17-60;
          x+=(hx-x)*drawHeart;
          y+=(hy-y)*drawHeart;
        }
        const strength=i<52?.72:Math.min(1,wake+jiggle+dive*.64);
        if(strength<.02)continue;
        const inHeart=i<108?drawHeart:0;
        const size=(1.1+d*3.6+2*depth+inHeart*1.6);
        const alpha=strength*(.52+.28*depth)+(.23+.09*sin(4*t+phase*3))*inHeart;
        if((inHeart>.02&&i%3===0)||i%17===0)spot(gold,x+594,y+524,size*5.5,alpha*.96);
        dot(x+594,y+524,size,Math.min(1,alpha));
      }
      dust();
      const shimmer=(.5+.5*sin(1.35*t))**10;
      star(521,748,28+50*shimmer,.33+shimmer*.67,.19+.62*sin(t*.6));
      star(749,840,36,(.5+.5*cos(2*t+.2))**10,t*.25);
      // Curved highlights slide over the surface as the crystal rocks.
      const theta=3.76+.21*sin(t*.95)-angle;
      ctx.beginPath();ctx.arc(594,529,475,theta-.12,theta+.16);
      ctx.lineCap='round';ctx.strokeStyle='#fff7ed';ctx.globalAlpha=.32;ctx.lineWidth=6;ctx.stroke();
      spot(ice,594+475*cos(theta),529+475*sin(theta),69,.52);
      ctx.restore();
      if(scale<1.5){
        star(593,1056,27,(.5+.5*sin(t*2.22))**6,t*.35);
        star(322,1173,32,(.5+.5*cos(t*1.83))**9,-t*.24);
      }
      ctx.restore();
    }
    const corners=[[.033,.025],[.035,.116],[.057,.238],[.148,.064],[.184,.025],[.983,.099],[.942,.225],[.803,.016],[.903,.17],[.024,.951],[.082,.975],[.761,.963]];
    function candles(t){
      if(width>height)return;
      for(const [x,y] of corners){
        const a=(.5+.5*sin(t*2.12+101*y))**2;
        spot(gold,x*width,y*height,u*(8+22*a),a*.88);
      }
      spot(halo,.033*width,.453*height,width*(.31+.08*sin(t*.83)),.63);
    }
    function valley(t,alpha){
      if(width>height||!alpha||!portrait.src.includes('/winter.webp'))return;
      const s=Math.max(width/863,height/1823);
      ctx.save();ctx.translate((width-863*s)*.5,(height-1823*s)*.42);ctx.scale(s,s);
      spot(halo,110,936,230+32*sin(t*.71),alpha*(.68+.26*sin(t*1.1)));
      for(const [x,y] of [[76,1202],[27,1317],[119,1362],[724,1291],[780,1231],[807,1168],[828,1397],[782,1370]]){
        const pulse=(.5+.5*sin(2.19*t+x*.937))**3;
        spot(gold,x,y,24+pulse*35,alpha*(.21+pulse*.67));
      }
      star(519,1023,20,alpha*(.5+.5*sin(t*1.52))**13,t*.24);
      ctx.restore();
    }
    function flakes(t,ms){
      ctx.fillStyle='#fff';
      for(let i=0;i<92;i++){
        const d=frac(i*.63234), wind=sin(t*.37+.08*i)+.55*sin(t*.63+i*3.12);
        const y=frac(.021+i*.38214+t*(.027+.078*d*d));
        const x=frac(i*.23377+t*(.006+d*.02)+.043*wind);
        const dim=(x>.18&&x<.82&&y<(ms>6450?.43:.26))?.49:1;
        const a=dim*(.42+.52*d)*Math.min(1,y*20,(1-y)*19);
        if(i%9===0)spot(ice,x*width,y*height,(3+6*d)*u,a*.77);
        else dot(x*width,y*height,(.53+1.6*d*d)*u,a);
      }
      dust();
    }
    function passage(ms){
      if(ms<5690||ms>=7550)return;
      const whiten=ramp(ms,5870,6390)*(1-ramp(ms,6520,7550));
      ctx.globalAlpha=whiten;ctx.fillStyle=veil;ctx.fillRect(0,0,width,height);
      const through=ramp(ms,5640,7600);
      const size=Math.max(width,height);
      for(let i=0;i<62;i++){
        const depth=frac(i*.531+through*.67);
        const r=(.018+.58*depth**2)*size;
        const phi=i*2.4+through*1.18;
        spot(i%3?ice:gold,width*.485+cos(phi)*r,height*.51+sin(phi)*r,
          (3+34*depth**3)*u,whiten*.94);
      }
      spot(halo,width*.475,height*.51,whiten*width*.76,whiten);
    }
    function draw(clock,ms,pose){
      const t=clock/1000;
      clear();
      if(ms<6450){
        if(ms<5700)candles(t);
        if(ms<6290)glass(t,ms,pose);
      }
      else valley(t,ramp(ms,7830,8550));
      passage(ms);
      flakes(t,ms);
      ctx.globalAlpha=1;
    }
    return {resize,clear,draw};
  };
})();
