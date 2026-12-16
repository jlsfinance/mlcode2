/* Living embroidered toran. Uses the original transparent artwork.
   Cutouts are SVG clipping layers: the asset is unchanged and the canopy stays still. */
(() => {
  'use strict';
  window.WovenHero?.destroy?.();
  const hero = document.querySelector('#opening');
  const original = hero?.querySelector('img.hero-toran');
  if (!hero || !original) return;
  const preference = window.EverafterKeepsake.motionPreference();
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { const p = clamp(n); return p * p * (3 - 2 * p); };
  const progress = (t, a, b) => ease((t - a) / (b - a));
  const svgNS = 'http://www.w3.org/2000/svg';
  // Each path follows an existing pearl strand below its attachment point.
  const pieces = [
    {x:70,y:154,d:'M52 154H90V279H50Z'},
    {x:122,y:184,d:'M98 184H148L158 337H94Z'},
    {x:176,y:175,d:'M157 175H195L204 266H151Z'},
    {x:250,y:191,d:'M230 191H268L279 394H225Z'},
    {x:321,y:228,d:'M298 228H342L359 348H284Z'},
    {x:385,y:177,d:'M368 177H403V292H365Z'},
    {x:439,y:242,d:'M422 242H459L475 460H404Z'},
    {x:554,y:245,d:'M536 245H571L586 386H524Z'},
    {x:646,y:219,d:'M631 219H665L682 326H615Z'},
    {x:692,y:188,d:'M679 188H708L719 286H673Z'},
    {x:770,y:240,d:'M753 240H786V349H745Z'},
    {x:882,y:245,d:'M863 245H901L919 354H847Z'},
    {x:977,y:231,d:'M959 231H991L1007 414H945Z'},
    {x:1068,y:197,d:'M1052 197H1087L1098 349H1043Z'},
    {x:1126,y:227,d:'M1104 227H1142L1161 316H1088Z'}
  ];
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 1200 500');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('hero-toran', 'hero-floral-art');
  const src = original.getAttribute('src');
  const art = `<image href="${src}" width="1200" height="500"/>`;
  svg.innerHTML = `<defs><mask id="woven-toran-canopy" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="500"><rect width="1200" height="500" fill="white"/>${pieces.map(p=>`<path d="${p.d}" fill="black"/>`).join('')}</mask>${pieces.map((p,i)=>`<clipPath id="woven-toran-${i}" clipPathUnits="userSpaceOnUse"><path d="${p.d}"/></clipPath>`).join('')}</defs><g class="toran-base" mask="url(#woven-toran-canopy)">${art}</g>${pieces.map((p,i)=>`<g class="toran-pendant-reveal"><g class="toran-pendant-motion" style="transform-origin:${p.x}px ${p.y}px"><g clip-path="url(#woven-toran-${i})">${art}</g></g></g>`).join('')}`;
  original.after(svg);
  const base = svg.querySelector('.toran-base');
  const reveals = [...svg.querySelectorAll('.toran-pendant-reveal')];
  const motions = [...svg.querySelectorAll('.toran-pendant-motion')];
  const animations = [];
  let disposed = false, loaded = false, completed = false, shown = false, visible = true, running = false;
  let current = 0;
  const disposers=[];
  const listen=(target,event,callback,options)=>{target?.addEventListener(event,callback,options);disposers.push(()=>target?.removeEventListener(event,callback,options));};
  function paint(time) {
    current=time;
    if(disposed)return;
    if(!loaded)return;
    const canopy=progress(time,3100,5700);
    base.style.opacity=canopy;
    base.setAttribute('transform',`translate(0 ${-7*(1-canopy)})`);
    reveals.forEach((node,i)=>{
      const stagger=Math.abs(i-7)*110;
      const p=progress(time,3650+stagger,6100+stagger);
      node.style.opacity=p;
      node.setAttribute('transform',`translate(0 ${-9*(1-p)})`);
    });
    shown=time>4800;
    sync();
  }
  function createAnimations() {
    if(animations.length||!Element.prototype.animate)return;
    motions.forEach((node,i)=>{
      const angle=(i%2?-1:1)*(3.4+(i%4)*.46);
      const a=node.animate([{transform:`rotate(${-angle}deg)`},{transform:`rotate(${angle}deg)`},{transform:`rotate(${-angle}deg)`}],{duration:3400+(i%5)*400,iterations:Infinity,easing:'ease-in-out'});
      a.pause();a.currentTime=(i%4)*620;animations.push(a);
    });
  }
  function sync() {
    if(disposed)return;
    const allowed=loaded&&shown&&visible&&!document.hidden&&!preference.matches&&!document.querySelector('dialog[open]');
    if(allowed&&!animations.length)createAnimations();
    if(allowed===running)return;
    running=allowed;hero.classList.toggle('hero-florals-running',running);
    animations.forEach(a=>running?a.play():a.pause());
    if(preference.matches)motions.forEach(n=>n.style.transform='none');
    else motions.forEach(n=>n.style.removeProperty('transform'));
  }
  function finish() {
    completed=true;shown=true;paint(11200);sync();
    hero.classList.remove('floral-staged');
  }
  const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:0}):null;
  observer?.observe(hero);
  const overlay=new MutationObserver(sync);overlay.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  // The inline no-script watchdog may release the page without our opening event.
  const openingState=new MutationObserver(()=>{if(!completed&&hero.classList.contains('opening-finished'))finish();});
  openingState.observe(hero,{attributes:true,attributeFilter:['class']});
  listen(document,'visibilitychange',sync);
  listen(preference,'change',()=>{if(preference.matches&&completed)finish();sync();});
  listen(hero,'woven:opened',finish);
  const ready=async()=>{
    try{await original.decode();}catch{if(!original.naturalWidth)return;}
    if(disposed)return;
    loaded=true;hero.classList.add('floral-enhanced','floral-staged');
    if(completed||hero.classList.contains('opening-finished'))finish();else paint(current);
  };
  ready();
  window.WovenHero=Object.freeze({paint,finish,getSnapshot:()=>({loaded,completed,shown,visible,running,current,strands:motions.length,loopTimes:animations.map(a=>a.currentTime)}),destroy:()=>{
    if(disposed)return;disposed=true;observer?.disconnect();overlay.disconnect();openingState.disconnect();disposers.forEach(d=>d());animations.forEach(a=>a.cancel());svg.remove();hero.classList.remove('floral-enhanced','floral-staged','hero-florals-running');
  }});
})();
