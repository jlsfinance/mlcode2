const chapters = new WeakMap();
const soften = 'cubic-bezier(.32,.04,.25,1)';

function buildTracks(element) {
  const length = Number(element.dataset.sceneDuration);
  const tracks = [];
  function track(selector, frames) {
    const node = element.querySelector(selector);
    const action = node.animate(frames, { duration:length, fill:'both' });
    action.pause();
    action.currentTime = 0;
    tracks.push(action);
  }
  const kind = element.dataset.patangPaper;
  if (kind === 'letter') {
    // The seal stays fixed to the outer flap. The hinge only changes stack
    // order when it is edge-on, so the lining can sit behind the rising sheet.
    const closed = 'var(--closed-pose)', resting = 'var(--open-pose)';
    const planeTravel = [
      { transform:closed },
      { transform:closed, offset:.31, easing:'cubic-bezier(.32,.02,.32,1)' },
      { transform:resting, offset:.91 }, { transform:resting }
    ];
    for (const selector of ['.pg-mail-back','.pg-mail-pocket','.pg-mail-flap-plane']) track(selector,planeTravel);
    track('.pg-mail-flap-plane',[
      { zIndex:5, offset:0, easing:'steps(1,end)' },
      { zIndex:1, offset:.334 }, { zIndex:1, offset:1 }
    ]);
    track('.pg-mail-flap',[
      { transform:'rotateX(0deg)', easing:'ease-out' },
      { transform:'rotateX(8deg)', offset:.11, easing:'cubic-bezier(.41,.02,.52,1)' },
      { transform:'rotateX(94deg)', offset:.334, easing:'cubic-bezier(.21,.48,.18,1)' },
      { transform:'rotateX(173deg)', offset:.58, easing:'ease-in-out' },
      { transform:'rotateX(165deg)', offset:.73 }, { transform:'rotateX(165deg)' }
    ]);
    const tucked='perspective(950px) translateY(calc(min(25cqw,140px) + 24px - var(--closed-lift))) rotateZ(-1.7deg) rotateX(45deg) scale(.94)';
    const lifted='perspective(950px) translateY(-2.2%) rotateZ(-1.55deg) rotateX(-2deg) scale(1)';
    const read='perspective(950px) translateY(0%) rotateZ(-.8deg) rotateX(0deg) scale(1)';
    track('.pg-letter',[
      { transform:tucked, clipPath:'inset(35% 0 25%)' },
      { transform:tucked, clipPath:'inset(35% 0 25%)', offset:.29, easing:'cubic-bezier(.4,.03,.22,1)' },
      { transform:lifted, clipPath:'inset(-13% -10% -11%)', offset:.84, easing:'ease-out' },
      { transform:read, clipPath:'inset(-13% -10% -11%)' }
    ]);
    track('.pg-letter-ink',[
      { opacity:.64 }, { opacity:.64, offset:.34, easing:'ease-in-out' }, { opacity:1, offset:.77 }, { opacity:1 }
    ]);
    track('.pg-mail-flap-shade',[
      {opacity:.65},{opacity:.85,offset:.16,easing:soften},{opacity:0,offset:.52},{opacity:0}
    ]);
    track('.pg-mail-shadow',[
      { transform:'translateY(calc(-1 * var(--closed-lift))) scaleX(.99)', opacity:.58 },
      { transform:'translateY(calc(-1 * var(--closed-lift))) scaleX(.99)', opacity:.58, offset:.31, easing:soften },
      { transform:'translateY(-1px) scaleX(.92)', opacity:.8, offset:.91 },
      { transform:'translateY(-1px) scaleX(.92)', opacity:.8 }
    ]);

  } else if (kind === 'calendar') {
    const thread = element.querySelector('.pg-date-thread');
    const span = thread.getTotalLength();
    const index = [0,.01,.06,.15,.28,.46,.66,.81,.95,1];
    const timeline = [0,.075,.15,.23,.33,.43,.55,.64,.75,.86];
    const traveller = [], dashes = [];
    // Sample the same thread the guest sees. The bobbin follows the exact
    // bends, with a longer, softer approach to the wedding date.
    for (let segment=0;segment<timeline.length-1;segment++) {
      const samples=8;
      for (let j=0;j<samples;j++) {
        const t=j/samples;
        const offset=timeline[segment]+(timeline[segment+1]-timeline[segment])*t;
        const fraction=index[segment]+(index[segment+1]-index[segment])*t;
        const point=thread.getPointAtLength(span*fraction);
        traveller.push({offset,transform:`translate(${point.x}px,${point.y}px)`});
        dashes.push({offset,strokeDashoffset:String(1-fraction),opacity:.5});
      }
    }
    const end=thread.getPointAtLength(span);
    for (const offset of [.86,1]) {
      traveller.push({offset,transform:`translate(${end.x}px,${end.y}px)`});
      dashes.push({offset,strokeDashoffset:'0',opacity:offset===1 ? .075 : .42});
    }
    track('.pg-heart-traveller',traveller);
    track('.pg-date-thread',dashes);
    track('.pg-date-final', [
      {opacity:0, transform:'translateY(6px)'},{opacity:0,transform:'translateY(6px)',offset:.71,easing:soften},
      {opacity:1,transform:'translateY(0)'}
    ]);
  } else {
    for (const [selector, sign, start] of [['.pg-leaf-left',1,0],['.pg-leaf-right',-1,.035]]) {
      track(selector, [
        {transform:'rotateY(0deg)',offset:0}, ...(start ? [{transform:'rotateY(0deg)',offset:start}] : []),
        {transform:`rotateY(${sign*13}deg)`,offset:.16,easing:'cubic-bezier(.36,.04,.3,1)'},
        {transform:`rotateY(${sign*71}deg)`,offset:.59,easing:'cubic-bezier(.3,.2,.24,1)'},
        {transform:`rotateY(${sign*98}deg)`,offset:.89,easing:'ease-out'},
        {transform:`rotateY(${sign*104}deg)`}
      ]);
    }
  }
  return tracks;
}

