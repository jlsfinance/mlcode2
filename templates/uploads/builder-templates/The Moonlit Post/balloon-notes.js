(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const notes = new Map();
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  let away = false;
  function still() {
    return reduced.matches || document.body.classList.contains('motion-paused') || document.querySelector('[data-motion]')?.getAttribute('aria-pressed') === 'false';
  }
  function create(back, options) {
    const target = options.target || back;
    const kind = options.kind || 'memory';
    const rect = target.getBoundingClientRect();
    const initiallyVisible = rect.bottom > 12 && rect.top < innerHeight - 12 && rect.right > 12 && rect.left < innerWidth - 12;
    const state = {back, target, kind, elapsed:0, stamp:0, raf:0, drawn:-Infinity, active:false, complete:false, visible:initiallyVisible, phase:'waiting', next:0, schedule:[], chars:[], onComplete:null};
    back.classList.add('balloon-note');
    const copy = kind === 'letter' ? [...back.querySelectorAll(':scope > span')] : [...back.querySelectorAll('strong')];
    let time = 0;
    copy.forEach((block, blockIndex) => {
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const fragment = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(word => {
          if (!word) return;
          if (/^\s+$/.test(word)) { fragment.append(document.createTextNode(word)); time += 13; return; }
          const group = document.createElement('span'); group.className = 'bn-word';
          MoonlitContent.graphemes(word).forEach(char => {
            const letter = document.createElement('span'); letter.className = 'bn-letter'; letter.textContent = char;
            group.append(letter); state.chars.push(letter); state.schedule.push({at:time, letter});
            time += /[.,!?—]/.test(char) ? 135 : 45 + char.codePointAt(0) % 14;
          });
          fragment.append(group);
        });
        node.replaceWith(fragment);
      });
      if (blockIndex < copy.length - 1) time += 175;
    });
    const writeDuration = kind === 'letter' ? 7900 : 3450;
    state.schedule.forEach(event => event.at = 1840 + event.at / Math.max(time, 1) * writeDuration);
    state.duration = 1840 + writeDuration + 260;
    const effects = document.createElement('span'); effects.className = 'bn-effects'; effects.setAttribute('aria-hidden','true');
    const balloon = document.createElement('img'); balloon.className = 'bn-heart'; balloon.alt = ''; balloon.draggable = false;
    balloon.src = `assets/heart-balloon-${kind === 'letter' ? 'champagne' : 'rose'}.webp`;
    balloon.decoding = 'async'; balloon.width = 300; balloon.height = kind === 'letter' ? 441 : 479;
    const burst = document.createElement('span'); burst.className = 'bn-burst';
    state.particles = Array.from({length:8}, (_, i) => {
      const petal = document.createElement('i'); petal.className = 'bn-petal'; burst.append(petal);
      const angle = (-158 + i * 43) * Math.PI / 180;
      return {node:petal, x:Math.cos(angle) * (49 + i % 3 * 16), y:Math.sin(angle) * (43 + i % 4 * 10), spin:(i % 2 ? 1 : -1) * (90 + i * 25)};
    });
    effects.append(balloon, burst); back.append(effects); state.balloon = balloon; state.effects = effects;
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      const entry = entries[0]; state.visible = entry.isIntersecting && entry.intersectionRect.height > 12 && entry.intersectionRect.width > 12; sync(state);
    },{threshold:0}) : null;
    state.observer = observer;
    if (observer) observer.observe(target); else state.visible = true;
    notes.set(back,state); return state;
  }
  function setPhase(state, phase) { state.phase = phase; state.back.dataset.bnState = phase; }
  function canRun(state) { return state.active && state.visible && !away && !document.hidden; }
  function stop(state) { cancelAnimationFrame(state.raf); state.raf = 0; state.stamp = 0; }
  function hideEffects(state) {
    state.balloon.style.opacity = '0';
    state.particles.forEach(p => p.node.style.opacity = '0');
  }
  function finish(state) {
    stop(state); state.chars.forEach(char => char.classList.add('is-inked'));
    state.next = state.schedule.length; state.elapsed = state.duration; state.complete = true; state.active = false;
    hideEffects(state); setPhase(state,'complete');
    const callback = state.onComplete; state.onComplete = null; callback?.();
  }
  function draw(state) {
    const t = state.elapsed;
    if (t < 680) { setPhase(state,'waiting'); hideEffects(state); }
    else if (t < 1550) {
      setPhase(state,'arriving'); const p = ease((t - 680) / 870);
      state.balloon.style.opacity = String(clamp(p * 5));
      state.balloon.style.transform = `translate3d(${Math.sin(p*Math.PI)*7}px,${(1-p)*83}px,0) rotate(${-11+16*p}deg) scale(${.8+.2*p})`;
    } else {
      const p = clamp((t - 1550) / 180);
      state.balloon.style.opacity = String(1 - p);
      state.balloon.style.transform = `translate3d(0,0,0) rotate(5deg) scale(${1 + p*.19})`;
      const burst = clamp((t - 1550) / 1050), spread = 1 - Math.pow(1 - burst,3);
      state.particles.forEach(petal => {
        petal.node.style.opacity = String((1 - burst) * .9);
        petal.node.style.transform = `translate3d(${petal.x*spread}px,${petal.y*spread+65*burst*burst}px,0) rotate(${petal.spin*burst}deg) scale(${1-.45*burst})`;
      });
      setPhase(state,t < 1840 ? 'burst' : 'writing');
      while (state.next < state.schedule.length && state.schedule[state.next].at <= t) state.schedule[state.next++].letter.classList.add('is-inked');
      if (t > 2600) hideEffects(state);
    }
  }
  function tick(state, now) {
    state.raf = 0;
    if (!canRun(state)) {state.stamp=0; return;}
    if (still()) {finish(state); return;}
    if (state.stamp) state.elapsed += Math.min(100,now-state.stamp);
    state.stamp = now;
    if (now-state.drawn >= 32 || state.elapsed >= state.duration) {state.drawn=now; draw(state);}
    if (state.elapsed >= state.duration) {finish(state); return;}
    state.raf = requestAnimationFrame(time => tick(state,time));
  }
  function sync(state) {
    if (!state.active) return;
    if (still()) {finish(state); return;}
    if (!canRun(state)) stop(state);
    else if (!state.raf) {state.stamp=0; state.raf=requestAnimationFrame(time=>tick(state,time));}
  }
  function play(back, options = {}) {
    if (!back) return;
    const state = notes.get(back) || create(back,options);
    state.onComplete = options.onComplete || null;
    if (state.complete || still()) {finish(state); return;}
    stop(state); state.elapsed = 0; state.next=0; state.drawn=-Infinity;
    state.chars.forEach(char=>char.classList.remove('is-inked')); hideEffects(state); setPhase(state,'waiting');
    state.active=true; sync(state);
  }
  function cancel(back) {
    const state = notes.get(back); if (!state) return;
    state.active=false; state.onComplete=null; stop(state); hideEffects(state);
    if (!state.complete) setPhase(state,'cancelled');
  }
  function initialize() {
    document.querySelectorAll('[data-memory]').forEach(button => {
      if (button.dataset.balloonEnhanced) return;
      button.dataset.balloonEnhanced = 'true';
      const back=button.querySelector('.postcard-back'), front=button.querySelector('.postcard-front');
      const label=button.dataset.frontLabel || button.getAttribute('aria-label') || 'Turn the photograph over';
      const note=back.querySelector('strong').textContent.trim();
      front.setAttribute('aria-hidden','false'); back.setAttribute('aria-hidden','true');
      button.addEventListener('click',() => {
        const turned=button.classList.toggle('is-turned');
        button.setAttribute('aria-pressed',String(turned)); front.setAttribute('aria-hidden',String(turned)); back.setAttribute('aria-hidden',String(!turned));
        button.setAttribute('aria-label',turned?`${note} Tap again to see the photograph.`:label);
        if (turned) play(back,{target:button,kind:'memory'}); else cancel(back);
      });
    });
  }
  function syncAll(){ notes.forEach(sync); }
  document.addEventListener('visibilitychange',syncAll);
  window.addEventListener('moonlit:motionchange',syncAll);
  reduced.addEventListener('change',syncAll);
  window.addEventListener('pagehide',()=>{away=true;syncAll();});
  window.addEventListener('pageshow',()=>{away=false;syncAll();});
  window.MoonlitBalloonNotes={play,cancel,getSnapshot:()=>[...notes.values()].map(state=>({kind:state.kind,phase:state.phase,elapsed:state.elapsed,duration:state.duration,characters:state.next,total:state.schedule.length,complete:state.complete,visible:state.visible,active:state.active,raf:!!state.raf}))};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();
})();
