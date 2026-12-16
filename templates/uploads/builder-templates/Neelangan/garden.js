/* Neelangan's garden: aligned photographic wing cycles, with responsive flight paths. */
(function(root){
  'use strict';
  let current;
  const assets={canopy:'assets/garden-canopy.webp',pinkCanopy:'assets/bougainvillea-motion.webp',flight:'assets/parakeet-flight-v6.webp'};
  function init(ctx={}){
    current?.destroy();
    const home=document.getElementById('home'),layer=home?.querySelector('.hero-garden-layer');
    if(!home||!layer){current={sync(){},destroy(){}};return current;}
    const gate=document.getElementById('gate'),gateLayer=gate?.querySelector('.story-flock-layer');
    const menu=document.getElementById('nav-menu'),page=document.getElementById('invitation-page');
    const reduced=ctx.reduced||root.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
    const heroControls=[],burstControls=[],disposers=[];
    let destroyed=false,suspended=false,heroPrepared=false,burstPrepared=false,heroActive=null,burstActive=null,burstSession=false;
    function node(className,parent){const result=document.createElement('span');result.className=className;parent?.appendChild(result);return result;}
    function decoration(parent,className){const result=node(className,parent);result.setAttribute('aria-hidden','true');result.dataset.exposed='false';result.dataset.active='false';return result;}
    const decor=decoration(layer,'neel-garden-decor');
    const featherAir=root.NeelanganHeroFeathers?.create({parent:decor});
    const canopy=['left','right'].map(side=>{
      const anchor=node('neel-garden-canopy neel-garden-canopy-'+side,decor),motion=node('neel-canopy-motion',anchor);
      const art=document.createElement('img');art.className='neel-canopy-art';art.src=side==='right'?assets.pinkCanopy:assets.canopy;art.alt='';art.draggable=false;art.decoding='async';motion.appendChild(art);return motion;
    });
    const foreground=['left','right'].map(side=>{
      const anchor=node('neel-garden-foreground neel-garden-foreground-'+side,decor),motion=node('neel-foreground-motion',anchor);
      const art=node('neel-foreground-art',motion);art.style.backgroundImage='url("'+(side==='right'?assets.pinkCanopy:assets.canopy)+'")';return motion;
    });
    function bird(parent,className){
      const route=node('neel-flight-route '+className,parent),figure=node('neel-flight-figure',route),sprite=node('neel-flight-sprite',figure);
      sprite.style.backgroundImage='url("'+assets.flight+'")';return{route,sprite};
    }
    const birds=[bird(decor,'neel-flight-outward'),bird(decor,'neel-flight-return')];
    const burst=gateLayer?decoration(gateLayer,'neel-story-flock'):null;
    const flock=burst?[bird(burst,'neel-flight-burst-first'),bird(burst,'neel-flight-burst-second'),bird(burst,'neel-flight-burst-third')]:[];
    function listen(target,type,callback,options){target?.addEventListener?.(type,callback,options);disposers.push(()=>target?.removeEventListener?.(type,callback,options));}
    function unobscured(){return !destroyed&&!suspended&&!document.hidden&&(!menu||menu.hidden)&&!document.body.classList.contains('dialog-open')&&!document.querySelector('dialog[open]');}
    function exposed(){
      // The feather iris reveals the actual hero during is-opening. Prepare
      // its branches beneath that mask so they appear with the garden itself,
      // instead of switching on when the already-clear gate is finally hidden.
      const unveiling=gate?.classList.contains('is-leaving')||(gate?.dataset.story==='feather-portal'&&gate.classList.contains('is-opening'));
      return unobscured()&&(!gate||gate.hidden||unveiling)&&!page?.hidden&&(!page?.inert||unveiling);
    }
    function visible(){
      if(home.hidden||home.closest('[hidden]'))return false;
      const bounds=home.getBoundingClientRect(),viewport=root.visualViewport,top=viewport?.offsetTop||0,left=viewport?.offsetLeft||0;
      return bounds.width>0&&bounds.height>0&&bounds.bottom>top&&bounds.top<top+(viewport?.height||root.innerHeight)&&bounds.right>left&&bounds.left<left+(viewport?.width||root.innerWidth);
    }
    function animate(target,frames,options,controls,phase=0){
      const control=target.animate(frames,{iterations:Infinity,easing:'linear',fill:'both',...options});
      control.pause();control.currentTime=options.duration*phase;controls.push(control);
    }
    // All six frames have been aligned to the same eye/body position. The whole
    // feathered wing changes pose; no polygons or rigid rotating image fragments.
    const wingFrames=Array.from({length:7},(_,index)=>({offset:index/6,backgroundPosition:(index%6*20)+'% 0%',easing:'steps(1,end)'}));
    function flight(points){
      const frames=[];
      for(let index=0;index<points.length-1;index++){
        const a=points[index],b=points[index+1],before=points[Math.max(0,index-1)],after=points[Math.min(points.length-1,index+2)];
        for(let step=0;step<8;step++){
          const t=step/8,t2=t*t,t3=t2*t,interval=b[0]-a[0];
          const at=axis=>{
            if(!a[3]&&!b[3])return a[axis]+(b[axis]-a[axis])*t;
            const entry=(b[axis]-before[axis])/(b[0]-before[0]),exit=(after[axis]-a[axis])/(after[0]-a[0]);
            return(2*t3-3*t2+1)*a[axis]+(t3-2*t2+t)*interval*entry+(-2*t3+3*t2)*b[axis]+(t3-t2)*interval*exit;
          };
          frames.push({offset:a[0]+interval*t,transform:'translate3d('+at(1).toFixed(3)+'%,'+at(2).toFixed(3)+'%,0)',opacity:a[3]+(b[3]-a[3])*t});
        }
      }
      const last=points[points.length-1];frames.push({offset:last[0],transform:'translate3d('+last[1]+'%,'+last[2]+'%,0)',opacity:last[3]});return frames;
    }
    function safePrepare(controls,callback){
      if(typeof decor.animate!=='function')return;
      try{callback();}catch(_){controls.splice(0).forEach(control=>control.cancel());}
    }
    function prepareHero(){
      if(heroPrepared)return;heroPrepared=true;
      safePrepare(heroControls,()=>{
        canopy.forEach((branch,index)=>animate(branch,[{transform:'rotate(-3deg) translate3d(-3px,0,0)'},{transform:'rotate(3deg) translate3d(3px,6px,0)'},{transform:'rotate(-3deg) translate3d(-3px,0,0)'}],{duration:6600+index*1200,easing:'ease-in-out'},heroControls,index*.31));
        foreground.forEach((branch,index)=>animate(branch,[{transform:'rotate(-1.4deg)'},{transform:'rotate(1.4deg)'},{transform:'rotate(-1.4deg)'}],{duration:8200+index*800,easing:'ease-in-out'},heroControls,index*.43));
        // Both sides enter in the first second, then cross above the names on
        // separate seven-second paths. The rest of each cycle stays offscreen.
        animate(birds[0].route,flight([[0,-20,9,0],[.04,-8,8,1],[.15,20,2,1],[.25,52,0,1],[.36,87,4,1],[.44,116,5,0],[1,116,5,0]]),{duration:17000},heroControls);
        animate(birds[1].route,flight([[0,114,15,0],[.015,110,15,0],[.045,98,13,1],[.15,72,8,1],[.27,39,6,1],[.38,7,9,1],[.43,-22,11,0],[1,-22,11,0]]),{duration:18000},heroControls);
        birds.forEach((item,index)=>animate(item.sprite,wingFrames,{duration:320+index*31},heroControls,index*.24));
      });
    }
    function prepareBurst(){
      if(burstPrepared||!burst)return;burstPrepared=true;
      safePrepare(burstControls,()=>{
        const routes=[
          [[0,-25,58,0],[.08,-12,52,1],[.36,26,30,1],[.68,67,16,1],[1,122,-3,0]],
          [[0,-25,66,0],[.2,-20,62,0],[.29,-10,57,1],[.56,38,36,1],[.78,75,25,1],[1,120,7,0]],
          [[0,118,51,0],[.1,113,49,0],[.19,99,46,1],[.48,61,22,1],[.74,23,10,1],[1,-24,-8,0]]
        ];
        flock.forEach((item,index)=>{
          animate(item.route,flight(routes[index]),{duration:3300+index*120,iterations:1},burstControls);
          animate(item.sprite,wingFrames,{duration:300+index*19},burstControls,index*.18);
        });
      });
    }
    function sync(){
      if(destroyed)return;
      const motionAllowed=!reduced.matches&&(!ctx.cardPreview||ctx.livePreview),show=exposed(),moving=show&&visible()&&motionAllowed;
      decor.dataset.exposed=String(show);decor.dataset.active=String(moving);
      featherAir?.sync(moving);
      if(moving)prepareHero();
      if(heroActive!==moving){heroActive=moving;heroControls.forEach(control=>moving?control.play():control.pause());}
      if(!burst)return;
      const phaseOpen=!!gate&&!gate.hidden&&(gate.classList.contains('is-opening')||gate.classList.contains('is-leaving')||gate.dataset.storyState==='awakening'||gate.dataset.storyState==='leaving');
      const bursting=phaseOpen&&unobscured()&&motionAllowed;
      if(phaseOpen&&motionAllowed&&(!burstSession||!burstPrepared)){prepareBurst();burstControls.forEach(control=>control.currentTime=0);}
      burstSession=phaseOpen;burst.dataset.exposed=String(bursting);burst.dataset.active=String(bursting);
      if(burstActive!==bursting){burstActive=bursting;burstControls.forEach(control=>bursting?control.play():control.pause());}
    }
    const intersection=typeof root.IntersectionObserver==='function'?new root.IntersectionObserver(sync,{threshold:0}):null;intersection?.observe(home);
    const mutation=typeof root.MutationObserver==='function'?new root.MutationObserver(sync):null;
    mutation?.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','inert','open','class','data-story-state']});
    listen(document,'visibilitychange',sync);listen(reduced,'change',sync);
    listen(root,'invitation:entered',sync);listen(root,'invitation:revealed',sync);listen(root,'invitation:replay',sync);
    listen(root,'pagehide',()=>{suspended=true;sync();});listen(root,'pageshow',()=>{suspended=false;sync();});
    listen(root,'resize',sync,{passive:true});listen(root.visualViewport,'resize',sync,{passive:true});
    if(!intersection)listen(root,'scroll',sync,{passive:true});sync();
    current={sync,destroy(){
      if(destroyed)return;destroyed=true;
      intersection?.disconnect();mutation?.disconnect();disposers.forEach(dispose=>dispose());
      featherAir?.destroy();
      [...heroControls,...burstControls].forEach(control=>control.cancel());decor.remove();burst?.remove();
    }};return current;
  }
  root.NeelanganGarden={init};
})(window);
