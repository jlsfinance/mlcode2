/* The opening's quiet, irregular feather fall continues in the first garden. */
(function(root){
  'use strict';
  function create({parent,random=Math.random}={}){
    const doc=root.document;
    if(!parent||!doc)return{sync(){},destroy(){}};
    const layer=doc.createElement('span');
    layer.className='neel-hero-feather-air';layer.setAttribute('aria-hidden','true');
    parent.appendChild(layer);
    const slots=Array.from({length:5},()=>{
      const node=doc.createElement('i');layer.appendChild(node);
      return{node,control:null};
    });
    let active=false,started=false,destroyed=false,timer=0,due=0,remaining=null,firstPair=true,singles=0;
    const now=()=>root.performance?.now?.()??Date.now();
    const between=(a,b)=>a+Math.max(0,Math.min(1,Number(random())||0))*(b-a);
    function release(first=false,delay=0,awayFrom=null){
      const slot=slots.find(item=>!item.control);
      if(!slot)return null;
      // Most paths frame the names; the occasional central path stays fainter.
      const left=awayFrom!==null
        ? awayFrom<46?between(62,85):between(7,30)
        : between(0,1)<.7?(between(0,1)<.5?between(7,24):between(70,85)):between(25,69);
      const opacity=between(.30,.43)*(left>28&&left<67?.65:1);
      // On first arrival the garden already has a little life below the names.
      // Subsequent arrivals keep entering at the top, including after re-entry.
      const start=first?between(50,68):between(-5,1),drift=between(-32,32),rotation=between(-26,22),turn=between(-26,26);
      const times=[0,.055,.82,.94,1],alpha=[first&&delay===0?opacity*.55:0,opacity,opacity,opacity*.45,0];
      const duration=between(30000,40000)*(first?(104-start)/104:1);
      slot.node.style.left=left.toFixed(2)+'%';slot.node.style.width=between(34,46).toFixed(2)+'px';
      const control=slot.node.animate(times.map((t,index)=>({offset:t,opacity:alpha[index],
        transform:`translate3d(${(drift*t).toFixed(2)}px,${(start+(104-start)*t).toFixed(2)}svh,0) rotate(${(rotation+turn*t).toFixed(2)}deg)`
      })),{duration,delay,easing:'linear',fill:'both'});
      slot.control=control;
      control.onfinish=()=>{
        if(destroyed||slot.control!==control)return;
        slot.control=null;control.cancel();
        // Finishes only free slots: arrivals keep their own irregular timing.
      };
      return left;
    }
    function arm(){
      if(!active||destroyed||timer||remaining===null)return;
      due=now()+remaining;
      timer=root.setTimeout(()=>{
        timer=0;remaining=null;
        if(!active||destroyed)return;
        const available=slots.filter(slot=>!slot.control).length;
        if(available){
          const pair=available>=2&&(firstPair||(singles>=2&&between(0,1)<.28));
          firstPair=false;
          const left=release();
          if(pair){release(false,between(600,1000),left);singles=0;}else singles++;
        }
        remaining=between(3000,5500);arm();
      },remaining);
    }
    return{
      sync(value){
        if(destroyed||typeof slots[0].node.animate!=='function')return;
        const moving=!!value;
        if(active===moving)return;
        active=moving;layer.dataset.active=String(active);
        if(!active){
          if(timer){remaining=Math.max(0,due-now());root.clearTimeout(timer);timer=0;}
          slots.forEach(slot=>slot.control?.pause());
          return;
        }
        if(!started){
          started=true;
          const left=release(true);
          release(true,between(400,900),left);
          release(true,between(1200,1900));
          remaining=between(3500,5500);
        }
        slots.forEach(slot=>slot.control?.play());arm();
      },
      destroy(){
        if(destroyed)return;destroyed=true;active=false;
        if(timer)root.clearTimeout(timer);
        slots.forEach(slot=>{if(slot.control){slot.control.onfinish=null;slot.control.cancel();slot.control=null;}});
        layer.remove();
      }
    };
  }
  root.NeelanganHeroFeathers={create};
})(typeof window!=='undefined'?window:globalThis);
