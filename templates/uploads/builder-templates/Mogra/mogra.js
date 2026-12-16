'use strict';
window.startMogra = function (config, context) {
const {signal,inline,builder} = context;
// Every live preview refresh owns its own lifetime. Stale callbacks cannot
// change the new invitation or re-attach its audio to a detached element.
const requestAnimationFrame = callback => window.requestAnimationFrame(t => {
 if (!signal.aborted) callback(t);
});
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s)),root=document.documentElement;
const make=(type,c,parent)=>{const el=document.createElement(type);el.className=c;parent.appendChild(el);return el};
const clamp=(t,low=0,high=1)=>Math.min(high,Math.max(low,t));
const smooth=x=>clamp(x)*clamp(x)*(3-2*clamp(x));
const smoother=x=>x*x*x*(10+x*(-15+6*x));
const timings=(x,a,b)=>smooth((x-a)/(b-a));


const {outfit,open:openEvent,album} = window.mograProgramme(config,context);
window.bindMograReply(config,context);
const eventModal=$('#eventModal');
const paper=$('.page');
Array.from(paper.children).forEach((child,index)=>child.style.setProperty('--i',index));
for(let i=0;i<2;i++)make('div','leaf',paper).setAttribute('aria-hidden','true');
all('.occasion').forEach(event=>event.onfocus=scheduledMeasure);
const music=$('#music'),bell=$('#bell'),soundBtn=$('#sound'),main=$('main'),menu=$('#menu'),viewer=$('#lightbox');
let gentle=inline||context.card||context.params.has('staticPreview')||matchMedia('(prefers-reduced-motion: reduce)').matches,phase='closed';
function setMotion(){root.classList.toggle('gentle',gentle);$('#gentle').checked=gentle;measure()}
$('#gentle').onchange=e=>{gentle=e.target.checked;setMotion()};
const silent = builder || context.card || ['silentPreview','preview','staticPreview'].some(k=>context.params.has(k));
bell.volume=.35;
const soundtrack=window.EverafterDemoMusic.bindInvitation({
  config,templateId:'mogra',audio:music,button:soundBtn,volume:.49,silent,signal,
  onState(playing){
    soundBtn.setAttribute('aria-pressed',String(playing));
    soundBtn.setAttribute('aria-label',playing?'Mute music':'Play music');
    if(!playing)bell.pause()
  }
});
function ring(){
 if(silent||soundBtn.hidden||soundBtn.getAttribute('aria-pressed')!=='true'||config.music?.source==='upload')return;
 bell.currentTime=0;bell.play().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)bell.pause()},{signal});
