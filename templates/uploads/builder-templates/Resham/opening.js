import {createBow} from './bow.js';
import {createSleeve} from './sleeve.js';
import {createAmbience} from './ambience.js';

export function initEntry({signal, card, inline, params, published, enabled, demo}) {
  const root=document.documentElement, panel=document.querySelector('#rs-panel');
  const stage=document.querySelector('#rs-stage'), art=document.querySelector('#rs-art');
  const pull=document.querySelector('#rs-pull'), hint=document.querySelector('#rs-hint');
  const names=document.querySelector('#rs-names'), front=document.querySelector('.rs-front');
  const skip=document.querySelector('#rs-skip'), replay=document.querySelector('#rs-replay');
  const flowers=document.getElementById('rs-flowers');
  const staticView=card||inline||params.has('staticPreview');
  const still=()=>staticView||reduced.matches;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const bound=value=>Math.max(0,Math.min(1,value));
  const smooth=value=>{const x=bound(value);return x*x*(3-2*x);};
  const untiedAt=3850, peelAt=untiedAt+160, clearAt=peelAt+2950, inkAt=clearAt+310, end=inkAt+1490;
  let bow,film,elapsed=0,rate=0,previous=0,ambient=0,lastIdle=0,raf=0,hand=null;
  let ready=false,skipped=false,rewrapping=false,ignoreClickUntil=0,width=0,height=0;

  function state(value){
    if(root.dataset.stage!==value){
      root.dataset.stage=value;
      if(!skip.hasAttribute('data-ea-custom-text')&&!skip.children.length) {
        if(value==='rewrapping')skip.textContent='Back to the bow';
        else if(skip.textContent==='Back to the bow')skip.textContent='Skip opening';
      }
    }
    const arrived=value==='open';
    root.dataset.entry=arrived?'arrived':'cover';
    names.setAttribute('aria-hidden',String(!arrived));names.inert=!arrived;
  }
  function paint(){
    if(!ready)return;
    const b=bound(elapsed/untiedAt),p=bound((elapsed-peelAt)/(clearAt-peelAt));
    const ink=smooth((elapsed-inkAt)/(end-inkAt));
    panel.dataset.bow=b.toFixed(4);panel.dataset.peel=p.toFixed(4);panel.dataset.ink=ink.toFixed(4);
    bow?.draw(b,ambient,hand?{dx:hand.dx,dy:hand.dy}:undefined);
    film?.draw(smooth(p),ambient);
    front.style.opacity=String(1-smooth((b-.72)/.28));
    const first=smooth(ink/.76),second=smooth((ink-.12)/.77),third=smooth((ink-.30)/.70);
    for(const [node,alpha] of [[names.children[0],first],[names.children[1],second],[names.children[2],third]]){
      node.style.opacity=alpha.toFixed(3);
      node.style.transform='translateY('+((1-alpha)*3).toFixed(2)+'px)';
    }
  }
  function measure(){
    if(!ready||!bow||signal.aborted)return;
    width=panel.clientWidth;height=panel.clientHeight;
    if(!width||!height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    bow.resize(width,height,dpr);film.resize(width,height,dpr);
    const grip=bow.grip();
    panel.style.setProperty('--grip-x',grip.x+'px');panel.style.setProperty('--grip-y',grip.y+'px');
    panel.style.setProperty('--hint-x',Math.max(64,Math.min(width-66,grip.x-13))+'px');
    panel.style.setProperty('--hint-y',Math.min(height-45,grip.y+8)+'px');
    paint();
  }
  function schedule(){if(!signal.aborted&&ready&&!raf&&!document.hidden)raf=requestAnimationFrame(tick);}
  function stop(){cancelAnimationFrame(raf);raf=0;previous=0;rate=0;lastIdle=0;}
  function finish(arrived,focus=true){
    stop();hand=null;rewrapping=false;elapsed=arrived?end:0;
    state(arrived?'open':'wrapped');paint();
    if(focus)(arrived?names:pull).focus({preventScroll:true});
    if(!arrived&&!still())schedule();
  }
  function tick(now){
    raf=0;if(document.hidden)return;
    const dt=previous?Math.min(85,now-previous):0;previous=now;
    ambient+=dt/1000;
    if(rate){
      elapsed=Math.max(0,Math.min(end,elapsed+dt*rate));
      if(elapsed===end&&rate>0){finish(true);return;}
      if(elapsed===0&&rate<0){finish(false);return;}
      if(rate<0)state(rewrapping?'rewrapping':'returning');
      else state(elapsed<peelAt?'untying':elapsed<clearAt?'peeling':'reveal');
      paint();schedule();return;
    }
    if(root.dataset.stage==='wrapped'&&!still()){
      if(now-lastIdle>50){paint();lastIdle=now;}
      schedule();
    }
  }
  function open(){
    if(!ready||rate>0||root.dataset.stage==='open')return;
    if(still()){finish(true);return;}
    hand=null;rate=1;previous=0;state('untying');paint();schedule();
  }
  function resetHand(){
    if(!hand)return;
    const id=hand.id;hand=null;
    if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
  }
  function pointerDown(e){
    if(!ready||root.dataset.stage!=='wrapped'||!e.isPrimary||e.button!==0||!e.target.closest('#rs-pull,#rs-knot,#rs-hint'))return;
    e.preventDefault();
    hand={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,moved:false};
    stage.setPointerCapture(e.pointerId);
  }
  function pointerMove(e){
    if(!hand||hand.id!==e.pointerId)return;
    const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
    hand.dx=dx;hand.dy=dy;
    const distance=Math.hypot(dx,dy);
    if(!hand.moved&&distance<4)return;
    hand.moved=true;state('dragging');
    const pullDistance=Math.max(0,dx*.56+dy*.84);
    elapsed=untiedAt*.40*bound(pullDistance/Math.max(70,Math.min(width*.31,140)));
    if(!still())paint();
  }
  function pointerEnd(e,cancelled=false){
    if(!hand||hand.id!==e.pointerId)return;
    const h=hand;resetHand();ignoreClickUntil=performance.now()+430;
    if(cancelled||(h.moved&&h.dx*.56+h.dy*.84<Math.max(21,Math.min(width*.068,34)))){
      if(still()||elapsed<10){finish(false,false);return;}
      rate=-Math.max(1.6,elapsed/570);previous=0;state('returning');schedule();return;
    }
    open();
  }
  stage.addEventListener('pointerdown',pointerDown);
  stage.addEventListener('pointermove',pointerMove);
  stage.addEventListener('pointerup',e=>pointerEnd(e));
  stage.addEventListener('pointercancel',e=>pointerEnd(e,true));
  stage.addEventListener('lostpointercapture',e=>pointerEnd(e,true));
  for(const button of [pull,hint,document.querySelector('#rs-knot')])button.addEventListener('click',e=>{
    if(e.detail&&performance.now()<ignoreClickUntil)return;
    if(root.dataset.stage==='wrapped'&&ready)open();
  });
  skip.addEventListener('click',()=>{
    skipped=!rewrapping;
    resetHand();
    finish(skipped);
  });
  replay.addEventListener('click',()=>{
    skipped=false;ignoreClickUntil=0;
    if(!ready||still()){finish(false);return;}
    rewrapping=true;rate=-3;previous=0;state('rewrapping');skip.focus({preventScroll:true});schedule();
  });
  document.addEventListener('visibilitychange',()=>{
    root.toggleAttribute('data-rest',document.hidden);previous=0;lastIdle=0;
    if(document.hidden){cancelAnimationFrame(raf);raf=0;}else if(root.dataset.stage!=='open')schedule();
  },{signal});
  reduced.addEventListener('change',()=>{
    if(!ready)return;
    if(still()){if(rate)finish(rate>0);else if(hand){resetHand();finish(false);}else{stop();paint();}}else schedule();
  },{signal});
  function threadRelief(image){
    const canvas=document.createElement('canvas'),w=480,h=Math.max(1,Math.min(1440,Math.round(w*image.naturalHeight/image.naturalWidth)));
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)return;
    ctx.drawImage(image,0,0,w,h);
    const original=ctx.getImageData(0,0,w,h),src=original.data,out=ctx.createImageData(w,h);
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=(y*w+x)*4;
      if(y<h*.42&&x>w*.17&&x<w*.83)continue;
      const lum=(src[i]+src[i+1])*.5;
      const contrast=lum-(src[i-4*w]+src[i-4*w+1]+src[i-4]+src[i-3])*.25;
      out.data[i]=255;out.data[i+1]=255;out.data[i+2]=255;
      out.data[i+3]=Math.min(170,Math.max(0,contrast-3)*4)*bound((lum-85)/85);
    }
    ctx.putImageData(out,0,0);
    const gleam=document.querySelector('#rs-glint');
    gleam.style.maskImage='url("'+canvas.toDataURL()+'")';gleam.setAttribute('data-mask','');
  }
  const gleam=document.getElementById('rs-glint');
  let idle=0, refreshFrame=0, ambience, resize, crop;
  function refreshArtwork() {
    if(signal.aborted || !ready || refreshFrame)return;
    refreshFrame=requestAnimationFrame(()=>{
      refreshFrame=0;
      if(signal.aborted)return;
      film?.refresh();
      gleam.style.maskPosition=art.style.objectPosition;
      paint();
    });
  }
  function light(){
    if(signal.aborted || still() || !art.naturalWidth)return;
    cancelLight();
    gleam.removeAttribute('data-mask');
    gleam.style.maskImage='';
    const render=()=>{
      idle=0;
      if(signal.aborted || !art.naturalWidth)return;
      try {threadRelief(art);}
      catch(error){
        if(error.name!=='SecurityError')throw error;
        // Uploaded artwork may be drawable without granting pixel access.
        // Keep the sweep away from the text and soften it over the picture.
        gleam.style.maskImage='linear-gradient(transparent 38%,rgba(0,0,0,.11))';
        gleam.setAttribute('data-mask','');
      }
    };
    idle=window.requestIdleCallback ? requestIdleCallback(render,{timeout:1800}) : setTimeout(render,350);
  }
  function cancelLight(){
    if(!idle)return;
    if(window.cancelIdleCallback)cancelIdleCallback(idle);else clearTimeout(idle);
    idle=0;
  }
  function stageReady(){
    root.setAttribute('data-ready','');
    document.dispatchEvent(new Event('resham:ready'));
  }
  async function load(){
    const photo=src=>{const i=new Image();i.src=src;return i;};
    const ribbon=photo('assets/bow.webp'), sleeve=photo('assets/sleeve-creases.webp');
    try{
      await Promise.all([ribbon.decode(),sleeve.decode(),art.decode().catch(()=>{}),flowers.decode().catch(()=>{})]);
      if(signal.aborted)return;
      // A layer override may switch the responsive portrait during initial decode.
      if(!art.complete)await art.decode().catch(()=>{});
      if(signal.aborted)return;
      bow=createBow(document.querySelector('#rs-bow'),ribbon);
      film=createSleeve(document.querySelector('#rs-film'),sleeve,art,flowers);
      ready=true;
      measure();
      resize=new ResizeObserver(measure);
      resize.observe(panel);
      window.addEventListener('resize',measure,{passive:true,signal});
      finish(skipped,false);
      crop=new MutationObserver(refreshArtwork);
      crop.observe(art,{attributes:true,attributeFilter:['style']});
      flowers.addEventListener('load',refreshArtwork,{signal});
      art.addEventListener('load',refreshArtwork,{signal});
      gleam.style.maskPosition=art.style.objectPosition;
    }catch{
      if(signal.aborted)return;
      // Keep the invitation accessible if a device cannot initialise the canvas.
      ready=true;
      finish(true,false);
      replay.hidden=true;
      document.getElementById('rs-start-over').hidden=true;
    }
    if(signal.aborted)return;
    const waiting=root.dataset.waiting;delete root.dataset.waiting;
    stageReady();
    if(waiting==='rs-skip')finish(true);
    else if(waiting&&!skipped)open();
  }

  const target=demo && document.getElementById(location.hash.slice(1));
  const deepLink=target && target.closest('#rs-story') && !target.closest('[hidden]');
  skipped=card||!enabled('opening')||params.has('skipIntro')||params.has('staticPreview')||
    (published&&reduced.matches)||!!deepLink;
  state(skipped?'open':'wrapped');
  if(!staticView){
    art.addEventListener('load',light,{signal});
    light();
    ambience=createAmbience({stage,panel,art});
  }
  if(card||!enabled('opening')){
    ready=true;
    finish(true,false);
    stageReady();
  }else load();
  return {
    isArrived:()=>root.dataset.stage==='open',
    finish(){
      skipped=true;
      delete root.dataset.waiting;
      if(root.dataset.stage!=='open')finish(true,false);
    },
    replay(){
      skipped=false;
      window.scrollTo({top:0,behavior:'instant'});
      finish(false,false);
    },
    destroy(){
      resetHand();
      stop();
      cancelLight();
      cancelAnimationFrame(refreshFrame);
      resize?.disconnect();
      crop?.disconnect();
      ambience?.();
      bow?.dispose();
      film?.dispose();
      document.getElementById('rs-bow').width=1;
      root.removeAttribute('data-rest');
    }
  };
}
