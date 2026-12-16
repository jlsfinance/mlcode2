/* A small ivory theatre inside the book. The original cloth gathers along
   curved side hems; the opening's finite clock is the only animation driver. */
(() => {
  'use strict';
  window.WovenCurtain?.destroy?.();
  const hero = document.getElementById('opening');
  if (!hero) return;
  const baseURL = document.currentScript?.src || location.href;
  const stage = document.createElement('div');
  stage.className = 'woven-upper-curtain';
  stage.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  canvas.className = 'woven-curtain-cloth';
  const valance = document.createElement('img');
  valance.className = 'woven-curtain-valance';
  valance.src = new URL('assets/curtain-valance.webp', baseURL).href;
  valance.width = 1200; valance.height = 400; valance.alt = '';
  valance.decoding = 'async'; valance.hidden = true;
  stage.append(canvas, valance);
  hero.prepend(stage);
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) { stage.remove(); return; }
  hero.classList.add('upper-curtain-ready');
  const mesh = document.createElement('canvas');
  const meshPaint = mesh.getContext('2d', {alpha:true});
  if (!meshPaint) { stage.remove(); hero.classList.remove('upper-curtain-ready'); return; }
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { const p = clamp(n); return p*p*(3-2*p); };
  const timing = Object.freeze({start:7700, end:11000});
  let width = 0, height = 0, density = 1, current = 0, progress = 0;
  let begun = false, completed = false, disposed = false, loadedTexture = null;
  let valanceReady = false;
  let committedTexture = null, lastProgress = -1, resizeFrame = 0, paintCount = 0;
  const disposers = [];
  const listen = (node, event, handler, options) => {
    node?.addEventListener(event, handler, options);
    disposers.push(() => node?.removeEventListener(event, handler, options));
  };

  function fallbackTexture() {
    const cloth = document.createElement('canvas');
    cloth.width = 256; cloth.height = 512;
    const paint = cloth.getContext('2d');
    if (!paint) return null;
    for (let x=0; x<256; x+=32) {
      const fold = paint.createLinearGradient(x,0,x+32,0);
      fold.addColorStop(0,'#c8c0ad'); fold.addColorStop(.15,'#e0d8c7');
      fold.addColorStop(.42,'#f8f3e5'); fold.addColorStop(.65,'#eee6d4');
      fold.addColorStop(.88,'#d7ceba'); fold.addColorStop(1,'#c8c0ad');
      paint.fillStyle=fold; paint.fillRect(x,0,32,512);
    }
    paint.fillStyle='#ffffff22';
    for(let y=1; y<512; y+=3) paint.fillRect(0,y,256,.5);
    return cloth;
  }
  const fallback = fallbackTexture();

  // The top stays attached. Each lower hem bows into a soft waist before its
  // little tail fans outward. Cloth is compressed rather than translated away.
  function edgeWidth(y, p) {
    const t = clamp(y / height), waist = .65 - .05*p;
    const tailWidth = Math.min(width*.08, width<540 ? 29 : 44) / width;
    let final;
    if (t <= .12) final = .24 - .008*ease(t/.12);
    else if (t <= waist) final = .232 - .214*ease((t-.12)/(waist-.12));
    else final = .018 + (tailWidth-.018)*ease((t-waist)/(.91-waist));
    // A slight mid-draw fullness avoids a flat shrinking wedge.
    const fullness = .023*Math.sin(Math.PI*p)*Math.sin(Math.PI*t);
    return width*(.5+(final-.5)*p+fullness);
  }

  function outline(p) {
    const points = [], closedBottom = height-3;
    const innerBottom = closedBottom+(height*.91-closedBottom)*p;
    const outerBottom = closedBottom+(height*.975-closedBottom)*p;
    for(let row=0; row<=64; row++) {
      const y=innerBottom*row/64;
      points.push({x:edgeWidth(y,p),y});
    }
    const tail=points[points.length-1];
    const a={x:tail.x*.8,y:outerBottom}, b={x:tail.x*.24,y:outerBottom+height*.004*p};
    for(let i=1;i<=24;i++) {
      const t=i/24,k=1-t;
      points.push({x:k*k*k*tail.x+3*k*k*t*a.x+3*k*t*t*b.x,
        y:k*k*k*tail.y+3*k*k*t*a.y+3*k*t*t*b.y+t*t*t*outerBottom});
    }
    return points;
  }

  function hem(points, right) {
    const radius = Math.max(1.1, Math.min(1.9,width/260));
    ctx.save();
    if(right){ctx.translate(width,0);ctx.scale(-1,1);}
    ctx.strokeStyle='#95866b50';ctx.lineWidth=1.1;
    ctx.shadowColor='#7c6c5233';ctx.shadowBlur=3;ctx.shadowOffsetX=1;
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
    ctx.shadowBlur=0;ctx.shadowOffsetX=0;
    // Continuous pearl edging belongs to the actual cloth silhouette.
    let remaining=0;
    const spacing=radius*3.4;
    for(let i=1;i<points.length;i++) {
      const a=points[i-1],b=points[i],length=Math.hypot(b.x-a.x,b.y-a.y);
      let along=remaining;
      while(along<=length) {
        const t=length?along/length:0,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
        ctx.fillStyle='#bbae9066';ctx.beginPath();ctx.arc(x+.3,y+.5,radius,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#f8f2df';ctx.beginPath();ctx.arc(x-.2,y-.2,radius*.78,0,Math.PI*2);ctx.fill();
        along+=spacing;
      }
      remaining=along-length;
    }
    ctx.restore();
  }

  function render(force=false) {
    if(disposed||!width||!height||(!force&&Math.abs(lastProgress-progress)<.0001))return;
    lastProgress=progress;paintCount++;
    const source=(begun?committedTexture:loadedTexture)||fallback;
    if(!source)return;
    const sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;
    // Fine weave needs full sampling only when the cloth is still. During the
    // gather, three-pixel bands keep the continuous hem while reducing texture
    // raster calls by two thirds; the settled frame restores one-pixel detail.
    const moving=progress>0&&progress<1;
    const edge=outline(progress),rows=Math.ceil(height/(moving?3:1));
    meshPaint.setTransform(1,0,0,1,0,0);meshPaint.clearRect(0,0,mesh.width,mesh.height);
    meshPaint.save();meshPaint.beginPath();meshPaint.moveTo(0,0);
    edge.forEach(p=>meshPaint.lineTo(p.x,p.y));meshPaint.closePath();meshPaint.clip();
    const step=height/rows;
    for(let row=0;row<rows;row++) {
      const y=row*step;
      // Extend to the band's widest edge so the exact curved clip, rather than
      // the strip subdivisions, defines its silhouette with no transparent seams.
      const bandWidth=Math.max(edgeWidth(y,progress),edgeWidth(y+step,progress));
      meshPaint.drawImage(source,0,row*sh/rows,sw,sh/rows,0,y,bandWidth,step+.25);
    }
    meshPaint.restore();
    ctx.setTransform(density,0,0,density,0,0);ctx.clearRect(0,0,width,height);
    ctx.drawImage(mesh,0,0,width/2,height);
    ctx.save();ctx.translate(width,0);ctx.scale(-1,1);ctx.drawImage(mesh,0,0,width/2,height);ctx.restore();
    hem(edge,false);hem(edge,true);
  }

  function resize() {
    resizeFrame=0;
    if(disposed)return;
    const nextWidth=hero.clientWidth;
    const sceneHeight=parseFloat(getComputedStyle(hero).getPropertyValue('--scene-height'))||innerHeight;
    const nextHeight=Math.min(Math.max(260,sceneHeight*.56),nextWidth*1.35);
    // The invitation can now use a tablet/desktop canvas. Bound backing-store
    // work instead of scaling every extra CSS pixel by an unconditional 2x DPR.
    const pixelBudget=1600000;
    const nextDensity=Math.min(devicePixelRatio||1,navigator.connection?.saveData?1:2,
      Math.sqrt(pixelBudget/Math.max(1,nextWidth*nextHeight)));
    if(!nextWidth||!nextHeight)return;
    if(width===nextWidth&&height===nextHeight&&density===nextDensity)return;
    width=nextWidth;height=nextHeight;density=nextDensity;
    stage.style.height=`${height}px`;stage.style.setProperty('--curtain-width',`${width}px`);
    canvas.width=Math.round(width*density);canvas.height=Math.round(height*density);
    mesh.width=Math.ceil(width/2);mesh.height=Math.ceil(height);
    render(true);
  }
  function scheduleResize(){if(!disposed&&!resizeFrame)resizeFrame=requestAnimationFrame(resize);}
  function begin(){if(disposed||begun)return;begun=true;committedTexture=loadedTexture||fallback;render(true);}
  function paint(time){
    if(disposed)return;
    current=Number(time)||0;
    progress=completed?1:ease((current-timing.start)/(timing.end-timing.start));
    render();
  }
  function finish(){if(disposed)return;completed=true;current=Math.max(current,timing.end);progress=1;stage.classList.add('is-gathered');render(true);}
  valance.decode().then(()=>{if(disposed)return;valanceReady=true;if(!begun)valance.hidden=false;}).catch(()=>{});
  const texture = new Image();texture.decoding='async';
  texture.src=new URL('assets/curtain-cotton.webp',baseURL).href;
  texture.decode().then(()=>{
    if(disposed)return;loadedTexture=texture;
    // During a visit, retain the material chosen at activation. A slow decode
    // never replaces the moving cloth or flashes at its final resting pose.
    if(!begun)render(true);
  }).catch(()=>{});
  listen(valance,'error',()=>{valance.hidden=true;});
  listen(hero,'woven:opened',finish);
  listen(window,'resize',scheduleResize,{passive:true});
  listen(window.visualViewport,'resize',scheduleResize,{passive:true});
  const sizeObserver='ResizeObserver'in window?new ResizeObserver(scheduleResize):null;
  sizeObserver?.observe(hero);
  const stateObserver=new MutationObserver(()=>{
    if(!completed&&hero.classList.contains('opening-finished'))finish();
  });
  stateObserver.observe(hero,{attributes:true,attributeFilter:['class']});
  resize();
  window.WovenCurtain=Object.freeze({paint,begin,finish,timing,getSnapshot:()=>({
    begun,completed,current,progress,width,height,density,paintCount,
    textureLoaded:Boolean(loadedTexture),valanceVisible:!valance.hidden,valanceReady,committedOriginal:committedTexture===loadedTexture&&Boolean(loadedTexture),
    canvasWidth:canvas.width,canvasHeight:canvas.height
  }),destroy:()=>{
    if(disposed)return;disposed=true;cancelAnimationFrame(resizeFrame);
    sizeObserver?.disconnect();stateObserver.disconnect();disposers.forEach(fn=>fn());
    stage.remove();hero.classList.remove('upper-curtain-ready');
  }});
  if(hero.classList.contains('opening-finished'))finish();
})();
