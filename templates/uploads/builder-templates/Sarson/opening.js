import {createRoller} from './roller.js';
import {createAir} from './air.js';
import {createTassel} from './tassel.js';

export function initEntry({signal, card, inline, params, published, enabled, builder}) {
  const root=document.documentElement;
  const staticView=card||inline||params.has('staticPreview');
  const stage=document.querySelector('#sa-stage');
  const cover=document.querySelector('#sa-cover'),portrait=document.querySelector('#sa-portrait');
  const pull=document.querySelector('#sa-pull'),hanging=document.querySelector('#sa-hanging');
  const skip=document.querySelector('#sa-skip'),replay=document.querySelector('#sa-replay');
  const names=document.querySelector('#sa-names'),inscription=document.querySelector('#sa-inscription');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const rollEnd=4850, firstInk=rollEnd+250, end=firstInk+1380;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{const v=clamp(x);return v*v*(3-2*v);};
  const travel=t=>.20*clamp(t)+.80*ease(t);
  let roller=null,tassel=null,ready=false,frame=0,last=0,elapsed=0,rate=0,hand=null;
  const still=()=>staticView||reduced.matches;
  let size,crop,disposeAir;
  let skipped=card||!enabled('opening')||params.has('skipIntro')||params.has('staticPreview')||
    (published&&reduced.matches);
  let width=0,height=0,density=1,suppressClick=0;

  function state(s){
    if(stage.dataset.state!==s)stage.dataset.state=s;
    const open=s==='open';
    names.inert=!open;names.setAttribute('aria-hidden',String(!open));
    pull.tabIndex=s==='wrapped'?0:-1;
    root.dataset.entry=open?'arrived':'cover';
    if(!skip.hasAttribute('data-ea-custom-text')&&!skip.children.length) {
      if(s==='rewinding')skip.textContent='Back to the tassel';
      else if(skip.textContent==='Back to the tassel')skip.textContent='Skip opening';
    }
  }
  function paint(){
    const p=travel(elapsed/rollEnd);
    const result=roller?.render({progress:p,time:elapsed/1000,width,height,dpr:density,reduced:reduced.matches});
    if(result)stage.style.setProperty('--edge',result.centerEdge.toFixed(2)+'px');
    stage.dataset.progress=p.toFixed(4);
    hanging.style.opacity=String(1-ease((p-.91)/.09));
    tassel?.update(p,hand?.dx ?? null);
    const coverInk=1-ease(p/.22);
    inscription.style.opacity=String(coverInk);
    inscription.style.transform='translateY('+(-24*(1-coverInk)).toFixed(1)+'px)';
    const ink=clamp((elapsed-firstInk)/(end-firstInk));
    stage.dataset.ink=ink.toFixed(4);
    const letters=[ease(ink/.76),ease((ink-.12)/.77),ease((ink-.30)/.70)];
    [...names.children].forEach((node,i)=>{
      const alpha=letters[i];node.style.opacity=alpha.toFixed(4);
      node.style.transform='translateY('+((1-alpha)*4).toFixed(2)+'px)';
    });
  }
  function layout(){
    if(!ready||signal.aborted)return;
    width=stage.clientWidth;height=stage.clientHeight;density=window.devicePixelRatio||1;
    paint();
  }
  function halt(){cancelAnimationFrame(frame);frame=0;last=0;rate=0;}
  function finish(open,focus=true){
    halt();endHand();elapsed=open?end:0;
    state(open?'open':'wrapped');paint();
    if(focus)(open?names:pull).focus({preventScroll:true});
  }
  function schedule(){
    if(!signal.aborted&&!frame&&rate&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;if(document.hidden)return;
    const dt=last?Math.min(now-last,80):0;last=now;
    elapsed=Math.max(0,Math.min(end,elapsed+dt*rate));
    if(rate>0&&elapsed===end){finish(true);return;}
    if(rate<0&&elapsed===0){finish(false);return;}
    state(rate<0?'rewinding':elapsed<rollEnd?'unrolling':'settling');
    paint();schedule();
  }
  function play(){
    if(!ready||rate>0||stage.dataset.state==='open')return;
    if(still()){finish(true);return;}
    state('unrolling');
    if(document.activeElement===pull)skip.focus({preventScroll:true});
    rate=1;last=0;paint();schedule();
  }
  function rewind(){
    if(!ready)return;
    if(still()||elapsed<6){finish(false);return;}
    state('rewinding');rate=-Math.max(2.2,elapsed/2450);last=0;
    if(document.activeElement===replay)skip.focus({preventScroll:true});
    schedule();
  }
  function timeForDistance(fraction){
    let lo=0,hi=1;
    for(let i=0;i<13;i++){
      const mid=(lo+hi)*.5;
      if(travel(mid)<fraction)lo=mid;else hi=mid;
    }
    return (lo+hi)*.5*rollEnd;
  }
  function endHand(){
    const captured=hand;hand=null;
    if(captured&&stage.hasPointerCapture(captured.id))stage.releasePointerCapture(captured.id);
  }
  stage.addEventListener('pointerdown',e=>{
    // The editor picks a layer on click. Capturing this pointer would retarget it to the stage.
    if(builder && document.querySelector("[data-ea-presentation-in-focus]"))return;
    if(!ready||stage.dataset.state!=='wrapped'||!e.isPrimary||e.button!==0||!e.target.closest('#sa-pull'))return;
    e.preventDefault();hand={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,moved:false};
    tassel?.update(0,0);
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    if(!hand||e.pointerId!==hand.id)return;
    hand.dx=e.clientX-hand.x;hand.dy=e.clientY-hand.y;
    if(!hand.moved&&Math.hypot(hand.dx,hand.dy)<5)return;
    hand.moved=true;state('pulling');
    elapsed=timeForDistance(Math.min(.76,clamp(hand.dy/(height*.57+10))));
    if(!reduced.matches)paint();
  });
  function release(e,cancelled=false){
    if(!hand||e.pointerId!==hand.id)return;
    const h=hand;endHand();suppressClick=performance.now()+450;
    const threshold=Math.max(23,Math.min(height*.057,43));
    if(cancelled||(h.moved&&(h.dy<threshold||h.dy<Math.abs(h.dx)*.48))){
      if(still()||elapsed<12){finish(false,false);return;}
      state('rewinding');rate=-Math.max(1.7,elapsed/530);last=0;schedule();
    }else play();
  }
  stage.addEventListener('pointerup',release);
  stage.addEventListener('pointercancel',e=>release(e,true));
  stage.addEventListener('lostpointercapture',e=>release(e,true));
  pull.addEventListener('click',e=>{if(stage.dataset.state==='wrapped'&&(!e.detail||performance.now()>suppressClick))play();});
  skip.addEventListener('click',()=>{if(ready)finish(stage.dataset.state!=='rewinding');});
  replay.addEventListener('click',rewind);
  reduced.addEventListener('change',()=>{
    if(!ready||!reduced.matches)return;
    if(rate)finish(rate>0);else if(hand)finish(false,false);
  },{signal});
  document.addEventListener('visibilitychange',()=>{
    document.documentElement.toggleAttribute('data-sa-rest',document.hidden);
    last=0;
    if(document.hidden){cancelAnimationFrame(frame);frame=0;if(hand)release({pointerId:hand.id},true);}
    else schedule();
  },{signal});
  function readyForInput(){
    stage.setAttribute('data-ready','');
    const pending=root.dataset.saPending;
    delete root.dataset.saPending;
    document.dispatchEvent(new Event('sarson:ready'));
    if(pending==='sa-skip')finish(true);
    else if(pending==='sa-pull'&&!skipped)play();
  }
  function showPortraitOnly(){
    ready=true;
    finish(true,false);
    replay.hidden=true;
    readyForInput();
  }
  async function start(){
    if(card||!enabled('opening')){showPortraitOnly();return;}
    try{
      // Presentation overrides can switch an art-directed picture while it decodes.
      const images=[cover,portrait,pull.querySelector('img')];
      await Promise.all(images.map(img=>img.decode().catch(()=>{})));
      if(signal.aborted)return;
      await Promise.all(images.filter(img=>!img.complete).map(img=>img.decode().catch(()=>{})));
      if(signal.aborted)return;
      if(!cover.naturalWidth || !portrait.naturalWidth || !images[2].naturalWidth){
        showPortraitOnly();return;
      }
      roller=createRoller(document.querySelector('#sa-roller'),{cover,portrait});
      tassel=createTassel(pull,reduced,staticView);
      ready=true;
      elapsed=skipped?end:0;
      layout();finish(skipped,false);
      size=new ResizeObserver(layout);size.observe(stage);
      crop=new MutationObserver(layout);
      for(const img of [cover,portrait]){
        img.addEventListener('load',layout,{signal});
        crop.observe(img,{attributes:true,attributeFilter:['style']});
      }
      window.addEventListener('resize',layout,{passive:true,signal});
      if(!staticView)disposeAir=createAir({stage,portrait,cover});
    }catch{
      if(signal.aborted)return;
      roller?.dispose();roller=null;
      document.querySelector('#sa-roller').hidden=true;
      showPortraitOnly();return;
    }
    readyForInput();
  }
  state(skipped?'open':'wrapped');
  start();
  return {
    isArrived:()=>stage.dataset.state==='open',
    finish(){
      skipped=true;
      delete root.dataset.saPending;
      if(stage.dataset.state!=='open')finish(true,false);
    },
    replay(){
      skipped=false;
      window.scrollTo({top:0,behavior:'instant'});
      finish(false,false);
    },
    destroy(){
      halt();endHand();
      size?.disconnect();crop?.disconnect();
      disposeAir?.();tassel?.dispose();roller?.dispose();
      document.querySelector('#sa-roller').width=1;
    }
  };
}
