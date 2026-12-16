/* The bow is registered to a photograph. Its two loops feed their own tails
   before the last turn releases two continuous, falling lengths of silk. */
const unit = t => Math.max(0, Math.min(1, t));
const ease = (a,b,t) => { const q=unit((t-a)/(b-a)); return q*q*(3-2*q); };
const lerp = (a,b,t) => a+(b-a)*t;
const mix = (a,b,t) => a.map((n,i)=>Math.round(lerp(n,b[i],t)));
const surface = (w,h) => {const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;};

function makeSatin(palette) {
  const tile=surface(256,112), ctx=tile.getContext('2d'), data=ctx.createImageData(tile.width,tile.height);
  for(let y=0;y<tile.height;y++)for(let x=0;x<tile.width;x++){
    const s=x/tile.width, v=y/(tile.height-1);
    const crown=Math.pow(Math.max(0,Math.sin(Math.PI*v)),.56);
    const shine=Math.exp(-Math.pow((v-.29-.048*Math.sin(s*6.283))/.14,2));
    const selvage=Math.exp(-Math.pow((v-.032)/.014,2))+.65*Math.exp(-Math.pow((v-.963)/.017,2));
    const fibre=.031*Math.sin((x+2*y)*Math.PI*.5)+.014*Math.cos(y*1.96-x*.48);
    const value=unit(.08+.54*crown+.24*shine+.21*selvage+.038*Math.sin(s*6.283-.8)+fibre);
    const color=value<.54?mix(palette[0],palette[1],value/.54):mix(palette[1],palette[2],(value-.54)/.46);
    const i=(y*tile.width+x)*4;
    data.data[i]=color[0];data.data[i+1]=color[1];data.data[i+2]=color[2];data.data[i+3]=255;
  }
  ctx.putImageData(data,0,0);return tile;
}

// Sample the weave and the stitched selvedges from the right-hand tail of
// the actual photographed bow. A there-and-back traversal makes its ends tile.
function photographedSatin(bitmap) {
  const photo=bitmap.getContext('2d',{willReadFrequently:true});
  const {width:w,height:h}=bitmap, source=photo.getImageData(0,0,w,h).data;
  const tile=makeSatin(extractColors(bitmap)), painter=tile.getContext('2d');
  const grain=painter.getImageData(0,0,tile.width,tile.height);
  for(let x=0;x<tile.width;x++){
    const along=.5-.5*Math.cos(x/tile.width*Math.PI*2);
    const row=Math.round(h*(.515+.291*along)), base=row*w;
    let left=Math.ceil(.49*w),right=w-1;
    while(left<right&&source[(base+left)*4+3]<242)left++;
    while(right>left&&source[(base+right)*4+3]<242)right--;
    if(right-left<12)continue;
    for(let y=0;y<tile.height;y++){
      const v=y/(tile.height-1);
      const idx=(base+Math.round(lerp(left,right,v)))*4;
      const dest=(y*tile.width+x)*4;
      for(let channel=0;channel<3;channel++)
        grain.data[dest+channel]=lerp(source[idx+channel],grain.data[dest+channel],.27);
    }
  }
  painter.putImageData(grain,0,0);return tile;
}

function extractColors(bitmap){
  const ctx=bitmap.getContext('2d'), d=ctx.getImageData(0,0,bitmap.width,bitmap.height).data, colors=[];
  for(let i=0;i<d.length;i+=4*37){
    if(d[i+3]<230)continue;
    const r=d[i],g=d[i+1],b=d[i+2];
    if(r-g<10)continue;
    colors.push([r,g,b]);
  }
  if(colors.length<50)return [[54,21,37],[126,51,75],[204,127,154]];
  colors.sort((a,b)=>(a[0]+1.4*a[1]+.5*a[2])-(b[0]+1.4*b[1]+.5*b[2]));
  return [.09,.45,.87].map(t=>colors[Math.floor(t*(colors.length-1))]);
}

