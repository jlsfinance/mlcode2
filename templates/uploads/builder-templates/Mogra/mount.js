(function() {
'use strict';
const id = 'mogra';
const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
const published = Object.hasOwn(window, 'EA_PUBLIC_PROJECT') || params.has('public');
const card = !published && params.has('cardPreview');
const builder = !published && !card && (params.has('builder') || params.has('draftKey'));
const demo = !published && !builder && (params.has('demo') || card);
const inline = builder && params.has('silentPreview') && !params.has('intro');
const draftKey = params.get('draftKey');
const root = document.documentElement;

function load(model) {
  if (published) {
    const project = window.EA_PUBLIC_PROJECT;
    if (!project?.id || project.template_id !== id || project.status !== 'published') {
      throw new Error('Unpublished invitation');
    }
    const source = typeof project.config === 'string' ? JSON.parse(project.config) : project.config;
    if (model.validate(source, { required: true }).length) throw new Error('Invalid invitation');
    return source;
  }
  if (demo || !builder) return model.defaults;
  if (builder && draftKey?.startsWith(model.key + ':draft:') && draftKey.length < 500) {
    for (const storage of ['sessionStorage', 'localStorage']) {
      try {
        const saved = JSON.parse(window[storage].getItem(draftKey) || 'null');
        if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
      } catch { /* A storage-restricted preview can still receive its owning frame's config. */ }
    }
  }
  return model.createAuthorDraft();
}

function notify(type) {
  if (parent !== window && location.origin !== 'null') {
    parent.postMessage({ type: 'everafter:keepsake-' + type, templateId: id }, location.origin);
  }
}


function mount(){
  const model = window.WeddingKeepsakeModel.models[id];
  if(!model)throw new Error('Missing Mogra definition');
  document.removeEventListener('click',window.rememberOpening);
  let region = document.getElementById('mogra');
  const original = builder && region.cloneNode(true);
  root.toggleAttribute('data-mg-builder',builder);
  root.toggleAttribute('data-mg-card',card);
  let stage,controller,previous;
  let section = builder ? params.get('previewSection') : null;
  function render(source){
    const config = model.forDisplay(source);
    const {presentation,...structure} = config;
    const key = builder && JSON.stringify(structure);
    if(!stage || previous !== key){
      const wasInside = stage?.isInside();
      if(stage){
        controller.abort();
        const fresh = original.cloneNode(true);
        region.replaceWith(fresh);region=fresh;
        root.classList.remove('arrived','passing','drag','unsealing','holding','gentle');
        root.classList.add('wrapped');
      }
      controller=new AbortController();
      const context = {enabled: key=>key==='couple'||model.isSectionEnabled(config,key),
        published, card, builder, demo, inline, params, model,
        projectId:published?window.EA_PUBLIC_PROJECT.id:null,signal:controller.signal};
      window.MograContent.render(config,context);
      stage=window.startMogra(config,context);
      if(!card&&!inline&&context.enabled('date'))window.startMograTide(controller.signal);
      if(builder){
        window.EverafterRevealLayer=stage.reveal;
        window.EverafterLayerPreviewSurface=node=>node.closest('#cover,.sheet,.print')||node;
        stage.showSection(section || (wasInside?'couple':null));
      }
      previous = key;
    }
    if(builder||published)document.dispatchEvent(new CustomEvent('apology:config',{detail:config}));
    if(builder)requestAnimationFrame(()=>notify('rendered'));
  }
  render(load(model));
  if (builder) {
    window.addEventListener('message',event=>{
      if(event.source!==parent || event.origin!==location.origin || location.origin==='null')return;
      const data=event.data;
      if(data?.templateId!==id)return;
      if(data.type==='everafter:keepsake-config' && data.draftKey===draftKey && data.config && typeof data.config==='object' && !Array.isArray(data.config)){
        render(data.config);
      }else if(data.type==='everafter:keepsake-section'){
        section=data.sectionId || data.section;
        stage.showSection(section)
      }
    });
  }
  root.dataset.invitationReady=id;
  if(published)window.EA_PUBLIC_RENDER_READY?.();
  notify('ready');
}
try{mount()}catch(error){window.failMogra();console.error(error)}
})();
