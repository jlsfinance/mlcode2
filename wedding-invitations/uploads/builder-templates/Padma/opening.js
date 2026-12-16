window.startPadma = function(config,context) {
  'use strict';
  const $=s=>document.querySelector(s);
  const stage=$('#padma'), pond=$('#pond'), lake=$('#lake');
  const button=$('#lotus'), skip=$('#skip'), replay=$('#replay');
  const locket=$('#locket'), glints=$('#light'), names=$('#names');
  const lines=[...$('.blessing').children];
  const {signal,enabled,card,params:query}=context;
  const byId=id=>document.getElementById(id);
  const noCover=!enabled('opening')||card;
  const each=(selector,worker)=>stage.querySelectorAll(selector).forEach(worker);
  function fill(config) {
    const {couple, invite, venue} = config;
    const pair = [couple.bride,couple.groom].filter(Boolean);
    const date = enabled('date') ? window.WeddingKeepsakeModel.formatDay(couple.date,{day:'numeric',month:'long',year:'numeric'}) : '';
    stage.toggleAttribute('data-devanagari',/[\u0900-\u097f]/.test(pair.join('')));
    const print = (selector, text) => each(selector,n => {
      n.textContent = text || '';
      n.hidden = !text;
    });
    print('[data-bride]',couple.bride);
    print('[data-groom]',couple.groom);
    print('[data-and]',pair.length === 2 ? '&' : '');
    print('[data-invocation]',invite.invocation);
    print('[data-heading]',invite.coverLabel);
    print('time',date);
    print('[data-city]',enabled('venue') ? venue.city : '');
    each('time',n => {if(date)n.dateTime=couple.date;else n.removeAttribute('datetime')});
    each('.details i',n => n.hidden = !date || !enabled('venue') || !venue.city);
    each('#pair',n => n.classList.toggle('single',pair.length<2));

  }
  fill(config);
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=(a,b,n)=>(1-Math.cos(Math.PI*clamp((n-a)/(b-a))))*.5;
  const constrained=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4;
  const flower=window.padmaLotus(stage,ease), art=window.padmaLake(stage,constrained);
  const lettering=[...stage.querySelectorAll('#pair,#names,.details,.dedication')];
  const duration=7870;
  const scene=()=>stage.dataset.scene;
  let ms=0,t=0,hit=-1,drag=null,rewind=null,ready=false,queued=null;
  let frameId=0,last=0,active=true,point=null,slowFrames=0;
  function fit(){
    const w=stage.clientWidth;
    if(!w)return;
    flower.size();
    art.resize();
    names.classList.remove('stacked');
    for(const node of lettering)node.style.removeProperty('font-size');
    if(names.scrollWidth>w*1.35)names.classList.add('stacked');
    const sizes=lettering.map(node=>{
      if(!node.getClientRects().length)return;
      const max=w*(node===names ? .773 : node.id==='pair' ? .7 : .803);
      const scale=Math.min(1,max/Math.max(1,node.offsetWidth,node.scrollWidth),
        node===names?stage.clientHeight*.158/(node.offsetHeight||1):1);
      if(scale<1)return parseFloat(getComputedStyle(node).fontSize)*scale;
    });
    sizes.forEach((size,i)=>{if(size)lettering[i].style.fontSize=size+'px'});
  }
  function paint(){
    if(scene()!=='open'||!point)point=flower.pose(t,ms,media.matches);
    if(ready&&active&&!document.hidden&&!media.matches)art.draw(t,ms,hit<0?-1:t-hit,point);
  }
  function titles(){
    for(let i=0;i<lines.length;i++){
      const q=ease([5660,6140,6930][i],[6720,7360,duration][i],ms);
      const style=lines[i].style;
      style.opacity=q;
      style.transform=q===1?'none':'translateY('+((1-q)*9)+'px)';
      style.filter=q>0&&q<1?'blur('+((1-q)*5)+'px)':'none';
    }
  }
  function finish(open,focus=true){
    ms=open?duration:0;
    stage.dataset.scene=open?'open':'sealed';
    pond.hidden=locket.hidden=skip.hidden=glints.hidden=open;
    lake.inert=!open;
    lake.setAttribute('aria-hidden',String(!open));
    replay.hidden=!open||noCover;
    drag=rewind=queued=point=null;
    hit=-1;
    if(media.matches)art.release();
    fit();
    titles();
    paint();
    if(focus){
      const target=open?names:button;
      target.focus({preventScroll:true});
      requestAnimationFrame(()=>{if(!signal.aborted&&pond.hidden===open)target.focus({preventScroll:true})});
    }
    wake();
  }
  function frame(now){
    frameId=0;
    if(!active||document.hidden||media.matches)return;
    // Follow elapsed time on slow renderers. Visibility changes restart the clock.
    const dt=last?Math.min(200,Math.max(0,now-last)):0;
    // Retain the full petal motion and simplify shadow passes on slow renderers.
    if(!stage.hasAttribute('data-light')){
      slowFrames=dt>95?slowFrames+1:0;
      if(slowFrames>=2)stage.setAttribute('data-light','');
    }
    last=now;
    t+=dt*.001;
    if(rewind){
      rewind.age+=dt;
      ms=rewind.start*(1-ease(0,520,rewind.age));
      if(ms===0){finish(false,false);return}
    }else if(scene()==='opening'){
      ms=Math.min(duration,ms+dt);
      if(ms===duration){finish(true);return}
      if(ms>=5660)titles();
    }
    paint();wake();
  }
  function wake(){
    if(!signal.aborted&&!frameId&&!document.hidden&&active&&!media.matches)frameId=requestAnimationFrame(frame);
  }
  function pause(){
    const inactive=!active||document.hidden;
    stage.toggleAttribute('data-paused',inactive);
    if(inactive){cancelAnimationFrame(frameId);frameId=last=0;art.release()}
    else wake();
  }
  function open(skipMotion=false){
    if(scene()==='open')return;
    drag=rewind=null;
    if(!ready){queued=skipMotion||queued===true;return}
    if(skipMotion||media.matches){finish(true);return}
    if(scene()==='opening')return;
    stage.dataset.scene='opening';
    last=performance.now();
    if(hit<0||t-hit>.9)hit=t;
    wake();
  }
  button.addEventListener('pointerdown',e=>{
    if(scene()!=='sealed'||!e.isPrimary||e.button!==0)return;
    button.setPointerCapture(e.pointerId);
    hit=t;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,distance:0,moved:false};
  });
  button.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    drag.distance=drag.y-e.clientY;
    if(!drag.moved&&Math.hypot(drag.x-e.clientX,drag.distance)<5)return;
    drag.moved=true;
    if(scene()!=='lifting')stage.dataset.scene='lifting';
    if(!media.matches){
      const u=clamp(drag.distance/(stage.clientWidth*.24));
      ms=1040*Math.acos(1-2*u)/Math.PI;
      // The existing animation frame samples the latest gesture once.
    }
  });
  function release(e){
    if(drag?.id!==e.pointerId)return;
    const hand=drag;
    drag=null;
    if(button.hasPointerCapture(e.pointerId))button.releasePointerCapture(e.pointerId);
    if(e.type==='pointerup'&&(!hand.moved||hand.distance>=Math.min(48,stage.clientWidth*.102)))open();
    else if(!ms||media.matches)finish(false,false);
    else{
      stage.dataset.scene='returning';
      rewind={start:ms,age:0};
      wake();
    }
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,release);
  button.addEventListener('click',e=>{if(!e.detail)open()});
  skip.addEventListener('click',()=>open(true));
  replay.addEventListener('click',()=>finish(false));
  document.addEventListener('visibilitychange',pause,{signal});
  media.addEventListener('change',()=>{
    if(media.matches)finish(scene()==='open'||scene()==='opening',false);
    else{last=0;wake()}
  },{signal});
  const viewport=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;pause()});
  function resize(){if(!signal.aborted){fit();point=null;paint()}}
  const size=new ResizeObserver(resize);
  viewport.observe(stage);
  size.observe(stage);
  document.fonts.ready.then(resize);
  finish(noCover||query.has('skipIntro')||query.has('skipGate'),false);
  const book=window.padmaChapters(config,context);
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frameId);
    viewport.disconnect();
    size.disconnect();
    art.release();
  },{once:true});
  const required=[...stage.querySelectorAll('img')].filter(img=>img.id!=='fish');
  const textures=['lotus-light','lotus-rose'].map(n=>{
    const image=new Image();
    image.src='assets/'+n+'.webp';
    return image;
  });
  const artwork=Promise.all([...required,...textures].map(img=>img.decode().catch(()=>{
    // Layers can replace a portrait or the prayer symbol during decoding.
    if(!signal.aborted&&!img.naturalWidth&&!img.closest('#lake'))$('#problem').hidden=false;
  }))).then(async()=>{
    await $('#fish').decode().catch(()=>{});
    if(signal.aborted)return;
    ready=true;
    resize();
    if(queued!==null)open(queued);
  });
  // The portrait sits under the closed stone and must decode before lift.
  if(!pond.hidden)window.EA_REQUIRE_OPENING_ARTWORK?.(artwork);
  function showSection(key) {
    if(!key)return;
    if(key==='opening'&&!noCover) {
      if(scene()!=='sealed')finish(false,false);
      window.scrollTo(0,0);
      return;
    }
    if(scene()!=='open')finish(true,false);
    const section=context.model.sections.find(s=>s.id===key);
    const target=section&&byId(section.target);
    book.visit(target&&!target.hidden&&key!=='couple'?target:stage);
  }
  function reveal(node){
    if(!node?.closest)return;
    if(node.closest('#pond')||node.id==='skip')return showSection('opening');
    if(scene()!=='open')finish(true,false);
    if(node.closest('#guide')){if(!byId('guide').open)byId('guide').showModal();return}
    book.visit(node.closest('.occasion,.print,.chapter')||stage,node);
  }
  return {showSection,reveal,isInside:()=>pond.hidden};
};
