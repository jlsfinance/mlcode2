import { initCountdown } from './countdown.js';
import { initFamily } from './family.js?v=2';
import { initProgramme } from './programme.js';
import { initGuest } from './guest.js?v=2';

import { createAudio } from './guest-actions.js';

export function initChapters(config, context, entry) {
  const { signal, inline, params, demo } = context;
  const audio = createAudio(config, context);
  const viewer = document.getElementById('ap-viewer');
  const staticView = inline || params.has('staticPreview');
  const cleanup = [];
  let heldTransitions = [];
  const html = document.documentElement;
  const story = document.getElementById('ac-story');
  const bar = document.querySelector('.ac-tools');
  const guide = document.querySelector('.ac-guide');
  const guideButton = document.getElementById('ac-guide-open');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [...story.querySelectorAll('.ac-section:not([hidden]),.ac-farewell:not([hidden])')];
  for (const title of story.querySelectorAll('header h2')) {
    title.classList.add('ac-ink-heading');
    title.setAttribute('data-reveal','');
  }
  const reveals = [...story.querySelectorAll('[data-reveal]')].filter(node => !node.closest('[hidden]')).map(node => ({
    node, anchor:node.querySelector('[data-reveal-anchor]') || node, kind:node.dataset.reveal
  }));
  const approach=document.querySelector('.ac-approach');
  const family=story.querySelector('#family');
  function setInk(element,name,value) {
    if (element.style.getPropertyValue(name)!==value) element.style.setProperty(name,value);
  }
  function updatePassage(scroll,height) {
    const distance=Math.max(0,scroll);
    const progress=Math.min(1,distance/Math.max(1,height*.68));
    const controlInk=1-Math.min(1,distance/42);
    const nameInk=1-Math.min(1,Math.max(0,(distance-height*.035)/(height*.16)));
    setInk(approach,'--ac-control-ink',controlInk.toFixed(2));
    setInk(approach,'--ac-name-ink',nameInk.toFixed(2));
    setInk(family,'--ac-lip-height',(staticView || reduced.matches ? 96 : 138-58*progress).toFixed(1)+'px');
  }
  const guideLinks = [...guide.querySelectorAll('nav a')];
  let queued = 0;

  function chapterFor(hash) {
    return chapters.find(chapter => '#' + chapter.id === hash);
  }
  function shouldOpen({node,anchor,kind}, top, bottom) {
    const box=anchor.getBoundingClientRect();
    const visible=Math.min(bottom,box.bottom)-Math.max(top,box.top);
    if (visible<=0 || !box.height) return false;
    const open=node.hasAttribute('data-open');
    const available=bottom-top;
    if (kind==='calendar') {
      // The heart visits the calendar rows. Seeing the month or the hanging chain
      // alone should never spend its one trip to the wedding day.
      const inset=open ? 0 : Math.min(12,available*.02);
      const usable=Math.min(box.bottom,bottom-inset)-Math.max(box.top,top+inset);
      return usable+.5>=Math.min(box.height,available-2*inset)*(open ? .86 : 1);
    }
    if (kind==='register' && (open || node.contains(document.activeElement))) return true;
    if (open) return visible>Math.min(18,box.height*.06);
    if (kind==='seal') {
      const clasp=box.top+box.height*.48;
      const clearance=Math.min(44,available*.1);
      return clasp>=top+clearance && clasp<=bottom-clearance;
    }
    if (kind==='register') {
      // Entering from above, first show the silver plate on the closed book.
      // Coming back from below, expose the last fields within reach.
      return visible>=(box.top>=top ? Math.min(available*.46,box.height*.44) :
        Math.min(145,available*.31,box.height*.45));
    }
    const fraction=kind==='art' ? .50 : .45;
    return visible>=Math.min(box.height,available)*fraction;
  }
  function update() {
    queued = 0;
    const arrived = html.dataset.aarsiState === 'portrait' || !html.hasAttribute('data-aarsi-state');
    const viewport=window.visualViewport;
    const top=viewport?.offsetTop || 0;
    const height=viewport?.height || document.documentElement.clientHeight;
    const storyTop=story.getBoundingClientRect().top;
    const atEnd = scrollY > 0 && scrollY + height >= html.scrollHeight - 1;
    bar.hidden = !arrived;
    guideButton.hidden = !chapters.length || (!atEnd && storyTop > top+height*.72);
    if (arrived) updatePassage(top-approach.getBoundingClientRect().top,height);
    if (!arrived) {
      if (guide.open) guide.close();
      if (viewer?.open) viewer.close();
      for (const {node} of reveals) node.removeAttribute('data-open');
      return;
    }
    if (document.hidden || guide.open || viewer?.open) return;
    const changes = [];
    for (const reveal of reveals) {
      const visible=shouldOpen(reveal,top,top+height);
      if (visible!==reveal.node.hasAttribute('data-open')) changes.push([reveal.node,visible]);
    }
    for (const [node,visible] of changes) {
      if (visible) node.setAttribute('data-open','true');
      else node.removeAttribute('data-open');
    }
  }
  function scheduleUpdate() {
    if (!signal.aborted && !queued) queued = requestAnimationFrame(update);
  }
  function visit(chapter, smooth=false) {
    if (signal.aborted || !chapter) return;
    chapter.tabIndex = -1;
    chapter.focus({preventScroll:true});
    chapter.scrollIntoView({behavior:smooth && !staticView && !reduced.matches ? 'smooth':'instant',block:'start'});
    scheduleUpdate();
  }
  function syncMotion() {
    html.classList.toggle('ac-motion', !staticView && !reduced.matches);
    scheduleUpdate();
  }

  syncMotion();
  addEventListener('scroll',scheduleUpdate,{passive:true,signal});
  addEventListener('resize',scheduleUpdate,{signal});
  window.visualViewport?.addEventListener('resize',scheduleUpdate,{signal});
  window.visualViewport?.addEventListener('scroll',scheduleUpdate,{signal});
  story.addEventListener('focusin',scheduleUpdate);
  const size = new ResizeObserver(scheduleUpdate);
  size.observe(story);
  const binding=story.querySelector('.ap-binding');
  const watch = new IntersectionObserver(([entry])=>binding.toggleAttribute('data-in-view',entry.isIntersecting));
  if (binding) watch.observe(binding);
  reduced.addEventListener('change',syncMotion,{signal});
  let pendingChapter = demo && chapterFor(location.hash);
  let chaptersReady=false;
  function syncArrival() {
    if (!chaptersReady && (!html.dataset.aarsiState || html.dataset.aarsiState==='portrait')) {
      // The programme measures the actual page and calendar while they have layout.
      chaptersReady=true;
      cleanup.push(initFamily(context), initCountdown(config,context), initProgramme(context), initGuest(context));
    }
    update();
    syncPause();
    if (pendingChapter && html.dataset.aarsiState === 'portrait') {
      const destination = pendingChapter;
      pendingChapter = null;
      requestAnimationFrame(() => visit(destination));
    }
  }
  const arrival = new MutationObserver(syncArrival);
  arrival.observe(html,{attributes:true,attributeFilter:['data-aarsi-state']});
  syncArrival();
  if (demo) addEventListener('hashchange',() => {
    const chapter = chapterFor(location.hash);
    if (!chapter) return;
    if (html.dataset.aarsiState === 'portrait') visit(chapter);
    else { pendingChapter=chapter; document.getElementById('aa-skip').click(); }
  },{signal});
  for (const link of [...guideLinks,document.querySelector('.ac-enter')]) {
    link.addEventListener('click',event => {
      const chapter=chapterFor(link.hash);
      if (!chapter || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (guide.open) guide.close();
      if (demo) history.replaceState(null,'',link.hash);
      visit(chapter,true);
    });
  }
  guideButton.addEventListener('click',() => {
    if (!chapters.length) return;
    let current=chapters[0];
    for (const chapter of chapters) {
      if (chapter.getBoundingClientRect().top>innerHeight*.48) break;
      current=chapter;
    }
    for (const link of guideLinks) {
      if(link.hash==='#'+current.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    guide.showModal();
    syncPause();
  });
  guide.addEventListener('close',syncPause);
  guide.querySelector('.ac-close').addEventListener('click',()=>guide.close());
  guide.addEventListener('click',event=>{
    if (event.target!==guide) return;
    const b=guide.getBoundingClientRect();
    if (event.clientX<b.left || event.clientX>b.right || event.clientY<b.top || event.clientY>b.bottom) guide.close();
  });
  const replay=document.getElementById('aa-replay');
  replay.addEventListener('click',() => {
    if (demo) history.replaceState(null,'',location.pathname+location.search);
    scrollTo({top:0,behavior:'instant'});
  },{capture:true});
  guide.querySelector('.ac-rewind').addEventListener('click',()=>{guide.close();replay.click()});

  function syncPause() {
    if (signal.aborted) return;
    const paused = document.hidden || guide.open || !!viewer?.open;
    audio.sync({paused,arrived:entry.isArrived()});
    if (html.hasAttribute('data-ac-paused')===paused) return;
    html.toggleAttribute('data-ac-paused',paused);
    if (paused) {
      heldTransitions=(story.getAnimations?.({subtree:true}) || []).filter(animation =>
        'transitionProperty' in animation && animation.playState==='running'
      );
      heldTransitions.forEach(animation=>animation.pause());
    } else {
      for (const animation of heldTransitions) if (animation.playState==='paused') animation.play();
      heldTransitions=[];
      scheduleUpdate();
    }
  }
  document.addEventListener('visibilitychange',syncPause,{signal});
  const dialogs = new MutationObserver(syncPause);
  dialogs.observe(guide,{attributes:true,attributeFilter:['open']});
  if (viewer) dialogs.observe(viewer,{attributes:true,attributeFilter:['open']});
  return {
    sync: syncPause,
    destroy() {
      cancelAnimationFrame(queued);
      size.disconnect();
      watch.disconnect();
      dialogs.disconnect();
      arrival.disconnect();
      audio.destroy();
      cleanup.forEach(dispose => dispose?.());
      html.removeAttribute('data-ac-paused');
      html.classList.remove('ac-motion');
    }
  };
}
