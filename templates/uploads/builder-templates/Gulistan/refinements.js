(() => {
  'use strict';
  const body=document.body, hero=document.getElementById('beginning');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let queued=0;
  function camera(){
    queued=0;
    const still=reduced.matches||body.classList.contains('gentle');
    const r=hero.getBoundingClientRect();
    const away=still?0:Math.max(0,Math.min(1,-r.top/Math.max(1,r.height*.85)));
    hero.style.setProperty('--hero-away',away.toFixed(4));
  }
  function queue(){if(!queued)queued=requestAnimationFrame(camera);}
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});
  reduced.addEventListener('change',queue);
  new MutationObserver(queue).observe(body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('gulistan:replay',queue);queue();
})();
