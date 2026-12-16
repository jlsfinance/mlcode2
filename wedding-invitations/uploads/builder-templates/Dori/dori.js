window.startDori = function(config,context) {
  'use strict';
  const {signal,card,inline,params,enabled}=context;
  const $=id=>document.getElementById(id);
  const root=$('dori'), cover=$('trousseau'), pull=$('pull'), hint=$('cue');
  const garden=$('garden'), camera=$('camera'), west=$('west'), east=$('east');
  const title=[...document.querySelector('.blessing').children];
  const skip=$('skip'), replay=$('replay'), ribbons=$('ribbons'), lace=$('veil');
  const air=$('glints'), c=air.getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const modest=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
  const still=params.has('staticPreview')||card||inline;
  const quiet=still||context.builder||params.has('silentPreview')||params.has('preview')||config.music?.enabled===false||['off','upload'].includes(config.music?.source);
  root.toggleAttribute('data-modest',modest);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const phase=(a,b,t)=>clamp((t-a)/(b-a));
  const ease=(a,b,t)=>{const q=phase(a,b,t);return q*q*(3-2*q)};
  const end=8490, tension=815;
  const breeze=window.createDoriGarden($('breeze'));
  document.removeEventListener('click',window.earlyDoriTap);
  let satin, veil, ready=false, queued=window.doriTap ? window.doriTap==='skip' : null, running=false;
  let hand=null, spring=null, lean=0, time=0, clock=0, entered=0;
  let frame=0, last=0, drawn=-100, onScreen=true;

  // A short string of notes follows the two loops, then the lifted hem.
  // Audio is optional and is created only on a deliberate guest gesture.
  let audio,voice;
  const notes=[[60,659],[590,988],[1150,1318],[1960,830.6],[2510,988],
    [3430,493.9],[3780,659],[4100,830.6],[4820,1174.7],[5200,1318.5],[6030,988],[6850,830.6],[7220,659]];
  let note=0;
  function listen(){
    if(quiet||reduce.matches)return;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      audio.resume().catch(()=>{});
      voice=audio.createGain();
      voice.gain.value=.23;
      voice.connect(audio.destination);
      note=0;
    }catch{voice=null}
  }
  function play(freq){
    if(!voice)return;
    const now=audio.currentTime;
    for(const [ratio,volume,life] of [[1,.26,2.45],[2.005,.085,1.15],[3.01,.04,.48],[4.23,.018,.3]]){
      const osc=audio.createOscillator(), envelope=audio.createGain();
      osc.frequency.value=freq*ratio;
      envelope.gain.setValueAtTime(0,now);
      envelope.gain.linearRampToValueAtTime(volume,now+.012);
      envelope.gain.exponentialRampToValueAtTime(.00008,now+life);
      osc.connect(envelope).connect(voice);osc.start();osc.stop(now+life+.02);
    }
  }
  function hush(){
    if(voice)voice.gain.setTargetAtTime(0,audio.currentTime,.025);
    voice=null;
  }

  function size(){
    if(signal.aborted)return;
    if(!cover.hidden)satin?.resize();
    if(!lace.hidden)veil?.resize();
    breeze.resize();
    const d=Math.min(devicePixelRatio||1,modest?1:1.6);
    air.width=Math.round(root.clientWidth*d);air.height=Math.round(root.clientHeight*d);
    for(const row of root.querySelectorAll('.names,.details,.prayer')){
      row.style.scale='';
      if(!row.clientWidth)continue;
      const range=document.createRange();
      range.selectNodeContents(row);
      const width=range.getBoundingClientRect().width;
      if(width>row.clientWidth*.87)row.style.scale=String(row.clientWidth*.87/width);
    }
    if(ready)render();
  }

  const lights=[[.032,.248],[.49,.09],[.404,.087],[.073,.026],[.93,.135],
    [.958,.395],[.87,.944],[.36,.97],[.172,.937],[.115,.718],[.21,.79],[.79,.831],
    [.865,.715],[.991,.23],[.946,.585],[.067,.35],[.64,.82],[.677,.028]];
  const spark=new Path2D('M-1 0Q-.09 -.08 0 -1.3Q.04 -.1 1 0Q.1 .05 0 1.3Q-.04 .1 -1 0');
  const petal=new Path2D('M-1 0Q-.6 -.65 .16 -.66Q1.18 -.57 .92 .26Q.59 .86 -.47 .47Z');
  function glitter(ms,t){
    if(!c)return;
    const w=air.width,h=air.height;
    c.clearRect(0,0,w,h);
    if(reduce.matches||still)return;
    const shine=1-ease(2570,3360,ms);
    if(shine>0){
      lights.forEach(([x,y],i)=>{
        const f=Math.max(0,Math.cos(t*2.4+i*4.18))**15;
        if(f<.018)return;
        c.save();c.translate(x*w,y*h);c.rotate(.18*Math.sin(i+t));c.scale(w*.022*f,w*.022*f);
        c.globalAlpha=f*shine;c.fillStyle='#fffdf3';c.fill(spark);c.restore();
      });
    }
    const blush=['#fff1d7','#f5a8ad','#d9869c','#b16b99'];
    for(let i=0;i<31;i++){
      const flung=i>12;
      const q=flung?phase(1890+(i%5)*123,4610+(i%4)*156,ms):(i*.619+t/(11+i%6))%1;
      if(q<=0||q>=1)continue;
      const side=i%2?-1:1;
      const x=.5+side*(flung?q*(.46+.13*Math.cos(i)):.32+.143*Math.sin(i*9+q*6.1));
      const y=flung?.58-q*(1.1+.13*(i%6))+q*q*1.47:q*1.12-.05;
      const r=w*(.009+.003*(i%5));
      c.save();c.translate(x*w,y*h);c.rotate(q*14+i);c.scale(r,r*Math.cos(q*16+i));
      c.globalAlpha=Math.sin(Math.PI*q)*.74*(1-ease(3900,4930,ms));c.fillStyle=blush[i%4];
      c.fill(petal);c.restore();
    }
  }

  function render(){
    const t=time;
    if(!cover.hidden){
      const clear=t>=3660;
      if(satin){
        ribbons.hidden=clear;
        if(!clear)satin.draw(t,clock,lean);
      }else{
        $('silhouette').style.transform='translateY(-50%) translateY('+ease(100,3320,t)*70+'cqh)';
      }
      hint.style.opacity=1-ease(0,380,t);
      $('ink').style.opacity=1-ease(1920,3310,t);
      const l=ease(3100,5020,t), r=ease(3340,5240,t);
      for(const [leaf,q,sign] of [[west,l,-1],[east,r,1]]){
        leaf.style.transform='translateX('+sign*q*13+'%) rotateY('+sign*q*97+'deg)';
        leaf.style.setProperty('--depth',Math.sin(Math.PI*q));
      }
      glitter(t,clock);
      if(t>=5250)cover.hidden=true;
    }
    if(t>=2870 && t<7350){
      if(lace.hidden){root.toggleAttribute("data-revealing",true);lace.hidden=false;veil?.resize()}
      veil?.draw(phase(4640,7350,t),clock);
    }else if(!lace.hidden){veil?.clear();lace.hidden=true}
    if(t>=2830){
      const k=1+.125*(1-ease(3850,7340,t));
      camera.style.transform=k===1?'none':'scale('+k+')';
      if(!reduce.matches&&!still)breeze.draw(clock-entered,ease(4030,6330,t));
    }
    if(t>=6600||t===0){
      for(const [i,line] of title.entries()){
        const p=ease(6670+i*295,7580+i*303,t);
        line.style.opacity=p;line.style.transform=p===1?'none':'translateY('+(1-p)*8+'px)';
      }
    }
  }
  function finish(open,focus=true){
    hand=spring=null;lean=0;running=false;time=open?end:0;
    if(!open){
      hush();
      camera.style.transform='';
      breeze.clear();
      entered=clock;
    }
    root.removeAttribute("data-revealing");
    cover.hidden=open;
    garden.inert=!open;
    garden.setAttribute('aria-hidden',String(!open));
    root.dataset.scene=open?'open':'sealed';
    skip.hidden=open;replay.hidden=!open||!enabled('opening')||card;
    pull.disabled=false;
    if(!open){ribbons.hidden=false;size()}
    else render();
    if(focus)(open?$('names'):pull).focus({preventScroll:true});
    wake();
  }
  function begin(immediate){
    if(card||params.has('staticPreview')||root.dataset.scene==='open')return;
    if(!ready){queued=immediate;root.toggleAttribute('data-waiting',true);return}
    if(immediate||reduce.matches||inline){
      hush();entered=clock;finish(true);return;
    }
    if(running)return;
    listen();
    hand=spring=null;
    running=true;
    root.dataset.scene='opening';
    entered=clock+5.9-time/1000;
    pull.disabled=true;
    wake();
  }
  function tick(now){
    frame=0;
    if(signal.aborted||document.hidden||!onScreen||!ready)return;
    const delta=last?Math.min(145,now-last):0;
    last=now;clock+=delta*.001;
    if(running){
      time+=delta;
      lean*=Math.exp(-delta/175);
      while(note<notes.length&&time>=notes[note][0]){
        if(time-notes[note][0]<115)play(notes[note][1]);
        note++;
      }
      if(time>=end){finish(true,false);$('names').focus({preventScroll:true});return}
    }else if(spring){
      spring.age+=delta;
      const left=1-ease(0,420,spring.age);
      time=spring.start*left;lean=spring.lean*left;
      if(!left)spring=null;
    }
    if(running||hand||spring||now-drawn>=(modest?48:32)){
      if(time===end)breeze.draw(clock-entered,1);
      else render();
      drawn=now;
    }
    wake();
  }
  function wake(){
    const live=!signal.aborted&&!document.hidden&&onScreen;
    root.toggleAttribute('data-rest',!live);
    if(!live){
      cancelAnimationFrame(frame);frame=last=0;
      if(voice)audio.suspend().catch(()=>{});
      return;
    }
    if(voice&&audio.state==='suspended'&&running)audio.resume().catch(()=>{});
    if(!frame&&!still&&!reduce.matches&&ready)frame=requestAnimationFrame(tick);
  }

  function release(cancelled){
    if(!hand)return;
    const input=hand;
    hand=null;
    if(!cancelled&&(input.travel<9||input.distance>=Math.min(58,root.clientHeight*.071)))begin(false);
    else if(reduce.matches){time=lean=0;render()}
    else {spring={start:time,age:0,lean};wake()}
  }
  pull.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||running||still||context.builder&&e.target.closest('[data-hint]'))return;
    hand={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0,distance:0};
    spring=null;
    pull.setPointerCapture(e.pointerId);
  });
  pull.addEventListener('pointermove',e=>{
    if(e.pointerId!==hand?.id)return;
    const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
    hand.distance=dy;hand.travel=Math.max(hand.travel,Math.hypot(dx,dy));
    if(reduce.matches)return;
    time=tension*clamp(dy/(root.clientHeight*.087));
    lean=Math.max(-.09,Math.min(.09,dx/root.clientWidth*.66));
  });
  for(const key of ['pointerup','pointercancel','lostpointercapture']){
    pull.addEventListener(key,e=>{if(e.pointerId===hand?.id)release(key!=='pointerup')});
  }
  pull.addEventListener('click',e=>{if(!e.detail||context.builder&&e.target.closest('[data-hint]'))begin(false)});
  skip.addEventListener('click',()=>begin(true));
  replay.addEventListener('click',()=>finish(false));
  reduce.addEventListener('change',()=>{
    if(reduce.matches){
      cancelAnimationFrame(frame);frame=last=0;
      hush();breeze.clear();finish(running||root.dataset.scene==='open',false);
    }else wake();
  },{signal});
  document.addEventListener('visibilitychange',wake,{signal});
  window.addEventListener('pagehide',()=>{onScreen=false;wake()},{signal});
  window.addEventListener('pageshow',()=>{onScreen=true;wake()},{signal});
  const observer=new ResizeObserver(size);
  observer.observe(root);
  const inView=new IntersectionObserver(entries=>{
    onScreen=entries[entries.length-1].isIntersecting;
    wake();
  });
  inView.observe(root);
  signal.addEventListener('abort',()=>{
    observer.disconnect();
    inView.disconnect();
    cancelAnimationFrame(frame);
    hush();
    audio?.close().catch(()=>{});
  },{once:true});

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
  root.classList.toggle('long-names',[...(couple.bride+couple.groom).replace(/\p{M}/gu,'')].length>17);
  const book=window.doriChapters(config,context);
  let section=null;
  function showSection(id){
    if(!id)return;
    section=id;
    if(!ready)return;
    if(id==='opening' && enabled('opening')){
      if(root.dataset.scene!=='sealed')finish(false,false);
      scrollTo(0,0);
      return;
    }
    if(root.dataset.scene!=='open')finish(true,false);
    const spec=context.model.sections.find(s=>s.id===id);
    const target=spec&&$(spec.target);
    book.visit(target&&!target.hidden&&id!=='couple'?target:root);
  }
  function reveal(node){
    if(!node?.closest)return;
    if(node.closest('#trousseau,#skip'))return showSection('opening');
    if(!ready)return showSection(context.model.sections.find(s=>s.target===node.closest('.chapter')?.id)?.id||'couple');
    if(root.dataset.scene!=='open')finish(true,false);
    if(node.closest('#guide')){
      if(!$('guide').open)$('guide').showModal();
      return;
    }
    book.visit(node.closest('.occasion,.print,.chapter')||root,node);
  }
  const paintings=[...root.querySelectorAll('img')].map(img=>img.decode().catch(()=>null));
  const art=Promise.all(paintings);
  window.EA_REQUIRE_OPENING_ARTWORK?.(art);
  const fonts=Promise.all(Array.from(document.fonts,font=>font.load().catch(()=>null)));
  const loaded=Promise.all([art,fonts]).then(()=>{
    if(signal.aborted)return;
    satin=window.createDoriSatin(ribbons,$('bow'),$('pearl'));
    veil=window.createDoriVeil(lace,$('lace'));
    lace.hidden=false;
    veil.resize();
    veil.draw(0,0);
    lace.hidden=true;
    $('silhouette').hidden=!!satin;
    root.removeAttribute('data-waiting');
    ready=true;
    const skipIntro=!enabled('opening')||params.has('skipIntro')||params.has('skipGate');
    if(skipIntro)size();
    finish(skipIntro,false);
    showSection(section);
    if(queued!==null&&!context.builder&&!card)begin(queued);
    delete window.doriTap;
  });
  return {ready:loaded,showSection,reveal,isInside:()=>root.dataset.scene==='open'};
};
