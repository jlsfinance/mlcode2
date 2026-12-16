import {initFamily} from './family-date.js';
import {initGuestReply} from './guest-reply.js';

import {initProgramme} from './programme.js';
import {createAudio} from './guest-actions.js';

export function initChapters(config, context) {
  const {signal, inline, params, builder}=context;
  const staticView=inline || params.has('staticPreview');
  const audio=createAudio(config,context);
  const viewer=document.getElementById('rs-viewer');
  const useHistory=!builder && ['https:','http:'].includes(location.protocol);
  const root=document.documentElement;
  const story=document.querySelector('#rs-story'), stage=document.querySelector('#rs-stage');
  const guide=document.querySelector('#rs-guide'), tools=document.querySelector('.rs-story-tools');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const mobileProgramme=matchMedia('(max-width:759px)');
  const programme=initProgramme(context);
  const folds=[...story.querySelectorAll('[data-fold]')].filter(node=>!node.closest('[hidden]')).map(node=>({node,value:0}));
  const chapters=[...story.querySelectorAll('section[id]:not([hidden])')];
  document.querySelector('#rs-menu').hidden=!chapters.length;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function eased(n){const t=clamp(n);return t*t*(3-2*t);}
  function arrived(){return !root.hasAttribute('data-stage')||root.dataset.stage==='open';}
  let frame=0,previous=0,pending=null;
  function requestFrame(){if(!signal.aborted&&!frame&&!document.hidden)frame=requestAnimationFrame(paint);}
  function paint(now){
    frame=0;
    const dt=previous?Math.min(65,now-previous):16;previous=now;
    const open=arrived();
    tools.hidden=!open;
    const sleep=document.hidden||guide.open||!!viewer?.open;
    audio.sync({paused:sleep,arrived:open});
    root.toggleAttribute('data-story-rest',sleep);
    if(sleep)return;
    const top=window.visualViewport?.offsetTop||0,height=window.visualViewport?.height||root.clientHeight,bottom=top+height;
    root.toggleAttribute('data-in-story',open&&stage.getBoundingClientRect().bottom<bottom-Math.min(145,height*.24));
    let currentEvent=null,keyboardEvent=null,nearest=Infinity;
    const focus=document.activeElement?.matches(':focus-visible')?document.activeElement:null;
    const next=folds.map(({node})=>{
      const rect=node.getBoundingClientRect();
      const seen=Math.max(0,Math.min(rect.bottom,bottom)-Math.max(rect.top,top));
      const ratio=open?seen/Math.max(1,Math.min(height,rect.height)):0;
      const target=eased((ratio-.10)/.62);
      if(mobileProgramme.matches&&node.classList.contains('rs-occasion')&&ratio>.13){
        const center=rect.height>height ? (Math.max(rect.top,top)+Math.min(rect.bottom,bottom))/2 : rect.top+rect.height*.5;
        const gap=Math.abs(center-top-height*.5);
        if(gap<nearest){currentEvent=node;nearest=gap;}
        if(focus&&node.contains(focus)&&ratio>.45)keyboardEvent=node;
      }
      return {ratio,target};
    });
    if(keyboardEvent)currentEvent=keyboardEvent;
    let moving=false;
    folds.forEach((entry,index)=>{
      const {node}=entry,{ratio}=next[index];
      let target=next[index].target;
      if(mobileProgramme.matches&&node.classList.contains('rs-occasion')&&currentEvent!==node)target=0;
      if(ratio>0&&focus&&node.contains(focus)&&(!mobileProgramme.matches||!node.classList.contains('rs-occasion')||currentEvent===node))target=1;
      if(staticView)target=1;
      const awake=ratio>0||staticView;
      const active=target>(node.hasAttribute('data-fold-active')?.30:.62);
      node.toggleAttribute('data-awake',awake);
      node.toggleAttribute('data-fold-active',awake&&active);
      if(reduced.matches)target=1;
      const delta=target-entry.value;
      if(Math.abs(delta)<.003||!awake||reduced.matches||staticView)entry.value=target;
      else{entry.value+=delta*(1-Math.exp(-dt/(delta>0?165:95)));moving=true;}
      const value=entry.value.toFixed(3);
      if(node.style.getPropertyValue('--fold')!==value)node.style.setProperty('--fold',value);
    });
    if(open)programme.updateAlbum(top,height);
    if(moving)requestFrame();else previous=0;
  }
  function displayMode(){
    programme.displayMode();
    requestFrame();
  }
  function findChapter(hash){
    return chapters.find(c=>'#'+c.id===(hash==='#rsvp'?'#reply':hash));
  }
  function go(chapter,focus,smooth){
    if(!arrived()){
      pending={chapter,focus,smooth};
      if(root.hasAttribute('data-ready'))document.querySelector('#rs-skip').click();
      return;
    }
    if(focus){
      const title=chapter.querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true});
    }
    chapter.scrollIntoView({block:'start',behavior:smooth&&!reduced.matches?'smooth':'instant'});
    requestFrame();
  }
  function stageChanged(){
    if(pending&&(arrived()||root.hasAttribute('data-ready'))){
      const {chapter,focus,smooth}=pending;pending=null;go(chapter,focus,smooth);
    }
    requestFrame();
  }
  function readHash(){
    const chapter=findChapter(location.hash);
    if(chapter)go(chapter,false,false);
    else if(!location.hash){window.scrollTo({top:0,behavior:'instant'});requestFrame();}
  }
  function resetPosition(){
    if(guide.open)guide.close();
    pending=null;
    if(useHistory&&location.hash)history.replaceState(null,'',location.pathname+location.search);
    window.scrollTo({top:0,behavior:'instant'});
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');
    if(!a||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    const chapter=findChapter(a.hash);
    if(!chapter)return;
    event.preventDefault();
    if(guide.open)guide.close();
    if(useHistory&&location.hash!==a.hash)history.pushState(null,'',a.hash);
    go(chapter,true,a.classList.contains('rs-enter'));
  },{signal});
  document.querySelector('#rs-replay').addEventListener('click',resetPosition,true);
  document.querySelector('#rs-start-over').addEventListener('click',()=>{resetPosition();document.querySelector('#rs-replay').click();});
  document.querySelector('#rs-menu').addEventListener('click',()=>{guide.showModal();requestFrame();});
  guide.querySelector('.rs-close-guide').addEventListener('click',()=>guide.close());
  guide.addEventListener('click',event=>{
    if(event.target!==guide)return;
    const b=guide.getBoundingClientRect();
    if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)guide.close();
  });
  guide.addEventListener('close',requestFrame);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      cancelAnimationFrame(frame);
      frame=0;
      root.setAttribute('data-story-rest','');
      audio.sync({paused:true,arrived:arrived()});
    }else requestFrame();
    previous=0;
  },{signal});
  window.addEventListener('scroll',requestFrame,{passive:true,signal});
  window.addEventListener('resize',displayMode,{passive:true,signal});
  window.visualViewport?.addEventListener('resize',requestFrame,{passive:true,signal});
  window.visualViewport?.addEventListener('scroll',requestFrame,{passive:true,signal});
  window.addEventListener('hashchange',readHash,{signal});
  story.addEventListener('focusin',requestFrame);
  story.addEventListener('focusout',requestFrame);
  reduced.addEventListener('change',displayMode,{signal});
  document.fonts?.ready.then(requestFrame);
  const sizes=new ResizeObserver(requestFrame);
  for(const chapter of chapters)sizes.observe(chapter);
  const overlays=new MutationObserver(requestFrame);
  for(const dialog of [guide,viewer])if(dialog)overlays.observe(dialog,{attributes:true,attributeFilter:['open']});
  const stages=new MutationObserver(stageChanged);
  stages.observe(root,{attributes:true,attributeFilter:['data-stage','data-ready']});
  initFamily(context);initGuestReply(context);
  root.setAttribute('data-story-ready','');
  displayMode();stageChanged();
  if(!builder&&location.hash)readHash();
  return {
    sync:requestFrame,
    destroy(){
      cancelAnimationFrame(frame);
      sizes.disconnect();
      overlays.disconnect();
      stages.disconnect();
      if(guide.open)guide.close();
      for(const attr of ['data-story-ready','data-story-rest','data-album-motion','data-in-story'])root.removeAttribute(attr);
    }
  };
}
