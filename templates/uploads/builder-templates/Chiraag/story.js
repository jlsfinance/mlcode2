import { initScenes } from './scenes.js?v=3';
import { initFamily } from './family.js?v=1';
import { initGuest } from './guest.js?v=1';

import { createAudio } from './guest-actions.js';

export function initStory(config, context, entry) {
  const { signal, demo } = context;
  const audio = createAudio(config, context);
  const root = document.documentElement;
  const story = document.querySelector('#ch-story');
  const guide = document.querySelector('#ck-guide');
  const viewer = document.querySelector('#ck-viewer');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cleanup = [initScenes({eventSelector:'[data-event]'}), initFamily(), initGuest(context)];

  function syncControls() {
    const arrived = root.dataset.chiraagState === 'portrait';
    // A single short chapter may never cross the usual reveal threshold.
    const atEnd = scrollY > 0 && scrollY + innerHeight >= root.scrollHeight - 1;
    root.toggleAttribute('data-story-tools', arrived && story.offsetHeight > 0 &&
      (atEnd || story.getBoundingClientRect().top < innerHeight * .52));
  }
  const viewport = new IntersectionObserver(([entry]) => {
    root.toggleAttribute('data-stage-away', !entry.isIntersecting);
  });
  viewport.observe(document.querySelector('.ch-stage'));
  addEventListener('scroll', syncControls, {passive:true,signal});
  addEventListener('resize', syncControls, {signal});

  function moveTo(id, smooth) {
    const section = document.getElementById(id);
    if (!story.contains(section) || section.closest('[hidden]')) return;
    section.tabIndex = -1;
    section.focus({preventScroll:true});
    section.scrollIntoView({behavior:smooth && !reduced.matches ? 'smooth' : 'instant',block:'start'});
  }

  const initialHash = location.hash.slice(1);
  if (demo && initialHash && story.contains(document.getElementById(initialHash))) {
    // Browser history and newly loaded type can move a chapter after its first layout.
    let reading = false;
    const userMoved = () => { reading = true; };
    for (const event of ['pointerdown','keydown','wheel','touchstart']) {
      addEventListener(event, userMoved, {once:true,passive:true,signal});
    }
    const align = () => {
      if (!signal.aborted && !reading && location.hash.slice(1) === initialHash) moveTo(initialHash, false);
    };
    requestAnimationFrame(align);
    const pageReady = document.readyState === 'complete' ? Promise.resolve() : new Promise(resolve => addEventListener('load',resolve,{once:true}));
    Promise.all([document.fonts.ready,pageReady]).then(() => requestAnimationFrame(() => requestAnimationFrame(align)));
  }
  addEventListener('hashchange', () => { if (demo) moveTo(location.hash.slice(1), false); }, {signal});
  for (const link of document.querySelectorAll('.ch-to-story,#ck-guide nav a')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (guide.open) guide.close();
      if (demo) history.replaceState(null, '', link.hash);
      moveTo(link.hash.slice(1), true);
    });
  }
  function clearChapter() {
    if (demo && location.hash) history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo({top:0,behavior:'instant'});
  }
  const replay = document.querySelector('#replay-opening');
  replay.addEventListener('click', clearChapter, {capture:true});
  document.querySelector('#ck-guide-replay').addEventListener('click', () => {
    guide.close();
    replay.click();
  });

  function syncModal() {
    if (signal.aborted) return;
    const paused = document.hidden || guide.open || viewer.open;
    document.body.classList.toggle('motion-paused', paused);
    audio.sync({ paused, arrived: entry.isArrived() });
  }
  function show(dialog) {
    dialog.showModal();
    syncModal();
  }
  for (const dialog of [guide, viewer]) {
    dialog.querySelector('.ck-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close', syncModal);
  }
  document.querySelector('#ck-menu').addEventListener('click', () => show(guide));
  for (const link of story.querySelectorAll('[data-enlarge]')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const enlarged = viewer.querySelector('img');
      enlarged.src = link.href;
      enlarged.alt = link.querySelector('img').alt;
      viewer.querySelector('figcaption').textContent = link.closest('figure').querySelector('figcaption')?.textContent || enlarged.alt;
      show(viewer);
    });
  }

  const observer = new MutationObserver(() => { syncControls(); syncModal(); });
  observer.observe(root,{attributes:true,attributeFilter:['data-chiraag-state']});
  for (const dialog of [guide,viewer]) observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',syncModal,{signal});
  syncControls();
  syncModal();
  return {
    sync: syncModal,
    destroy() {
      viewport.disconnect();
      observer.disconnect();
      audio.destroy();
      cleanup.forEach(dispose => dispose?.());
      root.removeAttribute('data-stage-away');
      root.removeAttribute('data-story-tools');
    }
  };
}
