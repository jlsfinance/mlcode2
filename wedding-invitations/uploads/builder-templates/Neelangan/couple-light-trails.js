/* Fine champagne filaments pass around a portrait, never sample its scenery. */
(function(root){
  'use strict';
  const CYCLE=19.2,ARRIVAL=12,WRITE=2.2,HOLD=2.8,BREAKUP=1.5,INITIAL_TIME=8,INTERVAL=1000/30,TAIL=70;
  const PATHS=[
    {start:0,points:[[.10,.22],[.075,.35],[.145,.47],[.095,.60],[.14,.735],[.10,.835],[.20,.915],[.35,.936],[.50,.935]]},
    {start:1.9,points:[[.915,.31],[.86,.43],[.92,.56],[.865,.69],[.925,.80],[.84,.915],[.65,.945],[.50,.935]]}
  ];
  const clamp=value=>Math.max(0,Math.min(1,value));
  const ease=value=>{const t=clamp(value);return t*t*(3-2*t);};
  let segmenter;
  try{const api=root.Intl||Intl;if(api.Segmenter)segmenter=new api.Segmenter(undefined,{granularity:'grapheme'});}catch(_){}
  function initial(value){
    const text=String(value||'').normalize('NFC'),parts=segmenter?segmenter.segment(text):Array.from(text);
    for(const part of parts){const grapheme=typeof part==='string'?part:part.segment;if(/[\p{L}\p{N}]/u.test(grapheme))return grapheme.toLocaleUpperCase();}
    return '';
  }
  function curve(points,phase){
    const value=clamp(phase)*(points.length-1),index=Math.min(points.length-2,Math.floor(value)),t=value-index;
    const a=points[Math.max(0,index-1)],b=points[index],c=points[index+1],d=points[Math.min(points.length-1,index+2)];
    const axis=key=>.5*(2*b[key]+(-a[key]+c[key])*t+(2*a[key]-5*b[key]+4*c[key]-d[key])*t*t+(-a[key]+3*b[key]-3*c[key]+d[key])*t*t*t);
    return {x:axis(0),y:axis(1)};
  }
  function route(track,width,height,corridor,target,hasRoom){
    const points=track.points.map(point=>[point[0],point[1]]);
    for(let index=0;index<points.length;index++){
      if(points[index][1]>=.915)points[index][1]=Math.max(points[index][1],corridor);
    }
    if(hasRoom)points[points.length-1]=[.50,target];
    else points.splice(-3,3,[track===PATHS[0]?.13:.90,.91]);
    const samples=[];let length=0,previous=null;
    for(let index=0;index<=240;index++){
      const point=curve(points,index/240),p={x:point.x*width,y:point.y*height,distance:0};
      if(previous)length+=Math.hypot(p.x-previous.x,p.y-previous.y);p.distance=length;samples.push(p);previous=p;
    }
    return {samples,length};
  }
  function along(path,distance){
    const value=Math.max(0,Math.min(path.length,distance));let low=0,high=path.samples.length-1;
    while(high-low>1){const middle=(low+high)>>1;if(path.samples[middle].distance<value)low=middle;else high=middle;}
    const a=path.samples[low],b=path.samples[high],mix=(value-a.distance)/Math.max(.0001,b.distance-a.distance);
    return {x:a.x+(b.x-a.x)*mix,y:a.y+(b.y-a.y)*mix};
  }
  function heartHalf(side,x,top,width,height){
    const samples=[];let length=0,previous=null;
    const segments=[
      [[0,.24],[side*.23,-.12],[side*.50,-.02],[side*.50,.27]],
      [[side*.50,.27],[side*.50,.56],[side*.17,.86],[0,1]]
    ];
    segments.forEach((control,index)=>{
      for(let at=index?1:0;at<=48;at++){
        const t=at/48,s=1-t;
        const axis=key=>control[0][key]*s*s*s+3*control[1][key]*s*s*t+3*control[2][key]*s*t*t+control[3][key]*t*t*t;
        const p={x:x+axis(0)*width,y:top+axis(1)*height,distance:0};
        if(previous)length+=Math.hypot(p.x-previous.x,p.y-previous.y);p.distance=length;samples.push(p);previous=p;
      }
    });
    return {samples,length};
  }
  // The gold trace and floral heart share these exact Bézier curves.
  // namesBottom is stable layout geometry, without the reveal translation.
  function heartGeometry(width,height,namesBottom=0){
    if(!(width>0&&height>0))return null;
    const narrow=width<760,idealWidth=narrow?Math.min(70,Math.max(64,width*.178)):Math.min(92,Math.max(84,width*.08));
    const idealHeight=Math.min(narrow?48:66,idealWidth*.70),available=height-namesBottom-12-14;
    const heartHeight=Math.min(idealHeight,available),heartWidth=idealWidth*heartHeight/idealHeight;
    if(heartHeight<40||heartWidth<60)return null;
    const top=height-14-heartHeight,x=width*.50;
    return heartShape(x,top,heartWidth,heartHeight);
  }
  function heartShape(x,top,width,height){return {x,top,width,height,halves:[heartHalf(1,x,top,width,height),heartHalf(-1,x,top,width,height)]};}
  function heartContour(heart,count=24){
    if(!heart||!(count>0))return [];
    const [right,left]=heart.halves,length=right.length+left.length,points=[];
    for(let index=0;index<count;index++){
      const distance=(index+.5)/count*length,forward=distance<right.length,path=forward?right:left;
      const at=forward?distance:path.length-(distance-right.length),p=along(path,at);
      const a=along(path,at-.2),b=along(path,at+.2),direction=forward?1:-1;
      points.push({...p,angle:Math.atan2((b.y-a.y)*direction,(b.x-a.x)*direction)*180/Math.PI});
    }
    return points;
  }
  function inwardThread(heart,end){
    const side=end.x<heart.x?-1:1,control=[[heart.x,heart.top+heart.height],[heart.x+side*heart.width*.025,heart.top+heart.height*.85],
      [heart.x+side*heart.width*.14,heart.top+heart.height*.68],[end.x,end.y]],samples=[];let length=0,previous=null;
    for(let index=0;index<=40;index++){
      const t=index/40,s=1-t,axis=key=>control[0][key]*s*s*s+3*control[1][key]*s*s*t+3*control[2][key]*s*t*t+control[3][key]*t*t*t;
      const p={x:axis(0),y:axis(1),distance:0};if(previous)length+=Math.hypot(p.x-previous.x,p.y-previous.y);p.distance=length;samples.push(p);previous=p;
    }
    return {samples,length};
  }
  function infinityHalf(side,x,y,width,height){
    const samples=[];let length=0,previous=null;
    for(let index=0;index<=64;index++){
      const t=index/64*Math.PI,p={x:x+side*width*.5*Math.sin(t),y:y+side*height*.5*Math.sin(t*2),distance:0};
      if(previous)length+=Math.hypot(p.x-previous.x,p.y-previous.y);p.distance=length;samples.push(p);previous=p;
    }
    return {samples,length};
  }
  function create(story,{reduced,cardPreview=false}={}){
    const canvas=story?.querySelector('.couple-light-canvas');
    if(!canvas)return {setActive(){},setFloralHeart(){},reset(){},destroy(){}};
    const doc=root.document,preference=reduced||root.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
    const names=story.querySelector('.couple-names'),bride=story.querySelector('.couple-name-bride'),groom=story.querySelector('.couple-name-groom');
    const originalWidth=canvas.width,originalHeight=canvas.height,disposers=[];
    let context;try{context=canvas.getContext('2d',{alpha:true});}catch(_){}
    let destroyed=false,requested=false,active=false,frame=0,lastTime=null,lastDraw=-Infinity,time=INITIAL_TIME,dirty=true;
    const subscribers=new Set();
    let width=0,height=0,paths=[],target=.935,corridor=.915,hasRoom=true,heart=null,glow=null,label='',letters=null,floral=null,floralLetters=null;
    if(context){
      try{
        glow=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(32,32):doc?.createElement?.('canvas');
        if(glow){
          glow.width=glow.height=32;const sprite=glow.getContext('2d',{alpha:true});
          if(sprite){
            const light=sprite.createRadialGradient(16,16,0,16,16,14);
            light.addColorStop(0,'rgba(255,245,220,.62)');light.addColorStop(.22,'rgba(236,192,107,.28)');light.addColorStop(1,'rgba(190,136,48,0)');
            sprite.fillStyle=light;sprite.fillRect(0,0,32,32);
          }else glow=null;
        }
      }catch(_){glow=null;}
    }
    const still=()=>Boolean(preference.matches||cardPreview);
    function cancel(){if(frame)root.cancelAnimationFrame(frame);frame=0;lastTime=null;}
    function exposed(){
      const page=doc?.getElementById?.('invitation-page'),gate=doc?.getElementById?.('gate'),menu=doc?.getElementById?.('nav-menu');
      return requested&&!still()&&!doc?.hidden&&!story.hidden&&!story.closest?.('[hidden]')&&
        !page?.hidden&&!page?.inert&&(!gate||gate.hidden)&&(!menu||menu.hidden)&&
        !doc?.body?.classList?.contains('dialog-open')&&!doc?.querySelector?.('dialog[open]');
    }
    function measure(){
      const box=canvas.getBoundingClientRect();if(!(box.width>0&&box.height>0))return false;
      width=box.width;height=box.height;const ratio=Math.min(1.5,Math.max(1,root.devicePixelRatio||1),1800/Math.max(width,height));
      const pixelWidth=Math.max(1,Math.round(width*ratio)),pixelHeight=Math.max(1,Math.round(height*ratio));
      if(canvas.width!==pixelWidth)canvas.width=pixelWidth;if(canvas.height!==pixelHeight)canvas.height=pixelHeight;
      // Both names and canvas use the reveal stage as their layout origin.
      // Offset geometry excludes the names' temporary reveal translation.
      let bottom=0;
      if(Number.isFinite(names?.offsetTop)&&names.offsetHeight>0)bottom=(names.offsetTop+names.offsetHeight)/height;
      else{const nameBox=names?.getBoundingClientRect?.();if(nameBox&&nameBox.width>0)bottom=(nameBox.bottom-box.top)/height;}
      corridor=Math.max(.915,bottom+16/height);target=Math.max(.935,corridor+.016);hasRoom=target<.973;
      if(!hasRoom){corridor=.915;target=.935;}
      heart=heartGeometry(width,height,bottom*height);
      if(heart){
        // The left-origin light continues into the right lobe instead of
        // reversing at the notch; both halves finish at the same lower point.
        target=(heart.top+heart.height*.24)/height;hasRoom=true;
      }
      paths=PATHS.map(track=>route(track,width,height,corridor,target,hasRoom));measureLetters();measureFloralLetters();dirty=false;return true;
    }
    function measureLetters(){
      letters=null;if(!heart||!label||!context.measureText||!context.fillText)return;
      const parts=label.split(' & '),paired=parts.length>1,knotWidth=Math.max(12,Math.min(14,heart.width*.18)),gap=2;
      let size=Math.min(18,heart.height*.30);
      const font=()=>`500 ${(Math.floor(size*100)/100).toFixed(2)}px "EB Garamond", Georgia, serif`;
      context.font=font();context.textAlign='center';context.textBaseline='alphabetic';
      const bounds=value=>({width:Math.max(value.width||0,(value.actualBoundingBoxLeft||0)+(value.actualBoundingBoxRight||0)),
        ascent:value.actualBoundingBoxAscent>0?value.actualBoundingBoxAscent:size*.75,descent:value.actualBoundingBoxDescent>=0?value.actualBoundingBoxDescent:size*.20,
        offset:((value.actualBoundingBoxLeft||0)-(value.actualBoundingBoxRight||0))*.5});
      let inks=parts.map(part=>bounds(context.measureText(part))),inkWidth=inks.reduce((sum,ink)=>sum+ink.width,0);
      if(!(inkWidth>0))return;
      // Fit each side independently so a wide Unicode initial beside a narrow
      // one cannot spill past the heart. Reserve room for its small arrival.
      const available=heart.width*.58-(paired?knotWidth+gap*2:0),inkHeight=Math.max(...inks.map(ink=>ink.ascent+ink.descent));
      const symmetricWidth=paired?2*Math.max(...inks.map(ink=>ink.width)):inkWidth;
      const fit=Math.min(1,available/symmetricWidth,heart.height*.32/inkHeight);
      if(fit<1){size*=fit;context.font=font();inks=parts.map(part=>bounds(context.measureText(part)));}
      const x=heart.x,y=heart.top+heart.height*.50;
      letters={font:font(),x,y,glyphs:[],connector:paired?[infinityHalf(-1,x,y,knotWidth,knotWidth*.5),infinityHalf(1,x,y,knotWidth,knotWidth*.5)]:null};
      parts.forEach((part,index)=>{
        const ink=inks[index],gx=paired?x+(index?1:-1)*(knotWidth*.5+gap+ink.width*.5):x;
        const glyph={text:part,font:font(),x:gx,y,baseline:y+(ink.ascent-ink.descent)*.5,anchor:gx+ink.offset,
          start:index?.58:.35,duration:index?.50:.35,threadStart:index?.24:.10,threadDuration:index?.41:.35,particles:[],visual:null};
        const points=cacheGlyphs(glyph,ink),at={x:gx,y:y+(ink.ascent+ink.descent)*.22};
        const end=points.reduce((best,p)=>Math.hypot(p.x-at.x,p.y-at.y)<Math.hypot(best.x-at.x,best.y-at.y)?p:best,points[0]||at);
        glyph.thread=inwardThread(heart,end);
        // The two sets contain at most sixteen targets from generated ink.
        if(points.length)for(let particle=0;particle<(paired?8:16);particle++){
          const target=points[Math.floor(((particle*.61803398875+.13)%1)*points.length)];
          glyph.particles.push({fromX:end.x+Math.sin(particle*2.41)*2,fromY:end.y+Math.cos(particle*1.73)*1.5,
            toX:target.x,toY:target.y,delay:(particle%4)*.015,radius:.35+(particle%3)*.10});
        }
        letters.glyphs.push(glyph);
      });
    }
    function surface(pixelWidth,pixelHeight){
      try{
        const node=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(pixelWidth,pixelHeight):doc?.createElement?.('canvas');
        if(!node)return null;node.width=pixelWidth;node.height=pixelHeight;const ctx=node.getContext('2d',{alpha:true});
        return ctx?{canvas:node,context:ctx}:null;
      }catch(_){return null;}
    }
    function cacheGlyphs(glyph,ink,sample=true){
      const logicalWidth=Math.ceil(ink.width+6),logicalHeight=Math.ceil(ink.ascent+ink.descent+6);
      const scale=Math.min(2,160/logicalWidth,64/logicalHeight),w=Math.max(1,Math.ceil(logicalWidth*scale)),h=Math.max(1,Math.ceil(logicalHeight*scale));
      const mask=surface(w,h),color=surface(w,h),render=surface(w,h),feather=Math.max(1,Math.round(5*scale)),ramp=surface(1,h*2+feather);
      if(!mask||!color||!render||!ramp||!mask.context.fillText||!mask.context.setTransform||!ramp.context.createLinearGradient)return [];
      try{
        const top=glyph.y-(ink.ascent+ink.descent)*.5-3,left=glyph.x-logicalWidth*.5,ctx=mask.context;
        ctx.setTransform(scale,0,0,scale,0,0);ctx.font=glyph.font;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#fff';ctx.fillText(glyph.text,logicalWidth*.5+ink.offset,3+ink.ascent);
        color.context.drawImage(mask.canvas,0,0);color.context.globalCompositeOperation='source-in';color.context.fillStyle=glyph.inkColor||'rgb(119,79,28)';color.context.fillRect(0,0,w,h);color.context.globalCompositeOperation='source-over';
        const reveal=ramp.context.createLinearGradient(0,h,0,h+feather);reveal.addColorStop(0,'rgba(255,255,255,0)');reveal.addColorStop(1,'rgba(255,255,255,1)');ramp.context.fillStyle=reveal;ramp.context.fillRect(0,0,1,h*2+feather);
        glyph.visual={mask,color,render,ramp,w,h,feather,left,top,logicalWidth,logicalHeight};
        const points=[];
        if(sample&&ctx.getImageData){const pixels=ctx.getImageData(0,0,w,h).data,stride=Math.max(1,Math.round(scale));
          for(let py=0;py<h;py+=stride)for(let px=0;px<w;px+=stride)if(pixels[(py*w+px)*4+3]>128)points.push({x:left+(px+.5)/scale,y:top+(py+.5)/scale});
        }
        return points;
      }catch(_){glyph.visual=null;return [];}
    }
    function measureFloralLetters(){
      floralLetters=null;if(!floral||!label||!context?.measureText||!context.fillText)return;
      const shape=floral.heart;let size=Math.min(16,shape.height*.28);
      const font=()=>`500 ${(Math.floor(size*100)/100).toFixed(2)}px "EB Garamond", Georgia, serif`;
      const bounds=value=>({width:Math.max(value.width||0,(value.actualBoundingBoxLeft||0)+(value.actualBoundingBoxRight||0)),
        ascent:value.actualBoundingBoxAscent>0?value.actualBoundingBoxAscent:size*.75,descent:value.actualBoundingBoxDescent>=0?value.actualBoundingBoxDescent:size*.20,
        offset:((value.actualBoundingBoxLeft||0)-(value.actualBoundingBoxRight||0))*.5});
      context.font=font();context.textAlign='center';context.textBaseline='alphabetic';let ink=bounds(context.measureText(label));
      if(!(ink.width>0))return;
      const fit=Math.min(1,shape.width*.40/ink.width,shape.height*.26/(ink.ascent+ink.descent));
      if(fit<1){size*=fit;context.font=font();ink=bounds(context.measureText(label));}
      const x=shape.x,y=shape.top+shape.height*.50;
      const outline=heartShape(x,shape.top,shape.width,shape.height),petals=[];
      // Collections use eight to twenty-four half-spaced contour slots. The
      // notch itself is empty; reserve the real rose positions, not a band.
      for(let count=8;count<=24;count++)petals.push(...heartContour(outline,count));
      function clearance(){
        const left=x-ink.width*.5,right=x+ink.width*.5,top=y-(ink.ascent+ink.descent)*.5,bottom=y+(ink.ascent+ink.descent)*.5;
        let distance=Infinity;
        petals.forEach(point=>{distance=Math.min(distance,Math.hypot(Math.max(left-point.x,0,point.x-right),Math.max(top-point.y,0,point.y-bottom)));});
        return distance;
      }
      // The largest rotated rose sprite reaches almost eight pixels inward.
      // Fit generated ink once, including asymmetric Unicode initials.
      for(let attempt=0;attempt<12&&clearance()<8.1;attempt++){size*=.95;context.font=font();ink=bounds(context.measureText(label));}
      if(clearance()<8.1)return;
      floralLetters={text:label,font:font(),x,y,anchor:x+ink.offset,baseline:y+(ink.ascent-ink.descent)*.5,inkColor:'rgb(145,71,79)',visual:null};
      cacheGlyphs(floralLetters,ink,false);
    }
    function setFloralHeart(value){
      if(destroyed)return;
      const shape=value?.heart,valid=shape&&['x','top','width','height'].every(key=>Number.isFinite(shape[key]))&&shape.width>0&&shape.height>0&&
        Number.isInteger(value.cycle)&&value.cycle>=0&&['revealStart','holdEnd','end'].every(key=>Number.isFinite(value[key]))&&
        value.revealStart>=0&&value.revealStart<value.holdEnd&&value.holdEnd<value.end&&value.end<=CYCLE;
      const next=valid?{heart:{x:shape.x,top:shape.top,width:shape.width,height:shape.height},cycle:value.cycle,revealStart:value.revealStart,holdEnd:value.holdEnd,end:value.end}:null;
      if(!next&&!floral)return;
      if(next&&floral&&['cycle','revealStart','holdEnd','end'].every(key=>next[key]===floral[key])&&['x','top','width','height'].every(key=>next.heart[key]===floral.heart[key]))return;
      floral=next;floralLetters=null;if(!dirty)measureFloralLetters();
      // Clearing a lost collection also removes its lettering from a paused
      // canvas. The existing RAF remains the only animation clock.
      if(context&&width>0&&height>0&&!still())draw();
    }
    function floralText(){
      if(!floral||!floralLetters||Math.floor(time/CYCLE)!==floral.cycle)return;
      const phase=time-floral.cycle*CYCLE,arriving=ease((phase-floral.revealStart)/.9),fade=1-ease((phase-floral.holdEnd)/(floral.end-floral.holdEnd)),alpha=arriving*fade;
      if(!(alpha>0))return;
      const glyph=floralLetters;
      if(glyph.visual){const image=glyph.visual;context.globalAlpha=alpha;context.drawImage(image.color.canvas,image.left,image.top,image.logicalWidth,image.logicalHeight);context.globalAlpha=1;}
      else{context.font=glyph.font;context.textAlign='center';context.textBaseline='alphabetic';context.fillStyle='rgba(145,71,79,'+alpha.toFixed(3)+')';context.fillText(glyph.text,glyph.anchor,glyph.baseline);}
    }
    function circle(x,y,radius,color){context.beginPath();context.arc(x,y,radius,0,Math.PI*2);context.fillStyle=color;context.fill();}
    function halo(x,y,alpha,size=30){
      if(!glow)return;context.globalAlpha=alpha;context.drawImage(glow,x-size/2,y-size/2,size,size);context.globalAlpha=1;
    }
    function head(x,y,alpha,small=0){
      const mix=clamp(Number(small));
      halo(x,y,alpha,30-10*mix);circle(x,y,4.1-1.1*mix,'rgba(106,72,22,'+(alpha*.48).toFixed(3)+')');
      circle(x,y,2.8-.7*mix,'rgba(222,169,73,'+(alpha*.90).toFixed(3)+')');circle(x,y,1.65-.40*mix,'rgba(255,249,231,'+alpha.toFixed(3)+')');
    }
    function filament(path,distance,alpha,index,phase,small=0,showHead=true){
      if(!(alpha>0))return;
      const count=22,tail=Math.min(TAIL,distance);context.lineCap='round';
      for(let at=count;at>0;at--){
        const far=tail*at/count,near=tail*(at-1)/count,a=along(path,distance-far),b=along(path,distance-near);
        const opacity=alpha*Math.pow(1-near/TAIL,1.8);
        context.beginPath();context.moveTo(a.x,a.y);context.lineTo(b.x,b.y);
        context.lineWidth=4.0;context.strokeStyle='rgba(210,169,92,'+(opacity*.24).toFixed(3)+')';context.stroke();
        context.lineWidth=2.0;context.strokeStyle='rgba(105,71,22,'+(opacity*.56).toFixed(3)+')';context.stroke();
        context.lineWidth=1.25;context.strokeStyle='rgba(255,241,203,'+(opacity*.90).toFixed(3)+')';context.stroke();
      }
      for(let at=0;at<6;at++){
        const gap=9+at*10,p=along(path,distance-gap);if(distance<gap)continue;
        const flicker=.58+.42*Math.sin(phase*.93+at*2.2+index),fade=alpha*(1-gap/TAIL)*flicker;
        circle(p.x+Math.sin(phase+at*2.4)*(3.1+at*.2),p.y+Math.cos(phase*.7+at)*(2.5+at*.14),.45+at*.045,(at%2?'rgba(255,245,218,':'rgba(153,107,38,')+fade.toFixed(3)+')');
      }
      if(showHead){const p=along(path,distance);head(p.x,p.y,alpha,small);}
    }
    function convergence(phase){
      if(!hasRoom||phase<ARRIVAL-.1||phase>ARRIVAL+1.7)return;
      const t=Math.max(0,phase-ARRIVAL),alpha=clamp((1.7-t)/1.2),x=width*.50,y=height*target;
      halo(x,y,alpha*.8,32);head(x,y,alpha*.75);
      const flash=clamp(1-Math.abs(t-.13)/.20);
      if(flash>0){
        context.beginPath();context.moveTo(x-7,y);context.lineTo(x+7,y);context.lineWidth=1.8;context.strokeStyle='rgba(115,78,25,'+(flash*.38).toFixed(3)+')';context.stroke();
        context.lineWidth=.8;context.strokeStyle='rgba(255,244,216,'+(flash*.82).toFixed(3)+')';context.stroke();
      }
      for(let index=0;index<8;index++){
        const angle=index*Math.PI*.25+.34,radius=(2+t*10)*(index%2?.72:1),fade=alpha*clamp(t/.12)*.48;
        if(fade>0)circle(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius*.50,.45+(index%3)*.10,'rgba(188,133,42,'+fade.toFixed(3)+')');
      }
    }
    function outline(path,distance,alpha){
      if(!(distance>0&&alpha>0))return;
      context.beginPath();context.moveTo(path.samples[0].x,path.samples[0].y);
      for(let index=1;index<path.samples.length&&path.samples[index].distance<distance;index++)context.lineTo(path.samples[index].x,path.samples[index].y);
      const end=along(path,distance);context.lineTo(end.x,end.y);context.lineCap='round';
      context.lineWidth=3.0;context.strokeStyle='rgba(210,169,92,'+(alpha*.16).toFixed(3)+')';context.stroke();
      context.lineWidth=1.6;context.strokeStyle='rgba(105,71,22,'+(alpha*.50).toFixed(3)+')';context.stroke();
      context.lineWidth=.8;context.strokeStyle='rgba(255,241,203,'+(alpha*.70).toFixed(3)+')';context.stroke();
    }
    function monogram(holdTime,fade){
      if(!letters||holdTime<.10||!(fade>0))return;
      letters.glyphs.forEach(glyph=>{
        if(holdTime>=glyph.threadStart&&holdTime<glyph.threadStart+glyph.threadDuration){
          const elapsed=holdTime-glyph.threadStart,progress=ease(elapsed/glyph.threadDuration),alpha=ease(elapsed/.07)*(1-ease((elapsed-glyph.threadDuration+.08)/.08)),thread=glyph.thread;
          const distance=thread.length*progress,tail=Math.min(12,distance);context.beginPath();
          for(let at=0;at<=12;at++){const p=along(thread,distance-tail+tail*at/12);if(at)context.lineTo(p.x,p.y);else context.moveTo(p.x,p.y);}
          context.lineWidth=.7;context.strokeStyle='rgba(147,103,32,'+(alpha*.72).toFixed(3)+')';context.stroke();
          context.lineWidth=.35;context.strokeStyle='rgba(255,239,199,'+(alpha*.65).toFixed(3)+')';context.stroke();
        }
        const settling=holdTime-glyph.start,progress=ease(settling/glyph.duration),shift=(1-progress)*1.5;
        if(settling>=0&&settling<glyph.duration){
          const alpha=ease(settling/.08)*(1-ease((settling-glyph.duration*.60)/(glyph.duration*.40)))*.48;
          glyph.particles.forEach((particle,index)=>{
          const progress=ease((settling-particle.delay)/(glyph.duration-particle.delay));
          circle(particle.fromX+(particle.toX-particle.fromX)*progress,particle.fromY+(particle.toY-particle.fromY)*progress,
            particle.radius,(index%2?'rgba(249,229,185,':'rgba(160,112,35,')+alpha.toFixed(3)+')');
          });
        }
        if(progress>0&&glyph.visual){
        const image=glyph.visual,ctx=image.render.context;ctx.clearRect(0,0,image.w,image.h);ctx.globalCompositeOperation='source-over';ctx.drawImage(image.color.canvas,0,0);
        if(progress<1){ctx.globalCompositeOperation='destination-in';const front=image.h-(image.h+image.feather)*progress;ctx.drawImage(image.ramp.canvas,0,front-image.h,image.w,image.h*2+image.feather);ctx.globalCompositeOperation='source-over';}
        context.globalAlpha=fade;context.drawImage(image.render.canvas,image.left,image.top+shift,image.logicalWidth,image.logicalHeight);context.globalAlpha=1;
        }else if(progress>0){
        // Browsers without offscreen text APIs retain readable native text.
        const inkAlpha=progress*fade;
        context.font=glyph.font;context.textAlign='center';context.textBaseline='alphabetic';
        context.fillStyle='rgba(119,79,28,'+inkAlpha.toFixed(3)+')';context.fillText(glyph.text,glyph.anchor,glyph.baseline+shift);
        }
      });
      if(letters.connector&&holdTime>.80){
        const progress=ease((holdTime-.80)/.65);
        letters.connector.forEach(path=>{
          const distance=path.length*progress;context.beginPath();context.moveTo(path.samples[0].x,path.samples[0].y);
          for(let at=1;at<path.samples.length&&path.samples[at].distance<distance;at++)context.lineTo(path.samples[at].x,path.samples[at].y);
          const end=along(path,distance);context.lineTo(end.x,end.y);context.lineCap='round';
          context.lineWidth=.7;context.strokeStyle='rgba(164,111,34,'+(fade*.95).toFixed(3)+')';context.stroke();
          context.lineWidth=.30;context.strokeStyle='rgba(255,237,197,'+(fade*.74).toFixed(3)+')';context.stroke();
        });
        if(holdTime>=1.45&&holdTime<1.70){
          const glint=Math.sin((holdTime-1.45)/.25*Math.PI)*fade;
          circle(letters.x,letters.y,1.6,'rgba(162,112,35,'+(glint*.60).toFixed(3)+')');circle(letters.x,letters.y,.65,'rgba(255,244,215,'+(glint*.80).toFixed(3)+')');
        }
      }
    }
    function writing(phase){
      if(!heart||phase<ARRIVAL||phase>ARRIVAL+WRITE+HOLD+BREAKUP)return;
      const elapsed=phase-ARRIVAL,writing=elapsed<WRITE,progress=ease(elapsed/WRITE);
      const holdTime=elapsed-WRITE,breaking=Math.max(0,holdTime-HOLD),fade=1-ease(breaking/BREAKUP);
      const shimmer=holdTime>=0&&holdTime<=HOLD?1+.14*Math.sin(holdTime/HOLD*Math.PI):1;
      heart.halves.forEach(half=>{
        const distance=half.length*progress;outline(half,distance,fade*shimmer*.92);
        if(writing){const p=along(half,distance);head(p.x,p.y,1,true);}
      });
      if(!writing)monogram(holdTime,fade);
      if(!writing&&holdTime<.42){
        const alpha=clamp(1-holdTime/.42),x=heart.x,y=heart.top+heart.height;
        head(x,y,alpha*.70,true);
        context.beginPath();context.moveTo(x-5,y);context.lineTo(x+5,y);context.lineWidth=.7;context.strokeStyle='rgba(255,244,216,'+(alpha*.68).toFixed(3)+')';context.stroke();
      }
      if(breaking>0){
        const spread=ease(breaking/BREAKUP),alpha=Math.sin(spread*Math.PI)*.50;
        for(let index=0;index<10;index++){
          const half=heart.halves[index%2],p=along(half,half.length*(.12+Math.floor(index/2)*.18));
          const dx=Math.sin(index*2.41)*spread*7,dy=(index%3?-1:1)*spread*(5+index*.5);
          circle(p.x+dx,p.y+dy,.40+(index%3)*.10,(index%2?'rgba(255,241,203,':'rgba(175,125,40,')+alpha.toFixed(3)+')');
        }
      }
    }
    function draw(){
      if(!context||(dirty&&!measure())||!(width>0&&height>0))return false;
      context.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);context.clearRect(0,0,width,height);
      const phase=((time%CYCLE)+CYCLE)%CYCLE;
      PATHS.forEach((track,index)=>{
        const flight=(phase-track.start)/(ARRIVAL-track.start);
        if(heart&&phase>=ARRIVAL&&phase<ARRIVAL+.4){
          // The incoming wake gently clears while its head continues to write.
          filament(paths[index],paths[index].length,1-ease((phase-ARRIVAL)/.4),index,phase,1,false);return;
        }
        if(flight<0||flight>1||(heart&&phase>=ARRIVAL))return;
        const alpha=clamp((phase-track.start)/.18)*(heart?1:clamp((ARRIVAL+.08-phase)/.22));
        const distance=paths[index].length*ease(flight);
        const small=heart?ease((phase-ARRIVAL+.3)/.3):0;
        filament(paths[index],distance,alpha,index,phase,small);
      });
      if(heart)writing(phase);else convergence(phase);floralText();return true;
    }
    function schedule(){if(destroyed||frame||!active||!context)return;lastTime=root.performance?.now()??null;frame=root.requestAnimationFrame(tick);}
    function tick(timestamp){
      frame=0;if(destroyed)return;if(!exposed()){active=false;lastTime=null;return;}
      const now=Number.isFinite(timestamp)?timestamp:root.performance?.now()||0;
      if(lastTime!==null)time+=Math.max(0,now-lastTime)/1000;lastTime=now;
      if(now-lastDraw>=INTERVAL){if(draw())lastDraw=now;else{active=false;lastTime=null;}}
      if(active)publish();
      if(active)frame=root.requestAnimationFrame(tick);
    }
    function setActive(value){
      if(destroyed)return;requested=Boolean(value);const next=Boolean(context&&exposed());
      if(next!==active){
        active=next;if(active){if(!draw()){active=false;cancel();return;}lastDraw=root.performance?.now()??-Infinity;schedule();}else cancel();publish();
      }
    }
    function on(target,type,callback){target?.addEventListener?.(type,callback);disposers.push(()=>target?.removeEventListener?.(type,callback));}
    function resize(){if(destroyed)return;dirty=true;if(!active&&requested)setActive(requested);}
    function refreshNames(){
      if(destroyed)return;const next=[initial(bride?.textContent),initial(groom?.textContent)].filter(Boolean).join(' & ');
      if(next!==label){label=next;resize();}
    }
    const textObserver=typeof root.MutationObserver==='function'?new root.MutationObserver(refreshNames):null;
    if(bride)textObserver?.observe(bride,{childList:true,characterData:true,subtree:true});
    if(groom)textObserver?.observe(groom,{childList:true,characterData:true,subtree:true});
    refreshNames();
    const observer=typeof root.ResizeObserver==='function'?new root.ResizeObserver(resize):null;observer?.observe(canvas);if(names)observer?.observe(names);
    on(root,'resize',resize);on(preference,'change',()=>setActive(requested));on(doc,'visibilitychange',()=>setActive(requested));
    on(doc?.fonts,'loadingdone',resize);doc?.fonts?.ready?.then?.(()=>resize(),()=>{});
    function reset(){
      if(destroyed)return;floral=null;floralLetters=null;setActive(false);time=INITIAL_TIME;lastDraw=-Infinity;
      if(context){context.setTransform(1,0,0,1,0,0);context.clearRect(0,0,canvas.width,canvas.height);}
      publish();
    }
    function syncCelebration(){
      if(destroyed||!active||!exposed())return false;
      const phase=((time%CYCLE)+CYCLE)%CYCLE;
      // Normally the full portrait reveal arrives near phase10.4. A late
      // sprite decode gets one fresh gold pass, without restarting normal ones.
      const normal=phase>=10&&phase<=10.8;
      if(!normal)time=10.4;
      if(normal)return false;
      const now=root.performance?.now()??null;lastTime=now;
      if(draw()&&now!==null)lastDraw=now;return true;
    }
    function getState(){
      return {time,cycle:Math.floor(time/CYCLE),phase:((time%CYCLE)+CYCLE)%CYCLE,active};
    }
    function publish(){const value=getState();subscribers.forEach(callback=>callback(value));}
    function subscribe(callback){if(destroyed||typeof callback!=='function')return ()=>{};subscribers.add(callback);callback(getState());return ()=>subscribers.delete(callback);}
    reset();
    return {setActive,setFloralHeart,reset,syncCelebration,getState,subscribe,destroy(){
      if(destroyed)return;destroyed=true;active=false;requested=false;cancel();observer?.disconnect();textObserver?.disconnect();disposers.forEach(dispose=>dispose());
      if(context){context.setTransform(1,0,0,1,0,0);context.clearRect(0,0,canvas.width,canvas.height);}
      canvas.width=originalWidth;canvas.height=originalHeight;glow=null;context=null;paths=[];heart=null;letters=null;floral=null;floralLetters=null;
      subscribers.clear();
    }};
  }
  root.NeelanganCoupleLightTrails={create,heartGeometry,heartShape,heartContour};
})(window);
