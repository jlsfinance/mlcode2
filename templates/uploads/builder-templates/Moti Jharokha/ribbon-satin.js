const vertexSource = `
  attribute vec3 position;
  attribute vec3 normal;
  attribute vec2 uv;
  uniform vec2 frameSize;
  uniform float shadow;
  varying vec2 clothUV;
  varying vec3 clothNormal;
  varying float distanceFromCard;

  void main() {
    vec2 point = position.xy;
    if (shadow > .5) point += vec2(.36, .52) * max(position.z + 5., 0.);
    vec2 screen = vec2(point.x * 2. / frameSize.x - 1., 1. - point.y * 2. / frameSize.y);
    gl_Position = vec4(screen, -position.z / (frameSize.y * .38), 1.);
    clothUV = uv;
    clothNormal = normal;
    distanceFromCard = position.z;
  }
`;

const fragmentSource = `
  precision highp float;
  uniform sampler2D weave;
  uniform float shadeStrength;
  uniform float shadow;
  varying vec2 clothUV;
  varying vec3 clothNormal;
  varying float distanceFromCard;

  void main() {
    vec4 texel = texture2D(weave, clothUV);
    if (texel.a < .009) discard;
    if (shadow > .5) {
      float contact = .10 - smoothstep(0., 48., distanceFromCard) * .065;
      float alpha = texel.a * contact * shadeStrength;
      gl_FragColor = vec4(vec3(.42, .26, .14) * alpha, alpha);
      return;
    }

    vec3 surface = normalize(clothNormal);
    if (surface.z < 0.) surface = -surface;
    vec3 light = normalize(vec3(-.42, -.57, .86));
    vec3 halfAngle = normalize(light + vec3(0., 0., 1.));
    float diffuse = max(.12, dot(surface, light)) - light.z;
    float glint = pow(max(0., dot(surface, halfAngle)), 17.) - pow(halfAngle.z, 17.);
    float litThrough = (1. - surface.z) * shadeStrength;
    vec3 satin = texel.rgb * (1. + shadeStrength * .24 * diffuse);
    satin = mix(satin, vec3(.95, .84, .71) * texel.a, .29 * litThrough);
    satin += vec3(1., .95, .86) * (.15 * glint * shadeStrength * texel.a);
    gl_FragColor = vec4(clamp(satin, 0., texel.a), texel.a);
  }
`;

export function createSatinSurface(canvas, image, columns, rows) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;

  const program = gl.createProgram();
  const shader = (type, source) => {
    const part = gl.createShader(type);
    gl.shaderSource(part, source);
    gl.compileShader(part);
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(part));
    gl.attachShader(program, part);
    gl.deleteShader(part);
  };

  try {
    shader(gl.VERTEX_SHADER, vertexSource);
    shader(gl.FRAGMENT_SHADER, fragmentSource);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  } catch (_) {
    return null;
  }

  gl.useProgram(program);
  const size = gl.getUniformLocation(program, 'frameSize');
  const light = gl.getUniformLocation(program, 'shadeStrength');
  const shadow = gl.getUniformLocation(program, 'shadow');
  const vertexCount = (columns + 1) * (rows + 1);
  const world = new Float32Array(vertexCount * 6);
  const coords = new Float32Array(vertexCount * 2);
  const faces = new Uint16Array(columns * rows * 6);

  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const vertex = row * (columns + 1) + column;
      coords[vertex * 2] = column / columns;
      coords[vertex * 2 + 1] = row / rows;
    }
  }
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      faces.set([a, a + 1, b, a + 1, b + 1, b], (row * columns + column) * 6);
    }
  }

  const property = (name, width, stride, offset) => {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, width, gl.FLOAT, false, stride, offset);
  };

  const geometry = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, geometry);
  gl.bufferData(gl.ARRAY_BUFFER, world.byteLength, gl.DYNAMIC_DRAW);
  property('position', 3, 24, 0);
  property('normal', 3, 24, 12);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, coords, gl.STATIC_DRAW);
  property('uv', 2, 0, 0);

  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0, 0, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, geometry);

  function setVertices(mesh) {
    const stride = columns + 1;
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        const index = row * stride + column;
        const left = mesh[column ? index - 1 : index], right = mesh[column < columns ? index + 1 : index];
        const top = mesh[row ? index - stride : index], bottom = mesh[row < rows ? index + stride : index];
        const dx = right[0] - left[0], dy = right[1] - left[1], dz = right[2] - left[2];
        const ex = bottom[0] - top[0], ey = bottom[1] - top[1], ez = bottom[2] - top[2];
        const nx = dy * ez - dz * ey, ny = dz * ex - dx * ez, nz = dx * ey - dy * ex;
        const magnitude = Math.hypot(nx, ny, nz);
        const offset = index * 6;
        world.set(mesh[index], offset);
        world[offset + 3] = magnitude ? nx / magnitude : 0;
        world[offset + 4] = magnitude ? ny / magnitude : 0;
        world[offset + 5] = magnitude ? nz / magnitude : 1;
      }
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, world);
  }

  return {
    draw(mesh, strength) {
      if (gl.isContextLost()) return false;
      setVertices(mesh);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform1f(light, strength);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.disable(gl.DEPTH_TEST);
      gl.uniform1f(shadow, 1);
      gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);

      gl.enable(gl.DEPTH_TEST);
      gl.uniform1f(shadow, 0);
      gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
      return true;
    }
  };
}