function orientedPatch(layer, start, tip) {
  const dx=tip[0]-start[0],dy=tip[1]-start[1],length=Math.hypot(dx,dy);
  const ex=dx/length, ey=dy/length;
  const src=layer.getContext('2d').getImageData(0,0,layer.width,layer.height);
  let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity;
  for(let y=0;y<src.height;y+=2)for(let x=0;x<src.width;x+=2){
    if(src.data[(y*src.width+x)*4+3]<5)continue;
    const px=x-start[0],py=y-start[1];
    const u=px*ex+py*ey, v=-px*ey+py*ex;
    u0=Math.min(u,u0);u1=Math.max(u,u1);v0=Math.min(v,v0);v1=Math.max(v,v1);
  }
  if(!Number.isFinite(u0))return null;
  u0=Math.floor(u0)-4;v0=Math.floor(v0)-4;
  const atlas=surface(Math.ceil(u1)-u0+5,Math.ceil(v1)-v0+5),ctx=atlas.getContext('2d');
  ctx.setTransform(ex,-ey,ey,ex,-u0-ex*start[0]-ey*start[1],-v0+ey*start[0]-ex*start[1]);
  ctx.drawImage(layer,0,0);
  return {atlas,u0,v0,length,ex,ey,angle:Math.atan2(ey,ex)};
}

function withdrawPatch(ctx,part, mask) {
  const layer=surface(part.width,part.height), c=layer.getContext('2d');
  c.save();c.clip(mask);c.drawImage(part,0,0);c.restore();
  ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fill(mask);ctx.restore();
  return layer;
}

/* Each photographed piece keeps its own attachment point. Atlas columns are
   cross-sections normal to the ribbon, so pulling a tail carries its weave. */
