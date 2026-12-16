/* Portrait exposure coordinates its lights and continuous rose-petal motion. */
(function(root){
  'use strict';
  function create(story,{reduced,cardPreview=false}={}){
    const doc=root.document,garden=story?.querySelector('.couple-garden');
    if(!garden)return {setActive(){},setRevealed(){},reset(){},destroy(){}};
    const preference=reduced||root.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
    let requested=false,destroyed=false;
    const light=root.NeelanganCoupleLightTrails?.create?.(story,{reduced:preference,cardPreview});
    const petals=root.NeelanganCouplePetals?.create?.(story,{reduced:preference,cardPreview,clock:light,onStart:()=>light?.syncCelebration?.(),onHeart:value=>{if(!destroyed)light?.setFloralHeart?.(value);}});
    const previous=garden.getAttribute('data-garden-active'),disposers=[];
    function setActive(value){
      if(destroyed)return;
      requested=Boolean(value);
      const active=requested&&!preference.matches&&!cardPreview&&!doc?.hidden;
      const next=String(active);
      if(garden.getAttribute('data-garden-active')!==next)garden.setAttribute('data-garden-active',next);
      light?.setActive(active);
      petals?.setActive(active);
    }
    function on(target,type,callback){target?.addEventListener?.(type,callback);disposers.push(()=>target?.removeEventListener?.(type,callback));}
    on(preference,'change',()=>setActive(requested));on(doc,'visibilitychange',()=>setActive(requested));
    function setRevealed(value){if(!destroyed)petals?.setRevealed(value);}
    function reset(){if(destroyed)return;setActive(false);light?.reset();petals?.reset();}
    reset();
    return {setActive,setRevealed,reset,destroy(){
      if(destroyed)return;destroyed=true;disposers.forEach(dispose=>dispose());light?.destroy();petals?.destroy();
      if(previous===null)garden.removeAttribute('data-garden-active');else garden.setAttribute('data-garden-active',previous);
    }};
  }
  root.NeelanganCoupleGarden={create};
})(window);
