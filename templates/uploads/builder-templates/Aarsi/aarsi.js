import { initSarovar } from './sarovar.js?v=2';
import { initTempleFlight } from './temple-flight.js?v=1';
import { createMirrorCamera } from './mirror-camera.js?v=1';
import { paintCasket } from './casket.js?v=2';

export function initEntry({signal, card, inline, params, published, enabled, demo}) {
  const root = document.documentElement;
  const stage = document.querySelector('.aa-stage');
  const cover = document.querySelector('#aa-cover');
  const room = cover.querySelector('.aa-dressing-room');
  const portrait = document.querySelector('#aa-portrait');
  const open = document.querySelector('#aa-open');
  const skip = document.querySelector('#aa-skip');
  const replay = document.querySelector('#aa-replay');
  const coverCopy = document.querySelector('.aa-cover-copy');
  const label = open.querySelector('span');
  const print = portrait.querySelector('.aa-portrait-art img');
  const couple = portrait.querySelector('.aa-people img');
  const ink = [...document.querySelector('.aa-portrait-copy').children];
  const mirror = document.querySelector('.aa-reflection');
  const jewel = mirror.closest('.aa-jewel');
  const camera = createMirrorCamera(stage, room, mirror,
    portrait.querySelector('.aa-scene'), portrait.querySelector('.aa-view-window'), print);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-aspect-ratio: 6/5)');
  const staticView = card || inline || params.has('staticPreview');
  const still = () => staticView || reduce.matches;
  const duration = 6900;
  const water = staticView ? () => {} : initSarovar(print, portrait.querySelector('.aa-water'), {
    signal, waterline:{portrait:0.416,wide:0.409},
    waterMasks:{portrait:'assets/harimandir-water.png',wide:'assets/harimandir-water-wide.png'}
  });
  const flock = staticView ? () => {} : initTempleFlight(print, portrait.querySelector('.aa-orbit'), signal);

  let time = 0;
  let speed = 0;
  let frame = 0;
  let lastTime = null;
  let lastHinge = -1;
  let decoded = '';
  let decodeTicket = 0;
  let coupleReady = false;
  let waitingToArrive = false;
  let stageVisible = true;
  function sceneReady() {
    return coupleReady && print.complete && (!print.naturalWidth || decoded===print.currentSrc);
  }
  function finishPendingArrival() {
    if (!signal.aborted && waitingToArrive && sceneReady()) settle(true);
  }
  function prepareCouple() {
    const ready = () => { coupleReady = true; finishPendingArrival(); };
    if (couple.decode && couple.naturalWidth) couple.decode().then(ready,ready);
    else if (couple.complete) ready();
  }
  couple.addEventListener('load', prepareCouple);
  couple.addEventListener('error', prepareCouple);
  prepareCouple();

  function readPhotograph() {
    const source = print.currentSrc;
    const ticket = ++decodeTicket;
    if (!source || !print.complete || !print.naturalWidth) return;
    const done = () => {
      if (ticket === decodeTicket && print.currentSrc === source) {
        decoded = source;
        finishPendingArrival();
      }
    };
    if (print.decode) print.decode().then(done, done);
    else done();
  }
  print.addEventListener('load', readPhotograph);
  print.addEventListener('error', finishPendingArrival);
  readPhotograph();

  function ease(t, begin, end) {
    const u = Math.max(0, Math.min(1, (t - begin) / (end - begin)));
    return u * u * (3 - 2 * u);
  }
  function develop(node, f) {
    node.style.opacity = f;
    node.style.filter = f === 0 || f === 1 ? 'none' : 'blur('+((1-f)*2.6)+'px)';
    node.style.translate = f === 1 ? 'none' : '0 '+((1-f)*6)+'px';
  }
  function paint(t) {
    const hinge = ease(t,160,2110);
    if (hinge !== lastHinge) { paintCasket(hinge, jewel); lastHinge = hinge; }
    coverCopy.style.opacity = 1-ease(t,120,1010);
    label.style.opacity = 1-ease(t,0,440);
    portrait.style.visibility = hinge>.55 ? 'visible' : '';
    camera.render(t,hinge,jewel.style.getPropertyValue('--aa-glass-print'));
    const view = stageVisible && t >= 1200 ? 'portrait' : false;
    water(view);
    flock(view);
    // Once the lens lands on the existing portrait, only the lettering develops.
    develop(ink[0],ease(t,4820,5610));
    develop(ink[1],ease(t,5060,6110));
    develop(ink[2],ease(t,5500,6440));
  }
  function setState(state) {
    root.dataset.aarsiState = state;
    const arrived = state === 'portrait';
    root.dataset.entry = arrived ? 'arrived' : 'cover';
    cover.inert = arrived;
    portrait.inert = !arrived;
    cover.setAttribute('aria-hidden',String(arrived));
    portrait.setAttribute('aria-hidden',String(!arrived));
    open.disabled = state !== 'cover';
  }
  function settle(arrived, moveFocus=true) {
    waitingToArrive=false;
    cancelAnimationFrame(frame); frame=0; lastTime=null; speed=0;
    time = arrived ? duration : 0;
    setState(arrived ? 'portrait' : 'cover');
    paint(time);
    if (moveFocus) (arrived ? portrait : open).focus({preventScroll:true});
  }
  function skipToPortrait() {
    if (sceneReady()) { settle(true); return; }
    waitingToArrive=true;
    cancelAnimationFrame(frame); frame=0; lastTime=null; speed=0;
    setState('opening');
    skip.focus({preventScroll:true});
  }
  function tick(now) {
    frame=0;
    if (!speed || document.hidden) return;
    const dt = lastTime === null ? 0 : Math.min(96,now-lastTime);
    lastTime = now;
    let next = Math.min(duration,Math.max(0,time + speed*dt));
    // Hold the lid before its reflection becomes visible until the whole scene can be painted.
    if (speed>0 && next>880 && !sceneReady()) next = Math.max(time,880);
    time=next;
    if ((speed>0 && time===duration) || (speed<0 && time===0)) {settle(speed>0);return;}
    paint(time);
    frame=requestAnimationFrame(tick);
  }
  function play(forward) {
    if (speed || root.dataset.aarsiState !== (forward ? 'cover' : 'portrait')) return;
    if (still()) {
      if (forward) skipToPortrait(); else settle(false);
      return;
    }
    camera.invalidate();
    speed=forward ? 1 : -1.8;
    lastTime=null;
    setState(forward ? 'opening' : 'returning');
    skip.focus({preventScroll:true});
    // Establish the reverse start pose before the next paint.
    paint(time);
    frame=requestAnimationFrame(tick);
  }
  open.addEventListener('click',()=>play(true));
  skip.addEventListener('click',skipToPortrait);
  replay.addEventListener('click',()=>play(false));
  document.addEventListener('visibilitychange',()=>{
    root.toggleAttribute('data-aarsi-hidden',document.hidden);
    cancelAnimationFrame(frame);frame=0;lastTime=null;
    if (!document.hidden && speed) frame=requestAnimationFrame(tick);
  }, {signal});
  const refresh = () => { camera.invalidate(); if (speed) paint(time); };
  const resize = new ResizeObserver(refresh);
  resize.observe(stage);
  const framing = new MutationObserver(refresh);
  framing.observe(print,{attributes:true,attributeFilter:['style','data-ea-custom-image']});
  print.addEventListener('load',refresh,{signal});
  const viewport = new IntersectionObserver(([entry])=>{
    if (stageVisible === entry.isIntersecting) return;
    stageVisible=entry.isIntersecting;
    const view=stageVisible && time>=1200 ? 'portrait' : false;
    water(view); flock(view);
  });
  viewport.observe(stage);
  wide.addEventListener('change',()=>{camera.invalidate();readPhotograph()}, {signal});
  reduce.addEventListener('change',()=>{
    if (!still() || !speed) return;
    if (speed>0) skipToPortrait(); else settle(false);
  }, {signal});
  const chapter = demo && document.getElementById(location.hash.slice(1));
  const deepLink = chapter && chapter.closest('#ac-story') && !chapter.closest('[hidden]');
  settle(card || params.has('skipIntro') || !enabled('opening') ||
    (published && reduce.matches) || !!deepLink, false);
  root.toggleAttribute('data-aarsi-hidden',document.hidden);
  root.setAttribute('data-aarsi-ready','');
  const pending=root.dataset.aarsiPending;
  delete root.dataset.aarsiPending;
  if (pending==='aa-open') play(true);
  if (pending==='aa-skip') skipToPortrait();

  return {
    isArrived: () => root.dataset.aarsiState === 'portrait',
    finish() {
      if (root.dataset.aarsiState !== 'portrait') settle(true, false);
    },
    replay() {
      window.scrollTo({top:0,behavior:'instant'});
      if (root.dataset.aarsiState !== 'cover') settle(false, false);
      camera.invalidate();
    },
    destroy() {
      frame && cancelAnimationFrame(frame);
      waitingToArrive = false;
      resize.disconnect();
      framing.disconnect();
      viewport.disconnect();
    }
  };
}
