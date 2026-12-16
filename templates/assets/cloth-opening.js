/* Lilac's original two-stage cloth choreography, rendered only on request. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LilacClothOpening = api;
})(typeof window === 'object' ? window : globalThis, function () {
  'use strict';
  const H = 32 / 9;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  function phase(time) {
    if (time < .75) return 'closed-hold';
    if (time < 4.4) return 'outer-peel';
    if (time < 5.25) return 'inner-hold';
    if (time < 9.6) return 'inner-gather';
    return time < 10 ? 'final-hold' : 'finished';
  }
  function outerPosition(side, u, v, time) {
    const p = ease((time - .75) / 3.65);
    const theta = p * (3.25 + .22 * Math.sin(Math.PI * v));
    const dx = theta < .0001 ? u : Math.sin(theta * u) / theta;
    const dz = theta < .0001 ? 0 : (1 - Math.cos(theta * u)) / theta;
    return {
      x: side * (1 - dx + .16 * p * p),
      y: (v - .5) * H + .045 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * Math.sin(p * Math.PI),
      z: .41 + dz + .016 * Math.sin(5 * Math.PI * u) * Math.sin(Math.PI * p) * Math.sin(Math.PI * v),
    };
  }
  function innerPosition(side, u, v, time) {
    const p = ease((time - 5.25) / 4.35);
    const waist = Math.pow(Math.sin(Math.PI * v), 1.2);
    const width = 1.012 * (1 - p * .98);
    const hem = .09 * Math.sin(Math.PI * p) * (1 - v) ** 2;
    return {
      x: side * (1.006 + .21 * p - u * width * (1 - .45 * waist * Math.sin(Math.PI * p))),
      y: .10 + v * (H / 2 + .04 - .10) + hem * Math.sin(Math.PI * u / 2),
      z: .14 + (.032 + .014 * p) * Math.sin(u * Math.PI * 16 + v * .2) + .11 * waist * Math.sin(Math.PI * p) * u,
    };
  }
  function claspPose(time) {
    const point = outerPosition(-1, 1, .52, time);
    const angle = -ease((time - .75) / 3.65) * (3.25 + .22 * Math.sin(Math.PI * .52)) * 180 / Math.PI;
    return { x: (point.x + 1) / 2, y: .5 - point.y / H, angle, visible: time < 4.6 && Math.cos(angle * Math.PI / 180) > 0 };
  }
  function pearlLayout(width, height) {
    const diameter = Math.max(1.4, Math.min(5.5, height * .0055));
    const spacing = diameter * 1.35;
    const count = length => Math.max(2, Math.min(256, Math.ceil(length / spacing) + 1));
    return { diameter, vertical: count(height * .472), hem: count(width * .5) };
  }
  function fail(message, code = 'LILAC_WEBGL_UNAVAILABLE') { const error = new Error(message); error.code = code; return error; }

  const vertexSource = `
    precision highp float;
    attribute vec2 a_uv;
    uniform mediump float u_time, u_side, u_kind, u_pointSize;
    varying mediump vec2 v_uv;
    varying mediump vec3 v_normal, v_world;
    const float PI = 3.141592653589793;
    const float H = 3.555555555555556;
    float ease(float t) { t=clamp(t,0.0,1.0); return t*t*(3.0-2.0*t); }
    vec3 position(vec2 uv) {
      float u=uv.x, v=uv.y;
      if (u_kind > 2.5 && u_kind < 3.5) return vec3(u*2.0-1.0,(v-.5)*H,.32);
      if (u_kind < .5) {
        float p=ease((u_time-.75)/3.65);
        float theta=p*(3.25+.22*sin(PI*v));
        float dx=theta<.0001 ? u : sin(theta*u)/theta;
        float dz=theta<.0001 ? 0.0 : (1.0-cos(theta*u))/theta;
        return vec3(u_side*(1.0-dx+.16*p*p), (v-.5)*H+.045*sin(PI*u)*sin(PI*v)*sin(p*PI),
          .41+dz+.016*sin(5.0*PI*u)*sin(PI*p)*sin(PI*v));
      }
      float p=ease((u_time-5.25)/4.35);
      float waist=pow(max(0.0,sin(PI*v)),1.2);
      float width=1.012*(1.0-p*.98);
      float hem=.09*sin(PI*p)*(1.0-v)*(1.0-v);
      return vec3(u_side*(1.006+.21*p-u*width*(1.0-.45*waist*sin(PI*p))),
        .10+v*(H*.5+.04-.10)+hem*sin(PI*u*.5),
        .14+(.032+.014*p)*sin(u*PI*16.0+v*.2)+.11*waist*sin(PI*p)*u);
    }
    void main() {
      vec3 p=position(a_uv);
      vec3 du=position(a_uv+vec2(.0005,0.0))-p;
      vec3 dv=position(a_uv+vec2(0.0,.0005))-p;
      v_normal=normalize(cross(du,dv))*(u_side>0.0 ? -1.0 : 1.0);
      if (u_kind > 1.5 && u_kind < 2.5) p.z+=.026;
      if (u_kind > 3.5) p.z+=.022;
      v_world=p;
      v_uv=u_kind>2.5 && u_kind<3.5 ? a_uv : vec2(u_side<0.0 ? a_uv.x*.5 : 1.0-a_uv.x*.5,a_uv.y);
      gl_Position=vec4(p.x,p.y*2.0/H,-p.z*.7,1.0);
      gl_PointSize=u_pointSize;
    }`;
  const fragmentSource = `
    precision mediump float;
    uniform sampler2D u_texture;
    uniform float u_kind, u_time;
    varying vec2 v_uv;
    varying vec3 v_normal, v_world;
    void main() {
      if (u_kind>2.5 && u_kind<3.5) {
        vec4 color=texture2D(u_texture,v_uv);
        if(color.a<.005) discard;
        gl_FragColor=color; return;
      }
      if(u_kind>1.5 && u_kind<2.5) {
        vec2 p=gl_PointCoord*2.0-1.0;
        float r=dot(p,p); if(r>1.0) discard;
        float light=.70+.30*sqrt(max(0.0,1.0-r))+.12*(-p.x-p.y);
        gl_FragColor=vec4(vec3(.96,.91,.77)*light,smoothstep(1.0,.72,r)); return;
      }
      if(u_kind>3.5) { gl_FragColor=vec4(.74,.66,.46,1.0); return; }
      vec3 normal=normalize(vec3(v_normal.xy,abs(v_normal.z)));
      vec3 lightDirection=normalize(vec3(-.28,.45,.85));
      float lighting=(.58+.42*max(0.0,dot(normal,lightDirection)))/(.58+.42*lightDirection.z);
      vec3 color=u_kind<.5 ? texture2D(u_texture,v_uv).rgb : vec3(.94,.91,.81);
      if(u_kind>.5) {
        float p=clamp((u_time-.75)/3.65,0.0,1.0); p=p*p*(3.0-2.0*p);
        float theta=max(.0001,p*3.47);
        float edge=1.0-sin(theta)/theta+.16*p*p;
        float shadow=.12*exp(-pow((abs(v_world.x)-edge)/.10,2.0))*sin(p*3.141593);
        lighting*=1.0-shadow;
      }
      gl_FragColor=vec4(color*lighting,1.0);
    }`;

  function create({ canvas, coverImage, gardenImage = null, width, height, pixelRatio } = {}) {
    if (!canvas || !coverImage || !(coverImage.naturalWidth || coverImage.width)) throw fail('Decode the original cover before creating the cloth renderer.');
    const gl = canvas.getContext('webgl', { alpha: true, depth: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw fail('WebGL is unavailable for the cloth opening.');
    let disposed = false, lost = false, lastTime = 0, stageWidth = 1, stageHeight = 1, density = 1;
    let gardenLayout = null, canopyReady = false, coverReady = false, gardenSignature = '';
    const buffers = [], textures = [], shaders = [];
    let program;
    function shader(type, source) {
      const value = gl.createShader(type); shaders.push(value); gl.shaderSource(value, source); gl.compileShader(value);
      if (!gl.getShaderParameter(value, gl.COMPILE_STATUS)) throw fail('The cloth shader could not compile: ' + gl.getShaderInfoLog(value));
      return value;
    }
    function texture() {
      const value = gl.createTexture(); textures.push(value); gl.bindTexture(gl.TEXTURE_2D, value);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return value;
    }
    function upload(value, image) {
      gl.bindTexture(gl.TEXTURE_2D, value); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    }
    function mesh(nu, nv) {
      const data = [], indices = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) data.push(i / nu, j / nv);
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i; indices.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1);
      }
      const vertices = gl.createBuffer(), elements = gl.createBuffer(); buffers.push(vertices, elements);
      gl.bindBuffer(gl.ARRAY_BUFFER, vertices); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
      return { vertices, elements, count: indices.length };
    }
    function scratch(w, h) {
      const value = canvas.ownerDocument.createElement('canvas'); value.width = Math.max(1, Math.ceil(w)); value.height = Math.max(1, Math.ceil(h)); return value;
    }
    function coverTexture() {
      const limit = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE));
      const scale = Math.min(1.5, limit / Math.max(stageWidth, stageHeight));
      const art = scratch(stageWidth * scale, stageHeight * scale), ctx = art.getContext('2d');
      ctx.scale(scale, scale);
      const aw = Math.min(stageWidth, stageHeight * 2 / 3), originalScale = aw / 700;
      const tile = scratch(160, 240), tc = tile.getContext('2d');
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        tc.save(); tc.translate(sx < 0 ? 160 : 0, sy < 0 ? 240 : 0); tc.scale(sx, sy);
        tc.drawImage(coverImage, 230, 430, 80, 120, 0, 0, 80, 120); tc.restore();
      }
      ctx.save(); ctx.scale(originalScale, originalScale); ctx.fillStyle = ctx.createPattern(tile, 'repeat');
      ctx.fillRect(0, 0, stageWidth / originalScale, stageHeight / originalScale); ctx.restore();
      const cw = aw * .5, ch = aw * .75;
      for (const [right, bottom] of [[false, false], [true, false], [false, true], [true, true]]) {
        const patch = scratch(cw * scale, ch * scale), pc = patch.getContext('2d');
        pc.scale(scale, scale); pc.drawImage(coverImage, right ? 350 : 0, bottom ? 525 : 0, 350, 525, 0, 0, cw, ch);
        pc.globalCompositeOperation = 'destination-in';
        const horizontal = pc.createLinearGradient(right ? cw : 0, 0, right ? 0 : cw, 0);
        horizontal.addColorStop(0, '#000'); horizontal.addColorStop(.80, '#000'); horizontal.addColorStop(1, '#0000');
        pc.fillStyle = horizontal; pc.fillRect(0, 0, cw, ch);
        const vertical = pc.createLinearGradient(0, bottom ? ch : 0, 0, bottom ? 0 : ch);
        vertical.addColorStop(0, '#000'); vertical.addColorStop(.87, '#000'); vertical.addColorStop(1, '#0000');
        pc.fillStyle = vertical; pc.fillRect(0, 0, cw, ch);
        ctx.drawImage(patch, right ? stageWidth - cw : 0, bottom ? stageHeight - ch : 0, cw, ch);
      }
      const b = aw * .027;
      const sourceX = [0, 19, 681], sourceY = [0, 19, 1031], sourceW = [19, 662, 19], sourceH = [19, 1012, 19];
      const targetX = [0, b, stageWidth - b], targetY = [0, b, stageHeight - b], targetW = [b, stageWidth - 2 * b, b], targetH = [b, stageHeight - 2 * b, b];
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (x !== 1 || y !== 1) {
        ctx.drawImage(coverImage, sourceX[x], sourceY[y], sourceW[x], sourceH[y], targetX[x], targetY[y], targetW[x], targetH[y]);
      }
      ctx.fillStyle = 'rgba(100,86,90,.44)'; ctx.fillRect(stageWidth / 2 - .5, 0, 1, stageHeight);
      upload(cover, art);
    }
    function updateGarden(image, layout = {}) {
      if (disposed || lost) return;
      const signature = [image?.currentSrc || image?.src || '', stageWidth, stageHeight, layout.left || 0, layout.top || 0,
        layout.width || stageWidth, layout.height || stageHeight, layout.objectFit || 'cover'].join('|');
      if (canopyReady && image === gardenImage && signature === gardenSignature) return;
      gardenImage = image; gardenLayout = layout;
      if (!image || !(image.naturalWidth || image.width)) { canopyReady = false; return; }
      const scale = Math.min(1.5, 2048 / Math.max(stageWidth, stageHeight));
      const art = scratch(stageWidth * scale, stageHeight * scale), ctx = art.getContext('2d'); ctx.scale(scale, scale);
      const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
      const box = { left: layout.left || 0, top: layout.top || 0, width: layout.width || stageWidth, height: layout.height || stageHeight };
      const ratio = (layout.objectFit === 'contain' ? Math.min : Math.max)(box.width / iw, box.height / ih);
      ctx.drawImage(image, box.left + (box.width - iw * ratio) / 2, box.top + (box.height - ih * ratio) / 2, iw * ratio, ih * ratio);
      ctx.globalCompositeOperation = 'destination-in';
      const fade = ctx.createLinearGradient(0, 0, 0, stageHeight * .14);
      fade.addColorStop(0, '#000'); fade.addColorStop(.54, '#000'); fade.addColorStop(.90, '#0000'); fade.addColorStop(1, '#0000');
      ctx.fillStyle = fade; ctx.fillRect(0, 0, stageWidth, stageHeight);
      upload(canopy, art); canopyReady = true; gardenSignature = signature;
    }
    function resize(w, h) {
      if (disposed || lost) return;
      const nextWidth = Math.max(1, Number(w) || 1), nextHeight = Math.max(1, Number(h) || 1);
      if (coverReady && nextWidth === stageWidth && nextHeight === stageHeight) return;
      stageWidth = nextWidth; stageHeight = nextHeight;
      const requested = Number(pixelRatio) || canvas.ownerDocument.defaultView?.devicePixelRatio || 1;
      density = Math.min(1.5, requested, 2048 / Math.max(stageWidth, stageHeight), Math.sqrt(2200000 / (stageWidth * stageHeight)));
      canvas.width = Math.max(1, Math.round(stageWidth * density)); canvas.height = Math.max(1, Math.round(stageHeight * density));
      gl.viewport(0, 0, canvas.width, canvas.height);
      pearlCounts = pearlLayout(stageWidth, stageHeight);
      const points = [];
      for (let i = 0; i < pearlCounts.vertical; i++) points.push(1, i / (pearlCounts.vertical - 1));
      for (let i = 0; i < pearlCounts.hem; i++) points.push(i / (pearlCounts.hem - 1), 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, pearlBuffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.DYNAMIC_DRAW);
      coverTexture(); coverReady = true;
      if (gardenImage) updateGarden(gardenImage, gardenLayout || {});
      render(lastTime);
    }
    function bind(value) {
      gl.bindBuffer(gl.ARRAY_BUFFER, value.vertices); gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, value.elements);
    }
    function draw(value, kind, side, image) {
      gl.uniform1f(loc.kind, kind); gl.uniform1f(loc.side, side);
      if (image) gl.bindTexture(gl.TEXTURE_2D, image);
      bind(value); gl.drawElements(gl.TRIANGLES, value.count, gl.UNSIGNED_SHORT, 0);
    }
    function render(seconds) {
      if (disposed) return;
      if (lost || gl.isContextLost()) throw fail('The cloth graphics context was lost.', 'LILAC_WEBGL_CONTEXT_LOST');
      lastTime = Math.max(0, Math.min(10, Number(seconds) || 0));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (lastTime >= 9.8) return;
      gl.useProgram(program); gl.enableVertexAttribArray(loc.uv); gl.uniform1f(loc.time, lastTime);
      gl.uniform1f(loc.pointSize, pearlCounts.diameter * density);
      gl.activeTexture(gl.TEXTURE0); gl.uniform1i(loc.texture, 0);
      for (const side of [-1, 1]) {
        draw(inner, 1, side);
        gl.uniform1f(loc.kind, 4); gl.bindBuffer(gl.ARRAY_BUFFER, pearlBuffer); gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.LINE_STRIP, 0, pearlCounts.vertical); gl.drawArrays(gl.LINE_STRIP, pearlCounts.vertical, pearlCounts.hem);
        gl.uniform1f(loc.kind, 2); gl.drawArrays(gl.POINTS, 0, pearlCounts.vertical + pearlCounts.hem);
      }
      if (canopyReady) draw(quad, 3, -1, canopy);
      if (lastTime < 4.6) for (const side of [-1, 1]) draw(outer, 0, side, cover);
    }
    function contextLost(event) { event.preventDefault(); lost = true; }
    function dispose() {
      if (disposed) return; disposed = true;
      canvas.removeEventListener('webglcontextlost', contextLost);
      if (!lost) {
        buffers.forEach(buffer => gl.deleteBuffer(buffer)); textures.forEach(value => gl.deleteTexture(value)); shaders.forEach(value => gl.deleteShader(value));
        if (program) gl.deleteProgram(program); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      }
      // Also relinquish the default color/depth/multisample backing allocation;
      // the completed invitation keeps this hidden DOM node while guests scroll.
      canvas.width = 1; canvas.height = 1;
    }
    let cover, canopy, outer, inner, quad, pearlBuffer, pearlCounts, loc;
    try {
      program = gl.createProgram(); gl.attachShader(program, shader(gl.VERTEX_SHADER, vertexSource)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragmentSource)); gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw fail('The cloth shader program could not link: ' + gl.getProgramInfoLog(program));
      loc = { uv: gl.getAttribLocation(program, 'a_uv') };
      for (const name of ['time', 'side', 'kind', 'pointSize', 'texture']) loc[name] = gl.getUniformLocation(program, 'u_' + name);
      cover = texture(); canopy = texture(); outer = mesh(48, 36); inner = mesh(72, 28); quad = mesh(1, 1);
      pearlBuffer = gl.createBuffer(); buffers.push(pearlBuffer);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
      // Accumulate premultiplied RGB with source-over alpha; multiplying source
      // alpha by itself would leave dark canopy/pearl fringes over the live DOM.
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      canvas.addEventListener('webglcontextlost', contextLost);
      resize(width || canvas.clientWidth, height || canvas.clientHeight);
    } catch (error) { dispose(); if (!error.code) error.code = 'LILAC_WEBGL_UNAVAILABLE'; throw error; }
    return { render, resize, updateGarden, dispose, claspPose, getSnapshot: () => ({ time: lastTime, phase: phase(lastTime), width: stageWidth, height: stageHeight, backingWidth: canvas.width, backingHeight: canvas.height, pearls: { ...pearlCounts }, lost, disposed }) };
  }
  return { create, ease, phase, outerPosition, innerPosition, claspPose, pearlLayout, duration: 10 };
});
