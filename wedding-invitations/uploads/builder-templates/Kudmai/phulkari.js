window.kudmaiArt = function (air) {
  'use strict';
  const {PI, sin, cos, exp} = Math;
  const ctx=air.getContext('2d');
  let w=0,h=0,ratio=1;
  const unit=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{const a=unit(x);return a*a*(3-2*a)};
  const random=i=>{const v=sin(i*133.17+3)*43758.5453;return v-Math.floor(v)};
  const colours=['#ffd45c','#ffac1a','#ffbd47','#ffe687','#fb8d24','#fff0ba'];
  const petals=Array.from({length:56},(_,i)=>({
    side:i%2?1:-1, seed:random(i+1), spin:random(i+201), size:random(i+301),
    drift:random(i+404), shade:i%colours.length
  }));
  function resize(width,height){
    w=width;h=height;
    ratio=Math.min(1.8,devicePixelRatio||1,Math.sqrt(1100000/(w*h||1)));
    air.width=Math.max(1,Math.round(w*ratio));air.height=Math.max(1,Math.round(h*ratio));
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function leaf(v,x,y,r,angle,light,rose){
    if(y< -r*2||y>h+r*2||x< -r*2||x>w+r*2||light<.025)return;
    ctx.save();
    ctx.translate(x,y);ctx.rotate(angle);ctx.scale(.16+.84*Math.abs(sin(angle*.7)),1);
    ctx.globalAlpha=light;
    ctx.fillStyle=rose?(v.shade%2?'#b51b4a':'#eb5262'):colours[v.shade];
    ctx.beginPath();ctx.moveTo(0,r);
    ctx.bezierCurveTo(-1.2*r,-.14*r,-.57*r,-1.28*r,0,-.9*r);
    ctx.bezierCurveTo(.84*r,-1.3*r,.68*r,.43*r,0,r);ctx.fill();
    ctx.fillStyle='#fff8df65';ctx.beginPath();ctx.moveTo(0,r);
    ctx.quadraticCurveTo(-.97*r,-.8*r,0,-.9*r);ctx.fill();ctx.restore();
  }
  function sparkle(x,y,r,a){
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=a;
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,'#fffec8');g.addColorStop(.35,'#ffc75277');g.addColorStop(1,'#fbbe5700');
    ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);
    ctx.beginPath();ctx.fillStyle='#fffbd3';
    for(let i=0;i<8;i++){
      const k=r*(i%2?.085:.88);
      ctx.lineTo(k*cos(i*PI/4),k*sin(i*PI/4));
    }
    ctx.fill();ctx.restore();
  }
  function birds(sec){
    // Small sparrows cross the open strip of sky above the distant haveli.
    const path=((sec+3.5)%17)/17;
    if(path>.76)return;
    for(let i=0;i<5;i++){
      const x=w*(path*1.75-.13-i*.05),y=h*(.51-.019*sin(path*7)+.011*sin(i*1.6)+.003*sin(3*sec+i));
      const r=Math.min(w,h)*(.013+random(i)*.009);
      const wing=sin(sec*(9+random(i))+i*5);
      ctx.save();ctx.translate(x,y);ctx.scale(r,r);
      ctx.fillStyle='rgba(91,46,28,.63)';ctx.beginPath();
      ctx.moveTo(-1,-wing);ctx.quadraticCurveTo(-.5,-wing-.37,0,-.09);
      ctx.quadraticCurveTo(.56,-wing-.35,1,-wing);
      ctx.quadraticCurveTo(.44,-wing+.02,0,.24);ctx.quadraticCurveTo(-.44,-wing+.02,-1,-wing);ctx.fill();
      ctx.restore();
    }
  }
  function glints(view,sec,t){
    const {x,y,span,turn,ringX,ringY}=view;
    function flash(u,v,a,r){
      if(a<.02)return;
      sparkle(x+span*((u-.5)*cos(turn)-(v-.5)*sin(turn)),
              y+span*((u-.5)*sin(turn)+(v-.5)*cos(turn)),span*r,a);
    }
    if(t<1170){
      [[.185,.224],[.699,.497],[.32,.749],[.886,.646],[.502,.054],[.293,.448],[.8,.274]].forEach(([u,v],i)=>{
        const light=Math.max(0,sin(sec*1.67+i*2.43))**14;
        flash(u,v,light*(1-smooth(t/1170)),.039);
      });
    }
    const shine=(now,start,spread)=>exp(-(((now-start)/spread)**2));
    flash(.273,.393,shine(t,3020,270),.112);
    flash(.251,.355,shine(t,3380,150),.043);
    flash(.701,.427,shine(t,4640,235),.054);
    if(t>4750){
      const glow=shine(t,5870,310);
      const r=Math.min(w,h)*(.2+smooth((t-4780)/1750));
      const light=ctx.createRadialGradient(ringX,ringY,0,ringX,ringY,r);
      light.addColorStop(0,'#fff7d400');
      light.addColorStop(.48,'#ffe5978a');
      light.addColorStop(1,'#ffc76400');
      ctx.save();ctx.globalAlpha=glow;
      ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
      ctx.restore();
    }
  }
  function atmosphere(ms,t,view){
    if(!ctx||!w||!h)return;
    const span=Math.min(w,h*.55),sec=ms/1000;
    ctx.clearRect(0,0,w,h);
    if(view){
      const x=w*(.45+.49*sin(sec*.77));
      const g=ctx.createLinearGradient(x-w*.4,0,x+w*.22,h*.14);
      g.addColorStop(0,'#fa9b4200');g.addColorStop(.55,'#fff6b521');g.addColorStop(1,'#ffd09600');
      ctx.fillStyle=g;ctx.globalAlpha=1-smooth((t-3600)/1640);ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
      glints(view,sec,t);
    }else if(w<h)birds(sec);
    for(let i=0;i<22;i++){
      const v=petals[i], life=(sec*(.064+.047*v.size)+v.seed)%1;
      const x=.5+v.side*(.31+.21*v.spin+.076*sin(life*7+v.seed*17));
      leaf(v,w*x,h*life,span*(.006+.013*v.size),v.spin*10+sec*(1.4+v.size),sin(life*PI)**.55*(.38+.43*v.size),i%3!==0);
    }
    if(t<5350||t>9250)return;
    for(const [i,v] of petals.entries()){
      const age=(t-5350-v.seed*640)/1000;
      if(age<0||age>3.2)continue;
      const x=.5+v.side*((.25+v.spin*.53)*(1-exp(-age*1.65))+.052*sin(age*5+v.seed*6));
      const y=.50-.86*age*(.25+.98*v.drift)+.34*age**2;
      leaf(v,w*x,h*y,span*(.007+.022*v.size),v.seed*21+age*(4+v.size*3),smooth(age*3)*(1-smooth((age-1.95)/1.2)),i%4===0);
    }
  }
  return {resize,atmosphere,clear(){ctx?.clearRect(0,0,w,h)}};
};
