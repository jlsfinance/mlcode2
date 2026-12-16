window.startJaimala = function(config,context) {
  'use strict';
  const {signal,card,params,enabled,inline} = context;
  const el = id => document.getElementById(id);
  const root = el('jaimala'), lid = el('lid'), lower = el('lower'), cover = el('case');
  const unlock = el('unlock'), clasp = el('clasp'), hint = el('hint');
  const inner = el('inner'), stage = el('stage'), title = el('title');
  const film = el('film'), motion = el('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const noCover = !enabled('opening');
  const light = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
  const air = el('air'), pen = air.getContext('2d');
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = v => { const t=clamp(v); return t*t*(3-2*t); };
  const during = (t,a,b) => ease((t-a)/(b-a));
  const scene = () => root.dataset.scene;
  let drag, focusAfterOpen = false, spring = 0, held = 0, lift = 0, elapsed = 0, clock = 0, last = 0, frame = 0;
  let visible = true, lastPaint = -100, paused = reduced.matches || inline || card;
  const active = () => visible && !document.hidden && !signal.aborted && !card;
  film.muted = true;

  // Don't let a delayed media response start playback underneath a replay.
  function motionState() {
    const stopped = film.paused || paused || film.ended;
    motion.classList.toggle('paused', stopped);
    motion.setAttribute('aria-label',stopped ? 'Play animation' : 'Pause animation');
  }
  function loadFilm() {
    if (film.hasAttribute('src')) return;
    film.preload = 'auto';
    film.src = film.dataset.file;
  }
  function onStage() {
    return scene() === 'open' || (scene() === 'opening' && elapsed >= 3510);
  }
  function syncFilm() {
    if (onStage() && active() && !paused) {
      loadFilm();
      if(film.paused) film.play().catch(motionState);
    } else film.pause();
    motionState();
  }
  function resetFilm() {
    film.pause();
    film.classList.remove('live');
    if (film.readyState && film.currentTime) film.currentTime = 0;
  }
  film.addEventListener('playing', () => {
    if (!onStage()) return;
    film.classList.add('live');
    motionState();
  });
  film.addEventListener('pause', motionState);
  film.addEventListener('error', () => {
    film.classList.remove('live');
    motion.hidden = true;
  });
  motion.addEventListener('click', () => {
    paused = !film.paused && !paused;
    syncFilm();
    resume();
  });

  // Keep the embroidered cover light. A single small canvas carries the petals
  // across the hinge. The showers in the performance are part of the film.
  const petal = new Path2D('M-1 -.07Q-.84 -.66 -.32 -.75Q.18 -.6 .4 -.69Q1.06 -.51 .9 .09Q.73 .7 -.66 .62Z');
  const fleck = new Path2D('M0 -1Q.06 -.1 .8 0Q.11 .03 0 1Q-.06 .09 -.8 0Q-.12 -.08 0 -1');
  const glints = [[.14,.092],[.39,.068],[.67,.074],[.92,.115],[.08,.25],[.91,.48],[.288,.709],
    [.7,.714],[.27,.827],[.817,.796],[.68,.943],[.106,.924],[.523,.712]];
  function size() {
    const box = root.getBoundingClientRect();
    if (box.height) film.style.setProperty('--film-scale', box.width*1300/(614*box.height));
    const factor = Math.min(light ? 1 : 1.6, devicePixelRatio || 1);
    air.width = Math.round(root.clientWidth * factor);
    air.height = Math.round(root.clientHeight * factor);
    const lines = [...root.querySelectorAll('#pair > bdi, #pair em, #names, .details, [lang=hi]')];
    for (const n of lines) n.style.scale = '';
    for (const n of lines) {
      if (!n.clientWidth) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const width = range.getBoundingClientRect().width;
      const limit = root.clientWidth * (n.closest('#case') ? .74 : .88);
      if (width > limit) n.style.scale = String(limit / width);
    }
  }
  function paint() {
    if (!pen) return;
    const w = air.width, h = air.height, t = clock/1000;
    pen.clearRect(0,0,w,h);
    const sealed = scene()==='sealed';
    const opening = scene()==='opening';
    if (sealed && !drag) {
      glints.forEach(([x,y],i) => {
        const flash = Math.max(0,Math.cos(t*2.04+i*2.34))**14;
        if (flash < .025) return;
        const r = (.008+.018*flash)*w;
        pen.save(); pen.translate(x*w,y*h);
        pen.scale(r,r); pen.rotate(t*.6+i);
        pen.globalAlpha = flash; pen.fillStyle = '#fffdd7'; pen.fill(fleck); pen.restore();
      });
    }
    const release = opening ? during(elapsed,680,2500) : 0;
    const count = light ? 13 : 19;
    for (let i=0; i<count+(opening?23:0); i++) {
      const burst = i>=count;
      const u = burst ? clamp(1.4*release-(i%7)*.06) : (i*.618+t/(10+i%5))%1;
      if (u<=0 || u>=1) continue;
      const sway = Math.sin(i*4.7+u*7.4);
      const lane = .037+(i%6)*.054;
      const x = burst ? .5+Math.cos(i*7)*u*.58 :
        (i%2 ? lane : 1-lane) + .062*sway;
      const y = burst ? .708-(.46+(i%8)*.069)*u+.36*u*u : 1.12*u-.06;
      const r = w*(.007+(i%5)*.0031)*(burst?1.64:1);
      pen.save(); pen.translate(w*x,h*y); pen.rotate(i+u*9.3+.6*sway);
      pen.scale(r,r*(.27+.7*Math.abs(Math.sin(i+u*13))));
      pen.fillStyle = ['#d32351','#fff7d2','#bc3d30','#f28c85'][i%4];
      pen.globalAlpha = burst ? .85*Math.sin(Math.PI*u) : sealed ? .65 : .4;
      pen.fill(petal); pen.restore();
    }
  }

  function tilt(value) {
    lift = value;
    clasp.style.animation = value ? 'none' : '';
    clasp.style.transform = value ? 'translateX(-50%) rotateX('+value*81+'deg)' : '';
    hint.style.opacity = 1-ease(value*2.3);
  }

  function openBox(t) {
    const turn = during(t,0,760);
    const top = during(t,565,2690), bottom = during(t,825,2700);
    const zoom = during(t,1450,3700);
    tilt(held+(1-held)*turn);
    // Keep the rosette pinned to its barrel until the upper leaf clears the lens.
    lid.style.transform = 'translateY('+(-37*top)+'%) rotateX('+(83*top)+'deg)';
    lower.style.transform = 'translateY('+(75*bottom)+'%) rotateX('+(-80*bottom)+'deg)';
    cover.style.setProperty('--edge',during(t,600,1300));
    stage.style.transform = 'scale('+(.799+.201*zoom)+')';
    stage.querySelector('.gilding').style.opacity = 1-during(t,2900,3650);
    [...title.children].forEach((line,i) => {
      const a = during(t,2640+i*225,3570+i*225);
      line.style.opacity = a;
      line.style.transform = 'translateY('+((1-a)*10)+'px)';
    });
    if (t>=4200) display(true);
  }

  function display(open) {
    const hasFocus = document.activeElement === el('skip') || document.activeElement === unlock || focusAfterOpen;
    focusAfterOpen = false;
    if (!open && noCover) return;
    el('replay').hidden = noCover;
    root.dataset.scene = open ? 'open' : 'sealed';
    cover.hidden = cover.inert = open;
    inner.inert = !open;
    el('controls').hidden = card || !open;
    el('skip').hidden = false;
    unlock.disabled = false;
    drag = null; spring = 0; elapsed = 0;
    if (!open) {
      resetFilm();
      tilt(0);
      lid.style.transform = lower.style.transform = '';
      cover.style.removeProperty('--edge');
      stage.style.transform = 'scale(.799)';
      for (const line of title.children) line.style.opacity = 0;
      stage.querySelector('.gilding').style.opacity = 1;
    } else {
      stage.style.transform = '';
      for (const line of title.children) {
        line.style.opacity = '';
        line.style.transform = '';
      }
    }
    syncFilm();

    if (open && hasFocus) el('names').focus({preventScroll:true});
    resume();
  }

  function start(skip) {
    if (card || scene()==='open') return;
    if (scene()==='opening') {
      if (skip) display(true);
      return;
    }
    focusAfterOpen = document.activeElement === unlock;
    drag = null;
    held = lift;
    spring = 0;
    root.dataset.scene = 'opening';
    if (!paused && active()) loadFilm();


    if (skip || reduced.matches) return display(true);
    unlock.disabled = true;
    elapsed = 0;
    openBox(0);
    resume();
  }
  function tick(time) {
    frame = 0;
    if (!active()) return;
    const delta = last ? Math.max(0,Math.min(time-last,85)) : 0;
    last = time;
    clock += delta;
    if (scene()==='opening') {
      const rolling = onStage();
      elapsed += delta;
      if (!rolling && onStage()) syncFilm();
      openBox(elapsed);
    } else if (spring) {
      spring = Math.max(0,spring-delta);
      tilt(held*ease(spring/310));
    }
    if (!reduced.matches && clock-lastPaint >= (light?45:31)) {
      paint();
      lastPaint = clock;
    }
    if (!frame && (scene()==='opening'||spring||(!reduced.matches && !(scene()==='open' && paused)))) frame = requestAnimationFrame(tick);
  }
  function resume() {
    if (frame) cancelAnimationFrame(frame);
    frame = last = 0;
    root.classList.toggle('frozen',!active());
    if (!active()) return;
    if (reduced.matches) pen?.clearRect(0,0,air.width,air.height);
    frame = requestAnimationFrame(tick);
  }
  function visibility() { syncFilm(); resume(); }
  function release(cancel) {
    if (!drag) return;
    if (!cancel && (lift>.51 || drag.travel<7)) return start(false);
    drag = null; held = lift; spring = 310;
    resume();
  }
  unlock.addEventListener('pointerdown', e => {
    if (card || scene()!=='sealed' || e.button!==0 || !e.isPrimary) return;
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY, travel:0};
    unlock.setPointerCapture(e.pointerId);
    spring = 0;
    tilt(.08);
  });
  unlock.addEventListener('pointermove', e => {
    if (drag?.id!==e.pointerId) return;
    const delta = drag.y-e.clientY;
    drag.travel = Math.max(drag.travel,Math.hypot(e.clientX-drag.x,delta));
    tilt(clamp(.08+delta/(root.clientHeight*.11)));
  });
  for (const event of ['pointercancel','lostpointercapture','pointerup']) {
    unlock.addEventListener(event,e => {
      if (drag?.id===e.pointerId) release(event!=='pointerup');
    });
  }
  unlock.addEventListener('click',e => { if (!e.detail) start(false); });
  el('skip').addEventListener('click',() => start(true));
  el('replay').addEventListener('click',() => {
    display(false);
    size();
    unlock.focus({preventScroll:true});
  });
  document.addEventListener('visibilitychange',visibility,{signal});
  window.addEventListener('pagehide',() => { visible=false; visibility(); },{signal});
  window.addEventListener('pageshow',() => { visible=true; visibility(); },{signal});
  reduced.addEventListener('change',() => {
    paused = reduced.matches;
    if (paused && scene()==='opening') display(true);
    visibility();
  },{signal});
  const viewObserver = new IntersectionObserver(entries => {
    visible=entries[entries.length-1].intersectionRatio >= .01;
    visibility();
  },{threshold:.01});
  viewObserver.observe(root);
  const sizing = new ResizeObserver(size);
  sizing.observe(root);
  signal.addEventListener('abort',() => {
    sizing.disconnect();
    viewObserver.disconnect();
    cancelAnimationFrame(frame);
    film.pause();
    if(film.hasAttribute('src')){
      film.removeAttribute('src');
      film.load();
    }
  },{once:true});

  const {couple,invite} = config;
  const year = enabled('date') && window.WeddingKeepsakeModel.formatDay(couple.date,
    {day:'numeric',month:'long',year:'numeric'});
  const city = enabled('venue') && config.venue.city;
  function put(selector,value) {
    root.querySelectorAll(selector).forEach(node=>{
      node.textContent = value || '';
      node.hidden = !value;
    });
  }
  put('[data-bride]',couple.bride);
  put('[data-groom]',couple.groom);
  put('[data-and]',couple.bride && couple.groom ? '&' : '');
  put('[data-field=invocation]',invite.invocation);
  put('[data-field=coverLabel]',invite.coverLabel);
  put('[data-city]',city);
  put('time',year);
  if (year) root.querySelectorAll('time').forEach(node=>{node.dateTime=couple.date;});
  root.classList.toggle('long-names',[...(couple.bride+couple.groom).replace(/\p{M}/gu,'')].length>17);
  document.documentElement.classList.remove('still');
  const book = window.jaimalaChapters(config,context);
  let section = null, readyToShow = false;
  function showSection(id) {
    if (!id) return;
    section = id;
    if (!readyToShow) return;
    if (id==='opening' && !noCover) {
      if (scene()!=='sealed') display(false);
      window.scrollTo(0,0);
      return;
    }
    if (scene()!=='open') display(true);
    const spec = context.model.sections.find(s=>s.id===id);
    const target = spec && el(spec.target);
    book.visit(target && !target.hidden && id!=='couple' ? target : root);
  }
  function reveal(node) {
    if (!node?.closest) return;
    if (node.closest('#case,#skip')) return showSection('opening');
    if (!readyToShow) return showSection(context.model.sections.find(s=>s.target===node.closest('.chapter')?.id)?.id || 'couple');
    if (scene()!=='open') display(true);
    if (node.closest('#guide')) {
      if (!el('guide').open) el('guide').showModal();
      return;
    }
    book.visit(node.closest('.occasion,.print,.chapter') || root,node);
  }

  const artwork = Promise.all([...root.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
  window.EA_REQUIRE_OPENING_ARTWORK?.(artwork);
  const ready=Promise.all([artwork,...Array.from(document.fonts, font=>font.load().catch(()=>{}))]).then(()=>{
    if (signal.aborted) return;
    el('status').hidden = true;
    readyToShow=true;
    display(noCover || params.has('skipIntro') || params.has('skipGate'));
    size();
    showSection(section);
  });
  return {ready,showSection,reveal,isInside:()=>scene()==='open'};
};
