// The roller is projected from photographs of the same cloth it is unspooling.
// All lengths in the model are CSS pixels; the output buffers own their density.
const clamp = (n, low = 0, high = 1) => Math.max(low, Math.min(high, n));
const ease = n => { const x = clamp(n); return x*x*(3-2*x); };
const PI = Math.PI;

function newCanvas(w = 1, h = 1) {
  const el = document.createElement('canvas');
  el.width = Math.max(1, Math.round(w));
  el.height = Math.max(1, Math.round(h));
  return el;
}
function cropToFrame(ctx, image, w, h, posY) {
  const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
  if (!iw || !ih) return;
  const zoom = Math.max(w / iw, h / ih);
  const sw = w / zoom, sh = h / zoom;
  // The preview and the roller sample the same focal point after a crop.
  const [x,y] = getComputedStyle(image).objectPosition.split(' ').map(value => parseFloat(value)/100);
  ctx.drawImage(image, (iw - sw) * (Number.isFinite(x)?x:.5), (ih - sh) * (Number.isFinite(y)?y:posY), sw, sh, 0, 0, w, h);
}
function mirrorRepeat(v, size) {
  const period = size * 2;
  const point = ((v % period) + period) % period;
  return point > size ? period - point : point;
}

export function createRoller(canvas, {cover, portrait, positionY = .5, coverPositionY = .5}) {
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) throw new Error('Canvas unavailable');
  const bed = newCanvas(), cloth = newCanvas(), drumSkin = newCanvas();
  const bedCtx = bed.getContext('2d'), clothCtx = cloth.getContext('2d');
  const skinCtx = drumSkin.getContext('2d');
  let geometryKey = '', lastP = -1, bandAtRest = .12;
  let lastResult = {centerEdge:0, edge:0};

  function releaseCloth() {
    for (const buffer of [bed, cloth, drumSkin]) buffer.width = buffer.height = 1;
    geometryKey = '';
    lastP = -1;
  }

  function prepare(width, height, dpr, unrolled) {
    // Once the roller is out of view only the underlying portrait is visible.
    // Drop the two full-frame copies and drum. A rewind rebuilds these
    // from the current image crops just before the cloth comes back in.
    if (unrolled) {
      const key = 'open|' + width + '|' + height + '|' + dpr;
      if (geometryKey !== key) {
        releaseCloth();
        canvas.width = Math.max(1,Math.round(width*dpr));
        canvas.height = Math.max(1,Math.round(height*dpr));
        geometryKey = key;
      }
      return;
    }
    // Width and height alone do not identify art-directed <picture> sources.
    const key = [width,height,dpr,cover.currentSrc || cover.src,
      portrait.currentSrc || portrait.src,cover.naturalWidth,portrait.naturalWidth,
      cover.style.objectPosition,portrait.style.objectPosition].join('|');
    if (key === geometryKey) return;
    geometryKey = key;
    lastP = -1;
    const w = Math.max(1,Math.round(width*dpr)), h = Math.max(1,Math.round(height*dpr));
    canvas.width = bed.width = cloth.width = w;
    canvas.height = bed.height = cloth.height = h;
    cropToFrame(bedCtx,cover,w,h,coverPositionY);
    cropToFrame(clothCtx,portrait,w,h,positionY);
    // Pick a real stitched row for the first turn. The sample ignores very
    // outer corners and is taken once on resize, not on the animation loop.
    const test = newCanvas(48,64), inspect = test.getContext('2d',{willReadFrequently:true});
    inspect.drawImage(bed,0,0,48,64);
    let px;
    try { px = inspect.getImageData(0,0,48,64).data; }
    catch (error) {
      // A remote upload can be drawn but may forbid reading pixels. Pick
      // a fixed first turn instead of looking for its warmest stitched row.
      if (error.name !== 'SecurityError') throw error;
      bandAtRest = .12;
      return;
    }
    let best = -Infinity;
    for (let y=2;y<28;y++) {
      let strength = 0;
      for (let x=5;x<43;x++) {
        const n = (y*48+x)*4;
        const warm = Math.max(0,px[n]-.55*px[n+1]-.45*px[n+2]);
        strength += Math.min(120,warm) + Math.abs(px[n]-px[n-4])*.13;
      }
      if (strength > best) { best = strength;bandAtRest=(y+.5)/64; }
    }
  }

  // Map equal projected heights to unequal lengths of real textile around
  // the circumference. Near the grazing edges the weave becomes foreshortened.
  function wrapCylinder(radius, materialY, height, sy) {
    const bw = canvas.width, bh = Math.max(8,Math.ceil(radius*2*sy));
    if (drumSkin.width!==bw) drumSkin.width=bw;
    if (drumSkin.height!==bh) drumSkin.height=bh;
    const rows = Math.min(bh,112);
    for (let i=0;i<rows;i++) {
      const y0=Math.round(i*bh/rows),y1=Math.round((i+1)*bh/rows);
      if (y1===y0) continue;
      const a = Math.asin(2*y0/bh-1), b = Math.asin(2*y1/bh-1);
      const halfArc=(b-a)*radius*.5;
      const mid=mirrorRepeat(materialY+radius*(a+b)*.5,height);
      const srcY=clamp((mid-halfArc)*sy,0,bed.height-1);
      const srcH=Math.max(.15,Math.min(bed.height-srcY,2*halfArc*sy));
      skinCtx.drawImage(bed,0,srcY,bed.width,srcH,0,y0,bw,y1-y0);
    }
    const light=skinCtx.createLinearGradient(0,0,0,bh);
    light.addColorStop(0,'rgba(11,20,17,.51)');
    light.addColorStop(.055,'rgba(19,30,24,.26)');
    light.addColorStop(.19,'rgba(255,232,176,.10)');
    light.addColorStop(.32,'rgba(255,236,197,.22)');
    light.addColorStop(.47,'rgba(250,225,162,.06)');
    light.addColorStop(.54,'rgba(27,31,23,.04)');
    light.addColorStop(.75,'rgba(12,24,20,.29)');
    light.addColorStop(.94,'rgba(7,18,16,.66)');
    light.addColorStop(1,'rgba(37,36,24,.55)');
    skinCtx.fillStyle=light;skinCtx.fillRect(0,0,bw,bh);
  }

  function render({progress=0,width,height,dpr=1,reduced=false}) {
    if (!width||!height||!ctx) return lastResult;
    const p=clamp(progress);
    const density=Math.min(2, Math.max(1,dpr), Math.sqrt(1850000/(width*height)));
    prepare(width,height,density,p===1);
    if (p===lastP) return lastResult;
    lastP=p;
    const sx=canvas.width/width,sy=canvas.height/height;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(sx,0,0,sy,0,0);
    const outer=clamp(Math.min(width*.103,height*.078),17,68), core=Math.max(5.5,outer*.16);
    // The amount of textile remaining is proportional to the cross-sectional
    // area of the roll, not to its radius.
    const radius=Math.sqrt(core*core+(outer*outer-core*core)*(1-p));
    const start=height*.452,travel=height-start+core*3+8;
    const axis=start+travel*p;
    const tension=reduced?0:Math.sin(PI*p);
    const bow=x=>Math.sin(x*PI)*radius*(.089+.055*tension)
      +radius*.034*Math.sin(x*PI*2+.65+p*2)*tension
      +radius*.035*(x-.5);
    const depth=x=>radius*(.966+.032*Math.sin(x*PI)+.012*Math.cos(PI*(2*x+p)));
    const top=x=>axis+bow(x)-depth(x);
    const bottom=x=>axis+bow(x)+depth(x);
    const centerEdge=bottom(.5);
    lastResult={centerEdge,edge:centerEdge};
    if (p>=1||top(.5)>height+2) return lastResult;

    const segments=clamp(Math.ceil(width/32),18,74);
    function along(at, reverse = false, move = false) {
      for (let i=0;i<=segments;i++){
        const u=reverse?1-i/segments:i/segments;
        if (i===0&&move)ctx.moveTo(u*width,at(u));else ctx.lineTo(u*width,at(u));
      }
    }
    function strip(near,far,fill) {
      ctx.beginPath();along(near,false,true);along(far,true);ctx.closePath();
      ctx.fillStyle=fill;ctx.fill();
    }
    // The bed below the beam is a stationary piece of cloth. Its embroidery
    // never slides against the moving cast shadow.
    ctx.save();ctx.beginPath();along(x=>axis+bow(x),false,true);
    ctx.lineTo(width,height+1);ctx.lineTo(0,height+1);ctx.closePath();ctx.clip();
    ctx.drawImage(bed,0,0,width,height);ctx.restore();

    // The first turn retains a short outer lap. On release it is taken off the
    // top of the hanging, revealing the stationary face between the two hems.
    const drawUp=ease(p/.48);
    const wrapLift=(start+outer*.44)*drawUp;
    const hem=x=>start+outer*.13-wrapLift+
      Math.sin(PI*drawUp)*outer*(.18*Math.sin(x*PI*1.75-.7)+.05*Math.sin(6*x+2));
    if(hem(.5)>-outer*.4){
      const lapLight=ctx.createLinearGradient(0,hem(.5)-2,0,hem(.5)+outer*.42);
      lapLight.addColorStop(0,'rgba(15,29,24,.28)');lapLight.addColorStop(.50,'rgba(15,29,24,.08)');lapLight.addColorStop(1,'rgba(15,29,24,0)');
      strip(hem,x=>hem(x)+outer*.48,lapLight);
      ctx.save();ctx.beginPath();ctx.moveTo(0,-1);ctx.lineTo(width,-1);
      along(hem,true);ctx.closePath();ctx.clip();
      ctx.drawImage(bed,0,-wrapLift,width,height);ctx.restore();
      if(p>.009) {
        ctx.beginPath();along(hem,false,true);
        ctx.lineWidth=.9;ctx.strokeStyle='rgba(241,201,126,.46)';ctx.stroke();
      }
    }

    // Two shallow compression folds travel directly above the roller. They
    // displace only the textile immediately at the tangent point.
    if(p>.01&&tension>.01){
      const foldColumns=Math.min(segments,16),step=width/foldColumns;
      for(let i=0;i<foldColumns;i++){
        const x=(i+.5)/foldColumns,at=i*step,r=depth(x),edge=top(x);
        const count=7,band=r*.57*tension;
        for(let n=0;n<count;n++){
          const q=(n+.5)/count;
          const y=edge-band+band*n/count;
          if(y<0||y>=height)continue;
          const from=y+band*.13*Math.sin(q*PI*2)*Math.sin(q*PI);
          if(from<0||from+band/count>height)continue;
          ctx.drawImage(cloth,at*sx,from*sy,step*sx,(band/count)*sy,
            at,y,step+.1,band/count+.22);
        }
      }
      const crease=ctx.createLinearGradient(0,top(.5)-radius*.54*tension,0,top(.5));
      crease.addColorStop(0,'rgba(18,30,22,0)');crease.addColorStop(.35,'rgba(16,29,21,.055)');
      crease.addColorStop(.59,'rgba(254,231,188,.10)');crease.addColorStop(1,'rgba(14,28,22,.16)');
      strip(x=>top(x)-radius*.54*tension,top,crease);
    }
    const shade=ctx.createLinearGradient(0,bottom(.5)-radius*.13,0,bottom(.5)+radius*.95);
    shade.addColorStop(0,'rgba(11,22,17,.55)');shade.addColorStop(.22,'rgba(14,23,18,.37)');
    shade.addColorStop(.50,'rgba(16,25,18,.18)');shade.addColorStop(1,'rgba(16,25,18,0)');
    strip(x=>bottom(x)-radius*.14,x=>bottom(x)+radius*1.15,shade);

    wrapCylinder(radius,height*bandAtRest-travel*p,height,sy);
    // Each vertical strip follows the weighted axis. Registered photographic
    // detail runs continuously across its width.
    for(let i=0;i<segments;i++){
      const x0=Math.round(i*canvas.width/segments),x1=Math.round((i+1)*canvas.width/segments);
      const x=(i+.5)/segments;
      ctx.drawImage(drumSkin,x0,0,x1-x0,drumSkin.height,
        x0/sx,top(x),(x1-x0)/sx+.15,depth(x)*2+.2);
    }
    ctx.beginPath();along(top,false,true);ctx.lineWidth=.78;
    ctx.strokeStyle='rgba(255,223,161,.41)';ctx.stroke();
    ctx.beginPath();along(bottom,false,true);ctx.lineWidth=1;
    ctx.strokeStyle='rgba(38,36,23,.58)';ctx.stroke();
    return lastResult;
  }
  return {render, dispose:releaseCloth};
}
