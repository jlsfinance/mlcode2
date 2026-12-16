(() => {
  'use strict';
  const {sin,cos,PI}=Math;
  const fract=x=>x-Math.floor(x);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  function buffer(w,h){
    const img=document.createElement('canvas');
    img.width=w;img.height=h;return img.getContext('2d');
  }
  function makeLight(){
    const g=buffer(80,80);
    const fade=g.createRadialGradient(40,40,0,40,40,40);
    [[0,'#ffffeb'],[.12,'#ffeb9fce'],[.4,'#ffcd6164'],[1,'#ffae1a00']].forEach(([p,c])=>fade.addColorStop(p,c));
    g.fillStyle=fade;g.fillRect(0,0,80,80);
    return g.canvas;
  }
  // Successively shorter coverts, staggered so each eye falls between the
  // shafts behind it. Opposite rows lift with a slight delay.
  const rows=[21,18,15,12,9,6].map((count,row)=>{
    const radius=1-.163*row;
    const feathers=[];
    for(let i=0;i<count;i++){
      const a=(i-(count-1)*.5)*PI/count;
      const variation=sin(i*73.43+row*61);
      feathers.push({
        a, radius:radius*(1+(a===0?0:.012*variation)),
        width:(row===0?.204:.195-row*.005)*(1+.05*variation),
        phase:row*1.4+i*1.96, lag:.16*Math.abs(a)+row*.021
      });
    }
    return feathers;
  });

  window.morbaghScene=(canvas,train,plume,portrait,court)=>{
    const back=train.getContext('2d'),ctx=canvas.getContext('2d');
    const light=makeLight();
    const petal=new Path2D('M0 6Q-9 0 -6 -5Q-4 -8 -1 -6Q3 -8 6 -5Q8 -1 0 6');
    const star=new Path2D('M-1 0Q0 .04 0 -1.3Q.03 -.05 1 0Q0 .05 0 1.3Q-.03 .05 -1 0');
    let w=0,h=0,unit=1,lastFan=-1000,lastSpread=-1,texture,soft;
    function resize(width,height){
      w=width;h=height;unit=Math.min(w/390,h/610);
      for(const c of [back,ctx]){
        const high=c===back;
        // Only the moving layers use this pixel budget. The close-up, bird,
        // portrait and type retain the full display resolution.
        const dpr=Math.min(devicePixelRatio||1,high?1.17:1.12,Math.sqrt((high?1030000:345000)/(w*h||1)));
        c.canvas.width=Math.round(w*dpr);c.canvas.height=Math.round(h*dpr);
        c.setTransform(dpr,0,0,dpr,0,0);
      }
      lastSpread=-1;
    }
    function textureAt(width){
      const tmp=buffer(width,width*3);
      tmp.imageSmoothingQuality='high';
      tmp.drawImage(plume,0,0,width,width*3);
      return tmp.canvas;
    }
    function fan(t,pose,still){
      if(!plume.naturalWidth||!pose.long)return;
      if(!texture){texture=textureAt(100);soft=textureAt(76)}
      const {x,hub,long,spread}=pose;
      const open=spread>.999;
      const breeze=still?0:1;
      back.clearRect(0,0,w,h);
      back.save();back.translate(x,hub);
      // Rotate each shaft about a common socket. The outermost feathers
      // roll into view last. A slow wave runs from left to right on hold.
      const maxAngle=1.12+.43*spread;
      const length=long*(.56+.44*spread);
      const base=back.createRadialGradient(0,0,0,0,0,length*.9);
      base.addColorStop(0,'#18361d');base.addColorStop(.41,'#255630');
      base.addColorStop(.79,'#679140');base.addColorStop(1,'#87a25000');
      back.fillStyle=base;
      back.beginPath();back.moveTo(0,0);
      back.arc(0,0,length*.91,-PI/2-maxAngle,-PI/2+maxAngle);
      back.closePath();back.fill();
      for(let j=0;j<rows.length;j++){
        const row=rows[j];
        for(const f of row){
          const k=clamp((spread-f.lag*.69)/(1-f.lag*.78));
          const lift=k+.11*sin(PI*k);
          const tip=long*f.radius*(.56+.44*lift);
          const shake=sin(t*2.18+f.phase+f.a*6);
          const wave=.011*shake+.013*sin(1.45*t+3*f.a);
          const angle=f.a*(.72+.28*lift)+(f.a===0&&open?0:wave*breeze);
          const rotate=angle+.009*breeze*sin(4*t+f.phase);
          const dx=tip*sin(angle),dy=-tip*cos(angle);
          const size=f.width*long*(.45+.55*lift);
          if(x+dx+size<0||x+dx-size>w){
            if(Math.abs(angle)>1.42)continue;
          }
          back.save();back.translate(dx,dy);back.rotate(rotate);
          // The outer rows tuck under the next ones. Skip the hidden part of
          // each shaft to reduce alpha blending on every frame.
          const img=j<3?texture:soft;
          const portion=j<3 ? .49 : j===3 ? .62 : 1;
          back.drawImage(img,0,0,img.width,img.height*portion,-size*.5,0,size,tip*1.01*portion);
          back.restore();
        }
      }
      // Iridescence changes with the angle to the light, never the view
      // position. Keep the moving band off the bird's breast and the sky.
      back.globalCompositeOperation='source-atop';
      const beam=Math.sin(t*.98)*length*.96;
      const sheen=back.createLinearGradient(beam-length*.33,0,beam+length*.32,-.15*length);
      sheen.addColorStop(0,'#a7ebf200');sheen.addColorStop(.49,'#e6ffbd3b');sheen.addColorStop(1,'#ffe37d00');
      back.fillStyle=sheen;back.fillRect(-long,-long,long*2,long);
      back.restore();
    }
    function glow(x,y,r,a){
      if(a<=0)return;
      ctx.globalAlpha=Math.min(1,a);
      ctx.drawImage(light,x-r,y-r,2*r,2*r);
    }
    function gleam(x,y,r,a,angle){
      if(a<.02)return;
      glow(x,y,r*2,a);
      ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.rotate(angle);
      ctx.globalAlpha=a;ctx.fillStyle='#fffbd4';ctx.fill(star);ctx.restore();
    }
    const wing=new Path2D('M0 1C-5 -6 -12 -9 -15 -6C-17 -2 -10 4 -7 4C-15 10 -6 14 -3 8Z');
    const gold=new Path2D('M-2 0Q-12 -8 -14 -5Q-11 1 -4 2Q-12 8 -7 9L-3 7Z');
    // Saffron butterflies bank into the light. Wing pairs hinge about the
    // thorax; the lower wing is briefly foreshortened on each turn.
    function butterfly(x,y,size,phase,bank){
      ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.rotate(bank);
      ctx.globalAlpha=.91;ctx.lineWidth=.8;ctx.strokeStyle='#492916';
      for(const side of [-1,1]){
        ctx.save();
        const roll=Math.sin(phase*13);
        const sweep=.6*roll;
        ctx.transform(side*(.63+.33*roll+.11*side),sweep*.41,0,1,0,0);
        ctx.fillStyle='#663119';ctx.fill(wing);
        ctx.fillStyle='#f5ac2a';ctx.fill(gold);
        ctx.beginPath();ctx.moveTo(0,2);ctx.quadraticCurveTo(-4,0,-13,-5);
        ctx.moveTo(0,2);ctx.quadraticCurveTo(-6,3,-8,8);ctx.stroke();ctx.restore();
      }
      ctx.fillStyle='#442717';ctx.beginPath();ctx.ellipse(0,2,1.1,6,0,0,2*PI);ctx.fill();
      ctx.restore();
    }
    function life(t,ms,pose){
      const before=1-smooth((ms-5550)/750),after=smooth((ms-8100)/790);
      if(before>0 && w<h){
        if(court.src.includes('/court.webp'))glow(w*.18,h*.421,w*(.32+.049*sin(t*1.1)),before*(.6+.17*sin(t*.77)));
        const f=fract(t*.0805+.025);
        const flight=Math.sin(f*PI);
        if(ms<1800&&flight>.08){
          butterfly(w*(f*1.28-.14),h*(.37+.035*sin(f*13)+.014*cos(f*17)),unit*(.55+.28*flight),t,-.32+.3*cos(f*12));
        }
        for(let i=0;i<6;i++){
          const a=(i-2.5)*.324*(.72+.28*pose.spread);
          const len=pose.long*(.46+.35*pose.spread);
          gleam(pose.x+len*sin(a),pose.hub-len*cos(a),9*unit,(.5+.5*sin(1.7*t-i*1.69))**12*before,.6*t);
        }
      }
      if(after>0&&w<h){
        const s=Math.max(w/864,h/1821);
        const at=(x,y,r,a)=>glow((w-864*s)*.5+x*s,(h-1821*s)*.34+y*s,r*s,after*a);
        if(portrait.src.includes('/palace.webp')){
          at(17,379,376,.23+.13*sin(t*.87));
          at(842,1420,308,.2+.1*sin(t*.62));
          for(let i=0;i<8;i++)at(87+103*i,895-135*sin(i*PI/7),36,(.5+.5*cos(i*4.2+t*1.3))**5*.8);
        }
        const f=fract((t-8)*.044);
        if(f<.69){
          const u=f/.69;
          butterfly(w*(1.12-u*1.24),h*(.425+.027*sin(11*u)+.013*sin(28*u)),unit*(.54+.23*sin(u*PI)),t,.5*sin(9*u)+.3);
        }
      }
      const drift=ms>=7100?after:before;
      for(let i=0;i<32;i++){
        const y=fract(i*.785+t*(.032+.012*(i%5)));
        const spin=t*(1+i%3*.47)+i*3.76;
        const x=fract(i*.371+.091*sin(i*3.21+t*.93)+.065*y);
        const size=unit*(.44+.56*fract(i*.316));
        const edge=x<.16||x>.84;
        const opacity=(edge?.86:y<.41?.19:.47)*drift*clamp(12*Math.min(y,1-y));
        if(i%4===0){glow(x*w,y*h,8*size,opacity);continue}
        ctx.save();ctx.translate(x*w,y*h);ctx.rotate(spin*.81);ctx.scale(size*cos(spin),size*.85);
        ctx.globalAlpha=opacity;ctx.fillStyle=['#f59c0c','#ed8302','#e45850','#ffd453','#cb3540'][i%5];
        ctx.fill(petal);ctx.restore();
      }
    }
    function opening(t,ms,pose){
      const {fly,iris,irisX,irisY,radius}=pose;
      if(ms>5870&&iris<1){
        const a=smooth((ms-5870)/1280)*(1-iris);
        const centre=Math.hypot(fly*fly*unit*17,radius);
        ctx.save();
        ctx.globalAlpha=a*.94;ctx.lineWidth=unit*2;ctx.strokeStyle='#ffcf70';
        ctx.beginPath();ctx.arc(irisX,irisY,centre+1,0,PI*2);ctx.stroke();
        ctx.lineWidth=unit*.86;ctx.beginPath();ctx.arc(irisX,irisY,centre+7,0,PI*2);ctx.stroke();
        ctx.restore();
        for(let i=0;i<55;i++){
          const angle=i*2.4+t*.86;
          const r=centre+10+unit*28*sin(angle*3+i+t*4);
          glow(irisX+r*cos(angle),irisY+r*sin(angle),unit*(6+i%9),a);
        }
      }
    }
    function draw(clock,ms,pose,still){
      const t=clock/1000;
      if(ms<8280 && (lastSpread!==pose.spread || (!still&&ms<5500&&clock-lastFan>67))){
        fan(t,pose,still);
        lastFan=clock;lastSpread=pose.spread;
      }
      ctx.clearRect(0,0,w,h);
      if(!still){life(t,ms,pose);opening(t,ms,pose)}
      ctx.globalAlpha=1;
    }
    return {draw,resize};
  };
})();
