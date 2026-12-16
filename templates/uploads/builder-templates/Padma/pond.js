/* The still photograph remains underneath the moving surface. UV masks
   stay registered to the floating leaves even when the phone crops them. */
window.padmaPond = function (canvas, image, constrained) {
  'use strict';
  const vertex = `
    attribute vec2 point;
    varying vec2 screen;
    void main(){
      screen = .5 + vec2(.5,-.5)*point;
      gl_Position = vec4(point,0.,1.);
    }`;
  const surface = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform sampler2D pool;
    uniform vec2 crop, lotus;
    uniform float aspect, time, contact;
    varying vec2 screen;

    float mask(vec2 uv){
      vec2 p = uv*vec2(1.,2.11);
      float top = min(length(p)-.27, length(p-vec2(.985,.01))-.30);
      float base = min(length(p-vec2(-.18,1.76))-.47, length(p-vec2(1.04,2.02))-.40);
      return smoothstep(0.,.112,min(top,base));
    }
    // A paired bright lip and a narrow dark trough, one per wavelength.
    float crest(float phase){
      float x = fract(phase+.5)-.5;
      return 1.-smoothstep(0.,.059,abs(x))-.68*(1.-smoothstep(0.,.09,abs(x+.079)));
    }
    void main(){
      vec2 uv = (screen-.5)*crop+.5;
      float wet = mask(uv);
      vec2 metric = vec2(1.,aspect);
      vec2 p = screen*metric;

      // Crossing swells refract the photographed light on the pool bed.
      vec3 wave = sin(vec3(dot(p,vec2(16.,11.)),dot(p,vec2(-8.,23.)),
                      dot(p,vec2(26.,-17.))) + time*vec3(-.98,.74,1.12));
      vec3 fine = sin(vec3(dot(p,vec2(52.,-32.)),dot(p,vec2(11.,42.)),
                      dot(p,vec2(-39.,-18.))) + time*vec3(.87,-1.41,1.29) + wave.yzx);
      vec2 flow = .0035*wave.xy + .0018*wave.zx + .00125*fine.yz;
      float focus = abs(fine.x+fine.y+.65*fine.z);
      float net = (1.-smoothstep(.01,.385,focus))*(.55+.45*wave.z);

      // Distances are in screen widths, so the waves stay circular.
      vec2 offset = (screen-lotus)*metric;
      float dist = length(offset);
      vec2 radial = offset/max(.01,dist);
      float radius = dist + .75*dot(radial,flow);
      float edge = smoothstep(.244,.313,radius);
      float idle = crest((radius-.081*time)*5.85);
      float wake = idle*(1.-smoothstep(.31,.625,radius))*(.69+.29*wave.y);
      if(contact>=0. && contact<3.1){
        float lead = .27+.34*contact/(1.+.22*contact);
        float train = (lead-radius)*12.;
        float envelope = smoothstep(-.22,.0,train)*(1.-smoothstep(1.8,3.2,train));
        float touch = smoothstep(0.,.26,contact)*(1.-smoothstep(.72,3.1,contact));
        wake *= 1.-.67*touch;
        wake += 1.55*crest(-train)*envelope*touch*(.86+.22*wave.x+.12*fine.z);
      }
      wake *= edge;
      vec2 ray = flow+.0085*radial*wake;
      vec3 color = texture2D(pool,uv+ray*crop/metric*wet).rgb;
      float shine = smoothstep(.645,.96,color.r);
      color += vec3(1.,.964,.74)*((.032+.053*shine)*net + .023*wave.z*shine + .127*wake);
      color += .009*wave.x;
      gl_FragColor = vec4(clamp(color,0.,1.)*wet,wet);
    }`;

  const gl = canvas.getContext('webgl',{
    alpha:true, premultipliedAlpha:true, depth:false, stencil:false,
    antialias:false, powerPreference:'low-power'
  });
  canvas.style.visibility='hidden';
  if (!gl || !image?.naturalWidth) return {draw(){},destroy(){}};

  let program, buffer, texture, fields, previous=-Infinity, active=false;
  function release(){
    active=false;
    canvas.style.visibility='hidden';
    if(!gl.isContextLost()){
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.bindBuffer(gl.ARRAY_BUFFER,null);
      gl.useProgram(null);
    }
    if(texture)gl.deleteTexture(texture);
    if(buffer)gl.deleteBuffer(buffer);
    if(program)gl.deleteProgram(program);
    texture=buffer=program=null;
  }
  function setup(){
    try{
      program=gl.createProgram();
      for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,surface]]){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        gl.attachShader(program,shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return release();
      gl.useProgram(program);
      buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const point=gl.getAttribLocation(program,'point');
      gl.enableVertexAttribArray(point);
      gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
      texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]){
        gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
      }
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      if(gl.getError()!==gl.NO_ERROR) return release();
      fields={};
      for(const key of ['crop','lotus','aspect','time','contact']){
        fields[key]=gl.getUniformLocation(program,key);
      }
      active=true;
      previous=-Infinity;
    }catch{release()}
  }
  function lost(event){
    event.preventDefault();
    active=false;
    canvas.style.visibility='hidden';
  }
  canvas.addEventListener('webglcontextlost',lost);
  canvas.addEventListener('webglcontextrestored',setup);
  setup();
  return {
    draw(w,h,t,contact,cx,cy){
      if(!active || !(w>0 && h>0))return;
      const dpr=Math.min(devicePixelRatio,constrained?1.1:2,Math.sqrt((constrained?320000:545000)/(w*h)));
      const width=Math.max(1,Math.round(w*dpr)),height=Math.max(1,Math.round(h*dpr));
      if(canvas.width!==width || canvas.height!==height){
        canvas.width=width;canvas.height=height;
      }else if(t>=previous && t-previous<(constrained ? .04 : .031))return true;
      previous=t;
      gl.viewport(0,0,width,height);
      const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
      gl.uniform2f(fields.crop,w/(scale*image.naturalWidth),h/(scale*image.naturalHeight));
      gl.uniform2f(fields.lotus,cx/w,cy/h);
      gl.uniform1f(fields.aspect,h/w);
      gl.uniform1f(fields.time,t);
      gl.uniform1f(fields.contact,contact);
      gl.drawArrays(gl.TRIANGLES,0,3);
      if(canvas.style.visibility)canvas.style.visibility='';
      return true;
    },
    destroy(){
      canvas.removeEventListener('webglcontextlost',lost);
      canvas.removeEventListener('webglcontextrestored',setup);
      release();
    }
  };
};
