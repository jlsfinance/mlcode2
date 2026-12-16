import { stepSpring } from './motion-core.js?v=5.0';

const clamp = (n, a=0, b=1) => Math.max(a, Math.min(b,n));
export const gateTimings = Object.freeze({seam:.3,swingAt:.7,swing:2.4,push:4,archFadeAt:3,floodAt:3.4,handoff:4.6,exit:1.1});

export function bezierAt(progress, x1, y1, x2, y2) {
  const p=clamp(progress),value=(t,a,b)=>3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*b+t*t*t;
  if(p===0||p===1)return p;
  let lo=0,hi=1,t=p;
  for(let i=0;i<24;i++){if(value(t,x1,x2)<p)lo=t;else hi=t;t=(lo+hi)/2;}
  return value(t,y1,y2);
}
export function openingCamera(seconds) {
  const p=clamp(seconds/gateTimings.push);
  return p<=.3?1+.04*bezierAt(p/.3,0,0,.58,1):1.04+5.96*bezierAt((p-.3)/.7,.7,0,.3,1);
}

export function gateLayout(viewWidth,viewHeight,groom='Rahul Verma',bride='Priya Sharma') {
  const portrait=viewWidth<=viewHeight,aspect=portrait?941/1672:1672/941;
  const width=Math.min(Math.max(viewWidth,viewHeight*aspect),viewHeight*aspect*1.04),height=width/aspect;
  const left=(viewWidth-width)/2,top=(viewHeight-height)/2,z=Math.min(width,height),perspective=1.6*Math.max(viewWidth,viewHeight);
  const visibleLeft=Math.max(0,-left),visibleRight=Math.min(width,viewWidth-left),visibleBottom=Math.min(height,viewHeight-top);
  const arch=portrait?{left:12.01,top:13.34,width:75.88,height:61.48}:{left:27.93,top:5.63,width:44.14,height:76.3};
  const banner=portrait?{left:13.07,top:76.14,width:73.86,height:12.02}:{left:32.12,top:78.21,width:35.77,height:15.94};
  const archLeft=arch.left*width/100,archRight=(arch.left+arch.width)*width/100;
  const sideSize=Math.min(.12*height,.8*Math.min(archLeft-visibleLeft,visibleRight-archRight)/(.62*Math.max(groom.length,bride.length)));
  const bannerBottom=(banner.top+banner.height)*height/100,remaining=Math.max(50,visibleBottom-bannerBottom);
  const fullName=groom+' & '+bride;
  const mobileSize=Math.max(11,Math.min(Math.min(.78*viewWidth,(visibleRight-visibleLeft)*.78)/Math.max(12,.62*fullName.length),.38*remaining,Math.min(.055*width,30)));
  return {portrait,width,height,left,top,z,perspective,arch,banner,sideSize,mobileSize,
    leftName:(visibleLeft+archLeft)/2,rightName:(archRight+visibleRight)/2,mobileY:bannerBottom+remaining/2,
    originX:left+width*.5,originY:top+height*(portrait?.27:.25),
    archFactor:(perspective-.16*z)/perspective,bannerFactor:(perspective-.28*z)/perspective,namesFactor:(perspective-.34*z)/perspective};
}

