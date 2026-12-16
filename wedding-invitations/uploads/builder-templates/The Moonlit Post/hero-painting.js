/* Local watercolor marks follow the subject. One visible canvas, no scan-line wipe. */
(() => {
  'use strict';
  const stage=document.querySelector('[data-hero-painting]');
  if(!stage||!window.MoonlitPaintStrokes)return;
  const canvas=stage.querySelector('[data-paint-surface]'),brush=stage.querySelector('[data-hero-brush]');
  const portrait=stage.querySelector('[data-keepsake-portrait]');
  const caption=document.querySelector('[data-painting-caption]'),count=document.querySelector('[data-painting-count]');
  const source=document.querySelector('[data-portrait]'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const W=300,H=420,DPR=1.5,HOLD=4300,CHANGE=1500,DRY=1800;
  const context=canvas.getContext('2d',{alpha:true});
  canvas.width=W*DPR;canvas.height=H*DPR;context?.scale(DPR,DPR);
  const mask=document.createElement('canvas');mask.width=W;mask.height=H;const maskContext=mask.getContext('2d');
  const reference=document.createElement('canvas');reference.width=W;reference.height=H;const referenceContext=reference.getContext('2d',{willReadFrequently:true});
  const finishLayer=document.createElement('canvas');finishLayer.width=W;finishLayer.height=H;const finishContext=finishLayer.getContext('2d');
  let items=[];try{items=JSON.parse(document.querySelector('[data-painting-list]').textContent);}catch{}
  if(!items.length){stage.closest('.hero-keepsake')?.setAttribute('data-ap-omitted','');return;}
  items[0].src=source?.dataset.paintSrc||items[0].src;
  const cache=new Map(),clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v);};
  let image,pixels,plan=[],duration=0,index=0,cycles=0,phase='waiting',loaded=false,loading=false;
  let visible=false,away=false,motionOff=false,raf=0,timer=0,stamp=0,drawStamp=0,elapsed=0;
  let mark=-1,painted=0,holdLeft=HOLD,holdStamp=0,sx=1,sy=1,bw=62,bh=166.67,changes=0;
  const still=()=>reduced.matches||motionOff||document.body.classList.contains('motion-paused');
  const canRun=()=>loaded&&visible&&!away&&!document.hidden&&!still()&&document.body.classList.contains('story-active')&&!document.body.classList.contains('story-arriving');
  function phaseTo(next){phase=next;stage.dataset.paintPhase=next;}
  function measure(){sx=stage.clientWidth/W;sy=stage.clientHeight/H;bw=brush.clientWidth||62;bh=bw*500/186;}
  function fit(ctx,img){const s=Math.min(W/img.naturalWidth,H/img.naturalHeight);ctx.drawImage(img,(W-img.naturalWidth*s)/2,(H-img.naturalHeight*s)/2,img.naturalWidth*s,img.naturalHeight*s);}
  function fetchImage(src){
    if(cache.has(src))return cache.get(src);
    const remote=new URL(src,document.baseURI).origin!==location.origin;
    const load=cors=>new Promise((resolve,reject)=>{
      const item=new Image();item.decoding='async';if(cors)item.crossOrigin='anonymous';
      item.onload=()=>{Promise.resolve(typeof item.decode==='function'?item.decode():undefined).then(()=>{
        if(!item.naturalWidth||!item.naturalHeight)throw Error('Painting is empty');resolve(item);
      }).catch(reject);};
      item.onerror=()=>reject(Error('Painting unavailable'));item.src=src;
    });
    // Public storage permits pixel sampling. A displayable image without CORS
    // can still be revealed by brush clipping; it never needs a pixel read/export.
    const promise=load(remote).catch(error=>remote?load(false):Promise.reject(error));
    cache.set(src,promise);return promise;
  }
  function compile(){
    let t=800;
    plan=window.MoonlitPaintStrokes.build(index,W,H).map(item=>{
      const distances=[0];for(let i=1;i<item.points.length;i++)distances.push(distances[i-1]+Math.hypot(item.points[i].x-item.points[i-1].x,item.points[i].y-item.points[i-1].y));
      const start=t+item.lift,end=start+item.duration;t=end;
      return {...item,start,end,distances,length:distances.at(-1)};
    });duration=t;
  }
  function at(item,t){
    const distance=clamp(t)*item.length;let i=1;
    while(i<item.distances.length-1&&item.distances[i]<distance)i++;
    const a=item.points[i-1],b=item.points[i],portion=(distance-item.distances[i-1])/(item.distances[i]-item.distances[i-1]||1);
    return{x:a.x+(b.x-a.x)*portion,y:a.y+(b.y-a.y)*portion};
  }
  function place(p,angle=0,lift=false){
    const inward=160*(1-ease((p.y/H-.20)/.25));
    brush.style.transform=`translate(${(p.x*sx-bw*.034946).toFixed(2)}px,${(p.y*sy-bh*.989).toFixed(2)}px) rotate(${(inward+angle).toFixed(2)}deg)`;
    brush.style.opacity=lift?'.72':'1';
  }
  function color(p){const x=Math.max(0,Math.min(W-1,Math.round(p.x))),y=Math.max(0,Math.min(H-1,Math.round(p.y)));const i=(y*W+x)*4;return `rgb(${pixels[i]},${pixels[i+1]},${pixels[i+2]})`;}
  function line(ctx,a,b,width){ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  function pigment(a,b,item,t){
    const pressure=.35+.65*Math.pow(Math.sin(Math.PI*clamp(t)),.55),width=item.width*pressure;
    context.save();
    // A translucent wet edge spreads beyond the point; pigment builds over previous marks.
    if(pixels){context.strokeStyle=color({x:(a.x+b.x)/2,y:(a.y+b.y)/2});context.globalAlpha=.12*item.opacity;line(context,a,b,width*2.5);context.globalAlpha=.24*item.opacity;line(context,a,b,width*1.45);}
    const angle=Math.atan2(b.y-a.y,b.x-a.x),r=width/2;
    context.beginPath();context.arc(a.x,a.y,r,angle+Math.PI/2,angle-Math.PI/2);context.arc(b.x,b.y,r,angle-Math.PI/2,angle+Math.PI/2);context.closePath();context.clip();
    context.globalAlpha=item.opacity;fit(context,image);context.restore();
    maskContext.strokeStyle='#fff';line(maskContext,a,b,width*2.2);
  }
  function deposit(item,from,to){
    let a=at(item,from);const steps=Math.max(1,Math.ceil((to-from)*item.length/3));
    for(let i=1;i<=steps;i++){const t=from+(to-from)*i/steps,b=at(item,t);pigment(a,b,item,t);a=b;}
  }
  function stop(){cancelAnimationFrame(raf);raf=0;stamp=drawStamp=0;if(timer){clearTimeout(timer);timer=0;holdLeft=Math.max(0,holdLeft-(performance.now()-holdStamp));}}
  function reset(){
    stop();elapsed=0;mark=-1;painted=0;holdLeft=HOLD;context.clearRect(0,0,W,H);maskContext.clearRect(0,0,W,H);
    canvas.style.opacity='1';stage.classList.remove('is-static');stage.classList.add('is-looping');phaseTo('painting');measure();place(plan[0].points[0],0,true);
  }
  function schedule(){
    if(!canRun())return;
    if(phase==='hold'){
      if(timer)return;holdStamp=performance.now();timer=setTimeout(()=>{timer=0;holdLeft=0;elapsed=0;phaseTo('changing');schedule();},holdLeft);
    }else if(phase!=='loading'&&phase!=='fallback'&&!raf){stamp=0;raf=requestAnimationFrame(tick);}
  }
  function dry(){
    finishContext.clearRect(0,0,W,H);fit(finishContext,image);
    finishContext.globalCompositeOperation='destination-in';finishContext.drawImage(mask,0,0);finishContext.globalCompositeOperation='source-over';
    // Dry only the paper already touched by wet paint. Unpainted areas stay paper.
    elapsed=0;phaseTo('drying');brush.style.opacity='0';
  }
  function tick(now){
    raf=0;if(!canRun()){stop();return;}
    if(stamp)elapsed+=Math.min(100,now-stamp);stamp=now;
    if(now-drawStamp<1000/24){raf=requestAnimationFrame(tick);return;}drawStamp=now;
    if(phase==='changing'){
      canvas.style.opacity=String(1-ease(elapsed/CHANGE));
      if(elapsed>=CHANGE){advance();return;}
    }else if(phase==='drying'){
      context.save();context.globalAlpha=.065;context.drawImage(finishLayer,0,0);context.restore();
      if(elapsed>=DRY){phaseTo('hold');holdLeft=HOLD;schedule();return;}
    }else if(phase==='painting'){
      let n=plan.findIndex(item=>elapsed<item.end);
      if(n<0){if(mark>=0&&painted<1)deposit(plan[mark],painted,1);dry();schedule();return;}
      if(mark!==n){if(mark>=0&&painted<1)deposit(plan[mark],painted,1);mark=n;painted=0;}
      const item=plan[n];
      if(elapsed<item.start){
        const previous=n?plan[n-1].points.at(-1):{x:W-12,y:28},target=item.points[0];
        const lastEnd=n?plan[n-1].end:0,t=ease((elapsed-lastEnd)/(item.start-lastEnd));
        place({x:previous.x+(target.x-previous.x)*t,y:previous.y+(target.y-previous.y)*t-Math.sin(t*Math.PI)*7},8*Math.sin(t*Math.PI),true);
      }else{
        const t=ease((elapsed-item.start)/item.duration);deposit(item,painted,t);painted=t;
        const p=at(item,t),ahead=at(item,Math.min(1,t+.05));place(p,Math.atan2(ahead.y-p.y,ahead.x-p.x)*180/Math.PI*.055+Math.sin(t*Math.PI)*3);
      }
    }
    raf=requestAnimationFrame(tick);
  }
  function updateCaption(){
    portrait.src=image.src;portrait.alt=items[index].alt||'A watercolor portrait, painted just for you.';
    if(caption){caption.textContent=items[index].caption;caption.classList.toggle('moonlit-long-copy',MoonlitContent.graphemes(items[index].caption).length>70);}
    if(count){count.textContent=`${String(index+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}`;count.setAttribute('aria-label',`Painting ${index+1} of ${items.length}`);}
    stage.dataset.painting=String(index+1);
  }
  async function select(next){
    loading=true;loaded=false;phaseTo('loading');
    let decoded=false;
    try{
      image=await fetchImage(items[next].src);decoded=true;index=next;updateCaption();
      // Static catalogue cards show the complete original image immediately;
      // they do not sample pixels, compile brush strokes or preload the next photo.
      if(still()){loaded=true;loading=false;phaseTo('static');sync();return;}
      // Reset the origin-clean flag after a prior display-only cross-origin image.
      reference.width=W;referenceContext.clearRect(0,0,W,H);referenceContext.fillStyle='#faf3e5';referenceContext.fillRect(0,0,W,H);fit(referenceContext,image);
      try{pixels=referenceContext.getImageData(0,0,W,H).data;}catch{pixels=null;}
      compile();updateCaption();loaded=true;loading=false;reset();sync();
      if(visible&&!still())fetchImage(items[(index+1)%items.length].src).catch(()=>{});
    }catch{
      portrait.src=decoded?items[next].src:'assets/quiet-window.webp';portrait.alt=decoded?items[next].alt:'The photo could not load. A quiet illustrated keepsake.'; if(caption)caption.textContent=items[next].caption; canvas.style.opacity='0';
      loading=false;loaded=false;stage.classList.remove('is-looping');stage.classList.add('is-static');brush.style.opacity='0';phaseTo('fallback');
    }
  }
  function advance(){stop();changes++;const next=(index+1)%items.length;if(next===0)cycles++;select(next);}
  function sync(){
    if(still()){stop();stage.classList.add('is-static');brush.style.opacity='0';return;}
    if(loaded&&stage.classList.contains('is-static')){
      if(!plan.length){loaded=false;prepare();return;}
      reset();
    }
    if(canRun())schedule();else stop();
  }
  function prepare(){if(!loading&&!loaded&&context&&phase!=='fallback')select(index);}
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{const e=entries[0];visible=e.isIntersecting&&e.intersectionRatio>.12;if(visible)prepare();sync();},{threshold:[0,.12]}).observe(stage);
  else{visible=true;prepare();}
  if('ResizeObserver'in window)new ResizeObserver(measure).observe(stage);else window.addEventListener('resize',measure,{passive:true});
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);window.addEventListener('moonlit:storyready',sync);
  window.addEventListener('moonlit:motionchange',e=>{motionOff=!!e.detail?.paused;sync();});
  window.addEventListener('pagehide',()=>{away=true;sync();});window.addEventListener('pageshow',()=>{away=false;sync();});reduced.addEventListener('change',sync);
  window.MoonlitHeroPainting={getSnapshot:()=>({phase,index,cycles,changes,elapsed,duration,mark,strokes:plan.length,visible,loaded,paused:!canRun(),raf:!!raf,timer:!!timer,static:still(),source:items[index].src,sampled:Boolean(pixels),canvas:[canvas.width,canvas.height]})};
})();
