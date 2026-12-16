(() => {
  'use strict';
  const tau=2*Math.PI;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const fade=(x,a,b)=>smooth((x-a)/(b-a));
  const cycle=x=>x-Math.floor(x);

  // Texture sprites keep the cost of the firelight independent of the
  // source photograph's size, including during the passage through the arch.
  function texture(size,paint){
    const el=document.createElement('canvas');
    el.width=el.height=size;
    paint(el.getContext('2d'),size);
    return el;
  }
  const halo=texture(96,(c,s)=>{
    const shade=c.createRadialGradient(48,48,0,48,48,48);
    for(const [pos,colour] of [[0,'#fffade'],[.09,'#ffe592ef'],[.22,'#ffae38b0'],[.5,'#ff7e262c'],[1,'#ff692200']])
      shade.addColorStop(pos,colour);
    c.fillStyle=shade;
    c.fillRect(0,0,s,s);
  });

  window.createWishSky=function(canvas){
    const ctx=canvas.getContext('2d');
    let w,h,unit,wide,seed=8745;
    const random=()=>(seed=seed*16807%2147483647)/2147483647;
    // Plain rice paper in the distance lets the peacock lantern remain
    // distinctive even after it joins the crowd.
    const paper=['#bc4931','#d86e28','#c44a36'].map((tone,i)=>texture(192,(c,s)=>{
      c.drawImage(halo,0,0,s,s);
      c.save();c.translate(96,95);c.scale(1,1+i*.1);
      const gradient=c.createLinearGradient(0,-44,0,44);
      gradient.addColorStop(0,tone);
      gradient.addColorStop(.36,i===2?'#fa9053':'#ffb440');
      gradient.addColorStop(.79,'#ffe88e');
      gradient.addColorStop(1,'#d7621b');
      c.fillStyle=gradient;c.beginPath();
      c.moveTo(-33,-37);
      c.bezierCurveTo(-38,-50,36,-49,34,-37);
      c.quadraticCurveTo(38,2,23,40);
      c.quadraticCurveTo(0,47,-23,40);
      c.quadraticCurveTo(-38,6,-33,-37);
      c.fill();
      c.strokeStyle='#a942213b';c.lineWidth=1.8;
      for(const x of [-23,-10,12,24]){
        c.beginPath();c.moveTo(x,-41);c.quadraticCurveTo(x*1.12,0,x*.65,40);c.stroke();
      }
      c.fillStyle='#ffefab';c.beginPath();c.ellipse(0,40,23,4,0,0,tau);c.fill();
      c.restore();c.drawImage(halo,36,68,120,120);
    }));
    const stars=Array.from({length:105},()=>({
      x:.053+.894*random(),y:random(),r:.0009+.0022*random(),phase:random()*tau
    }));
    const wishes=Array.from({length:26},(_,i)=>({
      side:i%2?1:-1, phase:cycle(i*.618), speed:14+random()*21, x:random(),
      drift:random()*tau, width:.009+.035*random()**2, type:i%3
    }));
    const dust=Array.from({length:51},()=>({
      phase:random(),x:random(),fall:random()*7+3,y:random(),size:random()
    }));
    // Both trails share a point at the top of the heart. Small variations in
    // speed and gravity loosen the outline as the last few sparks fall away.
    const sparks=Array.from({length:300},(_,i)=>{
      const a=tau*i/300,s=Math.sin(a);
      return {
        x:.015*s*s*s*16,
        y:-.014*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),
        born:4390+Math.min(i,300-i)/150*1310+random()*48,
        speed:.89+.24*random(),dx:random()-.5,dy:random()-.5,r:.7+random()*.95
      };
    });
    const ripples=[[.057,.78],[.907,.798],[.13,.75],[.064,.804],[.11,.823],[.93,.813],[.945,.769],[.097,.742]];
    function resize(width,height){
      if(!ctx||!width||!height)return;
      wide=width/height>=1.6;
      const scale=Math.min(devicePixelRatio||1,1.6,(wide?1050:620)/width,1320/height);
      canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
      ctx.setTransform(scale,0,0,scale,0,0);
      w=width;h=height;unit=wide?h*.63:w;
    }
    function light(x,y,r,a){
      if(a<.01)return;
      ctx.globalAlpha=clamp(a);
      ctx.drawImage(halo,x-r,y-r,2*r,2*r);
    }
    function spark(x,y,r,a){
      if(a<.02)return;
      light(x,y,7*r,a*.74);
      ctx.globalAlpha=clamp(a);
      ctx.fillStyle='#fffbe1';
      ctx.fillRect(x-r*.65,y-r*.65,r*1.3,r*1.3);
    }
    function float(x,y,width,angle,opacity,index){
      if(opacity<.01)return;
      ctx.save();
      ctx.globalAlpha=clamp(opacity);
      ctx.translate(x,y);
      ctx.rotate(angle);
      const size=width*2.6;
      ctx.drawImage(paper[index],-size/2,-size/2,size,size);
      ctx.restore();
    }
    function heart(t,now){
      if(t<3370||t>8070)return;
      const cx=w*.5,cy=h*.26;
      if(t<5050){
        for(const dir of [-1,1]){
          for(let i=0;i<30;i++){
            const p=clamp((t-3370-8*i)/1020);
            const y=cy+(.36*(1-p)-.07*p)*unit;
            const x=cx+dir*(1-p)**1.6*.5*unit;
            spark(x,y,1.8-i*.047,(1-i/30)*fade(p,0,.19)*(1-fade(t,4390,4740)));
          }
        }
      }
      for(const p of sparks){
        const time=(t-p.born)*.001;
        if(time<0)continue;
        const drift=Math.max(0,(t-6120)*.001);
        const x=cx+unit*(p.x+p.dx*(.012+.044*drift*drift));
        const y=cy+unit*(p.y+p.dy*(.014+.047*drift*drift)+.052*drift*drift);
        const brightness=(1-fade(t,6180,7380+p.speed*290))*(.7+.3*Math.cos(now*12+p.r*17));
        spark(x,y,p.r,brightness);
        if(time<.08)light(x,y,unit*.052,.43*(1-time/.08));
      }
    }
    function draw(clock,t){
      if(!ctx||!w)return;
      const now=clock*.001;
      const takeoff=fade(t,0,3400),settle=fade(t,3030,6080);
      const air=fade(t,370,3440)*(1-fade(t,4100,7220));
      const ceiling=.134*(1-takeoff),horizon=.62+air*.37-.105*settle;
      ctx.clearRect(0,0,w,h);
      for(const p of stars){
        const x=w*p.x, y=(ceiling+cycle(p.y+.28*takeoff-.23*settle)*(horizon-ceiling))*h;
        const twinkle=.48+.46*Math.sin(p.phase+now*(.92+p.r*320));
        const edge=fade(Math.abs(.5-p.x),.12,.37);
        ctx.globalAlpha=twinkle*(.34+.49*edge);
        ctx.fillStyle='#fffae2';
        ctx.beginPath();ctx.arc(x,y,p.r*unit,0,tau);ctx.fill();
        if(p.r>.00265&&edge>.56&&twinkle>.6)light(x,y,unit*.022,.49*twinkle);
      }
      // Warm paper lights rise on different paths at different depths.
      // Leave the type clear while the side of the sky keeps moving.
      for(const p of wishes){
        const z=cycle(p.phase+now/p.speed);
        const y=h*(horizon-(horizon-ceiling)*z);
        const margins=.30+.115*fade(y/h,.02,.19)*(1-fade(y/h,.23,.48));
        const lane=.11+.305*p.x;
        const resting=wide ? .29+.18*p.x : margins+(.47-margins)*p.x;
        const x=w*.5+p.side*(lane+(resting-lane)*settle)*unit;
        const drift=Math.sin(z*7+p.drift)*.034*unit;
        const edge=fade(Math.abs(x-w*.5)/unit,.24,.33);
        const visible=fade(z,0,.1)*(1-fade(z,.91,1))*(.88+.12*Math.sin(now*2+p.drift));
        const reach=wide?(1+settle*(w/unit-1)):1;
        float(w*.5+(x-w*.5)*reach+drift*(1-.5*settle),y,p.width*unit*(1-z*.44),
          Math.sin(now*.85+p.drift)*.18,visible*(air+(1-air)*edge)*.9,p.type);
      }
      if(t>690&&t<6650){
        for(const [start,x,v,duration] of [[690,-.38,.17,4090],[1350,.42,.13,3570],[1760,-.16,.077,3540],[1860,.24,.093,3130],[2200,-.48,.32,3630],[2880,.49,.26,3450]]){
          const p=clamp((t-start)/duration);
          const y=h*(1.24-1.52*p);
          float(w*.5+unit*(x+.11*Math.sin(t*.0012+x*5)),y,unit*v*(1-.46*p),.18*Math.sin(p*7+x),fade(p,0,.24)*(1-fade(p,.8,1)),start%3);
        }
      }
      for(const p of dust){
        const q=cycle(p.phase+now/p.fall);
        const x=w*(p.x+.033*Math.sin(q*6+p.phase*13));
        const y=h*(1.05-q*(.39+.48*air+.09*settle));
        const edge=fade(Math.abs(.5-p.x),.13,.36);
        spark(x,y,.47+p.size*1.05,Math.sin(q*Math.PI)*(.19+.75*edge+air*.55));
      }
      if(settle>.88&&!wide){
        for(const [i,[x,y]] of ripples.entries()){
          const glint=Math.max(0,Math.sin(now*(1.46+i*.17)+i))**2;
          ctx.globalAlpha=glint*.72;ctx.fillStyle='#ffe2a0';
          ctx.fillRect(w*(x-.016*glint),h*y,glint*w*.032,1);
        }
      }
      heart(t,now);
      ctx.globalAlpha=1;
    }
    return {resize,draw};
  };
})();
