(() => {
  'use strict';
  const template = window.NoorMahalTemplate;
  if (!template) return;
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), touch=matchMedia('(pointer: coarse)');
  const body=document.body, intro=$('#opening'), film=$('#opening-film'), seal=$('#open-seal');
  const source = $('source', film), loadingNote = $('#loading-note');
  const chapters=$$('.chapter'), contents=$('#contents'), photoDialog=$('#photo-dialog'), audio=$('#ambience');
  const lanterns=[];
  let entered=false,begun=false,gentle=false,wantedSound=false,hideTimer=0;
  let photoIndex=0,dateOpen=false,burstFrame=0,burstCount=0,suppressPhoto=0;
  let dateKey = template.dateStateKey(), openingRequest = 0;
  const still=()=>gentle||reduced.matches;
  const anyDialog=()=>!!$('dialog[open]');
  const stopped=()=>document.hidden||!entered||anyDialog();
  const announce=text=>{$('#announcement').textContent=text;};
  body.classList.add('js');
  chapters.forEach(el=>el.inert=true);$('.guest-controls').inert=true;
  function gesture(selector, value) {
    const target = $(selector);
    if (!target.hasAttribute('data-ea-custom-text') && target.textContent !== value) target.textContent = value;
  }
  function language() {
    gesture('.scroll-cue span', touch.matches ? 'Swipe up to discover' : 'Scroll to discover');
    gesture('.opening-cue > span', touch.matches ? 'Turn the pearl clockwise, or tap to enter' : 'Turn the pearl clockwise, or click to enter');
    gesture('#date-instruction', touch.matches ? 'Slide the pearl to the right,\nor tap it to untie our date.' : 'Slide the pearl to the right,\nor click it to untie our date.');
    gesture('#reveal-date', touch.matches ? 'Or tap to reveal' : 'Or click to reveal');
    const multiple = template.photoIndices().length > 1;
    gesture('.photo-hint', touch.matches ? (multiple ? 'Swipe photographs · tap to enlarge.' : 'Tap to enlarge.') : (multiple ? 'Drag photographs · click to enlarge.' : 'Click to enlarge.'));
  }
  language();
  touch.addEventListener('change', language);

  function paintOpening(p){
    const fade=clamp(p/.18);intro.style.setProperty('--opening-fade',fade.toFixed(4));
    const cw=Math.min(innerWidth,640,innerHeight*9/16),ch=cw*16/9;
    const fill=Math.max(1,innerHeight/ch),progress=clamp((p-.76)/.22);
    intro.style.setProperty('--stage-scale',(1+(fill-1)*progress).toFixed(4));
  }
  function sync(){
    body.classList.toggle('motion-paused',document.hidden||anyDialog());
    scheduleReadingMotion();
    lanterns.forEach(item=>{
      const moving=!stopped()&&!still()&&item.scene.classList.contains('in-view');
      if(moving!==item.moving){item.img.src=moving?'assets/lantern-loop.webp':'assets/lantern-rest.webp';item.moving=moving;}
    });
    if (wantedSound && !document.hidden && !anyDialog() && !window.EAMusic?.suppressesNative()) startSound();
    else audio.pause();
  }
  function paintSound(){const b=$('#sound');b.textContent=wantedSound?'Sound on':'Sound off';b.setAttribute('aria-pressed',String(wantedSound));}
  function finish(instant=false){
    if(entered)return;
    openingRequest++;
    entered=true;begun=false;film.pause();paintOpening(1);
    body.classList.remove('opening-locked','opening-playing');body.classList.add('entered');
    chapters.forEach(el=>el.inert=false);$('.guest-controls').inert=false;
    scrollTo({top:0,behavior:'instant'});loadingNote.textContent='';
    if(instant||still())intro.hidden=true;
    else{intro.classList.add('leaving');hideTimer=setTimeout(()=>{intro.hidden=true;},650);}
    sync();
  }
  function trackFilm(request) {
    if (!begun || request !== openingRequest) return;
    paintOpening(clamp(film.currentTime / (film.duration || 5)));
    requestAnimationFrame(() => trackFilm(request));
  }
  function playOpening() {
    const request = openingRequest;
    film.play().catch(error => {
      if (request === openingRequest && begun && !document.hidden && error.name !== 'AbortError') finish();
    });
  }
  function begin(){
    if(begun||entered)return;
    if(still()){finish(true);return;}
    begun = true;
    seal.disabled = true;
    loadingNote.textContent = 'Opening our little world…';
    const request = ++openingRequest;
    if (film.error || film.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) film.load();
    if (!document.hidden) playOpening();
    requestAnimationFrame(() => trackFilm(request));
  }
  film.addEventListener('playing', () => {
    if (!begun) return;
    body.classList.add('opening-playing');
    loadingNote.textContent = '';
  });
  film.addEventListener('waiting', () => {
    if (begun) loadingNote.textContent = 'Opening our little world…';
  });
  for (const event of ['ended', 'error']) film.addEventListener(event, () => { if (begun) finish(); });
  source.addEventListener('error', () => { if (begun && film.readyState < 2) finish(); });
  $('#skip-opening').addEventListener('click',()=>finish(true));
  let sealDrag=null,suppressSeal=0;
  seal.addEventListener('pointerdown',e=>{
    if(begun||entered)return;
    const r=seal.getBoundingClientRect();sealDrag={x:e.clientX,y:e.clientY,cx:r.left+r.width/2,cy:r.top+r.height/2,last:Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2),turn:0,moved:0};
    seal.setPointerCapture(e.pointerId);
  });
  seal.addEventListener('pointermove',e=>{
    if(!sealDrag||begun)return;
    const a=Math.atan2(e.clientY-sealDrag.cy,e.clientX-sealDrag.cx);let d=a-sealDrag.last;
    if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;
    sealDrag.turn=clamp(sealDrag.turn+d,0,Math.PI);sealDrag.last=a;sealDrag.moved=Math.hypot(e.clientX-sealDrag.x,e.clientY-sealDrag.y);
    intro.style.setProperty('--seal-turn',`${sealDrag.turn*180/Math.PI}deg`);
    if(film.readyState>=1)film.currentTime=clamp(sealDrag.turn/(Math.PI*.48))*.48;
  });
  function endSeal(cancelled=false){
    if(!sealDrag)return;
    const open=!cancelled&&sealDrag.turn>Math.PI*.28,moved=sealDrag.moved;sealDrag=null;
    if(open){suppressSeal=Date.now()+400;begin();}
    else if(moved>8||cancelled){suppressSeal=Date.now()+400;if(film.readyState>=1)film.currentTime=0;intro.style.setProperty('--seal-turn','0deg');paintOpening(0);}
  }
  seal.addEventListener('pointerup',()=>endSeal());seal.addEventListener('pointercancel',()=>endSeal(true));
  seal.addEventListener('click',()=>{if(Date.now()>suppressSeal)begin();});
  $('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    finish(true);
    requestAnimationFrame(() => jumpTo(event.currentTarget?.hash || $('.skip-link').hash, 'instant'));
  });
  addEventListener('resize',()=>{if(!entered)paintOpening(begun?clamp(film.currentTime/(film.duration||5)):0);});

  // Every physical reading surface arrives before its own wording; a brief
  // partial view can begin the invitation, avoiding an empty sheet on quick swipes.
  $$('[data-reveal-group]').forEach(group=>$$(':scope>[data-reveal]',group).forEach((el,i)=>el.style.setProperty('--reveal-delay',`${i*110}ms`)));
  $$('.paper-content>[data-line]').forEach((el,i)=>el.style.setProperty('--line',i));
  const letter = $('.arch-letter'), vows = $('#promise'), whispers = $('.vow-whispers', vows);
  const controls = $('.guest-controls');
  $(':scope > i', whispers).dataset.reveal = '';
  const vowLines = $$(':scope > [data-reveal]', whispers);
  vowLines.forEach((node, index) => node.style.setProperty('--reveal-delay', `${index * 440}ms`));
  const revealNodes=$$('[data-reveal]'),materialNodes=$$('.motion-object');
  const inkObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (still() || entry.isIntersecting) entry.target.classList.add('revealed');
    else if (vows.contains(entry.target)) entry.target.classList.remove('revealed');
  }), {threshold:0,rootMargin:'0px 0px -3% 0px'});
  const materialObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(still()||e.isIntersecting)e.target.classList.add('arrived');}),{threshold:0,rootMargin:'0px 0px -3% 0px'});
  const observedInk = revealNodes.filter(node => !whispers.contains(node));
  const observedMaterials = materialNodes.filter(node => node !== letter);
  observedInk.forEach(node => inkObserver.observe(node));
  observedMaterials.forEach(node => materialObserver.observe(node));
  revealNodes.forEach(node => node.addEventListener('focusin', () => node.classList.add('revealed')));
  materialNodes.forEach(node => node.addEventListener('focusin', () => node.classList.add('arrived')));

  let readingFrame = 0;
  function scheduleReadingMotion() {
    if (!readingFrame) readingFrame = requestAnimationFrame(updateReadingMotion);
  }
  function updateReadingMotion() {
    readingFrame = 0;
    if (stopped() || still()) return;
    const top = window.visualViewport?.offsetTop || 0;
    const height = window.visualViewport?.height || innerHeight;
    const bottom = top + height;
    if (!letter.closest('[hidden]')) {
      const box = letter.getBoundingClientRect();
      const visible = Math.min(bottom, box.bottom) - Math.max(top, box.top);
      if (box.top >= bottom || box.bottom <= top + 1) letter.classList.remove('arrived');
      else if (visible >= Math.min(box.height * .35, height * .28)) letter.classList.add('arrived');
    }
    if (!vows.hidden) {
      const box = whispers.getBoundingClientRect(), controlBounds = controls.getBoundingClientRect();
      const readingBottom = controlBounds.height ? Math.min(bottom, controlBounds.top) : bottom;
      const visible = Math.min(readingBottom, box.bottom) - Math.max(top, box.top);
      if (box.top >= bottom || (box.bottom <= top && vows.getBoundingClientRect().bottom <= top + 1)) {
        vowLines.forEach(node => node.classList.remove('revealed'));
      } else if (visible > 0 && visible >= Math.min(box.height * .6, height * .45)) {
        vowLines.forEach(node => node.classList.add('revealed'));
      }
    }
  }
  addEventListener('scroll', scheduleReadingMotion, { passive: true });
  addEventListener('resize', scheduleReadingMotion);
  window.visualViewport?.addEventListener('resize', scheduleReadingMotion);

  // Original, shared neutral cutouts stay near the edges and pause offscreen.
  const scenes=$$('.scene');
  scenes.forEach((scene,index)=>{
    const layer=document.createElement('div');layer.className='ambient';layer.setAttribute('aria-hidden','true');
    for(let i=0;i<3;i++){const p=document.createElement('span');p.className='petal';p.style.setProperty('--edge',`${i%2?94:3+i*2}%`);p.style.setProperty('--duration',`${19+i*3.7}s`);p.style.setProperty('--delay',`${-i*6.2-index*2.1}s`);layer.append(p);}
    if(scene.matches('.invitation,.memories,.reply'))['left','right'].forEach(side=>{const im=document.createElement('img');im.className=`ambient-jasmine ${side}`;im.src='assets/jasmine-trail.webp';im.alt='';im.loading='lazy';layer.append(im);});
    if(scene.matches('.hero,.invitation,.celebrations')){const b=document.createElement('span');b.className='bird';b.innerHTML='<span></span>';layer.append(b);}
    if(scene.matches('.invitation,.memories')){const b=document.createElement('span');b.className='butterfly';['left','right'].forEach(side=>{const w=document.createElement('span');w.className=`wing-${side}`;const im=document.createElement('img');im.src='assets/garden-butterfly-v2.webp';im.alt='';im.loading='lazy';w.append(im);b.append(w);});layer.append(b);}
    if(scene.matches('.date-scene,.farewell'))['left','right'].forEach(side=>{const h=document.createElement('span');h.className=`ambient-lantern ${side}`;const im=document.createElement('img');im.src='assets/lantern-rest.webp';im.alt='';im.width=144;im.height=320;h.append(im);layer.append(h);lanterns.push({img:im,scene,moving:false});});
    if(scene.matches('.venue')){const h=document.createElement('span');h.className='note-lantern';h.setAttribute('aria-hidden','true');const im=document.createElement('img');im.src='assets/lantern-rest.webp';im.alt='';im.width=144;im.height=320;h.append(im);$('.arrival-note',scene).prepend(h);lanterns.push({img:im,scene,moving:false});}
    scene.append(layer);
    new ResizeObserver(()=>{scene.style.setProperty('--fall',`${scene.clientHeight+50}px`);scene.style.setProperty('--fly',`${scene.clientWidth+100}px`);}).observe(scene);
  });
  const sceneObserver=new IntersectionObserver(entries=>{entries.forEach(e=>e.target.classList.toggle('in-view',e.isIntersecting));sync();},{threshold:0});scenes.forEach(el=>sceneObserver.observe(el));

  const pearl = $('#date-pearl'), dateScene = $('#date'), dateInstruction = $('#date-instruction'), keepsake = $('#date-keepsake');
  let ribbonDrag = null, suppressDate = 0;
  function reflectDate(open) {
    dateOpen = open;
    dateScene.classList.toggle('date-open', open);
    $('.date-writing').setAttribute('aria-hidden', String(!open));
    pearl.disabled = open;
    dateInstruction.hidden = open;
    $('#reveal-date').hidden = open;
    $('#date-after').hidden = !open;
    if (!open) $('#date-keepsake').style.setProperty('--ribbon-shift', '0px');
  }
  function revealDate(celebrate=true){
    if(dateOpen || dateScene.hidden)return;
    const before = keepsake.getBoundingClientRect();
    const top = window.visualViewport?.offsetTop || 0;
    const bottom = top + (window.visualViewport?.height || innerHeight);
    reflectDate(true);
    if (before.top >= top - 1 && before.top < bottom) {
      const shift = keepsake.getBoundingClientRect().top - before.top;
      if (Math.abs(shift) > 1) scrollBy({ top: shift, behavior: 'instant' });
    }
    const text = template.dateAnnouncement();
    if (text) announce(text);
    if(celebrate)shower();
  }
  pearl.addEventListener('pointerdown',e=>{if(dateOpen)return;ribbonDrag={x:e.clientX,y:e.clientY,dx:0};pearl.setPointerCapture(e.pointerId);});
  pearl.addEventListener('pointermove',e=>{if(!ribbonDrag)return;ribbonDrag.dx=clamp(e.clientX-ribbonDrag.x,0,120);$('#date-keepsake').style.setProperty('--ribbon-shift',`${ribbonDrag.dx}px`);});
  function endRibbon(cancelled=false){if(!ribbonDrag)return;const dx=ribbonDrag.dx;ribbonDrag=null;if(!cancelled&&dx>44){suppressDate=Date.now()+400;revealDate();}else if(dx>7||cancelled){suppressDate=Date.now()+400;$('#date-keepsake').style.setProperty('--ribbon-shift','0px');}}
  pearl.addEventListener('pointerup',()=>endRibbon());pearl.addEventListener('pointercancel',()=>endRibbon(true));pearl.addEventListener('click',()=>{if(Date.now()>suppressDate)revealDate();});$('#reveal-date').addEventListener('click',()=>revealDate());
  function resetDate() {
    ribbonDrag = null;
    suppressDate = 0;
    reflectDate(false);
    stopBurst();
  }
  const petalImage=new Image();petalImage.src='assets/jasmine-petal-v2.webp';
  function stopBurst(){cancelAnimationFrame(burstFrame);$('#celebration').hidden=true;}
  function shower(){
    if(still()||document.hidden)return;
    stopBurst();burstCount++;dateScene.dataset.celebrations=String(burstCount);
    const c=$('#celebration'),ctx=c.getContext('2d');if(!ctx)return;
    const dpr=Math.min(devicePixelRatio||1,2);c.width=innerWidth*dpr;c.height=innerHeight*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);c.hidden=false;
    const r=$('#date-keepsake').getBoundingClientRect(),origin={x:r.left+r.width/2,y:clamp(r.top+r.height/2,50,innerHeight-70)};
    const bits=Array.from({length:70},(_,i)=>({x:origin.x,y:origin.y,vx:(Math.random()-.5)*7,vy:-4-Math.random()*6,angle:Math.random()*6.28,s:6+Math.random()*8,spin:(Math.random()-.5)*.13}));
    let start=0,last=0;
    function step(now){if(document.hidden||still()){stopBurst();return;}if(!start)start=now;const dt=last?Math.min(2,(now-last)/16.67):1;last=now;ctx.clearRect(0,0,innerWidth,innerHeight);const alpha=1-clamp((now-start-1400)/1200);
      bits.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.12*dt;p.angle+=p.spin*dt;ctx.save();ctx.globalAlpha=alpha*.85;ctx.translate(p.x,p.y);ctx.rotate(p.angle);if(petalImage.complete&&petalImage.naturalWidth)ctx.drawImage(petalImage,-p.s/2,-p.s/2,p.s,p.s*1.35);ctx.restore();});
      if(now-start<2600)burstFrame=requestAnimationFrame(step);else stopBurst();
    }burstFrame=requestAnimationFrame(step);
  }

  function countdown() {
    const weddingDate = template.weddingDate();
    const total = weddingDate ? Math.max(0, Math.floor((+weddingDate - Date.now()) / 60000)) : 0;
    $('#days').textContent = Math.floor(total / 1440);
    $('#hours').textContent = String(Math.floor(total % 1440 / 60)).padStart(2, '0');
    $('#minutes').textContent = String(total % 60).padStart(2, '0');
  }
  countdown();
  setInterval(countdown, 30000);

  const gallery = $('#gallery-photo'), photoStage = $('.gallery-mat'), galleryCaption = $('#gallery-caption');
  const photos = $$('[data-noor-photo]'), captions = $$('[data-noor-caption]');
  function selectPhoto(index, animate = true) {
    const indices = template.photoIndices();
    photoIndex = indices.includes(index) ? index : indices[0];
    for (const [index, image] of photos.entries()) {
      const active = index === photoIndex;
      image.hidden = !active;
      if (active) image.id = 'gallery-image';
      else image.removeAttribute('id');
      captions[index].hidden = !active || !captions[index].textContent;
      const choice = $('[data-photo="' + index + '"]');
      choice.setAttribute('aria-pressed', String(active));
      if (indices.includes(index)) {
        if (!$('img', choice)) { const thumbnail = document.createElement('img'); thumbnail.alt = ''; choice.replaceChildren(thumbnail); }
        const thumbnail = $('img', choice);
        if (thumbnail.getAttribute('src') !== image.getAttribute('src')) thumbnail.src = image.src;
      }
    }
    galleryCaption.hidden = photoIndex === undefined || !captions[photoIndex]?.textContent;
    const selected = photos[photoIndex];
    if (!selected) return;
    gallery.setAttribute('aria-label', 'Enlarge ' + selected.alt);
    gallery.classList.toggle('portrait-selected', photoIndex === 0);
    if (animate && !still()) {
      gallery.classList.remove('changed');
      requestAnimationFrame(() => gallery.classList.add('changed'));
    }
  }
  function cyclePhoto(delta) {
    const indices = template.photoIndices(), count = indices.length;
    if (count > 1) selectPhoto(indices[(indices.indexOf(photoIndex) + delta + count) % count]);
  }
  selectPhoto(0, false);
  $$('[data-photo]').forEach(button => button.addEventListener('click', () => selectPhoto(Number(button.dataset.photo))));
  gallery.addEventListener('click', () => {
    const selected = photos[photoIndex];
    if (!selected || Date.now() < suppressPhoto) return;
    $('#large-photo').src = selected.currentSrc || selected.src;
    $('#large-photo').alt = selected.alt;
    $('#photo-caption').textContent = captions[photoIndex].textContent;
    photoDialog.showModal();
    sync();
  });
  let photoDrag;
  photoStage.style.touchAction = 'pan-y';
  photoStage.addEventListener('pointerdown', event => {
    if (event.button === 0 && template.photoIndices().length > 1) photoDrag = { x: event.clientX, y: event.clientY, dx: 0, horizontal: false };
  });
  photoStage.addEventListener('pointermove', event => {
    if (!photoDrag) return;
    const dx = event.clientX - photoDrag.x, dy = event.clientY - photoDrag.y;
    if (!photoDrag.horizontal) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { photoDrag = undefined; return; }
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        photoDrag.horizontal = true;
        photoStage.setPointerCapture(event.pointerId);
      }
    }
    if (photoDrag.horizontal) photoDrag.dx = dx;
  });
  photoStage.addEventListener('pointerup', () => {
    const drag = photoDrag;
    photoDrag = undefined;
    if (!drag?.horizontal) return;
    suppressPhoto = Date.now() + 500;
    if (Math.abs(drag.dx) > 45) cyclePhoto(drag.dx < 0 ? 1 : -1);
  });
  photoStage.addEventListener('pointercancel', () => { photoDrag = undefined; });
  photoStage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const indices = template.photoIndices();
    if (indices.length < 2) return;
    event.preventDefault();
    if (event.key === 'Home' || event.key === 'End') selectPhoto(event.key === 'Home' ? indices[0] : indices.at(-1));
    else cyclePhoto(event.key === 'ArrowRight' ? 1 : -1);
  });

  function jumpTo(hash, behavior = still() ? 'instant' : 'smooth') {
    const target = hash && document.getElementById(hash.slice(1));
    if (!target || target.hidden) return;
    target.scrollIntoView({ behavior, block: 'start' });
    try { history.replaceState(null, '', location.pathname + location.search + hash); } catch { /* A guest iframe may not rewrite its URL. */ }
  }
  $('#contents-open').addEventListener('click', () => { contents.showModal(); sync(); });
  $$('dialog').forEach(dialog => {
    $('.dialog-close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', sync);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });
  $$('#contents nav a').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    contents.close();
    jumpTo(link.hash);
    sync();
  }));
  $('.scroll-cue').addEventListener('click', event => { event.preventDefault(); jumpTo(event.currentTarget.hash); });

  function setGentle(value) {
    gentle = value;
    body.classList.toggle('gentle', still());
    $('#gentle-motion').checked = gentle;
    if (still()) {
      revealNodes.forEach(node => node.classList.add('revealed'));
      materialNodes.forEach(node => node.classList.add('arrived'));
      stopBurst();
      if (begun) finish(true);
    }
    sync();
  }
  $('#gentle-motion').addEventListener('change', event => setGentle(event.target.checked));
  reduced.addEventListener('change', () => setGentle(gentle));
  function stopSound() {
    wantedSound = false;
    audio.pause();
    paintSound();
  }
  window.EAMusic?.registerNative(stopSound);
  addEventListener('pagehide', stopSound);
  function startSound(manual = false) {
    if (!audio.paused) return;
    wantedSound = true;
    paintSound();
    audio.volume = .16;
    audio.play().catch(error => {
      if (!wantedSound || !audio.paused || error.name === 'AbortError') return;
      stopSound();
      if (manual) announce('Sound could not start. Please try again.');
    });
  }
  const sound = $('#sound');
  const stopAutomaticSound = window.EAMusic?.onNativeGesture?.(sound, () => {
    if (!anyDialog() && !wantedSound) startSound();
  });
  sound.addEventListener('click', () => {
    if (window.EAMusic?.suppressesNative()) return;
    if (wantedSound) { stopAutomaticSound?.(); stopSound(); }
    else startSound(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (begun) {
      if (document.hidden) film.pause();
      else playOpening();
    }
    if (document.hidden) stopBurst();
    sync();
  });
  document.addEventListener('noor:rsvp-sent', () => {
    if (still()) return;
    const form = $('#reply-form');
    form.classList.remove('reply-saved');
    requestAnimationFrame(() => form.classList.add('reply-saved'));
  });

  function replay() {
    if (!template.openingEnabled()) return;
    openingRequest++;
    $$('dialog[open]').forEach(dialog => dialog.close());
    clearTimeout(hideTimer);
    stopBurst();
    entered = false; begun = false;
    body.classList.remove('entered','opening-playing');
    body.classList.add('opening-locked');
    chapters.forEach(el => { el.inert = true; });
    $('.guest-controls').inert = true;
    intro.hidden = false;
    seal.disabled = false;
    intro.classList.remove('leaving');
    film.pause();
    if (film.readyState >= 1) film.currentTime = 0;
    intro.style.setProperty('--seal-turn', '0deg');
    paintOpening(0);
    resetDate();
    burstCount = 0;
    delete dateScene.dataset.celebrations;
    for (const node of revealNodes) node.classList.remove('revealed');
    for (const node of materialNodes) node.classList.remove('arrived');
    for (const node of observedInk) { inkObserver.unobserve(node); inkObserver.observe(node); }
    for (const node of observedMaterials) { materialObserver.unobserve(node); materialObserver.observe(node); }
    selectPhoto(0, false);
    document.dispatchEvent(new Event('noor:replay'));
    scrollTo({ top: 0, behavior: 'instant' });
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* See embedded guest navigation above. */ }
    sync();
    seal.focus({ preventScroll: true });
  }
  $$('.replay').forEach(button => button.addEventListener('click', replay));
  let visibleEditorSection;
  window.NoorMahalScenes = {
    showSection(section) {
      if (!section || section === visibleEditorSection) return;
      const behavior = visibleEditorSection && !still() ? 'smooth' : 'instant';
      visibleEditorSection = section;
      window.NoorCeremonies?.release();
      if (section === 'opening' && entered) replay();
      else if (section !== 'opening' && !entered) finish(true);
      template.showSection(section, behavior);
    }
  };
  if (template.builder) {
    window.EverafterRevealLayer = node => {
      if (!node || node.closest('#journey > .chapter[hidden]')) return;
      if (node.closest('.opening')) { if (entered) replay(); return; }
      if (!entered) finish(true);
      const photoId = node.dataset.noorPhoto ?? node.dataset.noorCaption;
      if (photoId !== undefined) selectPhoto(Number(photoId), false);
      window.NoorCeremonies?.reveal(node, !node.closest('.palace-open, .palace-door, [data-noor-art="door-backing"]'));
      node.closest('[data-reveal]')?.classList.add('revealed');
      node.closest('.motion-object')?.classList.add('arrived');
      if (node.closest('.date-writing, #date-after, [data-noor-art="date-writing"]')) reflectDate(true);
      else if (node.closest('#date-instruction, #date-pearl, #reveal-date, .date-ribbon, .date-leaf')) reflectDate(false);
    };
    ['pointerdown', 'wheel', 'keydown'].forEach(type => document.addEventListener(type, () => window.NoorCeremonies?.release(), { passive: true }));
  }
  document.addEventListener('noor:configuration', () => {
    const key = template.dateStateKey();
    if (key !== dateKey) {
      dateKey = key;
      resetDate();
    }
    if (!template.openingEnabled() && !entered) finish(true);
    if (photoDialog.open && $('#moments').hidden) photoDialog.close();
    selectPhoto(photoIndex, false);
    countdown();
    language();
  });
  const hero = $('#welcome'), heroNames = $('.hero-names'), heroDate = $('.hero-date');
  const vowsHeading = $('.vows-heading');
  const venue = $('.venue-view'), venueTitle = $('.venue-title');
  let fitFrame = 0;
  function fitScenes() {
    fitFrame = 0;
    hero.classList.remove('long-identity');
    const longNames = heroNames.offsetHeight > hero.clientHeight * .43;
    const crowdedDate = heroDate.offsetHeight && heroDate.offsetTop < heroNames.offsetTop + heroNames.offsetHeight + 8;
    hero.classList.toggle('long-identity', longNames || crowdedDate);
    intro.classList.toggle('long-identity', longNames);
    vows.classList.remove('long-copy');
    if (!vows.hidden && (vowsHeading.offsetTop + vowsHeading.offsetHeight + 20 > whispers.offsetTop ||
        whispers.offsetTop < 0)) vows.classList.add('long-copy');
    venue.classList.remove('long-copy');
    if (venueTitle.offsetTop < 100 && venue.clientHeight) venue.classList.add('long-copy');
    scheduleReadingMotion();
  }
  function scheduleFit() { if (!fitFrame) fitFrame = requestAnimationFrame(fitScenes); }
  const copyObserver = new MutationObserver(scheduleFit);
  for (const group of [heroNames, heroDate, vowsHeading, whispers, venueTitle]) {
    copyObserver.observe(group, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'hidden'] });
  }
  document.addEventListener('noor:configuration', scheduleFit);
  window.addEventListener('resize', scheduleFit);
  document.fonts.ready.then(scheduleFit);
  fitScenes();
  setGentle(gentle);
  paintOpening(0);
  const params = template.params;
  const pose = params.get('pose');
  if (pose !== null && Number.isFinite(Number(pose))) {
    const progress = clamp(Number(pose));
    if (progress === 1) finish(true);
    else {
      body.classList.add('review-pose');
      const seek = () => { film.pause(); film.currentTime = progress * (film.duration || 5); paintOpening(progress); };
      if (film.readyState >= 1) seek();
      else film.addEventListener('loadedmetadata', seek, { once: true });
    }
  } else if (template.shouldSkipOpening() || location.hash) {
    finish(true);
    if (location.hash) requestAnimationFrame(() => jumpTo(location.hash, 'instant'));
  }
  if (template.builder && template.sectionId) requestAnimationFrame(() => window.NoorMahalScenes.showSection(template.sectionId));
  reflectDate(params.get('datePose') === '1');
})();
