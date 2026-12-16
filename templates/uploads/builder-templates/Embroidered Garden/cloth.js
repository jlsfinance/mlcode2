import {curtainCenterAt,curtainProgress,resamplePath} from './curtain-motion.js?v=fluid-scene-v13';
// Cloth, trim and loose cords are separate generated components. The pearls never deform.
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const LEFT=20,TOP=140;
const sourceV=v=>v<=.595?v*.58/.595:.58+(v-.595)*.42/.405;
export class ClothCurtains{
 constructor(canvas,legacyTrim){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:true});this.panel=document.createElement('canvas');this.panelContext=this.panel.getContext('2d',{alpha:true});this.renderScale=0;this.setScale(1);this.ready=false;this.last=-1;canvas.dataset.renderer='continuous-mirrored-cloth';if(legacyTrim)legacyTrim.hidden=true;}
 mapY(y){return y<=TOP?y:TOP+(y-TOP)*((this.upperHeight||1000)-TOP)/(1000-TOP);}
 setScale(value,sceneHeight=1920,upperHeight=1000){
  const scale=Math.max(.25,Math.min(1,value));if(Math.abs(scale-this.renderScale)<.01&&this.sceneHeight===sceneHeight&&this.upperHeight===upperHeight)return;
  this.renderScale=scale;this.sceneHeight=sceneHeight;this.upperHeight=upperHeight;this.panelHeight=this.mapY(1080);
  this.canvas.width=Math.ceil(1080*scale);this.canvas.height=Math.ceil(sceneHeight*scale);this.panel.width=Math.ceil(540*scale);this.panel.height=Math.ceil(this.panelHeight*scale);
  this.ctx.setTransform(scale,0,0,scale,0,0);this.panelContext.setTransform(scale,0,0,scale,0,0);this.last=-1;this.canvas.dataset.pixelScale=scale.toFixed(3);
 }
 setTextures(closed,fabric,pearl){
  this.closed=closed;this.fabric=fabric;this.pearl=pearl;this.pearlStamp=this.buildPearlStamp(pearl);
  // Align the independently generated material's fold phase to the observed closed panel.
  const atlas=document.createElement('canvas');atlas.width=520;atlas.height=closed.naturalHeight;const ac=atlas.getContext('2d');
  const source=[0,29,90,139,192,245,298,350,404,447,501,520],target=[0,60,107,156,206,256,303,353,400,445,493,520];
  for(let i=0;i<source.length-1;i++)ac.drawImage(closed,source[i]/520*closed.naturalWidth,0,(source[i+1]-source[i])/520*closed.naturalWidth,closed.naturalHeight,target[i],0,target[i+1]-target[i],atlas.height);
  this.closedAtlas=atlas;const probe=document.createElement('canvas');probe.width=fabric.naturalWidth;probe.height=fabric.naturalHeight;const pc=probe.getContext('2d',{willReadFrequently:true});pc.drawImage(fabric,0,0);const data=pc.getImageData(0,0,probe.width,probe.height).data;this.profile=[];
  for(let i=0;i<=360;i++){const y=Math.min(probe.height-1,Math.round(sourceV(i/360)*probe.height));let edge=0;for(let x=0;x<probe.width;x++)if(data[(y*probe.width+x)*4+3]>32)edge=x+1;this.profile.push(edge/probe.width);}
  this.ready=true;this.last=-1;
 }
 ratio(v){const z=Math.max(0,Math.min(360,v*360)),i=Math.floor(z);return mix(this.profile[i],this.profile[Math.min(360,i+1)],z-i)}
 point(t,v){const lower=curtainProgress(t,900),outerY=1055-42*lower,y=TOP+v*(outerY-TOP),cornerY=1052-112*(1-(1-lower)**2),cornerX=curtainCenterAt(t,900)+20*ease(lower/.1);let x,progress;
  if(y<=900){x=curtainCenterAt(t,y);progress=curtainProgress(t,y)}else if(y<=cornerY){x=mix(curtainCenterAt(t,900),cornerX,(y-900)/(cornerY-900));progress=lower}else{x=LEFT+9+(cornerX-LEFT-9)*Math.sqrt(Math.max(0,(outerY-y)/(outerY-cornerY)));progress=lower;}
  return {x,y:this.mapY(y),clothX:Math.max(LEFT,x-5.2*progress),progress};
 }
 buildPearlStamp(pearl){
  // Measure the opaque central sphere, excluding floating alpha fringe pixels.
  const probe=document.createElement('canvas');probe.width=pearl.naturalWidth;probe.height=pearl.naturalHeight;
  const p=probe.getContext('2d',{willReadFrequently:true});p.drawImage(pearl,0,0);const rgba=p.getImageData(0,0,probe.width,probe.height).data,cx=Math.floor(probe.width/2),cy=Math.floor(probe.height/2);
  const axis=horizontal=>{const n=horizontal?probe.width:probe.height;let first=0,last=n-1;const solid=i=>rgba[((horizontal?cy:i)*probe.width+(horizontal?i:cx))*4+3]>220;while(first<n-1&&!solid(first))first++;while(last>first&&!solid(last))last--;return[first,last]};
  const [sx,ex]=axis(true),[sy,ey]=axis(false),stamp=document.createElement('canvas');stamp.width=stamp.height=128;const c=stamp.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  // Contact shading is baked once, rather than blurring each animated bead.
  c.save();c.shadowColor='rgba(72,61,46,.28)';c.shadowBlur=4;c.shadowOffsetX=2;c.shadowOffsetY=5;c.fillStyle='#e4dfd5';c.beginPath();c.arc(64,64,47.5,0,Math.PI*2);c.fill();c.restore();
  c.save();c.beginPath();c.arc(64,64,48,0,Math.PI*2);c.clip();c.drawImage(pearl,sx,sy,ex-sx+1,ey-sy+1,16,16,96,96);c.restore();return stamp;
 }
 drawPearl(x,y,alpha=1){const d=14.2*128/96;this.ctx.globalAlpha=alpha;this.ctx.drawImage(this.pearlStamp,x-d/2,y-d/2,d,d);}
 render(seconds){if(!this.ready)return;const t=Math.max(5.05,Math.min(10,seconds));if(t===this.last)return;this.last=t;const start=performance.now(),c=this.panelContext,q=curtainProgress(t),material=ease((q-.55)/.45),maxV=1,rows=112,path=[];
  c.clearRect(0,0,540,this.panelHeight||1080);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const bands=[];for(let i=0;i<rows;i++){const v=maxV*i/rows,V=maxV*(i+1)/rows,mid=(v+V)/2;bands.push({v,V,mid,a:this.point(t,v),b:this.point(t,V),m:this.point(t,mid)})}
  c.save();
   for(const {v,V,mid,a,b,m} of bands){const w=m.clothX-LEFT,dy=b.y-a.y;if(w<=.2||dy<=0)continue;
    // Extend the source by the same fraction as the coverage overlap: no per-band stretch.
    const cover=.65,ratio=(dy+cover)/dy,sy=v*this.closed.naturalHeight,sh=(V-v)*this.closed.naturalHeight;
    c.globalAlpha=1;
    // Exponential compression leaves the outer folds in place while gathering inner folds.
    const R=520/w;let curve=0;if(R>1.005){let lo=0,hi=Math.min(60,R*2);for(let j=0;j<10;j++){const z=(lo+hi)/2;if(z/(1-Math.exp(-z))<R)lo=z;else hi=z}curve=(lo+hi)/2}
    const denominator=curve>0?1-Math.exp(-curve):1,position=u=>curve>0?w*(1-Math.exp(-curve*u))/denominator:w*u,columns=12;
    for(let j=0;j<columns;j++){const u=j/columns,U=(j+1)/columns,x=position(u),right=position(U),dw=right-x;if(dw<.12)continue;const xCover=.35,srcW=(U-u)*520*(dw+xCover)/dw;c.drawImage(this.closedAtlas,u*520,sy,Math.min(srcW,520-u*520),Math.min(sh*ratio,this.closed.naturalHeight-sy),LEFT+x,a.y,dw+xCover,dy+cover)}
    if(material>0){const fy=sourceV(v)*this.fabric.naturalHeight,fh=(sourceV(V)-sourceV(v))*this.fabric.naturalHeight,sw=this.ratio(mid)*this.fabric.naturalWidth;if(sw>1&&fh>0){c.globalAlpha=material;c.drawImage(this.fabric,0,fy,sw,Math.min(fh*ratio,this.fabric.naturalHeight-fy),LEFT,a.y,w,dy+cover)}}
   }c.restore();
  this.ctx.globalAlpha=1;this.ctx.clearRect(0,0,1080,this.sceneHeight||1920);this.ctx.drawImage(this.panel,0,0,540,this.panelHeight||1080);this.ctx.save();this.ctx.translate(1080,0);this.ctx.scale(-1,1);this.ctx.drawImage(this.panel,0,0,540,this.panelHeight||1080);this.ctx.restore();
  c.globalAlpha=1;const maxOffset=7*(1-q);for(let i=0;i<=240;i++){const v=maxV*i/240,p=this.point(t,v);path.push({x:p.x-maxOffset,y:p.y})}const last=path.at(-1);path.push({x:LEFT+9,y:last.y});
  const trim=resamplePath(path,14.5);for(const p of trim){this.drawPearl(p.x,p.y);this.drawPearl(1080-p.x,p.y)}
  // The loose pearl ties remain round and hang freely outside the gathered fabric.
  const cordAlpha=ease((q-.12)/.5);if(cordAlpha>0){const x=curtainCenterAt(t,675)+6,endX=x+116*q,endY=683+267*ease(q/.8),cord=[];for(let i=0;i<=64;i++){const u=i/64;cord.push({x:(1-u)*(1-u)*x+2*(1-u)*u*(x+55*q)+u*u*endX,y:this.mapY((1-u)*(1-u)*683+2*(1-u)*u*780+u*u*endY)})}for(const p of resamplePath(cord,15)){this.drawPearl(p.x,p.y,cordAlpha);this.drawPearl(1080-p.x,p.y,cordAlpha)}}
  c.globalAlpha=1;this.ctx.globalAlpha=1;this.canvas.dataset.tieX=curtainCenterAt(t,675).toFixed(2);this.canvas.dataset.pearlDiameter='14.2';this.canvas.dataset.drawMs=(performance.now()-start).toFixed(2);this.canvas.dataset.drawCount=String((Number(this.canvas.dataset.drawCount)||0)+1);
 }
}
