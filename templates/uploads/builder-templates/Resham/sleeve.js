/* Clear polythene. The flat part refracts the still textile; the lifted part
   carries only its own creases, and rolls over a moving, slightly bowed axis. */
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
// The open edge of each lap starts at the centre seal. A little bias toward
// its top corner makes the plastic lift progressively along that edge.
const nx = Math.cos(.36), ny = -Math.sin(.36), tx = -ny, ty = nx;
const turn = 2.48;

function buffer(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(w));
  canvas.height = Math.max(1, Math.ceil(h));
  return canvas;
}
function ready(image) {
  return !!image && (image.naturalWidth || image.width || 0) > 0 &&
    (image.naturalHeight || image.height || 0) > 0 && image.complete !== false;
}
// The two leaves reuse the original 620 x 930 crease map. Preparing it once
// as a lossless texture avoids two full pixel reads on each guest's phone.
function makeSurface(w, h, scale, photoTexture, flowers, mirrored) {
  const surface = buffer(w*scale,h*scale), g = surface.getContext('2d');
  g.scale(scale,scale);
  const light = g.createLinearGradient(0,h*.86,w,h*.13);
  light.addColorStop(0,'rgba(209,223,229,.055)');
  light.addColorStop(.29,'rgba(229,236,236,.032)');
  light.addColorStop(.59,'rgba(253,252,245,.10)');
  light.addColorStop(.82,'rgba(224,236,239,.045)');
  light.addColorStop(1,'rgba(248,249,242,.095)');
  g.fillStyle=light;g.fillRect(0,0,w,h);
  if(photoTexture) g.drawImage(photoTexture,0,0,w,h);
  if(ready(flowers)){
    // These thread appliqués are attached to the clear wrapper. They are sampled
    // again on the turning surface, so their folds follow the actual polythene.
    const top=Math.min(w*(mirrored?.76:.94),h*(mirrored?.30:.37));
    const sprigHeight=top*flowers.naturalHeight/flowers.naturalWidth;
    g.save();
    g.globalAlpha=.97;
    g.drawImage(flowers,-top*.045,-sprigHeight*.05,top,sprigHeight);
    const lower=top*(mirrored?.79:.56);
    g.translate(-lower*.06,h+lower*.06);g.scale(1,-1);
    g.drawImage(flowers,0,0,lower,lower*flowers.naturalHeight/flowers.naturalWidth);
    g.restore();
  }
  // Fine pressure marks terminate in the sheet; they do not run across the whole picture.
  const ridges=[
    [.998,.018,.92,.074,.906,.116,.825,.162],[.994,.024,.931,.081,.913,.113,.904,.159],
    [.996,.987,.929,.923,.93,.86,.853,.794],[.01,.967,.085,.922,.092,.85,.165,.812],
    [.005,.075,.054,.099,.078,.131,.107,.128],[.94,.017,.92,.034,.894,.046,.88,.086]
  ];
  for (let i=0;i<ridges.length;i++) {
    const [a,b,c,e,f,j,k,m]=ridges[i], spec=g.createLinearGradient(a*w,b*h,k*w,m*h);
    spec.addColorStop(0,'rgba(255,255,251,.02)');spec.addColorStop(.32,'rgba(255,255,251,.56)');spec.addColorStop(1,'rgba(255,255,251,0)');
    g.beginPath();g.moveTo(a*w,b*h);g.bezierCurveTo(c*w,e*h,f*w,j*h,k*w,m*h);
    g.lineWidth=Math.max(.75,w*.0035);g.strokeStyle=spec;g.stroke();
  }
  const seam=Math.max(1,w*.006);
  g.strokeStyle='rgba(245,249,247,.47)';g.lineWidth=Math.max(.75,seam*.49);
  // A heat-sealed lip at the join catches light. The sleeve continues beyond
  // the screen on the other three sides.
  g.beginPath();g.moveTo(w-seam*.55,0);g.lineTo(w-seam*.55,h);g.stroke();
  g.strokeStyle='rgba(102,109,108,.16)';
  g.beginPath();g.moveTo(w-seam*1.7,0);g.lineTo(w-seam*1.7,h);g.stroke();
  g.setLineDash([seam*.55,seam*.72]);g.strokeStyle='rgba(255,250,240,.65)';
  g.beginPath();g.moveTo(seam,h-seam*1.9);g.lineTo(w-seam,h-seam*1.9);g.stroke();
  return surface;
}

