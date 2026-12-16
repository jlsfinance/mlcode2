// Small copperplate drawings printed on the paper itself.
function engrave(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.save();
  ctx.scale(2,2);
  ctx.strokeStyle = getComputedStyle(canvas).color;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const stroke = d => ctx.stroke(new Path2D(d));
  const ellipse = (x,y,rx,ry,angle=0) => {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2); ctx.stroke();
  };
  const leaf = (x,y,angle,size) => {
    ctx.save(); ctx.translate(x,y); ctx.rotate(angle); ctx.scale(size,size);
    stroke('M0 0 Q4 -8 13 -8 Q11 -2 0 0 M1 -1 L11 -7'); ctx.restore();
  };
  const diamond = (x,y) => {
    ctx.save();ctx.translate(x,y);stroke('M0 -3 Q0 0 2 0 Q0 0 0 3 Q0 0 -2 0 Q0 0 0 -3');ctx.restore();
  };
  switch(canvas.dataset.etch) {
    case 'mehndi':
      stroke('M44 64 Q71 53 78 38 Q86 23 105 17 M61 55 Q76 57 91 49 M69 48 Q56 43 53 31 M81 32 Q79 22 86 14');
      [[50,61,-.7,.88],[60,55,-1.3,.98],[69,49,-.23,1],[73,44,-1.23,.87],[78,37,-.03,.85],[86,27,-.06,.8],[92,22,-.98,.73],[97,20,-.03,.62],[61,44,-1.14,.61],[56,38,-1.32,.64],[76,54,.5,.68],[84,52,.17,.74],[81,25,-.92,.57]].forEach(a=>leaf(...a));
      break;
    case 'jaggo':
      ellipse(80,28,20,4); stroke('M61 29 Q63 34 67 36 C59 43 53 47 57 57 Q60 69 80 70 Q100 69 103 57 C107 47 101 43 93 36 Q97 33 99 29 M67 36 Q80 40 93 36 M57 49 Q80 58 103 49 M57 56 Q80 65 103 56');
      [62,69,76,83,90,97].forEach((x,i)=>diamond(x,52+Math.sin(i*Math.PI/5)*4.4));
      [66,75,85,94].forEach((x,i)=>{const y=i===1||i===2?17:20;stroke('M'+(x-3)+' 27 Q'+x+' 30 '+(x+3)+' 27 M'+x+' 26 Q'+(x-4)+' 23 '+x+' '+y+' Q'+(x+3)+' 24 '+x+' 26');});
      stroke('M66 66 Q80 71 94 66 M72 72 Q80 74 89 72');break;
    case 'anand':
      stroke('M42 64 L42 37 Q49 38 51 32 Q59 34 64 28 Q72 30 80 22 Q88 30 96 28 Q101 34 109 32 Q111 38 118 37 L118 64 M43 34 Q60 30 80 15 Q99 30 117 34 M80 15 L80 11 M78 12 L82 12 M46 40 L46 64 M114 40 L114 64 M38 65 L50 65 M110 65 L122 65 M52 65 Q79 61 108 65');
      for(const x of [53,60,67,93,100,107]){const y=34-Math.max(0,12-Math.abs(80-x))*.43;stroke('M'+x+' '+y+'v4');}
      ellipse(80,54,11,2.2);stroke('M69 54 Q71 47 80 50 Q87 48 91 54 M67 57 L93 57');break;
    case 'reception':
      stroke('M46 47 Q50 31 67 29 Q73 30 76 37 L74 57 Q67 67 51 67 Q43 64 46 47 M48 42 Q60 40 74 42 M48 45 Q62 43 74 45 M50 65 Q62 63 73 55 M47 42 L52 63 L57 43 L63 62 L67 43 L70 56');
      ellipse(60,37,14.8,5.2,-.18);
      stroke('M78 42 Q84 37 102 41 Q112 44 111 54 Q111 65 104 67 Q84 71 79 62 Q75 53 78 42 M78 47 Q91 52 110 47 M79 50 Q96 55 111 50 M80 59 Q95 65 109 58 M82 51 L85 61 L90 53 L95 63 L99 52 L105 61 L108 49');
      ellipse(94,43,14.5,4.2);
      stroke('M99 26 Q103 18 105 12 M105 12 Q110 18 114 15 M68 23 Q64 18 59 17');break;
  }
  ctx.lineWidth=.65;
  stroke('M24 67 Q35 73 46 71 M114 71 Q125 73 136 67');
  diamond(38,71); diamond(122,71);
  ctx.restore();
}

