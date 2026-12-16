window.startAangan = function(config,context) {
  'use strict';
  const $=s=>document.querySelector(s);
  const stage=$('#aangan'),letter=$('#letter'),courtyard=$('#courtyard');
  const flap=$('#flap'),pocket=$('#pocket'),left=$('.wing.left'),right=$('.wing.right');
  const pull=$('#pull'),skip=$('#skip'),replay=$('#replay'),theatre=$('#theatre');
  const hint=$('.direction'), type=$('.inscription'), names=$('#names');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const {signal,enabled,card,params:query}=context;
  const byId=id=>document.getElementById(id);
  const noCover=!enabled('opening')||card;
  const each=(selector,worker)=>stage.querySelectorAll(selector).forEach(worker);
  function fill(config) {
    const {couple, invite, venue} = config;
    const pair = [couple.bride,couple.groom].filter(Boolean);
    const date = enabled('date') ? window.WeddingKeepsakeModel.formatDay(couple.date,{day:'numeric',month:'long',year:'numeric'}) : '';
    stage.toggleAttribute('data-script',/[\u0900-\u097f]/.test(pair.join('')));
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
  const constrained=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4;
  const silk=window.aanganSilk(pull,constrained), petals=window.aanganPetals($('#confetti'),constrained);
  const paper=window.aanganTheatre(stage);
  const titles=[...$('.blessing').children];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=(start,end,value)=>(1-Math.cos(Math.PI*clamp((value-start)/(end-start))))*.5;
  const state=()=>stage.dataset.scene;
  const scene=key=>{if(state()!==key)stage.dataset.scene=key};
  const loosen=1120, duration=8110;
  let ms=0, time=0, previous=0, request=0, drag=null, rewind=null;
  let ready=false, visible=true, waitForArt=null, bend=0, dragDirty=false;
  const lettering=[...stage.querySelectorAll('#pair,#names,.details,.label,.direction')];
  let previousPose=-1,slowFrames=0,light=false;
  function fit(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w)return;
    names.classList.remove('stacked');
    for(const el of lettering)el.style.removeProperty('font-size');
    if(names.scrollWidth>w*1.45)names.classList.add('stacked');
    const sizes=lettering.map(el=>{
      if(!el.getClientRects().length)return;
      const available=w*(el===names ? .84 : el===hint ? .54 : .77);
      const width=Math.max(el.offsetWidth,el.scrollWidth);
      const maxHeight=el===names?h*.17:Infinity;
      const scale=Math.min(1,available/(width||1),maxHeight/(el.offsetHeight||1));
      if(scale<1)return parseFloat(getComputedStyle(el).fontSize)*scale;
    });
    sizes.forEach((value,i)=>{if(value)lettering[i].style.fontSize=value+'px'});
  }

  function envelope(){
    const lift=ease(0,loosen,ms);
    const peel=ease(780,2320,ms);
    const release=ease(1280,3510,ms);
    const lower=ease(1540,3550,ms);
    const angle=104*release;
    const openLeft=ease(1850,3960,ms), openRight=ease(2050,4180,ms);
    hint.style.opacity=1-ease(0,485,ms);
    type.style.opacity=1-ease(1010,2440,ms);
    // The seal releases before the lace moves. Each sheet turns at the
    // corresponding edge of the envelope and carries its own contact shadow.
    pull.style.transform='translate3d('+(-6*peel)+'cqw,'+(lift*10+56*peel)+'cqh,'+(6*lift)+'cqw) rotateX('+(-32*peel)+'deg) rotateZ('+(6*lift-22*peel)+'deg)';
    pull.style.visibility=ms>=2320?'hidden':'visible';
    flap.style.transform='rotateX('+(angle+lift*(1-release)*4.2)+'deg)';
    pocket.style.transform='rotateX('+(-lower*104)+'deg)';
    left.style.transform='rotateY('+(-102*openLeft)+'deg)';
    right.style.transform='rotateY('+(102*openRight)+'deg)';
    // Keep contact shadows on slower devices without re-blurring the sheets every frame.
    if(!constrained&&!light){
      flap.style.filter='drop-shadow(.6cqw '+(1.2+release*6)+'cqw '+(1.2+release*5)+'cqw #66381459) brightness('+(1+Math.sin(Math.PI*release)*.11)+')';
      pocket.style.filter='drop-shadow(0 -'+(.3+lower*4)+'cqw '+(.65+lower*4)+'cqw #61311d61)';
      left.style.filter='drop-shadow('+(1+openLeft*5)+'cqw 0 3cqw #56291663)';
      right.style.filter='drop-shadow(-'+(1+openRight*5)+'cqw 0 3cqw #56291663)';
    }
  }
  function pose(){
    dragDirty=false;
    if(!letter.hidden&&(ms<=4180||previousPose<4180))envelope();
    if(ms<=6670||previousPose<6670)paper(ms);
    const needsTitles=ms>=6110||previousPose>=6110||previousPose<0;
    previousPose=ms;
    if(!needsTitles)return;
    for (let i=0;i<titles.length;i++) {
      const q=ease([6110,6570,7240][i],[6990,7610,duration][i],ms);
      titles[i].style.opacity=q;
      titles[i].style.transform='translateY('+((1-q)*7)+'px)';
      titles[i].style.filter=q>0&&q<1 ? 'blur('+((1-q)*5)+'px)':'none';
    }
  }
  function idle(){
    if(document.hidden||!visible||reduced.matches){
      silk.release();
      petals.release();
      return;
    }
    if(ms<2320){
      // naturalWidth can be non-zero before Firefox can draw the fringe.
      // Keep the full image visible until the opening artwork has decoded.
      const kick=ms>loosen ? .32*Math.sin((ms-loosen)/425):0;
      if(ready)silk.draw(time,bend-kick,clamp(ms/loosen));
    }else silk.release();
    petals.draw(time,ms);
  }
  function finish(open,focus=true){
    drag=rewind=waitForArt=null;
    bend=0;
    ms=open?duration:0;
    scene(open?'open':'sealed');
    letter.hidden=theatre.hidden=open;
    courtyard.inert=!open;
    courtyard.setAttribute('aria-hidden',String(!open));
    skip.hidden=open;
    replay.hidden=!open||noCover;
    pull.disabled=open;
    fit();pose();idle();
    if(focus){
      const focusTarget=()=>{if(!signal.aborted&&letter.hidden===open)(open?names:pull).focus({preventScroll:true})};
      focusTarget();
      requestAnimationFrame(focusTarget);
    }
    wake();
  }
  function frame(now){
    request=0;
    if(document.hidden||!visible)return;
    const elapsed=previous?now-previous:0;
    // Some software renderers repeatedly repaint every blurred paper layer.
    // Drop the expensive filters only after sustained stalls, and prevent a
    // long frame from stretching the opening into a minute-long wait.
    if(!light){
      slowFrames=elapsed>105?slowFrames+1:0;
      if(slowFrames>=2&&state()==='opening'){
        light=true;
        stage.setAttribute('data-light','');
      }
    }
    const delta=Math.min(light?200:85,elapsed);
    previous=now;
    time+=delta*.001;
    if(rewind){
      rewind.elapsed+=delta;
      const rest=1-ease(0,530,rewind.elapsed);
      ms=rewind.ms*rest;
      bend=rewind.bend*rest;
      if(!rest)return finish(false,false);
      pose();
    }else if(state()==='opening'){
      ms=Math.min(duration,ms+delta);
      bend*=Math.exp(-delta/195);
      if(ms>=duration)return finish(true);
      pose();
    }else if(dragDirty)pose();
    idle();
    wake();
  }
  function wake(){
    if(!signal.aborted&&!request&&!document.hidden&&visible&&!reduced.matches)request=requestAnimationFrame(frame);
  }
  function activity(){
    const pause=document.hidden||!visible;
    stage.toggleAttribute('data-paused',pause);
    if(pause){cancelAnimationFrame(request);request=previous=0;idle()}
    else wake();
  }
  function open(jump=false){
    if(state()==='open')return;
    drag=rewind=null;
    if(!ready){waitForArt=jump||waitForArt===true;return}
    if(jump||reduced.matches){finish(true);return}
    if(state()==='opening')return;
    scene('opening');
    wake();
  }
  pull.addEventListener('pointerdown',e=>{
    if(state()!=='sealed'||!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0,moved:false};
    pull.setPointerCapture(e.pointerId);
  });
  pull.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=e.clientX-drag.x;
    drag.travel=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,drag.travel)<4)return;
    drag.moved=true;
    scene('pulling');
    if(reduced.matches)return;
    bend=Math.max(-.36,Math.min(.36,-dx/stage.clientWidth*2.35));
    const distance=clamp(drag.travel/(stage.clientHeight*.125));
    ms=loosen*Math.acos(1-2*distance)/Math.PI;
    dragDirty=true;
  });
  function release(e){
    if(e.pointerId!==drag?.id)return;
    const contact=drag;
    drag=null;
    if(pull.hasPointerCapture(e.pointerId))pull.releasePointerCapture(e.pointerId);
    if(e.type==='pointerup'&&(!contact.moved||contact.travel>=stage.clientWidth*.096))open();
    else if(reduced.matches||!ms)finish(false,false);
    else{
      scene('returning');
      rewind={elapsed:0,ms,bend};
      wake();
    }
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])pull.addEventListener(type,release);
  pull.addEventListener('click',e=>{if(e.detail===0)open()});
  skip.addEventListener('click',()=>open(true));
  replay.addEventListener('click',()=>finish(false));
  reduced.addEventListener('change',()=>{
    if(reduced.matches)finish(state()==='open'||state()==='opening',false);
    else{previous=0;wake()}
  },{signal});
  document.addEventListener('visibilitychange',activity,{signal});
  const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;activity()});
  const size=new ResizeObserver(()=>{
    fit();
    if(!visible||document.hidden||reduced.matches)return;
    if(ms<2320)silk.resize();
    petals.resize();
    idle();
  });
  viewport.observe(stage);
  size.observe(stage);
  document.fonts.ready.then(()=>{if(!signal.aborted)fit()});
  if(noCover||query.has('skipIntro')||query.has('skipGate')) finish(true,false);
  else finish(false,false);
  const book = window.aanganChapters(config,context);
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(request);
    viewport.disconnect();
    size.disconnect();
    silk.release();
    petals.release();
  },{once:true});
  const art=[...stage.querySelectorAll('img')];
  const artwork=Promise.all(art.map(async img=>{
    try {await img.decode()}
    catch {
      // A layer edit may interrupt decoding a replaceable portrait or deity.
      if(!signal.aborted&&!img.closest('#courtyard')&&!img.naturalWidth)$('#error').hidden=false;
    }
  })).then(()=>{
    if(signal.aborted)return;
    ready=true;
    idle();
    if(waitForArt!==null)open(waitForArt);
  });
  // The sealed envelope obscures the arch and garden during the visible artwork check.
  if(!letter.hidden)window.EA_REQUIRE_OPENING_ARTWORK?.(artwork);
  function showSection(key) {
    if(!key)return;
    if(key==='opening'&&!noCover) {
      if(state()!=='sealed')finish(false,false);
      window.scrollTo(0,0);
      return;
    }
    if(state()!=='open')finish(true,false);
    const section=context.model.sections.find(s=>s.id===key);
    const target=section&&byId(section.target);
    book.visit(target&&!target.hidden&&key!=='couple'?target:stage);
  }
  function reveal(node){
    if(!node?.closest)return;
    if(node.closest('#letter')||node.id==='skip')return showSection('opening');
    if(state()!=='open')finish(true,false);
    if(node.closest('#guide')){if(!byId('guide').open)byId('guide').showModal();return}
    book.visit(node.closest('.occasion,.print,.chapter')||stage,node);
  }
  return {showSection,reveal,isInside:()=>letter.hidden};
};
