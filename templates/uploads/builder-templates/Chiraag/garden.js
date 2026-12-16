// Lamp centres are measured in the original photographs, before their cover crops.
// The same camera moves the photograph, its lamplight, and the insects in front of it.
const grounds = {
  'alcove': {
    lamps: [[61.95,66.20,17],[73.95,67.54,22],[86.06,65.07,24],[28.91,66.74,10]],
    flies: [[18,51,'far'],[35,49,'near'],[52,57,'middle'],[76,51,'far'],[82,56,'middle'],[21,62,'middle'],[59,49,'far'],[71,62,'far']]
  },
  'alcove-wide': {
    lamps: [[66.12,73.26,20],[76.46,62.25,12],[80.55,67.67,19],[86.74,66.54,17]],
    flies: [[58,45,'far'],[64,56,'near'],[74,45,'middle'],[87,42,'far'],[82,56,'middle'],[59,67,'middle'],[78,35,'far'],[87,65,'far']]
  },
  'courtyard': {
    lamps: [[9.52,76.81,28],[96.14,68.43,21]],
    flies: [[17,44,'middle'],[27,48,'near'],[53,49,'far'],[78,48,'middle'],[84,44,'far'],[10,60,'far'],[89,55,'middle'],[9,40,'far']]
  },
  'courtyard-wide': {
    lamps: [[39.63,74.22,29],[51.82,66.16,16],[59.73,63.37,13],[95.02,57.61,18]],
    flies: [[15,24,'far'],[47,51,'near'],[55,37,'middle'],[65,19,'far'],[85,21,'middle'],[42,63,'middle'],[38,26,'far'],[54,57,'far']]
  }
};

const loops = [
  'M0 0 C10 -17 26 -19 39 -13 S67 -12 57 2 S30 20 17 23 S-10 17 0 0 Z',
  'M0 0 C-11 7 -22 21 -40 13 S-56 -7 -41 -16 S-22 -9 -13 -12 S10 -8 0 0 Z',
  'M0 0 C8 10 25 15 34 7 S41 -7 49 -15 S48 -34 34 -29 S14 -14 4 -13 S-8 -10 0 0 Z'
];
const pace = [10.6,8.1,9.8,12.7,9.2,11.3,14.8,13.4];
const phase = [.17,.62,.45,.81,.29,.73,.36,.92];
const blink = [3.6,2.87,4.4,4.9,3.8,3.3,5.7,4.17];

function pin(layer, x, y, className) {
  const actor = document.createElement('span');
  actor.className = className;
  actor.style.left = x + '%';
  actor.style.top = y + '%';
  layer.append(actor);
  return actor;
}
function populate(layer, ground) {
  const fragment = document.createDocumentFragment();
  ground.lamps.forEach(([x,y,width], i) => {
    const lamp = pin(fragment,x,y,'ch-walled-lamp');
    lamp.style.setProperty('--lamp-diameter',width+'px');
    lamp.style.setProperty('--lamp-beat',(2.3+i*.49)+'s');
    lamp.style.setProperty('--lamp-phase',(-.93-i*.67)+'s');
  });
  ground.flies.forEach(([x,y,depth], i) => {
    const lane = pin(fragment,x,y,'ch-firefly-lane');
    lane.dataset.depth = depth;
    lane.style.setProperty('--orbit',"path('"+loops[i%loops.length]+"')");
    lane.style.setProperty('--pace',pace[i]+'s');
    lane.style.setProperty('--start',(-pace[i]*phase[i]).toFixed(2)+'s');
    lane.style.setProperty('--signal',blink[i]+'s');
    lane.style.setProperty('--pulse-start',(-blink[i]*phase[(i+2)%phase.length]).toFixed(2)+'s');
    const fly = document.createElement('i');
    lane.append(fly);
  });
  layer.replaceChildren(fragment);
}
export function initGarden({signal}) {
  const cleanup = [];
  const wide = matchMedia('(min-aspect-ratio:6/5)');
  for (const plate of document.querySelectorAll('.ch-alcove,.ch-courtyard')) {
    if (plate.querySelector('.ch-garden-plane')) continue;
    const image = plate.querySelector('img');
    const layer = document.createElement('div');
    layer.className = 'ch-garden-plane';
    layer.setAttribute('aria-hidden','true');
    plate.append(layer);
    let scene;
    const place = () => {
      if (!image.naturalWidth || !plate.clientWidth) return;
      const file = image.currentSrc.split('/').pop().split(/[?#]/)[0].replace(/\.webp$/,'');
      const base = plate.classList.contains('ch-alcove') ? 'alcove' : 'courtyard';
      const name = Object.hasOwn(grounds,file) ? file : base + (wide.matches ? '-wide' : '');
      // Uploaded photos have no fixed lamps. Retain the drifting fireflies.
      const custom = image.hasAttribute('data-ea-custom-image');
      const key = name + (custom ? '-custom' : '');
      if (scene !== key) {
        const ground = grounds[name];
        populate(layer,custom ? {...ground, lamps:[]} : ground);
        scene = key;
      }
      const w=plate.clientWidth, h=plate.clientHeight;
      const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
      const pw=image.naturalWidth*scale, ph=image.naturalHeight*scale;
      const [x,y]=getComputedStyle(image).objectPosition.split(' ').map(value=>parseFloat(value)/100);
      Object.assign(layer.style,{width:pw+'px',height:ph+'px',left:(w-pw)*x+'px',top:(h-ph)*y+'px'});
    };
    image.addEventListener('load',place,{signal});
    const resize = new ResizeObserver(place);
    const focus = new MutationObserver(place);
    resize.observe(plate);
    focus.observe(image,{attributes:true,attributeFilter:['data-ea-custom-image','style']});
    cleanup.push(() => { resize.disconnect(); focus.disconnect(); });
    place();
  }
  return () => cleanup.forEach(stop => stop());
}
