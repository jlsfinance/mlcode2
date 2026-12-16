// A silk loop threaded through a needle. All poses are sampled from the same
// timeline so a return trip draws the same shortening loop in reverse.
const unitClamp = value => Math.max(0, Math.min(1, value));
const smooth = (start, end, time) => {
  const f = unitClamp((time - start) / (end - start));
  return f * f * (3 - 2 * f);
};
const mix = (from, to, f) => from + (to - from) * f;

// The loop has one loose crossover. The return strand is painted last.
const curves = [
  [-11, 15, -30, 31, -62, 35],
  [-100, 39, -157, 36, -161, 69],
  [-165, 94, -119, 110, -88, 96],
  [-65, 86, -54, 69, -62, 50],
  [-69, 33, -69, 26, -49, 20],
  [-31, 15, -12, 20, 4, 10],
  [16, 2, 26, -9, 40, -19],
];

function restingPath() {
  const points = [{x:0, y:0}];
  let ax=0, ay=0;
  for(const [bx,by,cx,cy,dx,dy] of curves) {
    for(let step=1;step<=18;step++){
      const t=step/18, a=1-t;
      points.push({
        x:a*a*a*ax+3*a*a*t*bx+3*a*t*t*cx+t*t*t*dx,
        y:a*a*a*ay+3*a*a*t*by+3*a*t*t*cy+t*t*t*dy
      });
    }
    ax=dx;ay=dy;
  }
  let length=0;
  for(let i=0;i<points.length;i++) {
    if(i)length+=Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);
    points[i].position=length;
  }
  for(const point of points)point.position/=length;
  return points;
}

const silhouette=restingPath();
// A stable material point on the outside bend is both the grip and the visual
// hit target. Its arclength stays the same when the strand changes shape.
const gripIndex=silhouette.reduce((leftmost,p,i,points)=>p.x<points[leftmost].x?i:leftmost,0);
const scaleFor=(width,height)=>Math.max(.50,Math.min(width*.00237,height*.00153,1.55));
function breeze(u,time) {
  const free=Math.sin(Math.PI*u);
  const wave=Math.sin(time*1.28+u*4.7);
  const roll=Math.sin(time*.77-u*4.3);
  return {
    x:free*(3.8*wave+1.15*roll),
    y:free*(3.3*roll-1.15*wave),
    lift:free*(.5+.5*wave)*2.6
  };
}

function restingPoint(index,idle) {
  const p=silhouette[index],air=breeze(p.position,idle);
  return {x:p.x+air.x,y:p.y+air.y};
}

function validGrip(index) {
  return Number.isFinite(index) ? Math.max(1,Math.min(silhouette.length-2,index)) : gripIndex;
}

export function getThreadGrip(width,height,anchor,idleSeconds=0,index=gripIndex) {
  index=validGrip(index);
  const i=Math.floor(index),blend=index-i,unit=scaleFor(width,height);
  const a=restingPoint(i,idleSeconds),b=blend?restingPoint(i+1,idleSeconds):a;
  return {x:anchor.x*width+mix(a.x,b.x,blend)*unit,y:anchor.y*height+mix(a.y,b.y,blend)*unit};
}

export function findThreadGrip(width,height,anchor,idleSeconds,x,y,tolerance=18) {
  const unit=scaleFor(width,height);
  const localX=(x-anchor.x*width)/unit,localY=(y-anchor.y*height)/unit;
  let best=(tolerance/unit)**2,hit=null,a=restingPoint(1,idleSeconds);
  for(let i=2;i<silhouette.length-1;i++) {
    const b=restingPoint(i,idleSeconds),dx=b.x-a.x,dy=b.y-a.y;
    const t=unitClamp(((localX-a.x)*dx+(localY-a.y)*dy)/(dx*dx+dy*dy||1));
    const px=a.x+dx*t,py=a.y+dy*t;
    const distance=(localX-px)**2+(localY-py)**2;
    if(distance<=best){
      best=distance;
      hit={x:anchor.x*width+px*unit,y:anchor.y*height+py*unit,index:i-1+t};
    }
    a=b;
  }
  return hit;
}

export function getThreadHitPath(width,height,anchor,idleSeconds=0) {
  const last=silhouette.length-2;
  const commands=[];
  for(let i=1;i<last+5;i+=5) {
    const p=getThreadGrip(width,height,anchor,idleSeconds,Math.min(i,last));
    commands.push((i===1?'M':'L')+p.x.toFixed(1)+' '+p.y.toFixed(1));
  }
  return commands.join(' ');
}

