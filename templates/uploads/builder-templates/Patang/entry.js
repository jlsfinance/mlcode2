const DURATION = 4420;
const clamp = value => Math.min(1, Math.max(0,value));
function smooth(value) { const x = clamp(value); return x*x*(3-2*x); }
function between(value,start,end) { return smooth((value-start)/(end-start)); }
const number = value => value.toFixed(2);

export function initEntry({onChange=()=>{}}={}) {
  const root = document.documentElement;
  const dialog = document.getElementById('patang-opening');
  const stage = dialog.querySelector('.pk-kite-stage');
  const craft = stage.querySelector('.pk-craft');
  // Keep the artwork on the same SVG plane as its knot and streamers. The
  // original painted edge stays intact unless a custom photo replaces it.
  const artwork = dialog.querySelector('.pk-kite-art');
  const surface = craft.querySelector('.pk-paper-surface');
  function updateArtwork() {
    const src = artwork.getAttribute('src');
    if (!src) return;
    if (surface.getAttribute('href') !== src) surface.setAttribute('href', src);
    if (artwork.hasAttribute('data-ea-custom-image')) {
      surface.setAttribute('clip-path', 'url(#pk-kite-outline)');
      surface.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    } else {
      surface.removeAttribute('clip-path');
      surface.removeAttribute('preserveAspectRatio');
    }
  }
  const artObserver = new MutationObserver(updateArtwork);
  artObserver.observe(artwork,{attributes:true,attributeFilter:['src','data-ea-custom-image']});
  updateArtwork();
  const line = stage.querySelector('.pk-cotton-line');
  const streamers = [...stage.querySelectorAll('.pk-streamer')];
  const sheet = dialog.querySelector('.pk-sky-sheet');
  const skyline = dialog.querySelector('.pk-horizon-deck') || dialog.querySelector('.pk-roofline');
  const coverType = dialog.querySelector('.pk-cover-type');
  const trigger = document.getElementById('let-kite-fly');
  const skip = document.getElementById('skip-kite');
  const hero = document.getElementById('beginning');
  const photograph = hero.querySelector('.pk-portrait');
  const distant = hero.querySelector('.pk-distant-kite');
  const proceed = hero.querySelector('.pk-proceed');
  const words = [...hero.querySelector('.pk-hero-type').children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let state = 'closed', clock = 0, wind = 1.7, frame = 0, previous = null;
  let pose = null, releasePose = null;
  let loadRun=0, pending=false, lineEnd=560;
  const listeners = new AbortController();
  const listen = (element,event,callback) => element.addEventListener(event,callback,{signal:listeners.signal});
  const still = () => reduced.matches || document.body.matches('.gentle,.paused-by-user');
  const blocked = () => document.hidden || document.body.classList.contains('motion-paused');

  function setState(next) {
    state=next;
    root.dataset.entry=next;
    onChange(next);
  }
  function stopClock() {
    cancelAnimationFrame(frame);
    frame=0;
    previous=null;
  }
  function idlePose() {
    return {
      x:222 + 5*Math.sin(wind*.84) + 1.9*Math.sin(wind*1.73),
      y:173 + 3.2*Math.cos(wind*1.12),
      angle:9 + 5.7*Math.sin(wind*.92) + 1.8*Math.sin(wind*1.74),
      scale:1,
    };
  }
  function flyingPose() {
    const takeUp=between(clock,0,340), rise=between(clock,260,1630);
    const outward=between(clock,740,2670), distance=between(clock,1180,3250);
    return {
      x:releasePose.x-7*takeUp + 15*rise + 57*outward + 36*distance,
      y:releasePose.y+7*takeUp - 85*rise - 136*outward - 171*distance,
      angle:releasePose.angle-7*takeUp + 19*rise - 27*outward + 12*distance,
      scale:1-.04*takeUp - .09*rise - .46*outward - .24*distance,
    };
  }
  function drawKite() {
    pose=state==='travelling' ? flyingPose() : idlePose();
    const {x,y,angle,scale}=pose;
    craft.setAttribute('transform','translate('+number(x)+' '+number(y)+') rotate('+number(angle)+') scale('+number(scale)+')');
    const radians=angle*Math.PI/180;
    const knotX=x+(-13.5*Math.cos(radians)-29*Math.sin(radians))*scale;
    const knotY=y+(-13.5*Math.sin(radians)+29*Math.cos(radians))*scale;
    const slipping=state==='travelling' ? between(clock,520,2620) : 0;
    const handX=126+slipping*85, handY=lineEnd-slipping*205;
    const sag=17+9*Math.sin(wind*.8)-slipping*14;
    line.setAttribute('d','M'+number(knotX)+' '+number(knotY)+' Q'+number((knotX+handX)/2+sag)+' '+number(knotY+(handY-knotY)*.68)+' '+number(handX)+' '+number(handY));
    streamers.forEach((strip,i)=>{
      const phase=wind*2.9 + i*1.32, length=[77,63,53][i];
      const sweep=(state==='travelling'?17*between(clock,260,1490):0) + [0,-4,4][i];
      strip.setAttribute('d','M0 131 Q'+number(4*Math.sin(phase)+sweep*.20)+' '+(131+length*.22)+' '+number(Math.sin(phase-.8)*5+sweep*.36)+' '+number(131+length*.44)+' T'+number(Math.sin(phase-2.5)*10+sweep)+' '+(131+length));
    });
  }
  function measureString() {
    const scene=stage.getBoundingClientRect(), cover=sheet.getBoundingClientRect();
    if (scene.width>0) lineEnd=Math.max(505,(cover.bottom-scene.top)*440/scene.width+24);
  }
  function paintTravel() {
    const reveal=between(clock,870,3330);
    sheet.style.maskPosition='0 '+number(reveal*100)+'%';
    // The board remains opaque during the tug. The extra fade also serves
    // engines that display a CSS gradient but cannot animate its mask.
    sheet.style.opacity=String(1-between(clock,2040,3310));
    skyline.style.transform='translateY('+number(between(clock,290,2340)*41)+'%)';
    coverType.style.opacity=String(1-between(clock,140,900));
    trigger.style.opacity=String(1-between(clock,0,330));
    const camera=1-between(clock,680,3440);
    photograph.style.transform='translateY('+number(camera*2.6)+'%) scale('+number(1+.085*camera)+')';
    words.forEach((word,i)=>{
      const visible=between(clock,2530+i*165,3380+i*185);
      word.style.opacity=String(visible);
      word.style.transform='translateY('+number((1-visible)*5)+'px)';
    });
    proceed.style.opacity=String(between(clock,3650,4310));
    distant.style.opacity=String(.65*between(clock,3110,3970));
  }
  function tick(now) {
    frame=0;
    if (blocked() || state==='arrived' || !dialog.open) { previous=null; return; }
    const elapsed=previous===null ? 0 : Math.max(0,now-previous);
    previous=now;
    wind+=elapsed/1000;
    if (state==='travelling') {
      clock+=elapsed;
      if (clock>=DURATION) { finish(); return; }
      paintTravel();
    }
    drawKite();
    frame=requestAnimationFrame(tick);
  }
  function syncMotion() {
    if ((state==='travelling' || pending) && still()) { finish(); return; }
    if (blocked() || still() || !dialog.open || state==='arrived') { stopClock(); return; }
    if (!frame) frame=requestAnimationFrame(tick);
  }
  function cleanPaint() {
    for (const el of [sheet,skyline,coverType,trigger,photograph,distant,proceed,...words]) {
      el.style.removeProperty('transform');
      el.style.removeProperty('opacity');
    }
    sheet.style.removeProperty('mask-position');
    dialog.removeAttribute('data-pointer-open');
    dialog.removeAttribute('data-keyboard');
    trigger.removeAttribute('aria-disabled');
  }
  function open() {
    if (dialog.open && state!=='arrived') return;
    stopClock(); cleanPaint();
    loadRun++;pending=false;clock=0;wind=1.7;
    setState('closed');
    if (!dialog.open) dialog.showModal();
    measureString();
    drawKite();
    trigger.focus({preventScroll:true});
    syncMotion();
  }
  async function start(event) {
    if (state!=='closed' || pending) return;
    if (still()) { finish(); return; }
    const run=++loadRun;
    pending=true;
    trigger.setAttribute('aria-disabled','true');
    dialog.toggleAttribute('data-pointer-open',Boolean(event?.detail));
    // Normal cached opens resolve before the next paint. Cold opens retain
    // the flying kite and the Skip control until there is a portrait to reveal.
    try { await photograph.decode(); }
    catch { if (photograph.complete && !photograph.naturalWidth) photograph.hidden=true; }
    if (run!==loadRun || state!=='closed') return;
    pending=false;
    releasePose=pose || idlePose();
    clock=0;
    // Give both sides of the sky mask their initial pose before the state
    // change, including when a first click arrived during module loading.
    paintTravel();
    setState('travelling');
    skip.focus({preventScroll:true});
    previous=null;
    syncMotion();
  }
  function finish() {
    if (state==='arrived' && !dialog.open) return;
    loadRun++;pending=false;
    const restore=dialog.open;
    stopClock();
    setState('arrived');
    if (dialog.open) dialog.close();
    cleanPaint();
    if (restore && !document.hidden) hero.focus({preventScroll:true});
  }
  function replay() {
    window.scrollTo({top:0,left:0,behavior:'instant'});
    open();
  }
  listen(trigger,'click',start);
  listen(craft,'click',start);
  listen(skip,'click',finish);
  listen(dialog,'cancel',event=>{event.preventDefault();finish();});
  listen(dialog,'close',()=>{if(!dialog.open && state!=='arrived')finish();});
  listen(document,'visibilitychange',syncMotion);
  listen(dialog,'keydown',()=>{dialog.removeAttribute('data-pointer-open');dialog.setAttribute('data-keyboard','');});
  listen(window,'resize',()=>{if(dialog.open){measureString();drawKite();}});
  listen(reduced,'change',syncMotion);
  const observer=new IntersectionObserver(([entry])=>{
    hero.toggleAttribute('data-wind-visible',entry.isIntersecting && entry.intersectionRatio>0);
  });
  observer.observe(hero);
  const classes=new MutationObserver(syncMotion);
  classes.observe(document.body,{attributes:true,attributeFilter:['class']});
  return {open,start,finish,skip:finish,replay,syncMotion,isArrived:()=>state==='arrived',
    destroy(){finish();artObserver.disconnect();observer.disconnect();classes.disconnect();listeners.abort();}};
}