export function initChapters() {
  if (chapters.has(document)) return chapters.get(document);
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const papers = [...document.querySelectorAll('[data-patang-paper]')].filter(element=>element.animate && !element.closest('[hidden]')).map(element=>({
    element, tracks:buildTracks(element), length:Number(element.dataset.sceneDuration),
    closeRate:-Number(element.dataset.sceneDuration)/Number(element.dataset.returnDuration)
  }));
  function seek(paper,open) {
    for (const track of paper.tracks) { track.pause(); track.currentTime=open ? paper.length : 0; }
    paper.element.toggleAttribute('data-patang-settled',open);
  }
  function sync(paper) {
    const {element,tracks,length}=paper;
    if (element.hasAttribute('data-inspecting-cover')) { seek(paper,false); return; }
    const state=element.dataset.sceneState;
    if (!state || reduced.matches || document.body.matches('.gentle,.paused-by-user')) {
      seek(paper,true); return;
    }
    if (document.hidden || document.body.classList.contains('motion-paused')) {
      tracks.forEach(track=>track.pause()); return;
    }
    const open=state==='opening' || state==='open';
    if (element.hasAttribute('data-scene-focus') && open) {seek(paper,true);return;}
    if (!open && !element.hasAttribute('data-visible')) {seek(paper,false);return;}
    const clock=tracks[0], time=Math.max(0,Math.min(length,Number(clock.currentTime) || 0));
    if (open && time>=length-.5 || !open && time<=.5) {seek(paper,open);return;}
    const rate=open ? 1 : paper.closeRate;
    if (clock.playbackRate===rate && clock.playState==='running') return;
    element.removeAttribute('data-patang-settled');
    for (const track of tracks) {
      track.playbackRate=rate;
      track.currentTime=time;
      track.play();
    }
  }
  const syncAll=()=>papers.forEach(sync);
  const observers=papers.map(paper=>{
    const observer=new MutationObserver(()=>sync(paper));
    observer.observe(paper.element,{attributes:true,attributeFilter:['data-inspecting-cover','data-scene-state','data-visible','data-scene-focus']});
    paper.tracks[0].onfinish=()=>sync(paper);
    paper.element.setAttribute('data-patang-ready','');
    sync(paper);
    return observer;
  });
  const environment=new MutationObserver(syncAll);
  environment.observe(document.body,{attributes:true,attributeFilter:['class']});
  reduced.addEventListener('change',syncAll);
  document.addEventListener('visibilitychange',syncAll);
  function destroy() {
    environment.disconnect();
    observers.forEach(observer=>observer.disconnect());
    reduced.removeEventListener('change',syncAll);
    document.removeEventListener('visibilitychange',syncAll);
    papers.forEach(paper=>{
      paper.tracks[0].onfinish=null;
      paper.tracks.forEach(track=>track.cancel());
      paper.element.removeAttribute('data-patang-ready');
      paper.element.removeAttribute('data-patang-settled');
    });
    chapters.delete(document);
  }
  chapters.set(document,destroy);
  return destroy;
}
