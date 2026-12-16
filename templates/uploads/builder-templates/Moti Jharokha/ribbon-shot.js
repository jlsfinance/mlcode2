import * as THREE from '../Neelangan/vendor/three.module.js';
import { createRibbonShot } from './ribbon-shot-model.js';
import { createWrapShot, wrapShotDuration } from './wrap-shot-model.js';
import { referenceRibbonDuration, ribbonSourceTime } from './opening-timing.js';

const stage = document.querySelector('#opening-stage');
const ribbon = stage.querySelector('.ribbon');
const canvas = document.createElement('canvas');
canvas.className = 'ribbon-shot-layer';
canvas.setAttribute('aria-hidden', 'true');

function makeLights(renderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#bab3a2');
  const panels = [
    { size: [1.1, 10], location: [-4, 4, 5], color: 0xfff6eb, strength: 9.2 },
    { size: [2.2, 8], location: [4, 1, 3], color: 0xe7efff, strength: 4.1 },
    { size: [9, 2.4], location: [0, -4, 2], color: 0xffe0bc, strength: 3.0 }
  ];
  for (const { size, location, color, strength } of panels) {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...size), material);
    mesh.position.set(...location);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = pmrem.fromScene(studio, .2, .1, 25);
  pmrem.dispose();
  for (const mesh of studio.children) {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  return room.texture;
}

