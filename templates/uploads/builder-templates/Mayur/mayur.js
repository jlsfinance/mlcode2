window.startMayur = function(config,context) {
  'use strict';
  const {signal,enabled,card,params:query} = context;
  const byId = id => document.getElementById(id);
  const stage = byId('mayur'), folio = byId('folio'), lake = byId('pichola');
  const pin = byId('pin'), skip = byId('skip'), replay = byId('replay');
  const front = stage.querySelector('.case'), camera = lake.querySelector('.camera');
  const leaves = [...front.querySelectorAll('.leaf')];
  const media = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = x => Math.max(0, Math.min(1,x));
  const smooth = x => x*x*(3-2*x);
  const ease = (from,to,x) => smooth(clamp((x-from)/(to-from)));
  const art = window.mayurEvening(stage);
  const each = (selector, worker) => stage.querySelectorAll(selector).forEach(worker);
  const idle = 'sealed', end = 7280, free = 1870;
  let animation = 0, last = 0, ambient = 0, position = 0, hand = null, returning = null;
  let dragDirty = false, visible = true, decoded = false, requested = false, noCover = false, lastPaint = -100;
  const state = () => stage.dataset.scene;
  function scene(next) {
    if (state() !== next) stage.dataset.scene = next;
  }

  leaves[1].replaceChildren(...Array.from(leaves[0].children, el => el.cloneNode(true)));
  const panels = leaves.map(leaf=>({
    leaf,shade:leaf.querySelector('.shade'),edge:leaf.querySelector('.edge')
  }));
  const instructions=front.querySelector('.instructions');
  const inscription=front.querySelector('.inscription');
  const blessing=[...lake.querySelector('.blessing').children];
  const lines=[...stage.querySelectorAll('.pair,#names,.details')];
  function fill(config) {
    const {couple, invite, venue} = config;
    const pair = [couple.bride,couple.groom].filter(Boolean);
    const date = enabled('date') ? window.WeddingKeepsakeModel.formatDay(couple.date,{day:'numeric',month:'long',year:'numeric'}) : '';
    document.title = (pair.join(' & ') || 'Mayur') + ' · EverAfter';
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
    each('.details b',n => n.hidden = !date || !enabled('venue') || !venue.city);
    each('.pair',n => n.classList.toggle('single',pair.length<2));
    noCover = !enabled('opening') || card;
  }
  function fit() {
    const w = stage.clientWidth;
    const names = byId('names');
    names.classList.remove('stacked');
    for(const node of lines)node.style.removeProperty('font-size');
    if (names.offsetWidth > w*1.38) names.classList.add('stacked');
    const sizes=[];
    for(const node of lines){
      const available = w*(node.id === 'names' ? .86 : .79);
      const natural = Math.max(node.offsetWidth,node.scrollWidth);
      if(natural>available) sizes.push([node,parseFloat(getComputedStyle(node).fontSize)*available/natural]);
    }
    for(const [node,size] of sizes)node.style.fontSize=size+'px';
  }

  function paint(t){
    const lift = clamp(t/free);
    const arc = ease(free,3350,t);
    const clear = ease(2700,3340,t);
    const open = ease(2670,5360,t);
    // The finial clears the upper knuckle before the pin tips toward the guest.
    pin.style.transform =
      'translate3d('+(5*arc+53*arc*arc)+'cqw,'+(-23*lift-29*arc+16*arc*arc)+'cqw,0)'+
      ' rotate('+(-12*Math.sin(Math.PI*arc)+42*arc)+'deg) scale('+(1+.06*lift+.4*arc)+')';
    pin.style.opacity = 1-clear;
    front.style.transform = 'scale('+(1+.22*ease(2550,5310,t))+')';
    panels.forEach(({leaf,edge,shade},i)=>{
      const turn = ease(2590+i*245,5010+i*245,t);
      leaf.style.transform = 'rotateY('+((i?1:-1)*turn*104)+'deg)';
      shade.style.opacity = Math.sin(turn*Math.PI)*.68;
      edge.style.transform = 'scaleX('+Math.min(1,.2*Math.tan(1.55*turn))+')';
      leaf.style.visibility = turn>.86?'hidden':'visible';
    });
    instructions.style.opacity=1-ease(0,550,t);
    inscription.style.opacity=1-ease(450,1950,t);
    camera.style.transform = 'scale('+(1+.135*(1-ease(3210,6320,t)))+')';
    camera.style.opacity = .32 + .68*open;
    blessing.forEach((n,i)=>{
      const ink = ease([4920,5340,6190][i],[5930,6720,end][i],t);
      n.style.opacity=ink;
      n.style.transform='translateY('+(1-ink)*7+'px)';
    });
  }

  function settle(open,focus=true) {
    requested=false;
    returning=hand=null;
    dragDirty=false;
    position=open?end:0;
    scene(open?'open':idle);
    folio.hidden=open;
    lake.inert=!open;
    lake.setAttribute('aria-hidden',String(!open));
    skip.hidden=open;
    replay.hidden=!open||noCover;
    pin.disabled=open;
    last=0;
    fit();
    paint(position);
    art.draw(ambient,position);
    if(focus) {
      const focusCurrent = () => {
        if (folio.hidden===open) (open?byId('names'):pin).focus({preventScroll:true});
      };
      focusCurrent();
      // The touch compatibility click can otherwise move focus back to the document.
      if (media.matches && open) requestAnimationFrame(focusCurrent);
    }
    schedule();
  }
  function schedule() {
    if(!signal.aborted && !animation && visible && !document.hidden && !media.matches) animation=requestAnimationFrame(tick);
  }
  function tick(now){
    animation=0;
    if(document.hidden||!visible)return;
    const dt = last?Math.min(100,now-last):0;
    last=now;
    ambient+=dt/1000;
    if(hand&&dragDirty){
      dragDirty=false;
      paint(position);
    } else if (returning) {
      returning.ms+=dt;
      position=returning.start*(1-ease(0,480,returning.ms));
      if(position<=0)return settle(false,false);
      paint(position);
    } else if(state()==='lifting'||state()==='unfolding'){
      position+=dt;
      if(position>=end)return settle(true);
      if(position>2580)scene('unfolding');
      paint(position);
    }
    if (now-lastPaint>31){
      art.draw(ambient,position);
      lastPaint=now;
    }
    schedule();
  }
  function open(){
    if (state()==='open'||pin.disabled||returning)return;
    if(!decoded){requested=true;hand=null;return}
    if(media.matches)return settle(true);
    hand=null;
    pin.disabled=true;
    scene('lifting');
    schedule();
  }
  function retract(){
    if (!position || media.matches) return settle(false,false);
    returning={start:position,ms:0};
    scene('returning');
    schedule();
  }

  pin.addEventListener('pointerdown',e=>{
    if (state()!==idle||hand||requested||!e.isPrimary||e.button!==0)return;
    hand={id:e.pointerId,x:e.clientX,y:e.clientY,pulled:0,moved:false};
    pin.setPointerCapture(e.pointerId);
  });
  pin.addEventListener('pointermove',e=>{
    if(hand?.id!==e.pointerId)return;
    hand.pulled=hand.y-e.clientY;
    if(!hand.moved&&Math.hypot(e.clientX-hand.x,hand.pulled)<5)return;
    hand.moved=true;
    if(media.matches)return;
    position=free*clamp(hand.pulled/(stage.clientWidth*.23));
    scene('pulling');dragDirty=true;
  });
  function release(e){
    if (hand?.id!==e.pointerId)return;
    dragDirty=false;
    const contact=hand;
    hand=null;
    if (pin.hasPointerCapture(e.pointerId))pin.releasePointerCapture(e.pointerId);
    if(e.type!=='pointerup'||(contact.moved&&contact.pulled<stage.clientWidth*.085))retract();
    else open();
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>pin.addEventListener(type,release));
  pin.addEventListener('click',e=>{if(!e.detail)open()});
  skip.addEventListener('click',()=>settle(true));
  replay.addEventListener('click',()=>settle(false));

  function activity(){
    last=0;
    stage.toggleAttribute('data-asleep',document.hidden||!visible);
    cancelAnimationFrame(animation);
    animation=0;
    if(visible&&!document.hidden){
      art.draw(ambient,position);
      schedule();
    }else art.dispose();
  }
  const viewport = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;activity()});
  viewport.observe(stage);
  document.addEventListener('visibilitychange',activity,{signal});
  media.addEventListener('change',()=>{
    if(media.matches)settle(['lifting','unfolding','open'].includes(state()),false);
    activity();
  },{signal});
  function resize(){
    if(signal.aborted)return;
    fit();
    art.resize();
    if(visible&&!document.hidden)art.draw(ambient,position);
  }
  const size=new ResizeObserver(resize);
  size.observe(stage);
  byId('portrait').addEventListener('load',resize,{signal});
  document.fonts.ready.then(resize);

  fill(config);
  if(noCover||query.has('skipIntro')||query.has('skipGate')) settle(true,false);
  else settle(false,false);
  const book = window.mayurChapters(config,context);
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(animation);
    viewport.disconnect();
    size.disconnect();
    art.dispose();
  },{once:true});
  // Swapping a photo in Layers can interrupt an in-flight image decode.
  const artwork=Promise.all([...stage.querySelectorAll('#portrait,#pin img,.embroidery')].map(async img=>{
    try { await img.decode() }
    catch {
      if(img.id==='portrait' || signal.aborted)return;
      byId('unavailable').hidden=false;
    }
  })).then(()=>{
    if(signal.aborted)return;
    decoded=true;
    resize();
    if(requested)open();
  });
  // The closed folio hides the lake from the shared visible-art check.
  // Wait for the same decode that unlocks the pin before dismissing the loader.
  if(!folio.hidden)window.EA_REQUIRE_OPENING_ARTWORK?.(artwork);
  function showSection(key) {
    if(!key)return;
    if(key==='opening'&&!noCover) {
      if(state()!==idle)settle(false,false);
      window.scrollTo(0,0);
      return;
    }
    if(state()!=='open')settle(true,false);
    const section=context.model.sections.find(s=>s.id===key);
    const target=section&&byId(section.target);
    book.visit(target&&!target.hidden&&key!=='couple'?target:stage);
  }
  function reveal(node){
    if(!node?.closest)return;
    if(node.closest('#folio')||node.id==='skip')return showSection('opening');
    if(state()!=='open')settle(true,false);
    if(node.closest('#guide')){if(!byId('guide').open)byId('guide').showModal();return}
    book.visit(node.closest('.occasion,.print,.chapter')||stage,node);
  }
  return {showSection,reveal,isInside:()=>folio.hidden};
};
