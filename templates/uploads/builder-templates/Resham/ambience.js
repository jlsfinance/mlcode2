// The cast branch, raised trim and loose petals all come from the portrait's
// stitches. Keep the cloth itself still while the air and light pass over it.
const css = `
.rs-garden-air { position:absolute;inset:0;z-index:3;overflow:hidden;pointer-events:none;user-select:none;contain:paint; }
.rs-garden-air * { pointer-events:none; }
.rs-air-window,.rs-air-shadow,.rs-air-sprig,.rs-air-glow,.rs-air-flight,.rs-air-petals { position:absolute; }
.rs-air-window { inset:-2% -15%;background:linear-gradient(111deg,transparent 17%,#fff2ce22 27%,#ffeab30d 34%,transparent 41%,transparent 71%,#472e210a 81%,transparent 91%);mix-blend-mode:soft-light;animation:rs-air-day 12s ease-in-out -3.3s infinite alternate; }
.rs-air-shadow { display:block; height:auto;mix-blend-mode:multiply; }
.rs-air-shadow-near { width:min(56%,438px);top:31%;left:max(-23%,-145px);transform-origin:6% 0;animation:rs-air-near 5.8s ease-in-out -2.8s infinite alternate; }
.rs-air-shadow-far { width:min(37%,360px);right:max(-15%,-110px);top:1%;transform-origin:94% 0;animation:rs-air-far 8.1s ease-in-out -5.2s infinite alternate; }
.rs-air-sprig { top:-1.9%;right:-3%;width:clamp(62px,23%,173px);aspect-ratio:240 / 235;transform-origin:94% 0;animation:rs-air-trim 5.7s ease-in-out -2.1s infinite alternate; }
.rs-air-sprig canvas { position:absolute;inset:0;width:100%;height:100%; }
.rs-air-sprig canvas:first-child { filter:drop-shadow(1px 3px 1.4px #38220f64); }
.rs-air-glow { mix-blend-mode:screen;animation:rs-air-metal 7.4s ease-in-out -2.8s infinite; }
.rs-air-petals { inset:0;overflow:hidden; }
.rs-air-flight { left:var(--air-x);top:-3%;width:var(--air-w);aspect-ratio:1;animation:rs-air-fall var(--air-time) linear var(--air-delay) infinite both; }
.rs-air-flight canvas { display:block;width:100%;height:100%;opacity:var(--air-alpha);animation:rs-air-turn var(--air-turn) ease-in-out var(--air-delay) infinite alternate; }
.rs-garden-air .rs-air-shadows,.rs-air-petals,.rs-air-sprig-wrap { opacity:1;transition:opacity .9s ease; }
.rs-air-sprig-wrap,.rs-air-shadows { position:absolute;inset:0; }
html[data-stage]:not([data-stage="reveal"]):not([data-stage="open"]) .rs-air-sprig-wrap { opacity:0; }
html[data-stage="wrapped"] .rs-air-petals,html[data-stage="dragging"] .rs-air-petals { opacity:.73; }
html[data-stage="untying"] .rs-air-petals,html[data-stage="peeling"] .rs-air-petals,html[data-stage="rewrapping"] .rs-air-petals { opacity:.46; }
html[data-stage="peeling"] .rs-air-shadows,html[data-stage="rewrapping"] .rs-air-shadows { opacity:.6; }
.rs-garden-air[data-quiet] *, html[data-rest] .rs-garden-air * { animation-play-state:paused!important; }
@keyframes rs-air-day { from { transform:translate3d(-6%,0,0) skewX(-3deg); } to { transform:translate3d(7%,1%,0) skewX(1.5deg); } }
@keyframes rs-air-near { 0% { transform:translate3d(-3%,1%,0) rotate(-9deg); } 60% { transform:translate3d(5%,0,0) rotate(4deg); } 100% { transform:translate3d(2%,-1%,0) rotate(10deg); } }
@keyframes rs-air-far { from { transform:rotate(5deg) translate3d(0,0,0); } to { transform:rotate(-11deg) translate3d(-5%,2%,0); } }
@keyframes rs-air-trim { 0% { transform:rotate(1deg); } 35% { transform:rotate(-2.5deg); } 72% { transform:rotate(-5deg); } 100% { transform:rotate(-3.8deg); } }
@keyframes rs-air-metal { 0%,42%,100% { opacity:.04; } 61% { opacity:.88; } 77% { opacity:.12; } }
@keyframes rs-air-fall {
  0% { transform:translate3d(0,-4cqh,0);opacity:0; }
  7% { opacity:1; }
  25% { transform:translate3d(var(--air-a),22cqh,0); }
  46% { transform:translate3d(var(--air-b),46cqh,0); }
  73% { transform:translate3d(var(--air-a),74cqh,0);opacity:1; }
  92% { opacity:.95; }
  100% { transform:translate3d(var(--air-b),108cqh,0);opacity:0; }
}
@keyframes rs-air-turn { 0% { transform:rotate(-30deg) scaleX(.93) rotate(5deg); } 28% { transform:rotate(14deg) scaleX(.28) rotate(-7deg); } 72% { transform:rotate(66deg) scaleX(.87) rotate(-15deg); } 100% { transform:rotate(101deg) scaleX(.48); } }
@media (prefers-reduced-motion:reduce), print { .rs-garden-air { display:none; } }
`;

