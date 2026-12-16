(() => {
  'use strict';
  const {sin,cos,PI}=Math;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function ease(x){
    const p=clamp(x);
    return p*p*(3-2*p);
  }
  // Cached strokes and a small light sprite keep the idle scene inexpensive.
  function halo(){
    const s=document.createElement('canvas');
    s.width=s.height=96;
    const c=s.getContext('2d'), g=c.createRadialGradient(48,48,0,48,48,48);
    for(const [p,color] of [[0,'#fffce3'],[.09,'#fff6cddf'],[.23,'#ffdda872'],[.48,'#ffc27b35'],[1,'#fbb05d00']])g.addColorStop(p,color);
    c.fillStyle=g;c.fillRect(0,0,96,96);
    return s;
  }
  function ellipse(c,x,y,rx,ry,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*PI);c.fill();
  }
  window.serenadeBreeze=canvas=>{
    const c=canvas.getContext('2d'), light=halo();
    const petal=new Path2D('M0 6 C-1 3 -10 -2 -6 -6 Q-4 -8 0 -6 C7 -9 9 -1 0 6Z');
    const clef=new Path2D('M0 1V-15Q3 -11 5 -10Q8 -7 5 -4Q6 -8 1 -9V1Z');
    let w=0,h=0,scale=1;
    const glow=(x,y,r)=>c.drawImage(light,x-r,y-r,r*2,r*2);
    function resize(width,height){
      w=width;h=height;
      const dpr=Math.min(devicePixelRatio||1,1.65);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      c.setTransform(dpr,0,0,dpr,0,0);
      scale=Math.min(w/390,h/660);
    }
    function clear(){c.clearRect(0,0,w,h)}
    function glint(x,y,r,strength){
      c.save();
      c.translate(x,y);
      c.globalAlpha=clamp(strength);
      glow(0,0,2*r);
      c.rotate(.22);
      c.fillStyle='#fffce8';
      c.beginPath();
      for(let i=0;i<4;i++){
        c.lineTo(r,0);c.quadraticCurveTo(0,0,0,r);c.rotate(PI/2);
      }
      c.fill();c.restore();
    }
    function breeze(sec,open){
      for(let i=0;i<18;i++){
        const near=(i%4===1);
        const y=(i*.618+sec*(.046+(i%7)*.005))%1;
        const spin=sec*(1+i%4*.43)+i*3;
        const x=((i*.371)%1+.082*sin(sec*.66+i*1.24)+.026*sin(spin*1.5)+1)%1;
        const inside=x>.15&&x<.85;
        const busy=inside&&(y<.46||(x>.3&&x<.82&&y<.74));
        const alpha=open ? (busy ? .19 : .73) : (inside ? .24 : .67);
        c.save();
        c.translate(x*w,y*h);
        c.rotate(spin*.67);
        const sz=scale*(near?1.12:.4+i%4*.125);
        c.scale(sz*cos(spin),sz);
        c.globalAlpha=alpha*clamp(12*Math.min(y,1-y));
        c.fillStyle=['#dc94a2','#c45764','#ffd1b8','#d39b58','#e78f88'][i%5];
        c.fill(petal);
        c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(0,-3,-5,-6);
        c.strokeStyle='#fff0d991';c.lineWidth=1.4;c.stroke();
        c.restore();
      }
    }
    function swallows(sec,ms){
      if(ms<5100||w>h)return;
      const pass=(sec%18)/12;
      for(let i=0;i<5;i++){
        const x=pass*1.37-.1-i*.046;
        if(x<-.05||x>1.05)continue;
        const y=.457-.03*sin(x*PI)+.008*sin(i*4+sec*1.6)+i*.005;
        const wing=.5+.68*sin(sec*7+i*7.8);
        c.save();
        c.translate(x*w,y*h);
        const r=scale*(1.2-i*.125);
        c.scale(r,r);
        c.globalAlpha=.55*ease((ms-5100)/950);
        c.fillStyle='#4b5356';
        c.beginPath();
        c.moveTo(-6,-3*wing);c.quadraticCurveTo(-1,-3*wing,0,0);
        c.quadraticCurveTo(2,-4*wing,6,-4*wing);
        c.quadraticCurveTo(3,-2*wing,0,1.4);
        c.quadraticCurveTo(-3,-2*wing,-6,-3*wing);
        c.fill();c.restore();
      }
    }
    // Notes lift off the needle. Scale their origin with the camera in deck coordinates.
    function melody(ms,span,cx){
      if(ms<1090 || ms>4380)return;
      for(let i=0;i<12;i++){
        const start=1090+142*i,u=(ms-start)/1660;
        if(u<=0||u>=1)continue;
        const lead=ease((start-1560)/3860);
        const z=span*Math.pow(3.75,lead);
        const x=cx+(w/2-cx)*lead+z*.269+span*(.065*sin(u*9+i*.85)-.54*u);
        const y=h/2+z*.149-h*(.62*u-.043*sin(u*PI*2));
        c.save();c.translate(x,y);
        c.globalAlpha=.96*sin(u*PI);
        const size=scale*(.64+(i%3)*.27+u*.44);
        c.scale(size,size);c.rotate(-.08+.46*sin(i*1.25+u*7));
        glow(0,-5,16);
        c.fillStyle='#ffdd91';c.strokeStyle='#793806af';c.lineWidth=.55;
        c.fill(clef);c.stroke(clef);ellipse(c,-2,.5,3.7,2.5,-.48);c.stroke();
        c.restore();
      }
    }
    function draw(clock,ms,span,center){
      clear();
      const sec=clock*.001;
      c.save();
      if(ms<3020){
        const z=ease((ms-1560)/3860);
        const x=center+(w/2-center)*z;
        const unit=span*Math.pow(3.75,z);
        // Keep the moving highlight on the left arc, away from the needle.
        const a=PI+1.05*sin(.56*sec);
        glint(x+cos(a)*unit*.378,h/2+sin(a)*unit*.378,scale*10,(1-z)*(.48+.4*sin(sec*2.9)));
        glint(x+unit*.427,h/2-unit*.305,scale*8,(1-z)*(.45+.42*sin(sec*2.5)));
        if(ms===0)glint(x,h/2,scale*8,(.36+.36*sin(sec*3)));
        if(ms>850)glint(x+unit*.269,h/2+unit*.149,scale*18,Math.exp(-(((ms-1230)/325)**2)));
      }
      melody(ms,span,center);
      if(ms>3260&&ms<6070){
        const f=ease((ms-3670)/2270);
        const r=f*Math.hypot(w,h)*.51;
        const x=center+(w/2-center)*ease((ms-1560)/3860);
        const flash=Math.exp(-(((ms-3820)/390)**2));
        c.globalAlpha=flash;
        glow(x,h/2,scale*130);
        const strength=ease((ms-3370)/500)*(1-ease((ms-4960)/1000));
        if(r>0){
          c.globalAlpha=strength*.88;
          c.lineWidth=scale*1.8;c.strokeStyle='#fff8d4';
          c.beginPath();c.arc(x,h/2,r,0,2*PI);c.stroke();
          for(let i=0;i<110;i++){
            const a=2*PI*i/110+sec*.24;
            const rr=r+sin(2.4*i+sec*.95)*r*.018;
            c.globalAlpha=strength*(.58+.28*sin(i*4.1+sec*6));
            glow(x+cos(a)*rr,h/2+sin(a)*rr,scale*(10+i%6*2.5));
          }
        }
      }
      if(ms>4200){
        c.globalAlpha=(.55+.11*sin(sec*1.65))*ease((ms-4200)/1650);
        glow(w*.93,h*.53,scale*174);
      }
      for(let i=0;i<36;i++){
        const y=1-(.623*i+sec*(.013+i%4*.006))%1;
        const x=((.77*i)%1+.034*sin(i*31.4+sec*.57));
        c.globalAlpha=(.25+.23*sin(sec*1.8+i))*(ms<3800||y>.47 ? .96 : .4);
        glow(x*w,y*h,scale*(2+i%7));
      }
      breeze(sec,ms>3800);
      swallows(sec,ms);
      c.restore();
    }
    return {resize,clear,draw};
  };
})();
