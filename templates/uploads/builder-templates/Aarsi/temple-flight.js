// The ring is registered to the architecture in each photograph, in image-space units.
const plates = {
  portrait: { cx:.545, cy:.563, rx:.317, ry:.068, shrineWidth:.50, mask:'assets/shrine-silhouette.png' },
  wide:     { cx:.505, cy:.549, rx:.170, ry:.060, shrineWidth:.21, mask:'assets/shrine-silhouette-wide.png' }
};

const birds = [
  { phase:.03, period:10.7, radius:.99, height: .004, size:1.00 },
  { phase:.09, period:10.9, radius:1.04,height:-.010, size:.89 },
  { phase:.28, period:12.2, radius:.93, height:-.021, size:.93 },
  { phase:.46, period:11.6, radius:1.06,height: .011, size:.96 },
  { phase:.65, period:13.2, radius:.92, height:-.004, size:.91 },
  { phase:.76, period:11.4, radius:1.10,height:-.043, size:.88 },
  { phase:.91, period:12.5, radius:.98, height: .018, size:.97 }
];

const turn = 2 * Math.PI;
function smooth(lo, hi, value) {
  const t = Math.max(0, Math.min(1, (value-lo)/(hi-lo)));
  return t*t*(3-2*t);
}

function project(bird, index, seconds, plate, width, height) {
  const pace = turn * (bird.phase + seconds / bird.period);
  const angle = pace + .043 * Math.sin(2*pace + index);
  const side = Math.cos(angle), depth = Math.sin(angle);
  const perspective = 1 / (1 - .13*depth);
  const radius = bird.radius * (1 + .023*Math.sin(pace*3 + index));
  const x = plate.cx + plate.rx * radius * side * perspective;
  const wingTime = seconds*(2.65 + index*.10) + index*.43;
  const gliding = wingTime % 4.2 > 3.4;
  const wingLift = gliding ? 0 : .0009 * Math.sin(turn*wingTime);
  const y = plate.cy + (plate.ry * depth + bird.height) * perspective
    + .009*side + .004*Math.sin(2*pace + index) + wingLift;
  // Differentiate the projected circle so the body banks and turns through each end.
  const heading = (-depth + .13) * perspective;
  const closeness = (depth+1)/2;
  const size = width * plate.shrineWidth * bird.size * (.069 + .056*closeness);
  return { x:x*width, y:y*height, depth, heading, towards:side>0,
    tilt:.18*side*heading + .065*Math.sin(2*angle+index), size,
    opacity:.76 + .20*closeness, frame:gliding ? 2 : Math.floor((wingTime%1)*6) };
}

function paintBird(ctx, atlas, bird) {
  const profile = smooth(.55,.80,Math.abs(bird.heading));
  const right = smooth(-.12,.12,bird.heading);
  const obliqueRow = bird.towards ? 1 : 2;
  const width = bird.size, height = width*260/256;
  function draw(row, weight, facing) {
    if (weight < .012) return;
    ctx.save();
    ctx.globalAlpha = bird.opacity*weight;
    ctx.scale(facing,1);
    ctx.drawImage(atlas,bird.frame*256,row*260,256,260,-width/2,-height*142/260,width,height);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(bird.x,bird.y);
  ctx.rotate(bird.tilt);
  draw(0,profile, bird.heading>=0 ? 1 : -1);
  draw(obliqueRow,(1-profile)*right,1);
  draw(obliqueRow,(1-profile)*(1-right),-1);
  ctx.restore();
}

export function initTempleFlight(photo, canvas, signal) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const temple = canvas.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const masks = new Map();
  const atlas = new Image();
  let mode = false, seconds = 0, lastFrame = 0, frameId = 0;
  let previous = [];
  let plate, mask;

  function arrange() {
    const isWide = photo.naturalWidth > photo.naturalHeight;
    plate = isWide ? plates.wide : plates.portrait;
    if (!masks.has(plate.mask)) {
      const image = new Image();
      image.onload = refresh;
      masks.set(plate.mask,image);
      image.src = plate.mask;
    }
    mask = masks.get(plate.mask);
    if (!mask.naturalWidth || !atlas.naturalWidth) return false;
    if (canvas.width !== photo.naturalWidth || canvas.height !== photo.naturalHeight) {
      canvas.width = photo.naturalWidth;
      canvas.height = photo.naturalHeight;
      ctx.imageSmoothingQuality = 'high';
      previous = [];
    }
    return true;
  }

  function draw() {
    for (const b of previous) ctx.clearRect(b.x-b.size,b.y-b.size,2*b.size,2*b.size);
    const posed = birds.map((bird,i)=>project(bird,i,seconds,plate,canvas.width,canvas.height))
      .sort((a,b)=>a.depth-b.depth);
    // Clip only the rear pass against the real domes, bridge and façade.
    ctx.save();
    ctx.beginPath();
    for (const bird of posed) {
      if (bird.depth>=0) break;
      paintBird(ctx,atlas,bird);
      ctx.rect(bird.x-bird.size,bird.y-bird.size,2*bird.size,2*bird.size);
    }
    ctx.clip();
    ctx.globalCompositeOperation='destination-out';
    ctx.drawImage(mask,0,0,canvas.width,canvas.height);
    ctx.restore();
    for (const bird of posed) {
      if (bird.depth>=0) paintBird(ctx,atlas,bird);
    }
    previous = posed;
  }

  function align() {
    const position = getComputedStyle(photo).objectPosition;
    if (canvas.style.objectPosition !== position) canvas.style.objectPosition = position;
  }

  function tick(now) {
    if (now-lastFrame >= 32) {
      if (lastFrame) seconds += Math.min(now-lastFrame,100)/1000;
      lastFrame = now;
      draw();
    }
    frameId = requestAnimationFrame(tick);
  }

  function refresh() {
    cancelAnimationFrame(frameId);
    lastFrame = 0;
    // Preserve the real dome silhouette only on the corresponding plate.
    if (signal.aborted || !mode || document.hidden || photo.hasAttribute('data-ea-custom-image') ||
        !photo.naturalWidth || !arrange()) {
      canvas.style.display = 'none';
      return;
    }
    align();
    draw();
    canvas.style.display = 'block';
    if (!reduced.matches) frameId = requestAnimationFrame(tick);
  }

  atlas.onload = refresh;
  atlas.src = 'assets/pigeon-turns.webp';
  photo.addEventListener('load',refresh,{signal});
  document.addEventListener('visibilitychange',refresh,{signal});
  reduced.addEventListener('change',refresh,{signal});
  const framing = new MutationObserver(refresh);
  framing.observe(photo,{attributes:true,attributeFilter:['style','data-ea-custom-image']});
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frameId);
    framing.disconnect();
    atlas.onload = null;
    for (const mask of masks.values()) mask.onload = null;
    masks.clear();
    canvas.width = canvas.height = 1;
  },{once:true});
  return function setView(next) {
    if (next === mode) return;
    mode = next;
    if (mode) {
      temple.append(canvas);
    } else {
      seconds = 0;
    }
    refresh();
  };
}
