(() => {
  'use strict';
  const runtime=window.RoyalGatewayRuntime;
  if(!runtime?.ready)return;
  const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
  const reducedMotion=runtime.staticMode?{matches:true,addEventListener(){},removeEventListener(){}}:matchMedia('(prefers-reduced-motion: reduce)');
  const config=runtime.config, model=window.RoyalGatewayModel;
  const weddingDate=()=>model.dateTime(config.couple.date,config.couple.time,config.couple.timezone);
  const dateFormat=(date,options)=>model.formatInstant(date,config.couple.timezone,options);
  function toast(message){const el=$('#toast');if(el){el.textContent=message;el.hidden=false;el.classList.add('show');setTimeout(()=>{el.hidden=true;el.classList.remove('show');},4000);}}
  function updateCountdown() {
    let remaining = Math.max(0, Math.floor(((weddingDate()?.getTime() || Date.now()) - Date.now()) / 1000));
    const values = { days: Math.floor(remaining / 86400), hours: Math.floor(remaining / 3600) % 24, minutes: Math.floor(remaining / 60) % 60, seconds: remaining % 60 };
    Object.entries(values).forEach(([id, value]) => {
      const el = $(`#${id}`);
      if (!el) return;
      const next = String(value).padStart(2, '0');
      if (el.textContent === next) return;
      el.textContent = next;
      if (!reducedMotion.matches && el.dataset.counted === 'true') {
        el.classList.remove('count-flip');
        void el.offsetWidth;
        el.classList.add('count-flip');
      }
      el.dataset.counted = 'true';
    });
  }

  let entranceTimer;
  function openInvitation(immediate = false) {
    const entrance = $('#entrance');
    if (!entrance || entrance.classList.contains('opening')) return;
    entrance.classList.add('opening');
    const delay = immediate || reducedMotion.matches ? 0 : 4600;
    clearTimeout(entranceTimer);
    entranceTimer = setTimeout(() => {
      entrance.classList.add('opened');
      document.body.classList.remove('gate-locked');
      const main = $('#main-content');
      if (main) main.inert = false;
      const header = $('.site-header');
      if (header) header.inert = false;
      setTimeout(() => {
        entrance.hidden = true;
        if (main) main.focus({ preventScroll: true });
        revealVisibleElements();
      }, reducedMotion.matches || immediate ? 0 : 1100);
    }, delay);
  }
  $('#enter-invitation')?.addEventListener('click', () => openInvitation());
  $('#skip-intro')?.addEventListener('click', () => openInvitation(true));
  $('#replay-gates')?.addEventListener('click', () => {
    const entrance = $('#entrance');
    if (!entrance) return;
    clearTimeout(entranceTimer);
    window.scrollTo({ top: 0, behavior: 'instant' });
    entrance.hidden = false;
    entrance.classList.add('replaying');
    entrance.classList.remove('opening', 'opened');
    requestAnimationFrame(() => requestAnimationFrame(() => entrance.classList.remove('replaying')));
    document.body.classList.add('gate-locked');
    const main = $('#main-content');
    if (main) main.inert = true;
    const header = $('.site-header');
    if (header) header.inert = true;
    $('#enter-invitation')?.focus({ preventScroll: true });
  });
  if (document.body.classList.contains('gate-locked') && $('#main-content')) $('#main-content').inert = true;
  if (document.body.classList.contains('gate-locked') && $('.site-header')) $('.site-header').inert = true;

  const canvas = $('#scratch-canvas');
  const scratch = { revealed: false, drawing: false, cells: new Set(), width: 0, height: 0, previous: null, marks: [] };
  function launchScratchConfetti() {
    if (reducedMotion.matches) return;
    const layer = document.createElement('canvas');
    layer.className = 'scratch-confetti';
    layer.setAttribute('aria-hidden', 'true');
    const ctx = layer.getContext('2d');
    if (!ctx) return;
    const w = innerWidth, h = innerHeight, ratio = Math.min(devicePixelRatio || 1, 2);
    layer.width = w * ratio; layer.height = h * ratio;
    ctx.scale(ratio, ratio);
    document.body.append(layer);
    const colors = ['#F4A300', '#D4AF37', '#C1272D'];
    const pieces = Array.from({length:120}, (_, i) => {
      const angle = (-130 + Math.random() * 80) * Math.PI / 180;
      const speed = 14 + Math.random() * 15;
      return {x:w*.5, y:h*.6, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
        rotation:Math.random()*Math.PI, spin:(Math.random()-.5)*.3,
        wobble:Math.random()*Math.PI*2, size:3+Math.random()*3, color:colors[i%3], oval:i%3===0};
    });
    const started = performance.now();
    let frame, previous = started, elapsed = 0;
    const cleanup = () => { cancelAnimationFrame(frame); clearTimeout(expiry); layer.remove(); document.removeEventListener('visibilitychange', onVisibility); reducedMotion.removeEventListener('change', cleanup); removeEventListener('pagehide', cleanup); };
    const expiry = setTimeout(cleanup, 4000);
    const onVisibility = () => { if (document.hidden) cleanup(); };
    document.addEventListener('visibilitychange', onVisibility);
    reducedMotion.addEventListener('change', cleanup);
    addEventListener('pagehide', cleanup, {once:true});
    function draw(now) {
      const dt = Math.min((now-previous)/16.667, 2); previous=now; elapsed=(now-started)/16.667;
      ctx.clearRect(0,0,w,h);
      for (const p of pieces) {
        p.vx *= Math.pow(.975,dt); p.vy = p.vy*Math.pow(.975,dt)+.34*dt;
        p.x+=p.vx*dt; p.y+=p.vy*dt; p.rotation+=p.spin*dt; p.wobble+=.12*dt;
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rotation);
        ctx.scale(1, .25+Math.abs(Math.cos(p.wobble))*.75);
        ctx.globalAlpha=Math.max(0,Math.min(1,(230-elapsed)/65)); ctx.fillStyle=p.color;
        if(p.oval){ctx.beginPath();ctx.ellipse(0,0,p.size,p.size*.45,0,0,Math.PI*2);ctx.fill();}
        else ctx.fillRect(-p.size,-p.size*.35,p.size*2,p.size*.7);
        ctx.restore();
      }
      if(elapsed<230 && !reducedMotion.matches)frame=requestAnimationFrame(draw);else cleanup();
    }
    frame=requestAnimationFrame(draw);
  }
  function softScratch(ctx,x,y){
    const feather=ctx.createRadialGradient(x,y,0,x,y,28);
    feather.addColorStop(0,'rgba(0,0,0,1)');feather.addColorStop(.7,'rgba(0,0,0,1)');feather.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=feather;ctx.beginPath();ctx.arc(x,y,28,0,Math.PI*2);ctx.fill();
  }
  function paintScratch() {
    if (!canvas || scratch.revealed) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    scratch.width = rect.width;
    scratch.height = rect.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, '#a42435'); gradient.addColorStop(0.52, '#c75a37'); gradient.addColorStop(1, '#dfa74b');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = '#ddad5a';
    for (let x = 12; x < rect.width - 8; x += 14) {
      for (let y = 12; y < rect.height - 8; y += 14) {
        ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.arc(x, y, 1, 0, 2 * Math.PI); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-out';
    scratch.marks.forEach(point => softScratch(ctx,point.x*rect.width,point.y*rect.height));
  }
  function revealDate() {
    if (scratch.revealed) return;
    scratch.revealed = true;
    canvas?.closest('.scratch-card')?.classList.add('scratch-started');
    setTimeout(() => canvas?.closest('.scratch-card')?.classList.add('scratch-complete'), reducedMotion.matches ? 0 : 600);
    launchScratchConfetti();
    if (canvas) {
      canvas.classList.add('revealed');
      canvas.style.opacity = '0';
      canvas.style.pointerEvents = 'none';
      setTimeout(() => { canvas.hidden = true; }, reducedMotion.matches ? 0 : 600);
    }
    const button = $('#reveal-date');
    if (button) { button.textContent = 'The date is revealed'; button.disabled = true; }
    const status = $('#scratch-status');
    if (status) status.textContent = `Save the date: ${dateFormat(weddingDate(), { day: 'numeric', month: 'long', year: 'numeric' })}.`;
  }
  function eraseScratch(event) {
    if (!canvas || !scratch.drawing || scratch.revealed) return;
    const rect = canvas.getBoundingClientRect();
    const point = { x: Math.max(0, Math.min(rect.width, event.clientX - rect.left)), y: Math.max(0, Math.min(rect.height, event.clientY - rect.top)) };
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const start = scratch.previous || point;
    const distance = Math.hypot(point.x - start.x, point.y - start.y);
    const steps = Math.max(1, Math.ceil(distance / 8));
    ctx.globalCompositeOperation = 'destination-out';

    for (let step = 0; step <= steps; step++) {
      const x = start.x + (point.x - start.x) * step / steps;
      const y = start.y + (point.y - start.y) * step / steps;
      softScratch(ctx,x,y);
      scratch.marks.push({ x: x / rect.width, y: y / rect.height });
      for (let gx = 0; gx < 28; gx++) for (let gy = 0; gy < 14; gy++) {
        if (Math.hypot((gx + 0.5) / 28 * rect.width - x, (gy + 0.5) / 14 * rect.height - y) <= 19.6) scratch.cells.add(`${gx},${gy}`);
      }
    }
    scratch.previous = point;
    if (scratch.cells.size / (28 * 14) >= 0.55) revealDate();
  }
  canvas?.addEventListener('pointerdown', event => {
    if (scratch.revealed) return;
    event.preventDefault(); canvas.closest('.scratch-card').classList.add('scratch-started'); scratch.drawing = true; scratch.previous = null;
    canvas.setPointerCapture?.(event.pointerId); eraseScratch(event);
  });
  canvas?.addEventListener('pointermove', eraseScratch);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => canvas?.addEventListener(name, () => { scratch.drawing = false; scratch.previous = null; }));
  $('#reveal-date')?.addEventListener('click', revealDate);
  if (canvas && 'ResizeObserver' in window) new ResizeObserver(() => {
    const width = canvas.getBoundingClientRect().width;
    if (Math.abs(width - scratch.width) > 8 || !canvas.width) paintScratch();
  }).observe(canvas);
  if(canvas){
    const area=canvas.parentElement, button=$('#reveal-date');if(button)area.append(button);
    const help=document.createElement('div');help.className='scratch-help';help.setAttribute('aria-hidden','true');
    const label=document.createElement('span');label.textContent='\u261d Scratch to reveal our date';help.append(label);area.append(help);
  }
  requestAnimationFrame(paintScratch);

  const track = $('#gallery-track');
  let galleryIndex = 0;
  const slides = track ? $$('.gallery-slide', track) : [];
  const dots = $('#gallery-dots');
  function renderGallery() {
    if (!track || !slides.length) return;
    slides.forEach((slide, index) => {
      let position = (index - galleryIndex + slides.length) % slides.length;
      if (position > slides.length / 2) position -= slides.length;
      slide.style.setProperty('--position', position);
      slide.style.setProperty('--abs-position', Math.abs(position));
      slide.classList.toggle('active', position === 0);
      slide.classList.toggle('adjacent', Math.abs(position) === 1);
      slide.setAttribute('aria-hidden', String(Math.abs(position) > 1));
    });
    $$('.gallery-dot', dots || document).forEach((dot, index) => { dot.classList.toggle('active', index === galleryIndex); dot.setAttribute('aria-current', index === galleryIndex ? 'true' : 'false'); });
    const caption = $('#gallery-caption');
    if (caption) {
      const nextCaption = slides[galleryIndex].querySelector('figcaption')?.textContent || slides[galleryIndex].querySelector('img')?.alt || '';
      const changed = caption.textContent && caption.textContent !== nextCaption;
      caption.textContent = nextCaption;
      if (changed && !reducedMotion.matches) {
        caption.getAnimations().forEach(animation => animation.cancel());
        caption.animate([{opacity:0,transform:'translateY(12px)',filter:'blur(4px)'},{opacity:1,transform:'translateY(0)',filter:'blur(0)'}],{duration:450,easing:'cubic-bezier(.22,1,.36,1)'});
      }
    }
    const counter = $('#gallery-counter');
    if (counter) counter.textContent = `${String(galleryIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;

  }
  function goToSlide(index) {
    if (!track || !slides.length) return;
    galleryIndex = (index + slides.length) % slides.length;
    renderGallery();
    restartGalleryTimer();
  }
  let galleryPaused = false;
  let galleryTimer;
  const restartGalleryTimer = () => {
    galleryTimer?.cancel();
    const progress = $('.gallery-progress i');
    if (!progress || reducedMotion.matches || slides.length < 2) return;
    galleryTimer = progress.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:4500,easing:'linear',fill:'forwards'});
    galleryTimer.onfinish = () => goToSlide(galleryIndex + 1);
    if (galleryPaused || document.hidden) galleryTimer.pause();
  };
  const syncGalleryPlayback = () => {
    galleryPaused = !!gallery?.matches(':hover') || !!gallery?.contains(document.activeElement);
    if (galleryPaused || document.hidden) galleryTimer?.pause(); else galleryTimer?.play();
    gallery?.classList.toggle('gallery-paused', galleryPaused || document.hidden);
  };
  slides.forEach((slide, index) => {
    const dot = document.createElement('button');
    dot.type = 'button'; dot.className = 'gallery-dot'; dot.setAttribute('aria-label', `View photograph ${index + 1}: ${slide.querySelector('figcaption')?.textContent || ''}`);
    const thumbnail = document.createElement('img');
    thumbnail.src = slide.querySelector('.gallery-photo')?.getAttribute('src') || '';
    thumbnail.alt = ''; thumbnail.loading = 'lazy'; thumbnail.draggable = false;
    dot.append(thumbnail);
    dot.setAttribute('aria-current', index === 0 ? 'true' : 'false');
    dot.classList.toggle('active', index === 0); dot.addEventListener('click', () => { goToSlide(index); restartGalleryTimer(); }); dots?.append(dot);
  });
  $('#gallery-prev')?.addEventListener('click', () => { goToSlide(galleryIndex - 1); restartGalleryTimer(); });
  $('#gallery-next')?.addEventListener('click', () => { goToSlide(galleryIndex + 1); restartGalleryTimer(); });
  slides.forEach((slide, index) => slide.addEventListener('click', () => {
    if (index !== galleryIndex) { goToSlide(index); restartGalleryTimer(); }
  }));
  const gallery = $('#gallery');
  gallery?.addEventListener('pointerenter', syncGalleryPlayback);
  gallery?.addEventListener('pointerleave', syncGalleryPlayback);
  gallery?.addEventListener('focusin', syncGalleryPlayback);
  gallery?.addEventListener('focusout', () => queueMicrotask(syncGalleryPlayback));
  document.addEventListener('visibilitychange', syncGalleryPlayback);
  reducedMotion.addEventListener('change', restartGalleryTimer);
  track?.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); goToSlide(galleryIndex + 1); restartGalleryTimer(); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); goToSlide(galleryIndex - 1); restartGalleryTimer(); }
  });
  let swipeStart = null;
  track?.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    swipeStart = { x: event.clientX, y: event.clientY };
  });
  track?.addEventListener('pointerup', event => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { goToSlide(galleryIndex + (dx < 0 ? 1 : -1)); restartGalleryTimer(); }
  });
  track?.addEventListener('pointercancel', () => { swipeStart = null; });
  renderGallery();
  restartGalleryTimer();

  const rsvpForm = $('#rsvp-form');
  const guestInput = $('#guests');
  function requireMeaningfulText(input, message) {
    if (!input) return false;
    input.setCustomValidity(input.value.trim() ? '' : message);
    return input.reportValidity();
  }
  ['#guestName', '[name="wishName"]', '[name="wishMessage"]'].forEach(selector => {
    $(selector)?.addEventListener('input', event => event.currentTarget.setCustomValidity(''));
  });
  function updateGuestCount() {
    if (!guestInput) return;
    const count = Math.max(1, Math.min(10, Math.floor(Number(guestInput.value) || 1)));
    guestInput.value = count;
    const attending = $('input[name="attendance"]:checked', rsvpForm || document)?.value !== 'no';
    guestInput.disabled = !attending;
    const minus = $('#guests-minus');
    const plus = $('#guests-plus');
    if (minus) minus.disabled = !attending || count <= 1;
    if (plus) plus.disabled = !attending || count >= 10;
    const label = $('#guest-count');
    if (label) label.textContent = String(count);
  }
  $('#guests-minus')?.addEventListener('click', () => { if (guestInput) guestInput.value = Number(guestInput.value) - 1; updateGuestCount(); });
  $('#guests-plus')?.addEventListener('click', () => { if (guestInput) guestInput.value = Number(guestInput.value) + 1; updateGuestCount(); });
  guestInput?.addEventListener('input', updateGuestCount);
  updateGuestCount();
  $$('input[name="attendance"]',rsvpForm||document).forEach(radio=>radio.addEventListener('change',updateGuestCount));
  rsvpForm?.addEventListener('submit',async event=>{
    event.preventDefault();if(!rsvpForm.reportValidity()||!requireMeaningfulText($('#guestName'),'Please enter your name.'))return;
    const button=rsvpForm.querySelector('[type=submit]'),feedback=$('#rsvp-feedback');if(button.disabled)return;
    const fields=new FormData(rsvpForm),response=String(fields.get('attendance')||'yes');
    button.disabled=true;feedback.textContent='Sending your reply...';feedback.hidden=false;
    try{await runtime.submitRSVP({guest_name:String(fields.get('guestName')||'').trim(),response,headcount:response==='no'?0:Math.max(1,Math.min(10,Number(fields.get('guests'))||1)),message:String(fields.get('message')||'').trim()});feedback.textContent='Thank you. Your reply has been sent to the couple.';button.dataset.sent='true';}
    catch(error){feedback.textContent=error.message||'Your reply could not be sent. Please try again.';button.disabled=false;}
  });
  rsvpForm?.addEventListener('input',()=>{const button=rsvpForm.querySelector('[type=submit]');if(button.dataset.sent){button.disabled=false;delete button.dataset.sent;}});
  $('#back-top')?.addEventListener('click',()=>scrollTo({top:0,behavior:reducedMotion.matches?'instant':'smooth'}));
  $('#add-to-calendar')?.addEventListener('click',()=>{
    const date=weddingDate();if(!date){toast('Add the wedding date and time before downloading.');return;}
    const utc=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
    const escape=v=>String(v||'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
    const venue=config.venues.find(v=>v.name===config.couple.venueSummary)||config.venues.find(v=>v.date===config.couple.date)||config.venues[0];
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Everafter//Royal Gateway//EN','BEGIN:VEVENT','UID:'+(runtime.project?.id||'royal-gateway')+'@everafter','DTSTAMP:'+utc(new Date()),'DTSTART:'+utc(date),'DTEND:'+utc(new Date(+date+4*3600000)),'SUMMARY:'+escape(config.couple.groom+' & '+config.couple.bride+' Wedding'),'LOCATION:'+escape(venue?[venue.name,venue.address].filter(Boolean).join(', '):''),'END:VEVENT','END:VCALENDAR'];
    const fold=line=>{const output=[];let part='',size=0;for(const ch of line){const bytes=new TextEncoder().encode(ch).length;if(size+bytes>75){output.push(part);part=' ';size=1;}part+=ch;size+=bytes;}output.push(part);return output.join('\r\n');};
    const url=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='wedding-invitation.ics';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });

  const petals = $('#petals');
  if (petals && !reducedMotion.matches) for (let i = 0; i < 14; i++) {
    const petal = document.createElement('span'); petal.className = 'petal';
    petal.style.left = `${i * 37 % 100}%`; petal.style.animationDelay = `${i * .9}s`; petal.style.animationDuration = `${12 + i % 5 * 2}s`;
    petal.style.setProperty('--petal-size',`${20+i%4*5}px`);petal.style.setProperty('--petal-turn',`${i%2?300:-300}deg`);petal.style.setProperty('--petal-flip',`${3+i%3}s`);
    petal.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="petal-${i}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ff7f98"/><stop offset=".5" stop-color="#e0244f"/><stop offset="1" stop-color="#8e0d2c"/></radialGradient></defs><path d="M12 2C19 5 22 12 18 18C15 22 9 22 6 18C2 12 5 5 12 2Z" fill="url(#petal-${i})"/><path d="M12 4C10 9 10 14 12 20" fill="none" stroke="#ffd0da" stroke-width=".8" opacity=".5"/></svg>`;petals.append(petal);
  }
  let revealObserver;
  const sectionReveals = $$('#couple,#story,#families,#celebrations,#gallery,#venue,#rsvp,#wishes,#contacts');
  sectionReveals.forEach(section => section.classList.add('section-reveal'));
  function revealVisibleElements() {
    if (!('IntersectionObserver' in window) || reducedMotion.matches) { $$('.reveal, .door-frame, .unroll-scroll, .section-reveal').forEach(el => el.classList.add('visible')); return; }
    if (!revealObserver) revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); } });
      }, { threshold: 0.12 });
    $$('.reveal').forEach(el => revealObserver.observe(el));
    if (!doorObserver) doorObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible','doors-open'); doorObserver.unobserve(entry.target); } });
    }, { threshold: 0.4 });
    $$('.door-frame').forEach(el => doorObserver.observe(el));
  }
  let doorObserver;
  $$('.story-row').forEach((row,index)=>{
    row.classList.remove('reveal');
    const art=row.querySelector('.story-art'),copy=row.querySelector('.story-copy');
    art.classList.add('reveal');art.style.setProperty('--reveal-x',`${index%2?60:-60}px`);
    copy.classList.add('reveal');copy.style.setProperty('--reveal-delay','.15s');
  });
  $$('.couple .person').forEach((person,index)=>person.style.setProperty('--reveal-x',`${index?80:-80}px`));
  // Keep the timeline row stationary; only its artwork and date enter.
  $$('.event').forEach((row, index) => {
    row.classList.remove('reveal', 'unroll-scroll');
    for (const el of $$('.event-scroll,.event-date', row)) {
      el.classList.add('reveal');
      el.style.setProperty('--reveal-x', `${(index % 2 ? 1 : -1) * (el.matches('.event-scroll') ? 80 : -60)}px`);
      if (el.matches('.event-date')) el.style.setProperty('--reveal-delay', '.15s');
    }
  });
  const eventScrolls = $$('.event-scroll');
  const timelineCar = $('.timeline-car');
  const eventTimeline = $('.event-timeline');
  let unrollFrame = 0, unrollTime = 0;
  const unrollStates = new Map(eventScrolls.map(card => [card, { value: 0, velocity: 0 }]));
  const carState = { value: 0, velocity: 0 };
  function updateEventUnroll(time) {
    unrollFrame = 0;
    const dt = unrollTime ? (time - unrollTime) / 1000 : 1 / 60;
    unrollTime = time;
    const viewportHeight = window.innerHeight;
    let moving = false;
    const measures = eventScrolls.map(card => ({ card, top: RoyalMotion.layoutTop(card) - scrollY }));
    measures.forEach(({card, top}) => {
      const target = reducedMotion.matches ? 1 : Math.max(0, Math.min(1,
        (viewportHeight * .9 - top) / (viewportHeight * .65)));
      const state = unrollStates.get(card);
      if (reducedMotion.matches) RoyalMotion.jump(state, target);
      else moving = RoyalMotion.spring(state, target, dt, 70, 20) || moving;
      const progress = Math.max(0, Math.min(1, state.value));
      card.style.setProperty('--unroll-y', `${(-433.083 * (1 - progress)).toFixed(3)}%`);
      card.style.setProperty('--unroll-clip', `${(100 * Math.max(0, 1 - (28 + 1152 * progress) / 1110)).toFixed(2)}%`);
      card.style.setProperty('--unroll-opacity', Math.max(0, Math.min(1, (progress - .45) / .4)).toFixed(3));
      card.style.setProperty('--roll-angle', (-1.2 * (1 - progress)).toFixed(3) + 'deg');
      card.classList.toggle('ink-visible', progress > .52);
    });
    if (timelineCar && eventTimeline) {
      const timelineTop = RoyalMotion.layoutTop(eventTimeline);
      const travel = Math.max(0, eventTimeline.offsetHeight - timelineCar.offsetHeight);
      const target = Math.max(0, Math.min(1, (scrollY + viewportHeight * .7 - timelineTop) / (eventTimeline.offsetHeight + viewportHeight * .1)));
      if (reducedMotion.matches) RoyalMotion.jump(carState, target);
      else moving = RoyalMotion.spring(carState, target, dt, 90, 24) || moving;
      const carTop = carState.value * travel;
      timelineCar.style.setProperty('--car-top', `${carTop.toFixed(1)}px`);
      eventTimeline.style.setProperty('--timeline-progress', carState.value);
    }
    if (moving && !document.hidden) unrollFrame = requestAnimationFrame(updateEventUnroll);
    else unrollTime = 0;
  }
  function scheduleEventUnroll() {
    if (!unrollFrame) unrollFrame = requestAnimationFrame(updateEventUnroll);
  }
  window.addEventListener('scroll', scheduleEventUnroll, { passive: true });
  window.addEventListener('resize', scheduleEventUnroll);
  document.addEventListener('visibilitychange', () => { unrollTime = 0; scheduleEventUnroll(); });
  document.fonts.ready.then(scheduleEventUnroll);
  reducedMotion.addEventListener?.('change', scheduleEventUnroll);
  $('#back-top')?.addEventListener('click', event => { event.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' }); });
  updateCountdown(); const countdownTimer=setInterval(updateCountdown,1000);addEventListener('pagehide',()=>clearInterval(countdownTimer),{once:true}); revealVisibleElements(); scheduleEventUnroll();
})();