function flatPlate(w,h,scale,surface,image,whole,mirrored) {
  const sheet=buffer(w*scale,h*scale),g=sheet.getContext('2d');
  g.scale(scale,scale);
  if(ready(image)) {
    // Scattering from the small air gap suppresses fine embroidery until opened.
    const low=buffer(Math.max(25,Math.round(w*.068)),Math.max(35,Math.round(h*.068)));
    const tiny=low.getContext('2d');tiny.imageSmoothingQuality='high';
    const iw=image.naturalWidth,ih=image.naturalHeight,ratio=Math.max(whole/iw,h/ih);
    const [x,y]=getComputedStyle(image).objectPosition.split(' ').map(parseFloat);
    const sx=(iw-whole/ratio)*(Number.isFinite(x)?x/100:.5)+(mirrored?(whole-w)/ratio:0);
    const sy=(ih-h/ratio)*(Number.isFinite(y)?y/100:.5);
    if(mirrored){tiny.translate(low.width,0);tiny.scale(-1,1);}
    tiny.drawImage(image,sx,sy,w/ratio,h/ratio,0,0,low.width,low.height);
    g.imageSmoothingQuality='high';
    g.drawImage(low,0,0,w,h);
    g.fillStyle='rgba(222,231,232,.16)';g.fillRect(0,0,w,h);
  } else {
    g.fillStyle='rgba(231,225,209,.39)';g.fillRect(0,0,w,h);
  }
  g.drawImage(surface,0,0,w,h);
  return sheet;
}

function polygon(c,points) {
  if(!points.length)return;
  c.beginPath();c.moveTo(points[0].x,points[0].y);
  for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
  c.closePath();
}

// Each triangle samples its part of the original plastic, stretching reflected
// creases as the returned lip approaches grazing incidence.
function textureTriangle(c,surface,a,b,d) {
  if(a.x<0&&b.x<0&&d.x<0 || a.y<0&&b.y<0&&d.y<0)return;
  const u1=b.u-a.u,v1=b.v-a.v,u2=d.u-a.u,v2=d.v-a.v;
  const det=u1*v2-u2*v1;
  if(Math.abs(det)<.10)return;
  const x1=b.x-a.x,y1=b.y-a.y,x2=d.x-a.x,y2=d.y-a.y;
  if(Math.abs(x1*y2-x2*y1)<.07)return;
  const ma=(x1*v2-x2*v1)/det,mb=(y1*v2-y2*v1)/det,mc=(x2*u1-x1*u2)/det,md=(y2*u1-y1*u2)/det;
  const left=Math.max(0,Math.floor(Math.min(a.u,b.u,d.u))-1),top=Math.max(0,Math.floor(Math.min(a.v,b.v,d.v))-1);
  const right=Math.min(surface.width,Math.ceil(Math.max(a.u,b.u,d.u))+1),bottom=Math.min(surface.height,Math.ceil(Math.max(a.v,b.v,d.v))+1);
  if(right<=left||bottom<=top)return;
  c.save();polygon(c,[a,b,d]);c.clip();
  c.transform(ma,mb,mc,md,a.x-ma*a.u-mc*a.v,a.y-mb*a.u-md*a.v);
  c.drawImage(surface,left,top,right-left,bottom-top,left,top,right-left,bottom-top);
  c.restore();
}

