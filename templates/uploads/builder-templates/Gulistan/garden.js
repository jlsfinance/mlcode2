(() => {
  'use strict';
  const body=document.body,reduced=matchMedia('(prefers-reduced-motion: reduce)'),opening=document.getElementById('opening');
  const asset = name => document.querySelector('[data-gulistan-art="garden-' + name + '"]');
  const assets = { bough: asset('bough'), tree: asset('tree'), firefly: asset('firefly'), butterfly: asset('butterfly'), lantern: asset('lantern') };
  const originalLantern = assets.lantern.src;
  const movingLantern = new URL('assets/lantern-loop.webp', document.baseURI).href;
  const states=[],active=new Set(),joins=new Map();let raf=0,last=0,dirty=true,blendFrame=0;
  const still=()=>reduced.matches||body.classList.contains('gentle')||body.classList.contains('review-pose')||body.classList.contains('material-review');
  function im(src,cls=''){const n=document.createElement('img');n.src=src;n.alt='';n.className=cls;n.draggable=false;return n;}
  function attach(scene,index,intro=false){
    const world=document.createElement('div');world.className='garden-world';world.setAttribute('aria-hidden','true');
    const win=document.createElement('div');win.className='garden-window';const fallback=document.createElement('div');fallback.className='garden-still';
    fallback.append(im(assets.bough.src,'garden-bough'),im(assets.bough.src,'garden-bough far'));
    const trees=!intro&&!scene.matches('.hero,.promise');if(trees)fallback.append(im(assets.tree.src,'garden-tree'),im(assets.tree.src,'garden-tree far'));
    const canvas=document.createElement('canvas');canvas.className='garden-canvas';canvas.width=1;canvas.height=1;win.append(fallback,canvas);world.append(win);scene.append(world);
    const state={scene,index,intro,world,win,canvas,ctx:canvas.getContext('2d'),trees,night:scene.classList.contains('dark')||intro,visible:intro,age:index*1.9,frames:0,width:0,height:0,top:0,sceneHeight:0,drift:0,stats:0,lanterns:[]};states.push(state);
    if(!intro){
      const ambient=document.createElement('div');ambient.className='ambient';ambient.setAttribute('aria-hidden','true');
      for(let i=0;i<5;i++){const p=document.createElement('span');p.className='petal';p.style.setProperty('--edge',`${[3,95,7,92,1][i]}%`);p.style.setProperty('--duration',`${17+i*2.2}s`);p.style.setProperty('--delay',`${-i*4.6-index*1.7}s`);ambient.append(p);}
      if(scene.matches('.hero,.invitation,.celebrations,.memories'))for(let i=0;i<2;i++){const bird=document.createElement('span');bird.className='bird'+(i?' far':'');bird.append(document.createElement('span'));ambient.append(bird);}
      if(scene.matches('.invitation,.celebrations,.memories,.reply')){const b=document.createElement('span');b.className='butterfly';for(const side of ['left','right']){const w=document.createElement('span');w.className='wing-'+side;w.append(im(assets.butterfly.src));b.append(w);}ambient.append(b);}
      if(scene.matches('.date,.occasion-walima,.venue,.farewell'))for(let i=0;i<2;i++){const holder=document.createElement('span');holder.className='edge-lantern'+(i?' far':'');const image=im(assets.lantern.src);image.width=144;image.height=320;holder.append(image);ambient.append(holder);state.lanterns.push(image);}
      scene.append(ambient);
      // These hanging lamps live in the sticky botanical window, behind the
      // scrolls, rather than repeatedly crossing the ceremony reading area.
      if(scene.classList.contains('celebrations'))for(let i=0;i<2;i++){
        const holder=document.createElement('span');holder.className='celebration-lantern'+(i?' far':'');
        const image=im(assets.lantern.src);image.width=144;image.height=320;
        holder.append(image);win.append(holder);state.lanterns.push(image);
      }
    }
    return state;
  }
  const chapters=[...document.querySelectorAll('#journey>.chapter')];
  chapters.forEach((chapter, index) => {
    if (!chapter.matches('.ea-guest-guide')) attach(chapter, index);
  });
  if(opening)attach(opening,chapters.length,true);
  function measure(s){
    const r=s.win.getBoundingClientRect(),p=s.scene.getBoundingClientRect();s.width=Math.round(r.width);s.height=Math.round(r.height);s.top=p.top+scrollY;s.sceneHeight=p.height;
    s.scene.style.setProperty('--fall',`${p.height+50}px`);s.scene.style.setProperty('--fly',`${p.width+90}px`);
    if(!s.ctx||!s.width||!s.height)return;const dpr=Math.min(devicePixelRatio||1,1.25),w=Math.round(s.width*dpr),h=Math.round(s.height*dpr);
    if(s.canvas.width!==w||s.canvas.height!==h){s.canvas.width=w;s.canvas.height=h;s.ctx.setTransform(dpr,0,0,dpr,0,0);}
  }
  function running(s){return !document.hidden&&!s.scene.hidden&&!still()&&!body.classList.contains('motion-paused')&&(s.intro?(!body.classList.contains('entered')&&!body.classList.contains('opening-playing')):(body.classList.contains('entered')&&s.visible));}
  function sync(){
    for(const s of states){const move=running(s);
      const lantern = move && assets.lantern.src === originalLantern ? movingLantern : assets.lantern.src;
      for (const image of s.lanterns) if (image.src !== lantern) image.src = lantern;
      if(move&&s.ctx){if(!active.has(s)){measure(s);active.add(s);s.world.dataset.motion='running';}}
      else if(active.delete(s)){s.world.classList.remove('live');s.world.dataset.motion=still()?'still':'paused';s.canvas.width=1;s.canvas.height=1;s.width=0;s.height=0;}
    }
    if(active.size&&!raf){last=0;raf=requestAnimationFrame(frame);}else if(!active.size&&raf){cancelAnimationFrame(raf);raf=0;last=0;}
  }
  function plant(ctx,img,x,y,w,h,t,phase,hang=false,mirror=false,opacity=1){
    if(!img.complete||!img.naturalWidth)return;ctx.save();ctx.globalAlpha=opacity;ctx.translate(x+(mirror?w:0),y);if(mirror)ctx.scale(-1,1);
    const rows=hang?40:54,step=img.naturalHeight/rows;
    for(let i=0;i<rows;i++){const q=i/rows,flex=hang?Math.pow(q,1.65):Math.pow(Math.max(0,1-q/.8),1.75),breeze=Math.sin(t*.8+phase)*.73+Math.sin(t*1.47+q*4+phase)*.2+Math.sin(t*2.2+q*7)*.07;
      const sy=i*step,sh=Math.min(step+2,img.naturalHeight-sy);ctx.drawImage(img,0,sy,img.naturalWidth,sh,breeze*flex*w*(hang?.085:.072),q*h,w,sh/img.naturalHeight*h+.35);
    }ctx.restore();
  }
  function draw(s){
    const {ctx,width:w,height:h,age:t}=s;if(!w||!h)return;ctx.clearRect(0,0,w,h);const wide=w/h>1.35;
    const b=s.intro?(wide?130:190):(wide?145:Math.min(190,w*.5));
    plant(ctx,assets.bough,s.intro?-b*.61:-b*.23,s.intro?h*.09:-35,b,b,t*.8,s.index,true,false,s.night?.58:.84);
    plant(ctx,assets.bough,w-(s.intro?b*.39:b*.61),s.intro?h*.22:-62,b,b,t*.73,s.index+2.8,true,true,s.night?.4:.57);
    if(s.trees){let th=Math.min(w*(wide?.38:.65)*1.5,h*.62),tw=th/1.5;plant(ctx,assets.tree,-tw*.61,h-th+35,tw,th,t,s.index,false,false,s.night?.39:.76);plant(ctx,assets.tree,w-tw*.27,h-th*.81+35,tw*.81,th*.81,t*.87,s.index+2.5,false,true,s.night?.28:.55);}
    if(s.night&&!s.intro&&assets.firefly.complete&&assets.firefly.naturalWidth)for(let i=0;i<2;i++){ctx.save();ctx.globalAlpha=.45+.4*Math.sin(t*(i?.91:1.27)+i*3);const x=i?w-30+Math.sin(t*.47)*12:12+Math.sin(t*.53)*11,y=h*(i?.7:.43)+Math.sin(t*.8+i)*23;ctx.drawImage(assets.firefly,x,y,25,25);ctx.restore();}
    s.world.classList.toggle('live',assets.bough.complete&&assets.bough.naturalWidth>0&&assets.tree.complete&&assets.tree.naturalWidth>0);
  }
  function frame(now){
    raf=0;if(!active.size)return;if(last&&now-last<1000/30-1){raf=requestAnimationFrame(frame);return;}const dt=last?Math.min((now-last)/1000,.08):0;last=now;
    if(dirty){for(const s of active)measure(s);dirty=false;}
    for(const s of active){s.age+=dt;s.frames++;const target=s.intro?0:Math.max(-5,Math.min(5,(scrollY-s.top)/Math.max(1,s.sceneHeight)*9));s.drift+=(target-s.drift)*(1-Math.exp(-dt*5));s.scene.style.setProperty('--garden-drift',`${s.drift.toFixed(2)}px`);draw(s);if(now-s.stats>500){s.world.dataset.frame=String(s.frames);s.world.dataset.phase=s.age.toFixed(2);s.stats=now;}}
    raf=requestAnimationFrame(frame);
  }
  const visible=new IntersectionObserver(entries=>{for(const e of entries){const s=states.find(s=>s.scene===e.target);if(s){s.visible=e.isIntersecting&&e.intersectionRatio>.0005;s.scene.classList.toggle('in-view',s.visible);}}sync();},{threshold:[0,.001],rootMargin:'-2px 0px -2px 0px'});states.filter(s=>!s.intro).forEach(s=>visible.observe(s.scene));
  new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  for(const image of Object.values(assets))image.addEventListener('load',()=>{dirty=true;sync();});
  document.addEventListener('gulistan:artwork', () => {
    for (const state of states) {
      for (const [selector, source] of [['.garden-bough', assets.bough], ['.garden-tree', assets.tree], ['.butterfly img', assets.butterfly]]) {
        for (const image of state.scene.querySelectorAll(selector)) if (image.src !== source.src) image.src = source.src;
      }
    }
    dirty = true;
    sync();
  });

  // Gradual palette changes bridge every chapter. Actual reading targets
  // determine the fade's free space, including after a date/FAQ expands.
  function bridgeFor(next) {
    if (joins.has(next)) return joins.get(next);
    const bridge = document.createElement('div');
    bridge.className = 'chapter-bridge';
    bridge.setAttribute('aria-hidden', 'true');
    const rgb = getComputedStyle(next).backgroundColor.match(/[\d.]+/g);
    bridge.style.setProperty('--blend-rgb', rgb?.length >= 3 ? rgb.slice(0, 3).join(' ') : '244 235 216');
    for (const side of ['out', 'in']) {
      const fade = document.createElement('span');
      fade.className = 'bridge-' + side;
      bridge.append(fade);
    }
    next.before(bridge);
    joins.set(next, bridge);
    return bridge;
  }
  const reading='h1,h2,h3,p,button,a,input,select,textarea,summary,label,legend,.date-keepsake';
  function readBounds(c){const r=c.getBoundingClientRect();let first=r.bottom,last=r.top;for(const n of c.querySelectorAll(reading)){if(!n.getClientRects().length||n.closest('[aria-hidden="true"]')||(n.closest('details:not([open])')&&!n.closest('summary')))continue;const b=n.getBoundingClientRect();if(b.width<1||b.height<1)continue;first=Math.min(first,b.top);last=Math.max(last,b.bottom);}return {top:Math.max(0,first-r.top),bottom:Math.max(0,r.bottom-last)};}
  function blend() {
    blendFrame = 0;
    const shown = chapters.filter(chapter => !chapter.hidden);
    for (const [chapter, bridge] of joins) {
      if (!chapter.hidden && chapter !== shown[0]) continue;
      bridge.remove();
      joins.delete(chapter);
    }
    const bounds = shown.map(readBounds);
    shown.slice(1).forEach((chapter, index) => {
      const bridge = bridgeFor(chapter);
      bridge.dataset.join = shown[index].id + '-' + chapter.id;
      const before = Math.max(0, Math.min(88, bounds[index].bottom - 24));
      const after = Math.max(0, Math.min(64, bounds[index + 1].top - 24));
      bridge.style.setProperty('--blend-before', before.toFixed(2) + 'px');
      bridge.style.setProperty('--blend-after', after.toFixed(2) + 'px');
    });
  }
  function schedule(){dirty=true;if(!blendFrame)blendFrame=requestAnimationFrame(blend);}
  const resize=new ResizeObserver(schedule);chapters.forEach(c=>resize.observe(c));resize.observe(document.querySelector('.experience'));addEventListener('resize',schedule);
  const journey=document.getElementById('journey');new MutationObserver(schedule).observe(journey,{subtree:true,attributes:true,attributeFilter:['hidden','open']});journey.addEventListener('toggle',schedule,true);journey.addEventListener('animationend',schedule);journey.addEventListener('transitionend',schedule);document.addEventListener('gulistan:layout',schedule);document.addEventListener('gulistan:configuration',schedule);
  if(document.fonts){document.fonts.ready.then(schedule);document.fonts.addEventListener('loadingdone',schedule);}schedule();sync();
})();
