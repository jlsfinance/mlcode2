import {sceneFrame} from './responsive.js?v=fluid-scene-v13';
import {GardenBackdrop} from './scene.js?v=fluid-scene-v13';
import {ClothCurtains} from './cloth.js?v=fluid-scene-v13';
import {curtainProgress,prepareCubic} from './curtain-motion.js?v=fluid-scene-v13';
/** Original layer animation. Reference used for timing observation only; no source media. */
export const TIMING=Object.freeze({duration:10.368,doorsClear:4.85,curtainsStart:5.05,curtainsEnd:10,curtainsMainEnd:9.05,namesStart:7.368,namesFade:.7,dateDelay:.15});
const DOORS=[[0,0],[.125,.014],[.625,.052],[1.125,.113],[1.625,.178],[2.125,.279],[2.625,.411],[3.125,.592],[3.625,.804],[4.125,1.0],[4.85,1.42]];
const DOOR_LEFT=[[0,0],[.125,.002],[.625,.037],[1.125,.104],[1.625,.156],[2.125,.262],[2.625,.388],[3.125,.576],[3.625,.796],[4.125,1],[4.85,1.42]];
const DOOR_RIGHT=[[0,0],[.125,.026],[.625,.067],[1.125,.122],[1.625,.2],[2.125,.296],[2.625,.434],[3.125,.608],[3.625,.812],[4.125,1],[4.85,1.42]];
const SEAL_X=[[0,1],[.125,1],[1.125,.997],[2.125,.944],[2.625,.883],[3.125,.796],[3.625,.696],[4.85,.6]];
const SEAL_Y=[[0,1],[.125,1.004],[1.125,1.033],[2.125,1.065],[2.625,1.081],[3.125,1.096],[3.625,1.107],[4.85,1.107]];
const SEAL_OFFSET=[[0,4],[.125,-5.5],[1.125,-3.9],[2.125,-1.3],[2.625,.1],[3.125,1.2],[3.625,6],[4.85,6]];
const SEAL_DROP=[[0,0],[.125,0],[1.125,1],[2.125,2],[2.625,3.5],[3.125,4.5],[3.625,5.5],[4.85,5.5]];
const SHADOW=[[0,.92],[.125,.88],[1.125,.88],[2.125,.78],[2.625,.65],[3.125,.5],[3.625,.41],[4.125,.32],[4.85,.19],[5.3,.1],[5.55,.09],[6.5,0]];
const LEFT_LIGHT=[[0,1],[.125,.93],[1.125,.8],[2.125,.62],[2.625,.56],[3.125,.49],[4.125,.49]];
const RIGHT_LIGHT=[[0,1],[.125,1.095],[1.125,1.13],[2.125,1.13],[2.625,1.17],[3.125,1.2],[4.125,1.2]];
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
export function cssEase(x,x1,y1,x2,y2){x=clamp(x);if(x<1e-9)return 0;if(x>1-1e-9)return 1;const value=(u,a,b)=>3*(1-u)*(1-u)*u*a+3*(1-u)*u*u*b+u*u*u;let lo=0,hi=1,u=x;for(let i=0;i<18;i++){u=(lo+hi)/2;if(value(u,x1,x2)<x)lo=u;else hi=u}return value(u,y1,y2)}
const textEase=x=>cssEase(x,0,0,.58,1),coverEase=x=>cssEase(x,.42,0,.58,1);
const motionCurves=new Map();
function interpolate(points,t){if(!motionCurves.has(points))motionCurves.set(points,prepareCubic(points.map(p=>p[0]),points.map(p=>p[1]),{startSlope:0,endSlope:0}));return motionCurves.get(points)(t)}
export function sampleOpening(seconds){const t=Math.max(0,Math.min(TIMING.duration,Number(seconds)||0));const curtain=curtainProgress(t);return Object.freeze({time:t,door:interpolate(DOORS,t),doorLeft:interpolate(DOOR_LEFT,t),doorRight:interpolate(DOOR_RIGHT,t),sealScaleX:interpolate(SEAL_X,t),sealScaleY:interpolate(SEAL_Y,t),sealOffsetX:interpolate(SEAL_OFFSET,t),sealTop:984+interpolate(SEAL_DROP,t)+11.4*(interpolate(SEAL_Y,t)-1),curtain,curtainOpacity:1,sceneLight:1,sceneShadow:interpolate(SHADOW,t),leftDoorLight:interpolate(LEFT_LIGHT,t),rightDoorLight:interpolate(RIGHT_LIGHT,t),cameraScale:1,nameOpacity:textEase((t-TIMING.namesStart)/TIMING.namesFade),dateOpacity:textEase((t-TIMING.namesStart-TIMING.dateDelay)/TIMING.namesFade),coverOpacity:1-coverEase(t/.8),complete:t>=TIMING.duration,phase:t<4.85?'doors':t<5.05?'curtain-hold':t<7.368?'curtains':t<9.05?'names':'settle'});}
export const projectFrame=sceneFrame;
export class GardenOpening{
 constructor(root,{onStart=()=>{},onFinish=()=>{}}={}){
  this.root=root;this.onStart=onStart;this.onFinish=onFinish;
  this.stage=root.querySelector('.opening-stage');this.opener=root.querySelector('#open-invitation');
  this.label=root.querySelector('.tap-label');this.skipButton=root.querySelector('#skip-opening');
  this.names=root.querySelector('.names-on-scene');this.valance=root.querySelector('.curtain-valance');
  this.state='idle';this.seconds=0;this.generation=0;this.preparing=false;
  this.backdrop=new GardenBackdrop(root.querySelector('#hero-backdrop'),root.querySelector('#backdrop-material'));
  this.cloth=new ClothCurtains(root.querySelector('#curtain-canvas'),root.querySelector('#curtain-pearls'));
  const critical=[...root.querySelectorAll('img[data-critical]')];
  const clothImages=['curtain-material','curtain-open-material','curtain-pearl-material'].map(id=>root.querySelector('#'+id));
  let clothSources='';
  const refreshArtwork=()=>{
   if(clothImages.every(image=>image.complete&&image.naturalWidth)){
    const sources=clothImages.map(image=>image.currentSrc).join('|');
    if(sources!==clothSources){this.cloth.setTextures(...clothImages);clothSources=sources;}
   }
   this.backdrop.draw();this.render(this.seconds);
  };
  this.ready=Promise.all(critical.map(image=>image.decode().catch(()=>null))).then(()=>{
   refreshArtwork();root.dataset.openingReady='true';
  });
  // Builder artwork replacements must also redraw the Canvas layers.
  critical.forEach(image=>image.addEventListener('load',refreshArtwork));
  this.opener.addEventListener('click',()=>this.start());this.skipButton.addEventListener('click',()=>this.skip());
  if('ResizeObserver'in window){this.resize=new ResizeObserver(()=>this.project());this.resize.observe(root);}
  else window.addEventListener('resize',()=>this.project(),{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.state==='playing')this.pause();else if(!document.hidden&&this.state==='paused')this.resume()});
  this.project();this.reset(false);
 }
 project(pixelRatio=typeof window==='undefined'?1:(window.devicePixelRatio||1)){
  const bounds=this.root.getBoundingClientRect(),p=sceneFrame(bounds.width,bounds.height),view=typeof window==='undefined'?bounds.height:(window.visualViewport?.height||window.innerHeight||bounds.height);
  this.frame=p;this.coverHeight=p.scale?Math.min(bounds.height,view)/p.scale:p.nativeHeight;
  const properties={'--projection-scale':p.scale,'--projection-x':'0px','--projection-y':'0px','--scene-native-height':p.nativeHeight+'px','--cover-native-height':this.coverHeight+'px','--cover-visible-height':Math.min(bounds.height,view)+'px','--names-top':(260+(p.upperHeight-260)*.5)+'px','--names-height':Math.max(220,p.upperHeight-330)+'px','--name-height-fit':Math.min(1,Math.max(220,p.upperHeight-330)/380)};
  for(const [key,value]of Object.entries(properties))this.root.style.setProperty(key,value);
  this.backdrop.resize(p,pixelRatio);this.cloth.setScale(p.scale*pixelRatio,p.nativeHeight,p.upperHeight);this.render(this.seconds);
 }

 lock(){document.documentElement.classList.add('opening-locked');document.body.style.overflow='';window.scrollTo({top:0,left:0,behavior:'instant'});}
 unlock(){document.documentElement.classList.remove('opening-locked');document.body.style.overflow='';window.scrollTo({top:0,left:0,behavior:'instant'});}
 render(t){const s=sampleOpening(t);this.seconds=s.time;this.root.dataset.openingTime=s.time.toFixed(3);this.root.dataset.openingPhase=s.phase;this.stage.style.setProperty('--door-shift',s.door*100+'%');this.stage.style.setProperty('--door-left-shift',s.doorLeft*100+'%');this.stage.style.setProperty('--door-right-shift',s.doorRight*100+'%');this.stage.style.setProperty('--seal-scale-x',s.sealScaleX);this.stage.style.setProperty('--seal-scale-y',s.sealScaleY);this.stage.style.setProperty('--seal-offset-x',s.sealOffsetX+'px');this.stage.style.setProperty('--seal-top',(s.sealTop-984+(this.coverHeight||1920)/2)+'px');this.stage.style.setProperty('--scene-light',s.sceneLight);this.stage.style.setProperty('--scene-shadow',s.sceneShadow);this.stage.style.setProperty('--left-door-light',s.leftDoorLight);this.stage.style.setProperty('--right-door-light',s.rightDoorLight);this.cloth.render(s.time);this.valance.style.opacity=1;this.opener.style.opacity=s.coverOpacity;this.names.style.setProperty('--name-opacity',s.nameOpacity);this.names.style.setProperty('--date-opacity',s.dateOpacity);this.names.style.setProperty('--name-rise',(1-s.nameOpacity)*24+'px');this.names.style.setProperty('--date-rise',(1-s.dateOpacity)*16+'px');if(this.state!=='idle')this.opener.hidden=s.time>=.8;return s;}
 async start(){if(this.state!=='idle'||this.preparing)return;const generation=this.generation;this.preparing=true;this.opener.disabled=true;this.label.textContent='Preparing…';await this.ready;if(generation!==this.generation)return;this.preparing=false;if(matchMedia('(prefers-reduced-motion: reduce)').matches){this.skip();return}this.state='playing';this.root.dataset.openingState='playing';this.root.classList.add('has-started');this.label.textContent='Tap to open';this.skipButton.hidden=false;this.lock();this.onStart();this.root.dataset.motionFrames='0';this.last=performance.now();if(document.hidden){this.state='paused';this.root.dataset.openingState='paused';}else this.tick();}
 tick=()=>{if(this.state!=='playing')return;const now=performance.now();this.seconds+=(now-this.last)/1000;this.last=now;const s=this.render(this.seconds);this.root.dataset.motionFrames=String(Number(this.root.dataset.motionFrames||0)+1);if(s.complete)this.finish();else this.raf=requestAnimationFrame(this.tick)};
 pause(){if(this.state!=='playing')return;this.render(this.seconds+(performance.now()-this.last)/1000);this.state='paused';this.root.dataset.openingState='paused';cancelAnimationFrame(this.raf)}
 resume(){if(this.state!=='paused')return;this.state='playing';this.root.dataset.openingState='playing';this.last=performance.now();this.tick()}
 finish(){this.generation++;cancelAnimationFrame(this.raf);this.render(TIMING.duration);this.state='complete';this.root.dataset.openingState='complete';this.root.classList.add('has-started','is-complete');this.opener.hidden=true;this.skipButton.hidden=true;this.unlock();this.onFinish()}
 seek(seconds){cancelAnimationFrame(this.raf);this.generation++;this.preparing=false;this.state='review';this.root.dataset.openingState='review';this.root.classList.add('has-started');this.root.classList.remove('is-complete');this.render(seconds);this.opener.hidden=true;this.skipButton.hidden=true;this.root.classList.toggle('is-complete',this.seconds>=TIMING.duration);this.unlock();}
 skip(){this.finish()}
 reset(scroll=true){this.generation++;cancelAnimationFrame(this.raf);this.state='idle';this.preparing=false;this.root.dataset.openingState='idle';this.root.classList.remove('has-started','is-complete');this.opener.hidden=false;this.opener.disabled=false;this.label.textContent='Tap to open';this.skipButton.hidden=true;this.render(0);this.lock();if(scroll)window.scrollTo({top:0,behavior:'instant'})}
}
