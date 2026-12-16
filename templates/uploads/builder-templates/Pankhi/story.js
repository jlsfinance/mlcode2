import { initFamily } from './family.js';
import { initProgramme } from './programme.js';
import { initGuest } from './guest.js';

import { createAudio } from './guest-actions.js';

export function initChapters(config, context, entry) {
  const { signal, inline, params, builder } = context;
  const staticView = inline || params.has('staticPreview');
  const audio = createAudio(config, context);
  const viewer = document.getElementById('pg-viewer');
  const root = document.documentElement;
  const story = document.querySelector('#pf-story');
  const guide = document.querySelector('#pf-guide');
  const menu = document.querySelector('#pf-menu');
  const tools = document.querySelector('.pf-tools');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = [...story.querySelectorAll('section[id]:not([hidden])')];
  menu.hidden = !sections.length;
  const arrival = document.querySelector('.pf-approach');
  const stage = document.querySelector('.pk-stage');
  const entries = [...story.querySelectorAll('[data-reveal]')].filter(node => !node.closest('[hidden]')).map(node => ({
    node,
    anchor: node.querySelector('[data-reveal-anchor]') || node,
    calendar: !!node.closest('#date')
  }));
  let frame = 0;
  let previousPose = null;
  let pendingChapter = null;


  function chapter(hash) {
    return sections.find(section => '#' + section.id === hash);
  }
  function atPortrait() {
    return !root.hasAttribute('data-pose') || root.dataset.pose === 'portrait';
  }
  function focusHeading(section) {
    const heading = section.querySelector('h2') || section;
    if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  }
  function go(section, focus = true, smooth = false) {
    if (signal.aborted || !section || section.hidden) return;
    if (!atPortrait()) {
      pendingChapter = {section,focus};
      document.querySelector('#pk-skip').click();
      return;
    }
    if (focus) focusHeading(section);
    section.scrollIntoView({block:'start',behavior:smooth && !reduced.matches ? 'smooth' : 'instant'});
    schedule();
  }
  function syncVisibility() {
    frame = 0;
    const arrived = atPortrait();
    const paused = document.hidden || guide.open || !!viewer?.open;
    audio.sync({paused, arrived});
    root.toggleAttribute('data-story-paused',paused);
    tools.hidden = !arrived;
    if (paused) return;
    const viewport = window.visualViewport;
    const top = viewport?.offsetTop || 0;
    const height = viewport?.height || document.documentElement.clientHeight;
    const bottom = top + height;
    const garden = arrival.getBoundingClientRect();
    const leftPortrait = arrived && garden.top < top - Math.min(120,height * .2);
    root.toggleAttribute('data-pf-past',leftPortrait);
    root.toggleAttribute('data-pf-garden-sleeps',arrived && stage.getBoundingClientRect().bottom < top + 1);
    if (staticView) {
      for (const {node} of entries) node.toggleAttribute('data-open', arrived);
      return;
    }
    let nearestEvent = -1;
    let nearestDistance = Infinity;
    const next = entries.map(({node,anchor,calendar},index) => {
      if (!arrived) return false;
      const box = anchor.getBoundingClientRect();
      const size = Math.min(height,box.height);
      if (size <= 0) return false;
      const visible = Math.max(0,Math.min(box.bottom,bottom) - Math.max(box.top,top));
      const active = node.hasAttribute('data-open');
      const required = active ? .18 : calendar ? .88 : .52;
      const inside = visible >= size * required && box.top < bottom - (active ? 2 : Math.min(40,height*.055)) && box.bottom > top + 2;
      if (inside && node.dataset.reveal === 'event') {
        const middle = box.height > height ? (Math.max(top,box.top) + Math.min(bottom,box.bottom))/2 : (box.top + box.bottom)/2;
        const distance = Math.abs(middle - top - height*.49) - (active ? 18 : 0);
        if (distance < nearestDistance) { nearestEvent=index; nearestDistance=distance; }
      }
      return inside;
    });
    for (let i=0; i<entries.length; i++) {
      const node = entries[i].node;
      node.toggleAttribute('data-open',next[i] && (node.dataset.reveal !== 'event' || i === nearestEvent));
    }
  }
  function schedule() {
    if (!signal.aborted && !frame) frame=requestAnimationFrame(syncVisibility);
  }
  function poseChanged() {
    const pose = root.dataset.pose || 'portrait';
    if (pose !== previousPose) {
      previousPose = pose;
      syncVisibility();
      if (atPortrait() && pendingChapter) {
        const {section,focus} = pendingChapter;
        pendingChapter = null;
        requestAnimationFrame(() => go(section,focus));
      }
    }
  }
  function requestHash() {
    const target = chapter(location.hash);
    if (target) go(target,false);
  }
  function linkChapter(event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const target = chapter(link.hash);
    if (!target) return;
    event.preventDefault();
    if (guide.open) guide.close();
    if (!builder && location.hash !== link.hash && (location.protocol === 'https:' || location.protocol === 'http:')) history.pushState(null,'',link.hash);
    go(target,true,link.matches('.pf-enter'));
  }

  menu.addEventListener('click',()=>{
    guide.showModal();
    syncVisibility();
  });
  guide.querySelector('.pf-close').addEventListener('click',()=>guide.close());
  guide.addEventListener('close',schedule);
  guide.addEventListener('click',event=>{
    if(event.target !== guide) return;
    const rect=guide.getBoundingClientRect();
    if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) guide.close();
  });
  function resetPlace() {
    if (location.hash && (location.protocol === 'https:' || location.protocol === 'http:')) history.replaceState(null,'',location.pathname + location.search);
    scrollTo({top:0,behavior:'instant'});
    if (guide.open) guide.close();
  }
  document.querySelector('#pk-replay').addEventListener('click',resetPlace,true);
  document.querySelector('#pf-restart').addEventListener('click',()=>{
    resetPlace();
    document.querySelector('#pk-replay').click();
  });
  document.addEventListener('click',linkChapter,{signal});
  window.addEventListener('hashchange',requestHash,{signal});
  window.addEventListener('scroll',schedule,{passive:true,signal});
  window.addEventListener('resize',schedule,{passive:true,signal});
  window.visualViewport?.addEventListener('resize',schedule,{passive:true,signal});
  window.visualViewport?.addEventListener('scroll',schedule,{passive:true,signal});
  document.addEventListener('visibilitychange',syncVisibility,{signal});
  reduced.addEventListener('change',schedule,{signal});
  document.fonts?.ready.then(schedule);
  const sizeObserver=new ResizeObserver(schedule);
  sizeObserver.observe(story);
  for(const section of sections) sizeObserver.observe(section);
  const overlays=new MutationObserver(schedule);
  for (const dialog of [guide, viewer]) if (dialog) overlays.observe(dialog,{attributes:true,attributeFilter:['open']});
  const poses=new MutationObserver(poseChanged);
  poses.observe(root,{attributes:true,attributeFilter:['data-pose','data-ready']});
  initFamily(context);
  initProgramme(context);
  initGuest(context);
  root.setAttribute('data-story-ready','');
  poseChanged();
  if (!builder && location.hash) {
    // A browser can restore the covered page's zero offset after modules run on reload.
    // Resolve the requested chapter once the page and its responsive layout have settled.
    let interacted=false;
    const userActed=()=>{interacted=true;};
    for(const event of ['pointerdown','wheel','keydown']) window.addEventListener(event,userActed,{once:true,passive:true,signal});
    const landAfterRestore=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const section=chapter(location.hash);
      if(!interacted && atPortrait() && section && Math.abs(section.getBoundingClientRect().top)>2) go(section,false);
      for(const event of ['pointerdown','wheel','keydown']) window.removeEventListener(event,userActed);
    }));
    window.addEventListener('pageshow',landAfterRestore,{once:true,signal});
    requestHash();
  }
  return {
    sync:schedule,
    destroy() {
      cancelAnimationFrame(frame);
      overlays.disconnect();
      poses.disconnect();
      sizeObserver.disconnect();
      if (guide.open) guide.close();
      for (const attr of ['data-story-ready','data-story-paused','data-pf-past','data-pf-garden-sleeps']) root.removeAttribute(attr);
    }
  };
}
