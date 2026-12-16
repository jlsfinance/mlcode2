/* Progressive enhancement of the supplied frame artwork. Original images remain
   visible if any enhancement fails; IDs are namespaced for repeated SVGs. */
(() => {
  if(!window.RoyalGatewayRuntime?.ready)return;
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cache = new Map();
  let serial = 0;
  const active = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => target.classList.toggle('finish-in-view',isIntersecting)));
  const make = (name, attrs) => { const node=document.createElementNS(NS,name); for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node; };
  async function enhance(host, file, kind, original) {
    try {
      if(!cache.has(file))cache.set(file,(async()=>{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);try{const r=await fetch(file,{signal:controller.signal});if(!r.ok)throw Error(file);return await r.text();}finally{clearTimeout(timeout)}})());
      const source=await cache.get(file), doc=new DOMParser().parseFromString(source,'image/svg+xml');
      if(doc.querySelector('parsererror'))throw Error('Invalid frame SVG');
      const svg=document.importNode(doc.documentElement,true), prefix=`finish-${++serial}-`;
      const ids=new Map([...svg.querySelectorAll('[id]')].map(n=>[n.id,prefix+n.id]));
      for(const node of [svg,...svg.querySelectorAll('*')])for(const attr of [...node.attributes]) {
        let value=attr.value;
        for(const [old,id] of ids){value=value.replaceAll(`url(#${old})`,`url(#${id})`);if(value===`#${old}`)value=`#${id}`;}
        if(attr.name==='id')value=ids.get(attr.value);
        node.setAttribute(attr.name,value);
      }
      svg.classList.add('animated-art');svg.setAttribute('aria-hidden','true');svg.removeAttribute('role');svg.removeAttribute('aria-label');
      const variant=kind==='countdown'?['days','hours','minutes','seconds'].findIndex(n=>file.includes(n)):(Number(file.match(/-(\d+)\.svg$/)?.[1]||1)-1);
      svg.style.setProperty('--sweep-delay',`${kind==='plaque'?2.5:kind==='gallery'?0:variant*(kind==='countdown'?.7:1.3)}s`);
      if(kind==='plaque'){
        const arch=svg.querySelector('path[fill*="wine"]');
        if(arch){const pearls=arch.cloneNode(true);pearls.removeAttribute('id');pearls.setAttribute('fill','none');pearls.setAttribute('stroke','#fff');pearls.setAttribute('stroke-width','1.6');pearls.setAttribute('stroke-linecap','round');pearls.setAttribute('stroke-dasharray','0 3.2');pearls.setAttribute('transform','translate(160 75) scale(1.035 1.1) translate(-160 -75)');svg.append(pearls);}
      }
      svg.querySelectorAll('[stroke-dasharray]').forEach(p=>{if(p.classList.contains('rgw-pearl-run') || parseFloat(p.getAttribute('stroke-width'))>=1.3 || (p.tagName==='use' && p.getAttribute('href')?.endsWith('arch')))p.classList.add('running-pearls');});
      svg.querySelectorAll('[fill*="mirror"]').forEach((p,i)=>{p.classList.add('mirror-glint');p.style.animationDelay=`${i*.23%2.4}s`;});
      for(const g of svg.querySelectorAll('g'))if([...g.children].some(n=>n.tagName==='path'&&n.getAttribute('fill')?.includes('petal'))){
        if(g.style.transform){g.style.transform='';g.removeAttribute('transform');}
        if(g.parentElement.style.transform){g.parentElement.style.transform='';g.parentElement.style.opacity='1';}
        g.classList.add('lotus-sway');
      }
      let sweep=svg.querySelector('rect[fill*="sheen"]');
      if(!sweep){
        const defs=svg.querySelector('defs'), gradient=make('linearGradient',{id:prefix+'sheen',x1:0,y1:0,x2:1,y2:0});
        for(const [offset,opacity] of [['0%',0],['50%',.45],['100%',0]])gradient.append(make('stop',{offset,'stop-color':'white','stop-opacity':opacity}));defs.append(gradient);
        const vb=svg.viewBox.baseVal;
        sweep=make('rect',{y:vb.y-10,width:kind==='plaque'?60:26,height:vb.height+20,fill:`url(#${gradient.id})`});
        const mask=make('mask',{id:prefix+'body-mask',maskUnits:'userSpaceOnUse',x:vb.x,y:vb.y,width:vb.width,height:vb.height});
        const body=svg.querySelector('[fill*="paint"]')||svg.querySelector('g[mask]');
        if(body){const silhouette=body.cloneNode(true);silhouette.removeAttribute('id');silhouette.setAttribute('fill','white');for(const n of silhouette.querySelectorAll('[fill]'))if(n.getAttribute('fill')!=='none')n.setAttribute('fill','white');mask.append(silhouette);}
        else mask.append(make('rect',{x:vb.x,y:vb.y,width:vb.width,height:vb.height,fill:'white'}));
        const arch=svg.querySelector('[id$="arch"]')||svg.querySelector('path[fill*="wine"]');
        if(arch){const hole=arch.cloneNode(true);hole.removeAttribute('id');hole.setAttribute('fill','black');hole.removeAttribute('stroke');mask.append(hole);}
        defs.append(mask);const layer=make('g',{mask:`url(#${mask.id})`});layer.append(sweep);svg.append(layer);
      }
      sweep.removeAttribute('style');sweep.removeAttribute('transform');sweep.classList.add('frame-sweep');
      const width=svg.viewBox.baseVal.width;
      svg.style.setProperty('--sweep-from',`${kind==='plaque'?-90:-50}px`);svg.style.setProperty('--sweep-to',`${width+60}px`);
      if(kind==='gallery')svg.style.setProperty('--sweep-cycle','5.4s');
      if(kind==='countdown')svg.style.setProperty('--sweep-cycle','6.6s');
      if(kind==='plaque')svg.style.setProperty('--sweep-cycle','7.4s');
      host.append(svg);host.classList.add('has-animated-art',`finish-${kind}`);if(original)original.style.visibility='hidden';active.observe(host);
    } catch(error) { console.warn('Frame enhancement unavailable; original artwork retained.',file); }
  }
  const jobs=[];
  for(const img of document.querySelectorAll('.jharokha,.story-art>img'))if(img.src.endsWith('.svg'))jobs.push(enhance(img.parentElement,img.getAttribute('src'),'portrait',img));
  const plaque=document.querySelector('.date-plaque');if(plaque)jobs.push(enhance(plaque,'assets/plaque-frame.svg','plaque'));
  ['days','hours','minutes','seconds'].forEach(name=>{const host=document.getElementById(name)?.parentElement;if(host)jobs.push(enhance(host,`assets/countdown-${name}.svg`,'countdown'));});
  for(const host of document.querySelectorAll('.gallery-frame'))jobs.push(enhance(host,'assets/royal-gallery.svg','gallery'));
  window.royalFinishesReady=Promise.all(jobs);

  const halo=document.createElement('div');halo.className='invitation-halo';
  const heading=document.querySelector('.invitation-copy .section-heading');if(heading){heading.prepend(halo);halo.append(heading.querySelector('.script'),heading.querySelector('.invitation-message'));}
  const atmosphere=document.createElement('div');atmosphere.className='royal-atmosphere';atmosphere.setAttribute('aria-hidden','true');
  for(let i=0;i<18;i++){const dot=document.createElement('i');dot.style.cssText=`left:${(37*i+11)%100}%;top:${(53*i+7)%100}%;width:${3+i%3*2}px;height:${3+i%3*2}px;animation-delay:${i*.7%5}s`;atmosphere.append(dot);}
  document.querySelector('.parchment')?.prepend(atmosphere);
  const cue=document.querySelector('.scroll-cue');if(cue){cue.querySelector('svg').setAttribute('viewBox','0 0 24 24');cue.querySelector('path').setAttribute('d','m6 9 6 6 6-6');}
  cue?.addEventListener('click',event=>{
    const target=[...document.querySelectorAll('#invitation,#couple,#story,#families,#celebrations,#gallery,#venue,#rsvp,#wishes,#contacts,.desert-footer')].find(el=>!el.hidden);if(!target)return;
    event.preventDefault();
    // WebKit can restore a native fragment scroll during later compositing.
    // Keep the anchor as a no-JS fallback, but scroll without changing the hash.
    scrollTo({top:RoyalMotion.layoutTop(target),behavior:reduced.matches?'instant':'smooth'});
  });
  let cueFrame=0;
  function updateCue(){cueFrame=0;const visible=scrollY<innerHeight*.7&&!document.body.classList.contains('gate-locked');cue?.classList.toggle('cue-visible',visible);cue?.setAttribute('aria-hidden',String(!visible));if(cue)cue.tabIndex=visible?0:-1;}
  function scheduleCue(){if(!cueFrame)cueFrame=requestAnimationFrame(updateCue)}
  addEventListener('scroll',scheduleCue,{passive:true});new MutationObserver(scheduleCue).observe(document.body,{attributes:true,attributeFilter:['class']});scheduleCue();

  const footer=document.querySelector('.desert-footer'),copy=footer?.querySelector('.footer-copy');
  if(copy){
    const scene=document.createElement('div');scene.className='closing-scene';
    const rosette=document.createElement('div');rosette.className='closing-rosette';rosette.append(copy.querySelector('.rosette'));scene.append(rosette,copy);footer.prepend(scene);
    const art=document.createElement('img');art.className='closing-landscape';art.src='assets/reference/desert-folk.webp';art.alt='Painted Rajasthani desert with a camel caravan';art.width=3072;art.height=1528;art.loading='lazy';scene.after(art);
    active.observe(scene);active.observe(art);
  }
  document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('finishes-paused',document.hidden));
})();
