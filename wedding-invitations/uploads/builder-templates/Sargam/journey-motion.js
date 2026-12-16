/* The palace arrives as one framed scene. Its artwork never drifts inside it. */
(function () {
  'use strict';
  let current;

  function init({cardPreview = false, presentation} = {}) {
    current?.destroy();
    const engine = window.Motion;
    const section = document.getElementById('travel');
    const title = section?.querySelector('h2');
    const picture = section?.querySelector('.venue-portrait');
    if (!section || !title || !picture || !engine?.animate) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const gate = document.getElementById('gate'), menu = document.getElementById('nav-menu');
    const dialogs = Array.from(document.querySelectorAll('dialog'));
    const disposers = [], states = [];
    let destroyed = false, suspended = false, ambient = null;
    const originalTitle = title.textContent;
    const phrases = originalTitle.split(/(?<=[.!?])(?=\s+\S)/);
    const words = phrases.map((phrase, index) => {
      const span = document.createElement('span');
      const key = ['first', 'second', 'third'][index];
      const wording = key && presentation?.['travel-heading-' + key]?.text;
      span.className = 'journey-title-phrase';
      span.textContent = typeof wording === 'string' ? wording : phrase;
      return span;
    });
    // Authored phrases often omit the original leading space. Keep that
    // separator outside the edited layer so its text ranges remain exact.
    title.replaceChildren(...words.flatMap((word, index) => {
      const gap = phrases[index].match(/^\s+/)?.[0];
      return gap && word.textContent && !/^\s/.test(word.textContent)
        ? [document.createTextNode(gap), word] : [word];
    }));

    const frame = document.createElement('div'); frame.className = 'journey-scene';
    picture.parentNode.insertBefore(frame, picture); frame.appendChild(picture);
    const doors = ['left','right'].map(side => {
      const door = document.createElement('span'); door.className = 'journey-door journey-door-' + side;
      door.setAttribute('aria-hidden','true'); frame.appendChild(door); return door;
    });
    const jewel = document.createElement('span'); jewel.className = 'journey-frame-jewel';
    jewel.setAttribute('aria-hidden','true'); frame.appendChild(jewel);
    const heading = title.parentElement;
    const eyebrow = heading.querySelector('.eyebrow');
    const rule = heading.querySelector('.heading-ornament');
    const intro = heading.querySelector('p:not(.eyebrow)');
    const caption = section.querySelector('.venue-copy');
    const headerState = {kind:'title', target:title, parts:[...words,eyebrow,rule,intro].filter(Boolean), visible:false, started:false, finished:false, control:null};
    const sceneState = {kind:'scene', target:frame, parts:[frame,...doors,jewel], visible:false, started:false, finished:false, phase:'waiting', control:null};
    if (caption) sceneState.parts.push(caption);
    states.push(headerState,sceneState);
    frame.dataset.journeyState = reduced.matches || cardPreview ? 'open' : 'waiting';
    section.classList.add('has-journey-motion');

    function listen(target, type, fn, options) {
      target?.addEventListener(type,fn,options);
      disposers.push(() => target?.removeEventListener(type,fn,options));
    }
    function exposed() {
      return !destroyed && !suspended && !document.hidden && (!gate || gate.hidden) && (!menu || menu.hidden) &&
        !dialogs.some(dialog => dialog.open) && !section.closest('[hidden]');
    }
    function clear(parts) {
      parts.forEach(part => ['opacity','transform','clip-path','filter'].forEach(property => part.style.removeProperty(property)));
    }
    function finish(state) {
      state.control = null; state.finished = true;
      clear(state.parts);
      if (state.kind === 'scene') {
        state.phase = 'open'; frame.dataset.journeyState = 'open';
      }
    }
    function settle() {
      states.forEach(state => { state.control?.stop(); finish(state); });
      ambient?.stop(); ambient = null; clear([frame]);
    }
    function start(state) {
      const isScene = state.kind === 'scene';
      if (isScene ? state.phase === 'opening' || state.phase === 'open' : state.started || state.finished) return;
      const reversing = isScene && state.phase === 'closing';
      // stop() preserves the current door positions when a scroll reverses them.
      state.control?.stop(); state.control = null;
      state.started = true; state.finished = false;
      if (reduced.matches || cardPreview) { finish(state); return; }
      try {
        const timeline = [];
        if (state.kind === 'title') {
          if (eyebrow) timeline.push([eyebrow, {opacity:[0,1]}, {at:0,duration:.65}]);
          words.forEach((word,index) => timeline.push([word,
            {opacity:[0,1],transform:['translateY(20px)','translateY(0px)'],clipPath:['inset(0 0 100% 0)','inset(-15% -5% -25% -5%)']},
            {at:.12 + index * .22,duration:1.25}]));
          if (rule) timeline.push([rule, {opacity:[0,1],transform:['scaleX(.05)','scaleX(1)']}, {at:.6,duration:1.3}]);
          if (intro) timeline.push([intro, {opacity:[0,1],transform:['translateY(8px)','translateY(0px)']}, {at:.85,duration:1}]);
        } else {
          state.phase = 'opening';
          frame.dataset.journeyState = 'opening';
          timeline.push([frame, {opacity:reversing ? 1 : [.55,1],transform:reversing ? 'translateY(0px)' : ['translateY(18px)','translateY(0px)']}, {at:0,duration:1.3}]);
          timeline.push([doors[0], {transform:'perspective(800px) rotateY(-104deg)'}, {at:reversing ? 0 : .15,duration:2.3}]);
          timeline.push([doors[1], {transform:'perspective(800px) rotateY(104deg)'}, {at:reversing ? 0 : .15,duration:2.3}]);
          timeline.push([jewel, {opacity:reversing ? 1 : [.2,1]}, {at:.2,duration:1.2}]);
          if (caption) timeline.push([caption, {opacity:reversing ? 1 : [0,1],transform:reversing ? 'translateY(0px)' : ['translateY(12px)','translateY(0px)']}, {at:reversing ? 0 : 1,duration:1.2}]);
        }
        const control = engine.animate(timeline, {defaultTransition:{ease:[.22,.7,.24,1]}});
        state.control = control;
        control.then(() => {
          if (destroyed || state.control !== control) return;
          finish(state); sync();
        });
      } catch (_) { finish(state); }
    }
    function closeScene() {
      if (sceneState.phase !== 'opening' && sceneState.phase !== 'open') return;
      sceneState.control?.stop(); sceneState.control = null;
      ambient?.stop(); ambient = null; clear([frame]);
      sceneState.finished = false; sceneState.phase = 'closing';
      frame.dataset.journeyState = 'closing';
      const finishClosing = () => {
        sceneState.control = null; sceneState.started = false; sceneState.finished = false;
        sceneState.phase = 'closed'; frame.dataset.journeyState = 'closed';
        clear(sceneState.parts);
      };
      try {
        const control = engine.animate(doors.map(door => [door,
          {transform:'perspective(800px) rotateY(0deg)'}, {at:0,duration:1.25}]),
          {defaultTransition:{ease:[.22,.7,.24,1]}});
        sceneState.control = control;
        control.then(() => {
          if (destroyed || sceneState.control !== control) return;
          finishClosing(); sync();
        });
      } catch (_) { finishClosing(); }
    }
    function sync() {
      if (destroyed) return;
      if (reduced.matches || cardPreview || !observer) { settle(); return; }
      const allowed = exposed();
      const titleActive = allowed && headerState.visible;
      if (headerState.control) { titleActive ? headerState.control.play() : headerState.control.pause(); }
      else if (titleActive) start(headerState);
      if (!allowed) sceneState.control?.pause();
      else if (sceneState.visible) {
        if (sceneState.phase === 'opening') sceneState.control?.play();
        else start(sceneState);
      } else {
        closeScene();
        // Closing must finish outside the viewport so the next visit can reopen.
        if (sceneState.phase === 'closing') sceneState.control?.play();
      }
      if (sceneState.phase === 'open' && sceneState.finished && !ambient) {
        try {
          // The border, photograph and any future film share one slow movement.
          ambient = engine.animate(frame,
            {transform:['translateY(0px)','translateY(-3px)','translateY(0px)']},
            {duration:10,repeat:Infinity,ease:'easeInOut',autoplay:false});
          ambient.pause();
        } catch (_) { clear([frame]); }
      }
      if (ambient) allowed && sceneState.visible ? ambient.play() : ambient.pause();
    }
    const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      if (destroyed) return;
      entries.forEach(entry => {
        const state = states.find(item => item.target === entry.target);
        if (!state) return;
        state.visible = state.kind === 'scene'
          ? entry.isIntersecting && entry.intersectionRatio > 0 && (state.visible || entry.intersectionRatio >= .4)
          : entry.isIntersecting && entry.intersectionRatio >= .4;
      });
      sync();
    }, {threshold:[0,.4]}) : null;
    states.forEach(state => { if (observer) observer.observe(state.target); else { state.visible = true; finish(state); } });
    const mutation = typeof MutationObserver === 'function' ? new MutationObserver(sync) : null;
    [gate,menu].filter(Boolean).forEach(target => mutation?.observe(target, {attributes:true,attributeFilter:['hidden']}));
    dialogs.forEach(target => mutation?.observe(target, {attributes:true,attributeFilter:['open']}));
    listen(document,'visibilitychange',sync); listen(reduced,'change',sync);
    listen(window,'pagehide',() => { suspended = true; sync(); });
    listen(window,'pageshow',() => { suspended = false; sync(); });
    sync();
    current = {destroy() {
      if (destroyed) return;
      destroyed = true;
      states.forEach(state => state.control?.stop()); ambient?.stop();
      clear(states.flatMap(state => state.parts));
      observer?.disconnect(); mutation?.disconnect(); disposers.forEach(dispose => dispose());
      if (title.textContent === originalTitle) title.replaceChildren(document.createTextNode(originalTitle));
      frame.parentNode?.insertBefore(picture,frame); frame.remove();
      section.classList.remove('has-journey-motion');
    }};
    return current;
  }
  window.SargamJourney = {init};
})();
