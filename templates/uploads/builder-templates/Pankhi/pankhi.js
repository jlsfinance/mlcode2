import {createMaterial} from './material.js';
import {createThread,getThreadGrip,findThreadGrip,getThreadHitPath} from './thread.js';

export function initEntry({signal, card, inline, params, published, enabled, demo}) {
  const root=document.documentElement;
  const $=s=>document.querySelector(s);
  const stage=$('.pk-stage'),world=$('.pk-world'),silk=$('.pk-textile'),silkImage=silk.querySelector('img');
  const photo=$('.pk-photo img'),portrait=$('#pk-portrait'),cover=$('.pk-cover'),coverInk=$('.pk-lettering');
  const inscription=$('.pk-inscription'),blessing=$('.pk-blessing'),names=$('#pk-garden-names'),date=inscription.querySelector('.pk-date');
  const open=$('#pk-open'),skip=$('#pk-skip'),replay=$('#pk-replay');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-aspect-ratio:6/5)');
  const staticView=card||inline||params.has('staticPreview');
  const still=()=>staticView||reduced.matches;
  const yarn=createThread($('.pk-thread'));
  const hitPath=$('.pk-hit path'),cueSeat=$('.pk-cue-seat'),cue=$('.pk-prompt');
  const duration=6050;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k);};
  let elapsed=0,rate=0,previous=0,raf=0,idleAt=0,idleSeconds=0,request=0,layoutFrame=0;
  let width=0,height=0,anchor={x:.58,y:.61},origin={x:.54,y:.18},startZoom=1.16;
  let material=null,materialKey='',drag=null,released=null,suppressClick=false;

  // The layer editor can replace either image and pan its crop independently.
  // The two canvas surfaces must sample the same source rectangles as object-fit.
  function framing(image, fallbackY) {
    if (!image.style.objectPosition) return { x: .5, y: fallbackY };
    const [x,y]=getComputedStyle(image).objectPosition.split(' ').map(parseFloat);
    return { x: Number.isFinite(x) ? clamp(x/100) : .5, y: Number.isFinite(y) ? clamp(y/100) : fallbackY };
  }
  function measure() {
    if (signal.aborted || card) return;
    width=stage.clientWidth;height=stage.clientHeight;
    const desktop=wide.matches, cropY=desktop?.58:.61;
    if (!width || !height) return;
    const cloth=framing(silkImage,cropY), garden=framing(photo,cropY);
    const naturalWidth=desktop?1536:1024,naturalHeight=desktop?1024:1536;
    const scale=Math.max(width/naturalWidth,height/naturalHeight);
    const x=desktop?1111:598,y=desktop?586:958;
    anchor={x:(x*scale-(naturalWidth*scale-width)*cloth.x)/width,y:(y*scale-(naturalHeight*scale-height)*cloth.y)/height};
    if (silkImage.style.objectPosition) {
      // Keep the gesture accessible when a custom crop moves the stitch outside the viewport.
      anchor.x=Math.max(.39,Math.min(.82,anchor.x));
      anchor.y=Math.max(.24,Math.min(.69,anchor.y));
    }
    origin=desktop?{x:.69,y:.28}:{x:.54,y:.18};
    startZoom=1.16;
    yarn.resize();
    if(cueSeat.offsetWidth){
      const seat=cueSeat.getBoundingClientRect(),bounds=stage.getBoundingClientRect();
      open.style.setProperty('--cue-x',(seat.left+seat.width/2-bounds.left)+'px');
      open.style.setProperty('--cue-y',(seat.top-bounds.top)+'px');
    }
    if (still() || root.dataset.pose==='portrait') return;
    if (!silkImage.complete || !photo.complete || !silkImage.naturalWidth || !photo.naturalWidth) {
      materialKey='';
      return;
    }
    const key=[silkImage.currentSrc,photo.currentSrc,width,height,devicePixelRatio,cloth.x,cloth.y,garden.x,garden.y].join('|');
    if (materialKey===key) return;
    try {
      material ||= createMaterial($('.pk-material'),silkImage,photo);
      material.resize(width,height,cloth,garden,anchor);
      materialKey=key;
    } catch {
      // If the device cannot allocate the surfaces, retain the timed image dissolve.
      material?.destroy();
      material=null;
      materialKey='';
    }
  }
  function paintInk(node,alpha,lift) {
    node.style.opacity=alpha.toFixed(3);
    node.style.transform='translateY('+((1-alpha)*lift).toFixed(2)+'px)';
  }
  function camera(t) {
    return 1+(startZoom-1)*(1-ease(.26,.90,t))+.045*ease(.035,.29,t)*(1-ease(.29,.62,t));
  }
  function pin(z) { return {x:origin.x+(anchor.x-origin.x)*z,y:origin.y+(anchor.y-origin.y)*z}; }
  function threadPose(t,z) {
    const at=pin(z);
    const grasp=drag||released;
    let offset=null;
    if(grasp){
      const home=getThreadGrip(width,height,at,idleSeconds,grasp.index);
      offset={dx:grasp.homeX+grasp.dx-home.x,dy:grasp.homeY+grasp.dy-home.y,index:grasp.index,
        hold:drag?1:1-ease(0,190,released.age)};
    }
    yarn.draw(t,idleSeconds,at,offset);
    if(root.dataset.pose==='cover'&&!drag){
      const handle=getThreadGrip(width,height,at,idleSeconds);
      open.style.setProperty('--grip-x',handle.x.toFixed(2)+'px');
      open.style.setProperty('--grip-y',handle.y.toFixed(2)+'px');
      hitPath.setAttribute('d',getThreadHitPath(width,height,at,idleSeconds));
    }
  }
  function paint() {
    const t=elapsed/duration,z=camera(t),reveal=ease(.30,.86,t);
    world.style.transform='scale('+z.toFixed(5)+')';
    world.style.setProperty('--pk-fabric',(1-reveal).toFixed(3));
    if(reveal>0&&reveal<1&&materialKey) {
      material.draw(reveal);
      world.setAttribute('data-weaving','');
    } else {world.removeAttribute('data-weaving');}
    silk.style.opacity=materialKey?(reveal===1?'0':'1'):(1-reveal).toFixed(3);
    if (!card) threadPose(t,z);
    coverInk.style.opacity=(1-ease(.075,.28,t)).toFixed(3);
    cue.style.opacity=(1-ease(.01,.095,t)).toFixed(3);
    inscription.style.opacity=t>=.765?'1':'0';
    paintInk(blessing,ease(.765,.884,t),4);
    paintInk(names,ease(.807,.955,t),5);
    paintInk(date,ease(.885,1,t),3);
  }
  function state(next) {
    root.dataset.pose=next;
    root.dataset.entry=next==='portrait'?'arrived':'cover';
    const outside=next==='cover'||next==='pulling';
    cover.toggleAttribute('inert',!outside);cover.setAttribute('aria-hidden',String(!outside));
    portrait.toggleAttribute('inert',next!=='portrait');portrait.setAttribute('aria-hidden',String(next!=='portrait'));
  }
  function schedule() { if(!signal.aborted&&!raf&&!document.hidden)raf=requestAnimationFrame(tick); }
  function settle(arrived,focus=true) {
    cancelAnimationFrame(raf);raf=0;rate=0;previous=0;idleAt=0;drag=null;released=null;delete root.dataset.grasp;
    elapsed=arrived?duration:0;
    state(arrived?'portrait':'cover');
    if(!arrived)measure();
    paint();
    if(focus)(arrived?portrait:open).focus({preventScroll:true});
    if(!arrived&&!still())schedule();
  }
  function tick(now) {
    raf=0;if(document.hidden)return;
    if(rate){
      const dt=previous?Math.min(now-previous,100):0;
      elapsed=Math.max(0,Math.min(duration,elapsed+dt*rate));
      if(released){released.age+=dt;if(released.age>=190)released=null;}
      previous=now;
      if((rate>0&&elapsed===duration)||(rate<0&&elapsed===0)){settle(rate>0);return;}
      paint();schedule();
    } else if(!drag&&root.dataset.pose==='cover'&&!still()) {
      if(!idleAt || now-idleAt>=50){if(idleAt)idleSeconds+=Math.min(now-idleAt,100)/1000;idleAt=now;threadPose(0,startZoom);}
      schedule();
    }
  }
  function start(forward,speed=1) {
    previous=0;idleAt=0;rate=forward?speed:-speed;
    state(forward?'opening':'returning');skip.focus({preventScroll:true});
    paint();schedule();
  }
  async function openReady(instant=false) {
    const serial=++request;
    await Promise.allSettled(instant||still()?[photo.decode()]:[photo.decode(),silkImage.decode()]);
    if(signal.aborted||serial!==request)return;
    if(instant||still()){settle(true);return;}
    if(root.dataset.pose!=='cover'&&root.dataset.pose!=='pulling')return;
    measure();start(true);
  }
  function rollback() {
    if(elapsed<1){settle(false);return;}
    start(false,2.1);
  }
  // The hit path follows the painted strand. Adjacent empty embroidery remains ordinary artwork.
  stage.addEventListener('pointerdown',event=>{
    if(root.dataset.pose!=='cover'||drag||!event.isPrimary||event.button!==0)return;
    const onButton=open.contains(event.target),onCord=event.target===hitPath;
    if(!onButton&&!onCord)return;
    const bounds=stage.getBoundingClientRect(),at=pin(startZoom);
    const found=findThreadGrip(width,height,at,idleSeconds,event.clientX-bounds.left,event.clientY-bounds.top,22);
    if(onCord&&!found)return;
    const grip=found||getThreadGrip(width,height,at,idleSeconds);
    suppressClick=false;released=null;
    const capture=onButton?open:hitPath;
    drag={id:event.pointerId,capture,x:event.clientX,y:event.clientY,dx:0,dy:0,index:grip.index,homeX:grip.x,homeY:grip.y,moved:false};
    root.setAttribute('data-grasp','');
    capture.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    drag.dx=event.clientX-drag.x;drag.dy=event.clientY-drag.y;
    const distance=Math.hypot(drag.dx,drag.dy);
    if(!drag.moved&&distance<5)return;
    if(!drag.moved){drag.moved=true;state('pulling');}
    const travel=Math.min(width*.36,height*.23,160);
    elapsed=duration*.36*clamp(distance/travel);
    if(!still())paint();
  });
  function release(event,cancel=false) {
    if(!drag||event.pointerId!==drag.id)return;
    const hand=drag;drag=null;
    delete root.dataset.grasp;
    if(hand.capture.hasPointerCapture(event.pointerId))hand.capture.releasePointerCapture(event.pointerId);
    suppressClick=true;
    if(!hand.moved) {
      if(cancel){paint();schedule();}else openReady(still());
      return;
    }
    released={...hand,age:0};
    if(cancel||elapsed<duration*.092) {
      if(still())settle(false);else rollback();
    } else openReady(still());
  }
  stage.addEventListener('pointerup',event=>release(event));
  stage.addEventListener('pointercancel',event=>release(event,true));
  stage.addEventListener('lostpointercapture',event=>release(event,true));
  open.addEventListener('click',event=>{
    if(event.detail>0&&suppressClick){suppressClick=false;return;}
    if(root.dataset.pose==='cover')openReady();
  });
  skip.addEventListener('click',()=>{drag=null;released=null;delete root.dataset.grasp;openReady(true);});
  replay.addEventListener('click',()=>{
    if(root.dataset.pose!=='portrait')return;
    ++request;
    if(still()){settle(false);return;}
    state('returning');measure();start(false,1.55);
  });
  function layout(){
    if(signal.aborted||layoutFrame)return;
    layoutFrame=requestAnimationFrame(()=>{layoutFrame=0;measure();paint();});
  }
  silkImage.addEventListener('load',layout);
  photo.addEventListener('load',layout);
  const resize=new ResizeObserver(layout);
  resize.observe(stage);
  const observer=new MutationObserver(layout);
  for (const image of [silkImage,photo]) {
    observer.observe(image,{attributes:true,attributeFilter:['style','src','data-ea-custom-image']});
  }
  wide.addEventListener('change',layout,{signal});
  document.fonts?.ready.then(layout);
  reduced.addEventListener('change',()=>{
    layout();
    if(still()&&(rate||drag)){settle(rate>0||!!drag);return;}
    if(!still()&&root.dataset.pose==='cover')schedule();
  },{signal});
  document.addEventListener('visibilitychange',()=>{
    root.toggleAttribute('data-rest',document.hidden);
    cancelAnimationFrame(raf);raf=0;previous=0;idleAt=0;
    if(!document.hidden)schedule();
  },{signal});
  const target=demo && document.getElementById(location.hash.slice(1));
  const deepLink=target && target.closest('#pf-story') && !target.closest('[hidden]');
  const arrived=card||params.has('skipIntro')||params.has('staticPreview')||!enabled('opening')||
    (published && reduced.matches)||!!deepLink;
  if (!arrived) state('cover');
  settle(arrived,false);
  root.setAttribute('data-ready','');
  const queued=root.dataset.pending;delete root.dataset.pending;
  if(queued&&!arrived)openReady(queued==='pk-skip');

  return {
    isArrived: () => root.dataset.pose==='portrait',
    finish() {
      ++request;
      if (root.dataset.pose!=='portrait') settle(true,false);
    },
    replay() {
      ++request;
      window.scrollTo({top:0,behavior:'instant'});
      if (root.dataset.pose!=='cover') settle(false,false);
      layout();
    },
    destroy() {
      ++request;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(layoutFrame);
      resize.disconnect();
      observer.disconnect();
      material?.destroy();
      $('.pk-thread').width=1;
      delete root.dataset.grasp;
      delete root.dataset.rest;
    }
  };
}
