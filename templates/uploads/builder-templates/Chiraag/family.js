const unfold = 'cubic-bezier(.33,.035,.23,1)';

function paperTracks(scene) {
  const duration = Number(scene.dataset.sceneDuration);
  const tracks = [];
  function track(element, frames) {
    const animation = element.animate(frames, {duration, fill:'both'});
    animation.pause();
    animation.currentTime = 0;
    tracks.push(animation);
  }
  if (scene.classList.contains('cf-folio')) {
    for (const [selector, side, delay] of [['.cf-left',-1,0],['.cf-right',1,.055]]) {
      const turn = (angle, offset, easing = 'ease-out') => ({transform:'rotateY('+side*angle+'deg)',offset,easing});
      track(scene.querySelector(selector),[
        turn(0,0), ...(delay ? [turn(0,delay)] : []), turn(8,.17+delay,unfold),
        turn(72,.57+delay,'cubic-bezier(.26,.22,.21,1)'), turn(100,.86+delay,'ease-in-out'), turn(98,1)
      ]);
    }
    track(scene.querySelector('.cf-paper'),[
      {transform:'translateY(5px) scale(.967)',filter:'brightness(.83)'},
      {transform:'translateY(5px) scale(.967)',filter:'brightness(.83)',offset:.13,easing:unfold},
      {transform:'translateY(-1px) scale(1.003)',filter:'brightness(1)',offset:.82,easing:'ease-out'},
      {transform:'translateY(0) scale(1)',filter:'brightness(1)'}
    ]);
    // Loose blossoms lift out of the centre fold with the first movement of air.
    const drifts = [[-71,-37,-46],[64,-41,62],[-90,9,79],[76,15,-71],[-43,-47,37]];
    scene.querySelectorAll('.cf-petals i').forEach((petal,i)=>{
      const [x,y,angle] = drifts[i], before=.16+i*.027;
      const at = (fraction,opacity,offset)=>({
        offset,opacity,easing:'ease-out',
        transform:'translate('+x*fraction+'px,'+(y*fraction+fraction*fraction*42)+'px) rotate('+angle*fraction+'deg) scale('+(.40+.6*fraction)+')'
      });
      track(petal,[at(0,0,0),at(0,0,before),at(.35,.9,before+.085),at(.78,.67,before+.21),at(1,0,before+.38),at(1,0,1)]);
    });
  } else {
    track(scene.querySelector('.cf-calendar-leaf'),[
      {transform:'rotateX(59deg) translateY(7px)',easing:unfold},
      {transform:'rotateX(-3deg) translateY(0)',offset:.24,easing:'ease-out'},
      {transform:'rotateX(0deg) translateY(0)',offset:.35},
      {transform:'rotateX(0deg) translateY(0)'}
    ]);
    // Land on the selected weekday. Approach from the longer side of the
    // row, preserving the original five jumps for a Saturday ceremony.
    const column = scene.querySelector('.cf-wedding-day').cellIndex;
    const sign = column >= 3 ? -1 : 1;
    const steps = Math.min(5, Math.max(column, 6 - column));
    const beat = .645 / steps;
    const frames = [{offset:0,opacity:0,transform:'translate('+sign*steps*100+'%,0px)'}];
    for (let day = 0; day <= steps; day++) {
      const start = .22 + day * beat;
      const left = sign * (steps - day) * 100;
      frames.push({offset:start,opacity:1,transform:'translate('+left+'%,0px)',easing:'ease-in-out'});
      if (day < steps) {
        frames.push({offset:start+.032,opacity:1,transform:'translate('+left+'%,0px)',easing:'ease-out'});
        frames.push({offset:start+.081,opacity:1,transform:'translate('+(left-sign*50)+'%,-8px)',easing:'ease-in'});
      }
    }
    frames.push({offset:1,opacity:1,transform:'translate(0%,0px)'});
    track(scene.querySelector('.cf-heart-traveller'),frames);
    track(scene.querySelector('.cf-chosen'),[{opacity:0},{opacity:0,offset:.81},{opacity:1}]);
  }
  return tracks;
}

export function initFamily() {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const scenes=[...document.querySelectorAll('.cf-folio,.cf-almanac')].filter(scene=>!scene.closest('[hidden]') && !scene.hasAttribute('data-cf-ready') && scene.animate);
  if (!scenes.length) return;
  const refresh=[], disposers=[];
  for (const scene of scenes) {
    const duration=Number(scene.dataset.sceneDuration),reverse=-duration/Number(scene.dataset.returnDuration);
    const tracks=paperTracks(scene),clock=tracks[0];
    function rest(open) {
      const endpoint=open ? duration : 0;
      for(const motion of tracks) { motion.pause(); motion.currentTime=endpoint; }
      scene.toggleAttribute('data-cf-settled',open);
    }
    function sync() {
      const state=scene.dataset.sceneState;
      if (!state || reduced.matches || document.body.classList.contains('gentle')) {rest(true);return;}
      if (document.hidden || document.body.matches('.motion-paused,.paused-by-user')) {
        tracks.forEach(motion=>motion.pause()); return;
      }
      const open=state==='opening' || state==='open';
      if (open && scene.hasAttribute('data-scene-focus')) {rest(true);return;}
      if (!open && !scene.hasAttribute('data-visible')) {rest(false);return;}
      const t=Math.max(0,Math.min(duration,Number(clock.currentTime)||0));
      if ((open && t>=duration-.5) || (!open && t<=.5)) {rest(open);return;}
      const rate=open ? 1 : reverse;
      if (clock.playbackRate===rate && clock.playState==='running') return;
      scene.removeAttribute('data-cf-settled');
      for (const motion of tracks) {
        motion.playbackRate=rate;
        motion.currentTime=t;
        motion.play();
      }
    }
    const watch=new MutationObserver(sync);
    watch.observe(scene,{attributes:true,attributeFilter:['data-visible','data-scene-state','data-scene-focus']});
    clock.onfinish=sync;
    scene.setAttribute('data-cf-ready','');
    disposers.push(() => {
      watch.disconnect();
      clock.onfinish = null;
      tracks.forEach(track => track.cancel());
    });
    refresh.push(sync);
    sync();
  }
  const syncAll=()=>refresh.forEach(sync=>sync());
  document.addEventListener('visibilitychange',syncAll);
  reduced.addEventListener('change',syncAll);
  const body = new MutationObserver(syncAll);
  body.observe(document.body,{attributes:true,attributeFilter:['class']});
  return () => {
    body.disconnect();
    document.removeEventListener('visibilitychange',syncAll);
    reduced.removeEventListener('change',syncAll);
    disposers.forEach(dispose => dispose());
  };
}
