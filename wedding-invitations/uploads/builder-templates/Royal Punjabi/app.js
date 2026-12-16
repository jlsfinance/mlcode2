'use strict';
import { stepSpring, sectionProgress, springKeyframes, skyFlightLayout } from './motion-core.js?v=9.0';
import { createGateMotion } from './gate-motion.js?v=6.2';
import { createHeroTextMotion, createCardRoll } from './invitation-motion.js?v=9.1';
import { createScratchCard } from './scratch-card.js?v=10.0';
import { createScrollPrompt } from './scroll-prompt.js?v=11.0';
import { createRoyalContent } from './royal-content.js';
import { wireRoyalRsvp } from './royal-rsvp.js';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const templateId = 'royal-punjabi';
const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
const published = Object.hasOwn(window, 'EA_PUBLIC_PROJECT') || params.has('public');
const builder = !published && (params.has('builder') || params.has('draftKey'));
const demo = !published && !builder && (params.has('demo') || params.has('cardPreview'));
const staticPreview = !published && (params.has('staticPreview') || (builder && params.get('intro') !== '1'));
const deviceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motion = staticPreview ? { matches: true, addEventListener() {}, removeEventListener() {} } : deviceMotion;
const library = window.WeddingKeepsakeModel, model = library?.models[templateId];
function failInvitation() {
  clearTimeout(window.__royalLoadTimeout);
  document.documentElement.classList.remove('royal-pending');
  document.documentElement.dataset.invitationReady = 'error';
  document.body.classList.remove('sealed');
  const message = document.createElement('p');
  message.setAttribute('role','alert');
  message.textContent = 'This invitation could not be opened. Please refresh or check the link with the couple.';
  document.body.replaceChildren(message);
  if (published) window.EA_PUBLIC_RENDER_FAILED?.();
}
// This invitation always replays its cover on load; do not restore an old card scroll position behind it.
history.scrollRestoration='manual';
window.scrollTo({top:0,behavior:'instant'});
let scrollEffectsStarted = false;
const gateMotion = createGateMotion($('#gate'),motion);
const cardRoll = createCardRoll($('#book'),motion);
const scrollPrompt=createScrollPrompt($('#hero-scroll-prompt'),motion);
let content;
try {
  if (!model || document.documentElement.classList.contains('royal-load-failed')) throw new Error('Invitation model unavailable');
  content = createRoyalContent({ params, modelLibrary: library, model, templateId, published, builder, demo });
} catch (error) { failInvitation(); throw error; }
let toastTimer;
function toast(message) {
  const box = $('#toast'); box.textContent = message; box.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => box.classList.remove('show'), 2800);
}
let activeEvent = null;
$('#events-grid').addEventListener('click', event => {
  const button = event.target.closest('.event-more');
  if (!button) return;
  const card = button.closest('.event-card'), expand = !card.classList.contains('expanded');
  const cards = $$('.event-card');
  const old = motion.matches ? null : new Map(cards.map(node => [node, node.getBoundingClientRect()]));
  for (const node of cards) {
    const opened = expand && node === card;
    node.classList.toggle('expanded', opened);
    const toggle = $('.event-more', node);
    toggle.setAttribute('aria-expanded', String(opened));
    $('.event-more-text', toggle).hidden = opened;
    $('.event-close-text', toggle).hidden = !opened;
    $('.event-chevron', toggle).textContent = opened ? '\u2303' : '\u2304';
    $('.event-details', node).inert = !opened;
    if (!old || !node.classList.contains('visible')) continue;
    const before = old.get(node), now = node.getBoundingClientRect();
    if (!now.width || !now.height) continue;
    node._layoutAnimation?.cancel();
    node.style.transformOrigin = 'top left';
    node._layoutAnimation = node.animate([
      { transform: 'translate(' + (before.x-now.x) + 'px,' + (before.y-now.y) + 'px) scale(' + (before.width/now.width) + ',' + (before.height/now.height) + ')' },
      { transform: 'none' }
    ], { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  if (expand) setTimeout(() => { if (card.isConnected) smoothTo(card.getBoundingClientRect().top + scrollY - 96); }, activeEvent ? 480 : 60);
  activeEvent = expand ? card : null;
});
wireRoyalRsvp({ content, published });
$('#gallery-more').addEventListener('click', () => {
  const expanded = $('#gallery-more').getAttribute('aria-expanded') !== 'true';
  $('#gallery-more').setAttribute('aria-expanded', String(expanded));
  const label = $('[data-punjabi-layer="gallery-more-label"]');
  if (!label.dataset.collapsedLabel) label.dataset.collapsedLabel = label.textContent;
  label.textContent = expanded ? 'SHOW LESS' : label.dataset.collapsedLabel;
  $('#gallery-more > span').textContent = expanded ? '\u2303' : '\u2304';
  $('#gallery-grid').classList.toggle('more', expanded);
  $$('.gallery-tile.extra').forEach(tile => { tile.hidden = !expanded; if(expanded) revealObserver.observe(tile);else tile.classList.remove('visible'); });
  if (!expanded) $('#gallery').scrollIntoView({behavior:motion.matches?'instant':'smooth'});
});
let galleryIndex = 0, lastGalleryFocus, galleryClosing=false;
function showGallery(index) {
  if(galleryClosing)return;
  const gallery = content.gallery;
  if (!gallery.length) return;
  galleryIndex = (index + gallery.length) % gallery.length;
  const photo = gallery[galleryIndex], art = $('#lightbox-image');
  const artwork = 'url(' + JSON.stringify(photo.src) + ')';
  art.style.backgroundImage = artwork;
  art.style.backgroundPosition = photo.position || 'center';
  art.classList.toggle('sprite-art', Boolean(photo.position));
  art.style.transform = '';
  art.setAttribute('aria-label', photo.caption || 'Wedding gallery image');
  if (!motion.matches) art.animate([{opacity:0,scale:.94},{opacity:1,scale:1}],{duration:280,easing:'ease-out'});
  $('#lightbox-caption').textContent = photo.caption;
  $('#lightbox-count').textContent = [photo.label, (galleryIndex+1)+' / '+gallery.length].filter(Boolean).join(' · ');
  $('#lightbox').style.setProperty('--lightbox-bg', artwork);
}
$('#gallery-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-gallery]');
  if (!button) return;
  lastGalleryFocus = button; showGallery(Number(button.dataset.gallery));
  $('#lightbox').showModal(); document.body.style.overflow = 'hidden'; $('#lightbox-close').focus();
});
function closeGallery() {
  const dialog=$('#lightbox');if(!dialog.open||galleryClosing)return;
  swipeStart=null;
  if(motion.matches){dialog.close();return;}
  galleryClosing=true;
  const backdrop=dialog.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'});
  const image=$('#lightbox-image').animate([{opacity:1,scale:1},{opacity:0,scale:.96}],{duration:280,easing:'ease-out',fill:'forwards'});
  setTimeout(()=>{dialog.close();backdrop.cancel();image.cancel();galleryClosing=false;},300);
}
$('#lightbox-close').addEventListener('click',closeGallery);
$('#lightbox').addEventListener('cancel',e=>{e.preventDefault();closeGallery();});
$('#lightbox').addEventListener('close', () => { document.body.style.overflow = ''; lastGalleryFocus?.focus({preventScroll:true}); });
$('#lightbox-prev').addEventListener('click', () => showGallery(galleryIndex-1));
$('#lightbox-next').addEventListener('click', () => showGallery(galleryIndex+1));
$('#lightbox').addEventListener('keydown', e => { if(e.key==='ArrowRight'){e.preventDefault();showGallery(galleryIndex+1);}if(e.key==='ArrowLeft'){e.preventDefault();showGallery(galleryIndex-1);} });
$('#lightbox').addEventListener('click', e => { if(!e.target.closest('#lightbox-image,button'))closeGallery(); });
let swipeStart;
$('#lightbox-image').addEventListener('pointerdown', e => { swipeStart = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); e.preventDefault(); });
$('#lightbox-image').addEventListener('pointermove',e=>{if(swipeStart!=null&&!motion.matches)e.currentTarget.style.transform=`translateX(${(e.clientX-swipeStart)*.7}px)`;});
function finishGallerySwipe(e){if(swipeStart==null)return;const distance=e.clientX-swipeStart;swipeStart=null;if(Math.abs(distance)>60)showGallery(galleryIndex+(distance<0?1:-1));else{const art=$('#lightbox-image'),from=art.style.transform;art.style.transform='';if(!motion.matches)art.animate([{transform:from},{transform:'translateX(0)'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});}}
$('#lightbox').addEventListener('pointerup',finishGallerySwipe);
$('#lightbox-image').addEventListener('pointercancel',()=>{swipeStart=null;$('#lightbox-image').style.transform='';});
$('#lightbox-image').style.touchAction = 'pan-y';



let gateState='closed';
let openingTimers=[];
function enterInvitation(){
  if(gateState!=='closed'||$('#gate').classList.contains('gate-loading'))return;
  gateState='opening';$('#open-gate').disabled=true;$('#invitation').inert=true;
  $('#gate').style.setProperty('--gate-rx','0deg');$('#gate').style.setProperty('--gate-ry','0deg');
  gateMotion.open();$('#gate').classList.add('opening');window.scrollTo({top:0,behavior:'instant'});
  const startAt=motion.matches?1400:4600, finishAt=motion.matches?2500:5700;
  openingTimers.push(setTimeout(()=>{window.scrollTo({top:0,behavior:'instant'});$('.hero').classList.add('entered');startInvitationMotion();$('#gate').classList.add('leaving');},startAt));
  openingTimers.push(setTimeout(()=>{$('#gate').hidden=true;gateMotion.hide();gateState='open';document.body.classList.remove('sealed');window.scrollTo({top:0,behavior:'instant'});$('#invitation').inert=false;$('#invitation').setAttribute('tabindex','-1');$('#invitation').focus({preventScroll:true});updateScroll();},finishAt));
}
$('#open-gate').addEventListener('click',enterInvitation);
$('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  if (gateState !== 'open') skipGate();
  const invitation = $('#invitation');
  invitation.tabIndex = -1;
  invitation.focus();
});
function replay(){
  openingTimers.forEach(clearTimeout);openingTimers=[];
  resetInvitationMotion();paintTone('oklch(.93 .07 80)',true);
  gateState='closed';$('#gate').hidden=false;$('#gate').classList.remove('opening','leaving');void $('#gate').offsetWidth;$('.hero').classList.remove('entered','hero-no-intro');$('#gate').style.setProperty('--gate-rx','0deg');$('#gate').style.setProperty('--gate-ry','0deg');$('#open-gate').disabled=false;
  document.body.classList.add('sealed');$('#invitation').inert=true;$('#back-top').hidden=true;
  $('#book').classList.remove('open');cardRoll.reset();$('#book-cover').setAttribute('aria-expanded','false');$('#cord').disabled=false;$('#cord').style.transform='';$('#cord').style.setProperty('--pull-distance','0px');
  $('#pull-hint').classList.remove('opened');$('#pull-hint').innerHTML='<span>⌄</span>';$('#hero-image').style.transform='';$('.hero-world').style.transform='';$('.hero-names').style.transform='';window.scrollTo({top:0,behavior:'instant'});$('#open-gate').focus();
  Object.values(heroMotion).forEach(s=>{s.value=0;s.velocity=0;s.target=0;});orientationBaseline=null;gateMotion.reset();
  window.confetti?.reset();
}
$('#replay').addEventListener('click',replay);
function openBook(){
  if($('#book').classList.contains('open'))return;
  $('#book').classList.add('open');$('#book-cover').setAttribute('aria-expanded','true');cardRoll.start();
  $('#cord').classList.remove('dragging');$('#cord').style.transform='';$('#cord').style.setProperty('--pull-distance','0px');
}
$('#book-cover').addEventListener('click',openBook);
let pulling=false,pullY=0,pullDistance=0,suppressCordClick=false;
$('#cord').addEventListener('pointerdown',e=>{
  if($('#book').classList.contains('open'))return;
  pulling=true;pullY=e.clientY;pullDistance=0;$('#cord').classList.add('dragging');$('#cord').setPointerCapture(e.pointerId);e.preventDefault();
});
$('#cord').addEventListener('pointermove',e=>{if(!pulling)return;pullDistance=Math.max(0,Math.min(220,e.clientY-pullY));const displayDistance=pullDistance*.7;$('#cord').style.transform=`translateY(${displayDistance}px)`;$('#cord').style.setProperty('--pull-distance',displayDistance+'px');});
$('#cord').addEventListener('pointerup',()=>{
  if(!pulling)return;pulling=false;suppressCordClick=true;$('#cord').classList.remove('dragging');
  if(pullDistance>24)openBook();else if(pullDistance<8)openBook();else $('#cord').style.transform='';
  setTimeout(()=>{suppressCordClick=false;},100);
});
$('#cord').addEventListener('pointercancel',()=>{pulling=false;$('#cord').classList.remove('dragging');$('#cord').style.transform='';$('#cord').style.setProperty('--pull-distance','0px');});
$('#cord').addEventListener('click',()=>{if(!suppressCordClick)openBook();});

