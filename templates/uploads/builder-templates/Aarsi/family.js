const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function track(element, frames, duration, easing = 'linear') {
  const animation = element.animate(frames, {duration, easing, fill:'both'});
  animation.pause();
  animation.currentTime = 0;
  return animation;
}

// Opening and closing use the same track. Changing direction keeps the
// current paper angle, flower position and ink length, even mid-gesture.
function followReveal(owner, animations, reverseSpeed, canAdvance = () => true, onState = () => {}) {
  const layers = animations.map(animation=>({animation, end:animation.effect.getComputedTiming().endTime, time:0}));
  let frame = 0, last = 0, rate = 0;
  function advanceLayers(advance) {
    let inFlight = false;
    for (const layer of layers) {
      const pose = Math.max(0,Math.min(layer.end,layer.time+advance));
      if (pose !== layer.time) {
        layer.time = pose;
        layer.animation.currentTime = pose;
      }
      if (rate > 0 ? pose < layer.end : pose > 0) inFlight = true;
    }
    return inFlight;
  }
  function tick(now) {
    frame = 0;
    const elapsed=Math.max(0,now-last);
    last = now;
    const inFlight=advanceLayers(rate*(rate<0 ? elapsed : Math.min(140,elapsed)));
    if (inFlight) frame=requestAnimationFrame(tick);
    else onState();
  }
  function sync() {
    const paused = document.hidden || document.documentElement.hasAttribute('data-ac-paused');
    const open = owner.dataset.open === 'true';
    const now=performance.now();
    // Safari can throttle rAF for offscreen content. A long absence must still
    // leave the next visit at the closed pose.
    if (frame && rate<0) advanceLayers(rate*Math.max(0,now-last));
    cancelAnimationFrame(frame);
    frame=0;
    if (reduced.matches) {
      rate=0;
      for (const layer of layers) { layer.time=0; layer.animation.currentTime=0; }
    } else {
      rate=paused ? 0 : open ? (canAdvance() ? 1 : 0) : -reverseSpeed;
      if (rate && layers.some(layer => rate > 0 ? layer.time < layer.end : layer.time > 0)) {
        last=now;
        frame=requestAnimationFrame(tick);
      }
    }
    onState();
  }
  const watch = new MutationObserver(sync);
  watch.observe(owner, {attributes:true, attributeFilter:['data-open']});
  watch.observe(document.documentElement, {attributes:true, attributeFilter:['data-ac-paused']});
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  sync();
  return {
    sync,
    destroy() {
      watch.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
      cancelAnimationFrame(frame);
      animations.forEach(animation => animation.cancel());
    }
  };
}

function openLetter(letter) {
  if (!letter.animate) return;
  const duration = 1740;
  const clasp = letter.querySelector('.af-clasp');
  const closedClasp = {transform:'translate(-50%,-50%) rotate(0deg) scale(1)',opacity:1};
  const liftedClasp = {transform:'translate(-64%,-92%) rotate(-12deg) scale(.8)',opacity:0};
  const animations = [track(clasp, [
    {...closedClasp,offset:0}, {...closedClasp,offset:.06,easing:'ease-in-out'},
    {...liftedClasp,offset:.37}, {...liftedClasp,offset:1}
  ], duration)];
  for (const [index, fold] of letter.querySelectorAll('.af-fold').entries()) {
    const sign = index === 0 ? -1 : 1;
    const folded = {transform:'rotateY(0deg)',opacity:1};
    animations.push(track(fold, [
      {...folded,offset:0}, {...folded,offset:index === 0 ? .14 : .23, easing:'cubic-bezier(.32,0,.29,1)'},
      {transform:'rotateY('+sign*87+'deg)',opacity:1,offset:index === 0 ? .82 : .90,easing:'ease-out'},
      {transform:'rotateY('+sign*103+'deg)',opacity:0,offset:1}
    ], duration));
  }
  for (const [index, petal] of letter.querySelectorAll('.af-blossoms i').entries()) {
    const side = index % 2 ? 1 : -1;
    const x = side*(34 + (index*27)%78), up = -(27 + (index*17)%43), down = 57 + (index*13)%69;
    const release = .10 + index*.015;
    const seed = {opacity:0,transform:'translate(-50%,-50%) rotate(5deg) scale(.45)'};
    const settle = {opacity:0,transform:'translate('+x+'px,'+down+'px) rotate('+side*(140+index*15)+'deg) scale(.68)'};
    animations.push(track(petal, [
      {...seed,offset:0}, {...seed,offset:release,easing:'ease-out'},
      {opacity:.94,transform:'translate('+x*.6+'px,'+up+'px) rotate('+side*(48+index*13)+'deg) scale(.98)',offset:release+.25,easing:'ease-in'},
      {opacity:.70,transform:'translate('+x*.93+'px,'+down*.48+'px) rotate('+side*(104+index*15)+'deg) scale(.76)',offset:release+.59,easing:'ease-out'},
      {...settle,offset:release+.73}, {...settle,offset:1}
    ], 2630));
  }
  letter.classList.add('af-animated-letter');
  return followReveal(letter,animations,1.45).destroy;
}

