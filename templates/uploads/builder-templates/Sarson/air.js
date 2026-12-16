// A photographed thread sprig provides both the live foreground and the softer
// shadow on the wrapped cloth. The anchored end of each stalk stays fixed.
const sprigURL = new URL('./assets/mustard-sprig.webp', import.meta.url).href;
const mothURL = new URL('./assets/garden-butterfly.webp', import.meta.url).href;

const style = `
.sa-air {position:absolute;inset:0;z-index:var(--sa-air-z,4);overflow:hidden;pointer-events:none;user-select:none;}
.sa-air * {box-sizing:border-box;pointer-events:none;}
.sa-air-day {position:absolute;inset:-12%;background:linear-gradient(108deg,transparent 13%,rgba(255,220,152,.05) 24%,rgba(255,227,173,.085) 28%,rgba(255,238,191,.02) 35%,transparent 44%,transparent 72%,rgba(17,29,25,.06) 89%,transparent);animation:sa-air-day 12.5s ease-in-out -3.2s infinite alternate;}
.sa-air-cast {position:absolute;width:0;height:0;opacity:.21;transition:opacity 1s ease;}
.sa-air-cast img {position:absolute;left:0;bottom:0;height:auto;max-width:none;filter:brightness(0) blur(2px);transform-origin:2% 99%;display:block;}
.sa-air-cast-a{top:7%;left:-2%;}
.sa-air-cast-a img{width:clamp(80px,23vw,214px);animation:sa-air-shadow-near 7.6s ease-in-out -2.4s infinite alternate;}
.sa-air-cast-b{top:19%;right:-3%;opacity:.11;transform:scaleX(-1);}
.sa-air-cast-b img{width:clamp(58px,17vw,153px);filter:brightness(0) blur(3px);animation:sa-air-shadow-far 9.3s ease-in-out -1s infinite alternate;}
.sa-air-foil{position:absolute;inset:0;opacity:0;background:linear-gradient(102deg,transparent 29%,rgba(255,235,177,.62) 42%,rgba(253,212,121,.19) 48%,transparent 59%) 130% 0 / 240% 100% no-repeat;mask-position:50% 50%;mask-size:cover;mask-repeat:no-repeat;animation:sa-air-weft 13.1s ease-in-out -5s infinite alternate;transition:opacity .6s ease;}
[data-state="wrapped"] .sa-air-foil {opacity:.64;}
.sa-air-garden{position:absolute;inset:0;opacity:0;transition:opacity 1.15s ease-out;}
[data-state="open"] .sa-air-garden {opacity:1;}
[data-state="open"] .sa-air-cast {opacity:.13;}
[data-state="open"] .sa-air-cast-b {opacity:.075;}
.sa-air-stalk {position:absolute;display:block;max-width:none;height:auto;filter:drop-shadow(1px 2px 1.4px rgba(52,46,23,.23));}
.sa-air-stalk-a {width:clamp(82px,22vw,225px);left:clamp(-44px,-4.4vw,-14px);bottom:-3%;}
.sa-air-stalk-b {width:clamp(63px,17vw,165px);right:clamp(-43px,-4.7vw,-17px);bottom:-2.3%;transform:scaleX(-1) rotate(-6deg);transform-origin:50% 95%;opacity:.88;}
.sa-air-moth {position:absolute;left:0;top:0;width:clamp(22px,7vw,38px);aspect-ratio:1;will-change:transform;filter:drop-shadow(.6px 1.4px 1.1px rgba(54,40,14,.32));}
.sa-air-moth i,.sa-air-moth::before,.sa-air-moth::after {position:absolute;inset:0;display:block;content:"";background:linear-gradient(150deg,rgba(251,201,76,.58),rgba(194,128,43,.32) 75%),var(--moth) center/100% 100% no-repeat;background-blend-mode:multiply;mask:var(--moth) center/100% 100% no-repeat;}
.sa-air-moth i{clip-path:inset(0 46% 0 46%);}
.sa-air-moth::before,.sa-air-moth::after{transform-origin:50% 52%;animation:sa-air-wings 1.13s ease-in-out infinite;}
[data-state]:not([data-state="open"])>.sa-air .sa-air-moth::before,[data-state]:not([data-state="open"])>.sa-air .sa-air-moth::after{animation-play-state:paused;}
.sa-air-moth::before{clip-path:inset(0 50% 0 0);--slope:3deg;}
.sa-air-moth::after{clip-path:inset(0 0 0 50%);--slope:-3deg;}
.sa-air[data-sleep] *, .sa-air[data-sleep] *::before,.sa-air[data-sleep] *::after {animation-play-state:paused!important;}
@keyframes sa-air-day{from{transform:translate3d(-6%,0,0) skewX(-4deg)}to{transform:translate3d(8%,1%,0) skewX(1.4deg)}}
@keyframes sa-air-shadow-near{0%{transform:rotate(61deg) scale(.97)}57%{transform:rotate(72deg) scale(1.025)}100%{transform:rotate(68deg) scale(1.01)}}
@keyframes sa-air-shadow-far{0%{transform:rotate(75deg)}to{transform:rotate(61deg)}}
@keyframes sa-air-weft{from{background-position:120% 20%}to{background-position:-26% 80%}}
@keyframes sa-air-wings{0%,33%,70%,100%{transform:scaleX(.97) skewY(0deg)}14%,50%{transform:scaleX(.32) skewY(var(--slope))}87%{transform:scaleX(.8) skewY(0deg)}}
@media(prefers-reduced-motion:reduce),print{.sa-air{display:none!important}}
`;