let countdownTimer;
function updateCountdown(){
  const countdown = $('#countdown');
  // A failed opening replaces the invitation with a retry screen.
  if (!countdown) { clearInterval(countdownTimer); return; }
  if (!content.date || countdown.hidden) return;
  const seconds=Math.max(0,Math.floor((content.date-Date.now())/1000));
  const values=[Math.floor(seconds/86400),Math.floor(seconds%86400/3600),Math.floor(seconds%3600/60),seconds%60];
  ['days','hours','minutes','seconds'].forEach((id,i)=>{const digit=$('#'+id),next=String(values[i]).padStart(2,'0');if(digit.textContent!==next){digit.textContent=next;digit.classList.remove('tick');void digit.offsetWidth;digit.classList.add('tick');}});
}
countdownTimer = setInterval(updateCountdown, 1000);
updateCountdown();
const scratchKey=()=>templateId+':'+(content.projectId||'demo')+':'+content.config.couple.date+':revealed';
const scratchController=createScratchCard($('#scratch-card'),{
  reduced:motion,
  readRevealed:()=>{try{return !builder&&sessionStorage.getItem(scratchKey())==='true';}catch{return false;}},
  rememberReveal:()=>{if(!builder){try{sessionStorage.setItem(scratchKey(),'true');}catch{}}},
  onRevealed:()=>$$('.scratch-date-label').forEach(e=>e.hidden=!content.enabled('date')||!content.config.couple.date),
  onReveal:()=>window.confetti?.({particleCount:120,spread:80,origin:{y:.6},colors:['#F4A300','#D4AF37','#C1272D'],disableForReducedMotion:true,resize:true})
});



