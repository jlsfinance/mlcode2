window.startKaleera = function(config,context) {
  'use strict';
  const $=id=>document.getElementById(id);
  const root=$('kaleera'),cover=$('cover'),portrait=$('portrait'),silk=$('silk');
  const sway=$('sway'),skip=$('skip'),replay=$('replay'),hint=$('hint');
  const cloth=$('cloth'), ink=$('letterpress'), vista=$('vista'), border=portrait.querySelector('.flowers');
  const lettering=[...$('blessing').children];
  const {signal,params,card,builder,inline,enabled}=context;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const still=card||inline||params.has('staticPreview');
  const silent=still||builder||config.music?.enabled===false||['off','upload'].includes(config.music?.source)||['silentPreview','builder','preview'].some(k=>params.has(k));
  const motion=()=>!still&&!reduce.matches;
  const modest=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
  const density=Math.min(devicePixelRatio||1,modest?1.1:1.75);
  let compact=modest, slowFrames=0;
  root.toggleAttribute('data-compact',compact);
  const gold=window.createKaleeraPendant(root,density);
  const air=window.createKaleeraRoses(root,density,modest);
  const chimes=window.createKaleeraChimes();
  const length=7240;
  const clamp=t=>Math.max(0,Math.min(1,t));
  function ease(t,a,b){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
  const opening=()=>root.dataset.scene==='opening';
  const inside=()=>root.dataset.scene==='open';
  let frame=0,previous=null,lastDraw=0,time=0,elapsed=0,flight=0,visible=true;
  let ready=false,pendantReady=false,queued=window.earlySwing,hand=null,returning=null;
  let angle=0,trail=0,velocity=0,from=0,dir=1;
  document.removeEventListener('click',window.rememberSwing);
  delete window.earlySwing;

  function jewellery(dt){
    const rest=motion() ? .09*Math.sin(2.73*time)+.026*Math.sin(4.56*time):0;
    const before=angle;
    if(opening()){
      // Follow the direction of release. A larger first swing passes energy
      // into two progressively smaller arcs and the loose fringe.
      const beats=[0,340,950,1510,2110,2740,3320];
      const peaks=[from,dir*.63,-dir*.58,dir*.46,-dir*.35,dir*.205,0];
      let i=0;
      while(i<beats.length-2&&elapsed>beats[i+1])i++;
      angle=peaks[i]+(peaks[i+1]-peaks[i])*ease(elapsed,beats[i],beats[i+1]);
    }else if(hand){
      angle=hand.angle;
    }else if(returning){
      const u=(time-returning.start)/.87;
      angle=rest+(returning.angle-rest)*Math.cos(u*6.2)*(1-ease(u,0,1));
      if(u>=1)returning=null;
    }else angle=rest;
    // Damped angular lag at the pivot of the hanging chains. Substeps
    // keep the movement stable when rendering at a lower frame rate.
    if(!motion()){angle=trail=velocity=0}
    else if(dt>0){
      const count=Math.ceil(dt/.012), step=dt/count;
      const speed=(angle-before)/dt;
      for(let i=0;i<count;i++){
        velocity+=(-91*(trail+.44*angle)-10*velocity-5.3*speed)*step;
        trail=Math.max(-.73,Math.min(.73,trail+velocity*step));
      }
    }
    gold.draw(time,angle,trail,!motion());
    hint.style.opacity=hand?0:returning?ease(time-returning.start,.25,.85):1-ease(elapsed,0,290);
  }
  function paint(dt){
    if(elapsed<3250){
      jewellery(dt);
      ink.style.opacity=1-ease(elapsed,690,1570);
      const push=ease(elapsed,530,3150);
      cloth.style.transform=push?'scale('+(1+.34*push)+')':'none';
    }else cover.hidden=true;
    if(elapsed>=820){
      const camera=1-ease(elapsed,1680,4850);
      vista.style.transform=camera?'scale('+(1+.16*camera)+')':'none';
      border.style.transform=camera?'scale('+(1+.39*camera)+')':'none';
    }
    if(elapsed>=4090||!elapsed){
      lettering.forEach((line,i)=>{
        const p=ease(elapsed,4090+i*405,5550+i*405);
        line.style.opacity=p;
        line.style.transform=p===1?'none':'translateY('+(1-p)*9+'px)';
      });
    }
    air.draw(time,elapsed,dir,motion(),flight);
  }
  function resize(){
    if(signal.aborted||!pendantReady||!root.clientWidth||!root.clientHeight)return;
    fitNames();
    gold.resize(root.clientWidth,root.clientHeight,compact);
    if(!ready){gold.draw(0,0,0,true);return}
    air.resize(root.clientWidth,root.clientHeight,compact);
    paint(0);
  }
  function settle(open,focus=true){
    hand=returning=null;
    angle=trail=velocity=0;
    elapsed=open?length:0;
    if(!open)flight=0;
    root.dataset.scene=open?'open':'sealed';
    cover.hidden=open;
    cover.style.clipPath='';
    portrait.inert=!open;
    portrait.setAttribute('aria-hidden',String(!open));
    skip.hidden=open;replay.hidden=!open||card||!enabled('opening');
    if(!open)fitNames();
    sway.disabled=false;
    paint(0);
    if(focus)(open?$('names'):sway).focus({preventScroll:true});
    wake();
  }
  function begin(immediate,direction=1){
    if(!ready){
      queued=immediate?'skip':'sway';
      document.documentElement.setAttribute('data-waiting','');
      return;
    }
    if(inside()||card||params.has("staticPreview"))return;
    if(immediate||!motion()){
      chimes.stop();
      settle(true);
      return;
    }
    if(opening())return;
    if(!silent)chimes.start();
    from=angle;
    dir=direction;
    hand=returning=null;
    elapsed=flight=0;
    previous=performance.now();
    root.dataset.scene='opening';
    sway.disabled=true;
    wake();
  }
  function tick(now){
    frame=0;
    if(document.hidden||!visible||!motion())return;
    if(!opening()&&!hand&&!returning&&now-lastDraw<(compact?47:30)){
      frame=requestAnimationFrame(tick);return;
    }
    const dt=previous===null?0:Math.max(0,Math.min(.45,(now-previous)/1000));
    previous=lastDraw=now;
    // A software-backed browser can report many cores yet paint slowly.
    // Trade surface resolution for motion and keep the score on time.
    if(!compact){
      slowFrames=dt>.061?slowFrames+1:Math.max(0,slowFrames-1);
      if(slowFrames>=3){
        compact=true;root.setAttribute('data-compact','');resize();
      }
    }
    time+=dt;
    if(opening()){
      elapsed+=1000*dt;
      chimes.tick(elapsed);
      if(elapsed>=length){settle(true);return}
    }
    if(elapsed>=2550)flight+=dt;
    if(inside())air.draw(time,length,dir,true,flight);
    else paint(dt);
    frame=requestAnimationFrame(tick);
  }
  function wake(){
    const active=visible&&!document.hidden&&motion();
    root.toggleAttribute('data-rest',!active);
    if(!active){
      cancelAnimationFrame(frame);frame=0;previous=null;
      chimes.pause();return;
    }
    chimes.resume();
    if(!frame&&ready)frame=requestAnimationFrame(tick);
  }

  sway.addEventListener('pointerdown',event=>{
    if(!ready||still||builder&&event.target.closest("[data-hint]")||!event.isPrimary||event.button!==0||opening()||hand)return;
    returning=null;
    hand={id:event.pointerId,x:event.clientX,y:event.clientY,angle,start:angle,dx:0,travel:0};
    sway.setPointerCapture(event.pointerId);
  });
  sway.addEventListener('pointermove',event=>{
    if(hand?.id!==event.pointerId)return;
    hand.dx=event.clientX-hand.x;
    hand.travel=Math.max(hand.travel,Math.hypot(hand.dx,event.clientY-hand.y));
    hand.angle=Math.max(-.68,Math.min(.68,hand.start+Math.atan2(hand.dx,root.clientHeight*.216)));
  });
  function release(event){
    if(hand?.id!==event.pointerId)return;
    const {dx,travel}=hand;
    hand=null;
    if(event.type==='pointerup'&&(travel<9||Math.abs(dx)>=Math.min(36,root.clientWidth*.093))){
      begin(false,dx<0?-1:1);
    }else if(motion())returning={angle,start:time};
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])sway.addEventListener(type,release);
  sway.addEventListener('click',e=>{if(builder&&e.target.closest('[data-hint]'))return; if(!e.detail||!ready||inline)begin(false)});
  // A new touch is required before a WebKit compatibility click can fire
  // a second action on the surface just revealed by the previous release.
  function action(button,run){
    let finger=null,pressed=false;
    button.addEventListener('pointerdown',e=>{
      pressed=e.isPrimary&&e.button===0;
      if(e.isPrimary&&e.pointerType==='touch')finger=e.pointerId;
    });
    button.addEventListener('pointercancel',()=>{finger=null;pressed=false});
    button.addEventListener('pointerup',e=>{
      if(finger!==e.pointerId)return;
      finger=null;
      pressed=false;
      if(button.contains(document.elementFromPoint(e.clientX,e.clientY))){
        run();
      }
    });
    button.addEventListener('click',e=>{
      const ownPress=pressed;
      pressed=false;
      if(!button.hidden&&(!e.detail||ownPress))run();
    });
  }
  action(skip,()=>begin(true));
  action(replay,()=>{chimes.stop();settle(false)});
  document.addEventListener('visibilitychange',wake,{signal});
  window.addEventListener('pagehide',()=>{visible=false;chimes.stop();wake()},{signal});
  window.addEventListener('pageshow',()=>{visible=true;wake()},{signal});
  const watcher=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});
  const layout=new ResizeObserver(resize);
  watcher.observe(root);
  layout.observe(root);
  signal.addEventListener('abort',()=>{
    watcher.disconnect(); layout.disconnect(); cancelAnimationFrame(frame); chimes.stop();
  },{once:true});
  reduce.addEventListener('change',()=>{
    if(!ready)return;
    if(reduce.matches){chimes.stop();settle(inside()||opening(),false)}
    else wake();
  },{signal});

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
        ? line.offsetWidth*.76/Math.max(1,bride+groom)
        : line.offsetWidth/Math.max(1,bride/.74,groom/.77);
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

  const book=window.kaleeraChapters(config,context);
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
    if(node.closest('#cover,#skip'))return showSection('opening');
    if(!ready)return showSection(context.model.sections.find(s=>s.target===node.closest('.chapter')?.id)?.id||'couple');
    if(root.dataset.scene!=='open')settle(true,false);
    if(node.closest('#guide')){
      if(!$('guide').open)$('guide').showModal();
      return;
    }
    book.visit(node.closest('.occasion,.print,.chapter')||root,node);
  }
  const decode=img=>img.decode().catch(()=>null);
  const goldReady=Promise.all([decode($('chain')),decode($('crown'))]).then(()=>{
    if(signal.aborted)return;
    pendantReady=true;
    resize();
    if($('chain').naturalWidth&&$('crown').naturalWidth)$('pendant').classList.add('ready');
  });
  const art=Promise.all([goldReady,decode(silk).then(()=>{if(silk.naturalWidth)silk.classList.add('ready')}),
    ...['petals','wedding','vine'].map(id=>decode($(id)))]);
  window.EA_REQUIRE_OPENING_ARTWORK?.(art);
  const fonts=Promise.all(Array.from(document.fonts,font=>font.load().catch(()=>null)));
  const loaded=Promise.all([art,fonts]).then(()=>{
    if(signal.aborted)return;
    ready=true;
    resize();
    settle(!enabled('opening')||params.has('skipIntro')||params.has('skipGate'),false);
    document.documentElement.removeAttribute('data-waiting');
    showSection(section);
    if(queued&&!builder&&!card)begin(queued==='skip');
  });
  return {ready:loaded,showSection,reveal,isInside:inside};
};
