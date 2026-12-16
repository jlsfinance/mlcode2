window.startToran = function(config,context) {
  'use strict';
  const {signal,enabled,card,params} = context;
  const el = id => document.getElementById(id);
  const stage = el('toran'), clasp = el('clasp'), skip = el('skip'), replay = el('replay');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lowPower = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4 ||
    navigator.connection?.saveData;
  const breeze = createToranBreeze(el('air'), lowPower);
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3-2*t);
  const scene = () => stage.dataset.scene;
  const fade = (id, x) => { el(id).style.opacity = x; };
  const move = (id, transform) => { el(id).style.transform = transform; };
  const details = [el('blessing'), ...el('names').children, el('wedding')];
  let elapsed = 0, clock = 0, last = 0, airFrame = -1, raf = 0;
  let pull = 0, releasePull = 0, pointer;
  let inView = true;

  function fill({couple, invite, venue}) {
    const fields = { ...couple, ...invite, city: enabled('venue') ? venue.city : '' };
    const chars = [...(couple.bride+couple.groom).replace(/\p{M}/gu,'')].length;
    stage.classList.toggle('two-lines',!!(couple.bride && couple.groom && chars>17));
    const date = enabled('date') && window.WeddingKeepsakeModel.formatDay(couple.date,
      {day:'numeric',month:'long',year:'numeric'});
    for (const span of stage.querySelectorAll('[data-field]')) {
      span.textContent = fields[span.dataset.field] || '';
      span.hidden = !span.textContent;
    }
    for (const and of stage.querySelectorAll('.amp')) and.hidden = !couple.bride || !couple.groom;
    for (const time of stage.querySelectorAll('time')) {
      time.hidden = !date;
      if (date) {
        time.dateTime = couple.date;
        time.textContent = date;
      }
    }
  }

  // Size a line to the space inside the arch without altering authored font settings.
  function fit() {
    if (signal.aborted) return;
    const lines = [...stage.querySelectorAll('.names,.when,.devanagari')].filter(n => n.offsetWidth);
    const width = stage.clientWidth;
    const sizes = lines.map(line => Math.min(1,.85*width/line.offsetWidth));
    lines.forEach((line,i)=>{ line.style.scale=sizes[i]<1 ? String(sizes[i]) : ''; });
  }

  function tie(tension, slip = 0) {
    // The silk stretches from the top roller before the brooch comes free.
    const y = 10*tension + 66*slip;
    // Its hem stays inside the flower, also on very tall and very short phones.
    const length = tension ? 1 + tension*(10*stage.clientHeight/stage.clientWidth/18-.24) : 1;
    move('ribbon','translateY('+(66*slip)+'cqh) rotate('+(-3*slip)+'deg) scaleY('+(length-.22*slip)+')');
    move('jewel','translateY('+y+'cqh) rotate('+(-6*tension+slip*19)+'deg) scale('+(1+.08*tension)+')');
    fade('cue',1-smooth(tension*1.75));
  }

  function unroll(spread, camera) {
    // The silk between the finials is 76% of a roller. Keep its live image
    // attached to the two spindles all the way through the camera push.
    const scale = .7144 + .06*spread + .36*camera;
    const reach = 50*spread*scale + 4*smooth((scale-1)/.0744);
    const rodOpacity = 1-smooth((scale-1.035)/.0394);
    fade('upperRoll',rodOpacity);
    fade('lowerRoll',rodOpacity);
    const offset = 36*(1-spread);
    const zoom = scale/.7144;
    move('upperRoll','translateY(calc('+(-50-offset)+'% - '+reach+'cqh)) scale('+zoom+')');
    move('lowerRoll','translateY(calc('+(-50+offset)+'% + '+reach+'cqh)) scale('+zoom+')');
    const sheet = el('courtyard');
    const trim = 50*(1-spread);
    sheet.style.clipPath = spread === 1 ? 'none' : 'inset('+trim+'% 0)';
    sheet.style.setProperty('--edge',1-smooth((camera-.52)/.47));
    // Only let the rods travel beyond the sheet once it fills the screen.
    move('courtyard','translateY('+(.5*(1-smooth(camera/.62)))+'%) scale('+Math.min(1,scale)+')');
  }

  function resetFocus(oldContainer, target) {
    if (oldContainer.contains(document.activeElement)) target.focus({preventScroll:true});
  }

  function present(open) {
    pointer = null;
    const cover = el('cover'), courtyard = el('courtyard');
    stage.dataset.scene = open ? 'open' : 'sealed';
    if (open) {
      replay.hidden = false;
      resetFocus(cover, replay);
      resetFocus(skip, replay);
    } else {
      cover.hidden = cover.inert = clasp.disabled = false;
      resetFocus(replay, clasp);
    }
    cover.hidden = cover.inert = skip.hidden = open;
    replay.hidden = !open || noCover || card;
    courtyard.inert = !open;
    // Both name blocks were measured before the cover moved. Avoid
    // forcing a second layout on the frame that unlocks scrolling.
    if (!open) fit();
    pull = releasePull = 0;
    clasp.disabled = open;
    tie(0);
    unroll(open ? 1 : 0,open ? 1 : 0);
    fade('inscription',1);
    fade('shade',0);
    move('view','none');
    fade('garlands',open ? 1 : 0);
    for (const item of details) item.style.opacity = open ? 1 : 0;
    if (reduced.matches) breeze.clear();
    else if (!open || el('air').width===1) {
      airFrame = -1;
      drawAir(open ? 1 : 0);
    }
    schedule();
  }

  function release(commit) {
    pointer = null;
    elapsed = 0;
    releasePull = pull;
    if (reduced.matches) return present(commit);
    stage.dataset.scene = commit ? 'opening' : 'returning';
    if (commit) {
      resetFocus(clasp, skip);
      clasp.disabled = true;
    }
    schedule();
  }

  function opening(t) {
    if (t >= 7.1) return present(true);
    if (!el('cover').hidden) {
      const tension = releasePull+(1-releasePull)*smooth(t/.5);
      if (t<1.35) tie(tension, smooth((t-.32)/.91));
      fade('inscription',1-smooth((t-.53)/.74));
      const spread = smooth((t-.83)/2.65);
      const camera = smooth((t-3.17)/1.49);
      unroll(spread,camera);
      fade('shade',.43*spread);
      if (camera===1) el('cover').hidden = true;
    }
    // Approach the mandap, settle, then dissolve the live lettering.
    move('view','scale('+(1.105-.105*smooth((t-2.1)/2.72))+')');
    fade('garlands',smooth((t-3.33)/1.26));
    for (let i=0; i<details.length; i++) {
      details[i].style.opacity = smooth((t-4.12-i*.375)/1.33);
    }
    drawAir(smooth((t-.73)/3.98));
  }

  function drawAir(progress) {
    if (clock - airFrame < (lowPower ? 1/20 : 1/30)) return;
    airFrame = clock;
    breeze.draw(clock, progress);
  }

  function tick(now) {
    raf = 0;
    const dt = last ? Math.min(.064, (now-last)/1000) : 0;
    last = now;
    clock += dt;
    elapsed += dt;
    switch (scene()) {
      case 'sealed':
        drawAir(0);
        break;
      case 'returning': {
        const a = smooth(elapsed/.49);
        pull = releasePull*(1-a);
        tie(pull);
        drawAir(0);
        if (a===1) stage.dataset.scene = 'sealed';
        break;
      }
      case 'opening': opening(elapsed); break;
      case 'open': drawAir(1); break;
    }
    schedule();
  }

  function schedule() {
    const paused = signal.aborted || !inView || document.hidden;
    if (stage.classList.contains('is-paused') !== paused) stage.classList.toggle('is-paused',paused);
    if (paused || reduced.matches || card || scene()==='loading') {
      cancelAnimationFrame(raf);
      raf = last = 0;
    } else if (!raf) {
      raf = requestAnimationFrame(tick);
    }
  }

  function bind() {
    clasp.addEventListener('pointerdown', e => {
      if (scene() !== 'sealed' || e.button !== 0 || !e.isPrimary || pointer) return;
      clasp.setPointerCapture(e.pointerId);
      pointer = { id:e.pointerId, x:e.clientX, y:e.clientY, moved:false };
    });
    clasp.addEventListener('pointermove', e => {
      if (pointer?.id !== e.pointerId) return;
      const dx = e.clientX-pointer.x, dy = e.clientY-pointer.y;
      if (Math.hypot(dx,dy) > 7) pointer.moved = true;
      if (pointer.moved && !reduced.matches) {
        pull = Math.max(0,Math.min(dy/(stage.clientHeight*.1),1));
        tie(pull);
      }
    });
    clasp.addEventListener('pointerup', e => {
      if (pointer?.id !== e.pointerId) return;
      const dy = e.clientY-pointer.y, dx = e.clientX-pointer.x;
      release(dy >= Math.min(35,stage.clientHeight*.055) || (!pointer.moved && Math.hypot(dx,dy)<=7));
    });
    const cancel = e => { if (pointer?.id === e.pointerId) release(false); };
    clasp.addEventListener('pointercancel',cancel);
    clasp.addEventListener('lostpointercapture',cancel);
    clasp.addEventListener('click', e => {
      if (!e.detail && scene()==='sealed') release(true);
    });
    skip.addEventListener('click', () => present(true));
    replay.addEventListener('click', () => present(false));
    reduced.addEventListener('change',() => present(['open','opening'].includes(scene())),{signal});
    document.addEventListener('visibilitychange',schedule,{signal});
    const viewport = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    });
    viewport.observe(stage);
    signal.addEventListener('abort',()=>viewport.disconnect(),{once:true});
  }

  fill(config);
  const book = window.toranChapters(config,context);
  const noCover = !enabled('opening');
  let section = null;
  let readyToShow = false;
  const size = new ResizeObserver(fit);
  size.observe(stage);
  stage.querySelectorAll('.names,.when,.devanagari').forEach(node=>size.observe(node));
  signal.addEventListener('abort',()=>{
    size.disconnect();
    cancelAnimationFrame(raf);
    breeze.clear();
  },{once:true});

  function showSection(id) {
    if (!id) return;
    section = id;
    if (!readyToShow) return;
    if (id==='opening' && !noCover) {
      if (scene()!=='sealed') present(false);
      window.scrollTo(0,0);
      return;
    }
    if (scene()!=='open') present(true);
    const spec = context.model.sections.find(s=>s.id===id);
    const target = spec && el(spec.target);
    book.visit(target && !target.hidden && id!=='couple' ? target : stage);
  }
  function reveal(node) {
    if (!node?.closest) return;
    if (node.closest('#cover,#skip')) return showSection('opening');
    if (!readyToShow) return showSection(context.model.sections.find(s=>s.target===node.closest('.chapter')?.id)?.id || 'couple');
    if (scene()!=='open') present(true);
    if (node.closest('#guide')) {
      if (!el('guide').open) el('guide').showModal();
      return;
    }
    book.visit(node.closest('.occasion,.print,.chapter') || stage,node);
  }
  const artwork = Promise.all([...stage.querySelectorAll('img')].map(async img => {
    try { await img.decode(); }
    catch (error) {
      if (!signal.aborted && !img.naturalWidth && !img.matches('#portrait,.ganesh')) throw error;
    }
  }));
  window.EA_REQUIRE_OPENING_ARTWORK?.(artwork);
  const ready = Promise.all([artwork, ...Array.from(document.fonts, font => font.load().catch(() => {}))]).then(()=>{
    if (signal.aborted) return;
    bind();
    el('status').hidden = true;
    readyToShow = true;
    const direct = noCover || params.has('skipIntro') || params.has('skipGate');
    if (direct) fit();
    present(direct);
    showSection(section);
  });
  return { ready, showSection, reveal, isInside:()=>scene()==='open' };
};