const heroTextMotion=createHeroTextMotion($('#home'),motion);
$$('.paper-border p,.paper-border h2,.paper-footer>.ornament').forEach((element,index)=>{
  element.classList.add('paper-ink');element.style.setProperty('--ink-index',index);
});
$$('.themed').forEach(section=>{if(section.classList.contains('blessing-section'))section.dataset.theme='oklch(.95 .04 85)';const palette={couple:'oklch(0.94 0.035 15)',story:'oklch(0.95 0.04 45)',family:'oklch(0.94 0.035 150)',gallery:'oklch(0.958 0.038 78)',venues:'oklch(0.94 0.03 235)',rsvp:'oklch(0.94 0.045 55)',wishes:'oklch(0.95 0.035 85)',contact:'oklch(0.95 0.035 85)'};if(palette[section.id])section.dataset.theme=palette[section.id];});
$('#home').dataset.theme='oklch(.93 .07 80)';$('#royal-card').dataset.theme='oklch(.93 .07 80)';
['date','wishes','festivities'].forEach(id=>$('#'+id).removeAttribute('data-theme'));
$$('.couple-portrait').forEach((e,i)=>e.style.setProperty('--reveal-x',i?'40px':'-40px'));
$$('.story-timeline>li').forEach((e,i)=>{e.style.setProperty('--reveal-x',i%2?'50px':'-50px');e.style.setProperty('--reveal-delay',i*.08+'s');});
$$('.family-grid').forEach(grid=>$$('.family-member',grid).forEach((e,i)=>e.style.setProperty('--reveal-delay',i*.12+'s')));
$$('.rsvp-form>.form-group').forEach((e,i)=>e.style.setProperty('--field-index',i));

