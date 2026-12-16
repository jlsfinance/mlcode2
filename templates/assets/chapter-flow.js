(() => {
  'use strict';
  const journey=document.getElementById('journey');if(!journey)return;
  const chapters=[...journey.querySelectorAll(':scope>.chapter')],joins=new Map();
  const reading='[data-style-reveal],[data-reveal],[data-line],.arabic,.eyebrow,.hero-names,.hero-date,.scroll-cue,.date-instruction,.date-keepsake,.date-wish,.countdown,.event-words,.occasion-tabs,.gesture-cue,.gallery-caption,.photo-choices,.photo-hint,.sample-notice,.ea-guest-guide-cards,summary,details[open]>p,label,input,select,textarea,button,a';
  let queued=0;
  function bridgeFor(next) {
    if (joins.has(next)) return joins.get(next);
    const bridge=document.createElement('div');bridge.className='chapter-bridge';bridge.setAttribute('aria-hidden','true');
    bridge.style.setProperty('--blend-rgb',next.classList.contains('dark-scene')?'19 43 70':'246 238 223');
    const out=document.createElement('span'),into=document.createElement('span');out.className='bridge-out';into.className='bridge-in';bridge.append(out,into);next.before(bridge);
    joins.set(next, bridge);
    return bridge;
  }
  function readingBounds(scene){
    const r=scene.getBoundingClientRect();let first=r.bottom,last=r.top;
    for(const el of scene.querySelectorAll(reading)){
      // Hidden event panels and closed details have no layout rectangle.
      if(!el.getClientRects().length)continue;
      const b=el.getBoundingClientRect();if(b.width<1||b.height<1)continue;
      first=Math.min(first,b.top);last=Math.max(last,b.bottom);
    }
    return {top:Math.max(0,first-r.top),bottom:Math.max(0,r.bottom-last)};
  }
  function measure(){
    queued=0;
    const visible = chapters.filter(chapter => !chapter.hidden);
    const bounds=new Map(visible.map(c=>[c,readingBounds(c)]));
    const adjacent = new Set(visible.slice(1));
    for (const [chapter, bridge] of joins) {
      if (!adjacent.has(chapter)) { bridge.remove(); joins.delete(chapter); }
    }
    for (const next of adjacent) {
      const previous = visible[visible.indexOf(next) - 1];
      const bridge = bridgeFor(next);
      bridge.dataset.join = previous.id + '-' + next.id;
      // Leave a separate safety margin for reveal transforms and focus rings.
      // The broad fade lives in decorative space, never across reading targets.
      const before=Math.max(0,Math.min(88,bounds.get(previous).bottom-16));
      const after=Math.max(0,Math.min(64,bounds.get(next).top-18));
      bridge.style.setProperty('--blend-before',`${before.toFixed(2)}px`);
      bridge.style.setProperty('--blend-after',`${after.toFixed(2)}px`);
    }
  }
  function schedule(){if(!queued)queued=requestAnimationFrame(measure);}
  const resize=new ResizeObserver(schedule);chapters.forEach(c=>resize.observe(c));
  // Changing dates, event panels and guest notes can alter the protected area.
  const content=new MutationObserver(schedule);content.observe(journey,{subtree:true,attributes:true,attributeFilter:['hidden','open']});
  journey.addEventListener('toggle',schedule,true);addEventListener('resize',schedule);
  journey.addEventListener('animationend',schedule);journey.addEventListener('transitionend',schedule);
  if(document.fonts){document.fonts.ready.then(schedule);document.fonts.addEventListener('loadingdone',schedule);}
  schedule();
})();