// Fine flowering sprigs follow the corners like engraved endpapers.
function printBorders(section) {
  for (const face of section.querySelectorAll('.ap-page-face')) {
    const plate=document.createElement('canvas');
    plate.className='ap-endpaper';
    plate.width=640; plate.height=880; plate.setAttribute('aria-hidden','true');
    const ctx=plate.getContext('2d');
    if (!ctx) continue;
    face.prepend(plate);
    ctx.scale(2,2);
    ctx.strokeStyle=getComputedStyle(face).getPropertyValue('--print').trim();
    ctx.lineWidth=.76;ctx.lineCap='round';ctx.lineJoin='round';
    const stroke = d=>ctx.stroke(new Path2D(d));
    function sprig() {
      stroke('M17 114 Q21 63 38 46 Q51 32 87 23 M20 91 Q28 86 38 72 M28 64 Q38 58 51 56 M44 41 Q48 31 50 25 M60 31 Q73 34 87 29');
      for (const [x,y,a] of [[19,98,-1.25],[21,87,-.45],[23,78,-1.37],[27,68,-.75],[29,61,-1.38],[33,54,-.25],[37,49,-1.25],[42,43,-.15],[47,39,-.97],[53,35,-.42],[60,32,-1],[66,30,.13],[73,27,-.72],[81,24,-.18],[30,82,-.41],[34,77,-.93],[39,58,-.45],[45,56,-.16],[73,32,.27]]) {
        ctx.save();ctx.translate(x,y);ctx.rotate(a);stroke('M0 0 Q2 -5 9 -5 Q6 .2 0 0');ctx.restore();
      }
      for (const [x,y,s] of [[22,60,1.0],[55,48,.8],[83,34,.63],[35,70,.62]]) {
        ctx.save();ctx.translate(x,y);ctx.scale(s,s);
        for(let i=0;i<5;i++) {stroke('M0 -1 C-4 -5 -3 -8 0 -8 C3 -8 4 -4 0 -1');ctx.rotate(Math.PI*2/5);}
        ctx.restore();
      }
    }
    ctx.save();sprig();ctx.restore();
    ctx.save();ctx.translate(320,440);ctx.rotate(Math.PI);sprig();ctx.restore();
    for (const y of [30,410]) {
      stroke('M132 '+y+' Q145 '+(y+3)+' 154 '+y+' M166 '+y+' Q176 '+(y+3)+' 188 '+y);
      ctx.save();ctx.translate(160,y);stroke('M0 -3 L3 0 L0 3 L-3 0 Z');ctx.restore();
    }
  }
}
const clamp = x => Math.max(0, Math.min(1,x));
function fraction(value, start, end) {
  const t=clamp((value-start)/(end-start));
  return t*t*(3-2*t);
}
function turn(layer, t) {
  if (layer._apTurn === t) return;
  layer._apTurn=t;
  layer.style.setProperty('--ap-turn',(-164*t).toFixed(2)+'deg');
  layer.style.setProperty('--ap-alpha', (1-fraction(t,.62,.98)).toFixed(3));
  layer.style.setProperty('--ap-shadow', (.76*Math.sin(t*Math.PI)).toFixed(3));
}

const books = new WeakMap();

// Keep page inspection and keyboard navigation in sync with the scroll pose.
export function revealProgramme(node) {
  const sheet = node.closest('.ap-cover,.ap-leaf');
  if (!sheet) return;
  if (sheet.matches('.ap-cover')) sheet.setAttribute('data-inspecting-cover', '');
  const show = books.get(sheet.closest('.ap-programme'));
  if (show) show(sheet);
  else sheet.scrollIntoView({block:'center',behavior:'instant'});
  if (node.closest('.ap-reading')) node.scrollIntoView({block:'nearest',behavior:'instant'});
}

