(() => {
 'use strict';
 if (!window.NoorGarden) return;
 const root=document.documentElement,stage=document.querySelector('.journey-stage');
 const image=(src,cls)=>{const im=new Image();im.loading='lazy';im.src='assets/'+src;im.className=cls;im.alt='';im.draggable=false;im.setAttribute('aria-hidden','true');return im};
 // Birds pass behind the wording and both heads, never across their faces.
 const flight=stage.querySelector('.garden-flight');
 function protectPortrait(){
  const w=stage.clientWidth,h=stage.clientHeight,r=stage.getBoundingClientRect(),text=stage.querySelector('.hero-copy').getBoundingClientRect();
  if(!w||!h)return;
  const zones=[{x:Math.max(0,text.left-r.left-18),y:Math.max(0,text.top-r.top-18),w:text.width+36,h:text.height+36}];
  if(w<800){const scale=Math.max(w/1024,h/1536),dx=(w-1024*scale)*.5,dy=(h-1536*scale)*.57;[[.285,.325,.205,.165],[.49,.375,.19,.18]].forEach(([x,y,a,b])=>zones.push({x:dx+x*1024*scale-24,y:dy+y*1536*scale-24,w:a*1024*scale+48,h:b*1536*scale+48}));}
  else zones.push({x:w*.23,y:h*.28,w:w*.55,h:h*.55});
  const holes=zones.map(z=>`<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="25" fill="black" filter="url(#soft)"/>`).join('');const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><filter id="soft"><feGaussianBlur stdDeviation="8"/></filter><mask id="safe" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" style="mask-type:luminance"><rect width="100%" height="100%" fill="white"/>${holes}</mask></defs><rect width="100%" height="100%" fill="white" mask="url(#safe)"/></svg>`;
  flight.style.maskImage=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;flight.style.webkitMaskImage=flight.style.maskImage;flight.dataset.protectedZones=JSON.stringify(zones.map(z=>Object.fromEntries(Object.entries(z).map(([k,v])=>[k,Math.round(v)]))));
 }
 const flowers=document.createElement('div');flowers.className='hero-live-botanicals';flowers.setAttribute('aria-hidden','true');flowers.append(image('jasmine.webp','hero-branch hero-branch-left asset-motion'),image('jasmine.webp','hero-branch hero-branch-right asset-motion'));stage.append(flowers);
 addEventListener('resize',protectPortrait,{passive:true});document.fonts.ready.then(protectPortrait);new ResizeObserver(protectPortrait).observe(stage.querySelector('.hero-copy'));protectPortrait();
 // The water is a matched second asset layer: only its reflection ripples.
 const date=document.querySelector('#date');date.querySelector('.date-scene-backdrop').src='assets/garden.webp';
 const water=document.createElement('div');water.className='date-water';water.setAttribute('aria-hidden','true');water.append(image('garden.webp','date-water-image asset-motion'));date.prepend(water);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('scene-filters');svg.setAttribute('aria-hidden','true');svg.innerHTML='<defs><filter id="waterRipple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="2" seed="8" result="noise"><animate attributeName="baseFrequency" dur="11s" values=".012 .05;.018 .032;.012 .05" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';document.body.append(svg);
 const nature=document.createElement('div');nature.className='date-living-garden';nature.setAttribute('aria-hidden','true');nature.append(image('jasmine.webp','date-garden-flower date-garden-flower-left asset-motion'),image('jasmine.webp','date-garden-flower date-garden-flower-right asset-motion'),image('lantern.svg','date-garden-lantern date-garden-lantern-left asset-motion'),image('lantern.svg','date-garden-lantern date-garden-lantern-right asset-motion'));date.append(nature);
 ['#families','#date','#gallery','#venue','#rsvp'].forEach(selector=>{const scene=document.querySelector(selector),edge=document.createElement('div');edge.className='portrait-tail';edge.setAttribute('aria-hidden','true');edge.append(image('portrait-threshold.svg','threshold-line'),image('jasmine-garland.webp','threshold-flowers asset-motion'));scene.append(edge)});
 const footer=document.querySelector('.site-footer');footer.prepend(image('jasmine-garland.webp','footer-canopy asset-motion'));
})();