const cover=$('#cover'),fabric=$('#table'),mail=$('#mail'),flap=$('#flap'),seal=$('#seal'),pocket=$('#pocket'),lining=$('#lining'),card=$('#card'),cue=$('#gesture'),skip=$('#skip'),pause=$('#pause');
// Each silk loop feeds length into its matching tail. The gilded medallion
// is cut out separately so it stays rigid on the actual hinged flap.
function satinBow(button){
 const image=button.querySelector('img'),field=button.querySelector('canvas');
 const constrained=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4;
 let pen,parts=null,progress=0,side=1,unit=1;
 // Crop to each pattern piece, retaining the 640-unit coordinates of the
 // original bow. Only allocate once there is an actual ribbon to draw.
 function cut(path,x,y,w,h){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  ctx.translate(-x,-y);
  ctx.clip(new Path2D(path));
  ctx.drawImage(image,0,0,640,640);
  return {canvas,x,y}
 }
 function prepare(){
  if(parts||!image.naturalWidth||signal.aborted||!field.isConnected)return;
  const rect=button.getBoundingClientRect();
  if(!rect.width||button.closest('[hidden]'))return;
  pen=field.getContext('2d');
  if(!pen)return;
  // The canvas extends past the ends of the falling ribbons. Do not spend
  // video memory on pixels below the bottom of the phone.
  const height=clamp((innerHeight-rect.top+18)/rect.width,2.08,3.5);
  const pixels=rect.width*Math.min(devicePixelRatio||1,constrained?1.65:2.35);
  field.width=Math.min(constrained?528:768,Math.ceil(pixels*1.6));
  unit=field.width/1024;
  field.height=Math.ceil(640*height*unit);
  field.style.height=(field.height/(640*unit)*100)+'%';
  const medallion=cut('M184 194 Q182 171 203 151 L224 111 Q239 84 277 86 Q290 86 313 76 Q348 62 373 93 Q381 105 406 115 Q422 123 425 156 Q431 177 441 190 Q451 216 431 238 Q414 255 408 277 Q398 315 351 314 Q314 342 279 326 L248 304 Q202 295 201 258 Z',178,63,276,278);
  const loops=[
   cut('M0 0H248L230 174L196 223Q147 254 109 256L0 270Z',0,24,250,249),
   cut('M640 0H392L410 172L436 223Q483 253 531 256L640 275Z',390,24,250,253)
  ];
  const tails=[
   cut('M0 318L115 252L193 220L274 285L220 640H0Z',0,217,276,407),
   cut('M640 320L508 251L438 222L348 273L409 640H640Z',346,217,294,407)
  ];
  if(medallion&&loops.every(Boolean)&&tails.every(Boolean))parts={medallion,loops,tails};
 }
 function release(){
  if(parts){
   for(const {canvas} of [parts.medallion,...parts.loops,...parts.tails])canvas.width=canvas.height=1;
   parts=null;
  }
  if(field.width>1)field.width=field.height=1;
  progress=0;
  button.classList.remove('pulling');
  image.style.removeProperty('opacity')
 }
 // Until a tail is loose the silk is in tension. One affine draw is exact
 // along its centre line. Subdivide only the free, curling ends as they fall.
 function drawTail(src,dir,p,first){
  if(p>=.86)return;
  const feed=timings(p,.005,.53),letGo=timings(p,.475,.805);
  const drop=Math.max(0,(p-.49)/.51),loose=feed*(1-letGo);
  const base=217+drop*drop*1780,anchor=320+dir*82;
  const length=405+feed*(first?322:228),walk=loose*(first?92:45);
  if(base>field.height/unit+16)return;
  const width=src.canvas.width;
  const count=letGo?(constrained?13:23):1;
  const step=405/count;
  const swing=v=>dir*(16+40*Math.sin(v*3.4-p*9.3)+79*v)*letGo;
  let x=anchor+swing(0);
  pen.globalAlpha=1-timings(p,.638,.86);
  for(let i=0;i<count;i++){
   const v=i/count,next=(i+1)/count;
   const y=base+v*length;
   if(y>field.height/unit+16)break;
   const xx=anchor+dir*(143-walk)*next+swing(next);
   const bend=Math.sin((v+next)*2.8-p*10.4)*letGo;
   const tilt=.05*(bend+loose)*dir,twist=1-.25*bend*bend-.06*loose;
   const slope=dir*143/405,dx=src.x-anchor-dir*143*v;
   pen.setTransform(unit*twist,unit*tilt,unit*((xx-x)/step-slope*twist),
    unit*(length/405-slope*tilt),unit*(192+x+dx*twist),unit*(y+dx*tilt));
   pen.drawImage(src.canvas,0,step*i,width,step+1.4,0,0,width,step+1.4);
   x=xx
  }
  pen.globalAlpha=1
 }
 function drawLoop(src,dir,q){
  if(q>=.995)return;
  const x=320+dir*83;
  pen.setTransform(unit,0,0,unit,(192+x)*unit,201*unit);
  pen.rotate(-dir*q*.41);
  pen.scale(1-.97*q,1-.51*q);
  pen.drawImage(src.canvas,src.x-x,src.y-201)
 }
 function render(p,dir){
  progress=p;side=dir;
  if(p<=.0001){
   button.classList.remove('pulling');image.style.removeProperty('opacity');return
  }
  if(!parts)prepare();
  if(!parts)return;
  pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,field.width,field.height);
  const delayed=clamp((p-.143)/.857);
  drawTail(parts.tails[0],-1,dir<0?p:delayed,dir<0);
  drawTail(parts.tails[1],1,dir>0?p:delayed,dir>0);
  drawLoop(parts.loops[0],-1,dir<0?timings(p,.006,.40):timings(p,.16,.57));
  drawLoop(parts.loops[1],1,dir>0?timings(p,.006,.40):timings(p,.16,.57));
  const gem=parts.medallion;
  pen.setTransform(unit,0,0,unit,192*unit,0);
  pen.drawImage(gem.canvas,gem.x,gem.y);
  // The original still supplies the contact shadow during the handover.
  image.style.opacity=1-timings(p,0,.048);
  button.classList.add('pulling')
 }
 image.addEventListener('load',()=>{if(progress>0)render(progress,side)},{once:true,signal});
 signal.addEventListener('abort',release,{once:true});
 return {render,release}
}
let tug=0,side=1,drag=null,token=0,hold=false,cardBox=null,clockReset=0;
const bow=satinBow(seal), frame=$('#edge'),glow=$('#glow');
const onPaper=[...card.children].filter(x=>!x.matches('.embroidery,.lamps,.deity'));
function knot(t){
 const last=tug;tug=clamp(t);
 if(tug<.89||last<.89)bow.render(tug,side);
 cue.style.opacity=1-timings(tug,0,.104)
}
function envelope(t){
 const lift=timings(t,.012,.681), out=timings(t,.355,1), up=timings(t,.22,.962);
 flap.style.transform='rotateX('+(lift*99)+'deg)';
 flap.style.visibility=lift>.917?'hidden':'visible';
 pocket.style.transform=lining.style.transform='translateY('+(out*107)+'%)';
 card.style.visibility=t>.001?'visible':'hidden';
 card.style.transform='translateY('+(19*(1-up))+'%)';
 card.style.setProperty('--veil',(1-timings(t,.26,.83))*.27);
 onPaper.forEach((line,i)=>{
  const show=timings(t,.486+i*.052,.774+i*.052);
  line.style.opacity=show;line.style.transform='translateY('+(1-show)*11+'px)'
 })
}
document.addEventListener('visibilitychange',()=>{clockReset=performance.now()},{signal});
function run(duration,draw,done){
 const seq=++token;
 let elapsed=0,last=performance.now();
 function tick(){
  if(seq!==token)return;
  const now=performance.now();
  if(!hold&&!document.hidden){
   elapsed+=Math.min(150,Math.max(0,now-Math.max(last,clockReset)));
   if(draw)draw(clamp(elapsed/duration))
  }
  last=now;
  if(elapsed<duration)requestAnimationFrame(tick);else if(seq===token)done()
 }
 requestAnimationFrame(tick)
}
function playState(paused){
 clockReset=performance.now();
 hold=paused;pause.textContent=hold?'Continue':'Pause';pause.setAttribute('aria-pressed',String(hold));
 root.classList.toggle('holding',hold);soundtrack.sync({paused:hold})
}
function settle(){
 ++token;phase='inside';playState(false);
 skip.hidden=pause.hidden=cover.hidden=fabric.hidden=true;
 bow.release();warmChapters();
 home.style.cssText='';fixHeroHeight();heroPhoto.style.transform='';card.style.transform='';card.style.opacity='';window.scrollTo(0,0);
 frame.style.cssText=glow.style.cssText='';
 root.classList.remove('wrapped','passing','drag','unsealing');
 main.inert=false;$('#jump').hidden=context.card||!$('main > .scene:not([hidden]):not(#home)')&&!context.enabled('opening');
 if(!builder&&!context.card&&context.enabled('opening'))$('#title').focus({preventScroll:true});
 root.classList.add('arrived');measure()
}
// The card and the photograph share the same moving edges. The silk
// remains opaque behind both surfaces until the photo fully covers it.
function toSea(){
 if(gentle){settle();return}
 warmChapters();
 phase='turning';cardBox=card.getBoundingClientRect();
 root.classList.add('passing');home.classList.add('live');
 home.style.visibility='visible';home.style.opacity='0';
 run(2840,t=>{
  const dissolve=timings(t,.079,.66),expand=smoother(t);
  const b=cardBox,u=1-expand;
  const dx=b.left*u,dy=b.top*u;
  home.style.clipPath='inset('+dy+'px '+dx+'px)';
  home.style.opacity=dissolve;
  heroPhoto.style.transform='scale('+(1+.086*u)+')';
  const box='scale('+(1-2*dx/viewW)+','+(1-2*dy/viewH)+')';
  frame.style.transform=glow.style.transform=box;
  glow.style.opacity=timings(t,0,.204);
  frame.style.opacity=timings(t,0,.2)*(1-timings(t,.46,.91));
  home.style.setProperty('--shore',timings(t,.65,1));
 },settle)
}
function blessing(){
 phase='blessing';envelope(1);bow.release();warmCoast();
 run(gentle?3800:2630,null,toSea)
}
function openLetter(speed=0){
 if(!['closed','dragging','returning'].includes(phase))return;
 const from=tug;
 drag=null;phase='untying';root.classList.remove('drag');root.classList.add('unsealing');
 seal.disabled=cue.disabled=true;pause.hidden=skip.hidden=false;

 if(!gentle&&navigator.vibrate&&window.self===window.top)navigator.vibrate(16);
 if(gentle){knot(1);ring();blessing();return}
 // Match the finger's velocity at the join. The leading loop pulls
 // free as the second one follows, with no idle frame before the hinge.
 const span=1-from,releaseRate=clamp(speed,0,1.36);
 const untie=span*2670/(1+releaseRate*.31);
 const initial=clamp(releaseRate*untie/(1000*span),0,2.25);
 const at=x=>from+span*(smooth(x)+initial*x*(1-x)*(1-x));
 let lo=0,hi=1;
 for(let i=0;i<14;i++){const mid=(lo+hi)/2;if(at(mid)<.704)lo=mid;else hi=mid}
 const hingeStart=hi*untie,total=hingeStart+3720;
 let released=false;
 run(total,x=>{
  const ms=total*x;
  if(tug<1)knot(at(clamp(ms/untie)));
  if(ms>=hingeStart){
   if(!released){phase='opening';released=true;ring()}
   envelope((ms-hingeStart)/3720)
  }
 },blessing)
}
skip.onclick=()=>{if(phase!=='inside')settle()};
pause.onclick=()=>playState(!hold);
function replay(){
 if(phase!=='inside'||!context.enabled('opening'))return;
 phase='closed';++token;drag=null;
 if(menu.open)menu.close();
 root.classList.add('wrapped');root.classList.remove('arrived');main.inert=true;$('#jump').hidden=true;
 bell.pause();
 cover.hidden=fabric.hidden=false;cue.disabled=seal.disabled=false;
 window.scrollTo(0,0);home.style.removeProperty('--opening-h');knot(0);envelope(0);if(!builder)seal.focus({preventScroll:true});
 resetDate();resetSlide();arrange(0);outfit(0);measure()
}
$('#again').onclick=$('#repeat').onclick=()=>{if(menu.open)menu.close();bridge(replay)};
let dragRAF=0;
cover.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||!['closed','returning'].includes(phase))return;
 ++token;phase='dragging';cover.setPointerCapture(e.pointerId);
 const b=mail.getBoundingClientRect(),width=seal.getBoundingClientRect().width;
 root.classList.add('drag');
 if(tug<.04)side=e.clientX<b.left+b.width*.5?-1:1;
 drag={x:e.clientX,y:e.clientY,p:tug,id:e.pointerId,width,moved:false,threshold:clamp(width*.143,19,36),
   last:e.timeStamp,latest:tug,speed:0}
};
function sampleRibbon(e){
 const travel=e.clientY-drag.y,dx=e.clientX-drag.x;
 if(Math.hypot(dx,travel)>4)drag.moved=true;
 if(!drag.moved)return;
 const amount=Math.max(0,travel+Math.max(0,dx*side)*.24);
 const next=clamp(drag.p+amount/(drag.width*.93),0,.46);
 const dt=Math.max(1,e.timeStamp-drag.last);
 const weight=1-Math.exp(-dt/46);
 drag.speed+=(clamp((next-drag.latest)*1000/dt,-2.2,2.2)-drag.speed)*weight;
 drag.latest=next;drag.last=e.timeStamp
}
function paintPull(){
 dragRAF=0;
 if(drag&&drag.latest!==tug)knot(drag.latest)
}
cover.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 sampleRibbon(e);
 if(!dragRAF)dragRAF=requestAnimationFrame(paintPull)
};
function release(e,cancel=false){
 if(!drag||drag.id!==e.pointerId||signal.aborted)return;
 const h=drag,dx=e.clientX-h.x,dy=e.clientY-h.y;
 cancelAnimationFrame(dragRAF);dragRAF=0;
 if(!cancel){sampleRibbon(e);paintPull()}
 drag=null;root.classList.remove('drag');
 const tap=!h.moved&&Math.hypot(dx,dy)<8;
 if(!cancel&&(tap||(dy>h.threshold&&dy>Math.abs(dx)*.37))){openLetter(tap?0:h.speed);return}
 const from=tug;phase='returning';
 run(gentle?1:530,x=>knot(from*(1-smoother(x))),()=>{phase='closed';knot(0)})
}
cover.onpointerup=e=>release(e);
cover.onpointercancel=cover.onlostpointercapture=e=>release(e,true);
seal.onclick=cue.onclick=e=>{if(!e.detail)openLetter()};