export function createGateMotion(gate, preference) {
  const tilt=gate.querySelector('.gate-tilt'),groom=gate.querySelector('.name-left>span'),bride=gate.querySelector('.name-right>span');
  let frame=0,readyAt=0,openedAt=null,lastTime=0,phase='loading',baseline=null,layout;
  const closingAnimations=[];
  const review=new URLSearchParams(location.search).get('qa')==='v3';
  const pointer={x:0,y:0},rx={value:1.5,target:1.5,velocity:0},ry={value:0,target:0,velocity:0};
  function resize(){
    const previousPortrait=layout?.portrait;
    const names=[groom.textContent,bride.textContent];
    layout=gateLayout(innerWidth,innerHeight,...names);const l=layout,z=l.z;
    gate.dataset.layout=l.portrait?'portrait':'landscape';
    const values={
      '--gate-width':l.width+'px','--gate-height':l.height+'px','--gate-left':l.left+'px','--gate-top':l.top+'px',
      '--gate-perspective':l.perspective+'px','--gate-origin-x':l.originX+'px','--gate-origin-y':l.originY+'px','--gate-initial-z':(-.8*z)+'px',
      '--gate-light-z':(-.6*z)+'px','--gate-light-center':((.6+(l.portrait?.27:.25))/2.2*100)+'%',
      '--arch-z':(.16*z)+'px','--arch-initial-z':(-.34*z)+'px','--arch-open-z':(.28*z)+'px','--arch-factor':l.archFactor,
      '--banner-z':(.28*z)+'px','--banner-open-z':(.58*z)+'px','--banner-factor':l.bannerFactor,'--banner-float':(-.006*l.height)+'px',
      '--names-z':(.34*z)+'px','--names-open-z':(.4*z)+'px','--names-factor':l.namesFactor,
      '--name-left':l.leftName+'px','--name-right':l.rightName+'px','--name-top':(.42*l.height)+'px',
      '--name-ideal-size':l.sideSize+'px','--role-size':Math.max(9,.2*l.sideSize)+'px','--name-diamond-size':Math.max(12,.28*l.sideSize)+'px',
      '--mobile-name-size':l.mobileSize+'px','--mobile-label-size':Math.max(8.5,.28*l.mobileSize)+'px','--mobile-name-top':l.mobileY+'px',
      '--mobile-name-divisor':Math.max(12,.62*(names[0].length+names[1].length+3)).toFixed(1)
    };
    Object.entries(values).forEach(([name,value])=>gate.style.setProperty(name,value));
    [groom,bride].forEach((node,index)=>node.style.setProperty('--name-divisor',Math.max(12,.62*names[index].length).toFixed(1)));
    gate.querySelectorAll('.gate-dust i').forEach((e,i)=>e.style.setProperty('--particle-z',(i%5-1)*z*.12+'px'));
    if(previousPortrait!==undefined&&previousPortrait!==l.portrait&&phase==='closed')reset();
  }
  function tick(now){
    frame=0;if(phase==='hidden'||phase==='loading')return;
    const dt=lastTime?(now-lastTime)/1000:1/60;lastTime=now;
    const elapsed=(now-readyAt)/1000,opening=openedAt===null?null:(now-openedAt)/1000;
    if(review){gate.dataset.introSeconds=elapsed.toFixed(3);gate.dataset.openingSeconds=opening===null?'':opening.toFixed(3);}
    const amplitude=preference.matches?0:opening===null?1:1-bezierAt(opening/1.2,0,0,.58,1);
    rx.target=preference.matches?0:-10*pointer.y+1.5*Math.cos(elapsed*1000/3400)*amplitude;
    ry.target=preference.matches?0:14*pointer.x+2.5*Math.sin(elapsed*1000/2600)*amplitude;
    stepSpring(rx,dt,40,14);stepSpring(ry,dt,40,14);
    tilt.style.transform=preference.matches?'none':`rotateX(${rx.value}deg) rotateY(${ry.value}deg) scale(${opening===null?1:openingCamera(opening)})`;
    frame=requestAnimationFrame(tick);
  }
  function ready(){
    phase='closed';openedAt=null;readyAt=performance.now();lastTime=0;gate.classList.add('gate-ready');
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function open(){
    phase='opening';openedAt=performance.now();pointer.x=pointer.y=0;
    if(preference.matches)return;
    const arch=gate.querySelector('.gate-arch-depth'),banner=gate.querySelector('.gate-banner'),ribbon=gate.querySelector('.banner-art');
    const archStyle=getComputedStyle(arch),bannerStyle=getComputedStyle(banner),ribbonStyle=getComputedStyle(ribbon);
    // Preserve the painted pose when an entrance animation is interrupted by a tap.
    const archTransform=archStyle.transform,archOpacity=archStyle.opacity,bannerClip=bannerStyle.clipPath,ribbonTransform=ribbonStyle.transform;
    closingAnimations.push(
      arch.animate([{transform:archTransform},{transform:`translateZ(${layout.z*.28}px) scale(${layout.archFactor})`}],{duration:1400,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'}),
      arch.animate([{opacity:archOpacity},{opacity:0}],{duration:600,delay:3000,easing:'ease-in-out',fill:'both'}),
      banner.animate([{clipPath:bannerClip},{clipPath:'inset(0% 50% 0% 50%)'}],{duration:700,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'}),
      ribbon.animate([{transform:ribbonTransform},{transform:'translateY(0) scale(1)'}],{duration:2400,easing:'ease-in-out',fill:'both'})
    );
  }
  function hide(){phase='hidden';cancelAnimationFrame(frame);frame=0;lastTime=0;closingAnimations.splice(0).forEach(animation=>animation.cancel());}
  function reset(){
    hide();gate.classList.remove('gate-ready');void gate.offsetWidth;baseline=null;pointer.x=pointer.y=0;
    Object.assign(rx,{value:preference.matches?0:1.5,target:0,velocity:0});Object.assign(ry,{value:0,target:0,velocity:0});
    ready();
  }
  addEventListener('pointermove',e=>{if(phase==='closed'&&!preference.matches&&e.pointerType==='mouse'){pointer.x=e.clientX/innerWidth-.5;pointer.y=e.clientY/innerHeight-.5;}},{passive:true});
  addEventListener('deviceorientation',e=>{if(phase!=='closed'||preference.matches||e.gamma==null||e.beta==null)return;baseline??=e.beta;pointer.x=clamp(e.gamma/50,-.5,.5);pointer.y=clamp((e.beta-baseline)/50,-.5,.5);},{passive:true});
  for(let i=0;i<16;i++){const particle=document.createElement('i');particle.style.cssText=`--x:${(53*i+7)%100}%;--duration:${7+i%5*1.6}s;--delay:${i*.55}s`;gate.querySelector('.gate-dust').append(particle);}
  resize();return {ready,open,hide,reset,resize};
}
