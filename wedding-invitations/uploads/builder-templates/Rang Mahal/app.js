import { initFarewellCinema } from './farewell-cinema.js?v=1';
import { initOpeningOrnaments } from './opening-ornaments.js?v=1';
import { initArrivalParticles } from './arrival-particles.js?v=1';
import { initFamilyInvitation } from './family-invitation.js?v=5';
import { initCelebrationFlow } from './celebration-flow.js?v=2';
import { initDateKeepsake } from './date-keepsake.js?v=3';
import { initOccasionScrolls } from './occasion-scrolls.js?v=3';
import { initMemoryGallery } from './memory-gallery.js?v=3';
import { initGuestFolio } from './guest-folio.js?v=2';
import { initReplyLetter } from './reply-letter.js?v=2';
import { initVenueArrival } from './venue-arrival.js?v=2';
import { createRangMahalOpening } from './opening.js?v=3';

import { mount } from './mount.js';
import { createAudio } from './guest-actions.js';

/* Rang Mahal: physical rendered entry, paced live lettering and asset ambience. */
function start(config, context) {
 const { signal, params, card, published, inline, enabled } = context;
 const on = (name, listener, opts = {}) => window.addEventListener(name, listener, { ...opts, signal });
 const sound = card ? null : createAudio(config, context);
 const staticView = inline || params.has('staticPreview') || card;
 const hashValue = () => published || card ? '' : location.hash;
 const remember = hash => {
   if (!published && !card && !context.builder) history.replaceState(null, '', location.pathname + location.search + hash);
 };
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const body=document.body,hero=$('#beginning'),guide=$('#guide'),photoDialog=$('#photo-dialog');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>{n=clamp(n);return n*n*(3-2*n);};
 let userPaused=false,chapterFrame=0,chapterLayoutOffset=0;
 const still=()=>staticView||reduced.matches||body.classList.contains('gentle'),modal=()=>!!$('dialog[open]');
 const entry=createRangMahalOpening({ skipMotion: () => reduced.matches || userPaused || body.classList.contains('gentle') && !inline, onChange: sync, signal });

 body.classList.add('js');
 $$('img:not(.ambient img)').forEach(im=>{let retried=false;const retry=()=>{if(retried||!im.getAttribute('src'))return;retried=true;const u=new URL(im.getAttribute('src'),document.baseURI);if(u.origin!==location.origin)return;u.searchParams.set('retry','1');im.loading='eager';im.src=u.href;};im.addEventListener('error',retry);if(im.complete&&!im.naturalWidth)retry();});
 const environment=document.createElement('canvas');environment.className='environment-petals';environment.setAttribute('aria-hidden','true');$('.invitation-world').append(environment);const envCtx=environment.getContext('2d'),envPetal=new Image();if (!staticView) envPetal.src='assets/jasmine-petal-v2.webp';const rosePetal=new Image();if (!staticView) rosePetal.src='assets/rose-petal.webp';let envFrame=0,envLast=0,envAge=0,envWidth=0,envHeight=0,drifting=[];
 const environmentStopped=()=>document.hidden||userPaused||modal()||entry.isArrived()&&(hero.getBoundingClientRect().bottom>0);
 function sizeEnvironment(){envWidth=innerWidth;envHeight=innerHeight;environment.style.left='0px';environment.style.width=`${envWidth}px`;environment.style.height=`${envHeight}px`;environment.width=Math.round(envWidth*Math.min(devicePixelRatio||1,1.5));environment.height=Math.round(envHeight*Math.min(devicePixelRatio||1,1.5));const d=environment.width/Math.max(1,envWidth);envCtx?.setTransform(d,0,0,d,0,0);drifting=Array.from({length:12},(_,i)=>({x:(i%2? .77+Math.random()*.24:Math.random()*.23)*envWidth,y:Math.random()*envHeight,s:10+Math.random()*12,v:12+Math.random()*18,phase:Math.random()*6.28,rose:i%2===0,turn:(Math.random()-.5)*.45}));}
 function envTick(now){envFrame=0;if(environmentStopped()||still()||!envCtx){envLast=0;return;}const dt=envLast?Math.min(50,now-envLast)/1000:.016;envLast=now;envAge+=dt;envCtx.clearRect(0,0,envWidth,envHeight);for(const p of drifting){p.y+=p.v*dt;p.x+=Math.sin(envAge*.36+p.phase)*dt*5;if(p.y>envHeight+25){p.y=-25;p.x=(Math.random()<.5?Math.random()*.2:.8+Math.random()*.2)*envWidth;}envCtx.save();envCtx.translate(p.x,p.y);envCtx.rotate(p.phase+envAge*p.turn);envCtx.scale(Math.max(.28,Math.abs(Math.cos(envAge*.7+p.phase))),1);envCtx.globalAlpha=.7;const art=p.rose?rosePetal:envPetal;if(art.complete&&art.naturalWidth)envCtx.drawImage(art,-p.s/2,-p.s/2,p.s,p.s);envCtx.restore();}envFrame=requestAnimationFrame(envTick);}
 function syncEnvironment(){if(!envCtx)return;if(environmentStopped()||still()){cancelAnimationFrame(envFrame);envFrame=0;envLast=0;envCtx.clearRect(0,0,envWidth,envHeight);}else if(!envFrame)envFrame=requestAnimationFrame(envTick);}
 if (!staticView) { sizeEnvironment(); on('resize',sizeEnvironment,{passive:true}); }
 const ambientRecords=[],scenes=$$('.scene');
 function addAmbient(scene){
  const layer=document.createElement('div');layer.className='ambient';layer.setAttribute('aria-hidden','true');
  const image=(className,moving,rest)=>{const im=new Image();im.alt='';im.loading='lazy';im.decoding='async';im.className=className;im.src=rest;layer.append(im);ambientRecords.push({scene,im,moving,rest,active:false});};
  for(const side of ['left','right'])image('bough '+side,'assets/flowers-breeze.webp','assets/flowers-rest.webp');

  (scene.matches('.cinema')?$('.cinema-viewport',scene):scene).append(layer);
 }
 function paintAmbient(){ambientRecords.forEach(r=>{const active=!document.hidden&&!userPaused&&!modal()&&(entry.isArrived()||r.scene===hero)&&!still()&&r.scene.classList.contains('scene-live');if (!r.im.hasAttribute('data-ea-custom-image')) { const src=active?r.moving:r.rest; if (r.im.getAttribute('src')!==src) r.im.src=src; }});}
 // Only the reply and farewell actually display the animated boughs.
 scenes.forEach((s, i) => {
  if (!s.hidden && s.matches('#reply, #farewell')) addAmbient(s);
  if (i) s.style.setProperty('--previous-bg', getComputedStyle(scenes[i-1]).backgroundColor);
 });
 const artObserver = new MutationObserver(paintAmbient);
 for (const item of ambientRecords) artObserver.observe(item.im, { attributes: true, attributeFilter: ['data-ea-custom-image'] });
 const sceneObserver = new IntersectionObserver(records => {
  for (const record of records) {
   record.target.classList.toggle('scene-live', record.isIntersecting);
   if (record.target === hero) body.classList.toggle('at-start', record.intersectionRatio >= .6);
  }
  paintAmbient();syncEnvironment();
 }, { threshold: [0, .6] });
 [...scenes, ...$$('.celebration')].forEach(scene => sceneObserver.observe(scene));
 function sync(){
  body.classList.toggle('motion-paused',document.hidden||userPaused||modal());body.classList.toggle('paused-by-user',userPaused);body.classList.toggle('dialog-open',modal());paintAmbient();syncEnvironment();
  sound?.sync({ paused: userPaused || modal() || document.hidden, arrived: entry.isArrived() });
 }
 const revealObserver=new IntersectionObserver(es=>es.forEach(e=>{if(!e.target.matches(':focus-within'))e.target.classList.toggle('visible',still()||e.isIntersecting&&e.intersectionRatio>=.15);}),{threshold:[0,.15],rootMargin:'0px 0px -3% 0px'});$$('[data-reveal]').forEach(n=>{revealObserver.observe(n);n.addEventListener('focusin',()=>n.classList.add('visible'));});
 for(const d of [guide,photoDialog]){d.querySelector('.dialog-close').addEventListener('click',()=>d.close());d.addEventListener('close',sync);d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){d.close();}});}
 $('#guide-open').addEventListener('click',()=>{guide.showModal();sync();});
 const cancelChapter=()=>{cancelAnimationFrame(chapterFrame);chapterFrame=0;chapterLayoutOffset=0;};on('wheel',cancelChapter,{passive:true});on('touchstart',cancelChapter,{passive:true});on('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))cancelChapter();});
 on('rangmahal:layout-shift', event => {
  const delta = Number(event.detail?.delta);
  if (chapterFrame && Number.isFinite(delta)) chapterLayoutOffset += delta;
 });
 function visit(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target || target.closest('[hidden]')) return;
  if (guide.open) guide.close();
  entry.finish(); cancelChapter();
  const destination = () => target.getBoundingClientRect().top + scrollY;
  const from = scrollY, to = destination();
  const duration = hash === '#invitation' && from < hero.offsetHeight ? 900 : Math.min(2400, 1500 + Math.abs(to - from) * .13);
  let start;
  function step(now) {
   start ??= now;
   const progress = clamp((now - start) / duration);
   // The earlier letter can expand during a long Guide journey. Follow its
   // real destination each frame so the selected occasion arrives in view.
   const origin = from + chapterLayoutOffset;
   scrollTo({ top: origin + (destination() - origin) * ease(progress), behavior: 'instant' });
   chapterFrame = progress < 1 ? requestAnimationFrame(step) : 0;
  }
  if (still()) scrollTo({ top: destination(), behavior: 'instant' });
  else chapterFrame = requestAnimationFrame(step);
  remember(hash);
  sync();
 }
 $$('#guide nav a,.wander,.skip-link,.guest-detail-link').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();visit(a.hash);}));
 function setGentle(on) {
  body.classList.toggle('gentle', on || staticView);
  $('#gentle-motion').checked=on || staticView;
  entry.syncMotion();
  sync();
 }
 $('#gentle-motion').checked=reduced.matches || staticView;
 body.classList.toggle('gentle',reduced.matches || staticView);
 $('#gentle-motion').addEventListener('change',e=>setGentle(e.target.checked));
 reduced.addEventListener('change',e=>setGentle(e.matches),{signal});
 $('#pause-motion').addEventListener('change',e=>{userPaused=e.target.checked;entry.syncMotion();sync();});
 document.addEventListener('visibilitychange',sync,{signal});
 function replay() {
  for (const dialog of [guide, photoDialog]) if (dialog.open) dialog.close();
  cancelChapter();
  remember('');
  entry.open({ focus: true });
 }
 $$('.replay').forEach(button => button.addEventListener('click', replay));

 function followHash() {
  const hash = hashValue();
  const target = document.getElementById(hash.slice(1));
  if (!target || target.closest('[hidden]')) return false;
  entry.finish();
  document.fonts.ready.then(() => requestAnimationFrame(() => {
   if (!signal.aborted && hashValue() === hash) target.scrollIntoView({ behavior: 'instant', block: 'start' });
  }));
  return true;
 }

 on('hashchange', followHash);
 if (!followHash()) {
   if (card || params.has('skipIntro') || !enabled('opening') || (published && reduced.matches)) entry.finish();
   else entry.open({ previewPose: Number(params.get('openingPose')) });
 }
 const cleanup = [];
 if (!card) {
   cleanup.push(initCelebrationFlow(), initOpeningOrnaments());
   if (!staticView) cleanup.push(initArrivalParticles());
   const initialize = (id, init) => {
     if (enabled(id) && !document.getElementById(context.model.sections.find(s => s.id === id).target)?.hidden) {
       cleanup.push(init());
     }
   };
   initialize('invite', initFamilyInvitation);
   initialize('date', initDateKeepsake);
   initialize('events', initOccasionScrolls);
   initialize('photos', () => initMemoryGallery({ onDialogChange: sync }));
   initialize('details', () => initGuestFolio(config.details));
   initialize('venue', initVenueArrival);
   initialize('rsvp', () => initReplyLetter(context));
   initialize('closing', initFarewellCinema);
 }
 return {
   entry,
   destroy() {
     cancelChapter();
     cancelAnimationFrame(envFrame);
     artObserver.disconnect();
     sceneObserver.disconnect();
     revealObserver.disconnect();
     for (const release of cleanup.reverse()) if (typeof release === 'function') release();
     sound?.destroy();
   }
 };
}

try {
  mount(start);
} catch (error) {
  window.failRangMahal();
  throw error;
}
