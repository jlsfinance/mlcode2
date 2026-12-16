/* The envelope's sash is one length of satin. The right loop feeds first,
   then its mate loosens and the two ends travel out through their own hems. */
(() => {
'use strict';
const satinUrl=new URL('assets/bow-satin.webp',document.currentScript.src).href;

const unit = t => Math.max(0, Math.min(1, t));
const ease = (a,b,t) => { const q=unit((t-a)/(b-a)); return q*q*(3-2*q); };
const lerp = (a,b,t) => a+(b-a)*t;
function surface(width,height) {
  const c=document.createElement('canvas');
  c.width=width;
  c.height=height;
  return c;
}

// The measured selvedges are at 10px intervals on the free right end. Match
// that material on the long sash without reading back a canvas on file://.
const hems=[
  [384,522],[385,528],[386,533],[388,539],[390,545],[392,550],[394,556],
  [397,561],[399,567],[402,573],[405,578],[408,584],[411,590],[415,595],
  [419,600],[424,605],[428,611],[433,615],[437,620],[442,626],[447,631]
];
function photographedSatin(bitmap) {
  const tile=surface(360,144);
  const ctx=tile.getContext('2d');
  ctx.setTransform(0,1,1,0,0,0);
  for(let x=0;x<tile.width;x++){
    const t=(.5-.5*Math.cos(2*Math.PI*x/tile.width))*(hems.length-1);
    const i=Math.min(hems.length-2,Math.floor(t));
    const left=lerp(hems[i][0],hems[i+1][0],t-i);
    const right=lerp(hems[i][1],hems[i+1][1],t-i);
    ctx.drawImage(bitmap,left+1,350+t*10,right-left-2,1.6,0,x,tile.height,1);
  }
  return tile;
}

// The trim, pin and measured bounds all refer to the same photograph.
const atlasBounds={
  knot:[-65,-65,142,134],
  right:[23,-72,545,216],
  left:[31,-104,533,197],
  leftLoop:[32,-99,330,267],
  rightLoop:[30,-141,364,267]
};
function orientedPatch(layer,start,tip,key,mask) {
  const dx=tip[0]-start[0],dy=tip[1]-start[1],length=Math.hypot(dx,dy);
  const ex=dx/length,ey=dy/length;
  const [u0,v0,w,h]=atlasBounds[key];
  const atlas=surface(w,h),ctx=atlas.getContext('2d');
  ctx.setTransform(ex,-ey,ey,ex,-u0-ex*start[0]-ey*start[1],-v0+ey*start[0]-ex*start[1]);
  if(mask)ctx.clip(mask);
  ctx.drawImage(layer,0,0);
  return {atlas,u0,v0,length,angle:Math.atan2(ey,ex)};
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

const seam={
  knot:'M400 304 C400 282 408 265 425 250 C445 235 472 220 506 225 Q529 230 541 218 Q558 207 566 223 Q574 237 558 273 Q552 294 536 321 Q528 358 506 394 Q492 416 462 401 Q429 384 399 350 Q392 336 400 304Z',
  right:'M481 290L530 299Q558 325 580 349Q617 381 666 438L1008 452L1010 1010H481Z',
  left:'M-10 402L296 384Q326 366 363 342Q388 325 422 306L489 311L485 1010H-10Z',
  leftLoop:'M-10 -10H482V1010H-10Z'
};
function buildRig(image){
  // The registration points were measured on the original 1312 x 1199 photo.
  // Cut directly into the small rotated patches from a single working sheet.
  const w=rigWidth,h=682,residue=surface(w,h),ctx=residue.getContext('2d');
  const sx=image.naturalWidth/1312,sy=image.naturalHeight/1199;
  ctx.drawImage(image,14.62*sx,14.61*sy,1276.51*sx,1176.02*sy,0,0,w,h);
  const tile=photographedSatin(residue);

  const project=new DOMMatrix().scale(w/1000,h/1000);
  const origin=[center[0]*w,center[1]*h];
  const piece=(key,tip)=>{
    const m=new Path2D();m.addPath(new Path2D(seam[key]),project);
    const patch=orientedPatch(residue,origin,[tip[0]*w,tip[1]*h],key,m);
    ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fill(m);ctx.restore();
    return patch;
  };
  const knot=piece('knot',[.59,.309]);
  const right=piece('right',[.87,.93]),left=piece('left',[.095,.945]);
  const leftLoop=piece('leftLoop',[.046,.215]);
  const rightLoop=orientedPatch(residue,origin,[.96*w,.212*h],'rightLoop');
  residue.width=residue.height=0;
  return {knot,right,left,leftLoop,rightLoop,tile};
}
function placePatch(ctx,part){
  ctx.save();ctx.rotate(part.angle);
  ctx.drawImage(part.atlas,part.u0,part.v0);ctx.restore();
}

function drawLoop(ctx,part,right,amount,seconds){
  const sign=right?1:-1;
  const fold=Math.sin(Math.PI*amount);
  const drift=.012*Math.sin(.79*seconds+(right?.24:2.1));
  const angle=part.angle+sign*(.29*fold-.12*amount+drift);
  ctx.save();
  ctx.rotate(angle);
  // As the loop passes through the knot its flattened return face rolls
  // underneath the top. Its stitched edge stays continuous near the seam.
  ctx.transform(1-.98*amount,.09*sign*fold,.17*sign*fold,1-.956*amount,0,0);
  ctx.drawImage(part.atlas,part.u0,part.v0);
  ctx.restore();
}
function tailTrace(part,right,tension,settle,progress,time,drag,scale){
  const sign=right?1:-1;
  const rest=part.angle + (right?.085:-.155);
  const open=right?.5:Math.PI-.48;
  const travel=right?.60:Math.PI-.54;
  const startAngle=lerp(lerp(rest,open,tension*.84),travel,settle);
  const give=tension*(1-.5*settle)*.20;
  const step=part.length/20;
  const points=[[0,0]];
  const release=Math.sin(Math.PI*ease(.43,1,progress));
  const pulse=Math.sin(time*.91+(right?.3:2.5));
  let x=0,y=0;
  for(let i=0;i<22;i++){
    const t=(i+.5)/20;
    const swing=sign*(.21*Math.sin(t*3.9)*tension-.58*release*Math.sin(t*4.3+progress*4.4));
    const wave=(.055*Math.sin(time*1.32-4*t)+.074*pulse)*(1-tension)*t;
    const curl=sign*(right?.16:-.11)*Math.sin(t*5.9)*(1-tension);
    const loose=ease(.09,.31,t);
    const angle=lerp(part.angle,startAngle+swing+wave+curl,loose);
    const reach=step*lerp(1,(right?1.13:.94)*(1+give),loose);
    x+=Math.cos(angle)*reach;
    y+=Math.sin(angle)*reach;
    points.push([x,y]);
  }
  return u=>{
    const station=u/step;
    const i=Math.max(0,Math.min(points.length-2,Math.floor(station)));
    const phase=unit(u/part.length);
    const follow=drag && right===drag.right ?phase*phase*(1-ease(.08,.34,progress))/scale:0;
    return [lerp(points[i][0],points[i+1][0],station-i)+Math.max(-48,Math.min(48,drag?.dx||0))*.23*follow,
            lerp(points[i][1],points[i+1][1],station-i)+Math.max(-24,Math.min(54,drag?.dy||0))*.31*follow];
  };
}

function clothMotion(width,knotY,thickness,p){
  const tug=ease(0,.34,p),slip=ease(.28,.61,p);
  const cinch=Math.sin(Math.PI*tug);
  const yieldY=thickness*(.26*tug+.32*slip+.13*cinch);
  return right=>{
    const sign=right?1:-1;
    const carry=Math.pow(ease(right?.595:.62,right?.966:1,p),1.28);
    const release=Math.sin(Math.PI*carry);
    const travel=width*.961*carry;
    return {
      x:width*.5+thickness*.34*cinch-sign*travel,
      y:knotY+yieldY+width*(.17*release+(right?.04:-.08)*carry),
      edgeX:width*(right?-.08:1.08)-sign*travel,
      edgeY:knotY+width*(.075*release+carry*(right?.24:-.12)),
      sag:slip*.48+cinch*.3+release*.7,
      drop:carry
    };
  };
}

// Light falls over the convex folds while the letter remains registered.
function sheen(ctx,width,y,size,p,time) {
  const light=width*(.48+.52*Math.sin(.67*time-.8))+.24*width*p;
  const band=ctx.createLinearGradient(light-.34*size,y,light+.34*size,y+.11*size);
  band.addColorStop(0,'rgba(255,202,178,0)');
  band.addColorStop(.42,'rgba(255,206,182,.028)');
  band.addColorStop(.56,'rgba(255,218,188,.106)');
  band.addColorStop(.73,'rgba(255,216,190,.03)');
  band.addColorStop(1,'rgba(255,204,177,0)');
  ctx.save();
  ctx.globalCompositeOperation='source-atop';
  ctx.fillStyle=band;
  ctx.fillRect(0,y-size*.4,width,size*1.55);
  ctx.restore();
}

window.createBow=function createBow(container,constrained){
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:absolute;left:0;width:100%;pointer-events:none;display:block';
  container.append(canvas);
  const ctx=canvas.getContext('2d');
  const image=new Image();
  let rig=null,width=0,height=0,ratio=1,top=0,disposed=false,loaded=false,lastShadow='';
  let previous=[0,0,null];
  const scale=()=>Math.min(width*.69/rigWidth,height*.475/682,525/rigWidth);
  function grip(){
    const s=scale();
    const at=[width*.5,height*.51];
    if(!rig)return {x:at[0]+rigWidth*s*.35,y:at[1]+682*s*.66};
    const contact=tailTrace(rig.right,true,0,0,0,0,null,s)(rig.right.length*.92);
    return {x:at[0]+contact[0]*s,y:at[1]+contact[1]*s};
  }
  function resize(){
    width=container.clientWidth;
    height=container.clientHeight;
    if(!width||!height){release();return;}
    if(!rig&&loaded)rig=buildRig(image);
    // The ribbon can travel below the knot, but never into the title.
    // Keep all geometry in stage space, including the pointer target.
    top=Math.max(0,Math.floor(.51*height-.29*width));
    const bottom=Math.min(height,Math.ceil(.51*height+.68*width));
    ratio=Math.min(constrained?1.5:2,window.devicePixelRatio||1);
    const pw=Math.round(width*ratio),ph=Math.round((bottom-top)*ratio);
    canvas.style.top=top+'px';
    canvas.style.height=(bottom-top)+'px';
    if(canvas.width!==pw||canvas.height!==ph){
      canvas.width=pw;canvas.height=ph;
      render(...previous);
    }
  }
  function release(){
    if(canvas.width)canvas.width=canvas.height=0;
    if(!rig)return;
    for(const part of Object.values(rig)){
      const sheet=part.atlas||part;
      sheet.width=sheet.height=0;
    }
    rig=null;
  }
  function render(progress=0,seconds=0,drag=null){
    previous=[progress,seconds,drag];
    if(disposed||!rig||!width||!height)return;
    const p=unit(progress),time=Number.isFinite(seconds)?seconds:0;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(p>=1)return;
    ctx.setTransform(ratio,0,0,ratio,0,-top*ratio);
    const s=scale(),knotY=.51*height;
    const bandWidth=Math.min(width*.082,height*.062,48);
    const motion=clothMotion(width,knotY,bandWidth,p);
    const settle=ease(.46,.88,p);
    const rightAt=motion(true),leftAt=motion(false);
    const sides=[
      [rig.left,false,ease(.238,.574,p),leftAt],
      [rig.right,true,ease(.008,.347,p),rightAt]
    ].map(([part,right,tension,at])=>({
      part,right,tension,at,trace:tailTrace(part,right,tension,settle,p,time,drag,s)
    }));
    for(const side of sides){
      ribbonBand(ctx,rig.tile,side.at,side.right,width,bandWidth,p,side.trace,side.part.length,s,constrained?14:22);
    }
    const turnover=ease(.478,.584,p);
    if(turnover<1)for(const side of sides){
      ctx.save();ctx.translate(side.at.x,side.at.y);ctx.scale(s,s);
      const span=(1-side.tension*.10)*lerp(.93,.13,turnover);
      layPatch(ctx,side.part,side.trace,span,1-ease(.914,1,turnover),constrained?13:19);
      ctx.restore();
    }
    ctx.save();ctx.translate((rightAt.x+leftAt.x)/2,(rightAt.y+leftAt.y)/2);ctx.scale(s,s);
    for(const [part,right,t] of [[rig.leftLoop,false,ease(.25,.605,p)],[rig.rightLoop,true,ease(.02,.361,p)]]){
      if(t>.999)continue;
      drawLoop(ctx,part,right,t,time);
    }
    const unwind=ease(.465,.638,p);
    const knot=rig.knot;
    if(unwind===0)placePatch(ctx,knot);
    else if(unwind<1){
      const swivel=Math.sin(Math.PI*unwind),spin=-.65*unwind-.14*swivel;
      const trace=u=>{
        const reach=u*(1+.22*swivel-.52*unwind);
        const bend=swivel*knot.length*.13*Math.sin(u/knot.length*3.4);
        return [Math.cos(spin)*reach-Math.sin(spin)*bend,Math.sin(spin)*reach+Math.cos(spin)*bend];
      };
      layPatch(ctx,knot,trace,lerp(1,.16,unwind),1-ease(.77,.96,unwind),12);
    }
    ctx.restore();
    sheen(ctx,width,knotY,rigWidth*s,p,time);
    const airborne=constrained?0:Math.sin(Math.PI*ease(.26,1,p));
    const depth=(2.9+6.8*airborne).toFixed(1);
    const blur=(3.4+3.9*airborne).toFixed(1);
    const shadow='drop-shadow(1px '+depth+'px '+blur+'px rgba(69,23,30,.35))';
    if(lastShadow!==shadow){
      lastShadow=shadow;
      canvas.style.filter=shadow;
    }
  }
  const observer=new ResizeObserver(resize);
  observer.observe(container);
  resize();
  const ready=new Promise((resolve,reject)=>{
    image.onload=()=>{
      loaded=true;
      if(!disposed&&width&&height){rig=buildRig(image);render(...previous);}
      resolve();
    };
    image.onerror=()=>reject(new Error('Could not load the satin bow'));
  });
  image.src=satinUrl;
  return {render,grip,resize,ready,dispose(){
    disposed=true;
    observer.disconnect();
    release();
    canvas.remove();
  }};
};

// Each band finishes underneath its own free end, all the way through the
// fall. Its edge and tail share a tangent, so the continuous strip turns
// over instead of two graphic layers crossing through one another.
function ribbonBand(ctx,tile,at,right,width,thickness,p,trace,tailLength,scale,samples){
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
  // Lay down the reverse before turning the photographic face away. Both
  // surfaces must reach the physical tip while their selvedges cross.
  const extent=lerp(.25,1.028,ease(.47,.579,p));
  const edgeOn=Math.sin(Math.PI*ease(.51,.64,p));
  const stations=turn>0?samples:6;
  for(let n=1;n<=stations;n++){
    const u=extent*n/stations,a=trace(tailLength*u);
    const crown=ease(0,.46,u);
    const swish=1-.22*Math.sin(3.2*u+1.2)*Math.sin(Math.PI*settled*.50+turn*.45)*crown;
    const freeWidth=(rootThickness+turn*crown*(.38+.12*Math.sin(u*3.1)))*swish;
    const width=lerp(.42,freeWidth,turn)*(1-.75*edgeOn*crown);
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
  ctx.closePath();ctx.fillStyle='#5b1c32';ctx.fill();ctx.clip();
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
      // At the tightest bend the outward-facing seam travels further than
      // the centre. Extend the texture over its neighbouring station.
      const overlap=Math.min(3,Math.max(1.1,high*.052));
      ctx.drawImage(tile,ix,0,take,tile.height,frac-overlap,-high/2,length+2*overlap,high);
      ix=0;frac+=length;need-=take;
    }
    ctx.restore();run+=slice;
  }
  ctx.restore();
}
})();
