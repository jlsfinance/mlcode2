window.startPankhuri = function(config,context) {
  'use strict';
  const {signal,enabled,card,params,inline}=context;
  const constrained=navigator.deviceMemory<=4 || navigator.hardwareConcurrency<=4;
  const flowers=window.makePankhuriGarden(constrained);
  const hasBow=enabled('opening')&&!card;
  const skipCover=!hasBow||params.has('skipIntro')||params.has('skipGate');
  const stage = document.getElementById('stage');
  const parcel = document.getElementById('parcel');
  const garden = document.getElementById('garden');
  const camera = garden.querySelector('.camera');
  const sheets = parcel.querySelector('.sheets');
  const seal = parcel.querySelector('.seal');
  const faces = [...parcel.querySelectorAll('.fold')];
  const satin = document.getElementById('satin');
  const pull = document.getElementById('untie');
  const skip = document.getElementById('skip');
  const replay = document.getElementById('replay');
  const title = document.getElementById('names');
  const copy = [...garden.querySelector('.blessing').children];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  stage.toggleAttribute('data-light',constrained);
  const bow = hasBow ? window.createBow(satin,constrained) : null;
  const ribbonEnd = 3820, end = 8420;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = (start, finish, time) => {
    const t = clamp((time - start) / (finish - start));
    return t * t * (3 - 2 * t);
  };
  const pieces = [
    {axis:'Y', angle:-105, from:4910, to:6500, x:3, y:1},
    {axis:'Y', angle:105, from:5070, to:6710, x:-3, y:1},
    {axis:'X', angle:-103, from:5410, to:6990, x:0, y:-3},
    {axis:'X', angle:105, from:3850, to:5560, x:1, y:6}
  ];
  let hand, dragDirty = false, elapsed = 0, lastFrame = 0, idle = 0, frame = 0, speed = 0;
  let lastPaint = -100, ignoreTap = 0, ready = false, pendingOpen = false, folded = false;
  const setScene = scene => {
    if (stage.dataset.scene !== scene) stage.dataset.scene = scene;
  };
  function layout() {
    bow?.resize();
    flowers.resize();
    const point = bow?.grip() || {y:0};
    stage.style.setProperty('--grip-y',point.y + 'px');
    if (ready) paint();
  }
  function turnPaper() {
    const push = ease(4010,6860,elapsed);
    sheets.style.transform = 'scale(' + (1 + push * .29) + ')';
    const light = ease(3490,4820,elapsed);
    seal.style.setProperty('--seal-light', (100 - light * 100) + '%');
    seal.style.transform = 'translate(-50%,-50%) rotate(' + (light * -4) + 'deg)';
    for (let i = 0; i < pieces.length; i++) {
      const {angle,axis,from,to,x,y} = pieces[i];
      const q = ease(from,to,elapsed);
      const lift = ease(from - 175,from + 780,elapsed);
      const shade = Math.sin(lift * 1.8);
      const fold = faces[i];
      if (q * Math.abs(angle) >= 90) {
        fold.style.visibility = 'hidden';
        continue;
      }
      fold.style.visibility = 'visible';
      fold.style.transform = 'rotate' + axis + '(' + angle*q + 'deg)';
      // Retain the paper's contact shadow without recomputing a full-screen
      // blur every frame on smaller devices.
      const depth = constrained ? 0 : shade;
      fold.style.filter = 'drop-shadow(' + x*(1 + depth*2.8) + 'px ' +
        y*(1 + depth*3.8) + 'px ' + (3.1 + depth * 14) + 'px rgba(67,24,14,' + (.32+depth*.15) + '))';
      if(!constrained) fold.style.setProperty('--glow',(100 - lift * 110) + '%');
    }
    camera.style.transform = 'scale(' + (1 + .115 * (1 - ease(4640,7330,elapsed))) + ')';
  }
  function paint() {
    const progress = clamp(elapsed / ribbonEnd);
    if (progress < 1) bow?.render(progress, idle, hand?.moved ? hand : null);
    satin.style.visibility = progress === 1 ? 'hidden' : 'visible';
    // Keep the paper layers composited and still while the silk moves.
    if (folded && elapsed < 3490) return;
    folded = elapsed < 3490;
    if (elapsed < end) {
      turnPaper();
      const dissolve = [ease(6670,7510,elapsed),ease(6950,8070,elapsed),ease(7470,end,elapsed)];
      copy.forEach((node,i) => {
        node.style.opacity = dissolve[i];
        node.style.transform = 'translateY(' + ((1 - dissolve[i]) * 5) + 'px)';
      });
    } else {
      camera.style.transform = '';
      for (const node of copy) {
        node.style.opacity = '';
        node.style.transform = '';
      }
    }
    if (elapsed > ribbonEnd) flowers.draw(idle);
  }
  let onScreen = true;
  function schedule() {
    if (!signal.aborted && onScreen && !frame && !document.hidden && (speed || !reduced.matches)) frame = requestAnimationFrame(tick);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    stage.toggleAttribute('data-away', !onScreen);
    lastFrame = 0;
    schedule();
  });
  visibility.observe(stage);
  function rest(open, focus = true) {
    pendingOpen = false;
    speed = 0;
    elapsed = open ? end : 0;
    hand = null;
    lastFrame = 0;
    setScene(open ? 'open' : 'sealed');
    parcel.hidden = open;
    if (!open) {
      bow?.resize();
      if(bow) stage.style.setProperty('--grip-y',bow.grip().y + 'px');
    }
    replay.hidden = !open || !hasBow;
    garden.inert = !open;
    pull.disabled = open;
    garden.setAttribute('aria-hidden', String(!open));
    paint();
    if (focus) {
      const focusTarget = () => {
        if (parcel.hidden === open) (open ? title : pull).focus({preventScroll:true});
      };
      // Touch browsers can dispatch a compatibility mousedown after pointerup.
      if (open && reduced.matches) requestAnimationFrame(focusTarget);
      else focusTarget();
    }
    schedule();
  }
  function tick(now) {
    frame = 0;
    if (document.hidden || !onScreen) return;
    const delta = lastFrame ? Math.min(150,now - lastFrame) : 0;
    lastFrame = now;
    idle += delta / 1000;
    if (speed) {
      elapsed += delta * speed;
      if (elapsed >= end || elapsed < 0) {
        rest(elapsed >= end);
        return;
      }
      setScene(speed < 0 ? 'returning' : elapsed < ribbonEnd ? 'untie' : 'unfolding');
      paint();
    } else if (hand && dragDirty) {
      dragDirty = false;
      paint();
    } else if (!hand && now - lastPaint > 40) {
      if (elapsed >= end) flowers.draw(idle);
      else if (ready) bow?.render(0,idle);
      lastPaint = now;
    }
    schedule();
  }
  function open() {
    if (speed || parcel.hidden || !hasBow) return;
    if (reduced.matches) {rest(true);return;}
    if (!ready) {pendingOpen = true;return;}
    speed = 1;
    lastFrame = 0;
    setScene('untie');
    schedule();
  }
  function release(event, cancelled = false) {
    if (!hand || hand.id !== event.pointerId) return;
    dragDirty = false;
    const contact = hand;
    hand = null;
    if (pull.hasPointerCapture(event.pointerId)) pull.releasePointerCapture(event.pointerId);
    ignoreTap = performance.now() + 450;
    if (cancelled || (contact.moved && contact.distance < Math.max(18,stage.clientWidth * .063))) {
      if (elapsed < 5 || reduced.matches) rest(false, false);
      else {
        speed = -Math.max(.32, elapsed / 540);
        lastFrame = 0;
        schedule();
      }
    } else open();
  }
  pull.addEventListener('pointerdown', event => {
    if (hand || speed || pendingOpen || !event.isPrimary || event.button !== 0) return;
    const right = event.clientX >= stage.getBoundingClientRect().left + stage.clientWidth / 2;
    hand = {id:event.pointerId,right,x:event.clientX,y:event.clientY,dx:0,dy:0,distance:0,moved:false};
    pull.setPointerCapture(event.pointerId);
  });
  pull.addEventListener('pointermove', event => {
    if (!hand || hand.id !== event.pointerId) return;
    hand.dx = event.clientX - hand.x;
    hand.dy = event.clientY - hand.y;
    if (!hand.moved && Math.hypot(hand.dx,hand.dy) < 5) return;
    hand.moved = true;
    hand.distance = Math.max(0,hand.dy * .86 + hand.dx * (hand.right ? .51 : -.51));
    if (reduced.matches || !ready) return;
    setScene('dragging');
    elapsed = .29 * ribbonEnd * clamp(hand.distance / Math.min(129,stage.clientWidth * .29));
    dragDirty = true;
    schedule();
  });
  pull.addEventListener('pointerup',event => release(event));
  pull.addEventListener('pointercancel',event => release(event,true));
  pull.addEventListener('lostpointercapture',event => release(event,true));
  pull.addEventListener('click',event => {if (!event.detail || performance.now() > ignoreTap) open();});
  skip.addEventListener('click',() => rest(true));
  replay.addEventListener('click',() => {ignoreTap = 0;rest(false);});
  reduced.addEventListener('change',() => {
    if (reduced.matches) rest(speed > 0 || parcel.hidden, false);
    else schedule();
  },{signal});
  document.addEventListener('visibilitychange',() => {
    document.documentElement.classList.toggle('sleeping',document.hidden);
    cancelAnimationFrame(frame);
    frame = lastFrame = 0;
    schedule();
  },{signal});
  const observer=new ResizeObserver(layout);
  observer.observe(stage);
  document.fonts.ready.then(()=>{if(!signal.aborted)layout()});
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame);
    visibility.disconnect();
    observer.disconnect();
    bow?.dispose();
  },{once:true});
  garden.inert = true;
  garden.setAttribute('aria-hidden','true');
  layout();
  if(skipCover)rest(true,false);
  // Keep the cover up until the first real satin frame is available.
  // Image preloads alone can finish before the bow's canvas has been drawn.
  const portrait=garden.querySelector('.garden-base').decode().catch(()=>{});
  window.EA_REQUIRE_OPENING_ARTWORK?.(skipCover ? portrait : bow.ready);
  const assets=Promise.all([bow?.ready,portrait]).then(()=>{
    if(signal.aborted)return;
    ready=true;
    layout();
    if(pendingOpen)open();
    schedule();
  }).catch(()=>{if(!signal.aborted)rest(true,false)});

  const book=window.startPankhuriChapters(config,context);
  function showSection(key){
    if(!key)return;
    if(key==='opening'&&hasBow){
      if(parcel.hidden || speed)rest(false,false);
      window.scrollTo(0,0);
      return;
    }
    if(!parcel.hidden)rest(true,false);
    const section=context.model.sections.find(s=>s.id===key);
    const target=section&&document.getElementById(section.target);
    book.visit(target&&!target.hidden?target:stage);
  }
  function reveal(node){
    if(!node?.closest)return;
    if(node.closest('#parcel'))return showSection('opening');
    if(!parcel.hidden)rest(true,false);
    if(node.closest('#guide')){if(!document.getElementById('guide').open)document.getElementById('guide').showModal();return}
    book.visit(node.closest('.pk-fan,.print,.chapter')||stage,node);
  }
  return {showSection,reveal,assets,isInside:()=>parcel.hidden};
};