function createLeaf(canvas, filmImage, artworkImage, flowers, mirrored) {
  const c = canvas.getContext('2d',{alpha:true});
  let w=0,h=0,whole=0,scale=1,surface=null,plate=null,lastP=-1,lastTick=-1000;
  const point=(q,t)=>({x:w/2+nx*q+tx*t,y:h/2+ny*q+ty*t});
  function rebuild() {
    if(!c||!w||!h)return;
    surface=makeSurface(w,h,scale,filmImage,flowers,mirrored);
    plate=flatPlate(w,h,scale,surface,artworkImage,whole,mirrored);
    lastP=-1;
  }


  function resize(width,height,dpr=1,fullWidth=width) {
    const density=Math.min(dpr,1.65,1180/Math.max(1,width,height));
    if(width===w && height===h && scale===density && whole===fullWidth)return;
    w=width;h=height;scale=density;whole=fullWidth;
    canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
    rebuild();
  }
  function glint(seconds) {
    const center=w*(.5+.24*Math.sin(seconds*.47+.7)),glow=c.createLinearGradient(center-w*.50,h*.49,center+w*.5,h*.16);
    glow.addColorStop(0,'rgba(255,255,248,0)');glow.addColorStop(.39,'rgba(255,255,248,0)');
    glow.addColorStop(.50,'rgba(255,255,248,.095)');glow.addColorStop(.61,'rgba(255,255,248,0)');glow.addColorStop(1,'rgba(255,255,248,0)');
    c.fillStyle=glow;c.fillRect(0,0,w,h);
  }
  function draw(progress,seconds=0) {
    if(!c||!plate||w<1||h<1)return;
    const p=clamp(progress);
    if(p===lastP && (p===1 || Math.abs(seconds-lastTick)<1/23))return;
    lastP=p;lastTick=seconds;c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h);
    if(p>=1)return;
    if(p<=.0001){c.drawImage(plate,0,0,w,h);glint(seconds);return;}
    const qMax=(w*nx-h*ny)/2,tMax=(w*tx+h*ty)/2,short=Math.min(w,h);
    const lifted=Math.sin(Math.PI*p);
    const radius=short*(.039+.055*lifted);
    const base=qMax+1-(2*qMax+radius*2.6+short*.075)*p;
    const bow=short*.077*lifted;
    const front=t=>base+bow*(Math.sin(t/tMax*4.8+.6+p*3.3)+.41*Math.sin(t/tMax*9.1-p*2.3)+.09*Math.sin(t/tMax*17.2+p*5.1));
    const frontLine=[];
    for(let row=0;row<=30;row++){const t=-tMax+2*tMax*row/30;frontLine.push(point(front(t),t));}
    c.save();polygon(c,[point(-qMax-3,-tMax),...frontLine,point(-qMax-3,tMax)]);c.clip();
    c.drawImage(plate,0,0,w,h);glint(seconds);
    // As the corner is tensioned, air pockets flatten. Transmit the live, stationary
    // embroidery through this broader band, then put back the glints in the clear film.
    const tight=clamp(p/.21),lo=point(base-short*1.02,0),hi=point(base+short*.03,0);
    const contact=c.createLinearGradient(lo.x,lo.y,hi.x,hi.y);
    contact.addColorStop(0,'rgba(0,0,0,'+(.09*tight)+')');
    contact.addColorStop(.30,'rgba(0,0,0,'+(.29*tight)+')');
    contact.addColorStop(.70,'rgba(0,0,0,'+(.72*tight)+')');
    contact.addColorStop(1,'rgba(0,0,0,'+(.86*tight)+')');
    c.globalCompositeOperation='destination-out';c.fillStyle=contact;c.fillRect(0,0,w,h);
    c.globalCompositeOperation='source-over';c.globalAlpha=tight*.4;c.drawImage(surface,0,0,w,h);c.restore();

    // A reflected sheet has a different normal on each successive portion of
    // the curl. Only the ranges physically inside the rectangular sleeve exist.
    const ts=[-tMax,tMax,-w*.5*tx+h*.5*ty,w*.5*tx-h*.5*ty];
    for(let n=1;n<36;n++)ts.push(-tMax+2*tMax*n/36);
    ts.sort((a,b)=>a-b);
    function interval(t){
      return [Math.max((-w*.5-tx*t)/nx,(h*.5-ty*t)/ny),Math.min((w*.5-tx*t)/nx,(-h*.5-ty*t)/ny)];
    }
    const span=t=>interval(t)[1]-front(t);
    for(const [a,b] of ts.slice(1).map((v,i)=>[ts[i],v])){
      if((span(a)>0)===(span(b)>0))continue;
      let lo=a,hi=b;
      for(let n=0;n<10;n++){const mid=(lo+hi)/2;if((span(lo)>0)===(span(mid)>0))lo=mid;else hi=mid;}
      ts.push((lo+hi)/2);
    }
    ts.sort((a,b)=>a-b);
    const arcSteps=13,bands=arcSteps+3;
    const rows=[];
    for(const t of ts) {
      const edge=front(t),[q0,q1]=interval(t);
      if(q1<edge-.2)continue;
      const phase=t/tMax;
      const localTurn=turn+.29*Math.sin(phase*4.7-p*3.5)+.13*Math.sin(phase*9.1+p*5.0);
      const ra=radius*(1+.26*Math.sin(phase*4.2+p*4.8)+.10*Math.sin(phase*9.7-p*3.1)),maxArc=localTurn*ra;
      const row=[];
      for(let i=0;i<=bands;i++) {
        const d=i<=arcSteps ? maxArc*i/arcSteps : maxArc+(Math.max(q1-edge,maxArc)-maxArc)*(i-arcSteps)/(bands-arcSteps);
        const distance=Math.max(0,clamp(d,Math.max(q0-edge,0),Math.max(q1-edge,0)));
        const angle=Math.min(distance/ra,localTurn),tail=Math.max(0,distance-maxArc);
        const rise=ra*(1-Math.cos(angle))+tail*Math.sin(angle);
        const twist=Math.sin(phase*6.2+p*4.1+tail/short*2.6);
        const newQ=edge+ra*Math.sin(angle)+tail*Math.cos(angle)-rise*.18+tail*.085*twist;
        const newT=t+rise*(.15+.092*Math.sin(phase*4.7+p*5));
        const to=point(newQ,newT),source=point(edge+distance,t);
        row.push({...to,u:source.x*surface.width/w,v:source.y*surface.height/h,angle,phase});
      }
      rows.push(row);
    }
    if(rows.length<2)return;
    // Soft occlusion immediately under the turned edge. At the first corner
    // it is only a few millimetres long, never a diagonal stripe across the gift.
    c.save();c.beginPath();c.moveTo(rows[0][0].x,rows[0][0].y);
    for(const row of rows.slice(1))c.lineTo(row[0].x,row[0].y);
    c.lineWidth=Math.max(1,radius*.32);c.lineCap='round';c.strokeStyle='rgba(58,60,56,.085)';
    c.shadowColor='rgba(54,59,54,.25)';c.shadowBlur=radius*.53*scale;c.shadowOffsetX=-radius*.15*scale;c.shadowOffsetY=radius*.16*scale;
    c.stroke();c.restore();

    const firstPhase=rows[0][0].phase,lastPhase=rows.at(-1)[0].phase;
    const firstPoint=point(0,firstPhase*tMax),lastPoint=point(0,lastPhase*tMax);
    for(let k=0;k<bands;k++) {
      // The long window reflects continuously across a band. One gradient fills
      // the whole ribbon and avoids internal antialiasing seams between patches.
      const reflection=c.createLinearGradient(firstPoint.x,firstPoint.y,lastPoint.x,lastPoint.y);
      function lightAt(j) {
        const a=rows[j][k],b=rows[j][k+1];
        const normal=(a.angle+b.angle)*.5;
        const corrugation=.22*Math.sin(a.phase*7.3+p*5.4+k*.085)+.12*Math.sin(a.phase*13.7-p*5.6);
        const highlight=Math.exp(-Math.pow((normal+corrugation-1.22)/.24,2));
        const rimGlint=Math.exp(-Math.pow((normal+corrugation-2.59)/.21,2));
        reflection.addColorStop(clamp((a.phase-firstPhase)/Math.max(.0001,lastPhase-firstPhase)),'rgba(238,246,245,'+(.015+.43*highlight+.105*rimGlint).toFixed(3)+')');
      }
      for(let j=0;j<rows.length-1;j+=3)lightAt(j);
      lightAt(rows.length-1);
      const band=rows.map(row=>row[k]).concat(rows.map(row=>row[k+1]).reverse());
      polygon(c,band);c.fillStyle=reflection;c.fill();
    }
    // Use a coarser grid for the low-frequency photograph. Fine geometry is
    // reserved for the silhouette and reflected lines above and below it.
    const sections=[0,3,6,9,11,13,16];
    for(let i=1;i<sections.length;i++) {
      const left=sections[i-1],right=sections[i];
      for(let j=0;j<rows.length-1;j+=2){
        const next=Math.min(j+2,rows.length-1);
        const a=rows[j][left],b=rows[j][right],z=rows[next][right],e=rows[next][left];
        textureTriangle(c,surface,a,b,z);textureTriangle(c,surface,a,z,e);
      }
    }
    // Small optical caustics follow the curved ridge, with gaps where that part
    // no longer reflects the window. A thin, cooler line flanks each highlight.
    function ridge(row,index){
      index=clamp(index,0,bands);const a=row[Math.floor(index)],b=row[Math.ceil(index)],m=index%1;
      return {x:a.x+(b.x-a.x)*m,y:a.y+(b.y-a.y)*m};
    }
    c.lineCap='round';
    for(let j=1;j<rows.length;j++) {
      const last=rows[j-1],next=rows[j],phase=next[0].phase;
      for(const [origin,frequency,strength] of [[5.3,6.2,.84],[8.8,8.7,.52],[15.4,5.2,.48]]) {
        const drift=x=>origin+.73*Math.sin(x*frequency+p*4.4)+.32*Math.sin(x*10.4-p*3.3);
        const a=ridge(last,drift(last[0].phase)),b=ridge(next,drift(phase));
        const shine=clamp(.34+.54*Math.sin(phase*frequency+p*5.3+origin)+.34*Math.sin(phase*13.3-origin),.025,1)*strength;
        c.beginPath();c.moveTo(a.x+.8,a.y+1.2);c.lineTo(b.x+.8,b.y+1.2);
        c.strokeStyle='rgba(63,77,79,'+(.25*shine).toFixed(3)+')';c.lineWidth=Math.max(.75,short*.005);c.stroke();
        c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
        c.strokeStyle='rgba(251,255,252,'+shine.toFixed(3)+')';c.lineWidth=Math.max(.65,short*(.002+.003*shine));c.stroke();
      }
      const a=last[bands],b=next[bands],catchLight=.28+.25*Math.sin(phase*7.5+p*5);
      c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
      c.strokeStyle='rgba(246,251,247,'+catchLight.toFixed(3)+')';c.lineWidth=Math.max(.7,short*.0028);c.stroke();
    }
  }
  function dispose() {
    plate=null;surface=null;
    canvas.width=canvas.height=1;
  }
  return {resize,draw,rebuild,dispose};
}