function attach(parent, className, tag='div'){
  const element=document.createElement(tag);
  element.className=className;
  parent.append(element);
  return element;
}
function imageSource(element){
  return element?.matches?.('picture')?element.querySelector('img'):element;
}

// The diagonal catchlight travels only over the warm, raised stitches. This
// map is derived once from the actual cover each time its art direction changes.
function threadMask(img,target){
  if(!img?.naturalWidth || !img.naturalHeight)return;
  const c=document.createElement('canvas'), limit=440;
  const factor=limit/Math.max(img.naturalWidth,img.naturalHeight);
  c.width=Math.max(2,Math.round(img.naturalWidth*factor));c.height=Math.max(2,Math.round(img.naturalHeight*factor));
  const g=c.getContext('2d',{willReadFrequently:true});
  if(!g)return;
  g.drawImage(img,0,0,c.width,c.height);
  let input;
  try {input=g.getImageData(0,0,c.width,c.height).data;}
  catch(error){
    if(error.name!=='SecurityError')throw error;
    target.style.maskImage='linear-gradient(rgba(0,0,0,.1),rgba(0,0,0,.04))';
    return;
  }
  const output=g.createImageData(c.width,c.height);
  for(let y=1;y<c.height;y++)for(let x=1;x<c.width;x++){
    const i=(y*c.width+x)*4;
    const r=input[i],green=input[i+1],b=input[i+2];
    const relief=(r+green-input[i-4]-input[i-3])*.42;
    const warm=Math.min(1,Math.max(0,(r-b-10)/70));
    const bright=Math.min(1,Math.max(0,(r+green-140)/220));
    output.data[i]=output.data[i+1]=output.data[i+2]=255;
    output.data[i+3]=warm*bright*Math.min(205,Math.max(0,relief+12)*4);
  }
  g.putImageData(output,0,0);
  target.style.maskImage='url('+c.toDataURL()+')';
  target.style.maskPosition=getComputedStyle(img).objectPosition;
}

function makeStalk(parent,side,image){
  const el=attach(parent,'sa-air-stalk sa-air-stalk-'+side,'canvas');
  const w=190,h=Math.round(w*image.naturalHeight/image.naturalWidth),pad=13;
  el.width=w+pad*2;el.height=h+3;
  const g=el.getContext('2d');
  if(!g)return ()=>{};
  const amplitude=side==='a'?1:.79,phase=side==='a'?0:1.6;
  return time=>{
    g.clearRect(0,0,el.width,el.height);
    const breeze=time*.94+phase;
    // Each band shares its top/bottom tangent with the next band. Flex increases
    // gradually toward the flower heads; base embroidery does not slide.
    const bend=t=>amplitude*(Math.sin(breeze-t*.92)*7.8+Math.sin(time*1.68+phase+t*.48)*2.35)*t*t;
    for(let row=0;row<22;row++){
      const y0=Math.round(row*h/22),y1=Math.round((row+1)*h/22);
      const dx0=bend(1-y0/h),dx1=bend(1-y1/h),slope=(dx1-dx0)/(y1-y0);
      g.setTransform(1,0,slope,1,pad+dx0-slope*y0,0);
      g.drawImage(image,0,y0*image.naturalHeight/h,image.naturalWidth,(y1-y0)*image.naturalHeight/h,0,y0,w,y1-y0);
    }
    g.setTransform(1,0,0,1,0,0);
    const glint=(1+Math.sin(time*.63+phase))*.5;
    if(glint>.52){
      g.globalCompositeOperation='source-atop';
      const x=el.width*(.25+glint*.76),sheen=g.createLinearGradient(x-36,0,x+28,17);
      sheen.addColorStop(0,'rgba(255,226,123,0)');
      sheen.addColorStop(.5,'rgba(255,238,164,'+((glint-.52)*.58).toFixed(3)+')');
      sheen.addColorStop(1,'rgba(255,226,123,0)');
      g.fillStyle=sheen;g.fillRect(0,0,el.width,el.height);g.globalCompositeOperation='source-over';
    }
  };
}