function layPatch(ctx,part,trace,widthScale,amount,quality=26) {
  if(!part||widthScale<.01||amount<=0)return;
  const n=Math.max(10,quality),delta=part.atlas.width/n,h=part.atlas.height;
  function cross(u){
    const p=trace(u),a=trace(u-1.35),b=trace(u+1.35),dx=b[0]-a[0],dy=b[1]-a[1];
    const stride=Math.hypot(dx,dy)||1;
    const nx=-dy/stride*widthScale,ny=dx/stride*widthScale;
    return [[p[0]+nx*part.v0,p[1]+ny*part.v0],[p[0]+nx*(part.v0+h),p[1]+ny*(part.v0+h)]];
  }
  // Neighbouring slices share their edge normals. Each triangle samples the
  // same photograph across its seam, even at the outside of a bending loop.
  function half(t,l,r,ax,ay,bx,by,ox,oy,x) {
    const mx=(t[0]+l[0]+r[0])/3,my=(t[1]+l[1]+r[1])/3;
    ctx.save();ctx.beginPath();
    for(let k=0;k<3;k++){
      const pt=k===0?t:k===1?l:r;
      const px=pt[0]+(pt[0]-mx)*.07,py=pt[1]+(pt[1]-my)*.07;
      if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.clip();
    ctx.transform(ax,ay,bx,by,ox,oy);
    const bleed=Math.min(delta*.35,3);
    const left=Math.max(0,x-bleed),right=Math.min(part.atlas.width,x+delta+bleed);
    ctx.drawImage(part.atlas,left,0,right-left,h,left-x,0,right-left,h);
    ctx.restore();
  }
  ctx.save();ctx.globalAlpha*=amount;
  let a=cross(part.u0);
  for(let i=0;i<n;i++){
    const b=cross(part.u0+(i+1)*delta);
    const [tl,bl]=a,[tr,br]=b, x=i*delta;
    half(tl,tr,bl,(tr[0]-tl[0])/delta,(tr[1]-tl[1])/delta,(bl[0]-tl[0])/h,(bl[1]-tl[1])/h,tl[0],tl[1],x);
    half(br,bl,tr,(br[0]-bl[0])/delta,(br[1]-bl[1])/delta,(br[0]-tr[0])/h,(br[1]-tr[1])/h,bl[0]+tr[0]-br[0],bl[1]+tr[1]-br[1],x);
    a=b;
  }
  ctx.restore();
}

const rigWidth=740;
// Coordinates describe the alpha-trimmed, photographed bow. The part boundaries
// follow the way each fold actually overlaps its neighbour at the central knot.
const center=[.473,.309];
const tailGrip=[.844,.885];
const seam={
  knot:'M400 304 C400 282 408 265 425 250 C445 235 472 220 506 225 Q529 230 541 218 Q558 207 566 223 Q574 237 558 273 Q552 294 536 321 Q528 359 502 393 Q477 410 449 386 Q423 374 399 350 Q392 336 400 304Z',
  right:'M481 290L530 299Q558 325 579 351Q606 382 639 421L1008 452L1010 1010H481Z',
  left:'M-10 402L261 386Q314 370 346 350Q376 327 422 306L489 311L485 1010H-10Z',
  leftLoop:'M-10 -10H482V1010H-10Z'
};
function trimImage(image) {
  const tmp=surface(420,420*image.naturalHeight/image.naturalWidth),ctx=tmp.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,tmp.width,tmp.height);
  const pixels=ctx.getImageData(0,0,tmp.width,tmp.height).data;
  let x0=tmp.width,x1=0,y0=tmp.height,y1=0;
  for(let y=0;y<tmp.height;y++)for(let x=0;x<tmp.width;x++){if(pixels[(y*tmp.width+x)*4+3]>7){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y1,y);}}
  const factorX=image.naturalWidth/tmp.width,factorY=image.naturalHeight/tmp.height;
  const sx=Math.max(0,x0*factorX-1),sy=Math.max(0,y0*factorY-1);
  const sw=(x1+1)*factorX-sx+1,sh=(y1+1)*factorY-sy+1;
  const bitmap=surface(rigWidth,rigWidth*sh/sw);
  const work=bitmap.getContext('2d',{willReadFrequently:true});work.imageSmoothingQuality='high';
  work.drawImage(image,sx,sy,sw,sh,0,0,bitmap.width,bitmap.height);
  return bitmap;
}
function buildRig(image){
  const bitmap=trimImage(image), w=bitmap.width,h=bitmap.height;
  const residue=surface(w,h), ctx=residue.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);
  const fixed=surface(w,h),rest=fixed.getContext('2d');
  rest.drawImage(bitmap,0,0);rest.globalCompositeOperation='destination-out';
  const project=new DOMMatrix().scale(w/1000,h/1000);
  const origin=[center[0]*w,center[1]*h];
  const piece=(key,tip)=>{
    const m=new Path2D();m.addPath(new Path2D(seam[key]),project);
    const layer=withdrawPatch(ctx,residue,m);
    if(key==='left'||key==='right')rest.drawImage(layer,0,0);
    return orientedPatch(layer,origin,[tip[0]*w,tip[1]*h]);
  };
  const knot=piece('knot',[.59,.309]);
  const right=piece('right',[.87,.93]),left=piece('left',[.095,.945]);
  const leftLoop=piece('leftLoop',[.046,.215]);
  const rightLoop=orientedPatch(residue,origin,[.96*w,.212*h]);
  return {fixed,origin,w,h,knot,right,left,leftLoop,rightLoop,tile:photographedSatin(bitmap)};
}
function placePatch(ctx,part,twist=0){
  ctx.save();ctx.rotate(part.angle+twist);
  ctx.drawImage(part.atlas,part.u0,part.v0);ctx.restore();
}