// The two overlapping laps of one wrapper pull away from the same seam.
// A transmitted, mirrored view of the *right* half is rendered in its local
// coordinate system. It is restored to world coordinates on composition.
export function createSleeve(canvas,film,art,flowers){
  const ctx=canvas.getContext('2d');
  const left=buffer(1,1),right=buffer(1,1);
  const leaves=[createLeaf(left,film,art,flowers,false),createLeaf(right,film,art,flowers,true)];
  let width=0,height=0,cut=0,lastProgress=-1,lastSeconds=-2;
  const invalidate=()=>{lastProgress=-1;};
  function refresh() {
    leaves.forEach(leaf=>leaf.rebuild());
    invalidate();
  }
  function resize(w,h,dpr=1){
    const density=Math.min(dpr,1.65,1500/Math.max(1,w,h));
    width=w;height=h;
    const cw=Math.round(w*density),ch=Math.round(h*density);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
    cut=Math.round(cw*.5);
    const leftWidth=w*cut/cw;
    leaves[0].resize(leftWidth,h,density,w);
    leaves[1].resize(w-leftWidth,h,density,w);
    invalidate();
  }
  function draw(progress,seconds){
    if(!width||!height||!ctx)return;
    if(progress===lastProgress&&(progress===1||Math.abs(seconds-lastSeconds)<.045))return;
    lastProgress=progress;lastSeconds=seconds;
    const cw=canvas.width,ch=canvas.height;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cw,ch);
    if(progress===1)return;
    leaves[0].draw(clamp(progress/.93),seconds);
    leaves[1].draw(clamp((progress-.046)/.954),seconds+.48);
    ctx.drawImage(left,0,0,cut,ch);
    ctx.save();ctx.translate(cw,0);ctx.scale(-1,1);
    ctx.drawImage(right,0,0,cw-cut,ch);ctx.restore();
  }
  return {resize,draw,refresh,dispose(){
    canvas.width=canvas.height=1;
    for(const leaf of leaves)leaf.dispose();
  }};
}
