/* Drag the key to the heart. Only a deliberate drop starts the hinged reveal. */
(() => {
  'use strict';
  if (window.LightPersonalization.isCardPreview) return;
  const scene = document.querySelector('[data-am-scene="keepsakes"]');
  if (!scene) return;
  const figure = scene.querySelector('.am-box-scene');
  const image = scene.querySelector('.am-box-image');
  const contents = scene.querySelector('.am-box-contents');
  const button = scene.querySelector('[data-kb-key]');
  const assist = scene.querySelector('[data-kb-assist]');
  const key = scene.querySelector('[data-kb-key-art]');
  const lock = scene.querySelector('[data-kb-lock]');
  const shackle = scene.querySelector('[data-kb-shackle]');
  const hardware = key.ownerSVGElement;
  const cue = scene.querySelector('[data-am-keep-beat]');
  const hints = scene.querySelectorAll('.am-touch-cue,.am-keep-caption-cue,.kb-action-hint');
  const status = scene.querySelector('[data-kb-status]');
  // A separate illustrated hand teaches the path; the real key stays put until
  // the visitor picks it up. Artwork coordinates keep the cue aligned at any size.
  const gesture = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  gesture.setAttribute('viewBox', '0 0 1024 1536');
  gesture.setAttribute('class', 'kb-drag-gesture');
  gesture.setAttribute('aria-hidden', 'true');
  gesture.setAttribute('focusable', 'false');
  gesture.innerHTML = '<path class="kb-drag-trail" d="M818 1323C748 1254 636 1214 526 1255"/><path class="kb-drag-arrow" d="m549 1235-25 21 32 4"/><circle class="kb-drag-landing" cx="512" cy="1261" r="37"/><g transform="translate(818 1323)"><g class="kb-drag-finger"><circle class="kb-drag-touch" r="22"/><g transform="scale(2.5) translate(-19 -16)"><path d="M16 30V18C16 14 22 14 22 18V26L24 23C25 21 29 22 29 25L31 24C34 24 35 26 35 29V34C35 37 33 39 32 41H21L15 35C12 32 10 29 12 28C13 27 15 29 16 30Z"/><path d="M22 26V29M29 26V30"/></g></g></g>';
  scene.querySelector('.kb-controls').append(gesture);
  const reduced = window.LightPersonalization.motionPreference();
  const duration = 3800;
  const choreographyDuration = 5600;
  let state = 'loading', phase = 'closed', elapsed = 0, frame = 0, last = 0;
  let visible = false, cueVisible = false, suspended = false, loaded = false, failed = false, keyboard = false, completions = 0;
  const rest = {x:690,y:1380,angle:-24};
  let keyPose = {...rest}, unlockStart = {...rest}, drag = null, returnFrom = null, returnElapsed = 0;
  let returnWasTap = false;
  let dropReady = false;
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => { const p = clamp(n); return p * p * (3 - 2 * p); };
  // One clock scales the existing connected key/shackle/lid choreography.
  const between = (start, end) => smooth((elapsed / duration * choreographyDuration - start) / (end - start));
  const mix = (a, b, p) => a + (b - a) * p;
  function keyAt(x,y,angle=-24,squash=1) {
    keyPose = {x,y,angle};
    key.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(1 ${squash.toFixed(3)})`);
  }
  function setPhase(next) {
    if (phase === next) return;
    phase = next;
    figure.dataset.kbPhase = next;
    if (next === 'key') {
      cue.innerHTML = 'A little turn.<br>A little closer.';
      hints.forEach(hint => hint.textContent = 'Your little box is opening…');
    } else if (next === 'lid') {
      cue.innerHTML = 'Some things are worth<br><em>keeping.</em>';
    }
  }
  function gate(open) {
    contents.inert = !open;
    contents.setAttribute('aria-hidden', String(!open));
    contents.querySelectorAll('[data-am-memory]').forEach(control => control.disabled = !open);
    button.setAttribute('aria-expanded', String(open));
    assist?.setAttribute('aria-expanded',String(open));
  }
  function paint() {
    const travel = between(0, 950), insert = between(950, 1450);
    const turn = between(1450, 1950), release = between(1950, 2400);
    const withdraw = between(2400, 2850), aside = between(2850, 3350);
    const opening = between(3250, 5250), reveal = between(4700, choreographyDuration);
    let x = mix(unlockStart.x, 556, travel) - insert * 44 + withdraw * 50;
    let y = mix(unlockStart.y, 1261, travel) - Math.sin(travel * Math.PI) * 18;
    let angle = mix(unlockStart.angle, 0, travel) + turn * 14 - withdraw * 14;
    x = mix(x, 232, aside); y = mix(y, 1407, aside); angle = mix(angle, -18, aside);
    keyAt(x,y,angle,mix(1,.48,turn*(1-withdraw)));
    lock.setAttribute('transform', `translate(${mix(512,384,aside).toFixed(2)} ${mix(1210,1351,aside).toFixed(2)}) rotate(${(-23*aside).toFixed(2)})`);
    shackle.setAttribute('transform', `translate(0 ${(-28*release).toFixed(2)}) rotate(${(-24*release).toFixed(2)} 28 13)`);
    figure.style.setProperty('--kb-lid-angle', `${(133*opening).toFixed(3)}deg`);
    figure.style.setProperty('--kb-contents', between(3550,4200).toFixed(4));
    figure.style.setProperty('--kb-reveal', reveal.toFixed(4));
    if (state === 'unlocking') setPhase(elapsed / duration * choreographyDuration >= 3250 ? 'lid' : 'key');
  }
  function stop() { cancelAnimationFrame(frame); frame = 0; last = 0; }
  function canPlay() { return visible && !document.hidden && !suspended && (state === 'unlocking'||state === 'returning'); }
  function requestTick() { if (!frame && canPlay()) frame = requestAnimationFrame(tick); }
  function complete() {
    stop(); elapsed = duration; paint(); state = 'open'; phase = 'open'; completions++;
    figure.dataset.kbState = 'open'; figure.dataset.kbPhase = 'open';
    gate(true);
    hints.forEach(hint => hint.textContent = window.LightPersonalization.text('keepsakesText14', 'Tap a photo, receipt or flower.'));
    cue.innerHTML = 'Some little things<br>found a place here.';
    status.textContent = 'The box is open. Pick up a photograph, receipt or flower.';
    image.alt = 'An open walnut keepsake box with its heart lock and key resting beside it';
    if (keyboard && visible) contents.querySelector('[data-am-memory]').focus({preventScroll:true});
    scene.dispatchEvent(new CustomEvent('keepsake:opened', {bubbles:true}));
  }
  function tick(time) {
    frame = 0;
    if (!canPlay()) { last = 0; return; }
    const delta = last ? Math.min(64,time-last) : 0;
    last = time;
    if (state === 'returning') {
      returnElapsed += delta;
      const p=smooth(returnElapsed/280);
      keyAt(mix(returnFrom.x,rest.x,p),mix(returnFrom.y,rest.y,p),mix(returnFrom.angle,rest.angle,p));
      if(p===1){const tapped=returnWasTap;reset();if(tapped)showDragHelp();return;}
      requestTick();return;
    }
    elapsed += delta;
    if (elapsed >= duration) { complete(); return; }
    paint(); requestTick();
  }
  function open() {
    if (state !== 'dragging') return;
    unlockStart={...keyPose};
    state = 'unlocking'; figure.dataset.kbState = state; button.disabled = true;
    if(assist)assist.disabled=true;
    figure.dataset.kbDropReady='false';dropReady=false;
    status.textContent = 'The key turns. Your little box is opening.';
    setPhase('key');
    if (reduced.matches) complete(); else requestTick();
  }
  function reset() {
    stop(); releaseDrag(); elapsed = 0; phase = 'closed'; keyboard = false;
    unlockStart={...rest};dropReady=false;returnFrom=null;returnElapsed=0;returnWasTap=false;
    if (failed) { fallback(); return; }
    state = loaded ? 'closed' : 'loading';
    figure.dataset.kbState = state; figure.dataset.kbPhase = phase;
    figure.dataset.kbDropReady='false';
    gate(false); button.disabled = !loaded;
    if (assist) {
      assist.disabled = !loaded;
      assist.textContent = window.LightPersonalization.text('keepsakesText12', 'Move the key to the heart lock');
    }
    delete cue.dataset.lightWord;
    cue.innerHTML = 'A little heart.<br>A few things kept for you.';
    hints.forEach(hint => {
      hint.textContent = hint.dataset.story === 'keepsakesText14'
        ? window.LightPersonalization.text('keepsakesText14', 'Tap a memory to pick it up.')
        : window.LightPersonalization.text('keepsakesText10', 'Drag the key to the heart lock.');
    });
    button.setAttribute('aria-label','Move the key to the heart lock. Press Enter to pick it up, use arrow keys to move, then Enter to release.');
    status.textContent = '';
    image.alt = 'A closed walnut keepsake box with a heart-shaped brass lock and a matching key beside it';
    paint();
  }
  function fallback() {
    failed = true; state = 'fallback'; gate(true); figure.classList.remove('kb-enhanced');
    hints.forEach(hint => hint.textContent = window.LightPersonalization.text('keepsakesText14', 'Tap a photo, receipt or flower.'));
    cue.innerHTML = 'Some little things<br>found a place here.';
    image.alt = 'An open walnut keepsake box, lined with soft cream linen';
  }
  function releaseDrag() {
    const current=drag;drag=null;
    if(current?.pointerId!==null&&current?.pointerId!==undefined&&button.hasPointerCapture?.(current.pointerId))button.releasePointerCapture(current.pointerId);
  }
  function dragHint() {
    const angle=keyPose.angle*Math.PI/180;
    const bow={x:keyPose.x+Math.cos(angle)*140,y:keyPose.y+Math.sin(angle)*140};
    // A generous landing area accepts either the key tip or the held heart bow.
    // This avoids requiring a tiny exact drop under the visitor's fingertip.
    const distance=Math.min(Math.hypot(keyPose.x-512,keyPose.y-1261),Math.hypot(bow.x-512,bow.y-1261));
    dropReady=Boolean(drag&&drag.moved>=12&&distance<112);
    figure.dataset.kbDropReady=String(dropReady);
    hints.forEach(hint=>hint.textContent=dropReady?'Let go to open your little box.':'Bring the key to the heart lock.');
  }
  function startDrag(pointerId,inverse,point) {
    if(state!=='closed')return false;
    state='dragging';figure.dataset.kbState=state;
    if(assist)assist.disabled=!keyboard;
    drag={pointerId,inverse,start:point,offset:{x:point.x-keyPose.x,y:point.y-keyPose.y},moved:0};
    status.textContent=keyboard?'Key picked up. Use arrow keys to move it to the lock; Enter releases, Escape cancels.':'Move the key to the heart lock, then let go.';
    cue.innerHTML='The little things.<br><em>Yours to unlock.</em>';
    dragHint();return true;
  }
  function returnKey() {
    returnWasTap=Boolean(!keyboard&&drag&&drag.moved<12);
    releaseDrag();dropReady=false;figure.dataset.kbDropReady='false';
    state='returning';figure.dataset.kbState=state;returnFrom={...keyPose};returnElapsed=0;last=0;
    status.textContent='Bring the key closer to the heart lock, then let go.';
    if(reduced.matches||document.hidden||!visible){const tapped=returnWasTap;reset();if(tapped)showDragHelp();}else requestTick();
  }
  function showDragHelp() {
    const message='Hold the key, drag it to the heart, then let go.';
    hints.forEach(hint=>hint.textContent=message);
    status.textContent=message;
  }
  function drop() {
    if(state!=='dragging')return;
    const accepted=dropReady;releaseDrag();
    if(accepted)open();else returnKey();
  }
  function pointerDown(event) {
    if(state!=='closed'||!event.isPrimary||(event.pointerType==='mouse'&&event.button!==0))return;
    const matrix=hardware.getScreenCTM();if(!matrix)return;
    const inverse=matrix.inverse(),point=new DOMPoint(event.clientX,event.clientY).matrixTransform(inverse);
    keyboard=false;
    if(startDrag(event.pointerId,inverse,point)){drag.clientStart={x:event.clientX,y:event.clientY};button.setPointerCapture(event.pointerId);event.preventDefault();}
  }
  function pointerMove(event) {
    if(state!=='dragging'||!drag||drag.pointerId!==event.pointerId)return;
    const matrix=hardware.getScreenCTM();
    if(!matrix){returnKey();return;}
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    drag.moved=Math.max(drag.moved,Math.hypot(event.clientX-drag.clientStart.x,event.clientY-drag.clientStart.y));
    keyAt(Math.max(20,Math.min(900,point.x-drag.offset.x)),Math.max(100,Math.min(1480,point.y-drag.offset.y)));
    dragHint();event.preventDefault();
  }
  function keyboardMove(event) {
    if(!['Enter',' ','Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;
    if(state==='closed'&&(event.key==='Enter'||event.key===' ')){
      event.preventDefault();keyboard=true;startDrag(null,null,{x:keyPose.x,y:keyPose.y});return;
    }
    if(state!=='dragging'||!keyboard)return;
    event.preventDefault();
    if(event.key==='Escape'){returnKey();return;}
    if(event.key==='Enter'||event.key===' '){drop();return;}
    const step=event.shiftKey?12:36;
    const dx=event.key==='ArrowLeft'?-step:event.key==='ArrowRight'?step:0;
    const dy=event.key==='ArrowUp'?-step:event.key==='ArrowDown'?step:0;
    drag.moved+=step;
    keyAt(Math.max(20,Math.min(900,keyPose.x+dx)),Math.max(100,Math.min(1480,keyPose.y+dy)));
    dragHint();
  }
  function visibility() {
    figure.dataset.kbCuePaused = String(!visible || !cueVisible || document.hidden || suspended);
    if(state==='dragging'&&(!visible||document.hidden||suspended))returnKey();
    if (!canPlay()) stop(); else requestTick();
  }
  let previewRequested = false;
  window.KeepsakeBox = {
    reset,
    preview() { previewRequested = true; if (loaded && !failed && state !== 'open') complete(); },
    isOpen: () => state === 'open' || state === 'fallback',
    getSnapshot: () => ({state,phase,elapsed,duration,visible,cueVisible,cuePaused:figure.dataset.kbCuePaused==='true',paused:(state==='unlocking'||state==='returning')&&!canPlay(),framePending:Boolean(frame),completions,loaded,dropReady,keyPose:{...keyPose},dragging:Boolean(drag)})
  };
  button.addEventListener('pointerdown',pointerDown);
  button.addEventListener('pointermove',pointerMove);
  button.addEventListener('pointerup',event=>{if(drag?.pointerId===event.pointerId)drop();});
  button.addEventListener('pointercancel',()=>{if(state==='dragging')returnKey();});
  button.addEventListener('lostpointercapture',()=>{if(state==='dragging'&&drag)returnKey();});
  button.addEventListener('keydown',keyboardMove);
  button.addEventListener('click',event=>{event.preventDefault();if(state==='closed')showDragHelp();});
  // A separate, explicitly labelled two-step route serves touch screen readers.
  // Activating the pictured key itself never substitutes for the drag gesture.
  assist?.addEventListener('click',()=>{
    if(state==='closed'){
      keyboard=true;startDrag(null,null,{x:keyPose.x,y:keyPose.y});
      drag.moved=12;keyAt(512,1261,0);dragHint();
      assist.textContent='Turn the key and open the box';
      status.textContent='The key is at the heart lock. Activate Turn the key to open the box.';
    }else if(state==='dragging'&&keyboard&&dropReady)drop();
  });
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', () => { suspended = true; visibility(); });
  window.addEventListener('pageshow', () => { suspended = false; visibility(); });
  const preference = () => { if (reduced.matches && state === 'unlocking') complete(); else if(reduced.matches&&state==='returning')reset(); };
  if (reduced.addEventListener) reduced.addEventListener('change', preference); else reduced.addListener(preference);
  if ('IntersectionObserver' in window) {
    const visibilityObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target === figure) visible = entry.isIntersecting;
        else cueVisible = entry.isIntersecting;
      });
      visibility();
    }, {threshold:0});
    visibilityObserver.observe(figure);
    visibilityObserver.observe(button);
  } else { visible = true; cueVisible = true; }
  visibility();
  window.addEventListener('resize',()=>{if(state==='dragging')returnKey();},{passive:true});
  reset();
  const base = new Image();
  base.onload = () => {
    loaded = true; image.src = base.src; figure.classList.add('kb-enhanced'); reset();
    if (previewRequested) complete();
  };
  base.onerror = fallback;
  base.src = 'assets/after-keepsake-base.webp';
})();