function loopTrace(part, right, amount, idle){
  const sign=right?1:-1;
  const angle=part.angle+sign*(.19*Math.sin(Math.PI*amount)-.10*amount);
  const ex=Math.cos(angle),ey=Math.sin(angle);
  const length=lerp(1,.026,amount), arch=Math.sin(Math.PI*amount);
  return u=>{
    const q=unit(u/part.length),wave=Math.sin(q*Math.PI);
    const lift=sign*(wave*.105+q*.055)*part.length*arch + idle*wave*1.1;
    return [u*length*ex-lift*ey,u*length*ey+lift*ex];
  };
}
function tailTrace(part,right,tension,settle,progress,time,drag,scale){
  const sign=right?1:-1;
  let rest=part.angle;
  if(!right&&rest<0)rest+=Math.PI*2;
  const open=right?.33:Math.PI-.44, hanging=right?1.27:Math.PI-1.39;
  const startAngle=lerp(lerp(rest,open,tension*.80),hanging,settle);
  // Curl the material in arclength coordinates. Each segment has its measured
  // photographic length; feeding a loop adds free cloth close to the knot.
  const slack=tension*(1-settle*.29)*.16;
  const step=part.length/20;
  const coords=[[0,0]];
  let reach=0,drop=0;
  for(let n=0;n<22;n++){
    const t=(n+.5)/20;
    const release=settle*Math.sin(Math.PI*unit((progress-.47)/.58));
    const bend=sign*(.22*Math.sin(t*Math.PI*1.28)*tension-.43*release*Math.sin(t*4.9+progress*3.0));
    const flutter=(right?Math.sin(time*.95+t*2.6):Math.sin(time*.78-t*2.3+.5))*(1-tension)*.027*t;
    const angle=startAngle+bend+flutter;
    reach+=Math.cos(angle)*step*(1+slack);
    drop+=Math.sin(angle)*step*(1+slack);
    coords.push([reach,drop]);
  }
  return u=>{
    const scaled=u/step;
    const n=Math.max(0,Math.min(coords.length-2,Math.floor(scaled)));
    const f=scaled-n, tail=unit(u/part.length);
    const hand=right&&drag?tail*tail*(1-ease(.38,.54,progress))/scale:0;
    return [lerp(coords[n][0],coords[n+1][0],f)+Math.max(-32,Math.min(50,drag?.dx||0))*.57*hand,
            lerp(coords[n][1],coords[n+1][1],f)+Math.max(-32,Math.min(55,drag?.dy||0))*.65*hand];
  };
}

function clothMotion(width,height,knotY,thickness,p){
  const pull=ease(.005,.37,p),untuck=ease(.32,.63,p);
  const bowing=Math.sin(Math.PI*pull)*.30+Math.sin(Math.PI*untuck)*.26;
  // The outside of each band lags behind the centre as the weight comes off
  // the corners. Left and right ends have different mass and release times.
  const weight=thickness*(.42*pull+.63*untuck)+bowing*thickness*.31;
  const drop=ease(.53,1,p);
  const gravity=drop*drop;
  const carry=ease(.59,.96,p);
  const knotX=width*.5+thickness*Math.sin(Math.PI*pull)*.38;
  const knotVertical=knotY+weight+height*.035*ease(.47,.72,p);
  return right=>{
    const sign=right?1:-1;
    const stagger=right?1:.86;
    return {
      x:knotX-sign*width*.22*carry*stagger,
      y:knotVertical+height*gravity*(right?.82:.78)+thickness*.42*carry*(right?1:-1),
      edgeX:right?lerp(-width*.09,-width*.012,carry):lerp(width*1.09,width*1.016,carry),
      edgeY:knotY+height*(right?.63:.58)*Math.pow(ease(right?.58:.62,.998,p),2.54),
      sag:untuck*.69+bowing,
      drop
    };
  };
}

