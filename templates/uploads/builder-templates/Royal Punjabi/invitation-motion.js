const clamp = n => Math.max(0, Math.min(1, n));

export function invitationEase(progress, x1=.22, y1=1, x2=.36, y2=1) {
  const x=clamp(progress);
  if(x===0||x===1)return x;
  const curve=(t,a,b)=>3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*b+t*t*t;
  let low=0,high=1;
  for(let i=0;i<18;i++){
    const mid=(low+high)/2;
    if(curve(mid,x1,x2)<x)low=mid;else high=mid;
  }
  return curve((low+high)/2,y1,y2);
}

// Median vertical offsets measured from the reference's intermediate letter
// frames, at 100ms intervals. Its transform trails the 900ms opacity animation.
// A monotone curve preserves that rise without depending on CSS retarget paints.
const riseOffsets=[.4,.3905,.3622,.3087,.2455,.1987,.1657,.1138,.0909,.0798,.0305,.0054,0];
const tangent=i=>{
  if(i===0||i===riseOffsets.length-1)return 0;
  const a=riseOffsets[i]-riseOffsets[i-1],b=riseOffsets[i+1]-riseOffsets[i];
  return a*b<=0?0:2*a*b/(a+b);
};
const riseFrames=Array.from({length:73},(_,i)=>{
  const position=i/6,segment=Math.min(11,Math.floor(position)),u=position-segment;
  const a=riseOffsets[segment],b=riseOffsets[segment+1];
  const value=(2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*tangent(segment)+(-2*u**3+3*u*u)*b+(u**3-u*u)*tangent(segment+1);
  return {offset:i/72,translate:`0 ${Math.max(0,value)}em`};
});

export function createHeroTextMotion(root, reduced) {
  const rows=[...root.querySelectorAll('h1>span')];
  const currentLetters=()=>rows.flatMap((row,rowIndex)=>[...row.querySelectorAll('.hero-letter')].map((element,index)=>({element,index,row:rowIndex})));
  const letterDelay=({row,index})=>(row?1400:500)+index*70;
  let frame=0,started=0,arrivalAnimations=[];
  function reset(visible=reduced.matches){
    cancelAnimationFrame(frame);frame=0;
    arrivalAnimations.forEach(animation=>animation.cancel());arrivalAnimations=[];
    for(const {element} of currentLetters()){
      element.style.opacity=visible?'1':'0';
      element.style.removeProperty('transform');
      element.style.translate=visible?'none':'0 .4em';
    }
  }
  function start(){
    reset();
    if(reduced.matches)return;
    const letters=currentLetters();
    started=performance.now();
    arrivalAnimations=letters.flatMap(({element,index,row})=>{
      const delay=letterDelay({row,index});
      const opacity=element.animate(
        [{opacity:0},{opacity:1}],
        {duration:900,delay,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'}
      );
      const vertical=element.animate(riseFrames,{duration:1200,delay,easing:'linear',fill:'both'});
      opacity.startTime=started;vertical.startTime=started;
      return [opacity,vertical];
    });
    for(const [element,keyframes,delay] of [
      [root.querySelector('.hero-script'),[{opacity:0,translate:'0 -20px'},{opacity:1,translate:'0 0'}],300],
      [root.querySelector('h1 i'),[{opacity:0,scale:.4},{opacity:1,scale:1}],1200]
    ]){
      const animation=element.animate(keyframes,{duration:1200,delay,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
      animation.startTime=started;arrivalAnimations.push(animation);
    }
    const finish=Math.max(1200,...letters.map(letterDelay))+1200;
    function tick(now){
      const elapsed=now-started;
      if(elapsed<finish+20)frame=requestAnimationFrame(tick);
      else{
        frame=0;
        for(const {element} of letters){element.style.opacity='1';element.style.removeProperty('translate');}
        arrivalAnimations.forEach(animation=>animation.cancel());arrivalAnimations=[];
      }
    }
    frame=requestAnimationFrame(tick);
  }
  reduced.addEventListener('change',()=>{if(reduced.matches)reset();});
  reset();
  return {start,reset,show:()=>reset(true)};
}

export function cardRollAt(elapsed, reduced=false){
  const progress=reduced?1:invitationEase((elapsed-350)/2200,.7,0,.25,1);
  return {
    progress,clip:`inset(0 ${progress*100}% 0 -2%)`,
    left:19.5+80.5*(1-progress),width:.805*(7+6*progress),
    opacity:Math.min(clamp(progress/.02),clamp((1-progress)/.1)),
    complete:progress===1
  };
}

export function createCardRoll(book,reduced){
  const cover=book.querySelector('.book-cover'),roll=book.querySelector('.cover-roll'),cord=book.querySelector('.cord');
  const sweep=book.querySelector('.paper-light-sweep'),seal=book.querySelector('.book-seal-light');
  let sweepAnimation=null,sealAnimation=null,generation=0;
  let frame=0;
  function animateLight(element,keyframes,options,started){
    const run=generation;
    element.hidden=false;
    const animation=element.animate(keyframes,options);animation.startTime=started;
    animation.onfinish=()=>{if(run===generation)element.hidden=true;};
    return animation;
  }
  function reset(){
    generation++;
    cancelAnimationFrame(frame);frame=0;
    sweepAnimation?.cancel();sealAnimation?.cancel();sweepAnimation=sealAnimation=null;
    sweep.hidden=true;seal.hidden=true;
    cover.hidden=false;roll.hidden=false;cord.disabled=false;
    cover.style.clipPath='inset(0 0% 0 -2%)';
    roll.style.left='100%';roll.style.width='5.635%';roll.style.opacity='0';
    book.closest('.book-stage').classList.remove('card-open');
  }
  function start(){
    cancelAnimationFrame(frame);
    const run=++generation;
    const started=performance.now();
    book.closest('.book-stage').classList.add('card-open');
    if(!reduced.matches)sealAnimation=animateLight(seal,[{opacity:0,scale:.6,easing:'ease-out'},{opacity:1,scale:1.25,offset:.5,easing:'ease-out'},{opacity:0,scale:1.5}],{duration:1100,delay:100,easing:'linear',fill:'both'},started);
    function tick(now){
      if(run!==generation)return;
      const state=cardRollAt(now-started,reduced.matches);
      cover.style.clipPath=state.clip;
      roll.style.left=state.left+'%';roll.style.width=state.width+'%';roll.style.opacity=String(state.opacity);
      if(!state.complete)frame=requestAnimationFrame(tick);
      else{
        frame=0;cover.hidden=true;roll.hidden=true;cord.disabled=true;
        if(!reduced.matches)sweepAnimation=animateLight(sweep,[{transform:'translateX(-120%) skewX(-12deg)'},{transform:'translateX(420%) skewX(-12deg)'}],{duration:1800,easing:'ease-in-out',fill:'both'},now);
      }
    }
    if(reduced.matches)tick(started);else frame=requestAnimationFrame(tick);
  }
  reset();return {start,reset};
}
