/* A small articulated skin, in nose-to-tail coordinates. The outer canvas
   owns the clock and pixel ratio, so a paused pond holds its exact pose. */
window.padmaKoi = function (image,constrained) {
  'use strict';
  if (!image?.naturalWidth || !image.naturalHeight) return () => {};
  const { sin, cos, PI } = Math;
  const length=constrained?144:192, joints=constrained?17:22;
  const breadth = length * image.naturalWidth / image.naturalHeight;
  const canvas = document.createElement('canvas');
  const brush = canvas.getContext('2d', {willReadFrequently:true});
  if (!brush) return () => {};
  const sw = canvas.width = Math.ceil(breadth * 2);
  const sh = canvas.height = length * 2;
  brush.drawImage(image,0,0,sw,sh);
  const skin = new Uint32Array(brush.getImageData(0,0,sw,sh).data.buffer);
  const width = canvas.width = Math.ceil(breadth + length * .52);
  const height = canvas.height = Math.ceil(length * 1.38);
  const frame = brush.createImageData(width,height);
  const pixels = new Uint32Array(frame.data.buffer);

  // Adjacent triangles use the same joint endpoints. Sampling each pixel
  // once preserves the translucent fringe without dark overlapping bands.
  function triangle(a,b,c,row,reverse) {
    const dx=b.x-a.x, dy=b.y-a.y, ex=c.x-a.x, ey=c.y-a.y;
    const det=dx*ey-dy*ex;
    if (det < .001) return;
    const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x)));
    const x1=Math.min(width-1,Math.floor(Math.max(a.x,b.x,c.x)));
    const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y)));
    const y1=Math.min(height-1,Math.floor(Math.max(a.y,b.y,c.y)));
    for(let y=y0;y<=y1;y++){
      let u=((x0-a.x)*ey-(y-a.y)*ex)/det;
      let v=((y-a.y)*dx-(x0-a.x)*dy)/det;
      for(let x=x0;x<=x1;x++,u+=ey/det,v-=dy/det){
        if (u<-.00001 || v<-.00001 || u+v>1.00001) continue;
        const sx=Math.round((reverse?1-u:u)*(sw-1));
        const sy=Math.round((row+(reverse?1-v:v))*(sh-1)/joints);
        pixels[y*width+x]=skin[sy*sw+sx];
      }
    }
  }

  function swim(phase,turn,t) {
    pixels.fill(0);
    let x=width*.5, y=(height-length)*.5, left, right;
    for (let i=0;i<=joints;i++){
      const s=i/joints;
      // A travelling muscular stroke, with most flex behind the belly.
      // Integrating the tangent keeps each segment a constant length.
      const stroke=phase-5.3*s;
      const bend=turn*(s-.42)+(.045+.09*s+.66*s*s*s)*sin(stroke);
      if(i){
        x+=sin(bend)*length/joints;
        y+=cos(bend)*length/joints;
      }
      const fin=Math.exp(-150*(s-.34)**2);
      const half=breadth*.5*(1+fin*.056*cos(phase*1.5)-.09*s*s*cos(stroke)**2);
      const nx=half*cos(bend), ny=-half*sin(bend);
      const l={x:x-nx,y:y-ny}, r={x:x+nx,y:y+ny};
      if(i){
        triangle(left,right,l,i-1,false);
        triangle(r,l,right,i-1,true);
      }
      left=l;right=r;
    }
    brush.putImageData(frame,0,0);
    brush.globalCompositeOperation='source-atop';
    brush.fillStyle='rgba(83,194,173,.105)';
    brush.fillRect(0,0,width,height);
    // Moving caustic light stays on the skin as it slips under the water.
    const beam=brush.createLinearGradient(0,0,width*.32,height);
    const spot=.49+.37*sin(t*1.73);
    beam.addColorStop(spot-.085,'rgba(255,250,205,0)');
    beam.addColorStop(spot,'rgba(255,250,205,.34)');
    beam.addColorStop(spot+.085,'rgba(255,250,205,0)');
    brush.fillStyle=beam;
    brush.fillRect(0,0,width,height);
  }

  function draw(ctx,w,h,t) {
    if (!(w>0 && h>0)) return;
    for(let i=0;i<2;i++){
      const side=i?-1:1;
      const progress=(t/20.8+.222+i*.5)%1;
      if(progress>.645) continue;
      const u=progress/.645;
      const arc=1.48*w;
      const inset=arc*u*(1-u)-.226*w;
      const size=w*(i ? .228 : .264);
      if(inset < -size*.69) continue;
      const dx=side*arc*(1-2*u), dy=-side*.54*h;
      const turn=2*side*arc*dy*size/Math.hypot(dx,dy)**3;
      const beat=t*2*PI*(i ? .86 : .73)+.55*sin(t*1.3)+i;
      swim(beat,Math.max(-.72,Math.min(.72,turn)),t);
      ctx.save();
      ctx.translate((i?w:0)+side*inset,(i ? .36 : .9)*h+dy*u);
      ctx.rotate(Math.atan2(dx,-dy));
      ctx.globalAlpha*=i ? .68 : .79;
      const unit=size/length;
      const matrix=ctx.getTransform();
      const feather=size*.052*Math.hypot(matrix.a,matrix.b);
      ctx.shadowColor='rgba(20,87,73,.27)';
      ctx.shadowBlur=feather;
      ctx.shadowOffsetY=feather;
      ctx.drawImage(canvas,-width*unit*.5,-height*unit*.5,width*unit,height*unit);
      ctx.restore();
    }
  }
  draw.release=()=>{canvas.width=canvas.height=1};
  return draw;
};
