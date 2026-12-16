/* A finite real-smoke curtain. Native video decoding; no canvas or render loop. */
(() => {
  'use strict';
  const body = document.body;
  const world = document.querySelector('[data-world]');
  const story = document.querySelector('[data-story]');
  const curtain = document.querySelector('[data-cloud-curtain]');
  const mist = document.querySelector('[data-cloud-mist]');
  const smoke = document.querySelector('[data-smoke-video]');
  const enter = document.querySelector('[data-enter-story]');
  const replay = document.querySelector('[data-replay]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Set();
  let timer = 0, deadline = 0, remaining = 6200, generation = 0;
  let finished = false, crossing = false, arrived = false;

  function clearClock() {
    if (timer) remaining = Math.max(0, deadline - performance.now());
    clearTimeout(timer); timer = 0;
  }
  function schedule() {
    clearClock();
    if (!finished || crossing || arrived || document.hidden || body.classList.contains('motion-paused')) return;
    deadline = performance.now() + remaining;
    timer = setTimeout(() => { timer = 0; go(); }, remaining);
  }
  function prepareSmoke() {
    if (smoke.hasAttribute('src')) return;
    smoke.muted = true;
    smoke.preload = 'auto';
    smoke.src = smoke.dataset.src;
    smoke.load();
  }
  function playSmoke(id) {
    if (!crossing || document.hidden || id !== generation) return;
    // Autoplay/data failures never gate the story: the soft veil still completes.
    const playing = smoke.play();
    if (playing) playing.then(() => {
      if (!crossing || document.hidden || id !== generation) smoke.pause();
    }).catch(() => {});
  }
  function releaseSmoke() {
    smoke.pause();
    smoke.removeAttribute('src');
    smoke.preload = 'none';
    smoke.load();
  }
  function cancel() {
    generation++;
    clearClock();
    animations.forEach(animation => animation.cancel()); animations.clear();
    crossing = false;
    releaseSmoke();
    curtain.hidden = true;
    body.classList.remove('story-arriving');
  }
  async function animate(node, frames, duration, id, easing = 'ease-in-out') {
    if (id !== generation) return false;
    const animation = node.animate(frames, { duration, easing, fill: 'forwards' });
    animations.add(animation);
    if (document.hidden) animation.pause();
    try { await animation.finished; } catch { return false; }
    finally { animations.delete(animation); }
    if (id !== generation) { animation.cancel(); return false; }
    Object.assign(node.style, frames[frames.length - 1]);
    animation.cancel();
    return true;
  }
  function reveal() {
    arrived = true;
    body.classList.add('story-active');
    story.hidden = false;
    world.hidden = true;
    // The white veil fully covers the screen while native page geometry changes.
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector('#story-title').focus({ preventScroll: true });
    document.documentElement.classList.remove('ap-opening-active');
    window.dispatchEvent(new CustomEvent('moonlit:storyready'));
    document.dispatchEvent(new CustomEvent('apology:opened'));
  }
  async function go() {
    if (!finished || crossing || arrived) return;
    clearClock(); crossing = true;
    enter.hidden = true;
    const id = ++generation;
    body.classList.add('story-arriving');
    if (reduce.matches || body.classList.contains('motion-paused')) {
      reveal(); releaseSmoke(); crossing = false; body.classList.remove('story-arriving'); return;
    }
    curtain.hidden = false;
    curtain.style.opacity = '1';
    mist.style.opacity = '0';
    prepareSmoke();
    playSmoke(id);
    // The filmed smoke develops from below first; a veil closes its remaining gaps.
    const covered = await animate(mist, [
      { opacity: '0' }, { opacity: '0', offset: .42 },
      { opacity: '.26', offset: .72 }, { opacity: '1' }
    ], 3500, id);
    if (!covered || id !== generation) return;
    reveal();
    const cleared = await Promise.all([
      animate(mist, [{ opacity: '1' }, { opacity: '1', offset: .08 }, { opacity: '0' }], 2800, id, 'ease-out'),
      animate(curtain, [{ opacity: '1' }, { opacity: '1', offset: .6 }, { opacity: '0' }], 2800, id, 'ease-in')
    ]);
    if (!cleared.every(Boolean)) return;
    releaseSmoke();
    curtain.hidden = true; crossing = false;
    body.classList.remove('story-arriving');
  }
  window.addEventListener('moonlit:portraitphase', event => {
    if (event.detail === 'finished') {
      finished = true; remaining = 6200; enter.hidden = false;
      if (!reduce.matches && !body.classList.contains('motion-paused')) prepareSmoke();
      schedule();
    } else if (event.detail === 'waiting') {
      cancel(); finished = false; remaining = 6200; enter.hidden = true;
    }
  });
  enter.addEventListener('click', go);
  document.querySelector('[data-revisit-opening]').addEventListener('click', () => {
    cancel(); arrived = finished = false;
    story.hidden = true; world.hidden = false;
    body.classList.remove('story-active');
    replay.click();
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector('[data-collect]').focus({ preventScroll: true });
  });
  function visibility() {
    animations.forEach(animation => document.hidden ? animation.pause() : animation.play());
    if (document.hidden) { clearClock(); smoke.pause(); }
    else { if (crossing) playSmoke(generation); schedule(); }
  }
  window.ApologyOpenings = {
    open: () => {
      if(window.MoonlitContent?.getConfig()?.sections?.opening===false || document.querySelector('[data-portrait]')?.dataset.empty==='true') return false;
      cancel(); arrived = finished = false; story.hidden = true; world.hidden = false;
      body.classList.remove('story-active'); document.documentElement.classList.add('ap-opening-active');
      replay.click(); window.scrollTo({top:0,behavior:'instant'}); return true;
    },
    close: () => { cancel(); finished = true; reveal(); return true; }
  };
  document.documentElement.classList.add('ap-opening-active');
  document.dispatchEvent(new CustomEvent('apology:opening-ready'));
  const renderParams = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  if (window.MoonlitContent?.getConfig()?.sections?.opening===false || document.querySelector('[data-portrait]')?.dataset.empty==='true' || ((renderParams.has('skipIntro') || renderParams.has('cardPreview')) && !renderParams.get('previewSection'))) window.ApologyOpenings.close();
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('moonlit:motionchange', () => {
    if (crossing && (reduce.matches || body.classList.contains('motion-paused'))) {
      cancel(); reveal();
    } else {
      if (reduce.matches || body.classList.contains('motion-paused')) releaseSmoke();
      else if (finished && !arrived) prepareSmoke();
      schedule();
    }
  });
  window.addEventListener('pagehide', () => {
    clearClock(); smoke.pause(); animations.forEach(animation => animation.pause());
  });
  window.addEventListener('pageshow', visibility);
})();
