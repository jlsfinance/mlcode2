/* One petal layer spans the sealed card, the unrolling silk and the mandap. */
(() => {
  'use strict';
  const {sin,cos,PI}=Math;
  const tau=2*PI;
  const clamp=v=>Math.max(0,Math.min(1,v));

  window.createToranBreeze=(canvas,lowPower)=>{
    const ctx=canvas.getContext('2d');
    if(!ctx)return {draw(){},clear(){}};

    // Two silhouettes: a broad folded rose petal and a fine, frilled marigold.
    const shapes=[
      new Path2D('M-1 .1 Q-.6 -.01 -.51 -.52 C-.35 -.98 .16 -.86 .43 -.62 Q1.21 -.62 .85 .13 C.65 .69 -.03 .82 -.56 .37 Z'),
      new Path2D('M-1 .05 Q-.17 -.07 .23 -.4 Q.68 -.69 .64 -.32 Q1.09 -.55 .9 -.12 Q1.25 .18 .73 .25 Q.59 .65 .24 .42 Q-.3 .18 -1 .05')
    ];
    const creases=[
      new Path2D('M-1 .1 Q-.5 .27 .51 -.28 Q-.21 .36 -.56 .37 Z'),
      new Path2D('M-1 .05 Q0 .08 .84 -.17 Q.2 .23 -1 .05')
    ];
    const colours=[
      ['#941537','#ed3251','#ffab84'],
      ['#c9570c','#ff9b16','#ffdd5a'],
      ['#b03b4e','#fa7b82','#ffe5b8'],
      ['#ac4a0d','#ef7316','#ffd880']
    ].map(([shadow,face,edge])=>{
      const colour=ctx.createLinearGradient(-.82,.47,.76,-.52);
      colour.addColorStop(0,shadow);
      colour.addColorStop(.56,face);
      colour.addColorStop(1,edge);
      return colour;
    });

    function petal(i,x,y,r,angle,roll,alpha){
      const kind=i%2;
      const tilt=cos(roll);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.scale(r,r*(.14+.86*Math.abs(tilt))*(tilt<0?-1:1));
      ctx.globalAlpha=alpha;
      ctx.fillStyle=colours[i%4];
      ctx.fill(shapes[kind]);
      ctx.fillStyle=tilt>0?'#fff4c395':'#89251f70';
      ctx.fill(creases[kind]);
      ctx.restore();
    }

    // Stagger each wingbeat within a shared, gently banking flight path.
    const flock=[[0,0,1],[-.084,-.013,.78],[-.132,.012,.87],[-.195,-.02,.61],[-.245,.005,.7]];
    function birds(t,w,h,opacity){
      for(let i=0;i<flock.length;i++){
        const [lag,rise,size]=flock[i];
        const path=(t/18+.32+lag)%1;
        const x=1.11*path-.055;
        if(x<-.04||x>1.04)continue;
        const depth=.72+.28*sin(path*PI);
        const y=(w/h>.52?.315:.358)+rise+.011*sin(tau*path+.5)+.004*sin(t*.81+i);
        const beat=t*(10.4+i*.24)+i*2.14;
        const power=clamp(1.5*sin(t*1.26+i*.87)+.48);
        const tip=-.14-.68*power*sin(beat);
        const elbow=-.32-.26*power*sin(beat+.72);
        const span=w*.023*depth*size;
        ctx.save();
        ctx.translate(x*w,y*h);
        ctx.rotate(.13*cos(tau*path)+.085*cos(t*.81+i));
        ctx.scale(span,span);
        ctx.fillStyle='#613a2d';
        ctx.globalAlpha=(.46+.32*size)*opacity;
        ctx.beginPath();
        ctx.moveTo(-.89,tip);
        ctx.quadraticCurveTo(-.34,elbow-.15,0,-.07);
        ctx.quadraticCurveTo(.42,elbow-.21,1,tip-.05);
        ctx.quadraticCurveTo(.46,elbow,.12,.08);
        ctx.lineTo(.01,.19);
        ctx.quadraticCurveTo(-.34,elbow+.05,-.89,tip);
        ctx.fill();
        ctx.restore();
      }
    }

    function draw(timeSeconds,revealFraction=1){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const ratio=Math.min(lowPower?1:1.25,window.devicePixelRatio||1);
      const width=Math.round(w*ratio),height=Math.round(h*ratio);
      if(canvas.width!==width||canvas.height!==height){
        canvas.width=width;
        canvas.height=height;
      }
      ctx.setTransform(width/w,0,0,height/h,0,0);
      ctx.clearRect(0,0,w,h);
      const t=timeSeconds;
      if(revealFraction>.68)birds(t,w,h,clamp((revealFraction-.68)/.3));
      for(let i=0;i<(lowPower?14:18);i++){
        const depth=(i*7%17)/17;
        const drift=(t/(14.5-6*depth)+i*.618034)%1;
        const phase=t*(.68+.28*depth)+i*2.54;
        const side=i%4===1||i%4===2;
        const inset=.047+.105*depth+.045*sin(phase)+.017*cos(2.1*phase);
        const y=1.08*drift-.04+.008*cos(phase);
        const alpha=(.5+depth*.43)*clamp(12*Math.min(drift,1-drift));
        petal(i,w*(side?1-inset:inset),h*y,w*(.009+.012*depth)*(1.32-.32*revealFraction),
          phase*1.6+sin(phase),t*(2.6+depth)+i,alpha);
      }
      // The release of the silk lifts a few petals, then lets them fall.
      if(revealFraction>0&&revealFraction<1){
        for(let i=0;i<10;i++){
          const p=(revealFraction-.07-.036*(i%5))/.78;
          if(p<=0||p>=1)continue;
          const inset=.07+.032*(i%4)+.082*sin(PI*p)+.026*cos(9*p+i);
          const y=.87+.028*(i%3)-(1.49+i%4*.135)*p+1.87*p*p;
          petal(i,w*(i%2?1-inset:inset),h*y,w*(.013+.003*(i%4)),
            i*2.13+7*p,16*p+i,.93*clamp(Math.min(p*7,(1-p)*5)));
        }
      }
    }
    function clear(){
      if(canvas.width!==1||canvas.height!==1)canvas.width=canvas.height=1;
    }
    return {draw,clear};
  };
})();