function makeWrapMaterial(nacre, reflections, time) {
  const asTexture = image => {
    const texture = new THREE.Texture(image);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  };
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
    uniforms: {
      nacre: { value: asTexture(nacre) },
      reflections: { value: asTexture(reflections) },
      time
    },
    vertexShader: `
      attribute vec2 fold;
      varying vec2 filmUv;
      varying vec3 filmNormal;
      varying vec2 filmFold;
      void main() {
        filmUv = uv;
        filmNormal = normalMatrix * normal;
        filmFold = fold;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D nacre;
      uniform sampler2D reflections;
      uniform float time;
      varying vec2 filmUv;
      varying vec3 filmNormal;
      varying vec2 filmFold;

      float foldBand(float distance, float center, float width) {
        float offset = (distance - center) / width;
        return exp(-offset * offset);
      }

      float crease(vec2 uv, vec2 start, vec2 end, float bend, float width) {
        vec2 direction = end - start;
        vec2 across = normalize(vec2(-direction.y, direction.x));
        float along = dot(uv - start, direction) / dot(direction, direction);
        float taper = smoothstep(0., .18, along) * (1. - smoothstep(.75, 1., along));
        float offset = dot(uv - start, across) - bend * sin(clamp(along, 0., 1.) * 3.14159);
        float ridgeDistance = offset / (width * .85);
        float shoulderDistance = (offset - width * 1.4) / (width * 2.8);
        float ridge = exp(-ridgeDistance * ridgeDistance);
        float shoulder = exp(-shoulderDistance * shoulderDistance);
        return taper * (.85 * ridge + .15 * shoulder);
      }

      void main() {
        vec3 normal = normalize(filmNormal);
        normal *= normal.z < 0. ? -1. : 1.;
        float edge = 1. - abs(normal.z);
        float movement = smoothstep(2.58, 4.36, time);
        float peel = smoothstep(2.34, 2.72, time);
        float fade = 1. - smoothstep(4.72, 4.916, time);
        vec4 sheet = texture2D(nacre, filmUv);
        vec2 grainUv = filmUv * vec2(3.4, 2.2);
        float warp = sin(grainUv.x * 7.9 + grainUv.y * 10.2) * .13
                   + sin(grainUv.x * 17.3 - grainUv.y * 5.1) * .06;
        vec2 glintUv = filmUv + normal.xy * .017 * movement
          + vec2(warp * .052, -warp * .031);
        vec4 photoGlint = texture2D(reflections, glintUv);
        float angle = abs(dot(normal, normalize(vec3(-.46, .29, .83))));
        float streak = pow(angle, 15.) * edge;
        float strand = .62 + .38 * sin(grainUv.x * 11. - grainUv.y * 12. + warp * 6.);
        float shimmer = .94 + .06 * sin(time * 1.66 + filmUv.y * 9. + warp * 6.);
        float phase = (grainUv.x * 2.4 - grainUv.y * 7.6) + warp * 9.
                    + edge * 8.7 + movement * normal.y * 4.7 + time * .6;
        vec3 refraction = .5 + .5 * cos(phase + vec3(.18, 1.75, 3.60));
        vec3 pearl = vec3(.91, .86, .80) + vec3(.12, .16, .24) * refraction;
        vec2 creaseUv = filmUv + vec2(warp * .010, warp * .006);
        float ridges = max(
          crease(creaseUv, vec2(-.04, 1.03), vec2(.29, .71), .047, .0071),
          crease(creaseUv, vec2(.66, 1.05), vec2(1.04, .65), -.056, .0068));
        ridges = max(ridges, max(
          crease(creaseUv, vec2(-.04, .17), vec2(.45, -.03), .075, .0076),
          crease(creaseUv, vec2(.57, -.05), vec2(1.04, .35), -.043, .0067)));
        float crossGlow = max(
          crease(creaseUv, vec2(.04, .57), vec2(.42, .83), -.021, .006),
          crease(creaseUv, vec2(.58, .35), vec2(.96, .56), .030, .0049));
        float margin = max(smoothstep(.19, .48, abs(filmUv.x - .5)), smoothstep(.26, .48, abs(filmUv.y - .5)));
        float bodyGlint = pow(photoGlint.a, 1.36) * (.76 + .24 * strand) * shimmer;
        float shine = max(max(bodyGlint, ridges * .94), max(crossGlow * .47, streak * .90));
        float body = sheet.a * (.16 + .24 * margin + .10 * edge);
        vec3 tint = mix(sheet.rgb * vec3(.91, .86, .80), vec3(.67, .49, .34), .10 + .17 * edge);
        vec3 highlight = mix(pearl * 1.19, photoGlint.rgb * 1.22, bodyGlint * .18);
        vec3 face = mix(tint, highlight, min(1., shine * 1.85));
        float faceAlpha = min(.76, body + shine * .54);

        // The stretched parts of the seam remain clear. A lit ridge and its
        // warm underside appear only where the two edges have separated.
        float spread = smoothstep(3., 46., filmFold.y);
        float curve = sin(filmUv.y * 37. + normal.x * 2.) * 1.65;
        float side = step(.5, filmUv.x);
        float sweep = .5 + .5 * sin(filmUv.y * 11. + side * 2.6);
        float tension = .66 + .25 * spread + .23 * sweep + .10 * sin(filmUv.y * 18. + normal.x * 3.);
        float distance = filmFold.x / tension;
        float lip = foldBand(distance, 1.3, 3.6) * .29;
        float crest = foldBand(distance, 6.7 + curve, 3.05) * (.47 + .09 * sin(filmUv.y * 21. + 2.));
        float shoulder = foldBand(distance, 15.4 + curve * 1.3 + sweep * 4., 8.6 + sweep * 3.5) *
          (.24 + .28 * sweep);
        float rimDepth = lip + crest + shoulder;
        float rimAlpha = peel * spread * min(.78, rimDepth);
        vec3 underside = mix(vec3(.69, .51, .35), vec3(.56, .38, .25), sweep);
        vec3 rolledFilm = (vec3(.45, .31, .19) * lip + pearl * 1.18 * crest
          + underside * shoulder) / max(.001, rimDepth);
        float opacity = faceAlpha + rimAlpha * (1. - faceAlpha);
        vec3 color = mix(face, rolledFilm, rimAlpha / max(.001, opacity));
        gl_FragColor = vec4(color, fade * opacity);
        #include <colorspace_fragment>
      }
    `
  });
}

