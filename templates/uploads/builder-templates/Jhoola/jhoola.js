window.startJhoola = function(config,context) {
  'use strict';
  const $ = id => document.getElementById(id);
  const root=$('jhoola'), gate=$('gate'), terrace=$('terrace'), view=$('view');
  const wheel=$('turn'), cue=$('cue'), flower=$('jewel'), skip=$('skip'), replay=$('replay');
  const left=$('left'), right=$('right'), approach=$('approach');
  const markings=[...$('blessing').children], ink=$('ink');
  const plates=[left.firstElementChild,right.firstElementChild];
  const {signal,params,card,inline,enabled,builder}=context;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const still=params.has('staticPreview')||card||inline;
  const quiet=still||context.builder||params.has('silentPreview')||params.has('preview')||config.music?.enabled===false||['off','upload'].includes(config.music?.source);
  const modest=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
  const density=Math.min(devicePixelRatio||1,modest ? 1 : 1.65);
  const terraceArt=window.createJhoolaTerrace(root,density);
  const flowers=window.createJhoolaFlowers(root,density,modest);
  const music=window.createJhoolaMusic();
  const end=7600;
  const clamp=n=>Math.min(1,Math.max(0,n));
  function ease(t,a,b) { const p=clamp((t-a)/(b-a));return p*p*(3-2*p); }
  const motion=()=>!reduced.matches&&!still;
  document.removeEventListener('click',window.earlyJhoolaTap);
  let queued=window.jhoolaTap, ready=false, visible=true;
  let frame=0, stamp=0, drawn=-100, clock=0, time=0, outside=0;
  let hand=null, spring=null, angle=0, from=0;
  const opening=()=>root.dataset.scene==='opening';

  function doors(ms) {
    const t=motion()?clock:0;
    const rock=motion()? 6.2*Math.sin(2.04*t)+1.35*Math.sin(3.93*t):0;
    if(opening()){
      const extra=4.6*Math.sin(Math.PI*ease(ms,630,925));
      angle=from+(112-from)*ease(ms,0,782)+extra;
    }else if(!hand&&!spring) angle=rock;
    flower.style.transform='rotate('+angle+'deg)';
    cue.style.opacity=hand ? 0 : spring ? ease(spring.age,240,520) : 1-ease(ms,0,240);
    if(!ms&&!opening()&&gate.dataset.rest) return;

    // The socket belongs to the right-hand door. Unlock fully before either
    // door leaves the plane of the frame. The sliders clear the centre joint.
    const slide=ease(ms,664,1390);
    plates[0].style.transform='translateX('+(-3.7*slide)+'%)';
    plates[1].style.transform='translateX('+(14*slide)+'%)';
    ink.style.opacity=1-ease(ms,690,1405);
    const push=ease(ms,1270,3880);
    approach.style.transform='scale('+(1+.31*push)+')';
    function openLeaf(leaf,sign,q) {
      leaf.style.transform='translateX('+(-sign*12*q)+'%) rotateY('+(sign*88*q)+'deg)';
      leaf.style.setProperty('--shade',q);
    }
    openLeaf(right,-1,ease(ms,1350,3710));
    openLeaf(left,1,ease(ms,1510,3890));
    if(!ms&&!opening())gate.dataset.rest='true';
    else delete gate.dataset.rest;
  }

  function render() {
    const live=motion();
    if(time<3910) doors(time);
    else if(!gate.hidden)gate.hidden=true;
    flowers.curtain(live?time:end,clock);
    if(time>=700) {
      // Through the threshold, resolve the two depth planes before the ink.
      const q=ease(time,2160,5730);
      view.style.transform=q===1?'none':'scale('+(1.136-.136*q)+')';
      terraceArt.draw(clock-outside,!live);
    }
    if(time>=5110||time===0) {
      for(const [i,row] of markings.entries()){
        const q=ease(time,5110+i*391,6390+i*391);
        row.style.opacity=q;
        row.style.transform=q===1?'none':'translateY('+(1-q)*9+'px)';
      }
    }
    if(live)flowers.breeze(time,clock,angle/112);
    else $('air').getContext('2d')?.clearRect(0,0,$('air').width,$('air').height);
  }

  function size(){
    if(signal.aborted||!ready||!root.clientWidth||!root.clientHeight)return;
    fitNames();
    terraceArt.resize();
    flowers.resize();
    if(motion()&&time<1150) flowers.curtain(0,clock);
    render();
  }
  function settle(open,focus=true){
    hand=spring=null;
    time=open?end:0;
    gate.hidden=open;
    root.dataset.scene=open?'open':'sealed';
    terrace.inert=!open;
    terrace.setAttribute('aria-hidden',String(!open));
    wheel.disabled=false;
    skip.hidden=open;replay.hidden=!open||card||!enabled('opening');
    if(!open) {
      view.style.transform='';
      terraceArt.reset();
      outside=clock;
    }
    if(!open)fitNames();
    render();
    if(focus)(open?$('names'):wheel).focus({preventScroll:true});
    wake();
  }

  function begin(immediate) {
    if(!ready){
      queued=immediate?'skip':'turn';
      root.setAttribute('data-waiting','');
      return;
    }
    if(root.dataset.scene==='open'||card||params.has('staticPreview'))return;
    if(immediate||!motion()){
      music.stop();
      settle(true);
      return;
    }
    if(opening())return;
    if(!quiet)music.start();
    hand=spring=null;
    from=angle;
    time=0;
    root.dataset.scene='opening';
    wheel.disabled=true;
    outside=clock;
    render();
    wake();
  }

  function wake(){
    const active=!signal.aborted&&!document.hidden&&visible;
    root.toggleAttribute('data-rest',!active);
    if(!active||!motion()){
      cancelAnimationFrame(frame); frame=stamp=0;
      music.pause();
      return;
    }
    if(opening())music.resume();
    if(!frame&&ready)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(signal.aborted||document.hidden||!visible||!motion())return;
    const delta=stamp?Math.min(96,now-stamp):0;
    stamp=now;
    clock+=delta/1000;
    if(opening()){
      time+=delta;
      music.tick(time);
      if(time>=end){settle(true);return}
    }else if(spring){
      spring.age+=delta;
      angle=spring.from*(1-ease(spring.age,0,510))+6.2*Math.sin(2.04*clock)*ease(spring.age,0,510);
      if(spring.age>=520)spring=null;
    }
    if(hand||opening()||spring||now-drawn>=(modest?47:31)){
      if(time===end){
        terraceArt.draw(clock-outside,false);
        flowers.breeze(time,clock,0);
      }else render();
      drawn=now;
    }
    frame=requestAnimationFrame(tick);
  }

  // The disc follows the angle about its centre. A finger starting on the ruby
  // can also turn it with a horizontal sweep. Short tests of the lock unwind.
  wheel.addEventListener('pointerdown',e=>{
    if(!ready||still||!e.isPrimary||e.button!==0||opening()||hand||builder&&e.target.closest('[data-hint]'))return;
    const rect=wheel.getBoundingClientRect();
    const cx=rect.x+rect.width/2, cy=rect.y+rect.height/2;
    const dx=e.clientX-cx,dy=e.clientY-cy;
    hand={id:e.pointerId, x:e.clientX, y:e.clientY, cx,cy, travel:0, degrees:0,
      start:angle, last:Math.atan2(dy,dx), ruby:Math.hypot(dx,dy)<rect.width*.18, width:rect.width};
    spring=null;
    wheel.setPointerCapture(e.pointerId);
  });
  wheel.addEventListener('pointermove',e=>{
    if(e.pointerId!==hand?.id)return;
    const dx=e.clientX-hand.x, dy=e.clientY-hand.y;
    hand.travel=Math.max(hand.travel,Math.hypot(dx,dy));
    const phi=Math.atan2(e.clientY-hand.cy,e.clientX-hand.cx);
    const change=phi-hand.last;
    hand.last=phi;
    if(hand.ruby)hand.degrees=dx/hand.width*188;
    else hand.degrees+=Math.atan2(Math.sin(change),Math.cos(change))*180/Math.PI;
    if(motion())angle=hand.start+Math.min(105,Math.max(-12,hand.degrees));
  });
  function release(e){
    if(e.pointerId!==hand?.id)return;
    const open=e.type==='pointerup'&&(hand.travel<9||hand.degrees>=47);
    hand=null;
    if(open)begin(false);
    else if(motion())spring={age:0,from:angle};
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])wheel.addEventListener(type,release);
  wheel.addEventListener('click',e=>{ if(builder&&e.target.closest('[data-hint]'))return; if(!e.detail||!ready||inline)begin(false); });
  // Some touch browsers suppress the compatibility click after a captured turn.
  // Use the actual touch release, keeping ordinary clicks for mouse and keyboard.
  // WebKit can retarget the subsequent mouse click to the newly exposed
  // button. Only a new press (or a keyboard action) may activate that one.
  let consumed=false;
  function action(button,run){
    let touch=null;
    button.addEventListener('pointerdown',e=>{
      if(!e.isPrimary)return;
      consumed=false;
      if(e.pointerType==='touch')touch=e.pointerId;
    });
    button.addEventListener('pointercancel',()=>{touch=null});
    button.addEventListener('pointerup',e=>{
      if(e.pointerId!==touch)return;
      touch=null;
      if(button.contains(document.elementFromPoint(e.clientX,e.clientY))){
        consumed=true;
        run();
      }
    });
    button.addEventListener('click',e=>{
      if(!button.hidden&&(!e.detail||!consumed))run();
    });
  }
  action(skip,()=>begin(true));
  action(replay,()=>{music.stop();settle(false)});
  document.addEventListener('visibilitychange',wake,{signal});
  reduced.addEventListener('change',()=>{
    if(!ready)return;
    if(reduced.matches){music.stop();terraceArt.reset();settle(time>0||opening(),false)}
    else wake();
  },{signal});
  window.addEventListener('pagehide',()=>{music.stop();visible=false;wake()},{signal});
  window.addEventListener('pageshow',()=>{visible=true;wake()},{signal});
  const observe=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});
  observe.observe(root);
  const resize=new ResizeObserver(size);
  resize.observe(root);
  signal.addEventListener('abort',()=>{
    observe.disconnect();resize.disconnect();cancelAnimationFrame(frame);music.stop();
  },{once:true});
  root.toggleAttribute('data-static',still);

  // Measure the actual glyph runs, including Indic marks and script swashes.
  function fitNames(){
    for(const id of ['pair','names']){
      const line=$(id);
      if(!line.offsetWidth)continue;
      line.style.removeProperty('font-size');
      const range=document.createRange();
      const widths=[...line.querySelectorAll('bdi,em')].map(n=>{
        range.selectNodeContents(n);
        return range.getBoundingClientRect().width;
      });
      const [bride,groom]=widths;
      const scale=id==='pair'
        ? line.offsetWidth*.38/Math.max(1,bride,groom)
        : line.offsetWidth/Math.max(1,bride/.44,groom/.49);
      if(scale<1)line.style.fontSize=parseFloat(getComputedStyle(line).fontSize)*scale+'px';
    }
  }
  const {couple,invite}=config;
  const date=enabled('date')&&window.WeddingKeepsakeModel.formatDay(couple.date,
    {day:'numeric',month:'long',year:'numeric'});
  const city=enabled('venue')&&config.venue.city;
  function put(selector,value){
    root.querySelectorAll(selector).forEach(node=>{
      node.textContent=value||'';
      node.hidden=!value;
    });
  }
  put('[data-bride]',couple.bride);
  put('[data-groom]',couple.groom);
  put('[data-and]',couple.bride&&couple.groom?'&':'');
  put('[data-field=invocation]',invite.invocation);
  put('[data-field=coverLabel]',invite.coverLabel);
  put('[data-city]',city);
  put('time',date);
  root.querySelectorAll('time').forEach(node=>{node.dateTime=date?couple.date:''});

  const book=window.jhoolaChapters(config,context);
  let section=null;
  function showSection(id){
    if(!id)return;
    section=id;
    if(!ready)return;
    if(id==='opening' && enabled('opening')){
      if(root.dataset.scene!=='sealed')settle(false,false);
      scrollTo(0,0);
      return;
    }
    if(root.dataset.scene!=='open')settle(true,false);
    const spec=context.model.sections.find(s=>s.id===id);
    const target=spec&&$(spec.target);
    book.visit(target&&!target.hidden&&id!=='couple'?target:root);
  }
  function reveal(node){
    if(!node?.closest)return;
    if(node.closest('#gate,#skip'))return showSection('opening');
    if(!ready)return showSection(context.model.sections.find(s=>s.target===node.closest('.chapter')?.id)?.id||'couple');
    if(root.dataset.scene!=='open')settle(true,false);
    if(node.closest('#guide')){
      if(!$('guide').open)$('guide').showModal();
      return;
    }
    book.visit(node.closest('.occasion,.print,.chapter')||root,node);
  }
  const paintings=[...root.querySelectorAll('img')].map(img=>img.decode().catch(()=>null));
  const art=Promise.all([window.jhoolaCover,...paintings]);
  window.EA_REQUIRE_OPENING_ARTWORK?.(art);
  const fonts=Promise.all(Array.from(document.fonts,font=>font.load().catch(()=>null)));
  const loaded=Promise.all([art,fonts]).then(()=>{
    if(signal.aborted)return;
    root.removeAttribute('data-waiting');
    ready=true;
    size();
    settle(!enabled('opening')||params.has('skipIntro')||params.has('skipGate'),false);
    showSection(section);
    if(queued&&!builder&&!card)begin(queued==='skip');
    delete window.jhoolaTap;
  });
  return {ready:loaded,showSection,reveal,isInside:()=>root.dataset.scene==='open'};
};
