(() => {
 'use strict';
 if (!window.NoorGarden) return;
 const root=document.documentElement;
 const stages=[document.querySelector('.journey-stage'),document.querySelector('.celebrations-stage'),document.querySelector('#date'),document.querySelector('#venue')];
 function image(src,className){const im=document.createElement('img');im.loading='lazy';im.src='assets/'+src;im.alt='';im.className=className;im.setAttribute('aria-hidden','true');im.draggable=false;return im}
 function shower(stage,count){const field=document.createElement('div');field.className='petal-field';field.setAttribute('aria-hidden','true');for(let i=0;i<count;i++){const petal=image('rose-petal.webp','falling-petal asset-motion'),x=i%2?79+(i*7)%24:-3+(i*11)%24;Object.entries({'--x':x+'%','--drift':((i%3-1)*9)+'vw','--turn':(180+(i*73)%400)+'deg','--duration':(11+(i*3)%9)+'s','--delay':(-i*2.13)+'s','--size':(13+(i*7)%16)+'px','--petal-opacity':(.38+(i%4)*.14).toFixed(2)}).forEach(([k,v])=>petal.style.setProperty(k,v));field.append(petal);}stage.append(field);}
 stages.forEach((s,i)=>{s.classList.add('living-scene');shower(s,i===0?18:i===1?16:9)});
 const paper=document.querySelector('.invitation-wrap'),paperFlowers=document.createElement('div');paperFlowers.className='paper-botanical';paperFlowers.setAttribute('aria-hidden','true');paperFlowers.append(image('jasmine-garland.webp','paper-garland'));paper.append(paperFlowers);
 const flights=document.createElement('div');flights.className='garden-flight';flights.setAttribute('aria-hidden','true');for(let i=0;i<4;i++){const path=document.createElement('div');path.className='dove-path dove-path-'+i+' asset-motion';path.append(image('ivory-dove.webp','garden-dove'));flights.append(path)}stages[0].append(flights);
 const ceremony = stages[1], stage = document.querySelector('#celebrations');
 const atmosphere = document.createElement('div');atmosphere.className='chapter-atmosphere';atmosphere.setAttribute('aria-hidden','true');
 const veil = document.createElement('div');veil.className='chapter-veil';atmosphere.append(veil);ceremony.prepend(atmosphere);
 const ornaments = new WeakSet(), backdrops = new Map();
 let cards = [];
 function syncCards() {
  cards = [...ceremony.querySelectorAll('.event-card')];
  for (const [card, backdrop] of backdrops) if (!cards.includes(card)) { backdrop.remove();backdrops.delete(card); }
  cards.forEach((card, index) => {
   if (!ornaments.has(card)) {
    const frame = card.querySelector('.event-image');
    if (card.dataset.noorScene === 'walima') frame.append(image('lantern.svg','event-lantern event-lantern-left asset-motion'),image('lantern.svg','event-lantern event-lantern-right asset-motion'));
    else {
     const mehndi = card.dataset.noorScene === 'mehndi';
     frame.append(image(mehndi ? 'mehndi-garland.webp' : 'jasmine-garland.webp','event-festoon event-festoon-' + (mehndi ? 0 : 1) + ' asset-motion'));
    }
    ornaments.add(card);
   }
   let backdrop = backdrops.get(card);
   if (!backdrop) { backdrop=document.createElement('img');backdrop.loading='lazy';backdrop.alt='';backdrops.set(card,backdrop);atmosphere.insertBefore(backdrop,veil); }
   backdrop.className='chapter-backdrop chapter-backdrop-'+index;
   // The original three backdrops use individually tuned CSS opacities.
   backdrop.style.opacity=index < 3 ? '' : 'calc(var(--scene-'+index+',0) * .3)';
   const original=card.querySelector('[data-noor-garden-art="scene-backdrop"]');
   if (!original.dataset.initialSrc) original.dataset.initialSrc=original.src;
   const src=original.src!==original.dataset.initialSrc?original.src:card.querySelector('[data-ea-event-field=photo]').src;
   if (backdrop.src!==src) backdrop.src=src;
   backdrop.style.objectPosition=original.style.objectPosition;
  });
  schedule();
 }
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('is-scene-active',e.isIntersecting)),{threshold:.02});stages.forEach(s=>observer.observe(s));let raf=0;
 function update(){raf=0;const staticMode=document.body.classList.contains('events-static')||root.classList.contains('gentle-motion');cards.forEach((card,i)=>ceremony.style.setProperty('--scene-'+i,staticMode?(i===1?'.12':'0'):(card.style.getPropertyValue('--event-alpha')||'0')));for(let i=cards.length;i<3;i++)ceremony.style.setProperty('--scene-'+i,'0');const r=stage.getBoundingClientRect();ceremony.style.setProperty('--chapter-progress',Math.max(0,Math.min(1,-r.top/Math.max(1,stage.offsetHeight-innerHeight))).toFixed(4));ceremony.dataset.evening=String(stage.dataset.night==='true');}
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});document.querySelector('#motionToggle').addEventListener('click',schedule);
 document.addEventListener('noor:artwork',syncCards);
 document.addEventListener('noor:configuration',syncCards);
 document.addEventListener('noor:events-changed',syncCards);
 syncCards();
})();