const scenes=all('.scene'),entrances=all('.appear'),home=$('#home'),heroPhoto=$('picture img',home);
const sceneDate=$('#date'),programmes=all('.occasion');
let scheduled=false,viewW=innerWidth,viewH=innerHeight,lockedHeight=0;
function fixHeroHeight(){
 lockedHeight=innerHeight;
 home.style.setProperty('--opening-h',lockedHeight+'px')
}
const cloth=programmes.map((node,i)=>({
 node,paper:$('.loom',node),rods:all('.rod',node),tassel:$('.rod b',node),
 a:0,b:.155,va:0,vb:0,ta:0,tb:.155,active:false,height:0,index:i
}));
let raf=0,previous=0,reading=null,away=0,targetAway=0;
function reelPose(m){
 const top=m.a*100+'%',bottom=(1-m.b)*100+'%';
 m.paper.style.clipPath='inset('+top+' 0 '+bottom+' 0)';
 m.rods[0].style.transform='translate3d(0,'+(m.height*m.a)+'px,0) translateY(-50%)';
 m.rods[1].style.transform='translate3d(0,'+(m.height*m.b)+'px,0) translateY(-50%)';
 m.tassel.style.rotate=(m.index%2?-1:1)*clamp(m.vb*3.7,-5,5)+'deg'
}
// Both rods have position and velocity. Changing direction mid-scroll
// changes their destinations without resetting their speed or pose.
function spring(m,key,dt,rate){
 const v='v'+key,goal=m['t'+key],delta=m[key]-goal;
 const slope=m[v]+rate*delta,decay=Math.exp(-rate*dt);
 m[key]=clamp(goal+(delta+slope*dt)*decay);
 m[v]=(m[v]-rate*slope*dt)*decay;
 if(Math.abs(m[key]-goal)<.00038&&Math.abs(m[v])<.004){
  m[key]=goal;m[v]=0;return false
 }
 return true
}
function busy(){return document.hidden||menu.open||eventModal.open||viewer.open}
function queueMotion(){if(!raf&&!busy()){previous=performance.now();raf=requestAnimationFrame(animateMovement)}}
function animateMovement(now){
 raf=0;
 if(busy()||phase!=='inside')return;
 const dt=clamp((now-previous)/1000,0,.16);previous=now;
 let more=false;
 for(const m of cloth){
  if(!m.active)continue;
  const rate=m.tb-m.ta===1?5.05:7.35;
  const upper=spring(m,'a',dt,rate),lower=spring(m,'b',dt,rate);
  m.active=upper||lower;more=more||m.active;
  reelPose(m)
 }
 if(away!==targetAway){
  away+=(targetAway-away)*(-Math.expm1(-dt*15));
  if(Math.abs(away-targetAway)<.0004)away=targetAway;
  else more=true;
  home.style.setProperty('--away',away)
 }
 if(more)raf=requestAnimationFrame(animateMovement)
}
function roll(m,a,b,instant=false){
 m.ta=a;m.tb=b;
 if(instant){
  m.va=m.vb=0;m.a=a;m.b=b;m.active=false;
  reelPose(m);return
 }
 m.active=m.a!==a||m.b!==b||!!m.va||!!m.vb;
 if(m.active)queueMotion()
}
function layoutProgram(h,open,poses){
 // Keep the current invitation in focus when a guest stops between two cards.
 const singleColumn=viewW<800;
 if(singleColumn){
  const current=poses.find(p=>p.m===reading&&p.amount>.31);
  const best=poses.filter(p=>p.amount>.15).sort((a,b)=>a.distance-b.distance)[0];
  reading=current&&current.distance<(best?.distance??h)+h*.075?current.m:best?.m
 }
 for(const {m,b,amount,midpoint} of poses){
  const upper=midpoint<h*.5;
  const active=open&&b.bottom>0&&b.top<h;
  const changed=m.height!==b.height;m.height=b.height;
  if(!active){
   if(m.visible||!m.ready||changed){
    m.ready=true;roll(m,upper ? .845:0,upper?1:.155,true)
   }
   m.visible=false;continue
  }
  if(!m.visible)roll(m,upper ? .845:0,upper?1:.155,true);
  else if(changed)reelPose(m);
  m.visible=true;
  const focused=m.node.matches(':focus-visible'),onDeck=!singleColumn||m===reading;
  if(focused||gentle||(onDeck&&amount>=(m.tb-m.ta===1 ? .27:.50)))roll(m,0,1,gentle||focused);
  else if(amount<.27||!onDeck)roll(m,upper ? .845:0,upper?1:.155);
 }
}
function measure(){
 scheduled=false;
 const h=window.innerHeight,open=phase==='inside';
 if(!open&&phase!=='closed')return;
 if(open&&busy())return;
 // Capture geometry before writing any class or style change. Each scroll
 // update does a single layout pass, including when a fold is in motion.
 const bounds=scenes.map(el=>el.getBoundingClientRect());
 const entries=entrances.map(el=>el.getBoundingClientRect());
 const poses=cloth.map(m=>{
  const b=m.node.getBoundingClientRect(),midpoint=(b.bottom+b.top)*.5;
  const visible=Math.max(0,Math.min(h*.94,b.bottom)-Math.max(h*.06,b.top));
  return {m,b,amount:visible/Math.max(1,Math.min(h*.88,b.height)),midpoint,distance:Math.abs(midpoint-h*.5)}
 });
 scenes.forEach((el,i)=>{
  const b=bounds[i];
  el.classList.toggle('live',open&&b.bottom>0&&b.top<h);
  if(el===home){
   targetAway=open&&!gentle?clamp(-b.top/Math.max(1,b.height)):0;
   if(!open||gentle||b.bottom<=0||Math.abs(away-targetAway)>.8){
    away=targetAway;home.style.setProperty('--away',away)
   }else if(away!==targetAway)queueMotion()
  }
 });
 layoutProgram(h,open,poses);
 entrances.forEach((el,i)=>{
  const b=entries[i];
  const ratio=(Math.min(h,b.bottom)-Math.max(0,b.top))/Math.max(1,Math.min(h,b.height));
  const isLetter=el===paper;
  const threshold=isLetter ? .60:el.matches('#stack,#styles,.answer') ? .32:.12;
  if(!open){el.classList.remove('seen');return}
  if(gentle||el.matches(':focus-within')||ratio>threshold)el.classList.add('seen');
  else if(ratio<(isLetter ? .22:.03))el.classList.remove('seen')
 })
}
function scheduledMeasure(){if(!scheduled){scheduled=true;requestAnimationFrame(measure)}}
window.addEventListener('scroll',scheduledMeasure,{passive:true,signal});
function sizePage(){
 // Mobile browser bars can change the viewport in the middle of a
 // gesture. Hold the portrait's height while the guest scrolls away.
 if(phase==='inside'&&(viewW!==innerWidth||scrollY<2||(matchMedia("(pointer:fine)").matches&&Math.abs(innerHeight-lockedHeight)>120)))fixHeroHeight();
 viewW=innerWidth;viewH=innerHeight;
 if(phase==='turning')cardBox=card.getBoundingClientRect();
 scheduledMeasure()
}
window.addEventListener('resize',sizePage,{signal});
const sizing=new ResizeObserver(scheduledMeasure);sizing.observe(main);
document.addEventListener('visibilitychange',scheduledMeasure,{signal});
$('#jump').onclick=()=>menu.showModal();
all('dialog').forEach(d=>{
 $('.close',d).onclick=()=>d.close();
 // Touch synthesis can retarget a click to a new backdrop. Only close a
 // dialog on a tap that began and ended outside the sheet.
 let outside=false;
 function onBackdrop(e){
  if(e.target!==d)return false;
  const b=d.getBoundingClientRect();
  return e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom
 }
 d.addEventListener('pointerdown',e=>{outside=onBackdrop(e)});
 d.addEventListener('pointercancel',()=>{outside=false});
 d.addEventListener('click',e=>{
  if(outside&&onBackdrop(e))d.close();
  outside=false
 });
 d.addEventListener('close',()=>{outside=false});
 d.addEventListener('close',scheduledMeasure)
});
// Reveal distant destinations under a short silk dissolve, so crossing
// the whole programme never flashes intermediate scenes past the guest.
const shade=$('#shade');
let jumpVersion=0;
function bridge(action){
 const version=++jumpVersion;
 if(gentle||!shade.animate){action();return}
 shade.getAnimations().forEach(a=>a.cancel());
 const veil=shade.animate([{opacity:0},{opacity:1}],{duration:265,easing:'ease-in-out',fill:'forwards'});
 veil.onfinish=()=>{
  if(version!==jumpVersion)return;
  action();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(version!==jumpVersion)return;
   veil.cancel();
   shade.animate([{opacity:1},{opacity:0}],{duration:430,easing:'cubic-bezier(.3,.06,.23,1)'})
  }))
 }
}
function visit(hash){
 if(menu.open)menu.close();
 const target=document.getElementById(hash.slice(1));if(!target||target.hidden)return;
 const dest=hash==='#events'?programmes[0]:hash==='#invite'?paper:target;
 if(!dest)return;
 const b=dest.getBoundingClientRect(),top=target.getBoundingClientRect().top;
 let distance=top;
 if(hash==='#events'&&programmes.length){
  const heading=$('header',target).getBoundingClientRect();
  distance=Math.max(top,Math.min(heading.top-13,b.bottom-innerHeight*.88))
 }else if(dest!==target&&(b.bottom-top>innerHeight*.91||b.top-top>innerHeight*.4)){
  distance=b.top+(b.height-innerHeight)*.5
 }
 const y=scrollY+distance;
 const jump=()=>{window.scrollTo({top:y,behavior:'instant'});scheduledMeasure()};
 if(gentle||builder)jump();
 else if(Math.abs(distance)>innerHeight*1.62)bridge(jump);
 else window.scrollTo({top:y,behavior:'smooth'})
}
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();visit(a.hash)});

