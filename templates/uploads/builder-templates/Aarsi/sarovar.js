// Only the reflected image is displaced. The original photograph supplies the
// architecture and stays underneath the transparent strip at the waterline.
const vertexSource = `
  attribute vec2 position;
  varying vec2 uv;
  void main() {
    uv = vec2(position.x * .5 + .5, .5 - position.y * .5);
    gl_Position = vec4(position, 0., 1.);
  }`;
const fragmentSource = `
  precision highp float;
  uniform sampler2D photograph;
  uniform float shore;
  uniform float clock;
  varying vec2 uv;
  void main() {
    float depth = clamp((uv.y - shore) / (1. - shore), 0., 1.);
    float fade = smoothstep(0., .10, depth);
    float perspective = log(1. + 6. * depth) * 47.;
    float strength = (.24 + .76 * depth) * fade;
    float reach = sin(uv.x * 5.3 + depth * 7.8 - clock * .68);
    float swell = sin(perspective + uv.x * 4.2 + .85 * reach - clock * 2.45);
    float cross = sin(perspective * 1.69 - uv.x * 7.1 + reach + clock * 1.82);
    float small = sin(perspective * 2.58 + uv.x * 11. + clock * 2.95);
    vec2 shift = vec2((swell + .45 * cross + .16 * small) * .0092,
                      (cross + .45 * swell) * .00255) * strength;
    // The stationary shore mask protects the island, bridge and foreground.
    // Sampling the displaced alpha too keeps their colours out of the wave.
    float water = texture2D(photograph, uv).a;
    vec4 reflected = texture2D(photograph, clamp(uv + shift, vec2(0., shore), vec2(1.)));
    vec3 colour = reflected.rgb;
    // A tilted ripple catches more or less of the gold already in the water.
    float glint = (.034 * swell + .020 * small) * strength;
    colour *= 1. + glint;
    gl_FragColor = vec4(colour, fade * water * reflected.a);
  }`;

function webglRenderer(canvas) {
  const gl = canvas.getContext('webgl', {alpha:true, antialias:false, depth:false,
    stencil:false, premultipliedAlpha:false, preserveDrawingBuffer:false, powerPreference:'low-power'});
  if (!gl) return null;
  function compile(type,source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error('Shader unavailable');
    return shader;
  }
  // A single texture and a single water quad are shared by all three views.
  const program = gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
    const shader=compile(type,source); gl.attachShader(program,shader); gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error('Water program unavailable');
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const time=gl.getUniformLocation(program,'clock'), shore=gl.getUniformLocation(program,'shore');
  return {
    destroy() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
    prepare(photo,line) {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);
      gl.uniform1f(shore,line);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0,0,canvas.width,Math.ceil((1-line)*canvas.height));
    },
    draw(seconds) { gl.uniform1f(time,seconds); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); }
  };
}

// Canvas 2D path for devices without a usable WebGL context. Pre-size the
// photograph once, then refract successive narrow strips at its native scale.
function stripRenderer(canvas) {
  const ctx=canvas.getContext('2d');
  if (!ctx) return null;
  const backing=document.createElement('canvas'), base=backing.getContext('2d');
  let rows=[], margin=0, stillMask=null;
  return {
    cpu:true,
    prepare(photo,line,mask) {
      const w=canvas.width,h=canvas.height;
      stillMask=null;
      if (mask) {
        stillMask=document.createElement('canvas');
        stillMask.width=w; stillMask.height=h;
        stillMask.getContext('2d').drawImage(mask,0,0,w,h);
      }
      margin=Math.ceil(w*.017)+2;
      backing.width=w+margin*2; backing.height=h;
      base.drawImage(photo,margin,0,w,h);
      base.drawImage(backing,margin,0,1,h,0,0,margin,h);
      base.drawImage(backing,margin+w-1,0,1,h,margin+w,0,margin,h);
      const horizon=h*line;
      // Subpixel source coordinates keep highlights moving even on a narrow phone.
      const thickness=Math.max(2,Math.round(h/620));
      rows=[];
      for(let y=Math.ceil(horizon);y<h;y+=thickness) {
        const depth=(y-horizon)/(h-horizon);
        const u=Math.min(1,depth/.10), fade=u*u*(3-2*u);
        rows.push({y,h:Math.min(thickness,h-y),depth,phase:Math.log1p(6*depth)*47,fade,
          strength:(.24+.76*depth)*fade});
      }
    },
    draw(seconds) {
      const w=canvas.width,h=canvas.height;
      // Copy over each scanline, including semitransparent shoreline pixels,
      // so alpha never builds up in the blend with the original photograph.
      const first=rows[0]?.y||0;
      ctx.clearRect(0,first,w,h-first);
      for(const row of rows) {
        const reach=Math.sin(2.7+row.depth*7.8-seconds*.68);
        const swell=Math.sin(row.phase+2.1+.85*reach-seconds*2.45);
        const cross=Math.sin(row.phase*1.69-3.55+reach+seconds*1.82);
        const small=Math.sin(row.phase*2.58+5.5+seconds*2.95);
        const dx=(swell+.45*cross+.16*small)*.0092*w*row.strength;
        const dy=(cross+.45*swell)*.00255*h*row.strength;
        ctx.globalAlpha=row.fade;
        ctx.drawImage(backing,margin+dx,Math.max(first,Math.min(h-row.h,row.y+dy)),w,row.h,0,row.y,w,row.h);
      }
      ctx.globalAlpha=1;
      if (stillMask) {
        ctx.globalCompositeOperation='destination-in';
        ctx.drawImage(stillMask,0,0);
        ctx.globalCompositeOperation='source-over';
      }
    }
  };
}

