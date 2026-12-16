import {initHearts} from './hearts.js?v=2';
import {initEntry} from './entry.js';
import {initChapters} from './chapters.js?v=2';
import {initGuest} from './guest.js?v=2';
import {initScenes} from './scenes.js?v=3';

import {mount} from './mount.js';
import {createAudio} from './guest-actions.js';

function start(config, context) {
  const root = document.documentElement;
  const guide = document.getElementById('patang-guide');
  const album = document.getElementById('patang-lightbox');
  const gentle = document.getElementById('patang-gentle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {card, inline, signal, enabled, params} = context;
  const staticView = card || inline || params.has('staticPreview');
  const audio = card ? null : createAudio(config, context);
  let opening;

  function syncEnvironment() {
    if (signal.aborted) return;
    const held = document.hidden || guide.open || album.open;
    document.body.classList.toggle('motion-paused',held);
    audio?.sync({ paused: held, arrived: !!opening?.isArrived() });
  }
  function remember(hash = '') {
    if (context.demo && !card) history.replaceState(null, '', location.pathname + location.search + hash);
  }
  function motionPreference() {
    document.body.classList.toggle('gentle',gentle.checked || reduced.matches);
    opening?.syncMotion();
    syncEnvironment();
  }
  gentle.checked = staticView || reduced.matches;
  gentle.addEventListener('change',motionPreference);
  reduced.addEventListener('change',()=>{
    gentle.checked = staticView || reduced.matches;
    motionPreference();
  },{signal});
  const modals = new MutationObserver(syncEnvironment);
  for (const dialog of [guide,album]) modals.observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',syncEnvironment,{signal});
  document.getElementById('patang-menu').addEventListener('click',()=>guide.showModal());
  guide.querySelector('.dismiss').addEventListener('click',()=>guide.close());
  guide.addEventListener('click',event=>{
    if (event.target !== guide) return;
    const r = guide.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) guide.close();
  });

  let visitNumber = 0, pageTurn;
  function visit(id,fromLink = false) {
    const destination = document.getElementById(id);
    if (!destination || destination.closest('[hidden]') || !destination.closest('#journey') || destination.closest('dialog')) return;
    const current = ++visitNumber;
    pageTurn?.skipTransition();
    const animate = fromLink && opening.isArrived() && !document.body.classList.contains('gentle');
    if (guide.open) guide.close();
    if (!opening.isArrived()) opening.finish();
    function land(behavior) {
      if (current !== visitNumber) return;
      destination.scrollIntoView({behavior,block:'start'});
      if (fromLink) {
        destination.tabIndex = -1;
        destination.focus({preventScroll:true});
      }
      syncEnvironment();
    }
    const distance = Math.abs(destination.getBoundingClientRect().top);
    if (!animate || distance <= 4) return land('instant');
    if (distance <= innerHeight*1.55) return land('smooth');
    if (!document.startViewTransition) return land('instant');
    const turn = document.startViewTransition(()=>land('instant'));
    pageTurn = turn;
    turn.finished.finally(()=>{ if (turn === pageTurn) pageTurn = null; });
  }
  for (const link of document.querySelectorAll('a[href^="#"]')) link.addEventListener('click',event=>{
    if (!document.getElementById(link.hash.slice(1))) return;
    event.preventDefault();
    remember(link.hash);
    visit(link.hash.slice(1),true);
  });
  window.addEventListener('hashchange',()=>visit(location.hash.slice(1)),{signal});
  guide.querySelector('.replay').addEventListener('click',()=>{
    ++visitNumber;
    pageTurn?.skipTransition();
    guide.close();
    remember();
    opening.replay();
  });

  motionPreference();
  opening = initEntry({onChange:syncEnvironment});
  const cleanup = card ? [] : [
    initScenes({eventSelector:'[data-event]'}), initChapters(), initGuest(context), initHearts()
  ];
  const initial = location.hash.slice(1);
  const earlyPress = root.dataset.earlyPress;
  if (context.demo && !card && initial && document.getElementById(initial)?.closest('#journey')
      && !document.getElementById(initial).closest('dialog,[hidden]')) {
    opening.finish();
    const input = new AbortController();
    signal.addEventListener('abort',()=>input.abort(),{once:true});
    for (const type of ['wheel','pointerdown','touchstart','keydown']) {
      window.addEventListener(type,()=>input.abort(),{once:true,passive:true,signal:input.signal});
    }
    document.fonts.ready.then(()=>requestAnimationFrame(()=>{
      if (!input.signal.aborted && location.hash.slice(1) === initial) visit(initial);
      input.abort();
    }));
  } else if (card || params.has('skipIntro') || !enabled('opening') || (context.published && reduced.matches)) {
    opening.finish();
  } else {
    opening.open();
    if (earlyPress) document.getElementById(earlyPress)?.click();
  }
  root.removeAttribute('data-cover-loading');
  root.removeAttribute('data-early-press');
  syncEnvironment();

  return {
    entry: opening, sync: syncEnvironment,
    destroy() {
      visitNumber++;
      pageTurn?.skipTransition();
      modals.disconnect();
      cleanup.reverse().forEach(dispose => dispose?.());
      opening.destroy();
      audio?.destroy();
    }
  };
}

try {
  mount(start);
} catch (error) {
  console.error('Patang failed to open', error);
  window.failPatang();
}