const brush=$('#brush'),sand=$('#sand'),granules=sand.getContext('2d',{willReadFrequently:true}),sandPhoto=new Image(),touchHint=$('#touchHint');
let dust=null,cleared=false,strokes=[];
function stroke(x,y,fromX,fromY){
 granules.save();granules.globalCompositeOperation='destination-out';
 granules.lineWidth=98;granules.lineCap='round';
 granules.beginPath();granules.moveTo(fromX,fromY);granules.lineTo(x+.2,y+.2);granules.stroke();granules.restore()
}
function refreshSand(){
 if(cleared||context.card||sceneDate.hidden)return;
 sand.width=510;sand.height=350;
 if(sandPhoto.naturalWidth){
  const w=sandPhoto.naturalWidth,h=sandPhoto.naturalHeight;
  granules.drawImage(sandPhoto,w*.17,h*.528,w*.66,h*.235,0,0,510,350)
 }else{granules.fillStyle='#a75239';granules.fillRect(0,0,510,350)}
 strokes.forEach(s=>stroke(...s))
}
function resetDate(){
 cleared=false;dust=null;strokes=[];
 sceneDate.classList.remove('dusted','brushing');$('#keep').hidden=touchHint.hidden=true;brush.disabled=false;
 $('#hiddenDate').setAttribute('aria-hidden','true');refreshSand()
}
const invitation=$('#mogra');
function warmCoast(){
 if(context.card||sceneDate.hidden||invitation.classList.contains('coast-ready'))return;
 invitation.classList.add('coast-ready');
 sandPhoto.onload=()=>{if(!signal.aborted)refreshSand()};
 sandPhoto.src='art/sea.webp';
 refreshSand()
}
function warmChapters(){
 if(context.card)return;
 warmCoast();
 invitation.classList.add('programme-ready')
}
function revealDate(){
 if(cleared)return;
 dust=null;cleared=true;strokes=[];sceneDate.classList.remove('brushing');sceneDate.classList.add('dusted');
 $('#hiddenDate').setAttribute('aria-hidden','false');$('#hiddenDate').setAttribute('role','status');
 touchHint.hidden=true;brush.disabled=true;$('#keep').hidden=!$('#keep').hasAttribute('href');
 if(!gentle&&navigator.vibrate&&window.self===window.top)navigator.vibrate([15,45,20]);
 ring()
}
function clean(e){
 const b=sand.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*510,y=(e.clientY-b.top)/b.height*350;
 const s=[x,y,dust.last?.x??x,dust.last?.y??y];
 if(dust.last&&Math.hypot(x-s[2],y-s[3])<4)return;
 if(x<0||x>510||y<0||y>350){dust.last=null;return}
 strokes.push(s);stroke(...s);dust.last={x,y};

 if(performance.now()-dust.check>85)checkDust()
}
function checkDust(){
 if(!dust)return;dust.check=performance.now();
 const alpha=granules.getImageData(0,0,510,350).data;let erased=0;
 for(let y=5;y<350;y+=10)for(let x=5;x<510;x+=10)if(alpha[4*(y*510+x)+3]<128)erased++;
 if(erased>=535)revealDate()
}
brush.onpointerdown=e=>{
 if(cleared||!e.isPrimary||e.button!==0||dust)return;
 brush.setPointerCapture(e.pointerId);
 dust={x:e.clientX,y:e.clientY,check:0,id:e.pointerId,moved:false}
};
brush.onpointermove=e=>{
 if(!dust||e.pointerId!==dust.id)return;
 if(!dust.moved){
  if(Math.hypot(e.clientX-dust.x,e.clientY-dust.y)<5)return;
  dust.moved=true;sceneDate.classList.add('brushing');
  clean({clientX:dust.x,clientY:dust.y})
 }
 if(dust)clean(e)
};
function endDust(e,cancel){
 if(!dust||dust.id!==e.pointerId)return;
 if(!cancel&&!dust.moved){revealDate();return}
 checkDust();dust=null;
 if(!cleared&&strokes.length>0)touchHint.hidden=false
}
brush.onpointerup=e=>endDust(e,false);
brush.onpointercancel=brush.onlostpointercapture=e=>endDust(e,true);
brush.onclick=e=>{if(!e.detail)revealDate()};touchHint.onclick=revealDate;

