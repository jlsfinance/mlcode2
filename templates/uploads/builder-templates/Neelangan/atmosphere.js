/* Painted edge miniatures: quiet movement outside the invitation's reading column. */
(function (root) {
  'use strict';
  let current;
  const assets = {
    peacock:'assets/peacock-miniature-v3.webp',
    camel:'assets/camel-miniature-v3.webp',
    jhumar:'assets/jhumar-ornament-v3.webp',
    butterfly:'assets/butterfly-ivory-v3.webp'
  };
  const chapters = [
    ['invitation','peacock','jhumar','left','right'],
    ['events','camel','peacock','right','left'],
    ['story','jhumar','peacock','left','right'],
    ['travel','peacock','camel','right','left'],
    ['closing','jhumar','camel','left','right']
  ];
  const butterflies = {invitation:['right','65%',15000],story:['left','62%',18000],travel:['left','25%',21000]};

  function init(ctx = {}) {
    current?.destroy();
    const fields=[], disposers=[];
    const gate=document.getElementById('gate'), menu=document.getElementById('nav-menu'), page=document.getElementById('invitation-page');
    const reduced=ctx.reduced || root.matchMedia?.('(prefers-reduced-motion: reduce)') || {matches:false};
    let destroyed=false, suspended=false;
    function listen(target,type,callback,options) {
      target?.addEventListener?.(type,callback,options);
      disposers.push(() => target?.removeEventListener?.(type,callback,options));
    }
    function image(kind,className) {
      const node=document.createElement('img');
      node.className=className; node.src=assets[kind]; node.alt=''; node.draggable=false;
      node.loading='lazy'; node.decoding='async';
      return node;
    }
    function exposed() {
      return !destroyed && !suspended && !document.hidden && (!gate || gate.hidden) && (!menu || menu.hidden) &&
        !page?.hidden && !page?.inert && !document.body.classList.contains('dialog-open') && !document.querySelector('dialog[open]');
    }
    function inViewport(node) {
      const box=node.getBoundingClientRect(), viewport=root.visualViewport;
      const top=viewport?.offsetTop || 0, left=viewport?.offsetLeft || 0;
      return box.width>0 && box.height>0 && box.bottom>top && box.top<top+(viewport?.height || root.innerHeight) &&
        box.right>left && box.left<left+(viewport?.width || root.innerWidth);
    }
    function addAnimation(field,node,frames,duration,phase) {
      const animation=node.animate(frames,{duration,iterations:Infinity,easing:'ease-in-out',fill:'both'});
      animation.pause(); animation.currentTime=duration*phase; field.controls.push(animation);
    }
    function prepare(field) {
      if (field.prepared) return;
      field.prepared=true;
      if (typeof field.layer.animate!=='function') return;
      try {
        field.ornaments.forEach((item,index) => {
          const angle=item.kind==='jhumar'?2:item.kind==='peacock'?.7:.25;
          addAnimation(field,item.motion,[
            {transform:'translateY(0) rotate('+(-angle)+'deg)'},
            {transform:'translateY(-2px) rotate('+angle+'deg)'},
            {transform:'translateY(0) rotate('+(-angle)+'deg)'}
          ],item.kind==='jhumar'?9500:14000,index*.4);
        });
        if (field.butterfly) {
          const {motion,parts,duration}=field.butterfly;
          addAnimation(field,motion,[
            {transform:'translate3d(0,0,0) rotate(-9deg)'},
            {transform:'translate3d(5px,-13px,0) rotate(8deg)'},
            {transform:'translate3d(-3px,-5px,0) rotate(-3deg)'},
            {transform:'translate3d(0,0,0) rotate(-9deg)'}
          ],duration,.15);
          addAnimation(field,parts[0],[{transform:'rotateY(0deg)'},{transform:'rotateY(65deg)'},{transform:'rotateY(0deg)'}],760,.1);
          addAnimation(field,parts[1],[{transform:'rotateY(0deg)'},{transform:'rotateY(-65deg)'},{transform:'rotateY(0deg)'}],760,.13);
        }
      } catch (_) {
        field.controls.forEach(control => control.cancel()); field.controls=[];
        // A partial or unsupported animation engine leaves every miniature still.
      }
    }
    function sync() {
      if (destroyed) return;
      const show=exposed(), allowed=show && !reduced.matches && !ctx.cardPreview;
      fields.forEach(field => {
        const available=!field.host.hidden && !field.host.closest('[hidden]');
        field.layer.dataset.exposed=String(show && available);
        const active=allowed && available && inViewport(field.host);
        if (active) prepare(field);
        if (field.active===active) return;
        field.active=active; field.layer.dataset.active=String(active);
        field.controls.forEach(control => active?control.play():control.pause());
      });
    }
    chapters.forEach(([id,first,last,side,opposite]) => {
      const host=document.getElementById(id);
      if (!host) return;
      if (page?.dataset?.chapters === 'garden-v37' && ['invitation','events','story'].includes(id)) return;
      const layer=document.createElement('div'); layer.className='neel-atmosphere';
      layer.setAttribute('aria-hidden','true'); layer.dataset.exposed='false'; layer.dataset.active='false';
      const ownedClass=!host.classList.contains('neel-atmosphere-host');
      host.classList.add('neel-atmosphere-host');
      const field={host,layer,ownedClass,controls:[],ornaments:[],prepared:false,active:null};
      [[first,side,'top'],[last,opposite,'bottom']].forEach(([kind,edge,position]) => {
        const anchor=document.createElement('span'); anchor.className='neel-edge neel-edge-'+kind;
        anchor.dataset.edge=edge; anchor.dataset.position=position;
        const motion=document.createElement('span'); motion.className='neel-edge-motion';
        const art=image(kind,'neel-edge-art'); motion.appendChild(art); anchor.appendChild(motion); layer.appendChild(anchor);
        field.ornaments.push({kind,motion});
      });
      if (butterflies[id]) {
        const [edge,top,duration]=butterflies[id], anchor=document.createElement('span');
        anchor.className='neel-butterfly'; anchor.dataset.edge=edge; anchor.style.top=top;
        const motion=document.createElement('span'); motion.className='neel-butterfly-motion';
        const parts=['neel-wing neel-wing-left','neel-wing neel-wing-right','neel-butterfly-body'].map(className => {
          const art=image('butterfly',className); motion.appendChild(art); return art;
        });
        anchor.appendChild(motion); layer.appendChild(anchor); field.butterfly={motion,parts,duration};
      }
      host.appendChild(layer); fields.push(field);
    });
    const intersection=typeof root.IntersectionObserver==='function'?new root.IntersectionObserver(sync,{threshold:0}):null;
    fields.forEach(field => intersection?.observe(field.host));
    const mutation=typeof root.MutationObserver==='function'?new root.MutationObserver(sync):null;
    mutation?.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','inert','open','class']});
    listen(document,'visibilitychange',sync); listen(reduced,'change',sync);
    listen(root,'invitation:entered',sync); listen(root,'invitation:revealed',sync);
    listen(root,'pagehide',() => { suspended=true; sync(); });
    listen(root,'pageshow',() => { suspended=false; sync(); });
    listen(root,'resize',sync,{passive:true}); listen(root.visualViewport,'resize',sync,{passive:true});
    if (!intersection) listen(root,'scroll',sync,{passive:true});
    sync();
    current={sync,destroy() {
      if (destroyed) return;
      destroyed=true; intersection?.disconnect(); mutation?.disconnect(); disposers.forEach(dispose => dispose());
      fields.forEach(field => {
        field.controls.forEach(control => control.cancel()); field.layer.remove();
        if (field.ownedClass) field.host.classList.remove('neel-atmosphere-host');
      });
    }};
    return current;
  }
  root.NeelanganAtmosphere={init};
})(window);