function followDate(almanac) {
  const pen = almanac.querySelector('.af-flying-heart');
  const thread = almanac.querySelector('.af-thread');
  const route = thread.querySelector('path');
  if (!pen.animate || !route.getTotalLength) return;
  const length = route.getTotalLength();
  const points = [];
  for (let sample = 0; sample <= 100; sample++) {
    const p = sample / 100;
    const point = route.getPointAtLength(length*p);
    points.push({left:point.x/7+'%', top:point.y/5+'%', opacity:Math.min(1,p*15)});
  }
  const duration = 3920;
  const easing = 'cubic-bezier(.32,.06,.46,.97)';
  const flight = track(pen,points,duration,easing);
  const trace = track(route,[
    {strokeDasharray:'100 100',strokeDashoffset:100}, {strokeDasharray:'100 100',strokeDashoffset:0}
  ],duration,easing);
  const glow = track(thread,[
    {opacity:0,offset:0}, {opacity:.60,offset:.27}, {opacity:.46,offset:.77}, {opacity:0,offset:1}
  ],duration);

  const ink = almanac.querySelector('.af-calendar-ink');
  let routeVisible = false;
  const drawing = followReveal(almanac,[flight,trace,glow],1.65,()=>routeVisible,showLanding);
  // The shared chapter controller selects entry and exit. Within its small
  // hysteresis band, pause the pen if the guest can no longer see its route.
  const viewport = new IntersectionObserver(([entry])=>{
    const viewportHeight = entry.rootBounds?.height ?? innerHeight;
    routeVisible = entry.isIntersecting && (entry.boundingClientRect.height > viewportHeight ||
      entry.intersectionRect.height >= entry.boundingClientRect.height-1);
    drawing.sync();
  },{rootMargin:'-5px 0px',threshold:[0,.90,.995,1]});
  viewport.observe(ink);
  return () => {
    viewport.disconnect();
    drawing.destroy();
  };
  function showLanding() {
    almanac.classList.toggle('af-calendar-live',!reduced.matches);
    const landed = !reduced.matches && almanac.dataset.open === 'true' && flight.currentTime >= duration;
    almanac.classList.toggle('af-calendar-landed',landed);
  }
}

export function initFamily({ inline, params }) {
  // Keep both paper surfaces exposed for the layer picker and static previews.
  if (inline || params.has('staticPreview')) return;
  const letter = document.querySelector('#family .af-letter');
  const calendar = document.querySelector('#date .af-almanac');
  const closeLetter = letter && !letter.closest('[hidden]') ? openLetter(letter) : null;
  const closeCalendar = calendar && !calendar.closest('[hidden]') ? followDate(calendar) : null;
  return () => {
    closeLetter?.();
    closeCalendar?.();
  };
}
