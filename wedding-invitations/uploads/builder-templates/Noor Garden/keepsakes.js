(() => {
 'use strict';
 if (!window.NoorGarden || !window.INVITE_CONFIG) return;
 const root=document.documentElement,C=window.INVITE_CONFIG;
 const makeImage=(name,cls,loading='eager')=>{const im=document.createElement('img');im.loading=loading;im.src='assets/'+name;im.alt='';im.className=cls;im.draggable=false;im.setAttribute('aria-hidden','true');return im};
 const additionalScenes=['#families','#gallery','#rsvp','.site-footer'].map(s=>document.querySelector(s));
 additionalScenes.forEach((scene,index)=>{
  scene.classList.add('living-scene');scene.querySelectorAll('.section-flower').forEach(im=>im.classList.add('asset-motion'));
  const ambient=document.createElement('div');ambient.className='keepsake-ambient';ambient.setAttribute('aria-hidden','true');
  for(let i=0;i<9;i++){const spark=makeImage(i%3===0?'rose-petal.webp':'spark.svg','ambient-piece asset-motion','lazy');spark.style.setProperty('--x',(i%2?83+(i*3)%14:2+(i*7)%15)+'%');spark.style.setProperty('--y',((i*13+9)%85)+'%');spark.style.setProperty('--delay',(-i*1.7)+'s');spark.style.setProperty('--duration',(8+(i%4)*2)+'s');ambient.append(spark)}
  scene.append(ambient);
 });
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('is-scene-active',e.isIntersecting)),{threshold:.02});additionalScenes.forEach(s=>observer.observe(s));
 const venue=document.querySelector('.venue-art');venue.classList.add('asset-motion');
 // The local day comes from the saved date model, independently of UTC conversion.
 const dial = document.querySelector('.revealed-date');
 const dateScene = document.querySelector('#date'), dateDetails = document.querySelector('#dateDetails');
 const dateHint = dateScene.querySelector('.date-instruction'), keepsake = dateScene.querySelector('.date-keepsake');
 const part = key => C.dateParts[key] || '';
 function refreshDate() {
  for (const key of ['weekday', 'day', 'month', 'year']) {
   const field=dial.querySelector('.date-'+key), next=part(key);if(field.textContent!==next)field.textContent=next;
  }
  dial.setAttribute('aria-label',C.dateLabel);
  if (celebrated) document.querySelector('#dateRevealStatus').textContent=[C.dateLabel,part('weekday')].filter(Boolean).join(' · ');
 }
 const lights=document.querySelector('.date-lights');
 for(let i=0;i<12;i++){const light=document.createElement('i');light.className='date-light asset-motion';light.style.setProperty('--angle',(i*30)+'deg');light.style.setProperty('--delay',(-i*.48)+'s');lights.append(light)}
 let celebrated=false;
 refreshDate();
 document.addEventListener('noor:configuration',refreshDate);
 document.addEventListener('noor:date-reset',()=>{
  celebrated=false;
  dateScene.classList.remove('date-is-revealed');
  dateDetails.inert=true;dateDetails.setAttribute('aria-hidden','true');
  document.querySelector('#dateRevealStatus').textContent='A beautiful beginning awaits.';
  dateHint.hidden=false;
 });
 document.addEventListener('noor:date-revealed',event=>{
  if(celebrated)return;celebrated=true;
  const before=keepsake.getBoundingClientRect();
  dateScene.classList.add('date-is-revealed');
  dateDetails.inert=false;dateDetails.setAttribute('aria-hidden','false');
  document.querySelector('#dateRevealStatus').textContent=[C.dateLabel,part('weekday')].filter(Boolean).join(' · ');
  dateHint.hidden=true;
  if (!event.detail?.preview && before.bottom>0 && before.top<innerHeight) {
   const shift=keepsake.getBoundingClientRect().top-before.top;
   if (Math.abs(shift)>1) scrollBy({top:shift,behavior:'instant'});
  }
  const gentle=event.detail?.preview||root.classList.contains('gentle-motion')||matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!gentle){
   const radius=keepsake.clientWidth*.58;
   for(let i=0;i<26;i++){const petal=makeImage('rose-petal.webp','date-burst-petal');const angle=(i*137.5)*Math.PI/180,r=radius*(.65+(i%5)*.09);petal.style.setProperty('--burst-x',(Math.cos(angle)*r).toFixed(1)+'px');petal.style.setProperty('--burst-y',(Math.sin(angle)*r-35).toFixed(1)+'px');petal.style.setProperty('--burst-delay',(i%7)*.045+'s');keepsake.append(petal);petal.addEventListener('animationend',()=>petal.remove(),{once:true});}
   const dove=makeImage('ivory-dove.webp','date-dove');keepsake.append(dove);dove.addEventListener('animationend',()=>dove.remove(),{once:true});
  }
  if(event.detail?.keyboard)requestAnimationFrame(()=>document.querySelector('#saveDate').focus({preventScroll:true}));
 });
 // Side pages come forward before activation opens the same saved photograph.
 const album = document.querySelector('.gallery-grid');
 const previous = document.querySelector('#albumPrev'), next = document.querySelector('#albumNext');
 const status = document.querySelector('#albumStatus');
 let pages = [], active = 0, startX = 0, startY = 0, swiped = false;
 function renderAlbum() {
  previous.hidden=next.hidden=pages.length<2;status.hidden=!pages.length;
  pages.forEach((page,index)=>{
   const activeIndex=pages.findIndex(item=>Number(item.dataset.gallery)===active);
   let offset=index-activeIndex;if(offset>1)offset=-1;if(offset< -1)offset=1;
   const current=index===activeIndex;
   page.style.setProperty('--album-offset',offset);page.style.setProperty('--album-scale',current?'1':'.81');page.style.setProperty('--album-opacity',current?'1':'.66');page.style.zIndex=current?'3':'1';
   page.classList.toggle('album-current',current);
   page.setAttribute('aria-label',(current?'Open ':'Bring forward: ')+(page.querySelector('span').textContent.trim()||'photo '+(index+1)));
   page.querySelector('img').classList.add('asset-motion');
  });
  const index=pages.findIndex(item=>Number(item.dataset.gallery)===active);
  status.textContent=String(index+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0');
 }
 function refreshAlbum() {
  const hadPages=pages.length>0;
  pages=[...album.querySelectorAll('.gallery-item:not([hidden])')];
  if (!hadPages || !pages.some(page=>Number(page.dataset.gallery)===active)) {
   active=Number((C.demo ? pages.find(page=>page.dataset.gallery==='1') || pages[0] : pages[0])?.dataset.gallery || 0);
  }
  renderAlbum();
 }
 function turn(step) {
  if (pages.length<2) return;
  const current=pages.findIndex(item=>Number(item.dataset.gallery)===active);
  active=Number(pages[(current+step+pages.length)%pages.length].dataset.gallery);renderAlbum();
 }
 previous.addEventListener('click',()=>turn(-1));next.addEventListener('click',()=>turn(1));
 album.addEventListener('click',event=>{
  const page=event.target.closest('.gallery-item');if(!page)return;
  const index=Number(page.dataset.gallery);
  if(swiped || index!==active){event.preventDefault();event.stopImmediatePropagation();if(!swiped){active=index;renderAlbum()}}
 },true);
 album.addEventListener('pointerdown',e=>{startX=e.clientX;startY=e.clientY;swiped=false});
 album.addEventListener('pointerup',e=>{const dx=e.clientX-startX,dy=e.clientY-startY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){swiped=true;turn(dx<0?1:-1);setTimeout(()=>swiped=false,250)}});
 album.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1);pages.find(page=>Number(page.dataset.gallery)===active)?.focus({preventScroll:true})}});
 document.addEventListener('noor:album-preview',event=>{if(pages.some(page=>Number(page.dataset.gallery)===event.detail)){active=event.detail;renderAlbum();}});
 document.addEventListener('noor:configuration',refreshAlbum);refreshAlbum();
 const menu=document.querySelector('#menuDialog'),menuButton=document.querySelector('#menuButton');menuButton.setAttribute('aria-haspopup','dialog');menuButton.setAttribute('aria-expanded','false');menuButton.addEventListener('click',()=>menuButton.setAttribute('aria-expanded',String(menu.open)));menu.addEventListener('close',()=>menuButton.setAttribute('aria-expanded','false'));
})();
