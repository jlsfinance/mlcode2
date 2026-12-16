(() => {
  'use strict';
  const body=document.body, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const assets={tree:new Image(),bough:new Image()};
  const states=[],active=new Set();
  let raf=0,last=0,metricsDirty=true;
  assets.tree.src='assets/champa-tree.webp';assets.bough.src='assets/jasmine-bough.webp';
  const gentle=()=>reduced.matches||body.classList.contains('gentle')||body.classList.contains('review-pose');
  const entered=()=>body.classList.contains('entered');
  function image(src,classes){const im=document.createElement('img');im.src=src;im.alt='';im.className=classes;im.draggable=false;return im;}
  function attach(scene,index,opening=false){
    const world=document.createElement('div');world.className='garden-world';world.setAttribute('aria-hidden','true');
    const windowEl=document.createElement('div');windowEl.className='garden-window';
    const fallback=document.createElement('div');fallback.className='garden-still';
    const trees=!opening&&!scene.matches('.vows');
    if(trees){fallback.append(image(assets.tree.src,'garden-tree'),image(assets.tree.src,'garden-tree far'));}
    fallback.append(image(assets.bough.src,'garden-bough'),image(assets.bough.src,'garden-bough far'));
    const canvas=document.createElement('canvas');canvas.className='garden-canvas';canvas.width=1;canvas.height=1;
    windowEl.append(fallback,canvas);world.append(windowEl);scene.append(world);
    const ctx=canvas.getContext('2d',{alpha:true});
    const state={scene,world,windowEl,canvas,ctx,index,opening,trees,night:opening||scene.matches('.dark-scene'),visible:opening,age:index*1.73,frames:0,width:0,height:0,dpr:1,drift:0,target:0,top:0,sceneHeight:0,lastStats:0};
    states.push(state);
    if(!opening){
      const ambient=scene.querySelector('.ambient');
      if(ambient){
        // A paired flight is brief, then leaves room for the botanical breeze.
        const bird=ambient.querySelector('.bird');if(bird){const b=bird.cloneNode(true);b.classList.add('garden-companion');ambient.append(b);}
        const butterfly=ambient.querySelector('.butterfly');
        if(butterfly){const b=butterfly.cloneNode(true);b.classList.add('garden-companion');ambient.append(b);}
        if(scene.matches('.celebrations,.reply')&&!butterfly){
          const b=document.createElement('span');b.className='butterfly';
          ['left','right'].forEach(side=>{const w=document.createElement('span');w.className=`wing-${side}`;w.append(image('assets/garden-butterfly-v2.webp',''));b.append(w);});ambient.append(b);
        }
        if(state.night)for(let i=0;i<2;i++)ambient.append(image('assets/garden-firefly.webp','garden-firefly'));
        for(let i=0;i<2;i++){const p=document.createElement('span');p.className='petal';p.style.setProperty('--edge',i?'96%':'7%');p.style.setProperty('--duration',`${16.5+i*3}s`);p.style.setProperty('--delay',`${-9.2-i*6.7-index}s`);ambient.append(p);}
      }
    }
    return state;
  }
  document.querySelectorAll('.scene').forEach((scene, i) => {
    if (!scene.matches('.ea-guest-guide')) attach(scene, i);
  });
  const opening=document.getElementById('opening');if(opening)attach(opening,9,true);
  function measure(s){
    const r=s.windowEl.getBoundingClientRect();s.width=Math.round(r.width);s.height=Math.round(r.height);
    const sr=s.scene.getBoundingClientRect();s.top=sr.top+scrollY;s.sceneHeight=sr.height;
    if(!s.ctx||!s.width||!s.height)return;
    s.dpr=Math.min(devicePixelRatio||1,1.25);
    const w=Math.round(s.width*s.dpr),h=Math.round(s.height*s.dpr);
    if(s.canvas.width!==w||s.canvas.height!==h){s.canvas.width=w;s.canvas.height=h;s.ctx.setTransform(s.dpr,0,0,s.dpr,0,0);}
  }
  function shouldRun(s){return !!s.ctx&&!document.hidden&&!gentle()&&!body.classList.contains('motion-paused')&&(s.opening?(!entered()&&!opening.hidden&&!body.classList.contains('opening-playing')):(entered()&&s.visible));}
  function reconcile(){
    for(const s of states){
      if(shouldRun(s)){
        if(!active.has(s)){measure(s);active.add(s);s.world.dataset.gardenState='running';}
      }else if(active.delete(s)){
        s.world.classList.remove('live');s.world.dataset.gardenState=gentle()?'still':'paused';
        s.canvas.width=1;s.canvas.height=1;s.width=0;s.height=0;
      }
    }
    if(active.size&&!raf){last=0;raf=requestAnimationFrame(frame);}
    if(!active.size&&raf){cancelAnimationFrame(raf);raf=0;last=0;}
  }
  // Horizontal asset strips use one continuous displacement field: the pot
  // and attached stem stay fixed, and flexible tips receive the most wind.
  function plant(ctx,img,x,y,w,h,age,phase,hang=false,mirror=false,opacity=1){
    if(!img.complete||!img.naturalWidth)return;
    ctx.save();ctx.globalAlpha=opacity;ctx.translate(x+(mirror?w:0),y);if(mirror)ctx.scale(-1,1);
    const rows=hang?44:58,step=img.naturalHeight/rows;
    for(let i=0;i<rows;i++){
      const q=i/rows,flex=hang?Math.pow(q,1.65):Math.pow(Math.max(0,1-q/.81),1.7);
      const breeze=Math.sin(age*.87+phase)*.7+Math.sin(age*1.59+phase+q*4)*.22+Math.sin(age*2.1+q*8+phase)*.08;
      const dx=breeze*flex*w*(hang?.055:.046);
      const sy=i*step,sh=Math.min(step+2,img.naturalHeight-sy),dy=q*h;
      ctx.drawImage(img,0,sy,img.naturalWidth,sh,dx,dy,w,sh/img.naturalHeight*h+.35);
    }
    ctx.restore();
  }
  function draw(s){
    const {ctx,width:w,height:h,age:t}=s;if(!w||!h)return;
    ctx.clearRect(0,0,w,h);
    const landscape=w/h>1.35,night=s.night;
    // Warm side illumination moves across real foliage, never across the type.
    const glow=ctx.createRadialGradient(w*.02,h*(.3+Math.sin(t*.19)*.045),0,w*.02,h*.3,w*.46);
    glow.addColorStop(0,night?'rgba(228,183,104,.09)':'rgba(255,233,172,.17)');glow.addColorStop(1,'rgba(255,235,196,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    if(s.trees){
      let tw=w*(landscape?.35:.61),th=tw*1.5;
      if(s.scene.matches('.hero')){tw=w*(landscape?.31:.61);th=Math.min(h*.53,tw*1.5);tw=th/1.5;}
      // Clamp the tall tree to the reading viewport without moving its root.
      th=Math.min(th,h*.66);tw=th/1.5;
      const y=h-th-(s.scene.matches('.hero')?-50:-25);
      plant(ctx,assets.tree,-tw*.59,y,tw,th,t,s.index,false,false,night?.5:.94);
      plant(ctx,assets.tree,w-tw*.31,h-th*.8+25,tw*.8,th*.8,t*.86,s.index+2.6,false,true,night?.36:.68);
    }
    const bw=s.opening?(landscape?130:180):(landscape?140:Math.min(185,w*.48));
    const bx=s.opening?-bw*.56:-bw*.25,by=s.opening?h*.19:-28;
    plant(ctx,assets.bough,bx,by,bw,bw,t*.8,s.index+.7,true,false,night?.62:.86);
    plant(ctx,assets.bough,w-(s.opening?bw*.44:bw*.7),s.opening?h*.31:-58,bw,bw,t*.72,s.index+3,true,true,night?.42:.59);
    s.world.classList.toggle('live',assets.tree.complete&&assets.tree.naturalWidth>0&&assets.bough.complete&&assets.bough.naturalWidth>0);
  }
  function frame(now){
    raf=0;if(!active.size)return;
    const dt=last?Math.min((now-last)/1000,.08):0;
    if(last&&now-last<1000/30-1){raf=requestAnimationFrame(frame);return;}
    last=now;
    if(metricsDirty){for(const s of active)measure(s);metricsDirty=false;}
    for(const s of active){
      s.age+=dt;s.frames++;
      s.target=s.opening?0:Math.max(-8,Math.min(8,((scrollY-s.top)/Math.max(1,s.sceneHeight))*13));
      s.drift+=(s.target-s.drift)*(1-Math.exp(-dt*5));
      s.scene.style.setProperty('--garden-drift',`${s.drift.toFixed(2)}px`);
      draw(s);
      if(now-s.lastStats>500){s.world.dataset.gardenFrame=String(s.frames);s.world.dataset.gardenPhase=s.age.toFixed(2);s.lastStats=now;}
    }
    raf=requestAnimationFrame(frame);
  }
  const observer=new IntersectionObserver(entries=>{for(const e of entries){const s=states.find(s=>s.scene===e.target);if(s)s.visible=e.isIntersecting&&e.intersectionRatio>.0005;}reconcile();},{threshold:[0,.001],rootMargin:'-2px 0px -2px 0px'});
  states.filter(s=>!s.opening).forEach(s=>observer.observe(s.scene));
  new MutationObserver(reconcile).observe(body,{attributes:true,attributeFilter:['class']});
  const resize=new ResizeObserver(()=>{metricsDirty=true;});resize.observe(document.querySelector('.experience'));states.forEach(s=>resize.observe(s.scene));
  addEventListener('resize',()=>{metricsDirty=true;});
  document.addEventListener('visibilitychange',reconcile);reduced.addEventListener('change',reconcile);
  for(const img of Object.values(assets))img.addEventListener('load',()=>{metricsDirty=true;reconcile();});
  reconcile();
})();