function fallbackBow(ctx,w,h,y,p){
  const span=Math.min(w*.28,h*.23),drain=ease(.02,.6,p),escape=ease(.68,.997,p);
  ctx.save();ctx.translate(w*(.5+1.38*escape),y);
  ctx.lineWidth=span*.2;ctx.lineJoin='round';ctx.lineCap='round';
  for(const s of [-1,1]){
    const t=s>0?ease(.025,.37,p):ease(.27,.64,p);
    ctx.strokeStyle=s>0?'#843750':'#9a4a66';
    const breadth=span*(1-.99*t);
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(s*breadth*.37,-breadth*.44,s*breadth*.91,-breadth*.74,s*breadth,-breadth*.38);
    ctx.bezierCurveTo(s*breadth*1.04,breadth*.10,s*breadth*.23,breadth*.09,0,0);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(s*span*.35,span*.24,s*span*(.71+.76*t),span*(.89-.67*t));ctx.stroke();
  }
  ctx.fillStyle='#772e49';ctx.beginPath();ctx.ellipse(0,0,span*.14,span*(.15-.13*drain),.4,0,Math.PI*2);ctx.fill();ctx.restore();
}
// The bow is a fixed sprite sheet. Reuse its cutouts across linked edits.
let prepared;
export function createBow(canvas,image) {
  const ctx=canvas.getContext('2d'),art=ctx;
  let currentShadow='';
  const fallbackTile=makeSatin([[49,15,31],[118,48,73],[199,118,144]]);
  let rig=null, width=1,height=1,ratio=1;
  const prepare=()=>{if(image?.naturalWidth && !rig)rig=(prepared ||= buildRig(image));};
  if(image?.naturalWidth)prepare();else image?.addEventListener('load',prepare,{once:true});
  const scale=()=>Math.min(width*.815/(rig?.w||rigWidth),height*.53/(rig?.h||rigWidth*.92),585/(rig?.w||rigWidth));
  const grip=()=>{
    const s=scale();return {x:width*.5+(tailGrip[0]-center[0])*(rig?.w||rigWidth)*s,
      y:height*.51+(tailGrip[1]-center[1])*(rig?.h||rigWidth*.92)*s};
  };
  const resize=(w,h,dpr=1)=>{
    width=Math.max(1,w);height=Math.max(1,h);ratio=Math.min(1.5,Math.max(1,dpr));
    const pw=Math.round(width*ratio),ph=Math.round(height*ratio);
    if(canvas.width!==pw||canvas.height!==ph){
      canvas.width=pw;canvas.height=ph;
    }

  };
  const draw=(progress=0,seconds=0,held=null)=>{
    const p=unit(progress),time=Number.isFinite(seconds)?seconds:0;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    if(p>=.9999)return;
    art.setTransform(ratio,0,0,ratio,0,0);
    const s=scale(),knotY=.51*height,tile=rig?.tile||fallbackTile;
    const bandWidth=Math.min(width*.085,height*.065,48);
    const motion=clothMotion(width,height,knotY,bandWidth,p);
    const rightAt=motion(true),leftAt=motion(false);
    const settle=ease(.46,.89,p),tr=ease(.012,.33,p),tl=ease(.255,.575,p);
    const rr=ease(.018,.365,p),lr=ease(.246,.604,p);
    const sides=rig?[[rig.left,false,tl,leftAt],[rig.right,true,tr,rightAt]].map(([part,right,tension,at])=>
      ({part,right,tension,at,trace:tailTrace(part,right,tension,settle,p,time,held,s)})):[];
    if(!rig){
      const flat=right=>u=>[right?u:-u,u*.2];
      for(const right of [true,false])ribbonBand(art,tile,motion(right),right,width,bandWidth,p,flat(right),17,1);
      fallbackBow(art,width,height,knotY,p);
    } else {
      for(const side of sides){
        ribbonBand(art,tile,side.at,side.right,width,bandWidth,p,side.trace,side.part.length,s);
      }
    }
    if(rig&&p===0&&!held) {
      art.save();art.translate(width*.5,knotY);art.scale(s,s);
      for(const [tail,wave] of [[rig.left,Math.sin(time*.76+.2)],[rig.right,Math.sin(time*.95+1.6)]]){
        if(!tail)continue;
        placePatch(art,tail,wave*.011);
      }
      art.drawImage(rig.fixed,-rig.origin[0],-rig.origin[1]);art.restore();
    } else if(rig) {
      const unwind=ease(.466,.658,p);
      for(const side of sides){
        art.save();art.translate(side.at.x,side.at.y);art.scale(s,s);
        // As the final turn rolls over, its free length rotates edge-on and
        // the continuous photographed satin on its reverse comes into view.
        const turnover=ease(.49,.645,p);
        const widthFactor=(1-side.tension*.12)*lerp(1,.10,turnover);
        if(!side.tension&&(!side.right||!held))placePatch(art,side.part);
        else if(turnover<1)layPatch(art,side.part,side.trace,widthFactor,1-ease(.44,.88,turnover),Math.max(12,Math.min(23,Math.ceil(side.part.length*s/11))));
        art.restore();
      }
      art.save();art.translate((rightAt.x+leftAt.x)/2,(rightAt.y+leftAt.y)/2);art.scale(s,s);
      for(const [part,r,t] of [[rig.leftLoop,false,lr],[rig.rightLoop,true,rr]]){
        if(!part||t>.998)continue;
        if(t===0){placePatch(art,part);continue;}
        const breath=.5*Math.sin(time*.7+(r?1:0))*(1-t);
        layPatch(art,part,loopTrace(part,r,t,breath),lerp(1,.035,t),1,Math.max(11,Math.min(20,Math.ceil(part.length*s/11))));
      }
      if(rig.knot && unwind===0)placePatch(art,rig.knot);
      else if(rig.knot && unwind<1){
        const k=rig.knot,swivel=Math.sin(Math.PI*unwind),spin=-.34*swivel;
        const trace=u=>{
          const q=u/k.length;
          const reach=u*(1+.37*swivel+.86*unwind);
          const bend=swivel*k.length*.13*Math.sin(q*3.4);
          return [Math.cos(spin)*reach-Math.sin(spin)*bend,Math.sin(spin)*reach+Math.cos(spin)*bend];
        };
        layPatch(art,k,trace,lerp(1,.065,unwind),1-ease(.83,1,unwind),11);
      }
      art.restore();
    }
    // Only the assembled silhouette casts a shadow; individual atlas strips have
    // no shadow seams, including at the moment the knot turns over.
    const airborne=Math.sin(Math.PI*ease(.34,1,p)),weightLift=ease(.49,.85,p);
    // Let the compositor shadow the finished silhouette in one pass. This
    // keeps the cloth's full-resolution weave and avoids a canvas readback.
    const shadow='drop-shadow('+(.75+3*airborne).toFixed(1)+'px '+
      (2.2+9.1*airborne+3.1*weightLift).toFixed(1)+'px '+
      (2.7+4.0*airborne).toFixed(1)+'px rgba(48,18,22,'+lerp(.34,.20,weightLift).toFixed(2)+'))';
    if(shadow!==currentShadow){canvas.style.filter=shadow;currentShadow=shadow;}
  };
  return {resize,draw,grip,dispose(){image?.removeEventListener('load',prepare);canvas.style.removeProperty('filter');rig=null;}};
}


