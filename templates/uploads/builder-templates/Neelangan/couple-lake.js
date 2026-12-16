/* The portrait reveals once in visible time; its atmosphere runs independently. */
(function(root){
  'use strict';
  const DURATION=3400;
  const clamp=value=>Math.max(0,Math.min(1,value));
  const ease=value=>{const t=clamp(value);return t*t*(3-2*t);};

  function init({story,reduced,cardPreview=false}={}){
    if(!story)return {sync(){},reset(){},destroy(){},photo(){}};
    const doc=root.document,anchor=story.querySelector('.couple-reveal')||story;
    const portrait=story.querySelector('.couple-portrait')||anchor;
    const fallback=story.querySelector('.couple-portrait-fallback');
    const preference=reduced||root.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
    const garden=root.NeelanganCoupleGarden?.create?.(story,{reduced:preference,cardPreview});
    const restores=[],disposers=[],failures=new WeakSet();
    let destroyed=false,allowed=false,inView=false,started=false,elapsed=0;
    let frame=0,lastTime=null,source=fallback,sourceDisposers=[];
    const attr=(node,key,value)=>{if(node.getAttribute(key)!==String(value))node.setAttribute(key,value);};
    for(const key of ['data-couple-state','data-couple-motion']){
      const previous=story.getAttribute(key);
      restores.push(()=>previous===null?story.removeAttribute(key):story.setAttribute(key,previous));
    }
    const previous=story.style.getPropertyValue('--couple-reveal'),priority=story.style.getPropertyPriority?.('--couple-reveal')||'';
    restores.push(()=>previous?story.style.setProperty('--couple-reveal',previous,priority):story.style.removeProperty('--couple-reveal'));
    // Guest bindings are ready before initialization. Type sizing never
    // measures live names while the portrait is animating.
    for(const name of Array.from(story.querySelectorAll?.('.couple-name')||[])){
      const original=name.getAttribute('data-couple-name');
      restores.push(()=>original===null?name.removeAttribute('data-couple-name'):name.setAttribute('data-couple-name',original));
      if(String(name.textContent||'').replace(/\s+/g,' ').trim().length>14)name.setAttribute('data-couple-name','long');
      else name.removeAttribute('data-couple-name');
    }
    function on(target,type,callback,list=disposers){
      target?.addEventListener?.(type,callback);list.push(()=>target?.removeEventListener?.(type,callback));
    }
    function still(){return Boolean(preference.matches||cardPreview);}
    function loaded(){return Boolean(source?.complete&&source.naturalWidth>0&&!failures.has(source));}
    function exposed(){
      const page=doc?.getElementById?.('invitation-page'),gate=doc?.getElementById?.('gate'),menu=doc?.getElementById?.('nav-menu');
      return allowed&&inView&&!doc?.hidden&&!story.hidden&&!story.closest?.('[hidden]')&&
        !page?.hidden&&!page?.inert&&(!gate||gate.hidden)&&(!menu||menu.hidden)&&
        !doc?.body?.classList?.contains('dialog-open')&&!doc?.querySelector?.('dialog[open]');
    }
    function paint(){
      const progress=still()?1:ease(elapsed/DURATION),value=progress.toFixed(4);
      if(story.style.getPropertyValue('--couple-reveal')!==value)story.style.setProperty('--couple-reveal',value);
      attr(story,'data-couple-state',progress>=1?'settled':started?'revealing':'waiting');
      const motion=exposed()&&!still()&&started;
      attr(story,'data-couple-motion',motion?'active':'paused');
      // Ambient motion is independent of this finite reveal clock and of
      // whatever background appears in the loader-owned photograph.
      garden?.setActive(motion&&elapsed>1000);
      garden?.setRevealed?.(progress>=1&&loaded());
    }
    function running(){return !destroyed&&exposed()&&!still()&&started&&loaded()&&elapsed<DURATION;}
    function cancel(){if(frame)root.cancelAnimationFrame(frame);frame=0;lastTime=null;}
    function schedule(){
      if(destroyed||frame||!running())return;
      lastTime=root.performance?.now()??null;frame=root.requestAnimationFrame(tick);
    }
    function tick(timestamp){
      frame=0;if(destroyed)return;
      if(!running()){lastTime=null;paint();return;}
      const now=Number.isFinite(timestamp)?timestamp:root.performance?.now()||0;
      const delta=lastTime===null?0:Math.max(0,now-lastTime);lastTime=now;
      elapsed=Math.min(DURATION,elapsed+delta);paint();
      if(running())frame=root.requestAnimationFrame(tick);else lastTime=null;
    }
    function sync(active,visible){
      if(destroyed)return;
      if(typeof active==='boolean')allowed=active;if(typeof visible==='boolean')inView=visible;
      if(still()||!source||failures.has(source)){started=true;elapsed=DURATION;}
      else if(!started&&exposed()&&loaded()){
        const box=anchor.getBoundingClientRect(),view=root.visualViewport;
        const top=view?.offsetTop||0,viewHeight=Math.max(1,view?.height||root.innerHeight||1);
        if(box.top<top+viewHeight*.75)started=true;
      }
      paint();if(!running())cancel();else schedule();
    }
    function bindSource(){
      sourceDisposers.forEach(dispose=>dispose());sourceDisposers=[];
      const image=source;
      on(image,'load',()=>{if(!destroyed&&source===image){failures.delete(image);sync();}},sourceDisposers);
      on(image,'error',()=>{if(!destroyed&&source===image){failures.add(image);sync();}},sourceDisposers);
    }
    function photo(image){
      if(destroyed)return;
      const next=image||fallback;
      if(next!==source){source=next;bindSource();}
      // The native photo loader alone owns source, alt, visibility and size.
      sync();
    }
    const observer=typeof root.ResizeObserver==='function'?new root.ResizeObserver(()=>sync()):null;observer?.observe(portrait);
    on(root,'resize',()=>sync());on(preference,'change',()=>sync());on(doc,'visibilitychange',()=>sync());
    bindSource();
    function reset(){
      if(destroyed)return;
      cancel();allowed=false;inView=false;started=false;elapsed=0;
      garden?.reset();paint();
    }
    reset();
    return {sync,reset,photo,destroy(){
      if(destroyed)return;destroyed=true;cancel();observer?.disconnect();disposers.forEach(dispose=>dispose());sourceDisposers.forEach(dispose=>dispose());
      garden?.destroy();restores.reverse().forEach(restore=>restore());source=null;
    }};
  }
  root.NeelanganCoupleLake={init};
})(window);