// Word sequences observe their own visible area, independently of their parent reveal.
function splitWords(element, delay) {
  const text=element.textContent;
  const sequence=document.createElement('span');sequence.className='word-sequence';sequence.setAttribute('aria-label',text);sequence.style.setProperty('--word-delay',delay+'s');
  let index=0;
  for (const word of text.match(/\s+|\S+/g) || []) {
    if (!word.trim()) { sequence.append(word); continue; }
    const shell=document.createElement('span');shell.className='word-shell';shell.setAttribute('aria-hidden','true');shell.dataset.eaPaintedText='';
    const ink=document.createElement('span');ink.className='word-ink';ink.style.setProperty('--word',index++);ink.textContent=word;shell.append(ink);sequence.append(shell);
  }
  element.replaceChildren(sequence);
}
splitWords($('.word-reveal'),.3);
$$('.ornament').forEach(e=>{if(e.childElementCount===0)e.innerHTML='<span>❖</span>';});
$$('.venue-card').forEach((e,i)=>e.style.setProperty('--reveal-delay',i*.08+'s'));
$$('.gallery-tile').forEach((e,i)=>e.style.setProperty('--reveal-delay',i%4*.07+'s'));
$('.gallery-section .section-heading').classList.remove('reveal');
$$('.gallery-section .section-heading>.punjabi,.gallery-section .section-heading>.script,.gallery-section .section-heading>h2,.gallery-description').forEach((e,i)=>{
  e.classList.remove('reveal');e.classList.add('gallery-text-enter');e.style.setProperty('--text-y',i<2?'10px':'12px');e.style.setProperty('--text-delay',(i===3?.15:i*.1)+'s');if(i===3)e.style.setProperty('--text-duration','.7s');
});
$('#wishes .section-heading').classList.add('gentle-reveal');
const entranceObservers=[];
function observeEntrance(selector, className, options={}, callback) {
  const observer=new IntersectionObserver(entries=>{
    if(!scrollEffectsStarted)return;
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add(className);callback?.(entry.target);observer.unobserve(entry.target);}});
  },options);
  entranceObservers.push({observer,selector});
  return observer;
}
const revealObserver=observeEntrance('.reveal:not(.event-card):not(.gentle-reveal)','visible',{threshold:.12});
const gentleObserver=observeEntrance('.gentle-reveal','visible',{threshold:.2});
const dateObserver=observeEntrance('.date-enter','date-visible',{threshold:.2});
const eventRevealObserver=observeEntrance('.event-card','visible',{rootMargin:'-60px 0px'});
const wordObserver=observeEntrance('.word-sequence','words-visible',{threshold:.4});
const ornamentObserver=observeEntrance('.ornament','rule-enter');
const curtainObserver=observeEntrance('.event-picture','curtain-open');
const eventCopyObserver=observeEntrance('.event-copy','copy-visible');
const formObserver=observeEntrance('.rsvp-form','form-visible',{threshold:.15});
const galleryTextObserver=observeEntrance('.gallery-text-enter','text-visible');
const contactObserver=observeEntrance('.contact-person','contact-visible',{threshold:.4});
const footerObserver=observeEntrance('.footer-enter','footer-visible');
const bookObserver=observeEntrance('#royal-card','card-sequence-visible',{threshold:.4},()=>{
  const stage=$('.book-stage');
  if(motion.matches){stage.classList.add('book-visible');return;}
  const {frames,duration}=springKeyframes(p=>({opacity:Math.max(0,Math.min(1,p)),transform:`translateY(${40*(1-p)}px) scale(${.8+.2*p})`}));
  stage._entranceAnimation=stage.animate(frames,{duration,delay:200,fill:'both',easing:'linear'});
});
const cardArrivalObserver=observeEntrance('.book-arrival','card-arrived',{threshold:.25});
const blessingOrbs=document.createElement('div');blessingOrbs.className='blessing-orbs';blessingOrbs.setAttribute('aria-hidden','true');blessingOrbs.innerHTML='<i class="blessing-orb-left"></i><i class="blessing-orb-right"></i>';$('.blessing-section').prepend(blessingOrbs);

