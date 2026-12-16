/* Motion choreography for the invitation's type and guest interactions.
   The scenery and mist remain the original local images and films. */
(function () {
  'use strict';
  const engine = window.Motion;
  if (!engine || typeof engine.animate !== 'function') return;
  const {animate, stagger} = engine;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const groups = new Map(), running = new Set(), pulls = new Set();
  const sections = new Map();
  const $ = selector => document.querySelector(selector);
  const hero = $('#home'), menu = $('#nav-menu'), gate = $('#gate');
  const heroParts = () => Array.from(document.querySelectorAll('.hero-blessing span,.hero-name,#hero-title em,.hero-flourish,.hero-date,.hero-venue,.hero-bottom,.controls'));
  let heroVisible = true, scrollLoop = null, menuPhase = 'closed', menuDone = null, menuGeneration = 0;
  document.documentElement.dataset.sargamMotion = 'ready';

  function clearStyle(elements) {
    elements.forEach(el => ['opacity','transform','filter','clip-path'].forEach(key => el.style.removeProperty(key)));
  }
  function remember(group, control) {
    if (!groups.has(group)) groups.set(group, new Set());
    groups.get(group).add(control); running.add(control);
    control.then(() => {
      running.delete(control);
      groups.get(group)?.delete(control);
    });
    if (document.hidden) control.pause();
    return control;
  }
  function stop(group) {
    groups.get(group)?.forEach(control => { running.delete(control); control.stop(); });
    groups.delete(group);
  }
  function syncScrollCue() {
    if (!scrollLoop) return;
    if (document.hidden || !heroVisible || reduced.matches) scrollLoop.pause();
    else scrollLoop.play();
  }
  function resetHero() {
    stop('hero'); stop('scroll'); scrollLoop = null;
    clearStyle(heroParts());
    const arrow = $('.scroll-cue > span:last-child');
    if (arrow) clearStyle([arrow]);
  }
  function revealHero() {
    resetHero();
    if (reduced.matches) return;
    const names = Array.from(hero.querySelectorAll('.hero-name'));
    const ink = {opacity:[0,1], transform:['translateY(24px)','translateY(0px)'], clipPath:['inset(-25% 100% -30% -12%)','inset(-25% -12% -30% -12%)']};
    const rise = {opacity:[0,1], transform:['translateY(10px)','translateY(0px)']};
    try {
      remember('hero', animate([
        [hero.querySelectorAll('.hero-blessing span'), rise, {at:0, duration:.8, delay:stagger(.12)}],
        [names[0], ink, {at:.12, duration:1.55}],
        [$('#hero-title em'), {opacity:[0,1], transform:['translateY(12px) rotate(-14deg) scale(.8)','translateY(0px) rotate(0deg) scale(1)']}, {at:.58, type:'spring', duration:1.2, bounce:.12}],
        [names[1], ink, {at:.68, duration:1.55}],
        [$('.hero-flourish'), {opacity:[0,1], transform:['scaleX(.45)','scaleX(1)']}, {at:1.3, duration:.95}],
        [$('.hero-date'), rise, {at:1.5, duration:.8}],
        [$('.hero-venue'), rise, {at:1.66, duration:.85}],
        [$('.hero-bottom'), rise, {at:1.95, duration:.85}],
        [$('.controls'), {opacity:[0,1]}, {at:2.1, duration:.7}]
      ], {defaultTransition:{ease:[.2,.75,.25,1]}}));
      const arrow = $('.scroll-cue > span:last-child');
      scrollLoop = remember('scroll', animate(arrow, {transform:['translateY(0px)','translateY(7px)'], opacity:[.5,1]}, {duration:1.25, delay:2.8, repeat:Infinity, repeatType:'reverse', ease:'easeInOut'}));
      syncScrollCue();
    } catch (_) {
      resetHero(); // All information stays visible if a browser rejects an effect.
    }
  }
  function settlePull(progress, update) {
    if (reduced.matches) return null;
    let live = true, control;
    const finish = () => { if (!live) return; live=false; control?.stop(); running.delete(control); pulls.delete(finish); update(0); };
    const cancel = () => { if (!live) return; live=false; control?.stop(); running.delete(control); pulls.delete(finish); };
    pulls.add(finish);
    try {
      control = animate(progress, 0, {
        type:'spring', stiffness:210, damping:25, mass:.85,
        onUpdate:value => { if (live) update(value); }
      });
    } catch (_) { live=false; pulls.delete(finish); return null; }
    running.add(control);
    control.then(() => { if (live) { live=false; pulls.delete(finish); } running.delete(control); });
    if (document.hidden) control.pause();
    return cancel;
  }
  function animateMenu(open, done) {
    const generation = ++menuGeneration;
    const wasClosed = menuPhase === 'closed';
    menuPhase = open ? 'opening' : 'closing';
    menuDone = done;
    stop('menu');
    const links = Array.from(menu.querySelectorAll('a'));
    const finish = () => {
      if (generation !== menuGeneration) return;
      menuDone = null; menuPhase = open ? 'open' : 'closed';
      clearStyle([menu,...links]); done?.();
    };
    if (reduced.matches) { finish(); return; }
    try {
      if (open) {
        if (wasClosed) menu.style.opacity='0';
        remember('menu', animate(menu, {opacity:1}, {duration:.36, ease:'easeOut'}));
        const items = remember('menu', animate(links, {opacity:[0,1], transform:['translateY(14px)','translateY(0px)']}, {duration:.55, delay:stagger(.045,{startDelay:.08}), ease:[.2,.75,.25,1]}));
        items.then(finish);
      } else {
        const closing = remember('menu', animate(menu, {opacity:0}, {duration:.24, ease:'easeInOut'}));
        closing.then(finish);
      }
    } catch (_) { finish(); }
  }
  function sectionExposed() {
    return !document.hidden && (!gate || gate.hidden) && (!menu || menu.hidden);
  }
  function finishSection(state) {
    state.control = null; state.finished = true;
    clearStyle(state.parts);
  }
  function startSection(state) {
    if (state.started || state.finished) return;
    state.started = true;
    if (reduced.matches) { finishSection(state); return; }
    const {element} = state;
    const headings = Array.from(element.querySelectorAll('h2'));
    const eyebrows = Array.from(element.querySelectorAll('.eyebrow'));
    const ornaments = Array.from(element.querySelectorAll('.heading-ornament'));
    const supporting = Array.from(element.querySelectorAll(':scope > p:not(.eyebrow)'));
    state.parts = headings.length ? [...headings,...eyebrows,...ornaments,...supporting] : [element];
    try {
      let control;
      if (headings.length) {
        // Reveal only the ink and its fine ornament. Frames, films and layout
        // remain still, and the title keeps its final typography throughout.
        const timeline = [
          [headings, {opacity:[.2,1], transform:['translateY(16px)','translateY(0px)'],
            clipPath:['inset(-18% -8% 100% -8%)','inset(-18% -8% -22% -8%)']},
          {at:.08, duration:1.15}]
        ];
        if (eyebrows.length) timeline.push([eyebrows,
          {opacity:[0,1], transform:['translateY(7px)','translateY(0px)']}, {at:0, duration:.65}]);
        if (ornaments.length) timeline.push([ornaments,
          {opacity:[.15,1], transform:['scaleX(.22)','scaleX(1)']}, {at:.5, duration:.9}]);
        if (supporting.length) timeline.push([supporting,
          {opacity:[.25,1], transform:['translateY(6px)','translateY(0px)']}, {at:.48, duration:.75}]);
        control = animate(timeline, {defaultTransition:{ease:[.2,.75,.25,1]}});
      } else control = animate(element, {opacity:[0,1]}, {duration:1, ease:'easeOut'});
      state.control = remember('chapters', control);
      control.then(() => { if (state.control === control) finishSection(state); });
    } catch (_) { finishSection(state); }
  }
  function syncSections() {
    const exposed = sectionExposed();
    sections.forEach(state => {
      if (state.finished) return;
      if (state.control) { exposed ? state.control.play() : state.control.pause(); return; }
      if (exposed) startSection(state);
    });
  }
  function revealSection(element) {
    if (!element || sections.has(element)) return;
    const state = {element, parts:[element], started:false, finished:false, control:null};
    sections.set(element, state);
    // A chapter may intersect underneath the opening or an open menu. Wait
    // until the invitation is exposed instead of spending its entrance there.
    if (reduced.matches) finishSection(state);
    else if (sectionExposed()) startSection(state);
  }
  function changeEvent() {
    stop('event');
    const panel = $('#event-panel');
    clearStyle([panel]);
    if (reduced.matches || !$('#gate').hidden) return;
    try { remember('event', animate(panel, {opacity:[.15,1], transform:['translateX(9px)','translateX(0px)']}, {type:'spring', duration:.65, bounce:0})); } catch (_) { clearStyle([panel]); }
  }
  function finishForReducedMotion() {
    if (!reduced.matches) return;
    resetHero();
    pulls.forEach(finish => finish());
    stop('chapters'); stop('event'); stop('menu');
    sections.forEach(finishSection);
    clearStyle(Array.from(document.querySelectorAll('.arriving,#event-panel,#nav-menu,#nav-menu a')));
    const done = menuDone; menuDone = null;
    ++menuGeneration;
    menuPhase = menuPhase === 'closing' ? 'closed' : menuPhase === 'opening' ? 'open' : menuPhase;
    done?.();
  }
  reduced.addEventListener('change', finishForReducedMotion);
  document.addEventListener('visibilitychange', () => {
    running.forEach(control => {
      if (groups.get('chapters')?.has(control)) return;
      document.hidden ? control.pause() : control.play();
    });
    syncSections();
    syncScrollCue();
  });
  const sectionVisibility = typeof MutationObserver === 'function' ? new MutationObserver(syncSections) : null;
  [gate,menu].filter(Boolean).forEach(element => sectionVisibility?.observe(element,
    {attributes:true, attributeFilter:['hidden']}));
  new IntersectionObserver(entries => {
    heroVisible = entries[0].isIntersecting;
    syncScrollCue();
  }, {threshold:.1}).observe(hero);
  window.SargamMotion = {revealHero,resetHero,settlePull,menu:animateMenu,revealSection,changeEvent};
})();
