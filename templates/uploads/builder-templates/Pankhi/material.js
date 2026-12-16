// A travel-time map ties the reveal to the actual needlework. Colour and relief
// carry it along stitched branches before it spreads through blank linen.
const clamp01 = value => Math.max(0, Math.min(1, value));
const levels = 1024;
const ease = value => { const v=clamp01(value);return v*v*(3-2*v); };

function makeSurface() {
  return document.createElement('canvas');
}

function luminance(data, index) {
  return (data[index] * .21 + data[index + 1] * .72 + data[index + 2] * .07);
}

function travelField(pixelData, width, height, anchor) {
  const size = width * height;
  const cost = new Float32Array(size);
  const distance = new Float32Array(size).fill(Infinity);
  const startX = Math.round(clamp01(anchor.x) * (width - 1));
  const startY = Math.round(clamp01(anchor.y) * (height - 1));
  distance[startY * width + startX] = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const k = index * 4;
      const tone = luminance(pixelData, k);
      const chroma = (Math.max(pixelData[k], pixelData[k+1], pixelData[k+2]) -
        Math.min(pixelData[k], pixelData[k+1], pixelData[k+2])) / 255;
      const stitch = clamp01((200 - tone) / 121 + (chroma - .20) * .87);
      const flow = .99 + .16 * Math.sin(x * .103 + y * .057) + .11 * Math.cos(y * .156 - x * .036);
      cost[index] = (1.38 - .83 * stitch) * flow;
    }
  }
  // Sweep from all four corners. Diagonals give a smooth wave while the cost
  // field lets it turn through the gold outlines and around raised relief.
  for (let cycle = 0; cycle < 3; cycle++) {
    for (const [dx,dy] of [[1,1],[-1,1],[-1,-1],[1,-1]]) {
      for (let row = 0; row < height; row++) {
        const y = dy === 1 ? row : height - 1 - row;
        for (let col = 0; col < width; col++) {
          const x = dx === 1 ? col : width - 1 - col;
          const i = y * width + x;
          const px = x - dx;
          const py = y - dy;
          let best = distance[i];
          if (px >= 0 && px < width) {
            const n = i - dx;
            best = Math.min(best, distance[n] + (cost[i] + cost[n]) * .525);
          }
          if (py >= 0 && py < height) {
            const n = i - dy * width;
            best = Math.min(best, distance[n] + (cost[i] + cost[n]) * .475);
            if (px >= 0 && px < width) {
              const diagonal = n - dx;
              best = Math.min(best, distance[diagonal] + (cost[i] + cost[diagonal]) * .7071);
            }
          }
          distance[i] = best;
        }
      }
    }
  }
  let maximum = 0;
  for (const value of distance) maximum = Math.max(maximum, value);
  for (let i = 0; i < size; i++) distance[i] /= maximum || 1;
  return distance;
}

// Wet colour reaches each bundle of yarn before the actual linen surface thins
// away. The intermediate surface has the photo's registered dye colours and
// the embroidery's own high-frequency ridges, shadows and warm highlights.
function dyedLinen(target, original, photo, crop, width, height) {
  target.width=width;target.height=height;
  const ctx=target.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(original,0,0,width,height);
  const cloth=ctx.getImageData(0,0,width,height).data;
  const soft=makeSurface();
  soft.width=Math.max(2,Math.round(width/4));
  soft.height=Math.max(2,Math.round(height/4));
  soft.getContext('2d').drawImage(photo,...crop,0,0,soft.width,soft.height);
  ctx.drawImage(soft,0,0,width,height);
  const dye=ctx.getImageData(0,0,width,height);
  const colours=dye.data;
  const tones=new Uint8Array(width*height);
  for(let i=0;i<tones.length;i++) tones[i]=luminance(cloth,i*4);
  for(let y=0;y<height;y++) {
    const above=Math.max(0,y-3)*width,below=Math.min(height-1,y+3)*width;
    for(let x=0;x<width;x++) {
      const i=y*width+x,k=i*4;
      const left=Math.max(0,x-3),right=Math.min(width-1,x+3);
      const neighbours=(tones[above+left]+tones[above+right]+tones[below+left]+tones[below+right]+
        tones[y*width+left]+tones[y*width+right])/6;
      const relief=Math.max(-41,Math.min(47,(tones[i]-neighbours)*1.6));
      for(let j=0;j<3;j++) colours[k+j]=.84*colours[k+j]+.16*cloth[k+j]+relief;
    }
  }
  ctx.putImageData(dye,0,0);
}

