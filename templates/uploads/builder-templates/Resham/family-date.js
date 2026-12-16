import { initCountdown } from './countdown.js';

// The winding route is expressed in calendar cells, so it stays registered to
// the printed dates when the guest changes orientation or scales up the text.
const originalStitches = [
  [4,0], [5,0], [6,0], [5,1], [4,1], [3,1], [2,1], [1,1],
  [0,1], [0,2], [1,2], [2,2], [3,2], [4,2], [5,2], [6,2],
  [5,2.6], [4,2.92], [3,3.18], [2,3.2], [1,3.08], [0,3]
];

function planStitches(first, selected) {
  const index = first + selected - 1;
  const lastRow = Math.floor(index / 7), target = index % 7;
  if (first === 4 && selected === 18) return originalStitches;
  const path = [[first, 0]];
  let column = first;
  // Cross each complete row in alternating directions. Finish with a soft
  // approach from the preceding row so no edge date is passed too early.
  for (let row = 0; row < lastRow; row++) {
    const direction = row % 2 ? -1 : 1;
    const edge = direction < 0 ? 0 : 6;
    while (column !== edge) {
      column += direction;
      path.push([column, row]);
    }
    if (row + 1 < lastRow) path.push([column, row + 1]);
  }
  const steps = Math.max(lastRow ? 1 : 0, Math.abs(target - column));
  for (let i = 1; i <= steps; i++) {
    const k = i / steps;
    const row = lastRow ? lastRow - (1 - k) ** 3 : 0;
    path.push([column + (target - column) * k, row]);
  }
  return path;
}

export function initFamily({ config, enabled, signal, inline, params }) {
  const sampler = document.querySelector('#date .rsd-sampler');
  if (!enabled('date') || !sampler || sampler.hidden || sampler.hasAttribute('data-needle-bound')) return;
  sampler.dataset.needleBound = '';
  const countdown = initCountdown(sampler.closest('section'), config.couple);
  const stitches = planStitches(Number(sampler.dataset.firstDay), Number(sampler.dataset.day));
  const still = inline || params.has('staticPreview') || stitches.length === 1;
  const heart=sampler.querySelector('.rsd-heart');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let t=0,frame=0,last=0,inView=false;

  function place(value){
    const distance=value*(stitches.length-1),i=Math.floor(distance);
    const a=stitches[i],b=stitches[Math.min(i+1,stitches.length-1)],phase=distance-i;
    const x=a[0]+(b[0]-a[0])*phase;
    const y=a[1]+(b[1]-a[1])*phase-.09*Math.sin(phase*Math.PI);
    heart.style.transform='translate('+x*100+'%,'+y*100+'%)';
    sampler.toggleAttribute('data-arrived',value>=1);
  }

  function update(now){
    frame=0;
    const dt=last?Math.min(90,now-last):0;
    last=now;
    if(!inView || document.hidden){last=0;return;}
    if(still || reduced.matches){t=1;place(1);return;}
    const active=sampler.hasAttribute('data-fold-active');
    const roll=parseFloat(getComputedStyle(sampler).getPropertyValue('--fold'));
    if(active && roll<.82){last=0;return;}
    if(active){
      t=Math.min(1,t+dt/4200);
    }else if(!active){
      t=Math.max(0,t-dt/980);
    }
    // The first stitches gather speed, then the last part glides onto the 18th.
    place(t*t*(3-2*t));
    if(active?t<1:t>0)frame=requestAnimationFrame(update);
    else last=0;
  }
  function wake(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;last=0;
    if(!inView || document.hidden){
      if(!inView){t=0;place(still || reduced.matches?1:0);}
      return;
    }
    frame=requestAnimationFrame(update);
  }
  const watch = new MutationObserver(changes => {
    if (changes.some(change => change.attributeName === 'data-fold-active') || (!frame && t < 1)) wake();
  });
  watch.observe(sampler, { attributes: true, attributeFilter: ['data-fold-active', 'style'] });
  function resume() {
    countdown.update(inView && !document.hidden);
    wake();
  }
  const visibility = new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    resume();
  });
  visibility.observe(sampler);
  reduced.addEventListener('change', wake, { signal });
  document.addEventListener('visibilitychange', resume, { signal });
  signal.addEventListener('abort', () => {
    watch.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
    countdown.pause();
    delete sampler.dataset.needleBound;
    delete sampler.dataset.arrived;
  }, { once: true });
  place(still || reduced.matches ? 1 : 0);
}