function poseLoop(pull,eye,unit,idle,grip) {
  const points=[];
  for(const p of silhouette) {
    const u=p.position, free=Math.sin(Math.PI*u);
    // Tension reaches the needle end first; the laid silk briefly gathers near
    // the entrance hole before the last little curve is taken up.
    const delay=.13*(1-u);
    const tightened=smooth(delay,1,pull);
    const slack=1-tightened;
    const air=breeze(u,idle);
    const x=mix(p.x,eye.x*u,tightened)+(eye.x-40)*u*slack+air.x*slack;
    const y=mix(p.y,eye.y*u,tightened)+(eye.y+19)*u*slack+air.y*slack;
    const rise=((1+3.2*Math.pow(Math.sin(Math.PI*u*1.25),2))*free+air.lift)*slack;
    points.push({x:x*unit,y:y*unit,z:rise*unit});
  }
  if(grip) {
    const hold=unitClamp(grip.hold??1);
    const index=validGrip(grip.index),lo=Math.floor(index),hi=Math.ceil(index),blend=index-lo;
    const restA=restingPoint(lo,idle),restB=restingPoint(hi,idle);
    const restX=mix(restA.x,restB.x,blend)*unit,restY=mix(restA.y,restB.y,blend)*unit;
    const currentX=mix(points[lo].x,points[hi].x,blend),currentY=mix(points[lo].y,points[hi].y,blend);
    const limit=unit*170,dist=Math.hypot(grip.dx,grip.dy);
    const reach=dist>limit ? limit/dist : 1;
    const dx=(restX+grip.dx*reach-currentX)*hold;
    const dy=(restY+grip.dy*reach-currentY)*hold;
    // Both ends are sewn down. A smooth tent in arclength transmits only
    // part of the fingertip displacement to each of its neighbouring links.
    for(let i=1;i<points.length-1;i++) {
      const u=silhouette[i].position;
      const across=Math.min(1,u/silhouette[lo].position,(1-u)/(1-silhouette[hi].position));
      const influence=across*across*(3-2*across);
      const p=points[i];
      p.x+=dx*influence;
      p.y+=dy*influence;
      p.z+=Math.min(dist*.11,8*unit)*influence*hold;
    }
  }
  return points;
}

function trace(points,offsetX=0,offsetY=0,cast=false) {
  const line=new Path2D();
  for(let i=0;i<points.length;i++){
    const p=points[i];
    const x=p.x+offsetX+(cast?p.z*.34:0);
    const y=p.y+offsetY+(cast?p.z*.53:0);
    if(i===0)line.moveTo(x,y);else line.lineTo(x,y);
  }
  return line;
}

function stroke(ctx,path,colour,width) {
  ctx.strokeStyle=colour;
  ctx.lineWidth=width;
  ctx.stroke(path);
}

function yarn(ctx,points,width,unit,pull,idle) {
  ctx.lineJoin='round';
  ctx.lineCap='round';
  const shadow=trace(points,.58*unit,1.1*unit,true);
  stroke(ctx,shadow,'rgba(77,47,20,.17)',width+1.9*unit);
  stroke(ctx,shadow,'rgba(72,42,15,.22)',width+.2*unit);
  const centre=trace(points);
  stroke(ctx,centre,'#785129',width);
  stroke(ctx,centre,'#cfa567',width*.79);

  // Two wound filaments catch the sidelight on alternating sides. Building
  // the highlights in three batches keeps the mobile draw cost independent
  // of the number of glints along the thread.
  const low=new Path2D(),mid=new Path2D(),high=new Path2D(),silkLight=new Path2D();
  const pitch=Math.max(2.25,4.1*unit);
  const glintAt=(.5+.46*Math.sin(idle*.77-.9))*.86+.07;
  let along=0,next=0;
  for(let i=1;i<points.length;i++) {
    const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y;
    const length=Math.hypot(dx,dy);
    if(length<.001)continue;
    const tx=dx/length,ty=dy/length,nx=-ty,ny=tx;
    while(next<along+length) {
      const f=(next-along)/length,x=a.x+dx*f,y=a.y+dy*f;
      const phase=(next/pitch+pull*2.8)*Math.PI*2;
      const r=width*.27;
      const reflection=nx*-.45+ny*-.9;
      for(const tilt of [0,Math.PI]) {
        const wave=phase+tilt;
        const visible=Math.sin(wave);
        if(visible<-.02)continue;
        const side=Math.cos(wave);
        const gloss=visible*.63+reflection*side*.37;
        const materialAt=mix(silhouette[i-1].position,silhouette[i].position,f);
        const path=gloss>.45&&Math.abs(glintAt-materialAt)<.035 ? silkLight : gloss>.68?high:gloss>.18?mid:low;
        const ox=nx*side*r,oy=ny*side*r;
        path.moveTo(x+ox,y+oy);
        path.lineTo(x+ox+tx*.69*unit+nx*.18*unit,y+oy+ty*.69*unit+ny*.18*unit);
      }
      next+=Math.max(.55,.63*unit);
    }
    along+=length;
  }
  stroke(ctx,low,'#a97b43',width*.27);
  stroke(ctx,mid,'#eac78b',width*.31);
  stroke(ctx,high,'#fff0bd',width*.28);
  stroke(ctx,silkLight,'#fff8d1',width*.49);
}