export function initProgramme({ signal, inline, params } = {}) {
  const section=document.querySelector('.ap-programme');
  if (!section || section.hidden || books.has(section)) return;
  const track=section.querySelector('.ap-track');
  const pinned=section.querySelector('.ap-pinned');
  const cover=section.querySelector('.ap-cover');
  const leaves=[...section.querySelectorAll('.ap-leaf')];
  if (!leaves.length) return;
  printBorders(section);
  for (const icon of section.querySelectorAll('canvas.ap-engraving')) engrave(icon);

  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const staticView = inline || params?.has('staticPreview');
  const animate = () => !staticView && !reduce.matches && document.documentElement.classList.contains('ac-motion');
  // One turn per page, plus the closing cover. Keep the original 2.5-unit
  // reading intervals and fifteen units of travel for the four-page default.
  const readingUnits=2.5;
  const stride=readingUnits+1;
  const units=leaves.length*stride+1;
  section.style.setProperty('--ap-units',units);
  cover.style.setProperty('--paper-z',leaves.length+3);
  section.querySelector('.ap-binding').style.zIndex=leaves.length+4;
  leaves.forEach((leaf,index)=>leaf.style.setProperty('--paper-z',leaves.length+1-index));
  let frame=0, inView=false, top=0, unit=1, current=-1;
  function measure() {
    top=Number.parseFloat(getComputedStyle(pinned).top)||0;
    unit=Math.max(1,(track.offsetHeight-pinned.offsetHeight)/units);
  }
  function paint() {
    frame=0;
    if (!animate()) return;
    const rect=track.getBoundingClientRect();
    // Close the cover before the pin releases. In reverse the same scroll
    // offset yields the same pose, including for a single-page programme.
    const position=(top-rect.top)/unit+.35;
    const opening=fraction(position,0,1);
    const leaving=fraction(position,units-1,units);
    turn(cover,Math.min(opening,1-leaving));
    for(let i=0;i<leaves.length-1;i++) {
      const start=(i+1)*stride;
      turn(leaves[i],fraction(position,start,start+1));
    }
    const page = position >= .85 && position <= units - .85 ? Math.floor((position-.75)/stride) : -1;
    if (page !== current) {
      leaves[current]?.removeAttribute('data-ap-active');
      leaves[page]?.setAttribute('data-ap-active','');
      current=page;
    }
  }
  function queue() {if (!frame && inView && animate()) frame=requestAnimationFrame(paint);}
  function reset() {
    section.classList.toggle('ap-bound',!staticView && !reduce.matches);
    measure(); paint();
  }
  function show(sheet) {
    if (!animate()) {
      sheet.scrollIntoView({block:'center',behavior:'instant'});
      return;
    }
    measure();
    const page=leaves.indexOf(sheet);
    const position=page<0 ? 0 : page*stride+1+readingUnits/2;
    const delta=track.getBoundingClientRect().top-top+(position-.35)*unit;
    window.scrollBy({top:delta,behavior:'instant'});
    paint();
  }
  function focus(event) {
    const sheet=event.target.closest('.ap-leaf');
    if (sheet && animate() && !sheet.hasAttribute('data-ap-active')) show(sheet);
  }
  books.set(section,show);
  const observer=new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if(inView) {measure(); queue();}
    else {cancelAnimationFrame(frame);paint();}
  });
  observer.observe(track);
  const size=new ResizeObserver(()=>{measure();queue();});
  size.observe(track);size.observe(pinned);
  section.addEventListener('focusin',focus,{signal});
  window.addEventListener('scroll',queue,{passive:true,signal});
  window.addEventListener('pageshow',reset,{signal});
  reduce.addEventListener('change',reset,{signal});
  reset();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    size.disconnect();
    books.delete(section);
    section.removeEventListener('focusin',focus);
    window.removeEventListener('scroll',queue);
    window.removeEventListener('pageshow',reset);
    reduce.removeEventListener('change',reset);
  };
}