const photos=[],dots=[],stack=$('#stack'),large=$('#large');
let current=0,swiping=false,slide=null;
const albumEase='cubic-bezier(.22,.66,.23,1)';
function bindSwipe(el,card=false){
 let touch=null;
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||swiping)return;
  delete el.dataset.swiped;touch={x:e.clientX,y:e.clientY,id:e.pointerId,drag:false};el.setPointerCapture(e.pointerId)
 };
 el.onpointermove=e=>{
  if(!touch||touch.id!==e.pointerId||gentle||photos.length<2)return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
  if(!touch.drag&&(Math.abs(dx)<5||Math.abs(dx)<Math.abs(dy)))return;
  touch.drag=true;el.style.transition='none';
  el.style.transform='translate3d('+dx+'px,0,0) rotate('+((card?-1.7:0)+dx*(card ? .04:.009))+'deg)'
 };
 function finish(e,cancelled=false){
  if(!touch||touch.id!==e.pointerId)return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y,moved=touch.drag;
  if(card&&(cancelled||Math.abs(dx)+Math.abs(dy)>=14)) {
   // Suppress a click synthesised after a swipe, including reduced motion.
   el.dataset.swiped='true';
  }
  touch=null;
  if(photos.length>1&&!cancelled&&Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){
   changePhoto(current+(dx<0?1:-1),dx<0?1:-1)
  }else{
   if(moved)el.getBoundingClientRect();
   el.style.transition='';
   if(card)arrange(current)
   else el.style.transform=''
  }
 }
 el.onpointerup=e=>finish(e);
 el.onpointercancel=el.onlostpointercapture=e=>finish(e,true)
}
album.forEach(({caption,src,label,index},i)=>{
 const b=make('button','print',stack);
 b.dataset.mgPhoto=index;
 b.style.setProperty('--i',Math.min(i,3));
 const image=make('img','',b);
 image.alt=label||'';image.loading='lazy';image.src=src;image.draggable=false;
 const line=make('span','',b);line.textContent=caption||'';line.hidden=!caption;
 const description=caption||label||('Photo '+(i+1));
 b.setAttribute('aria-label','Enlarge photo, '+description);
 photos.push(b);bindSwipe(b,true);b.onclick=e=>{if((!e.detail||!b.dataset.swiped)&&!swiping&&i===current)showPhoto()};
 const d=make('button','',$('#dots'));d.setAttribute('aria-label','Show photo, '+description);dots.push(d);d.onclick=()=>changePhoto(i)
});
if(photos.length<2){
 all('[data-dir],#dots').forEach(el=>el.hidden=true);
 $('#album .quiet').hidden=true
}
function arrange(index){
 if(!photos.length)return;
 current=(index+photos.length)%photos.length;
 photos.forEach((p,i)=>{
  const pos=Math.min(3,(i+photos.length-current)%photos.length);
  p.style.transition='';p.style.zIndex=4-pos;p.style.transform='translateY('+-pos*2+'%) rotate('+[-1.7,6.5,-7.6,1][pos]+'deg)';p.style.opacity=pos===3?0:1;
  p.inert=pos!==0;dots[i].setAttribute('aria-current',String(i===current))
 });
 if(viewer.open){
  large.src=$('img',photos[current]).src;large.alt=album[current].label||'';
  $('#caption').textContent=$('span',photos[current]).textContent
 }
}
function changePhoto(index,dir=index>current?1:-1,focus=false){
 if(photos.length<2)return;
 const next=(index+photos.length)%photos.length;
 if(swiping||next===current)return;
 const full=viewer.open,el=full?large:photos[current];
 const switchPhoto=()=>{
  el.style.transition='none';el.style.transform='';
  arrange(next);
  if(focus&&!full)photos[next].focus({preventScroll:true})
 };
 if(gentle||!el.animate){switchPhoto();return}
 swiping=true;
 const start=getComputedStyle(el).transform;
 const end='translate3d('+(-dir*(full?23:112))+'%,0,0) rotate('+(-dir*(full?1.5:14))+'deg)';
 const flight=el.animate([{transform:start,opacity:1},{transform:end,opacity:0}],{
  duration:full?265:420,easing:'cubic-bezier(.32,.12,.24,1)',fill:'forwards'
 });
 slide=flight;
 flight.onfinish=()=>{
  if(slide!==flight)return;
  slide=null;swiping=false;switchPhoto();
  el.style.transition='none';flight.cancel();el.getBoundingClientRect();el.style.transition='';
  if(full&&viewer.open){
   large.animate([{transform:'translate3d('+dir*14+'%,0,0)',opacity:0},{transform:'none',opacity:1}],{duration:410,easing:albumEase});
   $('#caption').animate([{opacity:0},{opacity:1}],{duration:410})
  }
 }
}
function resetSlide(){
 slide?.cancel();slide=null;swiping=false;
 large.style.transition='';large.style.transform=''
}
function showPhoto(){if(!swiping&&photos.length){viewer.showModal();arrange(current)}}
viewer.addEventListener('close',resetSlide);
all('[data-dir]').forEach(b=>b.onclick=()=>changePhoto(current+Number(b.dataset.dir),Number(b.dataset.dir)));
bindSwipe(large);arrange(0);
document.addEventListener('keydown',e=>{
 if((viewer.open||stack.contains(document.activeElement))&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();const dir=e.key==='ArrowRight'?1:-1;changePhoto(current+dir,dir,true)
 }
},{signal});

