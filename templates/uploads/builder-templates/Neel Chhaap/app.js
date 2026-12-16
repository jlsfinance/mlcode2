import { initOpening } from './opening.js?v=3';
import { initScenes } from './scenes.js?v=2';
import { initPrintChapters } from './chapters.js?v=3';
import { initLower } from './lower.js?v=2';

import { mount } from './mount.js';
import { createAudio } from './guest-actions.js';

function start(config, runtime) {
  const { signal, enabled, params, inline, card } = runtime;
  const staticView = card || params.has('staticPreview') || inline;
  const sound = card ? null : createAudio(config, runtime);
  const { date, time, timezone } = config.couple;
  const wedding = runtime.library.dateTime(date, time, timezone);
  const body = document.body;
  const guide = document.getElementById('nc-guide');
  const gallery = document.getElementById('print-lightbox');
  const gentle = document.getElementById('nc-gentle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let opening;
  gentle.checked = staticView || reduced.matches;
  body.classList.toggle('gentle',gentle.checked);
  const counter = document.querySelector('.nc-countdown');
  let countdownTimer;
  function updateCountdown() {
    clearTimeout(countdownTimer);
    if (!wedding || !enabled('date') || !opening?.isArrived() || body.classList.contains('motion-paused')) return;
    const bounds = counter.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
    const delta = wedding.getTime() - Date.now();
    const minutes = Math.max(0,Math.ceil(delta / 60000));
    const parts = { days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 };
    for (const node of counter.querySelectorAll('[data-countdown]')) node.textContent = String(parts[node.dataset.countdown]).padStart(2,'0');
    if (delta > 0) countdownTimer = setTimeout(updateCountdown,delta % 60000 + 30);
  }
  function sync() {
    if (signal.aborted) return;
    const blocked = document.hidden || guide.open || gallery.open;
    body.classList.toggle('motion-paused',blocked);
    sound?.sync({ arrived: !!opening?.isArrived(), paused: blocked });
    updateCountdown();
  }

  function remember(hash = '') {
    if (runtime.demo && !card) history.replaceState(null, '', location.pathname + location.search + hash);
  }
  document.getElementById('nc-guide-open').addEventListener('click',()=>guide.showModal());
  guide.querySelector('.close-guide').addEventListener('click',()=>guide.close());
  guide.addEventListener('click',event=>{
    if(event.target !== guide) return;
    const r=guide.getBoundingClientRect();
    if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) guide.close();
  });
  const modals = new MutationObserver(sync);
  for (const dialog of [guide,gallery]) modals.observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync,{signal});
  gentle.addEventListener('change',()=>{body.classList.toggle('gentle',gentle.checked);opening.syncMotion();sync();});
  reduced.addEventListener('change',()=>{gentle.checked=staticView || reduced.matches;body.classList.toggle('gentle',gentle.checked);opening.syncMotion();sync();},{signal});
  guide.querySelector('.replay-print').addEventListener('click',()=>{
    guide.close();remember();opening.replay();
  });
  let navigationVersion = 0, chapterTransition;
  function visit(id,focus) {
    const destination = document.getElementById(id);
    if (!destination || destination.closest('[hidden]') || !document.getElementById('journey').contains(destination)) return;
    const version = ++navigationVersion;
    chapterTransition?.skipTransition();
    const canAnimate = focus && opening.isArrived() && !gentle.checked && !reduced.matches;
    const distance = Math.abs(destination.getBoundingClientRect().top);
    if (guide.open) guide.close();
    if (!opening.isArrived()) opening.finish();
    function land(behavior) {
      if (version !== navigationVersion) return;
      destination.scrollIntoView({behavior,block:'start'});
      if (focus) { destination.setAttribute('tabindex','-1'); destination.focus({preventScroll:true}); }
      sync();
    }
    if (!canAnimate || distance < 8) return land('instant');
    if (distance <= innerHeight * 1.55) return land('smooth');
    if (!document.startViewTransition) {
      land('instant');
      destination.animate?.([{opacity:.72},{opacity:1}],{duration:220,easing:'ease-out'});
      return;
    }
    const transition = document.startViewTransition(() => land('instant'));
    chapterTransition = transition;
    transition.finished.finally(() => { if (chapterTransition === transition) chapterTransition = null; });
  }
  for(const link of document.querySelectorAll('#nc-guide nav a,.neel-proceed,.nc-skip')) link.addEventListener('click',event=>{
    event.preventDefault();remember(link.hash);visit(link.hash.slice(1),true);
  });
  window.addEventListener('hashchange',()=>visit(location.hash.slice(1),false),{signal});
  opening = initOpening({ onChange: sync, card });
  const cleanup = card ? [] : [initScenes(), initPrintChapters(), initLower(runtime)];
  const countdown = new IntersectionObserver(updateCountdown);
  if (!card && wedding && enabled('date')) countdown.observe(counter);
  const courtyard = document.getElementById('beginning');
  const flight = new IntersectionObserver(([entry]) => {
    courtyard.toggleAttribute('data-flight-visible',entry.isIntersecting && entry.intersectionRatio > 0);
  });
  if (!card) flight.observe(courtyard);
  if (runtime.demo && !card && location.hash && document.getElementById(location.hash.slice(1))) {
    opening.finish();
    const initialHash=location.hash;
    const input = new AbortController();
    const cancelLanding = () => input.abort();
    signal.addEventListener('abort', cancelLanding, { once: true });
    for (const event of ['wheel','pointerdown','touchstart','keydown']) {
      window.addEventListener(event,cancelLanding,{once:true,passive:true,signal:input.signal});
    }
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (!input.signal.aborted && location.hash === initialHash) visit(initialHash.slice(1),false);
      input.abort();
    }));
  } else if (card || params.has('skipIntro') || !enabled('opening') || (runtime.published && reduced.matches)) {
    opening.finish();
  } else {
    opening.open();
    const earlyPress = document.documentElement.dataset.earlyPress;
    if (earlyPress) document.getElementById(earlyPress)?.click();
  }
  document.documentElement.removeAttribute('data-cover-loading');
  document.documentElement.removeAttribute('data-early-press');
  sync();

  return {
    entry: opening, sync,
    destroy() {
      navigationVersion++;
      chapterTransition?.skipTransition();
      modals.disconnect();
      countdown.disconnect();
      flight.disconnect();
      clearTimeout(countdownTimer);
      cleanup.reverse().forEach(dispose => dispose?.());
      opening.destroy();
      sound?.destroy();
    }
  };
}

try {
  mount(start);
} catch (error) {
  console.error('Neel Chhaap failed to open', error);
  window.failNeelChhaap();
}