// Each band finishes underneath its own free end, all the way through the
// fall. Its edge and tail share a tangent, so the continuous strip turns
// over instead of two graphic layers crossing through one another.
function ribbonBand(ctx,tile,at,right,width,thickness,p,trace,tailLength,scale){
  const sign=right?1:-1;
  const dir=trace(tailLength*.07);
  const dl=Math.hypot(dir[0],dir[1])||1;
  const dy=dir[1]/dl;
  const span=Math.abs(at.x-at.edgeX);
  const settled=ease(.005,.37,p),turn=ease(.49,.645,p);
  const rootThickness=lerp(.37,.84,turn);
  const bent=ease(.07,.48,p);
  // The pinched band emerges almost flat beneath the tied knot. Once free,
  // the change of direction becomes a visibly rounded fold.
  const tangentY=lerp(.038,dy,bent);
  const tangentX=sign*Math.sqrt(Math.max(0,1-tangentY*tangentY));
  const reach=Math.min(span*.39,width*.19);
  const control=[
    [at.edgeX,at.edgeY],
    [at.edgeX+sign*span*.36,at.edgeY+thickness*.11*at.sag],
    [at.x-tangentX*reach,at.y-tangentY*reach],
    [at.x,at.y]
  ];

  const points=[];
  const samples=30;
  for(let n=0;n<=samples;n++){
    const t=n/samples,v=1-t;
    const x=v**3*control[0][0]+3*v*v*t*control[1][0]+3*v*t*t*control[2][0]+t**3*control[3][0];
    const y=v**3*control[0][1]+3*v*v*t*control[1][1]+3*v*t*t*control[2][1]+t**3*control[3][1];
    const pinch=1-(1-rootThickness)*Math.pow(t,2.2);
    const shoulder=.18*Math.exp(-Math.pow((t-.72+.08*settled)/.20,2))*at.sag;
    points.push([x,y,thickness*(pinch-shoulder),t]);
  }
  // The same material continues round the centre and all the way to the
  // forked free end. The narrow front edge of the original photograph rolls
  // onto this reverse face as the last turn of the knot undoes.
  const extent=lerp(.28,1.025,ease(.46,.637,p));
  const stations=turn>0?30:8;
  for(let n=1;n<=stations;n++){
    const u=extent*n/stations,a=trace(tailLength*u);
    const crown=ease(0,.46,u);
    const swish=1-.22*Math.sin(3.2*u+1.2)*Math.sin(Math.PI*settled*.50+turn*.45)*crown;
    const freeWidth=(rootThickness+turn*crown*(.38+.12*Math.sin(u*3.1)))*swish;
    const width=lerp(.42,freeWidth,turn);
    points.push([at.x+a[0]*scale,at.y+a[1]*scale,thickness*width,1+u]);
  }
  const edge=(i,side)=>{
    const point=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
    return [point[0]-side*dy/len*point[2]/2,point[1]+side*dx/len*point[2]/2];
  };
  ctx.save();ctx.beginPath();ctx.moveTo(...edge(0,-1));
  for(let i=1;i<points.length;i++)ctx.lineTo(...edge(i,-1));
  if(turn>.05){
    const tip=points.at(-1),before=points.at(-2);
    const sx=tip[0]-before[0],sy=tip[1]-before[1],dl=Math.hypot(sx,sy)||1;
    const notch=tip[2]*.57*turn;
    ctx.lineTo(tip[0]-(sx+.13*sy)/dl*notch,tip[1]-(sy-.13*sx)/dl*notch);
  }
  for(let i=points.length-1;i>=0;i--)ctx.lineTo(...edge(i,1));
  ctx.closePath();ctx.clip();
  let run=(right?.11:.68)+.22*at.drop;
  for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
    const high=Math.max(a[2],b[2])+2;
    ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(Math.atan2(dy,dx));
    if(!right)ctx.scale(1,-1);
    const slice=l/Math.max(215,thickness*6.8),offset=(run%1)*tile.width;
    let need=slice*tile.width,ix=offset,frac=0;
    while(need>.0001){
      const take=Math.min(tile.width-ix,need);
      if(take<=.0001){ix=0;continue;}
      const length=l*take/(slice*tile.width);
      ctx.drawImage(tile,ix,0,take,tile.height,frac-.75,-high/2,length+1.5,high);
      ix=0;frac+=length;need-=take;
    }
    ctx.restore();run+=slice;
  }
  ctx.restore();
}