async function start() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const nacre = stage.querySelector('.foil-sheet img');
  const reflections = stage.querySelector('.foil-reflection');
  const loader = new THREE.TextureLoader();
  const [weave, bowArtwork] = await Promise.all([
    loader.loadAsync(new URL('./assets/organza-weave.webp', import.meta.url).href),
    loader.loadAsync(new URL('./assets/bow-sheer.webp', import.meta.url).href),
    nacre.decode(),
    reflections.decode()
  ]);
  weave.colorSpace = THREE.SRGBColorSpace;
  bowArtwork.colorSpace = THREE.SRGBColorSpace;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true });
  renderer.setClearColor(0, 0);
  weave.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.07;
  const scene = new THREE.Scene();
  scene.environment = makeLights(renderer);
  const camera = new THREE.OrthographicCamera(0, 390, 844, 0, 1, 1200);
  camera.position.z = 750;

  const voile = new THREE.MeshPhysicalMaterial({
    color: '#f2e8e0', map: weave, side: THREE.DoubleSide,
    metalness: .03, roughness: .29, specularIntensity: .98, specularColor: '#fffaf4',
    sheen: .34, sheenColor: '#ece2d6', sheenRoughness: .31,
    clearcoat: .67, clearcoatRoughness: .19,
    iridescence: .81, iridescenceIOR: 1.33, iridescenceThicknessRange: [172, 377],
    transparent: true, opacity: .86, alphaTest: .02, envMapIntensity: 1.18, toneMapped: false
  });
  const materialTime = { value: 0 };
  // Preserve the pearl reflections while grading the cloth toward warm rose.
  const ribbonGradeSource = `
    vec3 gradeRibbon(vec3 color) {
      float brightness = dot(color, vec3(.2126, .7152, .0722));
      vec3 rose = mix(color * vec3(.684, .432, .515), vec3(brightness) * vec3(.78, .50, .60), .32);
      float pearl = smoothstep(.72, 1.02, brightness) * .92;
      return mix(rose, color, pearl);
    }
  `;
  voile.onBeforeCompile = shader => {
    shader.uniforms.ribbonTime = materialTime;
    shader.uniforms.bowArtwork = { value: bowArtwork };
    shader.vertexShader = 'attribute vec3 bowArtworkUv;\nvarying vec3 paintedBow;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npaintedBow = bowArtworkUv;');
    shader.fragmentShader = 'uniform float ribbonTime;\nuniform sampler2D bowArtwork;\nvarying vec3 paintedBow;\n' + ribbonGradeSource + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 grain = vMapUv;
      float thread = sin(grain.x * 13.7 + grain.y * 8.1 + ribbonTime * 1.18);
      float crease = sin(grain.y * 9.1 + grain.x * 7.8 + thread * .68 + sin(grain.x * 42.) * .22);
      float reflection = smoothstep(.65, 1., crease) * (.50 + .50 * abs(thread));
      float phase = grain.x * 18.2 - grain.y * 11.2 + thread * .8 + normal.y * 5.1 + ribbonTime * 1.8;
      vec3 film = vec3(.86, .84, .80) + .19 * cos(vec3(.2, 1.8, 3.6) + phase);
      vec4 art = texture2D(bowArtwork, paintedBow.xy);
      vec2 inside = step(vec2(0.), paintedBow.xy) * step(paintedBow.xy, vec2(1.));
      float artworkMask = smoothstep(.19, .85, art.a) * inside.x * inside.y;
      float artworkWeight = artworkMask * (.9 - .29 * smoothstep(1.52, 2.75, ribbonTime));
      vec3 shadedCloth = min(outgoingLight * vec3(.82, .85, .9), vec3(.97));
      float clothLight = dot(shadedCloth, vec3(.2126, .7152, .0722));
      vec3 movingCloth = mix(vec3(clothLight) * vec3(1.026, 1., .972), shadedCloth, .32);
      outgoingLight = gradeRibbon(mix(movingCloth, art.rgb * (1.03 + reflection * .08), artworkWeight));
      outgoingLight += film * reflection * .21;
      float stretchedBand = smoothstep(1.86, 2.55, ribbonTime) * paintedBow.z;
      float carriedEdge = mix(artworkMask, 1., stretchedBand);
      diffuseColor.a *= carriedEdge * (.80 + .13 * artworkWeight + .07 * reflection);
      #include <opaque_fragment>
    `);
  };
  const { group, update } = createRibbonShot(THREE, voile);
  // Project the original artwork onto the resting cloth. The same vertices
  // carry its surface through the hold and the pull.
  const ribbonStyle = getComputedStyle(ribbon);
  const left = 390 * parseFloat(ribbonStyle.getPropertyValue('--bow-start')) / 100;
  const top = 844 * parseFloat(ribbonStyle.getPropertyValue('--bow-top')) / 100;
  const width = 390 * parseFloat(ribbonStyle.getPropertyValue('--bow-span')) / 100;
  const height = 844 * parseFloat(ribbonStyle.getPropertyValue('--bow-height')) / 100;
  for (const mesh of group.children) {
    const position = mesh.geometry.getAttribute('position');
    const uv = new THREE.BufferAttribute(new Float32Array(position.count * 3), 3);
    const isBand = mesh.name.endsWith('tension band');
    for (let i = 0; i < position.count; i++) {
      uv.setXYZ(i, (position.getX(i) - left) / width, 1 - (position.getY(i) - top) / height, Number(isBand));
    }
    mesh.geometry.setAttribute('bowArtworkUv', uv);
  }
  group.scale.y = -1;
  group.position.y = 844;
  group.renderOrder = 2;
  scene.add(group);
  const wrap = createWrapShot(THREE, makeWrapMaterial(nacre, reflections, materialTime));
  wrap.group.scale.y = -1;
  wrap.group.position.y = 844;
  scene.add(wrap.group);
  scene.add(new THREE.HemisphereLight('#fff8ef', '#c79568', .76));
  const key = new THREE.DirectionalLight('#fff3e4', 1.31);
  key.position.set(147, 502, 822);
  key.target.position.set(195, 422, 0);
  scene.add(key, key.target);

  const stageStyle = getComputedStyle(stage);
  const envelopeDuration = parseFloat(stageStyle.getPropertyValue('--silk-duration'));
  const ribbonDuration = parseFloat(stageStyle.getPropertyValue('--card-duration')) || referenceRibbonDuration;
  const resize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    last = -1;
  };
  let frame = 0, clock, last = -1;
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(stage);
  resize();
  renderer.render(scene, camera);
  ribbon.append(canvas);
  stage.dataset.ribbonShot = 'ready';

  function render() {
    if (stage.dataset.motiScene !== 'opening') {
      frame = 0;
      return;
    }
    clock ||= ribbon.getAnimations().find(animation => animation.animationName === 'ribbon-clock');
    const elapsed = Math.max(0, Number(clock?.currentTime || 0) - envelopeDuration);
    const seconds = ribbonSourceTime(elapsed, ribbonDuration) / 1000;
    if (seconds !== last && (seconds < wrapShotDuration || last < wrapShotDuration)) {
      update(seconds);
      materialTime.value = seconds;
      wrap.update(seconds);
      renderer.render(scene, camera);
      last = seconds;
    }
    frame = requestAnimationFrame(render);
  }
  function play() {
    if (stage.dataset.motiScene === 'opening' && !frame) {
      clock = null;
      last = -1;
      frame = requestAnimationFrame(render);
    }
  }
  const sceneObserver = new MutationObserver(play);
  sceneObserver.observe(stage, { attributes: true, attributeFilter: ['data-moti-scene'] });
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame);
    sceneObserver.disconnect();
    sizeObserver.disconnect();
    delete stage.dataset.ribbonShot;
    canvas.remove();
  });
  play();
}

start().catch(() => {});