function needle(ctx,eye,unit,pull) {
  if(pull>.998)return;
  const x=eye.x*unit,y=eye.y*unit;
  const dx=11*unit-x,dy=-4*unit-y,length=Math.hypot(dx,dy);
  if(length<1)return;
  const radius=Math.min(1.55*unit,length*.09);
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(Math.atan2(dy,dx));
  const shape=new Path2D();
  shape.moveTo(-2.5*radius,0);
  shape.bezierCurveTo(-2.3*radius,-1.4*radius,.9*radius,-1.25*radius,2.1*radius,-radius*.62);
  shape.lineTo(length,0);
  shape.lineTo(2.1*radius,radius*.62);
  shape.bezierCurveTo(.7*radius,1.25*radius,-2.3*radius,1.4*radius,-2.5*radius,0);
  shape.closePath();
  if(length>radius*5)shape.ellipse(-.52*radius,0,1.12*radius,.45*radius,0,0,Math.PI*2);
  ctx.save();
  ctx.translate(-.1*unit,-.9*unit);
  ctx.fillStyle='rgba(61,43,25,.25)';ctx.fill(shape,'evenodd');
  ctx.restore();
  const metal=ctx.createLinearGradient(0,-radius,0,radius);
  metal.addColorStop(0,'#53584f');metal.addColorStop(.28,'#b8b7a7');
  metal.addColorStop(.51,'#f6e9c7');metal.addColorStop(.65,'#d6d1bd');metal.addColorStop(1,'#696c5e');
  ctx.fillStyle=metal;ctx.fill(shape,'evenodd');ctx.restore();
}

export function createThread(canvas) {
  const ctx=canvas.getContext('2d');
  let width=0,height=0,ratio=1,dirty;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(2,window.devicePixelRatio||1);
    if(width===w&&height===h&&ratio===d)return;
    width=w;height=h;ratio=d;
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);dirty=null;
  }
  function draw(progress=0,idleSeconds=0,anchor={x:.59,y:.59},gripOffset=null){
    if(!ctx)return;
    if(!width)resize();
    if(!width)return;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    if(dirty){ctx.clearRect(dirty.x,dirty.y,dirty.w,dirty.h);dirty=null;}
    const t=unitClamp(progress);
    if(t>=.49)return;
    const x=anchor.x*width,y=anchor.y*height;
    // Keep the loose silk within reach of its stitch, in portrait or landscape.
    const unit=scaleFor(width,height);
    const pull=smooth(.053,.375,t);
    const needleIn=smooth(.042,.245,t);
    const eye={x:mix(40,11,needleIn),y:mix(-19,-4,needleIn)};
    const idle=Number.isFinite(idleSeconds)?idleSeconds:0;
    const points=poseLoop(pull,eye,unit,idle,gripOffset);
    const diameter=Math.max(1.65,2.75*unit)*(1-.1*pull);
    let left=eye.x*unit, right=left+8*unit, top=eye.y*unit, bottom=0;
    for(const p of points){
      left=Math.min(left,p.x); right=Math.max(right,p.x+p.z*.34);
      top=Math.min(top,p.y); bottom=Math.max(bottom,p.y+p.z*.53);
    }
    dirty={x:Math.floor(x+left-8),y:Math.floor(y+top-8),w:Math.ceil(right-left+17),h:Math.ceil(bottom-top+17)};
    ctx.save();ctx.translate(x,y);
    ctx.globalAlpha=1-smooth(.395,.49,t);
    ctx.fillStyle='rgba(100,62,31,.45)';
    ctx.beginPath();ctx.ellipse(0,0,diameter*.75,diameter*.4,-.48,0,Math.PI*2);ctx.fill();
    needle(ctx,eye,unit,needleIn);
    yarn(ctx,points,diameter,unit,pull,idle);
    ctx.restore();
  }
  return {resize,draw};
}