export function initSarovar(image,canvas,{signal,waterline={portrait:.683,wide:.684},waterMasks,mirror,flight}={}) {
  if (!image || !canvas) return ()=>{};
  const home=canvas.parentElement;
  const anchor=document.createComment('sarovar water');
  home.insertBefore(anchor,canvas);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const wide=matchMedia('(min-aspect-ratio:6/5)');
  let mode=false, source='', engine=null, frame=0, last=0, seconds=0, failed=false;

  function fitCanvas() {
    canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',
      borderRadius:'inherit',pointerEvents:'none',display:'none'});
  }
  fitCanvas();
  function position() {
    const target=mode==='mirror'?mirror:mode==='flight'?flight:image;
    if (!target) return;
    const css=target===image ? getComputedStyle(image).objectPosition :
      target.style.backgroundPosition || getComputedStyle(target).backgroundPosition;
    if (canvas.style.objectPosition!==css) canvas.style.objectPosition=css;
  }
  const masks=new Map();
  function getMask(url) {
    if (!masks.has(url)) {
      const mask=new Image();
      masks.set(url,mask);
      mask.addEventListener('load',sync,{once:true,signal});
      mask.src=url;
    }
    return masks.get(url);
  }
  function waterOnly(photo,mask) {
    const plate=document.createElement('canvas');
    plate.width=canvas.width; plate.height=canvas.height;
    const ctx=plate.getContext('2d');
    ctx.drawImage(photo,0,0,plate.width,plate.height);
    ctx.globalCompositeOperation='destination-in';
    ctx.drawImage(mask,0,0,plate.width,plate.height);
    return plate;
  }
  function load() {
    if (!image.complete || !image.naturalWidth) return false;
    if (source===image.currentSrc && engine) return true;
    const size=image.naturalWidth>image.naturalHeight?'wide':'portrait';
    const url=waterMasks?.[size], mask=url?getMask(url):null;
    if (mask && (!mask.complete || !mask.naturalWidth)) return false;
    try {
      if (!engine) {
        try { engine=webglRenderer(canvas); }
        catch {
          // A WebGL canvas cannot switch its context type. Keep its mount.
          const clean=canvas.cloneNode(false);
          canvas.replaceWith(clean); canvas=clean;
          fitCanvas();
        }
        if (!engine) engine=stripRenderer(canvas);
      }
      if (!engine) { failed=true; return false; }
      const length=engine.cpu ? Math.min(1100, Math.max(640, Math.max(innerWidth,innerHeight)*Math.min(devicePixelRatio,1.25))) : 1440;
      const scale=Math.min(1,length/Math.max(image.naturalWidth,image.naturalHeight));
      canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
      const line=typeof waterline==='number'?waterline : waterline[size];
      engine.prepare(mask?waterOnly(image,mask):image,line,mask);
      source=image.currentSrc;
      return true;
    } catch { failed=true; return false; }
  }
  function tick(stamp) {
    frame=0;
    if (!mode || failed || document.hidden || reduce.matches) return;
    const elapsed=stamp-last;
    if (!last || elapsed>=32) {
      if (last) seconds+=Math.min(elapsed,90)/1000;
      last=stamp;
      engine.draw(seconds);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame); frame=0;
    // Water masks are calibrated only for the two supplied photographs.
    if (signal.aborted || !mode || document.hidden || reduce.matches || failed ||
        image.hasAttribute('data-ea-custom-image') || !load()) {
      canvas.style.display='none'; last=0; return;
    }
    position();
    engine.draw(seconds);
    canvas.style.display='block';
    frame=requestAnimationFrame(tick);
  }
  image.addEventListener('load',sync,{signal});
  wide.addEventListener('change',sync,{signal});
  reduce.addEventListener('change',sync,{signal});
  document.addEventListener('visibilitychange',sync,{signal});
  canvas.addEventListener('webglcontextlost',()=>{failed=true;sync()},{signal});
  const framing = new MutationObserver(sync);
  framing.observe(image,{attributes:true,attributeFilter:['style','data-ea-custom-image']});
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    framing.disconnect();
    engine?.destroy?.();
    masks.clear();
    canvas.width = canvas.height = 1;
  },{once:true});
  return function setVisible(next) {
    if (next===true) next='portrait';
    if ((next==='mirror'&&!mirror)||(next==='flight'&&!flight)) next=false;
    if (next===mode) {
      if (mode==='flight') position();
      return;
    }
    mode=next;
    if (mode==='portrait') anchor.after(canvas);
    if (mode==='mirror') mirror.append(canvas);
    if (mode==='flight') flight.append(canvas);
    sync();
  };
}
