(() => {
  'use strict';
  const {sin,cos,PI,exp}=Math;
  const frac=x=>x-Math.floor(x);
  const clamp=x=>Math.max(0,Math.min(1,x));
  function ease(x,a,b){
    const u=clamp((x-a)/(b-a));
    return u*u*(3-2*u);
  }
  const star=new Path2D('M0-1Q.04-.04 .8 0Q.04 .05 0 1Q-.03 .05-.8 0Q-.03-.04 0-1');
  function flare(){
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=96;
    const pen=sheet.getContext('2d');
    const ray=pen.createRadialGradient(48,48,0,48,48,48);
    for(const [p,c] of [[0,'#ffffff'],[.053,'#fffedd'],[.15,'#ffde94dd'],[.39,'#ffae4462'],[1,'#ff681000']])ray.addColorStop(p,c);
    pen.fillStyle=ray;pen.fillRect(0,0,96,96);
    return sheet;
  }

  // Cinemagraph of just the lake. Sample small strips of the original photo,
  // using the same cover crop as the image. Shore, terrace and people stay still.
  function water(canvas,image,file,zone){
    const g=canvas.getContext('2d');
    let area=null,stamp=-500;
    function resize(){
      area=null;stamp=-500;
      canvas.width=1;canvas.height=1;
    }
    function paint(t,still){
      if(still||!image.naturalWidth||!image.src.endsWith(file)||t-stamp<55)return;
      stamp=t;
      if(!area){
        const w=image.offsetWidth,h=image.offsetHeight;
        if(!w||!h||w>h)return;
        const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
        const bw=scale*image.naturalWidth,bh=scale*image.naturalHeight;
        const [x,y,width,height]=zone;
        const dx=(w-bw)*.5+x*bw,dy=(h-bh)*.41+y*bh;
        const sw=bw*width,sh=bh*height;
        area={dx,dy,sw,sh,scale,sx:x*image.naturalWidth,sy:y*image.naturalHeight};
        canvas.style.cssText='left:'+dx+'px;top:'+dy+'px;width:'+sw+'px;height:'+sh+'px';
        canvas.width=Math.round(sw*1.45);canvas.height=Math.round(sh*1.45);
      }
      const {sw,scale,sx,sy}=area;
      const n=canvas.height,f=1/(scale*1.45),sec=t*.001;
      if(n<1)return;
      for(let j=0;j<n;j+=3){
        const v=j/n;
        const q=sin(PI*v);
        const x=q*(1.85*sin(j*.26+2.9*sec)+1.2*sin(j*.59-2.1*sec));
        const y=q*.88*cos(.24*j-2.5*sec);
        g.drawImage(image,sx+x*f,sy+(j+y)*f,sw/scale,3*f,0,j,canvas.width,3);
      }
    }
    return {resize,paint};
  }

  // Trace a continuous stroke starting at the lower point. Re-sample by
  // arc length, so the ember doesn't stall on the bends of the two lobes.
  function heartPath(){
    const points=[[0,0,0]];
    function curve(x1,y1,x2,y2,x3,y3){
      const [x0,y0]=points.at(-1);
      for(let i=1;i<=90;i++){
        const t=i/90,u=1-t;
        const at=(a,b,c,d)=>a*u**3+3*b*t*u*u+3*c*t*t*u+d*t**3;
        const x=at(x0,x1,x2,x3),y=at(y0,y1,y2,y3);
        const [px,py,len]=points.at(-1);
        points.push([x,y,len+Math.hypot(x-px,y-py)]);
      }
    }
    curve(-.125,-.19,-.502,-.42,-.495,-.718);
    curve(-.489,-1.053,-.162,-1.116,.002,-.811);
    curve(.171,-1.129,.498,-1.037,.496,-.739);
    curve(.492,-.406,.095,-.188,-.012,.018);
    const end=points.at(-1)[2];
    let index=1;
    return Array.from({length:321},(_,i)=>{
      const s=end*i/320;
      while(index<points.length-1&&points[index][2]<s)index++;
      const [x,y,l]=points[index-1], [xx,yy,ll]=points[index];
      const p=(s-l)/(ll-l);
      return {x:x+(xx-x)*p,y:y+(yy-y)*p};
    });
  }
  const trail=heartPath();
  const seeds=Array.from({length:192},(_,i)=>({
    angle:i*2.399963,delay:frac(i*.58211),speed:frac(i*.5173+.36),size:frac(i*.17313),
    drift:sin(i*293.1),pulse:cos(i*41.731)
  }));
  window.phuljhariScene=(canvas,firstLake,lastLake,dusk,portrait)=>{
    const g=canvas.getContext('2d'),light=flare();
    const before=water(firstLake,dusk,'/dusk.webp',[.007,.766,.985,.09]);
    const after=water(lastLake,portrait,'/jheel.webp',[.006,.671,.253,.066]);
    let w,h,unit,wide;
    function resize(width,height){
      w=width;h=height;wide=w>h;
      unit=Math.min(w/390,h/650);
      const dpr=Math.min(devicePixelRatio||1,1.46,Math.sqrt(640000/(w*h||1)));
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      g.setTransform(dpr,0,0,dpr,0,0);g.lineCap='round';
      before.resize();after.resize();
    }
    function glow(x,y,r,opacity){
      if(opacity<.016||r<.2)return;
      g.globalAlpha=Math.min(opacity,1);
      g.drawImage(light,x-r,y-r,2*r,2*r);
    }
    function twinkle(x,y,r,opacity,angle){
      if(opacity<.025)return;
      glow(x,y,r*1.4,opacity);
      g.save();g.translate(x,y);g.rotate(angle);g.scale(r,r);
      g.globalAlpha=opacity;g.fillStyle='#ffffee';g.fill(star);g.restore();
    }
    function dash(x,y,a,b,r,color,opacity){
      if(opacity<.02)return;
      g.globalAlpha=Math.min(1,opacity);g.lineWidth=r;
      g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();
    }
    // Each incandescent particle leaves at a different velocity. Drag
    // slows it before gravity brings it back, then the fragment cools.
    function burn(x,y,t,force,alpha){
      if(alpha<=.001)return;
      const r=unit*(.30+force*.77);
      const bright=.85+.08*sin(32*t)+.07*sin(61*t);
      glow(x,y,145*r,alpha*bright*.60);
      glow(x,y,67*r,alpha*bright);
      for(let i=0;i<74;i++){
        const s=seeds[i],age=t*(1.65+1.55*s.size)+s.delay;
        const k=frac(age),a=s.angle+Math.floor(age)*2.41;
        const speed=(12+86*s.speed**2)*r;
        const travel=1-exp(-3.1*k);
        const dx=cos(a)*speed,dy=sin(a)*speed;
        const tail=Math.max(0,k-.108);
        const fall=(15+43*s.size)*r;
        const px=x+dx*travel,py=y+dy*travel+fall*k*k;
        const opacity=alpha*(1-k*k);
        const gold=k<.24?'#fffbe2':k<.55?'#ffda79':'#ffb55c';
        dash(px,py,x+dx*(1-exp(-3.1*tail)),y+dy*(1-exp(-3.1*tail))+fall*tail*tail,
          (.45+s.size*.9)*unit,gold,opacity);
        if(i%4===0)glow(px,py,(3+s.size*6)*r,opacity);
        if(i%8===0&&k>.4)twinkle(px,py,r*(3+4*s.size),opacity,s.angle+t);
      }
      twinkle(x,y,28*r,alpha,t*.54);
      twinkle(x,y,18*r,alpha,.75+t*.54);
      glow(x,y,20*r,alpha);
    }
    function trace(sec,ms,p){
      if(ms<630||ms>=7580)return;
      const f=clamp((ms-630)/3270);
      const count=Math.floor((f-.047*sin(f*2*PI))*320);
      const flight=ease(ms,5730,7470)**2;
      const scale=1+2.9*flight;
      const cx=p.cx+(w*.5-p.cx)*flight,cy=p.bottom-p.depth*.49+flight*h*.09;
      const alpha=1-ease(ms,6050,7550);
      const path=new Path2D();
      for(let i=0;i<=count;i++){
        const dot=trail[i];
        const x=cx+dot.x*p.span*scale,y=cy+(dot.y+.49)*p.depth*scale;
        path.lineTo(x,y);
        if(i%3!==0)continue;
        const s=seeds[i%192];
        const pulse=.5+.5*sin(5.8*sec+s.angle);
        glow(x,y,unit*(6+12*pulse)*scale,(.48+.44*pulse)*alpha);
        if(i%9===0)twinkle(x,y,unit*(3+10*pulse**4),alpha,sec*.32+s.angle);
        const k=frac(sec*(.42+.35*s.size)+s.delay);
        const drift=unit*(15+50*flight);
        const dx=x+k*s.drift*drift;
        const dy=y+drift*(k*s.pulse+2.4*k*k);
        glow(dx,dy,unit*(2.6+4*s.size),alpha*(1-k));
      }
      g.globalAlpha=alpha*.67;g.strokeStyle='#ffbd60';g.lineWidth=unit*4;g.stroke(path);
      g.globalAlpha=alpha;g.strokeStyle='#fffee5';g.lineWidth=unit*1.52;g.stroke(path);
      if(ms<4330){
        const dot=trail[count];
        burn(cx+dot.x*p.span,cy+(dot.y+.49)*p.depth,sec,.63,1-ease(ms,3930,4330));
      }
    }
    // A curtain of falling embers is registered to the leading edge of
    // the photograph. The sparks keep falling as the portrait settles.
    function shower(sec,ms,p){
      if(ms<6540||ms>=9660)return;
      const front=h*(1.12*p.unveil-.06);
      const a=ease(ms,6540,7190)*(1-ease(ms,8790,9660));
      const curtain=g.createLinearGradient(0,front-h*.118,0,front+h*.125);
      curtain.addColorStop(0,'#ffdf8800');curtain.addColorStop(.47,'#ffce7bb8');
      curtain.addColorStop(.55,'#ffebad8a');curtain.addColorStop(1,'#ffce7b00');
      g.globalAlpha=a;g.fillStyle=curtain;g.fillRect(0,front-h*.12,w,h*.25);
      for(let i=0;i<159;i++){
        const s=seeds[i],k=frac(sec*1.28+s.delay);
        const x=w*frac(s.speed+.024*cos(sec*2+s.angle));
        const y=front+h*(s.pulse*.062+(k-.5)*.28);
        const o=a*sin(k*PI);
        if(i%6===0)twinkle(x,y,unit*(7+9*s.size),o,s.angle+sec*.58);
        else glow(x,y,unit*(4+11*s.size),o);
        dash(x,y,x-unit*s.drift*3,y-unit*(3+38*s.size),.85,'#ffedc2',o*.75);
      }
    }
    function display(sec,offset,period,x,y,r,color,opacity){
      const time=frac((sec+offset)/period)*period;
      if(time>2.68)return;
      if(time<.76){
        const q=time/.76;
        const head=y+r*1.74*(1-q)**1.52;
        glow(x,head,unit*10,opacity*q);
        dash(x,head,x,head+unit*14,.75,'#ffda9c',q*.64*opacity);
        return;
      }
      const k=(time-.76)/1.92;
      const travel=1-exp(-4.7*k),tail=1-exp(-4.7*Math.max(0,k-.102));
      const fade=opacity*(1-ease(k,.31,.98));
      glow(x,y,r*1.63,fade*(1-k)**4*.84);
      const count=wide?49:64;
      for(let i=0;i<count;i++){
        const s=seeds[i],a=s.angle+offset;
        const v=r*(i%4===0?.48:.85)*(.78+.37*s.speed);
        const dx=v*cos(a),dy=v*sin(a);
        const px=x+dx*travel,py=y+dy*travel+r*.67*k*k;
        const c=i%3?color:'#fff0bb';
        const al=fade*(.75+.25*cos(18*sec+s.angle));
        dash(px,py,x+dx*tail,y+dy*tail+r*.67*Math.max(0,k-.102)**2,
          unit*(.72+s.size*.65),c,al);
        if(i%2===0)glow(px,py,unit*(3+3*s.size),al);
      }
    }
    function evening(sec,ms){
      const final=ms>=7200;
      const brightness=final?ease(ms,8320,9300):1-ease(ms,0,1200);
      if(!wide&&brightness>.01){
        // The calm middle of the sky is reserved for the invitation.
        if(final){
          display(sec,1,6.7,w*.15,h*.444,unit*53,'#ffce9e',brightness*.91);
          display(sec,3.8,6.7,w*.87,h*.431,unit*44,'#fff2ca',brightness*.88);
          display(sec,3.1,6.7,w*.71,h*.467,unit*27,'#ffe1ac',brightness*.79);
        }else{
          display(sec,1.12,7.1,w*.145,h*.552,unit*47,'#ffdc9e',brightness*.94);
          display(sec,4.45,7.1,w*.84,h*.491,unit*56,'#fff1cf',brightness);
        }
        // Reflected amber highlights breathe with the little ripples.
        if((final?portrait:dusk).src.endsWith(final?'/jheel.webp':'/dusk.webp')){
          const img=final?portrait:dusk;
          const s=Math.max(w/img.naturalWidth,h/img.naturalHeight);
          const bw=s*img.naturalWidth,bh=s*img.naturalHeight;
          for(let i=0;i<24;i++){
            const q=seeds[i];
            const fx=final?.016+.23*q.speed:.023+.949*q.speed;
            const fy=final?.673+.064*q.delay:.773+.09*q.delay;
            const x=w*.5+bw*(fx-.5),y=h*.41+bh*(fy-.41);
            const opacity=brightness*(.5+.5*sin(sec*2.59+q.angle))**4;
            glow(x,y,unit*9,opacity*.58);
            dash(x,y,x+unit*6,y,unit,'#ffeec9',opacity*.86);
          }
        }
      }
      for(let i=0;i<57;i++){
        const q=seeds[i],k=frac(sec*(.032+.027*q.speed)+q.delay);
        const x=frac(i*.387+.052*sin(q.angle+sec*.57)),y=1-k;
        const a=sin(PI*k)*(.55+.45*sin(q.angle+sec*1.83));
        const edge=x<.18||x>.82;
        const alpha=a*(edge?.83:final?.23:.42);
        if(i%6===0)twinkle(w*x,h*y,unit*(3.6+4*q.speed),alpha,sec*.15);
        else glow(w*x,h*y,unit*(2+7*q.size),alpha);
      }
    }
    function draw(clock,ms,p,still){
      const sec=still?0:clock*.001;
      g.clearRect(0,0,w,h);
      if(ms<9000)before.paint(clock,still);
      if(ms>=7200)after.paint(clock,still);
      g.globalCompositeOperation='lighter';
      evening(sec,ms);
      if(ms<6860){
        const a=1-ease(ms,4500,6540);
        const power=ms===0?.235+.58*p.power:.84-.62*ease(ms,680,1480)+.31*exp(-(((ms-3890)/315)**2));
        burn(p.x,p.y,sec,power,a);
        if(ms===0){
          const q=frac(sec*.56);
          g.globalAlpha=.38*(1-q);g.strokeStyle='#fff6df';g.lineWidth=1;
          g.beginPath();g.arc(p.x,p.y,unit*(19+q*25),0,PI*2);g.stroke();
          if(p.power){
            g.globalAlpha=.98;g.lineWidth=unit*2;
            g.beginPath();g.arc(p.x,p.y,unit*38,-PI/2,(p.power*2-.5)*PI);g.stroke();
          }
        }
      }
      trace(sec,ms,p);
      shower(sec,ms,p);
      g.globalCompositeOperation='source-over';g.globalAlpha=1;
    }
    return {resize,draw};
  };
})();