export function createAir({stage,cover,inscription}){
  if(!stage)return ()=>{};
  if(!document.getElementById('sa-air-styles')){
    const sheet=document.createElement('style');sheet.id='sa-air-styles';sheet.textContent=style;document.head.append(sheet);
  }
  const host=attach(stage,'sa-air');host.setAttribute('aria-hidden','true');
  host.style.setProperty('--moth','url("'+mothURL+'")');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let alive=true,visible=true,loaded=false,started=false,frame=0,lastDraw=0,lastTick=0,time=0;
  let w=1,h=1,imageWidth=28,lane=.42,stems=[],moth=null,mask=null;
  const photo=imageSource(cover);
  const header=inscription||stage.querySelector('#sa-names,.sa-inscription,[data-sa-inscription]');
  function measure(){
    const rect=stage.getBoundingClientRect();w=rect.width||1;h=rect.height||1;
    imageWidth=moth?.offsetWidth||Math.min(38,Math.max(22,w*.07));
    const textBottom=header?header.getBoundingClientRect().bottom-rect.top:0;
    lane=textBottom>0?Math.max(h*.25,textBottom+imageWidth*.82+Math.min(14,h*.014)):h*.42;
    if(mask&&photo)mask.style.maskPosition=getComputedStyle(photo).objectPosition;
  }
  function draw(){
    for(const stem of stems)stem(time);
    const a=(time*.37)-2.46;
    const across=(1+Math.sin(a))*.5;
    const y=lane+Math.sin(a*2+.6)*Math.min(11,h*.013)+Math.cos(a*3-.5)*Math.min(4,h*.0045);
    const heading=Math.atan2(Math.cos(a),(Math.cos(a*2+.6)*.41+.47))*180/Math.PI;
    const scale=.86+.10*Math.cos(a-.8)+.03*Math.sin(time*1.48);
    const x=w*.055+across*(w*.89-imageWidth);
    moth.style.transform='translate3d('+x.toFixed(2)+'px,'+(y-imageWidth*.47).toFixed(2)+'px,0) rotate('+heading.toFixed(2)+'deg) scale('+scale.toFixed(3)+')';
  }
  function tick(now){
    frame=0;
    if(!alive||!visible||document.hidden||reduced.matches||stage.dataset.state!=='open')return;
    if(lastTick)time+=Math.min(80,now-lastTick)/1000;
    lastTick=now;
    if(now-lastDraw>=33){draw();lastDraw=now;}
    frame=requestAnimationFrame(tick);
  }
  function refresh(){
    const asleep=!visible||document.hidden||reduced.matches;
    host.toggleAttribute('data-sleep',asleep);
    if(asleep||stage.dataset.state!=='open'){
      if(frame)cancelAnimationFrame(frame);
      frame=0;lastTick=0;
      if(stage.dataset.state==='wrapped')time=0;
    }else if(loaded&&!frame){measure();draw();frame=requestAnimationFrame(tick);}
    if(!asleep&&!started)load();
  }
  function makeMask(){if(alive&&mask&&!reduced.matches)threadMask(photo,mask);}
  async function load(){
    started=true;
    const image=new Image();image.src=sprigURL;
    await image.decode().catch(()=>{});
    if(!alive||!image.naturalWidth)return;
    attach(host,'sa-air-day');mask=attach(host,'sa-air-foil');
    for(const side of ['a','b']){
      const cast=attach(host,'sa-air-cast sa-air-cast-'+side),silhouette=attach(cast,'','img');
      silhouette.alt='';silhouette.src=sprigURL;
    }
    const garden=attach(host,'sa-air-garden');
    stems=['a','b'].map(side=>makeStalk(garden,side,image));
    moth=attach(garden,'sa-air-moth');attach(moth,'','i');
    makeMask();loaded=true;measure();draw();refresh();
  }
  const size=new ResizeObserver(measure);size.observe(stage);if(header)size.observe(header);
  const sight=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh();});
  sight.observe(stage);
  const state=new MutationObserver(refresh);state.observe(stage,{attributes:true,attributeFilter:['data-state']});
  photo?.addEventListener('load',makeMask);
  document.addEventListener('visibilitychange',refresh);reduced.addEventListener('change',refresh);
  refresh();
  return ()=>{
    alive=false;cancelAnimationFrame(frame);size.disconnect();sight.disconnect();state.disconnect();
    document.removeEventListener('visibilitychange',refresh);reduced.removeEventListener('change',refresh);
    photo?.removeEventListener('load',makeMask);host.remove();
  };
}
