(() => {
  'use strict';
  const template=window.GulistanTemplate;
  if(!template)return;
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const body=document.body,reduced=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer: coarse)');
  const intro=$('#opening'),film=$('#opening-film'),pull=$('#leaf-pull'),chapters=$$('.chapter'),guide=$('#guide'),photoDialog=$('#photo-dialog'),audio=$('#ambience');
  const source = $('source', film), loadingNote = $('#loading-note');
  let entered=false,begun=false,guestGentle=false,wantedSound=false,hideTimer=0,dateOpen=false,burstFrame=0,photoIndex=0;
  let openingRequest = 0;
  const still=()=>guestGentle||reduced.matches,dialogOpen=()=>!!$('dialog[open]');
  const announce=t=>{$('#announcement').textContent=t;};
  body.classList.add('js');chapters.forEach(c=>c.inert=true);$('.guest-controls').inert=true;
  if(!coarse.matches){$('.discover>span').textContent='Scroll to wander';$('.opening-instruction>span').textContent='Slide the brass leaf left, or click to enter';$('.gallery-gesture>span').textContent='Drag postcards · click to enlarge';}

  function sync(){
    const paused=document.hidden||dialogOpen();body.classList.toggle('motion-paused',paused);
    schedulePromiseMotion();
    if (wantedSound && !paused && !window.EAMusic?.suppressesNative()) startSound();
    else audio.pause();
  }
  function paintSound(){const b=$('#sound');b.textContent=wantedSound?'Sound on':'Sound off';b.setAttribute('aria-pressed',String(wantedSound));}
  function paintOpening(p){
    intro.style.setProperty('--opening-fade',clamp(p/.2).toFixed(4));
    const cw=Math.min(innerWidth,640,innerHeight*9/16),ch=cw*16/9,fill=Math.max(1,innerHeight/ch);
    intro.style.setProperty('--cinema-scale',(1+(fill-1)*clamp((p-.78)/.2)).toFixed(4));
  }
  function finish(instant=false){
    if(entered)return;openingRequest++;entered=true;begun=false;film.pause();paintOpening(1);
    body.classList.remove('opening-locked','opening-playing');body.classList.add('entered');chapters.forEach(c=>c.inert=false);$('.guest-controls').inert=false;
    scrollTo({top:0,behavior:'instant'});loadingNote.textContent='';
    if(instant||still())intro.hidden=true;else{intro.classList.add('leaving');hideTimer=setTimeout(()=>{intro.hidden=true;},700);}
    $('#hero-heading').focus({preventScroll:true});sync();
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
    if(entered||begun)return;if(still()){finish(true);return;}
    begun = true;
    pull.disabled = true;
    loadingNote.textContent = 'Unfolding our garden…';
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
  film.addEventListener('waiting', () => { if (begun) loadingNote.textContent = 'Unfolding our garden…'; });
  for (const event of ['ended', 'error']) film.addEventListener(event, () => { if (begun) finish(); });
  source.addEventListener('error', () => { if (begun && film.readyState < 2) finish(); });
  $('#skip-opening').addEventListener('click',()=>finish(true));
  let leafDrag=null,suppressPull=0;
  pull.addEventListener('pointerdown',e=>{if(begun||entered)return;leafDrag={x:e.clientX,y:e.clientY,dx:0,moved:0};pull.setPointerCapture(e.pointerId);});
  pull.addEventListener('pointermove',e=>{
    if(!leafDrag||begun)return;leafDrag.dx=clamp(leafDrag.x-e.clientX,0,130);leafDrag.moved=Math.hypot(e.clientX-leafDrag.x,e.clientY-leafDrag.y);
    intro.style.setProperty('--leaf-shift',`${-leafDrag.dx*.18}px`);
    if(film.readyState>=1)film.currentTime=clamp(leafDrag.dx/90)*1.15;
  });
  function endPull(cancelled=false){
    if(!leafDrag)return;const {dx,moved}=leafDrag;leafDrag=null;
    if(!cancelled&&dx>52){suppressPull=Date.now()+450;begin();}
    else if(moved>7||cancelled){suppressPull=Date.now()+450;if(film.readyState>=1)film.currentTime=0;intro.style.setProperty('--leaf-shift','0px');paintOpening(0);}
  }
  pull.addEventListener('pointerup',()=>endPull());pull.addEventListener('pointercancel',()=>endPull(true));pull.addEventListener('click',()=>{if(Date.now()>suppressPull)begin();});
  $('.skip-link').addEventListener('click',e=>{e.preventDefault();finish(true);const hash=e.currentTarget.hash;requestAnimationFrame(()=>jump(hash,'instant'));});
  $('.discover').addEventListener('click',e=>{e.preventDefault();jump(e.currentTarget.hash,still()?'instant':'smooth');});
  addEventListener('resize',()=>{if(!entered)paintOpening(begun?clamp(film.currentTime/(film.duration||5)):0);});

  $$('[data-reveal-group]').forEach(g=>$$(':scope>[data-reveal]',g).forEach((n,i)=>n.style.setProperty('--delay',`${i*100}ms`)));
  $$('.letter .ink').forEach((n,i)=>n.style.setProperty('--ink',i));
  const promise = $('#promise'), promiseWords = $('.promise-words', promise), controls = $('.guest-controls');
  $(':scope > i', promiseWords).dataset.reveal = '';
  const vowLines = $$(':scope > [data-reveal]', promiseWords);
  vowLines.forEach((node, index) => node.style.setProperty('--delay', `${index * 500}ms`));
  const revealNodes=$$('[data-reveal]');
  const observedReveal = revealNodes.filter(node => !promiseWords.contains(node));
  const revealObserver=new IntersectionObserver(entries=>{for(const e of entries){if(e.target.matches(':focus-within'))continue;e.target.classList.toggle('is-revealed',entered&&(still()||(e.isIntersecting&&e.intersectionRatio>=.13)));}},{threshold:[0,.13],rootMargin:'0px 0px -3% 0px'});
  observedReveal.forEach(node => revealObserver.observe(node));
  revealNodes.forEach(node => node.addEventListener('focusin', () => node.classList.add('is-revealed')));
  let promiseFrame = 0;
  function schedulePromiseMotion() {
    if (!promiseFrame) promiseFrame = requestAnimationFrame(updatePromiseMotion);
  }
  function updatePromiseMotion() {
    promiseFrame = 0;
    if (!entered || still() || document.hidden || dialogOpen() || promise.hidden) return;
    const top = window.visualViewport?.offsetTop || 0;
    const height = window.visualViewport?.height || innerHeight;
    const bottom = top + height;
    const box = promiseWords.getBoundingClientRect(), controlBounds = controls.getBoundingClientRect();
    const readingBottom = controlBounds.height ? Math.min(bottom, controlBounds.top) : bottom;
    const visible = Math.min(readingBottom, box.bottom) - Math.max(top, box.top);
    if (box.top >= bottom || (box.bottom <= top && promise.getBoundingClientRect().bottom <= top + 1)) {
      vowLines.forEach(node => node.classList.remove('is-revealed'));
    } else if (visible > 0 && visible >= Math.min(box.height * .6, height * .45)) {
      vowLines.forEach(node => node.classList.add('is-revealed'));
    }
  }
  addEventListener('scroll', schedulePromiseMotion, { passive: true });
  addEventListener('resize', schedulePromiseMotion);
  window.visualViewport?.addEventListener('resize', schedulePromiseMotion);

  // The frosted vellum is an original raster asset. Only deliberate strokes
  // erase it; no saved completion state can open a fresh invitation's date.
  const frost=$('#date-frost'),ctx=frost.getContext('2d'),vellum=$('[data-gulistan-art="date-frost"]');
  const dateScene = $('#our-date'), keepsake = $('#date-keepsake'), dateInstruction = $('#date-instruction');
  let scratchW=1,scratchH=1,scratchDpr=1,stroke=null,strokes=[],coverage=new Set();
  const cellsX=16,cellsY=12;
  function brush(){return Math.max(38,scratchW*.15);}
  function coverPoint(p){
    const rx=brush()/2/scratchW,ry=brush()/2/scratchH;
    for(let y=0;y<cellsY;y++)for(let x=0;x<cellsX;x++)if(Math.hypot(((x+.5)/cellsX-p.x)/rx,((y+.5)/cellsY-p.y)/ry)<=1)coverage.add(y*cellsX+x);
  }
  function eraseLine(a,b){
    if(!ctx)return;ctx.save();ctx.globalCompositeOperation='destination-out';ctx.lineWidth=brush();ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(a.x*scratchW,a.y*scratchH);ctx.lineTo(b.x*scratchW+.01,b.y*scratchH+.01);ctx.stroke();ctx.restore();
    const count=Math.max(1,Math.ceil(Math.hypot((b.x-a.x)*scratchW,(b.y-a.y)*scratchH)/8));
    for(let i=0;i<=count;i++)coverPoint({x:a.x+(b.x-a.x)*i/count,y:a.y+(b.y-a.y)*i/count});
  }
  function paintScratch(){
    if(!ctx)return;const r=frost.getBoundingClientRect();scratchW=Math.max(1,r.width);scratchH=Math.max(1,r.height);scratchDpr=Math.min(devicePixelRatio||1,1.5);
    frost.width=Math.round(scratchW*scratchDpr);frost.height=Math.round(scratchH*scratchDpr);ctx.setTransform(scratchDpr,0,0,scratchDpr,0,0);
    ctx.fillStyle='#efe4cc';ctx.fillRect(0,0,scratchW,scratchH);if(vellum.complete&&vellum.naturalWidth)ctx.drawImage(vellum,0,0,scratchW,scratchH);
    coverage.clear();for(const path of strokes)for(let i=0;i<path.length;i++)eraseLine(path[Math.max(0,i-1)],path[i]);
    dateScene.classList.add('frost-ready');
  }
  function scratchPoint(e){const r=frost.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width),y:clamp((e.clientY-r.top)/r.height)};}
  frost.addEventListener('pointerdown',e=>{if(dateOpen||!ctx)return;stroke=[scratchPoint(e)];strokes.push(stroke);frost.setPointerCapture(e.pointerId);$('#rub-hint').hidden=true;eraseLine(stroke[0],stroke[0]);});
  frost.addEventListener('pointermove',e=>{if(!stroke||dateOpen)return;const p=scratchPoint(e);eraseLine(stroke[stroke.length-1],p);stroke.push(p);if(coverage.size/(cellsX*cellsY)>.38)revealDate();});
  frost.addEventListener('pointerup',()=>{stroke=null;});frost.addEventListener('pointercancel',()=>{stroke=null;});
  vellum.addEventListener('load',paintScratch);new ResizeObserver(paintScratch).observe(keepsake);
  function revealDate(celebrate=true){
    if(dateOpen || dateScene.hidden)return;
    const before = keepsake.getBoundingClientRect(), top = window.visualViewport?.offsetTop || 0;
    const bottom = top + (window.visualViewport?.height || innerHeight);
    dateOpen=true;stroke=null;dateScene.classList.add('date-open');$('#date-writing').setAttribute('aria-hidden','false');frost.setAttribute('aria-hidden','true');dateInstruction.hidden=true;$('#rub-hint').hidden=true;$('#reveal-date').hidden=true;$('#date-after').hidden=false;
    if (celebrate && before.top >= top - 1 && before.top < bottom) {
      const shift = keepsake.getBoundingClientRect().top - before.top;
      if (Math.abs(shift) > 1) scrollBy({ top: shift, behavior: 'instant' });
    }
    announce(template.dateAnnouncement());if(celebrate)shower();
  }
  $('#reveal-date').addEventListener('click',()=>revealDate());
  function resetDate(){stopBurst();dateOpen=false;stroke=null;strokes=[];coverage.clear();dateScene.classList.remove('date-open');$('#date-writing').setAttribute('aria-hidden','true');frost.setAttribute('aria-hidden','false');dateInstruction.hidden=false;$('#rub-hint').hidden=false;$('#reveal-date').hidden=false;$('#date-after').hidden=true;delete dateScene.dataset.celebrations;paintScratch();}
  const petal=$('[data-gulistan-art="garden-petals"]');
  function stopBurst(){cancelAnimationFrame(burstFrame);burstFrame=0;$('#celebration').hidden=true;}
  function shower(){
    if(still()||document.hidden)return;stopBurst();$('#our-date').dataset.celebrations='1';
    const c=$('#celebration'),g=c.getContext('2d');if(!g)return;const dpr=Math.min(devicePixelRatio||1,1.5);c.width=innerWidth*dpr;c.height=innerHeight*dpr;g.setTransform(dpr,0,0,dpr,0,0);c.hidden=false;
    const r=$('#date-keepsake').getBoundingClientRect(),origin={x:r.left+r.width/2,y:clamp(r.top+r.height/2,60,innerHeight-70)};
    const bits=Array.from({length:68},()=>({x:origin.x,y:origin.y,vx:(Math.random()-.5)*7,vy:-4-Math.random()*6,s:7+Math.random()*9,a:Math.random()*6.28,spin:(Math.random()-.5)*.12}));let start=0,last=0;
    function step(now){if(document.hidden||still()){stopBurst();return;}if(!start)start=now;const dt=last?Math.min(2,(now-last)/16.67):1;last=now;g.clearRect(0,0,innerWidth,innerHeight);g.globalAlpha=.9*(1-clamp((now-start-1500)/1100));
      for(const p of bits){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.13*dt;p.a+=p.spin*dt;g.save();g.translate(p.x,p.y);g.rotate(p.a);if(petal.complete&&petal.naturalWidth)g.drawImage(petal,-p.s/2,-p.s/2,p.s,p.s*1.35);g.restore();}
      if(now-start<2600)burstFrame=requestAnimationFrame(step);else stopBurst();
    }burstFrame=requestAnimationFrame(step);
  }
  function countdown(){const date=template.weddingDate();if(!date)return;const mins=Math.max(0,Math.floor((+date-Date.now())/60000));$('#days').textContent=String(Math.floor(mins/1440)).padStart(2,'0');$('#hours').textContent=String(Math.floor(mins/60)%24).padStart(2,'0');$('#minutes').textContent=String(mins%60).padStart(2,'0');}
  countdown();setInterval(countdown,30000);

  const pictures=$$('[data-gulistan-photo]'),captions=$$('[data-gulistan-caption]'),choices=$$('[data-gallery-choice]');
  function selectPhoto(i,animate=true){
    const available=template.photoIndices();
    photoIndex=available.length?(i+available.length)%available.length:0;
    const visible=available[photoIndex];
    pictures.forEach((image,j)=>{image.hidden=visible!==j;image.id=image.hidden?'':'gallery-image';image.classList.toggle('landscape',j>0);});
    captions.forEach((caption,j)=>{caption.hidden=visible!==j;caption.id=caption.hidden?'':'gallery-caption';});
    choices.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.galleryChoice)===visible)));
    if(visible===undefined)return;
    $('#gallery-photo').setAttribute('aria-label','Enlarge photograph '+(visible+1));
    const card=$('#postcard');card.classList.remove('swapping');
    if(animate&&!still())requestAnimationFrame(()=>card.classList.add('swapping'));
    document.dispatchEvent(new Event('gulistan:layout'));
  }
  choices.forEach(button=>button.addEventListener('click',()=>selectPhoto(template.photoIndices().indexOf(Number(button.dataset.galleryChoice)))));
  let photoDrag=null,suppressPhoto=0;const stage=$('#gallery-stage');
  stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;photoDrag={x:e.clientX,y:e.clientY,dx:0,horizontal:false};});
  stage.addEventListener('pointermove',e=>{if(!photoDrag)return;const dx=e.clientX-photoDrag.x,dy=e.clientY-photoDrag.y;if(!photoDrag.horizontal){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){photoDrag=null;return;}if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.2){photoDrag.horizontal=true;stage.setPointerCapture(e.pointerId);stage.classList.add('dragging');}}if(photoDrag.horizontal){photoDrag.dx=dx;stage.style.setProperty('--drag',`${clamp(dx,-90,90)*.45}px`);stage.style.setProperty('--drag-turn',`${clamp(dx,-90,90)*.035}deg`);}});
  function endPhoto(cancelled=false){if(!photoDrag)return;const d=photoDrag;photoDrag=null;stage.classList.remove('dragging');stage.style.setProperty('--drag','0px');stage.style.setProperty('--drag-turn','0deg');if(d.horizontal){suppressPhoto=Date.now()+500;if(!cancelled&&Math.abs(d.dx)>50)selectPhoto(photoIndex+(d.dx<0?1:-1));}}
  stage.addEventListener('pointerup',()=>endPhoto());stage.addEventListener('pointercancel',()=>endPhoto(true));
  $('.memories').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;if(!e.target.closest('#gallery-stage,.postcard-choices'))return;e.preventDefault();selectPhoto(e.key==='Home'?0:e.key==='End'?template.photoIndices().length-1:photoIndex+(e.key==='ArrowRight'?1:-1));});
  $('#gallery-photo').addEventListener('click',()=>{const picture=$('#gallery-image');if(!picture||Date.now()<suppressPhoto)return;$('#large-photo').src=picture.src;$('#large-photo').alt=picture.alt;$('#photo-caption').textContent=$('#gallery-caption').textContent;photoDialog.showModal();sync();});

  $('#guide-open').addEventListener('click',()=>{guide.showModal();sync();});
  function layoutTop(node){let y=0;for(let n=node;n;n=n.offsetParent)y+=n.offsetTop;return y;}
  function chapterDestination(target){const card=target.matches('.ceremony-stop')?target.querySelector('.event-scroll'):null;return card?Math.max(0,layoutTop(card)-Math.max(24,(innerHeight-card.offsetHeight)/2)):layoutTop(target);}
  function jump(hash,behavior){
    const target=hash&&document.getElementById(hash.slice(1));
    if(!target||target.hidden||!target.matches('.chapter,.ceremony-stop'))return;
    document.dispatchEvent(new CustomEvent('gulistan:navigate',{detail:{id:target.id}}));
    scrollTo({top:chapterDestination(target),behavior});
  }
  $$('.dialog-close').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
  $$('dialog').forEach(d=>{d.addEventListener('close',sync);d.addEventListener('cancel',()=>requestAnimationFrame(sync));d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();});});
  $('#guide nav').addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]');if(!link||link.hidden)return;
    e.preventDefault();guide.close();
    try { history.replaceState(null, '', link.hash); } catch { /* Guest iframe URLs can be read-only. */ }
    requestAnimationFrame(()=>jump(link.hash,still()?'instant':'smooth'));
  });
  function stopSound() {
    wantedSound = false;
    audio.pause();
    paintSound();
  }
  function startSound() {
    if (!audio.paused) return;
    wantedSound = true;
    paintSound();
    audio.volume = .17;
    audio.play().catch(error => {
      if (wantedSound && audio.paused && error.name !== 'AbortError') stopSound();
    });
  }
  const sound = $('#sound');
  window.EAMusic?.registerNative(stopSound);
  addEventListener('pagehide', stopSound);
  const stopAutomaticSound = window.EAMusic?.onNativeGesture?.(sound, () => {
    if (!dialogOpen() && !wantedSound) startSound();
  });
  sound.addEventListener('click', () => {
    if (window.EAMusic?.suppressesNative()) return;
    if (wantedSound) { stopAutomaticSound?.(); stopSound(); }
    else { wantedSound = true; paintSound(); sync(); }
  });
  function syncGentle(){
    const reduceMotion=still();
    body.classList.toggle('gentle',reduceMotion);
    $('#gentle-motion').checked=reduceMotion;
    if(reduceMotion){stopBurst();revealNodes.forEach(n=>n.classList.add('is-revealed'));if(begun)finish(true);}
    sync();
  }
  $('#gentle-motion').addEventListener('change',e=>{guestGentle=e.target.checked;syncGentle();});
  reduced.addEventListener('change',syncGentle);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (begun) film.pause();
      stopBurst();
    } else if (begun && !still()) playOpening();
    sync();
  });

  function replay(){
    if (!template.openingEnabled()) return;
    openingRequest++;
    entered=false;begun=false;clearTimeout(hideTimer);$$('dialog[open]').forEach(d=>d.close());film.pause();if(film.readyState>=1)film.currentTime=0;
    body.classList.remove('entered','opening-playing');body.classList.add('opening-locked');intro.hidden=false;pull.disabled=false;intro.classList.remove('leaving');intro.style.setProperty('--leaf-shift','0px');paintOpening(0);loadingNote.textContent='';
    chapters.forEach(c=>c.inert=true);$('.guest-controls').inert=true;resetDate();announce('');selectPhoto(0,false);
    if (!still()) revealNodes.forEach(node => node.classList.remove('is-revealed'));
    observedReveal.forEach(node => { revealObserver.unobserve(node); revealObserver.observe(node); });
    document.dispatchEvent(new CustomEvent('gulistan:replay'));scrollTo({top:0,behavior:'instant'});
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* Guest iframe URLs can be read-only. */ }
    pull.focus({preventScroll:true});sync();
  }
  $$('.replay').forEach(b=>b.addEventListener('click',replay));
  window.GulistanScenes=Object.freeze({showSection(section){
    if(section==='opening'&&template.openingEnabled()){if(entered)replay();return;}
    finish(true);
    const target=template.sectionTarget(section);
    if(target&&!target.hidden)requestAnimationFrame(()=>jump('#'+target.id,'instant'));
  }});
  if(template.builder){
    document.addEventListener('ea:keepsake-preview-target',event=>{
      const node=event.detail?.element;
      if(!(node instanceof Element))return;
      if(node.closest('#opening')&&entered&&template.openingEnabled()){replay();return;}
      if(!node.closest('#opening'))finish(true);
      const picture=node.closest('[data-gulistan-photo],[data-gulistan-caption]');
      if(picture)selectPhoto(template.photoIndices().indexOf(Number(picture.dataset.gulistanPhoto??picture.dataset.gulistanCaption)),false);
      if(node.closest('.date-writing,.date-after'))revealDate(false);
      else if(node.closest('#date-frost,#date-instruction,#reveal-date,.rub-hint,[data-gulistan-art="date-frost"]'))resetDate();
    });
  }
  document.addEventListener('gulistan:configuration',()=>{
    if(!template.openingEnabled()&&!entered)finish(true);
    if(photoDialog.open&&$('#memories').hidden)photoDialog.close();
    selectPhoto(Math.min(photoIndex,Math.max(0,template.photoIndices().length-1)),false);
    countdown();
    schedulePromiseMotion();
  });
  paintOpening(0);paintSound();syncGentle();
  const q=template.params,pose=q.get('pose');
  if(pose!==null&&Number.isFinite(+pose)){const p=clamp(+pose);if(p===1)finish(true);else{body.classList.add('review-pose');const seek=()=>{film.pause();film.currentTime=p*(film.duration||5);paintOpening(p);};if(film.readyState>=1)seek();else film.addEventListener('loadedmetadata',seek,{once:true});}}
  else if(template.shouldSkipOpening()||location.hash){finish(true);if(location.hash)requestAnimationFrame(()=>jump(location.hash,'instant'));}
  if(template.builder&&template.initialSection)requestAnimationFrame(()=>window.GulistanScenes.showSection(template.initialSection));
  if(q.get('datePose')==='1')revealDate(false);
  selectPhoto(clamp(+q.get('photo')||0,0,Math.max(0,template.photoIndices().length-1)),false);
})();
