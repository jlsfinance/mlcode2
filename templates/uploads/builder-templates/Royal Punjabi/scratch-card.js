import {stepSpring} from './motion-core.js?v=9.0';

export function clearFraction(pixels) {
  let clear=0,total=0;
  for(let i=3;i<pixels.length;i+=16){total++;if(pixels[i]===0)clear++;}
  return total?clear/total:0;
}

// A soft circular brush, interpolated at six CSS pixels even on a fast swipe.
export function strokePoints(from,to) {
  if(!from)return [to];
  const dx=to.x-from.x,dy=to.y-from.y,steps=Math.max(1,Math.floor(Math.hypot(dx,dy)/6));
  return Array.from({length:steps+1},(_,i)=>({x:from.x+dx*i/steps,y:from.y+dy*i/steps}));
}

export function createScratchCard(card,{reduced,readRevealed=()=>false,rememberReveal=()=>{},onReveal=()=>{},onRevealed=()=>{}}) {
  const canvas=card.querySelector('canvas'),content=card.querySelector('.date-content');
  const button=card.querySelector('#reveal-date'),hint=card.querySelector('.scratch-hint');
  const status=card.parentElement.querySelector('#date-status');
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  let phase='covered',width=0,height=0,pointer=null,current=null,previous=null,lastScan=0;
  let revealTimer=0,springFrame=0,fade=null;
  const strokes=[];
  const setPhase=next=>{phase=next;card.dataset.scratchState=next;};
  function erase(from,to,radius=28){
    ctx.save();ctx.globalCompositeOperation='destination-out';
    for(const p of strokePoints(from,to)){
      const brush=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
      brush.addColorStop(0,'rgba(0,0,0,1)');brush.addColorStop(.7,'rgba(0,0,0,1)');brush.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=brush;ctx.beginPath();ctx.arc(p.x,p.y,radius,0,2*Math.PI);ctx.fill();
    }
    ctx.restore();
  }
  function draw(){
    if(phase==='revealed'||phase==='revealing')return;
    const nextWidth=card.clientWidth||card.offsetWidth,nextHeight=card.clientHeight||card.offsetHeight;
    if(!nextWidth||!nextHeight)return;
    const dpr=devicePixelRatio||1;
    const bitmapWidth=Math.round(nextWidth*dpr),bitmapHeight=Math.round(nextHeight*dpr);
    if(width===nextWidth&&height===nextHeight&&canvas.width===bitmapWidth&&canvas.height===bitmapHeight)return;
    width=nextWidth;height=nextHeight;canvas.width=bitmapWidth;canvas.height=bitmapHeight;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalCompositeOperation='source-over';
    const paint=ctx.createLinearGradient(0,0,width,height);
    paint.addColorStop(0,'#9b1b1e');paint.addColorStop(1,'#d4af37');
    ctx.fillStyle=paint;ctx.fillRect(0,0,width,height);ctx.fillStyle='rgba(255,255,255,.15)';
    for(let y=7;y<height;y+=14)for(let x=7;x<width;x+=14){ctx.beginPath();ctx.arc(x,y,1.4,0,2*Math.PI);ctx.fill();}
    // Rebuild the existing mask in normalized coordinates after an orientation change.
    for(const stroke of strokes){let last=null;for(const p of stroke.points){const next={x:p.x*width,y:p.y*height};erase(last,next,stroke.radius*width);last=next;}}
    previous=null;
  }
  function showPaper(animate=true){
    revealTimer=0;canvas.hidden=true;button.hidden=true;hint.hidden=true;
    content.removeAttribute('aria-hidden');setPhase('revealed');
    onRevealed();
    if(status)status.textContent='Wedding date revealed: '+content.textContent.trim();
    if(document.activeElement===button)content.focus({preventScroll:true});
    if(!animate||reduced.matches){content.style.opacity='1';content.style.transform='none';return;}
    const state={value:0,velocity:0,target:1};let last=performance.now();
    function step(now){
      const moving=stepSpring(state,(now-last)/1000,220,20,1,.001,.01);last=now;
      content.style.opacity=String(Math.min(1,Math.max(0,state.value)));
      content.style.transform=moving?`scale(${.85+.15*state.value})`:'none';
      springFrame=moving?requestAnimationFrame(step):0;
    }
    springFrame=requestAnimationFrame(step);
  }
  function reveal(){
    if(phase==='revealing'||phase==='revealed')return;
    setPhase('revealing');pointer=null;previous=null;button.disabled=true;
    try{rememberReveal();}catch{}
    if(reduced.matches){showPaper(false);return;}
    fade=canvas.animate([{opacity:1},{opacity:0}],{duration:600,easing:'cubic-bezier(0,0,.58,1)',fill:'forwards'});
    onReveal();revealTimer=setTimeout(()=>showPaper(),600);
  }
  function scan(){
    if(!width||phase==='revealing'||phase==='revealed')return;
    lastScan=performance.now();
    if(clearFraction(ctx.getImageData(0,0,canvas.width,canvas.height).data)>=.55)reveal();
  }
  function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*width/r.width,y:(e.clientY-r.top)*height/r.height};}
  function scratch(e){
    if(e.pointerId!==pointer||!width||phase==='revealing'||phase==='revealed')return;
    const samples=e.getCoalescedEvents?.()||[];
    for(const sample of samples.length?samples:[e]){
      const next=point(sample);erase(previous,next);previous=next;
      current.points.push({x:next.x/width,y:next.y/height});
    }
    if(performance.now()-lastScan>=120)scan();
  }
  function start(e){
    if(pointer!==null||phase==='revealing'||phase==='revealed'||(e.button!=null&&e.button!==0))return;
    draw();if(!width)return;
    pointer=e.pointerId;previous=null;hint.hidden=true;setPhase('scratching');
    current={radius:28/width,points:[]};strokes.push(current);
    canvas.setPointerCapture(e.pointerId);scratch(e);e.preventDefault();
  }
  function end(e){
    if(e.pointerId!==pointer)return;
    if(e.type==='pointerup')scan();
    pointer=null;previous=null;current=null;
  }
  canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',scratch);
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  button.addEventListener('click',reveal);
  const observer=new ResizeObserver(draw);observer.observe(card);
  content.setAttribute('aria-hidden','true');setPhase('covered');
  let restored=false;try{restored=readRevealed();}catch{}
  if(restored)showPaper(false);else draw();
  return {reveal,redraw:draw,destroy(){clearTimeout(revealTimer);cancelAnimationFrame(springFrame);fade?.cancel();observer.disconnect();canvas.removeEventListener('pointerdown',start);canvas.removeEventListener('pointermove',scratch);for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.removeEventListener(type,end);button.removeEventListener('click',reveal);}};
}
