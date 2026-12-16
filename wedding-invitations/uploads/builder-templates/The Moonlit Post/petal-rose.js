/* A finite petal-by-petal assembly, beginning when the first petal enters view. */
(() => {
 'use strict';
 const root=document.querySelector('[data-rose-ritual]'),data=window.MoonlitPetals;if(!root||!data)return;
 const entry=root.querySelector('[data-rose-entry]'),hint=document.querySelector('[data-rose-status]'),count=root.querySelector('.petal-count'),letter=root.querySelector('[data-rose-letter]');
 const NS='http://www.w3.org/2000/svg',clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t;
 const make=(tag,attrs={},parent)=>{const e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(parent)parent.append(e);return e;};
 const svg=make('svg',{viewBox:'0 0 650 1000','aria-hidden':'true'});root.querySelector('[data-rose-stage]').append(svg);
 const defs=make('defs',{},svg),rig=make('g',{'data-rose-rig':''},svg);
 const stem=make('image',{href:'assets/writing-stem.webp',width:346,height:700,'data-rose-stem':''},svg);
 const base=new DOMMatrix().translate(390,310).scale(1.05).translate(-500,-190),dock=new DOMMatrix().translate(125,250).rotate(-14).scale(.50).translate(-500,-190),inv=base.inverse();
 const stemRest=new DOMMatrix().translate(442,234).rotate(20).scale(650*.25/346).translate(-339.5,-6.5);
 const pt=(m,x,y)=>new DOMPoint(x,y).matrixTransform(m),str=m=>`matrix(${[m.a,m.b,m.c,m.d,m.e,m.f].map(n=>n.toFixed(4)).join(' ')})`;
 const set=(el,k,v)=>{v=String(v);if(el.getAttribute(k)!==v)el.setAttribute(k,v);};
 const transform=(el,m)=>set(el,'transform',str(m));transform(rig,base);
 function poseMatrix(p,anchor){return new DOMMatrix().translate(p.x,p.y).rotate(p.angle).scale(p.scale).translate(-anchor[0],-anchor[1]);}
 function decompose(m,anchor){const p=pt(m,...anchor);return{x:p.x,y:p.y,scale:Math.hypot(m.a,m.b),angle:Math.atan2(m.b,m.a)*180/Math.PI};}
 function between(a,b,t,arc=0){return{x:mix(a.x,b.x,t)+Math.sin(Math.PI*t)*arc,y:mix(a.y,b.y,t)-Math.sin(Math.PI*t)*Math.abs(arc)*.5,scale:mix(a.scale,b.scale,t),angle:mix(a.angle,b.angle,t)};}
 const pieces=[...data.guards,...data.petals].map((original,i)=>{
  const d={...original,label:{...original.label,lines:MoonlitContent.text('petal'+(i+1)).split('\n')}};
  const longest=Math.max(1,...d.label.lines.map(line=>MoonlitContent.graphemes(line).length));
  if(d.label.lines.join('\n')!==original.label.lines.join('\n'))d.label.font=Math.min(d.label.font,d.bounds[2]*.8/(longest*.62));
  const el=make('g',{'data-petal':d.id,opacity:0},rig);let clip;
  if(d.clipPath){clip=`rose-petal-${i}`;const c=make('clipPath',{id:clip,clipPathUnits:'userSpaceOnUse'},defs);make('path',{d:d.clipPath},c);}
  make('image',{href:d.asset,width:d.intrinsic[0],height:d.intrinsic[1],...(clip?{'clip-path':`url(#${clip})`}:{})},el);
  const words=make('g',{class:'rose-piece-words','data-moonlit-word':'petal'+(i+1),'font-size':d.label.font},el),chars=[],positions=[];
  d.label.lines.forEach((line,k)=>{
   const t=make('text',{x:d.label.anchor[0],y:d.label.anchor[1]+k*d.label.font*1.05},words);
   MoonlitContent.graphemes(line).forEach(c=>{const ch=make('tspan',{opacity:i<2?0:1},t);ch.textContent=c;chars.push(ch);});
  });
  const anchor=[d.bounds[0]+d.bounds[2]/2,d.bounds[1]+d.bounds[3]/2],rest=new DOMMatrix(d.restMatrix),final=decompose(base.multiply(rest),anchor);
  const preview={x:i<2?325:315+(i%3-1)*75,y:i<2?430:440+(i%4-1.5)*30,scale:i<3?1.12:Math.min(2.2,300/Math.max(d.bounds[2],d.bounds[3])),angle:i%2?-7:7};
  return{d,el,words,chars,positions,anchor,rest,final,preview,settled:false,lastN:-1};
 });
 const letterChars=[];
 // Preserve word wrapping while revealing ink one character at a time.
 letter.querySelectorAll('p').forEach(p=>{const nodes=[...p.childNodes];p.textContent='';nodes.forEach(n=>{
  if(n.nodeType!==Node.TEXT_NODE){p.append(n);return;}
  n.textContent.split(/(\s+)/).forEach(word=>{if(/^\s+$/.test(word)){p.append(document.createTextNode(word));return;}const wrap=document.createElement('span');wrap.className='rose-letter-word';MoonlitContent.graphemes(word).forEach(c=>{const s=document.createElement('span');s.className='rose-letter-char';s.textContent=c;wrap.append(s);letterChars.push(s);});p.append(wrap);});
 });});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let state='waiting',petalIndex=0,elapsed=0,visible=false,away=false,raf=0,stamp=0,lastDraw=0,letterN=-1,entryReady=false,fontReady=false;
 const still=()=>reduced.matches||document.body.classList.contains('motion-paused');
 const active=()=>visible&&!away&&!document.hidden&&!document.body.classList.contains('main-page-hidden')&&document.body.classList.contains('story-active')&&!document.body.classList.contains('story-arriving');
 const running=()=>!['waiting','complete'].includes(state);
 const starts=[];let arrival=0;for(let i=2;i<pieces.length;i++){starts.push(arrival);arrival += Math.max(115,950*Math.pow(.78,i-2));}
 const burstDuration=starts.at(-1)+1550;
 function phase(s,message){state=s;root.dataset.state=s;if(message){hint.dataset.copyState=s;hint.textContent=message;}}
 function showChars(p,n){if(p.lastN===n)return;p.lastN=n;p.chars.forEach((ch,i)=>set(ch,'opacity',i<n?1:0));}
 function showLetter(n){if(n===letterN)return;letterN=n;letterChars.forEach((ch,i)=>{ch.style.opacity=i<n?'1':'0';});}
 function measure(){pieces.slice(0,2).forEach(p=>{p.positions=[];p.words.querySelectorAll('text').forEach(t=>{for(let i=0;i<t.getNumberOfChars();i++){const q=t.getEndPositionOfChar(i);p.positions.push({x:q.x,y:q.y-2});}});});}
 function put(p,pose,fold=0){set(p.el,'opacity',1);transform(p.el,inv.multiply(poseMatrix(pose,p.anchor)));set(p.words,'opacity',mix(1,.12,fold));}
 function settle(p){transform(p.el,p.rest);set(p.el,'opacity',1);set(p.words,'opacity',.12);p.settled=true;}
 function putStem(pose){if(stem.parentNode!==svg)svg.append(stem);transform(stem,poseMatrix(pose,[339.5,6.5]));}
 const parked={x:565,y:465,angle:8,scale:.62};
 function reset(){
  cancelAnimationFrame(raf);raf=0;stamp=0;elapsed=0;petalIndex=0;lastDraw=0;transform(rig,base);svg.append(stem);
  pieces.forEach(p=>{set(p.el,'opacity',0);set(p.words,'opacity',1);showChars(p,p.d.id.startsWith('written-guard')?0:p.chars.length);p.settled=false;});
  phase('waiting','A little thought. Becoming something lovely.');put(pieces[0],pieces[0].preview);putStem(parked);letter.style.opacity='0';letter.setAttribute('aria-hidden','true');showLetter(0);count.dataset.copyState='single';count.textContent='ONE LITTLE THOUGHT';
 }
 function finish(){
  stop();pieces.forEach(p=>{showChars(p,p.chars.length);settle(p);});rig.prepend(stem);transform(stem,stemRest);transform(rig,dock);letter.style.opacity='1';letter.removeAttribute('aria-hidden');showLetter(letterChars.length);root.removeAttribute('aria-busy');phase('complete','Ek gulab. Aur kuch dil ki baatein. Sirf tumhare liye.');
 }
 function writePetal(t){
  const p=pieces[petalIndex],write=clamp((t-650)/2150),fold=ease((t-3500)/1700);
  put(p,between(p.preview,p.final,fold,petalIndex?-65:65),fold);showChars(p,Math.floor(write*p.chars.length));
  const progress=write*Math.max(0,p.positions.length-1),a=p.positions[Math.floor(progress)]||{x:250,y:210},b=p.positions[Math.min(p.positions.length-1,Math.floor(progress)+1)]||a,q=progress%1;
  const at=pt(poseMatrix(p.preview,p.anchor),mix(a.x,b.x,q),mix(a.y,b.y,q)),nib={x:at.x,y:at.y,angle:-25+Math.sin(t*.009)*1.5,scale:.62};
  if(t<650)putStem(between(parked,nib,ease(t/650)));else if(t<3000)putStem(nib);else putStem(between(nib,parked,ease((t-3000)/650)));
  if(t>=5200){settle(p);if(petalIndex===0){petalIndex=1;elapsed=0;phase('arriving-second','One more little petal.');}else{elapsed=0;phase('gathering','Little things. Becoming something lovely.');count.dataset.copyState='many';count.textContent='PETAL BY PETAL';}}
 }
 function paint(t){
  if(state==='writing')writePetal(t);
  else if(state==='arriving-second'){
   const p=pieces[1],q=ease(t/750);put(p,{...p.preview,x:p.preview.x+(1-q)*260,y:p.preview.y+(1-q)*90,angle:p.preview.angle+(1-q)*24});
   if(t>=750){elapsed=0;measure();phase('writing','Tumhari hasi. Kept close.');count.textContent='ONE MORE LITTLE THOUGHT';}
  }else if(state==='gathering'){
   pieces.slice(2).forEach((p,j)=>{const local=t-starts[j];if(local<0||p.settled)return;const duration=j<4?1700:1350,q=ease(clamp(local/duration));showChars(p,p.chars.length);const preview={...p.preview,x:p.preview.x+(j%2?170:-170)*(1-q),y:p.preview.y+(1-q)*75};put(p,between(preview,p.final,q,(j%2?-1:1)*75),q);if(q===1)settle(p);});
   if(t>=burstDuration+850){elapsed=0;phase('joining','One rose. Made from every little thought.');svg.insertBefore(stem,rig);count.textContent='JUST FOR YOU';}
  }else if(state==='joining'){
   putStem(between(parked,decompose(base.multiply(stemRest),[339.5,6.5]),ease(t/2300),70));
   if(t>=3000){rig.prepend(stem);transform(stem,stemRest);elapsed=0;phase('docking','A place beside these words.');}
  }else if(state==='docking'){
   const q=ease(t/2200),m=new DOMMatrix().translate(mix(390,125,q),mix(310,250,q)).rotate(-14*q).scale(mix(1.05,.50,q)).translate(-500,-190);transform(rig,m);
   if(t>=2500){elapsed=0;letter.style.opacity='1';phase('letter','Kuch baatein, dil se.');delete count.dataset.copyState;count.textContent='';}
  }else if(state==='letter'){
   showLetter(Math.floor(clamp(t/7500)*letterChars.length));if(t>=7900)finish();
  }
 }
 function stop(){cancelAnimationFrame(raf);raf=0;stamp=0;}
 function tick(now){raf=0;if(!active()){stop();return;}if(still()){finish();return;}if(stamp)elapsed+=Math.min(100,now-stamp);stamp=now;if(now-lastDraw>=32){lastDraw=now;paint(elapsed);}if(running())raf=requestAnimationFrame(tick);else stamp=0;}
 function sync(){
  // Wait until the first petal itself is visible, not merely the section heading.
  if(state==='waiting'&&entryReady&&fontReady&&active()){
   elapsed=0;measure();root.setAttribute('aria-busy','true');
   phase('writing','Tumhara sukoon. Always.');paint(0);
  }
  if(!running())return;
  if(still()){finish();return;}
  if(active()){if(!raf){stamp=0;raf=requestAnimationFrame(tick);}}else stop();
 }
 if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{
   visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.05;
   if(visible)measure();sync();
  },{threshold:[0,.05]}).observe(root);
  new IntersectionObserver(entries=>{
   entryReady=entries[0].isIntersecting&&entries[0].intersectionRatio>=.3;sync();
  },{threshold:[0,.3],rootMargin:'0px 0px -10% 0px'}).observe(entry);
 }else{
  // A small passive fallback for browsers without observers; no scroll trapping.
  let checking=false;
  const check=()=>{checking=false;const r=root.getBoundingClientRect(),e=entry.getBoundingClientRect();visible=r.bottom>0&&r.top<innerHeight;entryReady=e.top<innerHeight*.8&&e.bottom>innerHeight*.1;sync();};
  addEventListener('scroll',()=>{if(!checking){checking=true;requestAnimationFrame(check);}},{passive:true});
  addEventListener('resize',check,{passive:true});addEventListener('moonlit:storyready',check);check();
 }
 document.addEventListener('visibilitychange',sync);window.addEventListener('moonlit:motionchange',sync);reduced.addEventListener('change',sync);
 addEventListener('pagehide',()=>{away=true;stop();});addEventListener('pageshow',()=>{away=false;sync();});
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 document.fonts.ready.then(()=>{fontReady=true;measure();sync();});reset();
 window.MoonlitRose={getSnapshot:()=>({state,petalIndex,piecesSettled:pieces.filter(p=>p.settled).length,pieces:pieces.length,elapsed,visible,entryReady,raf:!!raf,static:still(),paused:!active()})};
})();