function showSection(key) {
 if (!key) return;
 for(const el of all('dialog[open]'))el.close();
 const section = context.model.sections.find(s=>s.id===key);
 if (key==='opening'&&context.enabled('opening')) {
  if (phase!=='closed') {settle();replay()}
  return;
 }
 if(phase!=='inside')settle();
 if(!section)return;
 const el=document.getElementById(section.target);
 if(el&&!el.hidden)visit('#'+el.id);
 else if(builder)visit('#home');
 measure()
}
function reveal(node) {
 if (!node?.closest) return;
 if(node.closest('#card')){
  if(phase!=='inside')settle();
  replay();++token;phase='inspecting';
  root.classList.add('unsealing');knot(1);envelope(1);
  skip.hidden=false;return
 }
 if(node.closest('#cover,#transport')){showSection('opening');return}
 if(phase!=='inside')settle();
 if(node.closest('#menu')){if(!menu.open)menu.showModal();return}
 if(menu.open)menu.close();
 const sheet=node.closest('.sheet');
 if(sheet){openEvent(sheet);return}
 if(eventModal.open)eventModal.close();
 if(node.closest('#hiddenDate,#keep'))revealDate();
 if(node.closest('#brush'))resetDate();
 const print=node.closest('.print');if(print)arrange(photos.indexOf(print));
 const panel=node.closest('.occasion');
 if(panel){panel.scrollIntoView({block:'center',behavior:'instant'});measure()}
}
signal.addEventListener('abort',()=>{
 ++token;++jumpVersion;drag=null;
 sizing.disconnect();resetSlide();bell.pause();music.pause();
 for (const el of all('dialog[open]')) el.close();
 cancelAnimationFrame(dragRAF);cancelAnimationFrame(raf);
},{once:true});
history.scrollRestoration='manual';window.scrollTo(0,0);setMotion();
document.fonts.ready.then(()=>{if(!signal.aborted)measure()});
if(!context.enabled('opening')||context.card||context.params.has('skipIntro')||context.params.has('skipGate'))settle();
if (context.card) {$('#jump').hidden=true;$('#home .scroll').hidden=true}
if (!builder&&!context.card&&root.dataset.mograTap)openLetter();
delete root.dataset.mograTap;
return {showSection,reveal,isInside:()=>phase==='inside'};
};
