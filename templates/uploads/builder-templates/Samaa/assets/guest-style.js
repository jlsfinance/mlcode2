(() => {
  'use strict';
  const body=document.body, section=document.querySelector('.wedding-attire');
  if(!section)return;
  function sync(){section.inert=!body.classList.contains('entered');}
  new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['class']});
  sync();
  const colour=node=>{const v=node&&getComputedStyle(node).backgroundColor;return v&&!v.endsWith(', 0)')&&v!=='transparent'?v:'var(--style-bg)';};
  section.style.setProperty('--style-before',colour(section.previousElementSibling));section.style.setProperty('--style-after',colour(section.nextElementSibling));
  const hero=document.querySelector('#welcome'), palettes={jasmine:'249 240 224',moon:'16 31 52',rose:'84 49 62',palace:'244 234 218'};
  if(hero){const edge=document.createElement('div');edge.className='portrait-handoff';edge.setAttribute('aria-hidden','true');edge.style.setProperty('--handoff-rgb',palettes[body.dataset.template]);hero.append(edge);}
})();
