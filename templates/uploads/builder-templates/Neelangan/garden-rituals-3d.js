/* Neelangan's scroll sculptures. This deliberately uses local, dimensional
 * geometry rather than another sequence of flat picture cards.
 *
 * await NeelanganRituals3D.create(host, {kind: 'invitation' | 'events'})
 *   -> {setProgress(p, eventType?), resize(), setActive(bool), destroy()}
 *
 * The transparent canvas follows the host's dimensions. The invitation host
 * can be a full viewport; event hosts can be a half-width or lower-half stage.
 * Instances begin inactive. Progress is deterministic and only active,
 * visible instances schedule animation frames. Haldi lazily loads the local
 * Blender model and its studio reflections; other scenes remain independent.
 */
(function (root) {
  'use strict';
  const scriptURL = root.document?.currentScript?.src || root.document?.baseURI;
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const smooth = value => { const t = clamp(value); return t * t * t * (t * (t * 6 - 15) + 10); };
  const mix = (a, b, p) => a + (b - a) * p;
  const importLocal = path => import(new URL(path, scriptURL).href);
  const modelPaths = {
    invitation:'./assets/invitation-courtyard-v42.glb',
    mehendi:'./assets/mehendi-courtyard-v54.glb?v=54-final',
    haldi:'./assets/haldi-courtyard-v54.glb?v=54-final',
    sangeet:'./assets/sangeet-courtyard-v54.glb?v=54-final',
    wedding:'./assets/wedding-courtyard-v54.glb?v=54-final',
    reception:'./assets/reception-courtyard-v53.glb?v=53-final',
    vidaai:'./assets/vidaai-courtyard-v53.glb?v=53-final'
  };
  const sceneNames = {mehendi:'Mehendi',haldi:'Haldi',sangeet:'Sangeet',wedding:'Wedding',reception:'Reception',vidaai:'Vidaai'};
  let modules;
  function loadModules() {
    if (!modules) modules = Promise.all([
      importLocal('./vendor/three.module.js'),
      importLocal('./vendor/BufferGeometryUtils.js')
    ]).catch(error => { modules = null; throw error; });
    return modules;
  }

  // This controller owns no animation loop. A drag paints its requested angle
  // directly, and only claims a touch after unmistakable horizontal intent.
  function createOrbitControls(host, canvas, onRotate, onZoom) {
    const document = host.ownerDocument || root.document;
    const controls = document.createElement('div');
    controls.className = 'ritual-orbit-controls'; controls.hidden = true;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'ritual-orbit-button';
    button.textContent = 'Explore every angle';
    button.setAttribute('aria-label', 'Rotate Haldi scene. Use Left and Right arrow keys; Home resets.');
    button.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight Home');
    const detail = document.createElement('button');
    detail.type = 'button'; detail.className = 'ritual-orbit-button ritual-detail-button';
    const hint = document.createElement('span');
    hint.className = 'ritual-orbit-hint'; hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = '<svg viewBox="0 0 64 48" focusable="false" aria-hidden="true"><path d="M19 10H5m0 0 5-5M5 10l5 5m35-5h14m0 0-5-5m5 5-5 5M25 29V13a3 3 0 0 1 6 0v12-3a3 3 0 0 1 6 0v4-1a3 3 0 0 1 6 0v3a3 3 0 0 1 6 0v7c0 7-4 10-11 10h-3c-4 0-7-2-9-5l-8-11a3 3 0 0 1 5-3l2 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    controls.appendChild(hint); controls.appendChild(button); controls.appendChild(detail);
    const stage = host.closest?.('.ritual-events-stage') || host;
    if (stage.parentElement) stage.parentElement.insertBefore(controls, stage.nextSibling);
    else host.appendChild(controls);
    const previous = { pointerEvents: canvas.style.pointerEvents, touchAction: canvas.style.touchAction };
    let enabled = false, destroyed = false, gesture = null, yaw = 0, zoom = 1, sceneName = 'Haldi';
    function labelDetail() {
      detail.textContent = zoom > 1 ? 'Full scene' : 'View details';
      detail.setAttribute('aria-pressed', String(zoom > 1));
      detail.setAttribute('aria-label', (zoom > 1 ? 'Show full ' : 'View details of ') + sceneName + ' scene. ' + (zoom > 1 ? 'Reset zoom to 100 percent.' : 'Zoom to 160 percent.'));
    }
    labelDetail();
    function cancelGesture() {
      const held = gesture; gesture = null;
      if (held?.captured && canvas.hasPointerCapture?.(held.id)) canvas.releasePointerCapture(held.id);
    }
    function rotate(value) {
      yaw = ((value % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      onRotate(yaw);
    }
    function down(event) {
      if (!enabled || gesture || event.isPrimary === false || (event.button != null && event.button !== 0)) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, captured: false };
    }
    function move(event) {
      if (!enabled || !gesture || gesture.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
      if (!gesture.captured) {
        if (Math.abs(dy) >= 8 && Math.abs(dy) >= Math.abs(dx)) { cancelGesture(); return; }
        if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy) * 1.2) return;
        try { canvas.setPointerCapture?.(gesture.id); } catch (_) { cancelGesture(); return; }
        gesture.captured = true;
      }
      event.preventDefault();
      const span = Math.max(160, host.getBoundingClientRect().width || 0);
      rotate(gesture.yaw + dx / span * Math.PI * 2);
    }
    function up(event) { if (gesture?.id === event.pointerId) cancelGesture(); }
    function leave() { if (gesture && !gesture.captured) cancelGesture(); }
    function click() { if (enabled) rotate(yaw + Math.PI / 6); }
    function zoomClick() {
      if (!enabled) return;
      cancelGesture(); zoom = zoom > 1 ? 1 : 1.6; labelDetail(); onZoom(zoom);
    }
    function key(event) {
      if (!enabled || !['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
      event.preventDefault();
      rotate(event.key === 'Home' ? 0 : yaw + (event.key === 'ArrowLeft' ? -1 : 1) * Math.PI / 12);
    }
    const listeners = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['lostpointercapture', up], ['pointerleave', leave]];
    listeners.forEach(([name, fn]) => canvas.addEventListener(name, fn));
    root.addEventListener?.('blur', cancelGesture);
    button.addEventListener('click', click); button.addEventListener('keydown', key);
    detail.addEventListener('click', zoomClick);
    function setEnabled(value) {
      if (destroyed) return;
      enabled = Boolean(value); controls.hidden = !enabled; button.disabled = !enabled; detail.disabled = !enabled;
      canvas.style.pointerEvents = enabled ? 'auto' : previous.pointerEvents;
      // pan-y must be in place before pointerdown; it cannot be enabled after
      // intent detection because the browser resolves touch action at its start.
      canvas.style.touchAction = enabled ? 'pan-y' : previous.touchAction;
      if (!enabled) cancelGesture();
    }
    function destroy() {
      if (destroyed) return;
      setEnabled(false); destroyed = true;
      listeners.forEach(([name, fn]) => canvas.removeEventListener(name, fn));
      root.removeEventListener?.('blur', cancelGesture);
      button.removeEventListener('click', click); button.removeEventListener('keydown', key);
      detail.removeEventListener('click', zoomClick);
      controls.remove();
    }
    function setScene(name, angle = 0, magnification = 1) {
      yaw = angle; sceneName = name; zoom = clamp(magnification, 1, 1.6); labelDetail();
      button.setAttribute('aria-label', 'Rotate ' + name + ' scene. Use Left and Right arrow keys; Home resets.');
    }
    return { setEnabled, setScene, destroy };
  }

  async function create(host, options = {}) {
    if (!host?.appendChild) throw new TypeError('A garden sculpture host is required');
    const [T, utils] = await loadModules();
    const invitation = options.kind === 'invitation' || options.kind === 'lotus';
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (error) {
      throw new Error('The garden sculpture could not create a WebGL canvas', { cause: error });
    }
    // Setup can fail before a controller exists (including PMREM allocation).
    // Keep the low-level renderer inside the same rejection/cleanup boundary.
    try {
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .97;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.VSMShadowMap;
    const canvas = renderer.domElement;
    canvas.className = 'ritual-sculpture-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%', pointerEvents: 'none' });
    host.appendChild(canvas);

    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-3, 3, 3, -3, .1, 45);
    const hemi = new T.HemisphereLight(0xfff9ee, 0x71918a, .95);
    scene.add(hemi);
    const sunlight = new T.DirectionalLight(0xffedcf, 2.65);
    sunlight.position.set(-3.5, 7, 4);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1024, 1024);
    Object.assign(sunlight.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4, near: .2, far: 16 });
    sunlight.shadow.bias = -.00018;
    sunlight.shadow.normalBias = .012;
    sunlight.shadow.radius = 4;
    sunlight.shadow.blurSamples = 8;
    sunlight.target.position.set(0, .6, 0);
    scene.add(sunlight, sunlight.target);
    const bounce = new T.DirectionalLight(0xd9eee9, .55);
    bounce.position.set(4, 2, -4);
    scene.add(bounce);
    const bloomLight = new T.PointLight(0xffd790,0,5,2);
    bloomLight.name = 'Lotus heart light';
    scene.add(bloomLight);

    // An original procedural daylight studio environment gives curved metal
    // broad reflections, without a downloaded HDR or a flat yellow material.
    const ew = 96, eh = 48, data = new Float32Array(ew * eh * 4);
    for (let y = 0; y < eh; y++) for (let x = 0; x < ew; x++) {
      const u = x / ew, v = y / eh;
      const softbox = Math.exp(-Math.pow((u - .22) / .105, 2) - Math.pow((v - .3) / .21, 2)) * 3.8;
      const rim = Math.exp(-Math.pow((u - .72) / .055, 2) - Math.pow((v - .4) / .27, 2)) * 2.1;
      const sky = smooth((.65 - v) / .55), i = (y * ew + x) * 4;
      data[i] = mix(.12, .55, sky) + softbox + rim * .74;
      data[i + 1] = mix(.16, .59, sky) + softbox * .93 + rim;
      data[i + 2] = mix(.12, .59, sky) + softbox * .8 + rim * .95;
      data[i + 3] = 1;
    }
    const environmentSource = new T.DataTexture(data, ew, eh, T.RGBAFormat, T.FloatType);
    environmentSource.mapping = T.EquirectangularReflectionMapping;
    environmentSource.needsUpdate = true;
    const pmrem = new T.PMREMGenerator(renderer);
    let environment;
    try { environment = pmrem.fromEquirectangular(environmentSource); }
    finally { environmentSource.dispose(); pmrem.dispose(); }
    scene.environment = environment.texture;
    scene.environmentIntensity = .62;

    const shadow = new T.Mesh(new T.PlaneGeometry(11, 11), new T.ShadowMaterial({ color: 0x547067, opacity: .14, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -.032;
    shadow.receiveShadow = true;
    scene.add(shadow);
    // The lotus sits in the lake, not above a detached shadow-catching floor.
    shadow.visible = !invitation;

    // Clear empty pixels of the transmission buffer to transparent black.
    // Three's default white half-alpha fill makes crystal look like grey cups
    // over a CSS background. Real objects still refract; empty space retains
    // the garden beneath the canvas while the crystal keeps its reflections.
    const transmissionFill = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShaderMaterial({
      vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'void main(){gl_FragColor=vec4(0.0);}',
      depthWrite:false,depthTest:false
    }));
    transmissionFill.name = 'Crystal transmission backdrop';
    transmissionFill.position.z = -25;
    transmissionFill.renderOrder = -10000;
    transmissionFill.frustumCulled = false;
    transmissionFill.material.colorWrite = false;
    transmissionFill.onBeforeRender = engine => { transmissionFill.material.colorWrite = Boolean(engine.getRenderTarget()); };
    camera.add(transmissionFill); scene.add(camera);

    let sculpture = null, type = invitation ? 'invitation' : 'mehendi';
    let progress = 0, active = false, disposed = false, raf = 0, lastTime = 0, time = 0;
    let width = 0, height = 0, contextLost = false, ready = false, failed = false;
    const reduce = root.matchMedia?.('(prefers-reduced-motion: reduce)');
    const reduced = () => Boolean(reduce?.matches);
    const visible = () => !root.document.hidden && width > 0 && height > 0;
    const fullCatalogue = ['garden-v40','garden-v41','garden-v53'].includes(options.catalogue);
    const modelRecords = new Map(), orbitAngles = new Map(), detailZooms = new Map();
    let studioEnvironment = null, lightingLoad = null, lightingManager = null, useSequence = 0;
    const importedType = kind => kind === 'haldi' || (fullCatalogue && Object.hasOwn(modelPaths, kind));
    const modelRecord = kind => {
      if (!modelRecords.has(kind)) modelRecords.set(kind, {kind,asset:null,load:null,failed:false,decoder:null,manager:null,used:0});
      return modelRecords.get(kind);
    };
    let orbitYaw = 0, detailZoom = 1, orbit = null;
    const originalModelStatus = host.getAttribute('data-haldi-model');
    const originalEnvironmentStatus = host.getAttribute('data-haldi-environment');
    const originalRitualStatus = host.getAttribute('data-ritual-model');
    const materials = new Set(), geometries = new Set(), textures = new Set();
    const ownGeometry = geometry => { geometries.add(geometry); return geometry; };
    const ownMaterial = material => { materials.add(material); return material; };
    const physical = params => ownMaterial(new T.MeshPhysicalMaterial(params));
    const brass = () => physical({ color: 0xa98a4d, metalness: .86, roughness: .28, clearcoat: .16, clearcoatRoughness: .3 });
    const darkBrass = () => physical({ color: 0x8b7449, metalness: .83, roughness: .35 });
    const ivory = () => physical({ color: 0xfff5df, roughness: .58, sheen: .3, sheenColor: new T.Color(0xffffff) });
    const sage = () => physical({ color: 0x819a80, roughness: .82, sheen: .4, sheenColor: new T.Color(0xbfcca9) });
    const saffron = () => physical({ color: 0xf3b638, roughness: .62, sheen: .12 });

    function mesh(geometry, material, parent, position) {
      const item = new T.Mesh(geometry, material);
      item.castShadow = true;
      item.receiveShadow = true;
      if (position) item.position.set(...position);
      parent?.add(item);
      return item;
    }
    function tube(points, radius, material, parent, segments = 36) {
      const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
      return mesh(ownGeometry(new T.TubeGeometry(curve, segments, radius, 7, false)), material, parent);
    }
    function rod(a, b, radius, material, parent, topRadius = radius) {
      const start = new T.Vector3(...a), end = new T.Vector3(...b), direction = end.clone().sub(start);
      const item = mesh(ownGeometry(new T.CylinderGeometry(topRadius, radius, direction.length(), 12)), material, parent);
      item.position.copy(start.add(end).multiplyScalar(.5));
      item.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
      return item;
    }
    function lathe(profile, material, parent, position, segments = 64) {
      return mesh(ownGeometry(new T.LatheGeometry(profile.map(p => new T.Vector2(...p)), segments)), material, parent, position);
    }
    function torus(radius, thickness, material, parent, position, horizontal = false) {
      const item = mesh(ownGeometry(new T.TorusGeometry(radius, thickness, 8, 64)), material, parent, position);
      if (horizontal) item.rotation.x = Math.PI / 2;
      return item;
    }
    function roundedBox(w, h, d, radius, material, parent, position) {
      const x = -w / 2, y = -h / 2, r = Math.min(radius, w / 2, h / 2);
      const shape = new T.Shape();
      shape.moveTo(x + r, y); shape.lineTo(x + w - r, y); shape.quadraticCurveTo(x + w, y, x + w, y + r);
      shape.lineTo(x + w, y + h - r); shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      shape.lineTo(x + r, y + h); shape.quadraticCurveTo(x, y + h, x, y + h - r);
      shape.lineTo(x, y + r); shape.quadraticCurveTo(x, y, x + r, y);
      const geometry = ownGeometry(new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: .025, bevelThickness: .025, curveSegments: 6 }));
      geometry.translate(0, 0, -d / 2);
      return mesh(geometry, material, parent, position);
    }

    // A closed, double-surfaced petal. Fine longitudinal ripples and a cupped
    // cross-section remain real geometry when the camera looks across it.
    function petalGeometry(length, breadth, detail = 24, leaf = false) {
      const across = 12, positions = [], colors = [], indices = [];
      const color = new T.Color(), warm = new T.Color(leaf ? 0x64866f : 0xf7e8d5), tip = new T.Color(leaf ? 0xa9bd89 : 0xc9828b);
      const count = (detail + 1) * (across + 1);
      for (let side = 0; side < 2; side++) for (let row = 0; row <= detail; row++) {
        const u = row / detail, widthAt = (.014 + Math.pow(Math.sin(Math.PI * u), .72)) * breadth;
        for (let col = 0; col <= across; col++) {
          const v = col / across * 2 - 1;
          const ridge = Math.cos(v * Math.PI * 6) * .004 * Math.sin(Math.PI * u) * (1 - v * v);
          const cup = -.09 * Math.sin(Math.PI * u) - .145 * u * u * u - .09 * v * v * Math.sin(Math.PI * u);
          positions.push(v * widthAt, u * length, cup * (length / 1.6) + ridge + (side ? -.009 : .009));
          const blush = leaf ? .22 + u * .3 : .045 + .34 * Math.pow(u, 3) + .24 * Math.pow(Math.abs(v), 6);
          color.copy(warm).lerp(tip, blush + (side ? .07 : 0));
          colors.push(color.r, color.g, color.b);
        }
      }
      for (let side = 0; side < 2; side++) for (let row = 0; row < detail; row++) for (let col = 0; col < across; col++) {
        const a = side * count + row * (across + 1) + col, b = a + 1, c = a + across + 1, d = c + 1;
        if (side) indices.push(a, c, b, b, c, d); else indices.push(a, b, c, b, d, c);
      }
      const edge = [];
      for (let c = 0; c <= across; c++) edge.push(c);
      for (let r = 1; r <= detail; r++) edge.push(r * (across + 1) + across);
      for (let c = across - 1; c >= 0; c--) edge.push(detail * (across + 1) + c);
      for (let r = detail - 1; r > 0; r--) edge.push(r * (across + 1));
      for (let i = 0; i < edge.length; i++) {
        const a = edge[i], b = edge[(i + 1) % edge.length];
        indices.push(a, a + count, b, b, a + count, b + count);
      }
      const geometry = ownGeometry(new T.BufferGeometry());
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      geometry.setIndex(indices); geometry.computeVertexNormals();
      return geometry;
    }

    function flowerGeometry(marigold = false) {
      const parts = [], temp = new T.Object3D();
      const layers = marigold ? [17, 13, 9] : [6];
      const original = petalGeometry(marigold ? .145 : .17, marigold ? .047 : .061, 8);
      layers.forEach((count, layer) => {
        for (let i = 0; i < count; i++) {
          temp.position.set(0, layer * .018, 0);
          temp.rotation.set(0, i / count * Math.PI * 2 + layer * .28, 0);
          temp.scale.setScalar(1 - layer * .19); temp.updateMatrix();
          const curve = new T.Matrix4().makeRotationX(1.0 - layer * .22);
          const copy = original.clone().applyMatrix4(curve).applyMatrix4(temp.matrix);
          copy.deleteAttribute('color'); parts.push(copy);
        }
      });
      const result = ownGeometry(utils.mergeGeometries(parts, false));
      parts.forEach(part => part.dispose());
      return result;
    }
    function flowers(points, material, parent, marigold = false) {
      const geometry = flowerGeometry(marigold), item = new T.InstancedMesh(geometry, material, points.length), matrix = new T.Object3D();
      points.forEach((point, i) => {
        matrix.position.set(point[0], point[1], point[2]);
        matrix.rotation.set(point[4] || 0, point[5] || i * 2.4, point[6] || 0);
        matrix.scale.setScalar(point[3] || 1); matrix.updateMatrix(); item.setMatrixAt(i, matrix.matrix);
      });
      item.castShadow = true; item.receiveShadow = true; parent.add(item);
      return item;
    }
    function water(parent, radius = 2.3, y = .012) {
      const mask = root.document.createElement('canvas'); mask.width = 128; mask.height = 128;
      const ctx = mask.getContext('2d');
      const gradient = ctx.createRadialGradient(64, 64, 20, 64, 64, 64);
      gradient.addColorStop(0, '#fff'); gradient.addColorStop(.78, '#f9f9f9'); gradient.addColorStop(1, '#000');
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 128);
      const alpha = new T.CanvasTexture(mask); textures.add(alpha);
      const material = physical({ color: 0xa8d4cc, metalness: .21, roughness: .18, clearcoat: 1, clearcoatRoughness: .1, transparent: true, opacity: .5, alphaMap: alpha, depthWrite: false });
      const surface = mesh(ownGeometry(new T.CircleGeometry(radius, 96)), material, parent, [0, y, 0]);
      surface.rotation.x = -Math.PI / 2; surface.castShadow = false; surface.renderOrder = 2;
      const ripples = [], rippleMat = physical({ color: 0xe8f5e9, metalness: .35, roughness: .2, transparent: true, opacity: .28, depthWrite: false });
      for (let i = 0; i < 3; i++) {
        const ripple = torus(radius * (.48 + i * .18), .005, rippleMat, parent, [0, y + .006, 0], true);
        ripple.castShadow = false; ripple.renderOrder = 3; ripples.push(ripple);
      }
      return { surface, ripples };
    }

    function lotusLake(parent, asset) {
      const level = asset.waterLevel;
      const clock = { value: 0 }, waterline = { value: level };
      const patches = new Map();
      // Keep the authored leaf detail beneath a thin film of water. Geometry
      // above the surface stays dry; colour and caustics change with depth.
      asset.source.scene.traverse(node => {
        if (!node.isMesh) return;
        let part=node, immersed=false;
        while(part && part!==asset.normalized) {
          const name=part.userData?.name || part.name || '';
          if (/leaf|jade stem|sepal calyx|flower receptacle|dew/i.test(name)) immersed=true;
          part=part.parent;
        }
        if (!immersed) return;
        if (/dew/i.test(node.userData?.name || node.name)) node.castShadow=false;
        for (const material of Array.isArray(node.material)?node.material:[node.material]) {
          if (patches.has(material)) continue;
          const previous={compile:material.onBeforeCompile,key:material.customProgramCacheKey};
          patches.set(material,previous);
          material.onBeforeCompile=shader=>{
            previous.compile?.call(material,shader);
            shader.uniforms.lotusWaterY=waterline;shader.uniforms.lotusWaterTime=clock;
            shader.vertexShader='varying vec3 vLotusWaterPosition;\n'+shader.vertexShader;
            shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvLotusWaterPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
            shader.fragmentShader='varying vec3 vLotusWaterPosition;\nuniform float lotusWaterY;\nuniform float lotusWaterTime;\n'+shader.fragmentShader;
            shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
              float waterWave=.006*sin(vLotusWaterPosition.x*5.0+lotusWaterTime*.46)*sin(vLotusWaterPosition.z*6.0-lotusWaterTime*.31);
              float waterDepth=lotusWaterY+waterWave-vLotusWaterPosition.y;
              float immersed=smoothstep(-.009,.055,waterDepth);
              float deep=smoothstep(.01,.15,waterDepth);
              outgoingLight=mix(outgoingLight,outgoingLight*vec3(.53,.77,.78)+vec3(.015,.035,.029),immersed*.72);
              outgoingLight=mix(outgoingLight,vec3(.055,.13,.108),deep*.44);
              float caustic=pow(max(0.0,sin(vLotusWaterPosition.x*18.0+sin(vLotusWaterPosition.z*11.0+lotusWaterTime*.35)*1.6+lotusWaterTime*.42)),18.0);
              outgoingLight+=vec3(.12,.19,.15)*caustic*immersed*.12;
              float wetEdge=exp(-abs(waterDepth)/.010);
              outgoingLight+=vec3(.23,.29,.23)*wetEdge*.24;
              #include <opaque_fragment>
            `);
          };
          material.customProgramCacheKey=()=> 'neelangan-lotus-water-v47';
          material.needsUpdate=true;
        }
      });
      const material=ownMaterial(new T.ShaderMaterial({
        uniforms:{lakeTime:clock},transparent:true,depthWrite:false,depthTest:true,
        vertexShader:`varying vec3 vLake;void main(){vLake=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
        fragmentShader:`
          uniform float lakeTime;varying vec3 vLake;
          void main(){
            vec2 p=vLake.xy;float r=length(p);
            float edge=1.0-smoothstep(1.65,2.75,r);
            float swell=sin(p.x*7.0+sin(p.y*5.0+lakeTime*.30)*1.8-lakeTime*.42);
            float glint=pow(max(0.0,swell),24.0);
            float wake=sin(r*19.0-lakeTime*.68+sin(atan(p.y,p.x)*4.0)*.25);
            float ripple=pow(max(0.0,wake),36.0)*smoothstep(1.55,1.95,r)*(1.0-smoothstep(2.15,2.75,r));
            float alpha=edge*(.14+glint*.025+ripple*.105);
            vec3 colour=mix(vec3(.045,.105,.10),vec3(.60,.52,.30),min(1.0,glint*.65+ripple));
            gl_FragColor=vec4(colour,alpha);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`
      }));
      const surface=new T.Mesh(ownGeometry(new T.CircleGeometry(2.8,96)),material);
      surface.name='Lotus lake | water through leaf edges';surface.rotation.x=-Math.PI/2;
      surface.position.set(0,level,0);surface.renderOrder=3;parent.add(surface);

      // A restrained mirrored bloom lies below the same water plane. Reuse
      // geometry and synchronise morph weights so it opens with the flower.
      const reflection=new T.Group(), reflected=asset.normalized.clone(true), pairs=[];
      reflection.name='Lotus lake | softened bloom reflection';
      reflection.scale.y=-.5;reflection.position.y=level*1.5;reflection.add(reflected);parent.add(reflection);
      const originals=[];asset.normalized.traverse(node=>originals.push(node));
      let reflectedIndex=0;
      reflected.traverse(node=>{
        const original=originals[reflectedIndex++];
        pairs.push([original,node]);
        if(!node.isMesh)return;
        const petal=Boolean(original?.morphTargetInfluences?.length);
        node.visible=petal;node.castShadow=false;node.receiveShadow=false;
        if(!petal)return;
        node.material=ownMaterial(new T.MeshBasicMaterial({color:0xc8d8c7,vertexColors:true,transparent:true,opacity:.024,depthWrite:false,side:T.DoubleSide}));
        node.renderOrder=1;
      });
      return {
        pose(time){
          clock.value=time;
          pairs.forEach(([source,target])=>{
            target.position.copy(source.position);target.quaternion.copy(source.quaternion);target.scale.copy(source.scale);
            source.morphTargetInfluences?.forEach((weight,index)=>{target.morphTargetInfluences[index]=weight;});
          });
        },
        release(){patches.forEach((previous,material)=>{material.onBeforeCompile=previous.compile;material.customProgramCacheKey=previous.key;material.needsUpdate=true;});}
      };
    }

    function livingLotus(asset) {
      // The rooted leaves and water never follow the blossom's ambient sway.
      // A small pivot around the calyx moves the upper flower as one piece;
      // the authored opening remains a separate, scroll-controlled morph.
      const source=asset.source.scene, bloom=new T.Group(), parts=[];
      bloom.name='Lotus | living bloom motion';
      source.updateMatrixWorld(true);
      const base=asset.heart ? source.worldToLocal(asset.heart.localToWorld(asset.heartLocal.clone())) : new T.Vector3(0,.31,0);
      base.y-=.155;bloom.position.copy(base);source.add(bloom);source.updateMatrixWorld(true);
      [...source.children].forEach(node=>{
        if(node===bloom)return;
        let flowering=false;
        node.traverse(part=>{
          const name=part.userData?.name || part.name || '';
          if(part.morphTargetInfluences?.length || /petal|seedpod|calyx|filament|anther|receptacle|protecting[ _]sepal/i.test(name)) flowering=true;
        });
        if(!flowering)return;
        parts.push({node,parent:node.parent,position:node.position.clone(),quaternion:node.quaternion.clone(),scale:node.scale.clone()});
        bloom.attach(node);
      });
      const petals=[];
      bloom.traverse(node=>{
        if(/unfolding[ _]whorl/i.test(node.userData?.name || node.name || '')) petals.push({node,quaternion:node.quaternion.clone()});
      });
      const breath=new T.Quaternion(),axis=new T.Vector3(1,0,0);
      return {
        pose(p,clock){
          const alive=reduced()?0:smooth((p-.40)/.20);
          // A continuous back-and-forth turn remains visible after scrolling stops.
          bloom.rotation.set(Math.sin(clock*.63)*.045*alive,Math.sin(clock*.52)*.38*alive,Math.sin(clock*.51)*.04*alive);
          bloom.position.y=base.y+Math.sin(clock*.64)*.012*alive;
          petals.forEach(({node,quaternion},index)=>{
            breath.setFromAxisAngle(axis,Math.sin(clock*.72+index*.73)*.023*alive);
            node.quaternion.copy(quaternion).multiply(breath);
          });
        },
        release(){
          parts.forEach(({node,parent,position,quaternion,scale})=>{
            parent.add(node);node.position.copy(position);node.quaternion.copy(quaternion);node.scale.copy(scale);
          });
          bloom.removeFromParent();
        }
      };
    }

    function lotus(parent, scale = 1) {
      const group = new T.Group(); group.scale.setScalar(scale); parent.add(group);
      const petals = [], petalMat = physical({ color: 0xffffff, vertexColors: true, roughness: .49, sheen: .38, sheenColor: new T.Color(0xffe7df), sheenRoughness: .65, clearcoat: .06 });
      const rings = [[12, 1.7, .43, .27, 1.4], [10, 1.42, .38, .21, 1.18], [8, 1.13, .32, .16, .99], [6, .78, .25, .105, .76]];
      rings.forEach(([count, length, breadth, radius, angle], ring) => {
        const geometry = petalGeometry(length, breadth);
        for (let i = 0; i < count; i++) {
          const around = i / count * Math.PI * 2 + ring * .27;
          const pivot = new T.Group(); pivot.rotation.y = around; pivot.position.set(Math.sin(around) * radius, .11 + ring * .025, Math.cos(around) * radius);
          group.add(pivot);
          const petal = mesh(geometry, petalMat, pivot);
          petals.push({ petal, angle, ring, offset: Math.sin(i * 4.1 + ring) * .025 });
        }
      });
      const centerMat = physical({ color: 0xd9bc68, roughness: .6 });
      lathe([[0, 0], [.07, 0], [.14, .05], [.125, .14], [0, .15]], centerMat, group, [0, .13, 0], 32);
      const stamenGeometry = ownGeometry(new T.CylinderGeometry(.009, .004, .18, 5));
      const stamens = new T.InstancedMesh(stamenGeometry, centerMat, 34), part = new T.Object3D();
      for (let i = 0; i < 34; i++) {
        const angle = i * 2.4, r = .11 + (i % 3) * .027;
        part.position.set(Math.cos(angle) * r, .28 + (i % 4) * .008, Math.sin(angle) * r);
        part.rotation.set(Math.sin(angle) * .35, 0, -Math.cos(angle) * .35); part.updateMatrix(); stamens.setMatrixAt(i, part.matrix);
      }
      group.add(stamens);
      const sepalMat = physical({ color: 0xffffff, vertexColors: true, roughness: .76 });
      const sepalGeometry = petalGeometry(.8, .15, 16, true);
      for (let i = 0; i < 6; i++) {
        const pivot = new T.Group(); pivot.rotation.y = i / 6 * Math.PI * 2; group.add(pivot);
        const sepal = mesh(sepalGeometry, sepalMat, pivot, [0, .04, 0]); sepal.rotation.x = 1.63;
      }
      const pose = p => {
        petals.forEach(item => {
          const open = smooth((p - item.ring * .055) / .8);
          item.petal.rotation.x = mix(.035 + item.offset, item.angle + item.offset, open);
        });
      };
      pose(0);
      return { group, pose };
    }

    function buildInvitation() {
      const group = new T.Group(), bloom = lotus(group), pool = water(group, 2.75);
      // A shallow inverted bloom catches the water. It shares the curved
      // meshes, but never casts a second shadow or appears through the flower.
      const reflected = bloom.group.clone(true), reflectionMaterials = new Map();
      reflected.scale.y = -.32; reflected.position.y = -.045;
      reflected.traverse(node => {
        if (!node.isMesh) return;
        if (!reflectionMaterials.has(node.material)) {
          const copy = ownMaterial(node.material.clone()); copy.transparent = true; copy.opacity = .085; copy.depthWrite = false;
          reflectionMaterials.set(node.material, copy);
        }
        node.material = reflectionMaterials.get(node.material); node.castShadow = false; node.receiveShadow = false; node.renderOrder = 1;
      });
      group.add(reflected);
      const originalPetals = [], reflectionPetals = [];
      bloom.group.traverse(node => { if (node.isMesh) originalPetals.push(node); });
      reflected.traverse(node => { if (node.isMesh) reflectionPetals.push(node); });
      return {
        group, width: 5.1, height: 3.4,
        pose(p, clock) {
          const opening = smooth((p - .04) / .58);
          bloom.pose(opening);
          bloom.group.position.y = .01 + Math.sin(clock * .65) * .009;
          originalPetals.forEach((part, i) => reflectionPetals[i].quaternion.copy(part.quaternion));
          pool.ripples.forEach((ring, i) => ring.scale.setScalar(1 + Math.sin(clock * .42 + i * 1.7) * .018));
          group.rotation.y = mix(-.065, .055, opening);
        }
      };
    }

    function buildMehendi() {
      const group = new T.Group(), metal = brass(), antique = darkBrass(), cream = ivory(), green = sage();
      const weaveData = new Uint8Array(64 * 64 * 4);
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
        const at = (y * 64 + x) * 4;
        const weave = 140 + (x % 4 < 2 ? 28 : -28) * (y % 4 < 2 ? 1 : -1) + Math.sin(x * 2.31 + y * 5.71) * 12;
        weaveData[at] = weaveData[at + 1] = weaveData[at + 2] = weave; weaveData[at + 3] = 255;
      }
      const weave = new T.DataTexture(weaveData, 64, 64, T.RGBAFormat);
      weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(12, 12); weave.needsUpdate = true; textures.add(weave);
      const upholstery = physical({ color: 0x7f967a, roughness: .87, sheen: .42, sheenColor: new T.Color(0xc0caaa), bumpMap: weave, bumpScale: .013 });
      const base = roundedBox(3.28, .07, 1.36, .12, physical({ color: 0xd6c8aa, roughness: .83 }), group, [0, .015, 0]);
      base.receiveShadow = true;
      for (const x of [-1.43, 1.43]) {
        lathe([[0, 0], [.14, 0], [.14, .07], [.095, .11], [.08, .19], [.058, .28], [.046, 2.62], [.075, 2.69], [.075, 2.77], [.035, 2.85], [0, 2.91]], metal, group, [x, .045, 0]);
        torus(.089, .013, antique, group, [x, .21, 0], true);
        tube([[x, .2, .02], [x + .07, .8, .01], [x - .055, 1.4, .035], [x + .045, 2.05, .005], [x, 2.76, 0]], .012, green, group);
      }
      rod([-1.48, 2.77, 0], [1.48, 2.77, 0], .058, metal, group);
      tube([[-1.45, 2.76, 0], [-.75, 2.95, 0], [0, 3.04, 0], [.75, 2.95, 0], [1.45, 2.76, 0]], .021, metal, group);
      const rig = new T.Group(); rig.position.y = 2.7; group.add(rig);
      const seat = roundedBox(2.27, .11, .82, .065, metal, rig, [0, -2.0, 0]);
      roundedBox(2.11, .16, .76, .09, upholstery, rig, [0, -1.855, 0]);
      roundedBox(2.12, .39, .12, .12, upholstery, rig, [0, -1.56, -.31]);
      tube([[-1.01, -1.85, .34], [-.95, -1.82, .385], [0, -1.82, .385], [.95, -1.82, .385], [1.01, -1.85, .34]], .011, green, rig, 32);
      for (const x of [-1.02, 1.02]) {
        tube([[x, -1.91, .32], [x, -1.61, .22], [x, -1.55, -.05], [x, -1.57, -.31]], .035, metal, rig);
        const bolster = mesh(ownGeometry(new T.CapsuleGeometry(.115, .38, 4, 12)), cream, rig, [x * .78, -1.65, -.08]);
        bolster.rotation.x = Math.PI / 2;
      }
      const linkGeometry = ownGeometry(new T.TorusGeometry(.033, .008, 5, 10)), chain = new T.InstancedMesh(linkGeometry, metal, 4 * 43), matrix = new T.Object3D();
      let index = 0;
      for (const x of [-1.02, 1.02]) for (const z of [-.28, .28]) for (let i = 0; i < 43; i++) {
        matrix.position.set(x, -.045 - i * .0455, z); matrix.rotation.set(0, i % 2 ? Math.PI / 2 : 0, 0); matrix.scale.set(1, 1.3, 1); matrix.updateMatrix(); chain.setMatrixAt(index++, matrix.matrix);
      }
      chain.castShadow = true; rig.add(chain);
      const blossoms = [];
      for (const x of [-1.43, 1.43]) for (let i = 0; i < 19; i++) blossoms.push([x + Math.sin(i * .95) * .07, .32 + i * .126, .04 + Math.cos(i * .95) * .045, .55 + (i % 3) * .1, Math.PI / 2]);
      for (let i = 0; i < 24; i++) {
        const x = -1.42 + i * 2.84 / 23;
        blossoms.push([x, 2.75 - .16 * Math.sin(i / 23 * Math.PI), .03, .61 + (i % 3) * .1, Math.PI / 2]);
      }
      flowers(blossoms, cream, group);
      flowers([[-1.33, .08, .58, .9], [-1.02, .08, .54, .75], [1.22, .09, .56, .7]], cream, group);
      return { group, width: 3.85, height: 3.7, center: 1.43, pose(p, clock) { rig.rotation.x = Math.sin(clock * .78) * .024; group.rotation.y = -.13 + Math.sin((p - .5) * Math.PI) * .07; } };
    }

    function bowl(parent, radius, metal, position = [0, 0, 0]) {
      const profile = [[0, .06], [.28 * radius, .06], [.5 * radius, .08], [.76 * radius, .2], [.91 * radius, .35], [radius, .46], [radius * 1.018, .49], [radius * .986, .515], [radius * .95, .46], [radius * .86, .33], [radius * .7, .22], [.4 * radius, .155], [0, .155]];
      const vessel = lathe(profile, metal, parent, position, 80);
      torus(radius * 1.005, .024, metal, parent, [position[0], position[1] + .489, position[2]], true);
      return vessel;
    }
    function buildHaldi() {
      const group = new T.Group(), metal = brass(), cream = ivory(), yellow = saffron();
      bowl(group, 1.38, metal);
      for (const sign of [-1, 1]) {
        const handle = torus(.2, .026, metal, group, [sign * 1.37, .38, 0]);
        handle.rotation.y = Math.PI / 2;
      }
      const pool = water(group, 1.31, .423);
      pool.surface.material.opacity = .88;
      const white = [], gold = [];
      for (let i = 0; i < 19; i++) {
        const angle = i * 2.39996, r = .38 + Math.sqrt(i / 19) * .75;
        const point = [Math.cos(angle) * r, .452, Math.sin(angle) * r, i % 3 === 0 ? 1.2 : .86 + (i % 4) * .08, .06 * Math.sin(i), angle];
        (i % 3 === 0 ? gold : white).push(point);
      }
      const jasmine = flowers(white, cream, group), marigolds = flowers(gold, yellow, group, true);
      const dish = new T.Group(); dish.position.set(-1.57, .01, .69); dish.scale.setScalar(.29); group.add(dish);
      bowl(dish, 1, metal);
      lathe([[0, .27], [.75, .27], [.64, .39], [.41, .55], [.15, .64], [0, .65]], physical({ color: 0xe5a82e, roughness: 1 }), dish);
      flowers([[1.26, .08, .9, 1.03], [1.43, .07, .65, .78], [-1.13, .055, .95, .67]], yellow, group, true);
      const leafMat = physical({ color: 0xffffff, vertexColors: true, roughness: .78 });
      const leaf = mesh(petalGeometry(.87, .19, 18, true), leafMat, group, [1.15, .035, .63]); leaf.rotation.set(1.57, 0, -.86);
      return { group, width: 4.05, height: 2.7, center: .35, elevation: .78, pose(p, clock) { group.rotation.y = -.11 + (p - .5) * .18; jasmine.position.y = Math.sin(clock * .72) * .005; marigolds.position.y = Math.sin(clock * .72 + 1.1) * .006; pool.ripples.forEach((r, i) => r.scale.setScalar(1 + Math.sin(clock * .6 + i) * .017)); } };
    }

    function lantern(parent, x, z, scale, metal, cream) {
      const group = new T.Group(); group.position.set(x, .04, z); group.scale.setScalar(scale); parent.add(group);
      mesh(ownGeometry(new T.CylinderGeometry(.255, .255, .69, 6, 1, true)), physical({ color: 0xffedcb, roughness: .3, transparent: true, opacity: .45, depthWrite: false }), group, [0, .49, 0]);
      // The body is an open cage: only cap and foot are solid brass.
      lathe([[0, 0], [.31, 0], [.32, .08], [.26, .15], [0, .15]], metal, group, null, 6);
      lathe([[0, .84], [.3, .84], [.3, .89], [.19, 1.02], [0, 1.13]], metal, group, null, 6);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2;
        rod([Math.sin(a) * .255, .12, Math.cos(a) * .255], [Math.sin(a) * .255, .86, Math.cos(a) * .255], .012, metal, group);
      }
      mesh(ownGeometry(new T.CylinderGeometry(.08, .08, .3, 20)), cream, group, [0, .29, 0]);
      torus(.1, .015, metal, group, [0, 1.17, 0]);
      return group;
    }
    function buildSangeet() {
      const group = new T.Group(), metal = brass(), cream = ivory(), green = sage();
      const instrument = new T.Group(); instrument.position.set(-.42, .12, 0); instrument.rotation.z = -.18; group.add(instrument);
      const body = lathe([[0, -.08], [.25, -.055], [.45, .15], [.53, .45], [.47, .7], [.28, .9], [.1, 1.03], [0, 1.04]], physical({ color: 0xa87940, metalness: .45, roughness: .35 }), instrument);
      body.scale.z = .55;
      const face = mesh(ownGeometry(new T.CircleGeometry(.47, 64)), physical({ color: 0xd1ac73, metalness: .14, roughness: .54 }), instrument, [0, .44, .286]); face.scale.y = 1.2;
      const edge = torus(.465, .008, cream, instrument, [0, .44, .294]); edge.scale.y = 1.2;
      torus(.105, .009, darkBrass(), instrument, [0, .6, .304]);
      torus(.126, .006, metal, instrument, [0, .6, .305]);
      roundedBox(.2, .033, .055, .009, cream, instrument, [0, .23, .316]);
      roundedBox(.18, 2.17, .105, .035, physical({ color: 0x786647, metalness: .36, roughness: .4 }), instrument, [0, 1.78, .03]);
      for (let i = 0; i < 6; i++) rod([-.054 + i * .0215, .23, .315], [-.054 + i * .0215, 2.78, .104], .0031, cream, instrument);
      for (let i = 0; i < 14; i++) rod([-.104, 1.0 + i * .12, .101], [.104, 1.0 + i * .12, .101], .008, metal, instrument);
      for (let i = 0; i < 6; i++) {
        const sign = i % 2 ? 1 : -1, y = 2.24 + Math.floor(i / 2) * .17;
        rod([sign * .1, y, .025], [sign * .23, y, .025], .025, metal, instrument);
      }
      lathe([[0, 0], [.085, 0], [.11, .13], [.045, .24], [0, .27]], metal, instrument, [0, 2.85, 0]);
      lantern(group, .84, .08, .91, metal, cream);
      flowers([[-.95, .05, .45, .9], [-.72, .06, .65, .8], [.88, .05, .46, .8]], cream, group);
      tube([[-1.05, .045, .32], [-.6, .06, .63], [.1, .055, .52], [.75, .05, .31]], .014, green, group);
      return { group, width: 3.45, height: 3.65, center: 1.38, pose(p) { group.rotation.y = -.09 + (p - .5) * .15; } };
    }

    function buildWedding() {
      const group = new T.Group(), metal = brass(), cream = ivory(), green = sage(), yellow = saffron();
      for (const x of [-1.2, 1.2]) for (const z of [-.62, .62]) {
        lathe([[0, 0], [.16, 0], [.16, .09], [.095, .17], [.052, .28], [.052, 2.4], [.1, 2.49], [.13, 2.57], [0, 2.65]], cream, group, [x, 0, z], 24);
        torus(.085, .016, metal, group, [x, .23, z], true);
      }
      for (const z of [-.62, .62]) rod([-1.27, 2.52, z], [1.27, 2.52, z], .058, metal, group);
      for (const x of [-1.2, 1.2]) rod([x, 2.52, -.67], [x, 2.52, .67], .058, metal, group);
      const garlands = [];
      for (let i = 0; i <= 20; i++) {
        const x = -1.22 + i * 2.44 / 20;
        garlands.push([x, 2.5 - .27 * Math.sin(i / 20 * Math.PI), .66, .74, Math.PI / 2]);
        garlands.push([x, 2.55, -.62, .65, Math.PI / 2]);
      }
      flowers(garlands, cream, group);
      const copper = physical({ color: 0xbc8556, metalness: .8, roughness: .33 });
      for (let i = 0; i < 3; i++) {
        const size = 1.22 - i * .17, frame = roundedBox(size, .115, size, .02, copper, group, [0, .09 + i * .105, .09]);
        frame.receiveShadow = true;
      }
      const coalMat = physical({ color: 0x5b4b38, roughness: 1 });
      roundedBox(.67, .012, .67, .018, coalMat, group, [0, .367, .09]);
      rod([-.27, .402, -.1], [.24, .402, .27], .041, coalMat, group);
      rod([.26, .416, -.08], [-.23, .416, .27], .035, coalMat, group);
      const flameMat = physical({ color: 0xffffff, vertexColors: true, roughness: .66, emissive: 0xed9a33, emissiveIntensity: .46 });
      const flameGeometry = ownGeometry(new T.LatheGeometry([[0, 0], [.07, .013], [.11, .07], [.13, .17], [.091, .32], [.049, .46], [.022, .6], [0, .72]].map(p => new T.Vector2(...p)), 18));
      const flamePositions = flameGeometry.getAttribute('position'), flameColors = [], flameColor = new T.Color();
      for (let i = 0; i < flamePositions.count; i++) {
        const y = flamePositions.getY(i), t = y / .72;
        flamePositions.setXYZ(i, flamePositions.getX(i) + Math.sin(t * 2.5) * t * .12, y, flamePositions.getZ(i) * .67);
        flameColor.set(0xd97124).lerp(new T.Color(0xffe6a0), smooth(t));
        flameColors.push(flameColor.r, flameColor.g, flameColor.b);
      }
      flameGeometry.setAttribute('color', new T.Float32BufferAttribute(flameColors, 3)); flameGeometry.computeVertexNormals();
      const flames = [];
      for (let i = 0; i < 5; i++) {
        const flame = mesh(flameGeometry, flameMat, group, [(i - 2) * .1, .397, .08 + Math.sin(i * 2) * .08]);
        flame.scale.set(.7 + (i % 2) * .25, .73 + (i % 3) * .13, .8); flame.userData.baseHeight = flame.scale.y;
        flame.rotation.y = i * 1.9; flame.rotation.z = Math.sin(i) * .13; flame.castShadow = false; flames.push(flame);
      }
      flowers([[-.87, .08, .69, 1.2], [.84, .08, .64, 1.1], [-.92, .08, -.35, .9]], yellow, group, true);
      tube([[-1.22, .2, .6], [-1.18, .75, .62], [-1.22, 1.25, .65], [-1.18, 1.8, .64], [-1.2, 2.5, .62]], .016, green, group);
      return { group, width: 3.45, height: 3.45, center: 1.15, pose(p, clock) { group.rotation.y = -.19 + (p - .5) * .1; flames.forEach((f, i) => { f.scale.y = f.userData.baseHeight * (1 + Math.sin(clock * 2.4 + i) * .075); f.rotation.z = Math.sin(clock * 1.9 + i) * .08; }); } };
    }
    function buildReception() {
      const group = new T.Group(), metal = brass(), cream = ivory(), green = sage();
      lathe([[0, 0], [1.3, 0], [1.37, .06], [1.39, .11], [1.34, .13], [1.28, .075], [0, .075]], metal, group);
      const glassMat = physical({ color: 0xf5f6e5, metalness: .06, roughness: .1, transparent: true, opacity: .43, clearcoat: 1, depthWrite: false });
      const wine = physical({ color: 0xe7cb83, roughness: .18, metalness: .14, transparent: true, opacity: .66, depthWrite: false });
      for (const [x, z, turn] of [[-.4, .07, -.07], [.35, -.14, .075]]) {
        const flute = new T.Group(); flute.position.set(x, .08, z); flute.rotation.z = turn; group.add(flute);
        lathe([[0, 0], [.26, 0], [.27, .025], [.045, .065], [.025, .73], [.125, .84], [.19, 1.07], [.195, 1.66], [.183, 1.67], [.177, 1.11], [.11, .88], [.012, .77], [0, .07]], glassMat, flute, null, 48);
        lathe([[0, .84], [.108, .86], [.175, 1.08], [.179, 1.36], [0, 1.36]], wine, flute, null, 48);
        torus(.191, .007, metal, flute, [0, 1.66, 0], true);
      }
      const blossoms = [];
      for (let i = 0; i < 13; i++) {
        const x = -.99 + i * .16, z = .64 + Math.sin(i * .46) * .16;
        blossoms.push([x, .12 + Math.sin(i * .7) * .016, z, .75 + (i % 3) * .14]);
      }
      flowers(blossoms, cream, group);
      tube([[-1.15, .13, .56], [-.4, .13, .81], [.4, .13, .71], [1.1, .13, .62]], .017, green, group);
      return { group, width: 3.55, height: 2.85, center: .8, elevation: .38, pose(p) { group.rotation.y = -.18 + (p - .5) * .2; } };
    }
    function buildVidaai() {
      const group = new T.Group(), first = lotus(group, .68), second = lotus(group, .51), pool = water(group, 2.45);
      first.group.position.set(-.62, .035, .2); second.group.position.set(.77, .035, -.35);
      return { group, width: 4.75, height: 3.0, center: .35, elevation: .6, pose(p, clock) { first.pose(.74 + smooth(p) * .26); second.pose(.61 + smooth(p) * .29); first.group.position.y = .035 + Math.sin(clock * .55) * .009; second.group.position.y = .035 + Math.sin(clock * .55 + 1.5) * .009; pool.ripples.forEach((r, i) => r.scale.setScalar(1 + Math.sin(clock * .5 + i) * .018)); } };
    }

    const builders = { invitation: buildInvitation, mehendi: buildMehendi, haldi: buildHaldi, sangeet: buildSangeet, wedding: buildWedding, reception: buildReception, vidaai: buildVidaai };
    function disposeModel(asset) {
      if (!asset) return;
      const modelGeometries = new Set(), modelMaterials = new Set(), modelTextures = new Set(), skeletons = new Set();
      asset.scene.traverse(item => {
        if (item.geometry) modelGeometries.add(item.geometry);
        if (item.skeleton) skeletons.add(item.skeleton);
        if (item.isInstancedMesh) item.dispose();
        for (const material of Array.isArray(item.material) ? item.material : [item.material]) {
          if (!material) continue;
          modelMaterials.add(material);
          Object.values(material).forEach(value => { if (value?.isTexture) modelTextures.add(value); });
        }
      });
      // Several skin meshes commonly share one rig. Release its GPU bone
      // texture once, including when an inactive cached ceremony is evicted.
      const boneTextures = new Set();
      skeletons.forEach(skeleton => {
        const texture = skeleton.boneTexture;
        if (texture) {
          modelTextures.delete(texture);
          if (boneTextures.has(texture)) skeleton.boneTexture = null;
          else boneTextures.add(texture);
        }
        skeleton.dispose();
      });
      modelGeometries.forEach(item => item.dispose()); modelMaterials.forEach(item => item.dispose());
      const images = new Set();
      modelTextures.forEach(item => { item.dispose(); if (item.source?.data?.close) images.add(item.source.data); });
      images.forEach(item => item.close());
    }
    function prepareModel(asset, kind) {
      if (!asset?.scene) throw new Error('The ceremony model has no scene');
      asset.scene.updateMatrixWorld(true);
      const hint = kind !== 'invitation' && asset.scene.userData?.neelanganPoseBounds;
      // Owned ceremony exports carry bounds checked against their authored
      // joint poses and full animation offline. A finite, versioned envelope
      // avoids millions of skin evaluations on the guest's first visit.
      const hinted = hint && hint.version === 1 && hint.space === 'gltf-y-up' && hint.validated === true && Number.isInteger(hint.samples) && hint.samples >= 17 &&
        ['min','max'].every(key => Array.isArray(hint[key]) && hint[key].length === 3 && hint[key].every(value => Number.isFinite(value) && Math.abs(value) < 20)) &&
        hint.min.every((value,index) => hint.max[index] - value > .001 && hint.max[index] - value < 20);
      const bounds = hinted ? new T.Box3(new T.Vector3().fromArray(hint.min), new T.Vector3().fromArray(hint.max)) : new T.Box3().setFromObject(asset.scene), size = bounds.getSize(new T.Vector3());
      if (bounds.isEmpty() || !Number.isFinite(size.length()) || Math.max(size.x, size.z) <= 0) throw new Error('The ceremony model has invalid dimensions');
      const center = bounds.getCenter(new T.Vector3()), scale = 4.6 / Math.max(size.x, size.z);
      let radiusSquared = 0, hasVertices = false;
      const vertex = new T.Vector3(), instanceMatrix = new T.Matrix4(), worldMatrix = new T.Matrix4();
      const envelope = bounds.clone(), dynamic = new Set(), skeletons = new Set();
      const eventMotion = !hinted && kind !== 'invitation' && asset.animations?.length;
      if (eventMotion) {
        asset.scene.traverse(item => {
          if (item.isSkinnedMesh || item.morphTargetInfluences?.length) dynamic.add(item);
          if (item.skeleton) skeletons.add(item.skeleton);
        });
        // Rigid props attached to an animated hand/root need bounds too, but
        // stationary scenery is never rescanned for every sampled pose.
        for (const clip of asset.animations) for (const track of clip.tracks) {
          const parsed = T.PropertyBinding.parseTrackName(track.name);
          const target = T.PropertyBinding.findNode(asset.scene, parsed.nodeName);
          target?.traverse(item => { if (item.geometry) dynamic.add(item); });
        }
      }
      function includePoint() {
        if (!Number.isFinite(vertex.lengthSq())) return;
        radiusSquared = Math.max(radiusSquared, (vertex.x - center.x) ** 2 + (vertex.z - center.z) ** 2);
        envelope.expandByPoint(vertex); hasVertices = true;
      }
      function measure(item, sampled = false) {
        const positions = item.geometry?.getAttribute('position');
        if (!positions) return;
        const deformed = kind !== 'invitation' && (item.isSkinnedMesh || item.morphTargetInfluences?.length);
        if (sampled && !deformed && !item.geometry.boundingBox) item.geometry.computeBoundingBox();
        const instances = item.isInstancedMesh ? item.count : 1;
        for (let instance = 0; instance < instances; instance++) {
          if (item.isInstancedMesh) { item.getMatrixAt(instance, instanceMatrix); worldMatrix.multiplyMatrices(item.matrixWorld, instanceMatrix); }
          else worldMatrix.copy(item.matrixWorld);
          if (sampled && !deformed) {
            const box = item.geometry.boundingBox;
            for (let corner = 0; corner < 8; corner++) {
              vertex.set(corner & 1 ? box.max.x : box.min.x, corner & 2 ? box.max.y : box.min.y, corner & 4 ? box.max.z : box.min.z).applyMatrix4(worldMatrix);
              includePoint();
            }
            continue;
          }
          for (let i = 0; i < positions.count; i++) {
            if (deformed) item.getVertexPosition(i, vertex);
            else vertex.fromBufferAttribute(positions, i);
            vertex.applyMatrix4(worldMatrix); includePoint();
          }
        }
      }
      if (hinted) { radiusSquared = (size.x * size.x + size.z * size.z) / 4; hasVertices = true; }
      else asset.scene.traverse(item => measure(item));
      if (dynamic.size) {
        const snapshots = [];
        asset.scene.traverse(node => snapshots.push({ node, position: node.position.clone(), quaternion: node.quaternion.clone(), scale: node.scale.clone(), matrix: node.matrix.clone(), morph: node.morphTargetInfluences?.slice() }));
        const mixer = new T.AnimationMixer(asset.scene);
        try {
          const duration = Math.max(...asset.animations.map(clip => clip.duration)), times = new Set();
          // Seventeen uniform poses plus up to sixteen authored key times keep
          // the load-time work bounded. Only deforming vertices are skinned;
          // animated rigid parts use their eight local box corners instead.
          if (duration > 0) {
            for (let i = 0; i <= 16; i++) times.add(duration * i / 16);
            const authored = [...new Set(asset.animations.flatMap(clip => clip.tracks.flatMap(track => Array.from(track.times))))].sort((a,b) => a-b);
            for (let i = 0; i < Math.min(16, authored.length); i++) times.add(authored[Math.round(i * (authored.length - 1) / Math.max(1, Math.min(16, authored.length) - 1))]);
            asset.animations.forEach(clip => mixer.clipAction(clip).play());
            for (const time of [...times].sort((a,b) => a-b)) {
              mixer.setTime(Math.min(time, Math.max(0, duration - .00001)));
              asset.scene.updateMatrixWorld(true); skeletons.forEach(skeleton => skeleton.update());
              dynamic.forEach(item => measure(item, true));
            }
          }
        } finally {
          mixer.stopAllAction(); mixer.uncacheRoot(asset.scene);
          snapshots.forEach(({ node, position, quaternion, scale: nodeScale, matrix, morph }) => {
            node.position.copy(position); node.quaternion.copy(quaternion); node.scale.copy(nodeScale); node.matrix.copy(matrix);
            if (morph) node.morphTargetInfluences.splice(0, morph.length, ...morph);
          });
          asset.scene.updateMatrixWorld(true); skeletons.forEach(skeleton => skeleton.update());
        }
      }
      const motionMargin = dynamic.size ? envelope.getSize(new T.Vector3()).length() * .02 : 0;
      const normalized = new T.Group();
      normalized.scale.setScalar(scale);
      normalized.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      normalized.add(asset.scene);
      asset.scene.traverse(item => {
        if (!item.isMesh) return;
        item.castShadow = true; item.receiveShadow = true;
        if (kind !== 'reception') return;
        for (const material of Array.isArray(item.material) ? item.material : [item.material]) {
          const crystal = material?.name?.startsWith('Crystal |');
          const champagne = material?.name?.startsWith('Champagne |');
          if (!crystal && !champagne) continue;
          // Keep the physical glTF glass; its background is supplied by the
          // transmission-only fill, not the old ghosted alpha silhouette.
          material.transparent = false;
          material.opacity = 1;
          if (crystal) {
            material.color.set(0xfafffc);
            material.transmission = 1;
            material.roughness = .07;
            material.specularIntensity = .35;
            material.envMapIntensity = .55;
          }
          material.side = T.FrontSide;
          material.depthWrite = true;
          material.needsUpdate = true;
          item.castShadow = false; item.receiveShadow = false;
        }
      });
      // Actual radial extent keeps every handle in view through a full turn
      // without reserving the empty corners of the model's bounding box.
      const span = ((hasVertices ? 2 * Math.sqrt(radiusSquared) : Math.hypot(size.x, size.z)) + motionMargin * 2) * scale;
      let heart=null, broadLeaf=null;
      if(kind==='invitation')asset.scene.traverse(node=>{
        const name=node.userData?.name || node.name;
        if(name==='Lotus | complete seedpod' || name==='Lotus_|_complete_seedpod')heart=node;
        if(name==='Lotus | cupped broad leaf' || name==='Lotus_|_cupped_broad_leaf')broadLeaf=node;
      });
      normalized.updateMatrixWorld(true);
      const leafBounds=broadLeaf ? new T.Box3().setFromObject(broadLeaf) : null;
      const waterLevel=leafBounds ? mix(leafBounds.min.y,leafBounds.max.y,.69) : .76;
      const heartLocal = new T.Vector3(0,.035,0);
      if (heart?.geometry) {
        heart.geometry.computeBoundingBox();
        heart.geometry.boundingBox.getCenter(heartLocal); heartLocal.y += .035;
      }
      return { source: asset, normalized, span, height: (envelope.max.y - envelope.min.y + motionMargin * 2) * scale,
        center: ((envelope.min.y + envelope.max.y) * .5 - bounds.min.y) * scale, heart, heartLocal, waterLevel };
    }
    function buildImportedModel(record) {
      const asset = record.asset, kind = record.kind;
      const group = new T.Group(), pivot = new T.Group();
      group.add(pivot); pivot.add(asset.normalized);
      let mixer = null;
      const duration = Math.max(0,...(asset.source.animations || []).map(clip => clip.duration));
      if (asset.source.animations?.length) {
        mixer = new T.AnimationMixer(asset.source.scene);
        asset.source.animations.forEach(clip => {
          const action = mixer.clipAction(clip);
          if (kind === 'invitation') { action.setLoop(T.LoopOnce,1); action.clampWhenFinished = true; }
          action.play();
        });
        // GLBs may store a bind pose on their nodes and the seated baseline in
        // constant animation keys. Paint that baseline before the first RAF.
        if (kind !== 'invitation') mixer.update(0);
      }
      if (kind !== 'invitation') {
        if (!orbit) orbit = createOrbitControls(host, canvas,
          yaw => { orbitYaw = yaw; orbitAngles.set(type,yaw); pose(); render(); },
          zoom => { detailZoom = zoom; detailZooms.set(type,zoom); updateCamera(); render(); });
        orbitYaw = orbitAngles.get(kind) || 0; detailZoom = detailZooms.get(kind) || 1;
        orbit.setScene(sceneNames[kind],orbitYaw,detailZoom);
      }
      const elevation = ({invitation:.70,mehendi:.32,haldi:.32,sangeet:.38,wedding:.35,reception:.52,vidaai:.60})[kind];
      const bloom=kind==='invitation' ? livingLotus(asset) : null;
      const lake=kind==='invitation' ? lotusLake(group,asset) : null;
      record.used = ++useSequence;
      return {
        group, imported: true, animated: Boolean(lake) || Boolean(mixer) && kind !== 'invitation', width: asset.span + .35,
        height: Math.max(3.1, asset.height * Math.cos(elevation) + asset.span * Math.sin(elevation) + .45),
        center: asset.center, elevation,
        bloomAnchor() { return asset.heart ? asset.heartLocal.clone().applyMatrix4(asset.heart.matrixWorld) : new T.Vector3(0,1.35,0); },
        pose(p, clock) {
          group.rotation.y = -.18 + (p - .5) * (kind === 'wedding' ? .48 : .32) + (kind==='invitation'?0:Math.sin(clock * .18) * .015);
          pivot.rotation.y = kind === 'invitation' ? 0 : orbitYaw;
          if (kind === 'invitation' && mixer) mixer.setTime(smooth((p + .02) / .48) * Math.max(0,duration - .001));
          bloom?.pose(p,clock);
          lake?.pose(clock);
        },
        step(dt) { if (kind !== 'invitation') mixer?.update(dt); },
        release() { lake?.release(); bloom?.release(); if (mixer) { mixer.stopAllAction(); mixer.uncacheRoot(asset.source.scene); } }
      };
    }
    function syncEnvironment() {
      const studio = importedType(type) && Boolean(modelRecords.get(type)?.asset && studioEnvironment);
      scene.environment = studio ? studioEnvironment.texture : environment.texture;
      scene.environmentIntensity = studio ? .75 : .62;
      sunlight.intensity = studio ? 1.05 : 2.65;
      hemi.intensity = studio ? .65 : .95;
      bounce.intensity = .55;
      sunlight.position.set(-3.5,7,4);
      renderer.toneMapping = studio && type !== 'haldi' ? T.AgXToneMapping : T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = studio && type !== 'haldi' ? .92 : .97;
      if (studio && ['mehendi','haldi','sangeet','wedding'].includes(type)) {
        // A broad front-side key models cheeks, fingers and cloth folds;
        // restrained fill keeps the anatomical textures from washing out.
        scene.environmentIntensity = .50;
        sunlight.position.set(-3.5,4.5,5); sunlight.intensity = 1.45;
        hemi.intensity = .32; bounce.intensity = .28;
        renderer.toneMapping = T.AgXToneMapping;
        renderer.toneMappingExposure = .98;
      }
      if (invitation) {
        scene.environmentIntensity = studio ? .52 : .50;
        sunlight.color.set(0xfff5e8); sunlight.intensity = 1.25;
        sunlight.position.set(-4,5,6);
        sunlight.shadow.mapSize.set(2048,2048);
        sunlight.shadow.normalBias = .004;
        hemi.intensity = .20; bounce.intensity = .40;
        renderer.toneMapping = T.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1;
      }
    }
    function syncOrbit() {
      const opacity = host.style.opacity === '' ? 1 : Number(host.style.opacity ?? 1);
      orbit?.setEnabled(!disposed && !contextLost && active && visible() && !reduced() && !invitation && importedType(type) && Boolean(modelRecords.get(type)?.asset) && opacity > .05);
    }
    function releaseDecoder(record) {
      const decoder = record.decoder; record.decoder = null;
      if (!decoder) return;
      decoder.closed = true; decoder.dispose();
      // Decoder libraries may finish after cancellation. Revoke any late blob
      // URL too; the guarded worker acquisition below cannot revive decoding.
      decoder.decoderPending?.then(() => decoder.dispose(), () => {});
    }
    function setModelStatus(record, status) {
      if (record.kind === 'haldi') host.setAttribute('data-haldi-model',status);
      if (type === record.kind) host.setAttribute('data-ritual-model',status);
    }
    function trimModels() {
      // Keep the current ceremony and one neighbour; release older GPU meshes.
      const loaded = [...modelRecords.values()].filter(record => record.asset && record.kind !== type).sort((a,b) => b.used-a.used);
      loaded.slice(1).forEach(record => { disposeModel(record.asset.source); record.asset=null; });
    }
    function requestModel(kind) {
      const record = modelRecord(kind);
      if (record.load || record.asset || record.failed || disposed) return;
      setModelStatus(record,'loading');
      record.manager = new T.LoadingManager();
      // The model and lighting fail independently. Missing HDR never replaces
      // successfully loaded geometry, and an unavailable GLB has a clear state.
      record.load = Promise.all([importLocal('./vendor/GLTFLoader.js'), importLocal('./vendor/DRACOLoader.js')])
        .then(([{ GLTFLoader }, { DRACOLoader }]) => {
          if (disposed) return null;
          class CeremonyDecoder extends DRACOLoader {
            _getWorker(...args) {
              if (this.closed) return Promise.reject(new Error('Ceremony decoding was cancelled'));
              return super._getWorker(...args).then(worker => {
                if (this.closed) { this.dispose(); throw new Error('Ceremony decoding was cancelled'); }
                return worker;
              });
            }
          }
          record.decoder = new CeremonyDecoder(record.manager)
            .setDecoderPath(new URL('./vendor/draco/', scriptURL).href).setWorkerLimit(1);
          return new GLTFLoader(record.manager).setDRACOLoader(record.decoder)
            .loadAsync(new URL(modelPaths[kind], scriptURL).href);
        })
        .then(asset => {
          if (!asset) return;
          if (disposed) { disposeModel(asset); return; }
          try { record.asset = prepareModel(asset, kind); record.used = ++useSequence; }
          catch (error) { disposeModel(asset); throw error; }
          setModelStatus(record,'ready');
          if (type === kind) { try { build(kind); render(); } catch (error) { fail(error); } }
          trimModels();
        }).catch(() => {
          if (disposed) return;
          record.failed = true; setModelStatus(record,'fallback');
          if (type === kind) { try { build(kind); render(); } catch (error) { fail(error); } }
        }).finally(() => { releaseDecoder(record); record.load=null; record.manager=null; });
      if (lightingLoad || studioEnvironment) return;
      host.setAttribute('data-haldi-environment','loading');
      lightingManager = new T.LoadingManager();
      lightingLoad = importLocal('./vendor/HDRLoader.js')
        .then(({ HDRLoader }) => disposed ? null : new HDRLoader(lightingManager).loadAsync(new URL('./assets/haldi-studio-v39.hdr', scriptURL).href))
        .then(texture => {
          if (!texture) return;
          if (disposed) { texture.dispose(); return; }
          const generator = new T.PMREMGenerator(renderer);
          try { texture.mapping = T.EquirectangularReflectionMapping; studioEnvironment = generator.fromEquirectangular(texture); }
          finally { texture.dispose(); generator.dispose(); }
          host.setAttribute('data-haldi-environment', 'ready');
          syncEnvironment(); render();
        }).catch(() => { if (!disposed) host.setAttribute('data-haldi-environment', 'fallback'); });
    }
    function releaseSculpture() {
      if (sculpture) {
        sculpture.release?.();
        if (!sculpture.imported) sculpture.group.traverse(item => { if (item.isInstancedMesh) item.dispose(); });
        scene.remove(sculpture.group);
      }
      geometries.forEach(item => item.dispose()); geometries.clear();
      materials.forEach(item => item.dispose()); materials.clear();
      textures.forEach(item => item.dispose()); textures.clear();
      sculpture = null;
    }
    function chooseType(requested) {
      const next = requested === 'vows' ? 'wedding' : requested;
      if (!builders[next] || next === 'invitation') return 'mehendi';
      return next;
    }
    function build(next) {
      orbit?.setEnabled(false);
      releaseSculpture(); type = next;
      if (importedType(type)) {
        requestModel(type);
        const record = modelRecord(type);
        setModelStatus(record,record.asset ? 'ready' : record.failed ? 'fallback' : 'loading');
        sculpture = record.asset ? buildImportedModel(record) : record.failed ? builders[type]() : { group: new T.Group(), pending: true, width: 5, height: 4, pose() {} };
      } else { host.removeAttribute('data-ritual-model'); sculpture = builders[type](); }
      scene.add(sculpture.group);
      syncEnvironment(); pose(); updateCamera(); syncOrbit();
      if (ready) syncLoop();
      if(invitation&&!sculpture.pending)options.onReady?.();
    }
    function pose() {
      if (!sculpture) return;
      sculpture.pose(progress, reduced() ? 0 : time);
      // One slow breath lights both the physical heart and its projected type.
      // It never switches off during reading and uses the existing scene clock.
      const lightBreath=reduced()?1:.96+.04*Math.cos(time*.82);
      bloomLight.intensity = invitation && sculpture.imported ? smooth((progress-.16)/.15)*.30*lightBreath : 0;
      if (!invitation) {
        const arrival = smooth(progress / .2);
        const departure = smooth((progress - .83) / .17);
        const scale = .96 + arrival * .04 - departure * .025;
        sculpture.group.scale.setScalar(scale);
        sculpture.group.position.y = -.08 * (1 - arrival) - departure * .025;
      }
    }
    function updateCamera() {
      if (!width || !height || !sculpture) return;
      const aspect = width / height;
      // The desktop canvas is also narrow, so use the viewport to give only
      // phone invitations more breathing room around the flower and leaves.
      const spanY = Math.max(sculpture.height, sculpture.width / aspect) * (invitation && root.innerWidth < 760 ? 1.19 : 1);
      camera.zoom = !invitation && sculpture.imported ? detailZoom : 1;
      camera.left = -spanY * aspect / 2; camera.right = spanY * aspect / 2;
      camera.top = spanY / 2; camera.bottom = -spanY / 2;
      let center = sculpture.center ?? .5, elevation = sculpture.elevation ?? .36;
      if (invitation) {
        const opening = smooth((progress - .04) / .44);
        center = mix(.91, .34, opening); elevation = mix(.48, .64, opening);
        camera.setViewOffset(width, height, 0, -height * mix(.08, .25, opening), width, height);
      } else if (width <= 360 && (type === 'mehendi' || type === 'wedding')) {
        // Lift tall scenes clear of the fixed music control on narrow phones.
        camera.setViewOffset(width, height, 0, type === 'mehendi' ? 52 : 36, width, height);
      } else camera.clearViewOffset();
      camera.position.set(.09, center + Math.sin(elevation) * 10, Math.cos(elevation) * 10);
      camera.lookAt(0, center, 0); camera.updateProjectionMatrix();
    }
    function updateBloomAnchor() {
      if (invitation && sculpture?.bloomAnchor && width && height) {
        scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
        const anchor=sculpture.bloomAnchor(); bloomLight.position.copy(anchor); bloomLight.position.y += .12;
        const projected=anchor.project(camera);
        options.onBloomAnchor?.({x:(projected.x*.5+.5)*width,y:(.5-projected.y*.5)*height,width,height,lightStrength:bloomLight.intensity/.30,time:reduced()?0:time});
      }
    }
    function fail(error) {
      if (failed || disposed) return;
      failed = true; contextLost = true; active = false; syncLoop();
      try { options.onError?.(error); } catch (_) { /* The caller owns its fallback. */ }
    }
    function render(initialPaint = false) {
      if (disposed || contextLost || !visible() || (!active && !initialPaint)) return;
      try { updateBloomAnchor(); renderer.render(scene, camera); }
      catch (error) { if (!ready) throw error; fail(error); }
    }
    function frame(stamp) {
      raf = 0;
      if (!shouldAnimate()) { lastTime = 0; return; }
      // The close lotus follows a smoother 60Hz cadence. The other scenes keep
      // their existing 30Hz budget; fractional timestamps cannot skip a beat.
      const interval=1000/(invitation?60:30);
      if (lastTime && stamp - lastTime < interval-.65) { raf = root.requestAnimationFrame(frame); return; }
      const dt = lastTime ? Math.min(.05, Math.max(0, (stamp - lastTime) / 1000)) : 0;
      lastTime = stamp; time += dt;
      sculpture?.step?.(dt);
      pose(); render();
      if (shouldAnimate()) raf = root.requestAnimationFrame(frame);
    }
    function shouldAnimate() {
      return !disposed && active && visible() && !contextLost && !reduced() && !sculpture?.pending && (!sculpture?.imported || sculpture.animated);
    }
    function syncLoop() {
      if (raf) root.cancelAnimationFrame(raf);
      raf = 0; lastTime = 0;
      syncOrbit();
      if (shouldAnimate()) raf = root.requestAnimationFrame(frame);
    }
    function resize() {
      if (disposed) return;
      const bounds = host.getBoundingClientRect();
      width = Math.max(0, Math.round(bounds.width || host.clientWidth || 0));
      height = Math.max(0, Math.round(bounds.height || host.clientHeight || 0));
      const pixelRatio=invitation ? Math.min(2.5,Math.max(1.5,root.devicePixelRatio||1),Math.sqrt(2200000/Math.max(1,width*height))) : Math.min(1.5,root.devicePixelRatio||1);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(Math.max(1, width), Math.max(1, height), false);
      updateCamera(); render(!ready); syncLoop();
    }
    function setProgress(value, requestedType) {
      if (disposed) return;
      progress = clamp(Number.isFinite(Number(value)) ? Number(value) : 0);
      if (!invitation && requestedType && chooseType(requestedType) !== type) build(chooseType(requestedType));
      pose(); updateCamera(); syncOrbit(); render();
    }
    function setActive(value) {
      if (disposed) return;
      const next = Boolean(value);
      if (active === next) return;
      active = next; pose(); render(); syncLoop();
    }
    function onVisibility() { if (!root.document.hidden) { pose(); render(); } syncLoop(); }
    function onMotionChange() { pose(); render(); syncLoop(); }
    function onContextLost(event) { event.preventDefault(); fail(new Error('The garden sculpture graphics context was lost')); }
    function destroy() {
      if (disposed) return;
      disposed = true; active = false;
      if (raf) root.cancelAnimationFrame(raf); raf = 0;
      root.document.removeEventListener('visibilitychange', onVisibility);
      reduce?.removeEventListener?.('change', onMotionChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      lightingManager?.abort(); lightingManager = null;
      modelRecords.forEach(record => { record.manager?.abort(); releaseDecoder(record); });
      orbit?.destroy(); orbit = null;
      releaseSculpture();
      modelRecords.forEach(record => { disposeModel(record.asset?.source); record.asset=null; });
      studioEnvironment?.dispose(); studioEnvironment = null;
      for (const [name, value] of [['data-haldi-model', originalModelStatus], ['data-haldi-environment', originalEnvironmentStatus], ['data-ritual-model', originalRitualStatus]]) {
        if (value == null) host.removeAttribute(name); else host.setAttribute(name, value);
      }
      shadow.geometry.dispose(); shadow.material.dispose();
      transmissionFill.geometry.dispose(); transmissionFill.material.dispose();
      environment.dispose(); sunlight.shadow.map?.dispose();
      renderer.renderLists.dispose(); renderer.dispose(); renderer.forceContextLoss();
      canvas.remove();
    }
    try {
      build(invitation ? 'invitation' : chooseType(options.kind)); resize();
      root.document.addEventListener('visibilitychange', onVisibility);
      reduce?.addEventListener?.('change', onMotionChange);
      canvas.addEventListener('webglcontextlost', onContextLost);
      ready = true;
    } catch (error) { destroy(); throw error; }
    return { setProgress, resize, setActive, destroy, isReady:()=>!disposed&&!contextLost&&Boolean(sculpture)&&!sculpture.pending };
    } catch (error) {
      renderer.domElement?.remove();
      renderer.dispose(); renderer.forceContextLoss();
      throw error;
    }
  }
  root.NeelanganRituals3D = { create };
})(typeof window !== 'undefined' ? window : globalThis);