function layer(parent, className, tag = 'div') {
  const node = document.createElement(tag);
  node.className = className;
  parent.append(node);
  return node;
}

function canvas(width, height) {
  const node = document.createElement('canvas');
  node.width = width;
  node.height = height;
  return node;
}

function take(atlas, x, y, w, h) {
  const region = canvas(w, h);
  region.getContext('2d').drawImage(atlas,x,y,w,h,0,0,w,h);
  return region;
}
function castShadow(source, mirrored, blur) {
  const w = source.width + 32, h = source.height + 32, tint = canvas(w, h);
  const ctx = tint.getContext('2d');
  ctx.drawImage(source, 16, 16);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#4f3a27';
  ctx.fillRect(0, 0, w, h);
  const out = canvas(w, h), c = out.getContext('2d');
  if (mirrored) { c.translate(w, 0); c.scale(-1,1); }
  // Offset deposits simulate a soft extended light source in every engine.
  // Some WebKit builds expose no CanvasRenderingContext2D.filter.
  const stamps = [[0,0,.085],[0,-2,.038],[-1,2,.035],[2,1,.035],[-3,-1,.035],[3,-2,.035]];
  for (const [x,y,a] of stamps) {
    c.globalAlpha = a;
    c.drawImage(tint, x * blur, y * blur);
  }
  return out;
}

export function createAmbience({stage, panel}) {
  if (!document.querySelector('#rs-air-style')) {
    const style = document.createElement('style');style.id = 'rs-air-style';style.textContent = css;document.head.append(style);
  }
  const host = layer(panel, 'rs-garden-air');
  host.setAttribute('aria-hidden', 'true');
  host.style.containerType = 'size';
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let visible = true, built = false, alive = true;
  async function activate() {
    const quiet = !visible || document.hidden || reduced.matches;
    host.toggleAttribute('data-quiet', quiet);
    if (quiet || built) return;
    built = true;
    // This atlas is cut from the actual portrait. The same trim can be used
    // on the wide composition without loading a second full-size photograph.
    const atlas = new Image();
    atlas.src = new URL('assets/stitched-garden.webp', import.meta.url).href;
    try {
      await atlas.decode();
    } catch {
      return;
    }
    if (!alive) return;
    const sprig = take(atlas,0,0,240,235), light = take(atlas,246,0,240,235);
    layer(host, 'rs-air-window');
    const shadows = layer(host, 'rs-air-shadows');
    const near = castShadow(sprig, true, 1.4), far = castShadow(sprig, false, 2.2);
    near.className='rs-air-shadow rs-air-shadow-near';
    far.className='rs-air-shadow rs-air-shadow-far';
    shadows.append(near, far);
    const trim = layer(layer(host, 'rs-air-sprig-wrap'), 'rs-air-sprig');
    light.className = 'rs-air-glow';
    trim.append(sprig, light);
    const breeze = layer(host, 'rs-air-petals');
    const petals = [
      ['4%', 'clamp(7px,2.5cqw,13px)', '10cqw','2cqw','12.8s','-5.5s','2.4s','.81'],
      ['92%', 'clamp(5px,1.9cqw,10px)', '-7cqw','1cqw','15.4s','-12s','3.1s','.63'],
      ['15%', 'clamp(4px,1.35cqw,8px)', '-9cqw','-3cqw','18.2s','-2.5s','2.6s','.44'],
    ];
    petals.forEach(([x,w,a,b,duration,delay,turn,alpha], i) => {
      const flight = layer(breeze, 'rs-air-flight');
      flight.style.cssText = `--air-x:${x};--air-w:${w};--air-a:${a};--air-b:${b};--air-time:${duration};--air-delay:${delay};--air-turn:${turn};--air-alpha:${alpha}`;
      flight.append(i % 2 ? take(atlas,496,56,42,54) : take(atlas,496,0,50,46));
    });
  }
  const observer = new IntersectionObserver(entries => {visible = entries[0].isIntersecting;activate();});
  observer.observe(stage);
  reduced.addEventListener('change', activate);
  document.addEventListener('visibilitychange', activate);
  activate();
  return () => {
    alive = false;
    observer.disconnect();reduced.removeEventListener('change', activate);
    document.removeEventListener('visibilitychange', activate);host.remove();
  };
}
