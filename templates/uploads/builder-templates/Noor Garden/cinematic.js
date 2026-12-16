(() => {
 'use strict';
 const config = window.INVITE_CONFIG;
 if (!window.NoorGarden || !config) return;
 const root = document.documentElement, events = document.querySelector('#celebrations');
 let cards = [];
 const papers = new WeakMap();
 const newPaper = () => ({value:0,target:0,from:0,at:0,duration:1250,mode:'waiting',seen:false,fresh:true,fromReverse:false});
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
 // A forward visit plays the paper automatically; reverse travel rolls it back.
 // Keep the rendered value when direction changes so quick reversals never snap.
 let raf=0,lastY=Math.max(0,scrollY),turnY=lastY,direction=1,lastFrame=performance.now(),requestedChapter=-1,requestedUntil=0,navigationLastMove=0;
 function frame(now=performance.now()){
  raf=0;const gentle=root.classList.contains('gentle-motion'),staticEvents=innerHeight<740||gentle||config.forceStaticEvents;document.body.classList.toggle('events-static',Boolean(staticEvents));
  if (!cards.length || events.hidden) return;
  const y=Math.max(0,scrollY),delta=y-lastY,previousDirection=direction;
  if(direction>0){turnY=Math.max(turnY,y);if(turnY-y>8){direction=-1;turnY=y}}
  else{turnY=Math.min(turnY,y);if(y-turnY>8){direction=1;turnY=y}}
  const reverseTravel=direction<0?Math.max(0,-delta):0,settle=1-Math.exp(-Math.min(64,Math.max(1,now-lastFrame))/55);
  lastY=y;lastFrame=now;if(now>requestedUntil)requestedChapter=-1;if(requestedChapter>=0&&Math.abs(delta)>.25)navigationLastMove=now;
  const r=events.getBoundingClientRect(),travel=Math.max(1,events.offsetHeight-innerHeight),p=clamp(-r.top/travel),raw=p*cards.length;
  const viewTop=window.visualViewport?.offsetTop || 0;
  const viewBottom=viewTop+(window.visualViewport?.height || innerHeight);
  let x=0;
  for (let key=1; key<cards.length; key++) x+=smooth(key-.1,key+.06,raw);
  const index=Math.round(x);let animate=false;
  cards.forEach((card,i)=>{
   const distance=Math.abs(x-i),alpha=staticEvents?1:clamp(1-distance),current=staticEvents||index===i;
   card.style.setProperty('--event-alpha',alpha.toFixed(4));card.style.setProperty('--event-offset',(i-x).toFixed(4));card.style.setProperty('--event-depth',distance.toFixed(4));card.classList.toggle('is-current',current);card.inert=!current;card.setAttribute('aria-hidden',String(!current));
   const requested=requestedChapter===i,paper=papers.get(card),scroll=card.querySelector('.ceremony-scroll'),body=card.querySelector('.event-body'),bounds=scroll.getBoundingClientRect();
   const visibleHeight=Math.max(0,Math.min(viewBottom,bounds.bottom)-Math.max(viewTop,bounds.top));
   const near=visibleHeight>1&&alpha>.08,onScreen=near&&visibleHeight>=Math.min(bounds.height*.28,150);
   if(!gentle&&!near){
    // Start a new paper animation on return from either side of the chapter.
    paper.value=paper.target=0;paper.mode=paper.seen?'closed':'waiting';paper.fresh=true;
   }else if(!gentle&&paper.mode==='opening'){
    const elapsed=clamp((now-paper.at)/paper.duration);paper.value=paper.from+(1-paper.from)*smooth(0,1,elapsed);
    if(elapsed===1)paper.mode='open';
   }
   if(!gentle&&document.body.classList.contains('is-open')&&!document.body.classList.contains('has-dialog')){
    if(current&&alpha>.68&&onScreen){
     paper.seen=true;
     if((paper.fresh||direction>0||requested)&&paper.mode!=='opening'&&paper.value<1){
      paper.fresh=false;paper.fromReverse=direction<0;
      paper.from=paper.value;paper.at=now;paper.duration=Math.max(180,1250*(1-paper.value));paper.target=1;paper.mode='opening';
     }else if(direction<0&&!requested&&reverseTravel>0&&!(paper.mode==='opening'&&paper.fromReverse)){
      if(paper.mode!=='closing'||previousDirection>0)paper.target=paper.value;
      paper.target=clamp(paper.target-reverseTravel/clamp(innerHeight*.32,180,300));paper.mode='closing';
     }
    }
   }
   if(!gentle&&paper.mode==='closing'){
    paper.value+=(paper.target-paper.value)*settle;
    if(Math.abs(paper.target-paper.value)<.001){paper.value=paper.target;if(paper.value===0)paper.mode='closed'}
   }
   if(requested&&(gentle||paper.mode==='open')&&current&&onScreen&&now-navigationLastMove>180){requestedChapter=-1;direction=1;turnY=y;}
   if(!gentle&&(paper.mode==='opening'||Math.abs(paper.target-paper.value)>.001))animate=true;
   // Show the complete paper in gentle mode without marking unvisited ceremonies as played.
   const value=gentle?1:paper.value;scroll.style.setProperty('--unroll',value.toFixed(4));scroll.style.setProperty('--auto-unroll',value.toFixed(4));scroll.style.setProperty('--scroll-width',scroll.clientWidth+'px');
   body.inert=!current||value<.94;body.setAttribute('aria-hidden',String(!current||value<.94));card.dataset.paperState=gentle?'open':paper.mode;card.dataset.paperProgress=value.toFixed(4);
  });
  const tabs = [...events.querySelectorAll('[data-ceremony]')];
  const active = staticEvents ? requestedChapter >= 0 ? requestedChapter : index : index;
  tabs.forEach((tab,i)=>{
   if (tab.getAttribute('aria-pressed')===String(i===active)) return;
   tab.setAttribute('aria-pressed',String(i===active));
   const strip=tab.parentElement;
   if (i===active && strip.scrollWidth>strip.clientWidth) {
    const target=tab.getBoundingClientRect(), viewport=strip.getBoundingClientRect();
    strip.scrollLeft+=target.left-viewport.left+(target.width-viewport.width)/2;
   }
  });
  const night = !staticEvents && cards[index]?.dataset.noorScene === 'walima';
  events.dataset.night=String(night);events.dataset.chapter=String(index);events.dataset.scrollDirection=direction>0?'forward':'reverse';events.dataset.navigationTarget=String(requestedChapter);events.style.color=night?'#fff0d2':'#294837';
  if(animate||requestedChapter>=0)raf=requestAnimationFrame(frame);
 }
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 function request(index) {
  if (index < 0 || !cards[index]) return;
  requestedChapter=index;requestedUntil=performance.now()+8000;navigationLastMove=performance.now();schedule();
 }
 function show(id, instant = false) {
  const index = cards.findIndex(card => card.dataset.noorEventId === id);
  if (index < 0) return;
  request(index);
  const behavior = instant || root.classList.contains('gentle-motion') ? 'instant' : 'smooth';
  if (document.body.classList.contains('events-static')) cards[index].scrollIntoView({behavior,block:'start'});
  else scrollTo({top:events.offsetTop+(events.offsetHeight-innerHeight)*((index+.48)/cards.length),behavior});
 }
 const visiblePaper = new IntersectionObserver(schedule,{threshold:[0,.28,.65]});
 function refreshCards() {
  const next = [...events.querySelectorAll('.event-card')];
  for (const card of cards) if (!next.includes(card)) visiblePaper.unobserve(card.querySelector('.ceremony-scroll'));
  for (const card of next) if (!papers.has(card)) {
   papers.set(card,newPaper());
   visiblePaper.observe(card.querySelector('.ceremony-scroll'));
  }
  events.style.setProperty('--noor-chapters', next.length);
  cards=next;requestedChapter=-1;schedule();
 }
 window.NoorGardenCeremonies = Object.freeze({show});
 document.addEventListener('noor:events-changed',refreshCards);
 document.addEventListener('noor:configuration',schedule);
 document.addEventListener('noor:layout',schedule);
 document.addEventListener('noor:celebrations-request',()=>request(0));
 document.addEventListener('noor:entered',()=>{lastY=turnY=Math.max(0,scrollY);direction=1;schedule()});
 document.addEventListener('visibilitychange',schedule);
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',()=>{lastY=turnY=Math.max(0,scrollY);schedule()},{passive:true});
 window.visualViewport?.addEventListener('resize',schedule,{passive:true});
 const cancelChapterNavigation=()=>{requestedChapter=-1};
 addEventListener('wheel',cancelChapterNavigation,{passive:true});
 addEventListener('touchstart',cancelChapterNavigation,{passive:true});
 events.querySelector('.ceremony-tabs').addEventListener('click',event=>{
  const tab=event.target.closest('[data-ceremony]');if(tab)show(tab.dataset.noorEventId);
 });
 refreshCards();
 const foil=document.querySelector('#dateFoil'),button=document.querySelector('#revealDate'),box=document.querySelector('.date-reveal'),ctx=foil.getContext('2d'),image=new Image();let down=false,steps=0,done=false,moved=false,startX=0,startY=0,lastPoint=null;
 const dateScene = document.querySelector('#date'), writing = box.querySelector('.revealed-date');
 writing.setAttribute('aria-hidden', 'true');
 const sampleSize = 50, sampleCanvas = document.createElement('canvas');
 sampleCanvas.width = sampleCanvas.height = sampleSize;
 const sampleContext = sampleCanvas.getContext('2d', {willReadFrequently:true});
 let refreshFoil;
 if (ctx) {
  const baseline = () => { ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,foil.width,foil.height);ctx.fillStyle='#b79048';ctx.fillRect(0,0,foil.width,foil.height); };
  const base = new URL(document.baseURI);
  let dateNearby = false;
  function paintTexture() {
   if (done || steps || !image.naturalWidth) return;
   baseline();ctx.drawImage(image,0,0,foil.width,foil.height);ctx.fillStyle='rgba(250,233,179,.25)';ctx.fillRect(0,0,foil.width,foil.height);
  }
  image.onload = paintTexture;
  refreshFoil = () => {
   const next = window.NoorGardenArtwork?.source('date-foil', 'assets/gold-foil.webp');
   if (done || !dateNearby || !document.body.classList.contains('is-open') || !next || next === image.datasetSource) return;
   image.datasetSource=next;
   const source = new URL(next, base);
   if (image.src === source.href && image.complete) paintTexture();
   else {
    if (source.origin === base.origin) image.removeAttribute('crossorigin');
    else image.crossOrigin='anonymous';
    image.src=source.href;
   }
  };
  baseline();
  new IntersectionObserver(([entry]) => {dateNearby=entry.isIntersecting;refreshFoil();}, {rootMargin:'600px 0px'}).observe(dateScene);
  document.addEventListener('noor:artwork',refreshFoil);
  document.addEventListener('noor:entered',refreshFoil);
  document.addEventListener('noor:date-reset',baseline);
 }
 function reveal(trigger, preview = false){if(done)return;done=true;box.classList.add('is-revealed');writing.removeAttribute('aria-hidden');button.setAttribute('aria-label','Wedding date revealed: '+writing.getAttribute('aria-label'));button.tabIndex=-1;button.setAttribute('aria-hidden','true');foil.style.opacity='0';document.dispatchEvent(new CustomEvent('noor:date-revealed',{detail:{keyboard:trigger?.type==='click'&&trigger.detail===0,preview}}));}
 button.addEventListener('click',e=>{if(moved){e.preventDefault();return}reveal(e)});button.addEventListener('keydown',()=>{moved=false});
 function scratch(e) {
  if (!ctx || !down || done) return;
  if (!moved && Math.hypot(e.clientX-startX,e.clientY-startY)>6) {
   moved=true;
   e.currentTarget.setPointerCapture(e.pointerId);
   box.classList.add('is-scratched');
  }
  const r=foil.getBoundingClientRect();
  const x=(e.clientX-r.left)*foil.width/r.width,y=(e.clientY-r.top)*foil.height/r.height;
  ctx.globalCompositeOperation='destination-out';
  ctx.beginPath();
  if (lastPoint) {
   ctx.lineWidth=136;ctx.lineCap='round';
   ctx.moveTo(lastPoint.x,lastPoint.y);ctx.lineTo(x,y);ctx.stroke();
  } else {
   ctx.arc(x,y,68,0,Math.PI*2);ctx.fill();
  }
  lastPoint={x,y};
  if (++steps%8===0) checkFoil();
 }
 function checkFoil() {
  if (done || !sampleContext) return;
  sampleContext.clearRect(0,0,sampleSize,sampleSize);
  sampleContext.drawImage(foil,0,0,sampleSize,sampleSize);
  let data;
  try { data=sampleContext.getImageData(0,0,sampleSize,sampleSize).data; } catch { return; }
  let erased=0,total=0;
  for(let y=0;y<sampleSize;y++) for(let x=0;x<sampleSize;x++) {
   const dx=(2*x+1)/sampleSize-1,dy=(2*y+1)/sampleSize-1;
   if(dx*dx+dy*dy>.95)continue;
   total++;
   if(data[(y*sampleSize+x)*4+3]<100)erased++;
  }
  if(erased/total>.32)reveal();
 }
 function lift(event) {
  if (!down) return;
  if (moved) checkFoil();
  else if (event.currentTarget === button && event.pointerType === 'touch') reveal(event);
  down=false;lastPoint=null;
 }
 foil.addEventListener('pointerdown',e=>{down=true;moved=false;lastPoint=null;startX=e.clientX;startY=e.clientY;foil.setPointerCapture(e.pointerId);scratch(e)});foil.addEventListener('pointermove',scratch);foil.addEventListener('pointerup',lift);foil.addEventListener('pointercancel',()=>{down=false});
 // The transparent button receives touch strokes and supports tap or keyboard reveal.
 button.style.touchAction='none';button.addEventListener('pointerdown',e=>{down=true;moved=false;lastPoint=null;startX=e.clientX;startY=e.clientY;scratch(e)});button.addEventListener('pointermove',scratch);button.addEventListener('pointerup',lift);button.addEventListener('pointercancel',()=>{down=false});
 if (window.NoorGarden.builder) document.addEventListener('noor:date-preview', event => {
  if(event.detail?.revealed) { reveal(null,true); return; }
  if (!done && !steps) return;
  done=false;moved=false;steps=0;lastPoint=null;
  box.classList.remove('is-revealed','is-scratched');writing.setAttribute('aria-hidden','true');button.removeAttribute('aria-label');button.removeAttribute('aria-hidden');button.tabIndex=0;foil.style.opacity='';
  image.datasetSource='';
  document.dispatchEvent(new Event('noor:date-reset'));
  refreshFoil?.();
 });
})();
