/* The artwork is sampled over two deforming cloth surfaces, attached at the top. */
(() => {
  'use strict';
  const canvas = document.querySelector('#silk-mesh');
  const image = document.querySelector('#curtain-texture');
  if (!canvas || !image) return;
  let gl, program, texture, software, softwareContext, pixelRatio = 1, ready = false, last = -1, pose = 0;
  let count = 0, openUniform, sideUniform;
  const vertex = `
    attribute vec2 aUV;
    uniform float uOpen;
    uniform float uSide;
    varying vec2 vUV;
    varying float vShade;
    void main(){
      float u=aUV.x; float v=aUV.y;
      float curve=pow(abs(v-.47)/.53,1.35);
      float width=.082+.275*curve;
      float x=mix(u*.505,u*width-.008,uOpen);
      x+=sin(u*36.0+uOpen*3.0)*.0035*uOpen*sin(v*3.14159);
      float y=v-.16*uOpen*pow(u,1.7)*pow(v,2.5);
      if(uSide>0.0)x=1.0-x;
      float z=sin(u*37.0+uOpen*2.0)*.018*uOpen*sin(v*3.14159);
      gl_Position=vec4(x*2.0-1.0,1.0-y*2.0,z,1.0);
      vUV=aUV;
      vShade=1.0+uOpen*(.09*cos(u*37.0+uOpen*2.0)-.025);
    }`;
  const fragment = `
    precision mediump float;
    uniform sampler2D uTexture;
    varying vec2 vUV;
    varying float vShade;
    void main(){vec4 tex=texture2D(uTexture,vUV);gl_FragColor=vec4(tex.rgb*vShade,tex.a);}`;
  function shader(type, source) {
    const result = gl.createShader(type); gl.shaderSource(result, source); gl.compileShader(result);
    if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw new Error('Cloth shader unavailable');
    return result;
  }
  function resize() {
    if (!ready) return;
    pixelRatio = Math.min(devicePixelRatio || 1, 1.5);
    const surface = software || canvas;
    surface.width = Math.max(1, Math.round(surface.clientWidth * pixelRatio));
    surface.height = Math.max(1, Math.round(surface.clientHeight * pixelRatio));
    if (software) softwareContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    else gl.viewport(0, 0, canvas.width, canvas.height);
    last = -1; render(pose);
  }
  function useSoftwareMesh() {
    canvas.hidden = true;
    if (!software) {
      software = document.createElement('canvas'); software.className = 'silk-mesh'; software.id = 'silk-software'; software.setAttribute('aria-hidden', 'true');
      canvas.before(software); softwareContext = software.getContext('2d');
      new ResizeObserver(resize).observe(software);
    }
    if (!softwareContext) { showFallback(); return; }
    software.hidden = false;
    ready = true; resize(); document.body.classList.add('cloth-ready'); canvas.dataset.renderer = 'textured-strip-mesh';
  }
  function renderSoftware(value) {
    const ctx = softwareContext, width = software.width / pixelRatio, height = software.height / pixelRatio;
    ctx.clearRect(0, 0, width, height); ctx.imageSmoothingEnabled = true;
    const rows = 200, stripHeight = height / rows, sourceHeight = image.naturalHeight / rows;
    for (let side = 0; side < 2; side++) {
      ctx.save(); if (side) { ctx.translate(width, 0); ctx.scale(-1, 1); }
      for (let row = 0; row < rows; row++) {
        const v = (row + .5) / rows, curve = Math.pow(Math.abs(v - .47) / .53, 1.35);
        const gathered = .082 + .275 * curve;
        const panelWidth = (.505 * (1 - value) + gathered * value) * width;
        ctx.drawImage(image, 0, row * sourceHeight, image.naturalWidth, sourceHeight + .7,
          -.008 * value * width, row * stripHeight, panelWidth, stripHeight + .65);
      }
      ctx.restore();
    }
  }
  function render(value) {
    pose = value;
    if (!ready || last === value) return;
    last = value;
    if (software) { renderSoftware(value); canvas.dataset.pose = value.toFixed(4); return; }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program); gl.uniform1f(openUniform, value);
    gl.uniform1f(sideUniform, -1); gl.drawArrays(gl.TRIANGLES, 0, count);
    gl.uniform1f(sideUniform, 1); gl.drawArrays(gl.TRIANGLES, 0, count);
    canvas.dataset.pose = value.toFixed(4);
  }
  function showFallback() {
    ready = false;
    canvas.hidden = true;
    if (software) software.hidden = true;
    document.body.classList.remove('cloth-ready');
    canvas.dataset.renderer = 'css';
  }
  function updateFallback() {
    const url = image.getAttribute('src') && image.src;
    document.documentElement.style.setProperty('--chandni-silk', url ? 'url(' + JSON.stringify(url) + ')' : '');
  }
  function upload() {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  }
  const loaded = new Promise(resolve => {
    function updateTexture() {
      if (software) { useSoftwareMesh(); resolve(); return; }
      try {
        if (texture) {
          upload();
          canvas.hidden = false;
          ready = true;
          resize();
          document.body.classList.add('cloth-ready');
          canvas.dataset.renderer = 'textured-mesh';
          resolve();
          return;
        }
        gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: 'low-power' });
        if (!gl) throw new Error('No cloth GPU surface');
        program = gl.createProgram(); gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment)); gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Cloth program unavailable');
        gl.useProgram(program);
        const coordinates = [], columns = 24, rows = 48;
        for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
          const x = column / columns, y = row / rows, nx = (column + 1) / columns, ny = (row + 1) / rows;
          coordinates.push(x, y, nx, y, x, ny, x, ny, nx, y, nx, ny);
        }
        count = coordinates.length / 2;
        const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coordinates), gl.STATIC_DRAW);
        const attribute = gl.getAttribLocation(program, 'aUV'); gl.enableVertexAttribArray(attribute); gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
        texture = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        upload();
        gl.uniform1i(gl.getUniformLocation(program, 'uTexture'), 0);
        openUniform = gl.getUniformLocation(program, 'uOpen'); sideUniform = gl.getUniformLocation(program, 'uSide');
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        canvas.hidden = false; ready = true; resize(); document.body.classList.add('cloth-ready');
        canvas.dataset.renderer = 'textured-mesh';
      } catch {
        useSoftwareMesh();
      }
      resolve();
    }
    const useFallback = () => { showFallback(); resolve(); };
    image.addEventListener('load', updateTexture);
    image.addEventListener('error', useFallback);
    if (image.complete) {
      if (image.naturalWidth) updateTexture();
      else useFallback();
    }
  });
  new MutationObserver(() => { showFallback(); updateFallback(); }).observe(image, { attributes: true, attributeFilter: ['src'] });
  updateFallback();
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    if (image.complete && image.naturalWidth) useSoftwareMesh();
    else showFallback();
  });
  new ResizeObserver(resize).observe(canvas);
  window.ChandniCloth = { render, loaded };
})();