function indexByLevel(values) {
  const offsets=new Uint32Array(levels+1);
  for(const value of values)offsets[value+1]++;
  for(let i=0;i<levels;i++)offsets[i+1]+=offsets[i];
  const cursor=offsets.slice(0,levels),order=new Uint32Array(values.length);
  for(let i=0;i<values.length;i++)order[cursor[values[i]]++]=i;
  return {offsets,order};
}

function paintBand(image,index,last,front,early,late,remaining) {
  const {offsets,order}=index;
  const low=Math.max(0,Math.floor(Math.min(front,last)-late-1));
  const high=Math.min(levels-1,Math.ceil(Math.max(front,last)+early+1));
  for(let level=low;level<=high;level++) {
    const amount=ease((front-level+early)/(early+late));
    const opacity=Math.round(255*(remaining?1-amount:amount));
    for(let p=offsets[level];p<offsets[level+1];p++) image.data[order[p]*4+3]=opacity;
  }
}

export function createMaterial(canvas, textileImage, photoImage) {
  const output = canvas.getContext('2d', {alpha:true});
  const original = makeSurface();
  const sampled = makeSurface();
  const coarse = makeSurface();
  const mask = makeSurface();
  const pigmentMask=makeSurface(), dyed=makeSurface(), tint=makeSurface();
  const maskContext = mask.getContext('2d');
  const pigmentContext=pigmentMask.getContext('2d');
  const tintContext=tint.getContext('2d');
  let alphaImage, pigmentImage, threadIndex, pigmentIndex;
  let hasDye=false;
  let previous = -1;
  let key = '';

  function resize(width, height, cloth, garden, anchor) {
    if (width <= 0 || height <= 0 || !textileImage.naturalWidth) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1, 2200 / Math.max(width,height));
    const nextKey = [width,height,dpr,cloth.x,cloth.y,garden.x,garden.y,anchor.x,anchor.y,textileImage.currentSrc || textileImage.src,
      photoImage?.currentSrc || photoImage?.src,photoImage?.naturalWidth].join('/');
    if (key === nextKey) return;
    key = nextKey;
    canvas.width = original.width = Math.max(1, Math.round(width * dpr));
    canvas.height = original.height = Math.max(1, Math.round(height * dpr));
    const scale = Math.max(width / textileImage.naturalWidth, height / textileImage.naturalHeight);
    const cropWidth = width / scale, cropHeight = height / scale;
    const cropX = (textileImage.naturalWidth - cropWidth) * cloth.x;
    const cropY = (textileImage.naturalHeight - cropHeight) * cloth.y;
    const sourceContext = original.getContext('2d');
    sourceContext.drawImage(textileImage, cropX,cropY,cropWidth,cropHeight, 0,0,original.width,original.height);
    hasDye=Boolean(photoImage?.naturalWidth);
    if(hasDye) {
      const photoScale=Math.max(width/photoImage.naturalWidth,height/photoImage.naturalHeight);
      const pw=width/photoScale,ph=height/photoScale;
      const crop=[(photoImage.naturalWidth-pw)*garden.x,(photoImage.naturalHeight-ph)*garden.y,pw,ph];
      const q=Math.min(1.5,dpr,1430/Math.max(width,height));
      tint.width=Math.max(2,Math.round(width*q));
      tint.height=Math.max(2,Math.round(height*q));
      try {
        dyedLinen(dyed,original,photoImage,crop,tint.width,tint.height);
      } catch (error) {
        if (error.name !== 'SecurityError') throw error;
        // Remote uploads can be drawn even when individual pixels cannot be read.
        // Stack the two crops to carry their colour through the same animated mask.
        dyed.width=tint.width;
        dyed.height=tint.height;
        const dye=dyed.getContext('2d');
        dye.drawImage(original,0,0,dyed.width,dyed.height);
        dye.globalAlpha=.84;
        dye.drawImage(photoImage,...crop,0,0,dyed.width,dyed.height);
        dye.globalAlpha=1;
      }
    }

    // Keep the final embroidery crisp, computing only the animated alpha at
    // this lighter resolution. Both surfaces use the exact same image crop.
    const resolution = Math.min(1.35, 780 / Math.max(width, height));
    const mw = mask.width = sampled.width = Math.max(2,Math.round(width * resolution));
    const mh = mask.height = sampled.height = Math.max(2,Math.round(height * resolution));
    const sampleContext = sampled.getContext('2d', {willReadFrequently:true});
    sampleContext.drawImage(original,0,0,mw,mh);

    const cw = coarse.width = Math.max(2,Math.round(mw/6));
    const ch = coarse.height = Math.max(2,Math.round(mh/6));
    const coarseContext = coarse.getContext('2d', {willReadFrequently:true});
    coarseContext.drawImage(original,0,0,cw,ch);
    const shades = new Uint8Array(mw*mh);
    let threadMap;
    try {
      threadMap=coarseContext.getImageData(0,0,cw,ch).data;
      const fine=sampleContext.getImageData(0,0,mw,mh).data;
      for(let i=0; i<shades.length; i++) shades[i]=luminance(fine,i*4);
    } catch (error) {
      if (error.name !== 'SecurityError') throw error;
      // Without readable silk pixels use a neutral weave starting at the same knot.
      threadMap=new Uint8ClampedArray(cw*ch*4).fill(170);
      shades.fill(170);
    }
    const field=travelField(threadMap,cw,ch,anchor);
    // The travel map and pixel values are now independent of these scratch canvases.
    sampled.width=sampled.height=coarse.width=coarse.height=1;
    const arrival = new Uint16Array(mw*mh);
    const pigmentArrival = new Uint16Array(mw*mh);
    for(let y=0;y<mh;y++) {
      const gy=y/(mh-1)*(ch-1),y0=Math.floor(gy),y1=Math.min(ch-1,y0+1);
      const fy=gy-y0;
      for(let x=0;x<mw;x++) {
        const gx=x/(mw-1)*(cw-1),x0=Math.floor(gx),x1=Math.min(cw-1,x0+1);
        const fx=gx-x0,i=y*mw+x;
        const a=field[y0*cw+x0],b=field[y0*cw+x1],c=field[y1*cw+x0],e=field[y1*cw+x1];
        const top=a+(b-a)*fx,base=c+(e-c)*fx;
        const t=top+(base-top)*fy;
        const east=shades[y*mw+Math.min(mw-1,x+3)], south=shades[Math.min(mh-1,y+3)*mw+x];
        // The source thread's own highlight and shadow release at slightly
        // different times. Intermittent oriented dashes retain the hand stitch.
        const relief=clamp01(.5+(shades[i]-(east+south)*.5)/115)-.5;
        const yarn=Math.sin(x*.37+y*.61+1.25*Math.sin(x*.024-y*.017));
        const stitchEnds=.5+.5*Math.sin(x*.094-y*.091);
        const variation=(.045*relief+.008*yarn*stitchEnds)*Math.min(1,t*18,(1-t)*14);
        arrival[i]=Math.round((levels-1)*clamp01(t+variation));
        // Darker raised stitches drink dye early even where the wave is still
        // travelling toward them. The open linen takes colour more gradually.
        pigmentArrival[i]=Math.round((levels-1)*clamp01(t*.75+.10*clamp01((shades[i]-125)/95)+variation*1.35));
      }
    }
    threadIndex=indexByLevel(arrival);
    pigmentIndex=indexByLevel(pigmentArrival);
    alphaImage=maskContext.createImageData(mw,mh);
    alphaImage.data.fill(255);
    maskContext.putImageData(alphaImage,0,0);
    pigmentMask.width=mw;pigmentMask.height=mh;
    pigmentImage=pigmentContext.createImageData(mw,mh);
    pigmentContext.putImageData(pigmentImage,0,0);
    previous=-1;
    output.globalCompositeOperation='source-over';
    output.clearRect(0,0,canvas.width,canvas.height);
    output.drawImage(original,0,0);
  }

  function draw(reveal) {
    if(!alphaImage) return;
    const at=Math.round(clamp01(reveal)*(levels-1));
    if(at===previous) return;
    const front=at*1.62-levels*.40, last=previous*1.62-levels*.40;
    paintBand(alphaImage,threadIndex,last,front,levels*.026,levels*.21,true);
    if(hasDye)paintBand(pigmentImage,pigmentIndex,last,front,levels*.395,levels*.02,false);
    previous=at;
    output.globalCompositeOperation='source-over';
    output.clearRect(0,0,canvas.width,canvas.height);
    if(at===levels-1) return;
    output.drawImage(original,0,0);
    if(!at) return;
    if(hasDye) {
      pigmentContext.putImageData(pigmentImage,0,0);
      tintContext.globalCompositeOperation='copy';
      tintContext.drawImage(dyed,0,0);
      tintContext.globalCompositeOperation='destination-in';
      tintContext.drawImage(pigmentMask,0,0,tint.width,tint.height);
      output.drawImage(tint,0,0,canvas.width,canvas.height);
    }
    maskContext.putImageData(alphaImage,0,0);
    output.globalCompositeOperation='destination-in';
    output.drawImage(mask,0,0,canvas.width,canvas.height);
    output.globalCompositeOperation='source-over';
  }
  function destroy() {
    for (const layer of [canvas,original,sampled,coarse,mask,pigmentMask,dyed,tint]) layer.width=layer.height=1;
    alphaImage=pigmentImage=threadIndex=pigmentIndex=null;
    key='';
  }
  return {resize,draw,destroy};
}
