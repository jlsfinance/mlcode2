/* Slow portrait petals borrow the light clock; only live falling roses gather. */
(function(root){
  'use strict';
  const doc=root.document,scriptSource=doc?.currentScript?.src,CYCLE=19.2,ROSES=48,FOILS=8,ANCHORS=16;
  let spriteSource='assets/couple-rose-petals-v81.webp';
  try{spriteSource=new URL(spriteSource,scriptSource||doc?.baseURI||root.location?.href).href;}catch(_){}
  const clamp=p=>Math.max(0,Math.min(1,p)),ease=p=>{p=clamp(p);return p*p*(3-2*p);};
  function create(story,{reduced,cardPreview=false,clock,onStart,onHeart}={}){
    const stage=story?.querySelector('.couple-petal-shower');
    if(!stage)return {setActive(){},setRevealed(){},reset(){},destroy(){}};
    const names=story.querySelector('.couple-names'),preference=reduced||root.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
    const previous=stage.getAttribute?.('data-petal-state'),disposers=[],targetCache=new Map();
    let destroyed=false,requested=false,revealed=false,ready=false,failed=false,started=false,dirty=true,generation=0;
    let width=0,height=0,nameBottom=0,flower=null,records=[],image=null,decoding=false,intro=null,lastCycle=null,collection=null;
    const random=(min,max)=>min+Math.random()*(max-min);
    function exposed(){
      const page=doc?.getElementById?.('invitation-page'),gate=doc?.getElementById?.('gate'),menu=doc?.getElementById?.('nav-menu');
      return requested&&revealed&&ready&&!failed&&!cardPreview&&!preference.matches&&!doc?.hidden&&!story.hidden&&
        !story.closest?.('[hidden]')&&!page?.hidden&&!page?.inert&&(!gate||gate.hidden)&&(!menu||menu.hidden)&&
        !doc?.body?.classList?.contains('dialog-open')&&!doc?.querySelector?.('dialog[open]');
    }
    function state(value){if(stage.getAttribute?.('data-petal-state')!==value)stage.setAttribute?.('data-petal-state',value);}
    function publishHeart(){onHeart?.(collection&&flower?{heart:flower,cycle:collection.cycle,revealStart:collection.finish-.9,holdEnd:17,end:18.5}:null);}
    function layout(){
      if(!dirty)return width>0&&height>0;dirty=false;
      const box=stage.getBoundingClientRect();if(!(box.width>0&&box.height>0)){width=height=0;return false;}
      width=box.width;height=box.height;
      const top=names?.offsetTop,h=names?.offsetHeight;nameBottom=Number.isFinite(top)&&h>0?top+h:0;
      if(!nameBottom){const boxNames=names?.getBoundingClientRect?.();if(boxNames&&boxNames.width>0)nameBottom=boxNames.bottom-box.top;}
      // Interlock with the upper-left gold contour, leaving its live initials
      // clear. Reserve the full rose diagonal above the measured name block.
      const geometry=root.NeelanganCoupleLightTrails,gold=geometry?.heartGeometry?.(width,height,nameBottom),padding=8.2;
      const flowerTop=gold?gold.top-gold.height*.64:0;
      flower=gold&&flowerTop-padding>=nameBottom+4&&geometry?.heartShape?geometry.heartShape(gold.x-gold.width*.46,flowerTop,gold.width,gold.height*.88):null;targetCache.clear();
      records.forEach(record=>{
        size(record);record.ambient?.effect?.setKeyframes(ambientFrames(record));
        if(record.mode==='collect'){if(!flower&&!record.collect.release)release(record);else record.animation?.effect?.setKeyframes(collectionFrames(record));}
      });if(collection)publishHeart();return true;
    }
    function size(record){
      record.w=record.foil?record.baseW:Math.min(width<760?30:35,Math.max(width<760?21:25,(width<760?24:29)*record.size));
      record.h=record.foil?record.baseH:record.w;record.node.style.width=record.w.toFixed(2)+'px';record.node.style.height=record.h.toFixed(2)+'px';
    }
    function fall(record,time){
      const local=((time%record.period)+record.period)%record.period,p=clamp(local/record.fallDuration),sway=Math.min(38,Math.max(14,width*.026));
      const origin=record.anchor?width*.5+(record.anchorSlot-.5)*Math.min(width*.22,260):record.x*width;
      return {x:origin+(Math.sin(p*Math.PI*1.35+record.phase)-Math.sin(record.phase))*sway*record.sway+record.drift*p*width,
        y:-40+(height+80)*p,rx:Math.sin(p*Math.PI*1.3+record.phase)*18,ry:Math.sin(p*Math.PI*2.1+record.phase*.7)*(record.foil?72:62),
        rz:record.angle+record.turn*p+Math.sin(p*Math.PI*1.8+record.phase)*5,sx:1,sy:1,
        opacity:local>record.fallDuration?0:ease(p/.10)*(1-ease((p-.86)/.14))*record.opacity};
    }
    const transform=p=>`translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) rotateZ(${p.rz.toFixed(2)}deg) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) scale(${p.sx.toFixed(4)},${p.sy.toFixed(4)})`;
    function ambientFrames(record){
      const frames=[],poses=[];for(let at=0;at<=42;at++){const t=record.fallDuration*at/42,p=fall(record,t);
        ['x','y','rx','ry','rz'].forEach(key=>p[key]=Number(p[key].toFixed(2)));poses.push({time:t,pose:p});frames.push({offset:t/record.period,transform:transform(p),opacity:p.opacity});}
      const end={...fall(record,record.fallDuration),opacity:0};poses.push({time:record.period,pose:end});record.poses=poses;frames.push({offset:1,transform:transform(end),opacity:0});return frames;
    }
    function ambientPose(record,time){
      const t=((time%record.period)+record.period)%record.period,poses=record.poses;let at=1;
      while(at<poses.length-1&&poses[at].time<t)at++;
      const a=poses[at-1],b=poses[at],mix=(t-a.time)/Math.max(.0001,b.time-a.time),pose={};
      Object.keys(a.pose).forEach(key=>pose[key]=a.pose[key]+(b.pose[key]-a.pose[key])*mix);return pose;
    }
    function makeAmbient(record,time){
      const animation=record.node.animate(ambientFrames(record),{duration:record.period,iterations:Infinity,fill:'both',easing:'linear'});
      animation.pause();animation.currentTime=time;record.ambient=animation;record.animation=animation;record.mode='ambient';return animation;
    }
    function alignedTime(record,current=clock?.getState?.()){
      if(!record.anchor||!Number.isFinite(current?.time))return null;
      const time=current.time*1000+record.anchorOffset;return ((time%record.period)+record.period)%record.period;
    }
    function alignInvisible(current){
      // Recovery after a changed photo/geometry can leave the pool paused for
      // longer than its light clock. Re-align only in fully invisible rest.
      records.forEach(record=>{
        if(!record.anchor||record.mode!=='ambient'||record.ambient.playState!=='running')return;
        const wanted=alignedTime(record,current),actual=((Number(record.ambient.currentTime)||0)%record.period+record.period)%record.period;
        if(wanted===null||wanted<record.fallDuration||actual<record.fallDuration)return;
        const difference=Math.abs(actual-wanted);
        if(Math.min(difference,record.period-difference)>60)record.ambient.currentTime=wanted;
      });
    }
    function targets(count){if(!targetCache.has(count))targetCache.set(count,root.NeelanganCoupleLightTrails.heartContour(flower,count).sort((a,b)=>a.x-b.x||a.y-b.y));return targetCache.get(count);}
    function goal(record){
      const point=flower?targets(record.collect.count)[record.collect.slot]:{x:record.collect.target.x*width,y:record.collect.target.y*height},ratio=record.gatherSize/.90;
      return {x:point.x-record.w*.5,y:point.y-record.h*.5,rx:Math.sin(record.phase)*6,ry:Math.cos(record.phase)*8,
        rz:record.collect.from.rz+record.collect.turn,sx:ratio/record.w,sy:ratio/record.h,opacity:record.opacity};
    }
    function collectedPose(record,elapsed){
      const c=record.collect,from={...c.from,x:c.from.x*width,y:c.from.y*height},control={x:c.control.x*width,y:c.control.y*height},end=goal(record);
      if(elapsed<c.arrive){
        const q=clamp(elapsed/c.arrive),s=1-q,mix=ease(q);
        return {x:from.x*s*s*s+3*control.x*s*s*q+end.x*(3*s*q*q+q*q*q),y:from.y*s*s*s+3*control.y*s*s*q+end.y*(3*s*q*q+q*q*q),
          rx:from.rx+(end.rx-from.rx)*mix,ry:from.ry+(end.ry-from.ry)*mix,rz:from.rz+(end.rz-from.rz)*mix,
          sx:1+(end.sx-1)*mix,sy:1+(end.sy-1)*mix,opacity:from.opacity+(end.opacity-from.opacity)*mix};
      }
      const held=Math.min(elapsed,c.holdEnd),settled=Math.max(0,held-c.arrive),wave=(Math.sin(record.phase+settled/1000*.7)-Math.sin(record.phase))*ease(settled/350);
      const pose={...end,x:end.x+wave*.13,y:end.y+wave*.11,rz:end.rz+wave*.7};
      if(elapsed<=c.holdEnd)return pose;
      const q=ease((elapsed-c.holdEnd)/(c.end-c.holdEnd));return {...pose,x:pose.x+c.scatterX*q,y:pose.y+c.scatterY*q,opacity:pose.opacity*(1-q),rz:pose.rz+record.turn*.15*q};
    }
    function collectionFrames(record){
      if(record.collect.release){const p=record.collect.release,from={...p,x:p.x*width,y:p.y*height};return [{offset:0,transform:transform(from),opacity:from.opacity},{offset:1,transform:transform({...from,y:from.y-12}),opacity:0}];}
      const c=record.collect,times=[0,c.arrive,c.holdEnd,c.end],steps=Math.min(120,Math.ceil(c.end/85));for(let at=1;at<steps;at++)times.push(c.end*at/steps);
      return [...new Set(times)].sort((a,b)=>a-b).map(t=>{const p=collectedPose(record,t);return {offset:t/c.end,transform:transform(p),opacity:p.opacity};});
    }
    function returnToPool(record){
      if(destroyed||record.mode!=='collect')return;
      if(record.animation){record.animation.onfinish=null;record.animation.cancel();}record.collect=null;record.mode='ambient';record.animation=record.ambient;
      const wanted=alignedTime(record);
      record.ambient.currentTime=wanted!==null&&wanted>=record.fallDuration?wanted:record.fallDuration+random(0,(record.period-record.fallDuration)*.85);
      if(exposed()&&width>0&&height>0)record.ambient.play();else record.ambient.pause();
    }
    function release(record){
      const from=collectedPose(record,Number(record.animation.currentTime)||0),old=record.animation,token=generation;
      old.onfinish=null;old.cancel();record.collect.release={...from,x:from.x/width,y:from.y/height};
      const animation=record.node.animate(collectionFrames(record),{duration:650,fill:'both',easing:'ease-out'});animation.pause();animation.currentTime=0;record.animation=animation;
      animation.onfinish=()=>{if(!destroyed&&token===generation&&record.animation===animation)returnToPool(record);};if(exposed())animation.play();if(collection){collection=null;publishHeart();}state('ambient');
    }
    function begin(stateClock){
      if(!flower||!clock||lastCycle===stateClock.cycle||stateClock.phase<10||stateClock.phase>11.8)return;
      if(lastCycle===null&&stateClock.phase<10.6)return;
      // Wide portraits need the original extra travel time; do not speed up
      // distant roses simply to lengthen the completed mobile heart's hold.
      const finishPhase=width>1100?16.2:15.4;
      const visible=records.filter(record=>!record.foil&&record.mode==='ambient'&&record.ambient.playState==='running').map(record=>({record,time:Number(record.ambient.currentTime)||0})).map(item=>({...item,pose:ambientPose(item.record,item.time)}))
        .filter(item=>item.pose.opacity>.55&&item.pose.y+item.record.h*.5>=height*.28&&item.pose.y+item.record.h*.5<flower.top+flower.height*.5&&item.pose.x>-12&&item.pose.x<width+12);
      if(visible.length<8)return;
      // The staggered central falls stay reachable even on a wide portrait.
      // Additional visible roses join when their existing course permits it.
      visible.sort((a,b)=>Number(b.record.anchor)-Number(a.record.anchor)||b.pose.y-a.pose.y);
      let selected=visible.slice(0,Math.min(24,records.length-12,visible.length)),plans=[];
      // Re-space the actual safe participants instead of leaving holes when a
      // far/low falling petal needs to continue its original ambient journey.
      while(selected.length>=8){
        selected.sort((a,b)=>a.pose.x-b.pose.x);const count=selected.length,points=targets(count);
        const assignments=selected.map((item,index)=>({...item,slot:index,count,target:points[index],distance:Math.hypot(points[index].x-item.pose.x-item.record.w*.5,points[index].y-item.pose.y-item.record.h*.5)})).sort((a,b)=>a.distance-b.distance);
        plans=assignments.map((item,index)=>{
          const arrive=Math.max(3000,(13.3+index/Math.max(1,count-1)*(finishPhase-13.3)-stateClock.phase)*1000),next=ambientPose(item.record,item.time+10);
          return {...item,arrive,control:{x:item.pose.x+(next.x-item.pose.x)/10*arrive/3,y:item.pose.y+(next.y-item.pose.y)/10*arrive/3}};
        }).filter(item=>item.distance/item.arrive<=.11&&item.control.y+item.record.h*.5<=flower.top+flower.height+4);
        if(plans.length===selected.length)break;selected=plans;
      }
      if(plans.length<8)return;
      let collected=0;
      plans.forEach(item=>{
        const record=item.record,arrive=item.arrive,control=item.control;
        record.ambient.pause();
        const delta=((item.target.angle-item.pose.rz+180)%360+360)%360-180,token=generation;
        record.collect={from:{...item.pose,x:item.pose.x/width,y:item.pose.y/height},control:{x:control.x/width,y:control.y/height},target:{x:item.target.x/width,y:item.target.y/height},slot:item.slot,count:item.count,turn:delta,arrive,
          holdEnd:(17-stateClock.phase)*1000,end:(18.5-stateClock.phase)*1000,scatterX:random(12,25)*(item.target.x<flower.x?-1:1),scatterY:random(-18,-8)};
        const animation=record.node.animate(collectionFrames(record),{duration:record.collect.end,fill:'both',easing:'linear'});animation.pause();animation.currentTime=0;
        record.animation=animation;record.mode='collect';animation.onfinish=()=>{if(!destroyed&&token===generation&&record.animation===animation)returnToPool(record);};animation.play();collected++;
      });
      if(collected){lastCycle=stateClock.cycle;collection={cycle:stateClock.cycle,finish:stateClock.phase+Math.max(...plans.map(item=>item.arrive))/1000};publishHeart();state('gathering');}
    }
    function receive(stateClock){
      if(destroyed||!started||stateClock.active===false||!exposed()||!layout())return;
      alignInvisible(stateClock);
      if(collection){
        if(stateClock.cycle!==collection.cycle||stateClock.phase>=18.5){collection=null;publishHeart();state('ambient');}
        else state(stateClock.phase>=17?'dispersing':stateClock.phase>=collection.finish?'held':'gathering');
      }
      begin(stateClock);
    }
    function pause(){intro?.pause();records.forEach(record=>{if(record.animation?.playState!=='finished')record.animation?.pause();});}
    function start(){
      if(started||typeof stage.animate!=='function'||!layout())return;
      started=true;onStart?.();
      try{
        const kinds=Array.from({length:ROSES+FOILS},(_,index)=>index>=ROSES),slots=Array.from({length:ROSES+FOILS},(_,index)=>index);
        [kinds,slots].forEach(values=>{for(let at=values.length-1;at>0;at--){const other=Math.floor(random(0,at+1)),v=values[at];values[at]=values[other];values[other]=v;}});
        let roseIndex=0;
        for(let index=0;index<ROSES+FOILS;index++){
          const foil=kinds[index],node=doc.createElement('span');node.className=foil?'couple-foil-ribbon':'couple-rose-petal';node.style.opacity='0';node.style.transformOrigin='50% 50%';
          const rose=foil?-1:roseIndex++,anchor=rose>=0&&rose<ANCHORS,anchorSlot=(rose+.5)/ANCHORS;
          if(!foil){const view=rose%6;node.style.backgroundPosition=(view%3)*50+'% '+Math.floor(view/3)*100+'%';}
          const duration=anchor?random(14000,14200):random(14000,20000),record={node,foil,anchor,anchorSlot,anchorOffset:anchor?duration*(.58+anchorSlot*.12)-10600:0,
            x:(slots[index]+.5)/(ROSES+FOILS)+random(-.009,.009),phase:random(0,Math.PI*2),sway:random(.5,1),drift:anchor?random(-.015,.015):random(-.045,.045),
            angle:random(-45,45),turn:random(30,65)*(index%2?-1:1),size:random(.85,1.15),baseW:random(8,11),baseH:random(28,38),opacity:random(.70,.88),
            fallDuration:duration,period:anchor?CYCLE*1000:duration+random(5000,9000),gatherSize:random(9,10),mode:'ambient',ambient:null,animation:null,collect:null};
          size(record);stage.appendChild(node);records.push(record);
          makeAmbient(record,alignedTime(record)??(anchor?(10400+record.anchorOffset):record.period*(index+.35)/(ROSES+FOILS)));
        }
        intro=stage.animate([{opacity:0},{opacity:1}],{duration:1000,fill:'both',easing:'ease-out'});intro.pause();
        const token=generation,entry=intro;intro.onfinish=()=>{if(destroyed||token!==generation||intro!==entry)return;entry.onfinish=null;entry.cancel();intro=null;};state('ambient');
      }catch(_){discard();started=false;failed=true;}
    }
    function sync(){
      if(destroyed)return;
      if(!exposed()||!layout()){pause();return;}
      if(!started)start();if(intro?.playState==='finished'){intro.onfinish=null;intro.cancel();intro=null;}else if(intro?.playState!=='running')intro?.play();
      records.forEach(record=>{if(record.animation?.playState==='finished'&&record.mode==='collect')returnToPool(record);if(record.animation?.playState!=='running')record.animation?.play();});
      const current=clock?.getState?.();if(current)receive(current);
    }
    function discard(){
      generation++;if(intro){intro.onfinish=null;intro.cancel();intro=null;}
      records.forEach(record=>{if(record.animation){record.animation.onfinish=null;record.animation.cancel();}if(record.ambient&&record.ambient!==record.animation)record.ambient.cancel();record.node.remove();});records=[];collection=null;publishHeart();targetCache.clear();
    }
    function on(target,type,callback){target?.addEventListener?.(type,callback);disposers.push(()=>target?.removeEventListener?.(type,callback));}
    function resized(){if(destroyed)return;dirty=true;sync();}
    const observer=typeof root.ResizeObserver==='function'?new root.ResizeObserver(resized):null;observer?.observe(stage);if(names)observer?.observe(names);
    const nameObserver=typeof root.MutationObserver==='function'?new root.MutationObserver(resized):null;if(names)nameObserver?.observe(names,{childList:true,characterData:true,subtree:true});
    const unsubscribe=clock?.subscribe?.(receive);if(typeof unsubscribe==='function')disposers.push(unsubscribe);
    on(root,'resize',resized);on(doc,'visibilitychange',sync);on(preference,'change',sync);on(doc?.fonts,'loadingdone',resized);doc?.fonts?.ready?.then?.(resized,()=>{});
    if(typeof root.Image==='function'){
      image=new root.Image();image.decoding='async';
      const loaded=()=>{if(destroyed||ready||decoding||failed||!(image.naturalWidth>0))return;decoding=true;
        const accept=()=>{if(destroyed||failed)return;decoding=false;ready=image.naturalWidth>0;sync();};
        try{const pending=image.decode?.();if(pending?.then)pending.then(accept,accept);else accept();}catch(_){accept();}
      };image.onload=loaded;image.onerror=()=>{if(destroyed)return;failed=true;ready=false;sync();};image.src=spriteSource;if(image.complete&&image.naturalWidth>0)loaded();
    }
    return {setActive(value){if(destroyed)return;requested=Boolean(value);sync();},setRevealed(value){if(destroyed)return;revealed=Boolean(value);sync();},
      reset(){if(destroyed)return;requested=revealed=false;discard();started=false;lastCycle=null;state('ambient');},
      destroy(){if(destroyed)return;destroyed=true;discard();observer?.disconnect();nameObserver?.disconnect();disposers.forEach(dispose=>dispose());if(image){image.onload=null;image.onerror=null;}image=null;flower=null;
        if(previous===null||previous===undefined)stage.removeAttribute?.('data-petal-state');else stage.setAttribute?.('data-petal-state',previous);}
    };
  }
  root.NeelanganCouplePetals={create};
})(window);