const sceneSections=$$('main>section').filter(e=>!['home','royal-card','date','wishes'].includes(e.id));
sceneSections.forEach(section=>{const wrapper=document.createElement('div');wrapper.className='section-motion';wrapper.hidden=section.hidden;section.before(wrapper);wrapper.append(section);});
const themeElements=$$('[data-theme]:not(.event-card)').map(section=>{const target=section.parentElement.classList.contains('section-motion')?section.parentElement:section;target.dataset.theme=section.dataset.theme;return target;});
let currentTheme='oklch(.93 .07 80)',scrollPending=false;
function paintTone(tone, instant=false){
  if(!tone||(!instant&&tone===currentTheme))return;
  currentTheme=tone;const wash=$('.page-wash');
  if(instant){wash.style.transition='none';wash.style.backgroundColor=tone;void wash.offsetWidth;wash.style.transition='';}
  else wash.style.backgroundColor=tone;
}
const toneObserver=new IntersectionObserver(entries=>{if(scrollEffectsStarted)entries.forEach(entry=>{if(entry.isIntersecting)paintTone(entry.target.dataset.theme);});},{rootMargin:'-50% 0px -50% 0px'});
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
let scrollAnimation=0;
function smoothTo(target){
  cancelAnimationFrame(scrollAnimation);const from=scrollY,delta=target-from;
  if(motion.matches){window.scrollTo({top:target,behavior:'instant'});return;}
  const duration=Math.min(3200,1200+Math.abs(delta)/5);let started;
  function step(t){started??=t;const p=clamp((t-started)/duration),ease=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;window.scrollTo({top:from+delta*ease,behavior:'instant'});if(p<1)scrollAnimation=requestAnimationFrame(step);}
  scrollAnimation=requestAnimationFrame(step);
}
addEventListener('wheel',()=>cancelAnimationFrame(scrollAnimation),{passive:true});addEventListener('touchstart',()=>cancelAnimationFrame(scrollAnimation),{passive:true});
const scrollState={value:0,velocity:0,target:0};
const scalar=(target=0)=>({value:target,velocity:0,target});
const heroMotion={x:scalar(),y:scalar(),progress:scalar()};
const timelineMotion=scalar();
const pageProgress=scalar();
const readingRing=$('.ring-fill');
const paintReadingProgress = fraction => readingRing.style.strokeDashoffset=String(100*(1-clamp(fraction)));
const pointerMotions=[];
let lastSeenEvent=null;
const eventDot=document.createElement('i');eventDot.className='event-traveller';eventDot.setAttribute('aria-hidden','true');$('#events-grid').prepend(eventDot);
const eventAmbients=[0,1].map(()=>{const e=document.createElement('div');e.className='event-ambient';e.setAttribute('aria-hidden','true');$('#festivities').prepend(e);return e;});
let ambientLayer=0;
function markEventSeen(card){
  if(card===lastSeenEvent){paintTone(card.dataset.theme);return;}
  lastSeenEvent=card;const color=card.style.getPropertyValue('--event-accent');$('#events-grid').style.setProperty('--event-current',color);
  eventAmbients[ambientLayer].style.opacity='0';ambientLayer=1-ambientLayer;
  eventAmbients[ambientLayer].style.background=`radial-gradient(ellipse at 50% 20%,color-mix(in oklab,${color} 28%,transparent),transparent 65%)`;
  eventAmbients[ambientLayer].style.opacity='1';paintTone(card.dataset.theme);
  $$('.event-card').forEach(e=>e.classList.toggle('active',e===card));
}
const eventToneObserver=new IntersectionObserver(entries=>{if(scrollEffectsStarted)entries.forEach(entry=>{if(entry.isIntersecting)markEventSeen(entry.target);});},{rootMargin:'-45% 0px -45% 0px'});

