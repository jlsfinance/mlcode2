/* Sunset, sea.webp. All coordinates follow the 960 × 1628 plate.
   Only light, incoming foam and the wet film beneath it are drawn.
   Use this same file as a same-origin worker to keep scrolling responsive. */
(()=>{
 'use strict';
 const top=274,depth=562;
 if(typeof document==='undefined'){
  let compute;
  self.onmessage=e=>{
   if(!compute)compute=surface();
   const {time,width,buffer}=e.data;
   const start=performance.now(),pixels=compute(time,width,buffer);
   self.postMessage({pixels,width,cost:performance.now()-start},[pixels.buffer]);
  };
  return
 }
 const src=document.currentScript?.src;
 window.startMograTide=function(signal){
 const coast=document.querySelector('#date .coast');
 if(!coast)return;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 const root=document.documentElement;
 canvas.setAttribute('aria-hidden','true');
 canvas.style.cssText='position:absolute;pointer-events:none;left:0;top:'+100*top/1628+'%;height:'+100*depth/1628+'%;width:100%';
 coast.prepend(canvas);
 let engine,renderer,buffer,visible=false,active=false,pending=false;
 let raf=0,prev=0,time=0,slow=0,step=1000/30;
 let width=navigator.hardwareConcurrency<=4?310:392;
 function accept({pixels,width:w,cost}){
  pending=false;buffer=pixels.buffer;
  if(!active)return;
  const height=pixels.length/(4*w);
  if(canvas.width!==w){canvas.width=w;canvas.height=height}
  ctx.putImageData(new ImageData(pixels,w,height),0,0);
  slow=cost>(engine?25:8)?slow+1:Math.max(0,slow-1);
  if(slow>=5&&width>246){
   width=Math.max(246,Math.round(.78*width));step=1000/24;slow=0
  }
 }
 function fallback(){
  engine?.terminate();engine=null;pending=false;
  width=240;step=1000/20
 }
 function start(){
  if(engine!==undefined)return;
  try{
   if(!src||!window.Worker){fallback();return}
   engine=new Worker(src);
   engine.onmessage=e=>accept(e.data);
   engine.onerror=e=>{e.preventDefault();fallback()}
  }catch{fallback()}
 }
 function tick(now){
  raf=requestAnimationFrame(tick);
  if(pending||prev&&now-prev<step-2)return;
  if(prev)time+=Math.min(.09,(now-prev)/1000);
  prev=now;
  if(engine){
   pending=true;
   try{engine.postMessage({time,width,buffer},buffer?[buffer]:[]);buffer=null;return}
   catch{fallback()}
  }
  renderer??=surface();
  const start=performance.now();
  const pixels=renderer(time,width,buffer);
  accept({pixels,width,cost:performance.now()-start})
 }
 function sync(){
  const reduced=root.classList.contains('gentle');
  if(canvas.hidden!==reduced)canvas.hidden=reduced;
  active=visible&&!document.hidden&&!reduced&&!root.classList.contains('holding')&&!document.querySelector('dialog[open]');
  if(!active){cancelAnimationFrame(raf);raf=prev=0;return}
  start();
  if(!raf)raf=requestAnimationFrame(tick)
 }
 const observer=new MutationObserver(sync);
 observer.observe(root,{attributes:true,attributeFilter:['class']});
 document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
 document.addEventListener('visibilitychange',sync,{signal});
 const view=new IntersectionObserver(entries=>{if(!signal.aborted){visible=entries[entries.length-1].isIntersecting;sync()}});
 view.observe(canvas);
 signal.addEventListener('abort',()=>{
  active=false;view.disconnect();observer.disconnect();cancelAnimationFrame(raf);engine?.terminate()
 },{once:true});
 sync();
 };
 function surface(){
  const {sin,cos,abs,max,min,pow}=Math;
  const limit=v=>min(1,max(0,v));
  // Shoreward edge of the foam, tracing the heart's two lobes.
  const bank=[819,819,807,783,773,770,764,766,767,765,769,782,800,772,758,747,745,754,757,765,772,785,791,799,803];
  const shore=x=>{
   const q=x/40,i=q|0;
   return bank[i]+(bank[min(i+1,24)]-bank[i])*(q-i)
  };
  // A seamless multi-scale field for broken, lacy foam and fragmented highlights.
  const field=new Float32Array(512*512);
  let seed=12957;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)-.5;
  function octave(n){
   if(n===512){
    for(let k=0;k<field.length;k++)field[k]+=.17*random();
    return
   }
   const grid=new Float32Array(n*n),mask=n-1;
   for(let k=0;k<grid.length;k++)grid[k]=random();
   const rate=n/512,gain=pow(8/n,.43);
   for(let j=0;j<512;j++){
    const row=j*rate|0,b=row*n,c=((row+1)&mask)*n,v=j*rate-row;
    for(let i=0;i<512;i++){
     const a=i*rate|0,d=(a+1)&mask,u=i*rate-a;
     field[512*j+i]+=gain*((grid[b+a]*(1-u)+grid[b+d]*u)*(1-v)+(grid[c+a]*(1-u)+grid[c+d]*u)*v)
    }
   }
   octave(n*2)
  }
  const noise=(x,y)=>field[((x|0)&511)+(((y|0)&511)<<9)];
  let w,h,bankY,breakY,runup,light;
  function resolution(width){
   w=width;
   h=Math.round(w*depth/960);
   bankY=Float32Array.from({length:w},(_,i)=>shore(960*i/w));
   breakY=Float32Array.from({length:w},(_,i)=>590+8*cos(6.5*i/w)+10*noise(i*260/w,68));
   runup=new Float32Array(w);
   light=new Float32Array(w)
  }
  octave(8);
  return function water(t,widthPx,buffer){
   if(w!==widthPx)resolution(widthPx);
   const pixel=new Uint8ClampedArray(buffer?.byteLength===w*h*4?buffer:w*h*4),dx=960/w,dy=depth/h;
   const laceDrift=4*sin(t*.7),breakOffset=30-14*cos(t*.93+1.18);
   // The wave reaches the centre first and fans out across the shallows.
   for(let i=0;i<w;i++){
    const x=i*dx;
    const phase=.93*t-.0000022*(x-380)**2+.115*sin(x*.014+t*.45);
    const surge=.5-.5*cos(phase+.34*(1-cos(phase)));
    runup[i]=breakY[i]+(bankY[i]-breakY[i])*surge+3*sin(x*.043+t*.9);
    light[i]=x-373+10*sin(.8*t+x*.011)
   }
   for(let j=0,p=0;j<h;j++){
    const y=top+j*dy,near=j/h;
    const row=216*Math.log(1+(y-top)*.023)-t*23;
    const scale=1/(.62+near),drift=5*sin(y*.041+t*.62);
    const twinkle=sin(t*1.2-row*.13)*9;
    const width=1/(31+103*near),dawn=limit((y-top)/15);
    for(let i=0;i<w;i++,p+=4){
     const x=i*dx;
     if(y>bankY[i]+7){pixel[p+3]=0;continue}
     const band=noise(x*scale*.34+drift,row*1.41)+.33*noise(342+x*.79,row*2.33+t*3);
     const distance=(light[i]+twinkle)*width;
     const gleam=limit((band-.035)*2.25)/(1+distance*distance*2.4);
     let alpha=dawn*(.76*gleam*gleam+.145*max(0,band));
     let red=255,green=216+36*gleam,blue=176+22*gleam;
     if(y>480){
      const spread=runup[i]-breakY[i],d=y-breakY[i];
      const lace=noise(x*.83+laceDrift,d*1.22-spread*.72)+.46*noise(157+x*1.51,d*2.5-spread*.28+t*6);
      const front=spread-d+lace*14+band*7;
      const breaker=limit(1-abs(d+breakOffset)*.021)*limit((y-480)/35);
      const wash=limit(1-abs(front)*.028)*limit((d+8)/27);
      // Broken crest, bubbly leading edge, then a thinning film of water.
      const foam=(breaker*.72+wash)*limit(.32+lace*1.52+band*.52);
      const wet=limit(front*.06)*limit(d*.04);
      if(foam>.025){
       alpha=max(alpha,.64*foam);green=215;blue=214
      }else if(wet>0&&alpha<.1){
       red=86;green=34;blue=62;alpha=.095*wet
      }
      alpha*=limit((bankY[i]+7-y)/11)
     }
     pixel[p]=red;pixel[p+1]=green;pixel[p+2]=blue;pixel[p+3]=alpha*255
    }
   }
   return pixel
  }
 }
})();
