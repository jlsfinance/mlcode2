/* Section choreography; scalar scroll springs are supplied by RoyalMotion. */
(() => {
  if(!window.RoyalGatewayRuntime?.ready)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const $$=s=>[...document.querySelectorAll(s)];
 // Give the plaque, invitation copy and scratch card their own layout scenes.
 // Their old negative margins made later sections enter at the wrong positions.
 const invitation=document.querySelector('#invitation');
 if(invitation){
  const board=invitation.querySelector('.date-plaque'),venue=invitation.querySelector('.plaque-venue'),heading=invitation.querySelector('.section-heading'),countdown=invitation.querySelector('.countdown'),scratch=invitation.querySelector('.scratch-card');
  const scene=document.createElement('div');scene.className='plaque-scene';
  const ornament=document.createElement('div');ornament.className='ornamental-line';ornament.setAttribute('aria-hidden','true');ornament.innerHTML='<span>❖</span>';
  const cue=document.createElement('span');cue.className='plaque-scroll-cue';cue.setAttribute('aria-hidden','true');cue.textContent='⌄';
  board.querySelector(':scope>div').append(venue);scene.append(ornament,board,cue);
  const intro=document.createElement('div');intro.className='invitation-intro';
  const rosette=document.createElement('div');rosette.className='rosette-stage';rosette.append(heading.querySelector('.rosette'));
  const copy=document.createElement('div');copy.className='invitation-copy reveal';heading.classList.remove('reveal');countdown.classList.remove('reveal');copy.append(heading,countdown);intro.append(rosette,copy);
  const stage=document.createElement('div');stage.className='scratch-stage';stage.append(scratch);invitation.append(scene,intro,stage);
 }
 const headings=$$('.section-heading h2,.invitation-message,.date-plaque > div > span');
 $$('.family-grid').forEach(grid=>[...grid.children].forEach((card,index)=>{card.style.setProperty('--reveal-delay',`${index*.15}s`);card.style.setProperty('--family-delay',`${.8+index*.15}s`);}));
 for(const frame of $$('.couple .painted-frame')){const window=frame.querySelector('.portrait-window');frame.querySelectorAll(':scope>.portrait-door').forEach(door=>window.append(door));}
 for(const el of headings){
  // Keep bound date/name elements intact so editing still updates their text.
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);let index=0;
  for(const node of nodes){const fragment=document.createDocumentFragment();for(const part of node.textContent.split(/(\s+)/)){if(!part)continue;if(/^\s+$/.test(part)){fragment.append(document.createTextNode(part));continue;}const span=document.createElement('span');span.className='motion-word';span.style.setProperty('--word-index',index++);span.textContent=part;fragment.append(span);}node.replaceWith(fragment);}
 }
 for(const el of $$('.family-name')){
  const words=el.textContent.trim().split(/\s+/);el.replaceChildren();let index=0;
  const position=el.closest('[data-ea-family-index]')?.dataset.eaFamilyIndex;
  const wording=window.RoyalGatewayRuntime.config.presentation?.['family-member-'+position+'-name']?.text;
  el.setAttribute('aria-label',wording ?? words.join(' '));
  words.forEach(word=>{const wrap=document.createElement('span');wrap.className='word-wrap';wrap.setAttribute('aria-hidden','true');wrap.dataset.eaPaintedText='';for(const char of word){const letter=document.createElement('span');letter.className='motion-letter';letter.textContent=char;letter.style.setProperty('--letter-index',index++);wrap.append(letter);}el.append(wrap,document.createTextNode(' '));});
 }
 // The printed content belongs to the velvet sheet, so both are clipped by
 // exactly the same moving roll edge. The cap artwork remains above them.
 for(const copy of $$('.event-copy'))copy.closest('.event-scroll').querySelector('.velvet-body').append(copy);
 const timeline=document.querySelector('.event-timeline');
 const progress=document.createElement('div');progress.className='timeline-progress';progress.setAttribute('aria-hidden','true');timeline?.prepend(progress);
 const paths=[
  '<path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z"/>',
  '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M7 15h2m3 0h2m3 0h1M7 18h2m3 0h2"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
 ];
 for(const card of $$('.venue-card')){
  const art=document.createElement('div');art.className='venue-art';art.setAttribute('aria-hidden','true');
  for(const file of ['jharokha','courtyard']){const image=document.createElement('img');image.src=`assets/reference/gallery/${file}.jpg`;image.alt='';image.loading='lazy';art.append(image);}card.prepend(art);
  for(let i=0;i<4;i++){const gem=document.createElement('span');gem.className='venue-gem';gem.setAttribute('aria-hidden','true');card.append(gem);}
  card.querySelectorAll('.venue-details dt span').forEach((icon,i)=>{icon.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[i]||paths[1]}</svg>`;});
  card.querySelectorAll('.venue-copy>.script,.venue-copy>h3,.venue-copy>.ornamental-line,.venue-details>div,.venue-copy>.gold-button').forEach((el,i)=>{el.dataset.detailMotion='';el.style.transitionDelay=`${200+i*140}ms`;});
  const map=card.querySelector('.venue-map');
  // Observe an unclipped stage: a zero-radius clip can never intersect.
  if(map){const stage=document.createElement('div');stage.className='venue-map-stage';map.before(stage);stage.append(map);}
  if(map){const decoration=document.createElement('div');decoration.className='map-decoration';decoration.setAttribute('aria-hidden','true');decoration.innerHTML='<span class="map-pulse"></span><span class="map-pulse"></span><span class="map-pulse"></span><span class="map-marker"><svg viewBox="0 0 24 24"><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></span><span class="map-compass"><svg viewBox="-50 -50 100 100"><circle r="46" fill="#28040cbb" stroke="#f6d27a" stroke-width="2"/><circle r="39" fill="none" stroke="#f6d27a" stroke-dasharray="1 4"/><path d="M0-34 7 0 0 7-7 0Z" fill="#e3354f"/><path d="M0 34 7 0 0-7-7 0Z" fill="#f6d27a"/><path d="M-34 0 0 7 7 0 0-7Z" fill="#f6d27a"/><path d="M34 0 0 7-7 0 0-7Z" fill="#f6d27a"/><circle r="4" fill="#fff1b8"/><text y="-37" text-anchor="middle" font-size="9" fill="#fff1b8">N</text></svg></span>';map.append(decoration);}
 }
 $$('.countdown-items>div').forEach((el,index)=>el.style.setProperty('--count-index',index));
 const targets=[...headings,...$$('.family-name,.venue-copy,.venue-map-stage,.rsvp-seal,.rosette-stage,.countdown-items>div')];
 const show=el=>{el.classList.add('text-entered','detail-visible');el.querySelector('.venue-map')?.classList.add('detail-visible');el.querySelectorAll('[data-detail-motion]').forEach(child=>child.classList.add('detail-visible'));};
 if(!('IntersectionObserver' in window)||reduced.matches)targets.forEach(show);
 else {
  for(const [list,threshold] of [[headings,.5],[$$('.family-name,.rsvp-seal,.rosette-stage,.countdown-items>div'),0],[$$('.venue-copy'),.3],[$$('.venue-map-stage'),.4]]){
   const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){show(e.target);observer.unobserve(e.target);}},{threshold});list.forEach(el=>observer.observe(el));
  }
 }
 if('IntersectionObserver' in window){const active=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('in-view',e.isIntersecting)));$$('.family-card,.family-group-title,.section-heading,.venue-card,.hero,.person,.story-art,.event-scroll,.rosette-stage,.date-plaque,.countdown-items>div').forEach(el=>active.observe(el));}
 const hero=document.querySelector('.hero');let raf=0,last=0;
 const decorationProgress={value:0,velocity:0};
 const fans=$$('.fan'),plaqueScene=document.querySelector('.plaque-scene'),footer=document.querySelector('.desert-footer');
 const sections=$$('.section-reveal').map(el=>({el,enter:{value:0,velocity:0},exit:{value:0,velocity:0}}));
 const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
 function paint(time){raf=0;if(!hero)return;const dt=last?(time-last)/1000:1/60;last=time;
  const y=Math.max(0,-hero.getBoundingClientRect().top),h=hero.offsetHeight+(plaqueScene?.offsetHeight||330),p=clamp(y/h);
  if(!reduced.matches){hero.style.setProperty('--hero-copy-y',`${.5*Math.min(scrollY,900)}px`);hero.style.setProperty('--hero-copy-alpha',clamp((520-scrollY)/400));hero.style.setProperty('--palace-y',`${-p*60}px`);hero.style.setProperty('--sun-y',`${p*innerWidth*.32}px`);hero.style.setProperty('--sun-alpha',clamp(1-(p-.15)/.3));}
  // Read geometry together, then write styles. Spring updates stop at rest.
  const measurements=sections.map(s=>({s,top:RoyalMotion.layoutTop(s.el)-scrollY,height:s.el.offsetHeight}));let moving=false;
  const pageProgress=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  if(reduced.matches)RoyalMotion.jump(decorationProgress,0);else moving=RoyalMotion.spring(decorationProgress,pageProgress,dt,50,20)||moving;
  const fanAlpha=reduced.matches?1:clamp((scrollY-(h+hero.offsetTop-innerHeight))/(innerHeight*.6))*(footer?clamp((RoyalMotion.layoutTop(document.querySelector('.closing-landscape')||footer)-scrollY-innerHeight*.75)/(innerHeight*.25)):1);
  document.documentElement.style.setProperty('--ambient-alpha',fanAlpha);
  fans.forEach((fan,index)=>{fan.style.setProperty('--fan-angle',`${decorationProgress.value*(index===0?-270:360)}deg`);fan.style.setProperty('--fan-alpha',fanAlpha);});
  document.querySelector('#petals')?.style.setProperty('opacity',reduced.matches?0:1-.5*clamp(pageProgress/.05));
  for(const {s,top,height} of measurements){const enter=clamp((innerHeight-top)/(innerHeight*.65)),exit=clamp((innerHeight*.18-top-height)/(innerHeight*.18));
   if(reduced.matches){RoyalMotion.jump(s.enter,1);RoyalMotion.jump(s.exit,0);}
   else {moving=RoyalMotion.spring(s.enter,enter,dt,60,20)||moving;moving=RoyalMotion.spring(s.exit,exit,dt,60,20)||moving;}
   const y=(1-s.enter.value)*110-30*s.exit.value,opacity=s.enter.value*(1-.5*s.exit.value);
   s.el.style.setProperty('--section-y',`${y}px`);s.el.style.setProperty('--section-opacity',clamp(opacity));
  }
  if(moving&&!document.hidden)raf=requestAnimationFrame(paint);
  else last=0;
 }
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(paint);};
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 reduced.addEventListener('change',()=>{if(reduced.matches)targets.forEach(show);schedule();});schedule();
 document.fonts.ready.then(schedule);addEventListener('load',schedule);document.addEventListener('visibilitychange',schedule);
})();