function layoutTop(element){let top=0;for(let e=element;e;e=e.offsetParent)top+=e.offsetTop;return top;}
$$('.event-meta').forEach(meta=>{const icons=$$('span[aria-hidden]',meta);if(icons[0])icons[0].innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';if(icons[1])icons[1].innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';});
let motionFrame=0,lastMotion=0;
function requestSceneMotion(){if(!motionFrame&&!motion.matches)motionFrame=requestAnimationFrame(applySceneMotion);}
function applySceneMotion(t){
  const dt=lastMotion?(t-lastMotion)/1000:1/60;lastMotion=t;
  let moving=false;
  function spring(state,stiffness=60,damping=20,mass=1,restDelta=.001){if(stepSpring(state,dt,stiffness,damping,mass,restDelta))moving=true;return state.value;}
  const y=spring(scrollState,80,22,1,.5);
  const progress=spring(pageProgress,90,24);paintReadingProgress(progress);
  if(!motion.matches){
    const names=$('.hero-names'),escape=clamp(y/520),letterSpace=clamp(y/400)*.45;
    names.style.transform=`translateY(${.5*Math.min(scrollY,900)}px)`;names.style.opacity=String(1-clamp((scrollY-120)/400));const textBlur=clamp((y-180)/340)*8;names.style.filter=textBlur>0?`blur(${textBlur}px)`:'none';
    const rows=$$('.hero-names h1>span');rows.forEach((row,i)=>row.style.transform=`perspective(900px) translateX(${(i?1:-1)*escape*30}vw) rotateY(${(i?1:-1)*escape*40}deg)`);
    $('.hero-script').style.transform=`translateY(${-clamp(y/400)*50}px)`;$('.hero-script').style.letterSpacing=letterSpace+'em';
    $('.hero-names h1 i').style.transform=`scale(${1+escape*1.6}) rotate(${escape*120}deg)`;
    const hx=spring(heroMotion.x,45,18,1,.0005),hy=spring(heroMotion.y,45,18,1,.0005),hp=spring(heroMotion.progress,60,20);
    $('.hero-world').style.transform=`rotateX(${-4*hy+hp*8}deg) rotateY(${hx*10}deg) scale(${1+hp*.12}) translateY(${hp*5}%)`;
    $('#royal-card').style.transform=`translateY(${-heroMotion.progress.target*60}px)`;
    const timeline=spring(timelineMotion,80,20);$('#events-grid').style.setProperty('--timeline-progress',String(clamp(timeline)));
    pointerMotions.forEach(item=>{const x=spring(item.x,item.stiffness,item.damping,item.mass),z=spring(item.y,item.stiffness,item.damping,item.mass);item.render(x,z);});
    sceneSections.forEach(section=>{const state=section._sceneMotion,p=spring(state.entry),q=spring(state.exit);section.parentElement.style.opacity=String(p*(1-.5*q));section.parentElement.style.transform=`translateY(${(1-p)*110-30*q}px)`;});
  }
  if(moving)motionFrame=requestAnimationFrame(applySceneMotion);else{motionFrame=0;lastMotion=0;}
}
function updateScroll(){
  scrollPending=false;if(!scrollEffectsStarted)return;
  const y=scrollY,height=innerHeight,documentHeight=document.documentElement.scrollHeight-height;
  pageProgress.target=documentHeight>0?clamp(y/documentHeight):0;
  if(motion.matches)paintReadingProgress(pageProgress.target);
  $('#back-top').hidden=y<Math.min(400,height*.9);
  scrollPrompt.update(y);
  scrollState.target=y;
  const heroStart=layoutTop($('#home')),heroHeight=layoutTop($('#royal-card'))+$('#royal-card').offsetHeight-heroStart;
  heroMotion.progress.target=clamp((y-heroStart)/heroHeight);
  const eventGrid=$('#events-grid'),eventTop=layoutTop(eventGrid)-y;timelineMotion.target=clamp((height*.7-eventTop)/(eventGrid.offsetHeight+height*.1));
  if(motion.matches)$('#events-grid').style.setProperty('--timeline-progress',String(timelineMotion.target));
  sceneSections.forEach(section=>{
    const wrapper=section.parentElement,targets=sectionProgress(layoutTop(wrapper)-y,wrapper.offsetHeight,height);
    const state=section._sceneMotion??={entry:scalar(),exit:scalar()};state.entry.target=targets.entry;state.exit.target=targets.exit;
    if(motion.matches){wrapper.style.opacity='1';wrapper.style.transform='none';}
  });
  // Keep an expanded ceremony's colour while the scroll settles over that card.
  if(activeEvent){const top=layoutTop(activeEvent)-y;if(top<=height*.55&&top+activeEvent.offsetHeight>=height*.45)markEventSeen(activeEvent);}
  requestSceneMotion();

}
function startInvitationMotion(instant=false){
  if(scrollEffectsStarted)return;
  if (instant) heroTextMotion.show(); else heroTextMotion.start();
  scrollPrompt.start();
  scrollEffectsStarted=true;updateScroll();
  entranceObservers.forEach(({observer,selector})=>$$(selector).forEach(e=>observer.observe(e)));
  themeElements.forEach(e=>toneObserver.observe(e));$$('.event-card').forEach(e=>eventToneObserver.observe(e));
}
function resetInvitationMotion(){
  heroTextMotion.reset();
  scrollPrompt.reset();
  scrollEffectsStarted=false;cancelAnimationFrame(motionFrame);motionFrame=0;lastMotion=0;
  entranceObservers.forEach(({observer})=>observer.disconnect());toneObserver.disconnect();eventToneObserver.disconnect();
  $$('.reveal').forEach(e=>e.classList.remove('visible'));
  $$('.words-visible,.rule-enter,.curtain-open,.copy-visible,.form-visible,.text-visible,.date-visible,.contact-visible,.footer-visible,.card-sequence-visible').forEach(e=>e.classList.remove('words-visible','rule-enter','curtain-open','copy-visible','form-visible','text-visible','date-visible','contact-visible','footer-visible','card-sequence-visible'));
  $('.book-stage')._entranceAnimation?.cancel();$('.book-stage').classList.remove('book-visible');
  $('.book-arrival').classList.remove('card-arrived');
  sceneSections.forEach(section=>{section._sceneMotion={entry:scalar(),exit:scalar()};section.parentElement.style.opacity=motion.matches?'1':'0';section.parentElement.style.transform=motion.matches?'none':'translateY(110px)';});
  [scrollState,timelineMotion,pageProgress,...Object.values(heroMotion)].forEach(s=>{s.value=s.velocity=s.target=0;});
  lastSeenEvent=null;$$('.event-card').forEach(e=>e.classList.remove('active'));eventAmbients.forEach(e=>e.style.opacity='0');
  document.documentElement.style.setProperty('--progress','0%');
}
addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(updateScroll);}},{passive:true});
addEventListener('resize',()=>{updateGateLayout();updateScroll();},{passive:true});
$('#back-top').addEventListener('click',()=>smoothTo(0));
function updateGateLayout(){gateMotion.resize();$('.hero').dataset.layout=innerWidth<=innerHeight?'portrait':'landscape';positionHeroBirds();}
updateGateLayout();
function trackPointer(element,{stiffness=120,damping=16,mass=.6,mouseOnly=false,disabled=()=>false,render}){
  const item={x:scalar(),y:scalar(),stiffness,damping,mass,render};pointerMotions.push(item);
  element.addEventListener('pointermove',e=>{if(motion.matches||disabled()||(mouseOnly&&e.pointerType!=='mouse'))return;const r=element.getBoundingClientRect();item.x.target=clamp((e.clientX-r.left)/r.width)-.5;item.y.target=clamp((e.clientY-r.top)/r.height)-.5;requestSceneMotion();});
  const reset=()=>{item.x.target=0;item.y.target=0;requestSceneMotion();};element.addEventListener('pointerleave',reset);element.addEventListener('pointercancel',reset);element.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')reset();});
  return item;
}
$$('.portrait-tilt,.family-photo,.story-year').forEach((tilt,i)=>{
  tilt.style.setProperty('--frame-delay',(i<2?i*.8:i%3*.4)+'s');
  tilt.insertAdjacentHTML('beforeend','<i class="frame-spark left" aria-hidden="true">✦</i><i class="frame-spark right" aria-hidden="true">✦</i>');
  trackPointer(tilt,{render:(x,y)=>{tilt.style.transform=`perspective(1200px) rotateX(${-24*y}deg) rotateY(${24*x}deg)`;tilt.style.setProperty('--photo-x',-16*x+'px');tilt.style.setProperty('--photo-y',-16*y+'px');tilt.style.setProperty('--frame-shine',(50+140*x)+'%');}});
});
trackPointer($('#book'),{stiffness:70,damping:16,mass:.8,mouseOnly:true,render:(x,y)=>{$('#book').style.transform=`rotateX(${-7*y}deg) rotateY(${9*x}deg)`;$('#book').style.setProperty('--book-shine',x*60+'%');}});
$$('.event-card').forEach(card=>trackPointer(card,{stiffness:150,damping:18,mass:1,mouseOnly:true,disabled:()=>card.classList.contains('expanded'),render:(x,y)=>{if(card.classList.contains('expanded')){card.style.rotate='none';return;}const rx=-8*y*Math.PI/180,ry=12*x*Math.PI/180,sx=Math.sin(rx/2),cx=Math.cos(rx/2),sy=Math.sin(ry/2),cy=Math.cos(ry/2),angle=2*Math.acos(clamp(cx*cy,-1,1));card.style.rotate=angle<.00001?'none':`${sx*cy} ${cx*sy} ${sx*sy} ${angle}rad`;}}));
addEventListener('pointermove',e=>{if(motion.matches||e.pointerType!=='mouse'||gateState!=='open'||$('.hero').getBoundingClientRect().bottom<0)return;heroMotion.x.target=clamp(e.clientX/innerWidth-.5,-.5,.5);heroMotion.y.target=clamp(e.clientY/innerHeight-.5,-.5,.5);requestSceneMotion();},{passive:true});
let orientationBaseline=null;
addEventListener('deviceorientation',e=>{if(motion.matches||matchMedia('(pointer:fine)').matches||e.gamma==null||e.beta==null||gateState!=='open')return;orientationBaseline??=e.beta;heroMotion.x.target=clamp(e.gamma/50,-.5,.5);heroMotion.y.target=clamp((e.beta-orientationBaseline)/50,-.5,.5);requestSceneMotion();},{passive:true});
$('.hero-art').append($('.petals'));
for(let i=0;i<12;i++){const petal=document.createElement('i');petal.style.cssText=`--x:${(27*i+13)%94}%;--top:${20+17*i%55}%;--duration:${9+i%4*2}s;--delay:${i*.8}s;--dx:${i%2?35:-35}px;--spin:${i%2?360:-360}deg;width:${7+i%3*2}px;height:${10+i%3*3}px`;if(i%3===0)petal.className='gold-petal';$('.petals').append(petal);}
const sparkles=document.createElement('div');sparkles.className='hero-sparkles';sparkles.setAttribute('aria-hidden','true');$('.hero-art').append(sparkles);
for(let i=0;i<24;i++){const spark=document.createElement('i');spark.style.cssText=`left:${(31*i+7)%100}%;top:${50+19*i%45}%;width:${1.5+i%3}px;height:${1.5+i%3}px;--duration:${5.5+i%5}s;--delay:${i*.35}s;--dx:${i%2?22:-22}px`;sparkles.append(spark);}
for(let i=0;i<6;i++){const bokeh=document.createElement('i');bokeh.className='hero-bokeh';bokeh.style.cssText=`left:${8+17*i}%;top:${72+i%3*8}%;width:${4+i%3*2}%;--duration:${5+i}s;--delay:${i*.7}s`;$('.hero-art').append(bokeh);}
const flightLayer=document.createElement('div');flightLayer.className='hero-flight-layer';flightLayer.setAttribute('aria-hidden','true');$('.hero-art').append(flightLayer);
for(let i=0;i<5;i++){const bird=document.createElement('i');bird.className='hero-bird';bird.textContent='︶';bird.style.cssText=`--duration:${18+3*i}s;--delay:${2*i}s`;flightLayer.append(bird);}
function positionHeroBirds(){
  const layer=$('.hero-flight-layer');if(!layer)return;
  const art=$('.hero-art'),hero=$('#home'),layout=skyFlightLayout(art.offsetHeight,hero.offsetHeight,hero.dataset.layout==='portrait');
  layer.hidden=!layout.visible;layer.style.setProperty('--sky-ceiling',layout.ceiling*100+'%');layer.style.setProperty('--bird-lift',layout.lift+'px');
  $$('.hero-bird',layer).forEach((bird,i)=>{bird.style.top=(layout.top+(layout.bottom-layout.top)*i/4)+'px';bird.style.fontSize=layout.fontSize+'px';});
}
new ResizeObserver(positionHeroBirds).observe($('.hero-art'));positionHeroBirds();

