/* Optional chapters for the original invitation families. Saved section choices
   override older show/visibility flags; omitting the map keeps old projects intact. */
(function(root, factory){
  if (typeof module === 'object' && module.exports) module.exports = factory(root, require('../../templates/editor-registry.cjs').loadEditors());
  else root.EverafterLegacyOptions = factory(root, root.EverafterTemplateEditors || globalThis.EverafterTemplateEditors || {});
})(typeof window !== 'undefined' ? window : globalThis, function(root, editors){
  'use strict';
  const chapters = id => editors[id]?.legacyChapters || [];
  const behavior = id => editors[id]?.legacyBehavior;
  function read(value,path){return path?.split('.').reduce((v,key)=>v&&v[key],value);}
  function enabled(config,id,fallback=true){return typeof config?.sections?.[id]==='boolean'?config.sections[id]:fallback;}
  function definitions(id,config={}){return chapters(id).map(([key,label,path])=>({id:key,label,defaultEnabled:read(config,path)!==false}));}
  function prepare(config,id){
    const next={...config};
    if(config?.sections&&typeof config.sections==='object'&&!Array.isArray(config.sections)){
      next.sections={};
      for(const [key,,path] of chapters(id)){
        if(typeof config.sections[key]!=='boolean')continue;
        next.sections[key]=config.sections[key];
        if(path){const [group,field]=path.split('.');next[group]={...(next[group]||{}),[field]:config.sections[key]};}
      }
    }
    if(behavior(id)?.autoGalleryLayout && config?.sections?.gallery===true && next.gallery?.layout==='skip') next.gallery={...next.gallery,layout:'auto'};
    return next;
  }
  function applyDOM(config,id,doc=root.document){
    if(!doc?.querySelectorAll)return;
    const map=editors[id]?.legacyChapterTargets;
    if(!map)return;
    const navigation=behavior(id);
    const emptyEvents=Array.isArray(config?.events)&&!config.events.length;
    if(!doc.getElementById('ea-section-options-style')){const style=doc.createElement('style');style.id='ea-section-options-style';style.textContent='[data-ea-section-hidden]{display:none!important}.ea-empty-invitation{padding:64px 24px;text-align:center;font:18px/1.6 Georgia,serif}';doc.head.appendChild(style);}
    for(const [key,selector] of Object.entries(map)){
      const off=(key==='events'&&emptyEvents)||!enabled(config,key,read(config,chapters(id).find(row=>row[0]===key)?.[2])!==false);
      for(const node of doc.querySelectorAll(selector)){
        if(off){node.setAttribute('data-ea-section-hidden','');node.hidden=true;node.inert=true;for(const media of node.querySelectorAll('video,audio'))media.pause?.();}
      }
    }
    for(const link of doc.querySelectorAll('a[href^="#"]')){
      // Classic chapter navigation resolves these links against the visible
      // chapters after section visibility has been applied.
      if(link.hasAttribute?.('data-next-section'))continue;
      const key=link.getAttribute('href').slice(1)||(link.id===navigation?.homeLink?navigation.skipPreview.scene:'');if(!key)continue;
      const target=doc.getElementById(key);
      if(target?.closest('[data-ea-section-hidden], [hidden]')){link.hidden=true;link.setAttribute('data-ea-section-hidden','');link.setAttribute('aria-hidden','true');link.tabIndex=-1;}
    }
    const floatingMenu=navigation?.menu?doc.getElementById(navigation.menu):null;
    if(floatingMenu&&!Array.from(floatingMenu.querySelectorAll('a[href^="#"]')).some(link=>!link.hidden)){
      floatingMenu.hidden=true;floatingMenu.inert=true;floatingMenu.setAttribute('data-ea-section-hidden','');floatingMenu.setAttribute('aria-hidden','true');
    }
    const choices=definitions(id,config).filter(row=>row.id!=='opening');
    if(choices.length&&choices.every(row=>(row.id==='events'&&emptyEvents)||!enabled(config,row.id,row.defaultEnabled))&&!doc.getElementById('ea-empty-invitation')){
      const note=doc.createElement('p');note.id='ea-empty-invitation';note.className='ea-empty-invitation';note.textContent='No sections have been included in this invitation.';doc.body.appendChild(note);
    }
  }
  return {definitions,sectionsFor:definitions,prepare,enabled,applyDOM,MAX_PHOTOS:20};
});
