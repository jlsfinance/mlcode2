window.padmaChapters = function(config,context) {
  'use strict';
  const {signal,inline,params,card,builder}=context;
  const $ = s => document.querySelector(s);
  const stage = $('#padma'), book = $('#chapters'), tools = $('.tools');
  const guide = $('#guide'), menu = $('#guide-button'), music = $('#song'), sound = $('#sound');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = n => Math.min(1,Math.max(0,n));
  const set = (el,props) => Object.entries(props).forEach(([k,v])=>el.style.setProperty('--'+k,v));
  const chapters = [...book.querySelectorAll('.chapter:not([hidden])')];
  // A disabled chapter must not leave a hard colour change between its neighbours.
  const endColour={family:'#f5e7cd',date:'#e5efdf',celebrations:'#f9e0d3',keepsakes:'#fff2dc',details:'#f8ead2',venue:'#d9ebe2',reply:'#ffefe2'};
  chapters.forEach((node,i)=>node.style.setProperty('--incoming',endColour[chapters[i-1]?.id]||'#ffefe2'));
  let reading = false, screenFrame = 0, flight = 0;
  history.scrollRestoration = 'manual';

  // Each chapter owns the ornaments around it. Only the visible chapters run.
  chapters.forEach((el,ix)=>{
    const sky=document.createElement('div');
    sky.className='atmosphere';
    sky.setAttribute('aria-hidden','true');
    const bands=Math.max(1,el.querySelectorAll('.occasion,.print').length);
    for(let b=0;b<bands;b++){
      const stem=document.createElement('div');
      stem.className='blossom'+((ix+b)%2?' east-bloom':'');
      set(stem,{y:((b+.075)*100/bands)+'%',phase:-ix*1.75+'s'});
      sky.append(stem);
      for(let n=0;n<10;n++){
        const point=document.createElement('i');
        point.className=n%3?'mote':'flake';
        const edge=(n*13+ix*21)%16;
        set(point,{x:(n%2?99-edge:edge)+'%',y:((b+((n*27+ix*11)%93)/100)*100/bands)+'%',
          size:(5+n%7)+'px',period:(8+n%5*1.34)+'s',phase:-(ix+3*n+b)*1.49+'s'});
        sky.append(point);
      }
    }
    el.prepend(sky);
  });
  // Reuse the opener's articulated koi on the lake pages. A stopped reader
  // still sees the fins move. No clocks or GPU surfaces run on hidden pages.
  const pools=new Map();
  for(const node of chapters){
    if(!['details','venue','farewell'].includes(node.id))continue;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1;
    const ctx=canvas.getContext('2d');
    if(!ctx)continue;
    node.querySelector('.atmosphere').prepend(canvas);
    canvas.className='water-life';
    pools.set(node,{ctx,offset:pools.size*6,visible:false});
  }
  const constrained=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4;
  let swim,waterTime=0,lastWater=0;
  function releaseWater(){
    for(const pool of pools.values()){
      pool.visible=false;
      const {canvas}=pool.ctx;
      if(canvas.width>1)canvas.width=canvas.height=1;
    }
    swim?.release?.();
    swim=null;
    lastWater=0;
  }
  const fish=stage.querySelector('#fish');
  function ripple(now) {
    let visible=false;
    for(const pool of pools.values()){
      if(!pool.visible)continue;
      visible=true;
      if(now-lastWater<40)continue;
      if(!swim&&fish.complete&&fish.naturalWidth)swim=window.padmaKoi?.(fish,constrained);
      const {ctx,offset}=pool;
      const {width:w,height:h}=ctx.canvas;
      ctx.clearRect(0,0,w,h);
      swim?.(ctx,w,h,waterTime+offset);
    }
    if(visible&&now-lastWater>=40){
      waterTime+=Math.min(.1,(now-lastWater)/1000);
      lastWater=now;
    }
    return visible;
  }

  // Titles settle in before the stationery opens. A small nudge while
  // reading must not start the lettering from the beginning again.
  const headingObserver = new IntersectionObserver(entries => {
    for(const {target,intersectionRatio} of entries){
      if(intersectionRatio>=.4) target.classList.add('written');
      else if(!intersectionRatio) target.classList.remove('written');
    }
  },{threshold:[0,.4]});
  book.querySelectorAll('.chapter:not([hidden]) h2').forEach(el=>headingObserver.observe(el));
  for(let i=0;i<21;i++){
    const petal=document.createElement('i');
    set(petal,{x:((i%2?-1:1)*(9+i*13%46))+'cqw',height:(99+(i*19)%59)+'cqw',
      lag:.12+((i*7)%13)*.009,'lift-off':(35+(i*23)%61)+'cqw',
      spin:((i%2?1:-1)*(211+i*15))+'deg',size:(9+i*2%9)+'px'});
    $('.paper-rain').append(petal);
  }

  const items=[...book.querySelectorAll('.chapter:not([hidden]) [data-reveal]')].map(node=>({
    node,anchor:node.querySelector('[data-anchor]')||node,grid:node.querySelector('.moon-grid'),
    event:node.hasAttribute('data-event'),reply:node.classList.contains('reply-folio'),
    duration:Number(node.dataset.reveal),p:-1,goal:0,seen:0,qualified:false,hold:0
  }));
  function render(item,p){
    if(item.p===p)return;
    item.p=p;
    item.node.style.setProperty('--p',p.toFixed(5));
    item.node.dispatchEvent(new CustomEvent('ink',{bubbles:true,detail:p}));
  }
  items.forEach(item=>render(item,(inline || reduced.matches)?1:0));
  const fraction = (box,h) => clamp((Math.min(box.bottom,h)-Math.max(box.top,0))/Math.min(h,box.height||1));
  function measure(){
    if(!reading) return;
    const h=innerHeight;
    const focus=document.activeElement;
    const views=chapters.map(el=>[el,el.getBoundingClientRect()]);
    for (const item of items) {
      const box=item.node.getBoundingClientRect(), anchor=item.anchor.getBoundingClientRect();
      const visible=fraction(box,h), interest=fraction(anchor,h);
      const center=box.top+box.height*.5;
      item.seen=visible;
      item.rank=Math.abs(center-h*.5);
      const active=item.node.contains(focus)&&focus.matches(':focus-visible,input,textarea,select');
      // Long custom letters can span several screens. Do not make guests scroll
      // past the first paragraph to bring a distant signature into view.
      const longPage=box.height>h*1.07;
      let enter=longPage?visible>=.52:interest>=.54 && visible>=.40;
      let leave=visible<.26;
      if(item.grid){
        // A glimpse of the month cannot start a trip that ends off screen.
        const month=fraction(item.grid.getBoundingClientRect(),h);
        enter=month>=.89 && interest>.92;
        leave=month<.29 || interest<.05;
      }else if(item.event){
        enter=visible>=.61 && (longPage||interest>=.31);
        leave=visible<.275;
      }else if(item.reply){
        enter=(interest>.52 || visible>.37 || anchor.bottom<0 && visible>.23);
        leave=visible<.11;
      }
      item.qualified=enter && !flight;
      item.focused=active && visible>0;
      if(!visible || leave && !item.focused) {
        item.goal=0;
        item.hold=0;
      }
    }
    tools.classList.toggle('down',scrollY>66);
    stage.style.setProperty('--cross',clamp(scrollY/95));
    stage.toggleAttribute('data-past',scrollY>=95);
    for(const [node,box] of views){
      const visible=box.top<h&&box.bottom>0;
      const pool=pools.get(node);
      if(pool){
        const canvas=pool.ctx.canvas;
        pool.visible=visible&&!inline&&!reduced.matches;
        if(pool.visible){
          const width=Math.min(constrained?520:720,Math.ceil(box.width*(constrained?1:1.35)));
          const height=Math.min(2*width,Math.ceil(box.height*width/box.width));
          if(canvas.width!==width||canvas.height!==height){
            canvas.width=width;
            canvas.height=height;
          }
        }else if(canvas.width>1)canvas.width=canvas.height=1;
      }
      node.toggleAttribute('data-inview',visible);
      if(visible&&!(inline || reduced.matches)){
        const displacement=((h*.5-box.top-box.height*.5)/(h+box.height))*44;
        node.querySelector('.atmosphere').style.setProperty('--shift',displacement.toFixed(1)+'px');
      }
    }
    if(swim&&![...pools.values()].some(p=>p.visible))releaseWater();
    for(const item of items) {
      item.node.toggleAttribute('data-inview',item.seen>0);
      if((inline || reduced.matches)||item.focused) {
        item.goal=1;
        render(item,1);
      } else if(!item.seen) render(item,0);
      else if(!item.event && item.qualified) item.goal=1;
    }
  }
  // An arriving fold waits for its neighbour's short reading hold, unless
  // the reader has already passed that neighbour. No queued timeouts.
  function admitEvent(){
    const waiting=items.filter(t=>t.event && t.qualified && !t.goal);
    if(!waiting.length)return;
    if(items.some(t=>t.event && t.goal && t.seen>.50 && (t.p<1 || t.hold<620))) return;
    const first=waiting.sort((a,b)=>a.rank-b.rank)[0];
    first.goal=1; first.hold=0;
  }
  let dirty=true, last=0;
  function step(now){
    screenFrame=0;
    if(signal.aborted||!reading||document.hidden||guide.open)return;
    const dt=last?Math.min(95,now-last):0;
    last=now;
    if(dirty){measure();dirty=false}
    if((inline || reduced.matches)){last=0;return}
    admitEvent();
    let running=ripple(now);
    for(const t of items){
      if(!t.seen)continue;
      if(t.goal===1&&t.p===1){
        if(t.event&&t.hold<640){t.hold+=dt;running=true}
      }else if(t.p!==t.goal){
        const duration=t.goal?t.duration:Math.min(1850,t.duration*.49);
        render(t,clamp(t.p+(t.goal?dt:-dt)/duration));
        running=true;
      }
    }
    if(running)screenFrame=requestAnimationFrame(step);
    else last=0;
  }
  function update(){
    dirty=true;
    if(!signal.aborted&&reading&&!document.hidden&&!screenFrame&&!guide.open)screenFrame=requestAnimationFrame(step);
  }
  // Keep the nearest corners inside the screen, including tall custom itineraries.
  const size=new ResizeObserver(entries=>{
    for(const {target,contentRect} of entries)if(target.hasAttribute('data-event')){
      target.style.setProperty('--distance',Math.ceil(contentRect.height*12)+'px');
    }
    update();
  });
  chapters.forEach(chapter=>size.observe(chapter));
  items.filter(t=>t.event).forEach(t=>size.observe(t.node));
  window.addEventListener('resize',update,{signal});
  window.addEventListener('scroll',update,{passive:true,signal});
  document.fonts.ready.then(update);
  book.addEventListener('focusin',update);
  book.addEventListener('focusout',update);
  reduced.addEventListener('change',update,{signal});
  function cancelFlight(){
    if(!flight)return;
    cancelAnimationFrame(flight);flight=0;update();
  }
  function moveTo(el){
    cancelFlight();
    const start=scrollY;
    const to=Math.min(document.documentElement.scrollHeight-innerHeight,Math.max(0,el.getBoundingClientRect().top+start));
    const time=Math.min(1400,630+Math.abs(to-start)*.135);
    const begin=performance.now();
    const move=now=>{
      const t=(inline || reduced.matches)?1:clamp((now-begin)/time);
      scrollTo(0,start+(to-start)*t*t*(3-2*t));
      if(t<1)flight=requestAnimationFrame(move);
      else{
        flight=0;
        el.tabIndex=-1;
        el.focus({preventScroll:true});
        update();
      }
    };
    flight=requestAnimationFrame(move);
  }
  ['wheel','pointerdown','touchstart','keydown'].forEach(type=>window.addEventListener(type,cancelFlight,{passive:true,signal}));
  document.querySelectorAll('#continue:not([hidden]),#guide nav a:not([hidden]),.return-link').forEach(a=>a.addEventListener('click',e=>{
    e.preventDefault();
    if(guide.open)guide.close();
    moveTo($(a.hash));
  }));
  menu.addEventListener('click',()=>guide.showModal());
  guide.addEventListener('click',e=>{
    if(e.target!==guide)return;
    const b=guide.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)guide.close();
  });
  guide.addEventListener('close',()=>{last=0;update()});
  $('#restart').addEventListener('click',()=>{
    guide.close();scrollTo(0,0);$('#replay').click();
  });

  const silent=builder||card||['silentPreview','preview','staticPreview'].some(k=>params.has(k));
  window.EverafterDemoMusic.bindInvitation({
    config, templateId:'padma', audio:music, button:sound, volume:.33, silent, signal,
    onState(playing){
      sound.setAttribute('aria-pressed',String(playing));
      sound.setAttribute('aria-label',playing?'Pause music':'Play music');
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(screenFrame);screenFrame=last=0;releaseWater()}
    else update();
  },{signal});
  function scene(){
    const open=stage.dataset.scene==='open';
    if(open===reading)return;
    reading=open;
    document.documentElement.classList.toggle('reading',open);
    tools.hidden=!open||card;
    book.inert=!open;
    if(!open){
      releaseWater();
      cancelFlight();
      scrollTo(0,0);
      items.forEach(t=>{t.goal=t.hold=0;render(t,(inline || reduced.matches)?1:0)});

    }
    update();
  }
  book.inert = true;
  const observeScene = new MutationObserver(scene);
  observeScene.observe(stage,{attributes:true,attributeFilter:['data-scene']});
  scene();
  signal.addEventListener('abort',()=>{
    releaseWater();
    headingObserver.disconnect();
    observeScene.disconnect();
    size.disconnect();
    cancelAnimationFrame(screenFrame);
    cancelAnimationFrame(flight);
    music.pause();
    if(guide.open)guide.close();
  },{once:true});
  return {visit(target,node){
    if(guide.open)guide.close();
    cancelFlight();
    scene();
    for(const item of items){
      if(target.contains(item.node)||item.node.contains(target)){
        item.goal=1;
        render(item,1);
      }
    }
    const destination=node && node.closest('.chapter') && node.getClientRects().length ? node : target;
    destination.scrollIntoView({block:destination===target?'start':'center',behavior:'instant'});
    update();
  }};
};