$('#copy-hashtag').addEventListener('click',async()=>{
  const hashtag = content.config.couple.hashtag;
  if (!hashtag) return;
  try { await navigator.clipboard.writeText(hashtag); toast('Copied ' + hashtag); } catch { toast(hashtag); }
});
const ambientObserver=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('motion-paused',!entry.isIntersecting)),{rootMargin:'120px'});$$('.hero,.portrait-tilt,.book,.story-year,.family-photo,.rsvp-form').forEach(e=>ambientObserver.observe(e));
$$('.blessing-section,.events-section,.gallery-section').forEach(e=>ambientObserver.observe(e));
const flowerObserver = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('in-view',entry.isIntersecting);
});
$$('.venue-flower').forEach(flower => flowerObserver.observe(flower));
const controlSheens=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('control-in-view',entry.isIntersecting)),{rootMargin:'120px'});
$$('.event-links a:first-child,[data-venue-directions],.submit-group .gold-button').forEach(e=>controlSheens.observe(e));
$$('.story-year>div>span').forEach(e=>{e.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>';});
function connectArtwork() {
  const css = document.documentElement.style;
  const bridges = new Map();
  for (const image of $$('img[data-punjabi-art]')) {
    const key = image.dataset.punjabiArt;
    bridges.set(image, () => css.setProperty('--punjabi-' + key, 'url(' + JSON.stringify(image.src) + ')'));
  }
  const paper = $('#book .paper-art');
  const spine = $('.book-spine img');
  if (paper instanceof HTMLImageElement && spine) bridges.set(paper, () => { spine.src = paper.src; });
  const observer = new MutationObserver(records => {
    for (const { target } of records) bridges.get(target)();
  });
  for (const [image, sync] of bridges) {
    sync();
    observer.observe(image, { attributes: true, attributeFilter: ['src'] });
  }
}
connectArtwork();
async function prepareCover(skipOpening){
  // The boot timer covers missing scripts. A slow image must be allowed to finish.
  clearTimeout(window.__royalLoadTimeout);
  if (content.config.presentation) {
    // The deferred presentation script runs after this module and applies saved
    // image sources on its first frame. Decode those replacements once mounted.
    if (document.readyState !== 'complete') {
      await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
    }
    await new Promise(requestAnimationFrame);
  }
  const art = $$('.hero-art .responsive-art img');
  if (!skipOpening) art.push(...$$('#gate .responsive-art img'));
  const required = art.filter(image => image.getClientRects().length);
  if (!skipOpening) {
    // These same elements supply the CSS backgrounds, including saved replacements.
    const portrait = $('#gate').dataset.layout === 'portrait';
    const keys = portrait ? ['gate-plate-phone','gate-valance'] : ['gate-plate-desktop'];
    for (const key of keys) required.push($('[data-punjabi-art="' + key + '"]'));
  }
  const typography = Promise.allSettled([
    document.fonts.load('400 24px "Playfair Display"'),
    document.fonts.load('italic 600 36px "Playfair Display"'),
    document.fonts.load('700 32px "Playfair Display"'),
    document.fonts.load('700 12px "Inter"')
  ]);
  await Promise.all([typography, ...required.map(image => image.decode())]);
  if (document.documentElement.classList.contains('royal-load-failed')) throw new Error('Invitation cover timed out');
  $('#gate').classList.remove('gate-loading');
  gateMotion.ready();
  $('#open-gate').disabled=false;
}
function notify(type) {
  if (parent !== window && location.origin !== 'null') parent.postMessage({ type, templateId }, location.origin);
}
function skipGate() {
  openingTimers.forEach(clearTimeout); openingTimers = [];
  gateState = 'open'; $('#gate').hidden = true; gateMotion.hide();
  document.body.classList.remove('sealed'); $('#invitation').inert = false;
  $('.hero').classList.add('entered', 'hero-no-intro'); startInvitationMotion(true); updateScroll();
}
function refreshDynamicLayers() {
  const message = $('.word-reveal');
  if (!message.hidden && !$('.word-sequence', message)) splitWords(message,.3);
  if (scrollEffectsStarted) {
    entranceObservers.forEach(({observer,selector})=>$$(selector).forEach(node=>observer.observe(node)));
    $$('.event-card').forEach(node=>eventToneObserver.observe(node));
    $$('.venue-flower').forEach(flower=>flowerObserver.observe(flower));
    updateScroll();
  }
  if (!content.enabled('opening') && gateState !== 'open') skipGate();
  updateGateLayout();
  updateCountdown();
}
content.onChange = refreshDynamicLayers;
if (builder) addEventListener('message', event => {
  if (event.source !== parent || event.origin !== location.origin || location.origin === 'null') return;
  const data = event.data;
  if (data?.templateId !== templateId) return;
  if (data.type === 'everafter:keepsake-config' && data.config && typeof data.config === 'object' && !Array.isArray(data.config)) {
    content.render(data.config);
    requestAnimationFrame(() => notify('everafter:keepsake-rendered'));
  }
  if (data.type === 'everafter:keepsake-section') {
    const section = model.sections.find(item => item.id === (data.section || data.sectionId));
    const target = section && document.getElementById(section.target);
    if (target && !target.hidden) target.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
});
try {
  const skipOpening = staticPreview || deviceMotion.matches || params.has('skipIntro') || !content.enabled('opening');
  await prepareCover(skipOpening);
  if (skipOpening) skipGate();
  document.documentElement.classList.remove('royal-pending');
  document.documentElement.dataset.invitationReady = templateId;
  if (published) window.EA_PUBLIC_RENDER_READY?.();
  notify('everafter:keepsake-ready'); notify('everafter:keepsake-rendered');
} catch (error) {
  failInvitation();
  if (error.name !== 'EncodingError') throw error;
}
