/* Amethyst's choreography uses the supplied films and original raster artwork. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const engine = window.Motion;
  let ctx, door, book, ambience, cinema, attendants, album, suspended = false, resizeFrame = 0;
  const effects = new Set(), fields = [];
  function allowed() { return ctx && !ctx.reduced.matches && !ctx.cardPreview && !document.hidden && !suspended && $('gate').hidden && $('nav-menu').hidden && !document.body.classList.contains('dialog-open'); }
  function effect(element, frames, options) {
    if (!engine?.animate || !allowed()) return null;
    try {
      const control = engine.animate(element, frames, options); effects.add(control);
      control.then(() => effects.delete(control)); return control;
    } catch (_) { return null; }
  }
  function fitNames() {
    const title = $('hero-title'); if (!title) return;
    // Measure each name on one line before allowing a balanced wrap.
    const parts = Array.from(title.querySelectorAll(':scope > span'));
    parts.forEach(part => { part.style.fontSize = ''; part.style.whiteSpace = 'nowrap'; });
    const available = title.clientWidth, size = parseFloat(getComputedStyle(title).fontSize);
    let ratio = 1;
    parts.forEach(part => { if (part.scrollWidth > available) ratio = Math.min(ratio,available/part.scrollWidth); });
    parts.forEach(part => {
      if (available && ratio < 1) part.style.fontSize = Math.max(24, Math.floor(size * ratio)) + 'px';
      part.style.whiteSpace = '';
    });
  }
  function revealHero() {
    // The ring ceremony and floral scenery carry the entrance; names stay still.
    fitNames(); syncFields(); cinema?.sync();
  }
  function motif(target, name, dimensions, side) {
    if (!target) return null;
    const ornament=document.createElement('div'); ornament.className='chapter-motif motif-'+name+(side?' motif-'+side:'');
    ornament.setAttribute('aria-hidden','true');
    const image=document.createElement('img'); image.src=ctx.model.assets+'decor-'+name+'.webp';
    image.width=dimensions[0]; image.height=dimensions[1]; image.alt=''; image.loading='lazy'; image.draggable=false;
    ornament.append(image); target.append(ornament); return ornament;
  }
  function curtains(target) {
    const layer=document.createElement('div'); layer.className='curtain-sequence';
    layer.setAttribute('data-curtain-sequence',''); layer.setAttribute('aria-hidden','true');
    target.append(layer);
  }
  function attendant(target, kind, file, side = 'left') {
    if (!target) return;
    const holder=document.createElement('div'); holder.className=kind==='girl'?'flower-attendant-stage':'album-attendant-stage';
    holder.setAttribute('data-petal-attendant',kind); holder.setAttribute('aria-hidden','true');
    holder.setAttribute('data-petal-side',side);
    const image=document.createElement('img'); image.src=ctx.model.assets+file; image.width=480; image.height=480;
    image.alt=''; image.loading='lazy'; image.draggable=false; holder.append(image); target.append(holder);
  }
  function titleMotifs(article, name, dimensions) {
    const heading=article.querySelector('.ceremony-copy h3'); if(!heading)return;
    const composition=document.createElement('div'); composition.className='event-title-composition title-'+name;
    heading.parentElement.insertBefore(composition,heading); composition.append(heading);
    motif(composition,name,dimensions,'left'); motif(composition,name,dimensions,'right');
  }
  function buildRoyalWorld() {
    // Decorations belong to the reading composition; event photographs stay clear.
    const note=document.querySelector('.note-heading');
    motif(note,'orchid-branch',[450,442],'left'); motif(note,'orchid-branch',[450,442],'right');
    let hasDiyas=false,hasLotus=false,hasReception=false;
    document.querySelectorAll('.ceremony').forEach((article,index)=>{
      const stage=article.querySelector('.ceremony-art'); if(!stage)return;
      const event=ctx.config.events[Number(article.dataset.eventIndex)] || {};
      const dressLabel=article.querySelector('.ceremony-attire .label'); if(dressLabel)dressLabel.textContent='Dress code';
      stage.setAttribute('data-royal-reveal',''); curtains(stage);
      const side=index%2?'right':'left';
      const visual=document.createElement('div'); visual.className='ceremony-visual'; visual.setAttribute('data-petal-scene','');
      visual.setAttribute('data-petal-side',side);
      stage.parentElement.insertBefore(visual,stage);
      if(index===0){
        const heading=document.querySelector('.celebration-heading');if(heading)visual.append(heading);
        titleMotifs(article,'champa',[416,354]);
      } else if(event.scene==='vows'&&!hasLotus){
        titleMotifs(article,'ivory-lotus',[423,422]); hasLotus=true;
      } else if(event.scene==='evening'&&!hasDiyas){
        titleMotifs(article,'hanging-diyas',[302,518]); hasDiyas=true;
      } else if(!hasReception){
        titleMotifs(article,'brass-bowl',[424,310]); hasReception=true;
      }
      visual.append(stage);stage.setAttribute('data-petal-target','');
      attendant(visual,'girl','flower-attendant.webp',side);
    });
    motif(document.querySelector('.story-ornament-space'),'rose-ribbon',[362,493]);
    attendant(document.querySelector('.album-art-region'),'boy','flower-boy.webp');
    motif(document.querySelector('.closing-chapter'),'champa',[416,354]);
    cinema=window.AmethystCinema?.init(ctx);
  }
  function makeFlight(field, phase = 0) {
    const bounds=field.layer.getBoundingClientRect(), width=bounds.width, height=bounds.height;
    if (!width || !height) return;
    const size=field.sprite.offsetWidth || 36;
    const side=field.index%2?'right':'left';
    const start=field.hero?(side==='right'?width-size-16:16):width*field.anchor[0]-size/2;
    const direction=side==='right'?-1:1;
    const origin=field.hero?height*.76:height*field.anchor[1]-size/2;
    const reach=Math.min(33,width*.075),rise=Math.min(65,height*.14);
    const points=[[0,.1,-18],[.65,-.45,15],[1,-.2,27],[.3,.4,-12],[0,.1,-18]];
    let path=points.map(([x,y,rotate])=>{
      let px=start+direction*x*reach;
      if(field.hero&&width>=900)px=width*.46+x*reach;
      return `translate3d(${Math.max(4,Math.min(width-size-4,px))}px,${Math.max(4,Math.min(height-size-4,origin+y*rise))}px,0) rotate(${rotate*direction}deg)`;
    });
    if(!field.hero){
      const margin=size/2+12;
      const cx=width*field.anchor[0],cy=height*field.anchor[1];
      const rx=Math.max(0,Math.min(75,width*.2,(cx-margin)/1.15,(width-cx-margin)/1.15));
      const ry=Math.max(0,Math.min(85,height*.16,(cy-margin)/1.12,(height-cy-margin)/1.12));
      // Sample a closed, curved flight at constant intervals. The first and
      // final pose join seamlessly, with no stop at each turn or disappearing.
      path=Array.from({length:33},(_,step)=>{
        const angle=step/32*Math.PI*2;
        const x=cx+direction*rx*(Math.sin(angle)+.15*Math.sin(2*angle))-size/2;
        const y=cy+ry*(Math.cos(angle)+.12*Math.sin(3*angle))-size/2;
        const bank=18*Math.sin(angle)+direction*12*Math.cos(angle);
        return `translate3d(${x}px,${y}px,0) rotate(${bank}deg)`;
      });
    }
    field.duration=field.hero?14+field.index%3:8+field.index*.7;
    field.flight?.stop();
    try {
      field.sprite.style.transform=path[0];
      const frames=field.hero?{transform:path,opacity:[0,.65,.65,.65,0]}:{transform:path};
      field.flight=engine.animate(field.sprite,frames,{duration:field.duration,repeat:Infinity,ease:field.hero?'easeInOut':'linear',autoplay:false});
      field.flight.pause(); field.flight.time=phase*field.duration;
    } catch (_) {field.layer.hidden=true;}
  }
  function syncFields() {
    effects.forEach(control => allowed() ? control.play() : control.pause());
    fields.forEach(field=>{
      const on=Boolean(allowed()&&field.visible&&!field.target.closest('[hidden]'));
      field.layer.dataset.active=String(on);
      [field.flight,...field.wings].filter(Boolean).forEach(control=>on?control.play():control.pause());
    });
  }
  function buildButterflies() {
    if (!engine?.animate || ctx.cardPreview) return;
    const targets=[document.querySelector('#travel .arrival-art')].filter(Boolean);
    targets.forEach((target)=>{
      target.classList.add('asset-flight-stage');
      const layer=document.createElement('div');layer.className='amethyst-butterfly-field';layer.setAttribute('aria-hidden','true');
      target.append(layer);
      const hero=target.id==='home';
      // Five separate, continuous paths keep the garden alive without fading
      // the butterflies out at the end of each flight.
      const anchors=hero?[[.1,.76]]:[[.23,.23],[.72,.2],[.5,.43],[.24,.7],[.75,.72]];
      anchors.forEach((anchor,index)=>{
      const sprite=document.createElement('span');sprite.className='amethyst-butterfly';
      if(!hero)sprite.style.width=(29+index%3*4)+'px';
      const wings=['left','right'].map(side=>{
        const image=document.createElement('img');image.src='assets/butterfly.webp';image.alt='';image.width=image.height=1254;image.className='butterfly-'+side;image.draggable=false;sprite.append(image);return image;
      });
      layer.append(sprite);
      const field={target,layer,sprite,index,anchor,hero,flight:null,wings:[],visible:false};
      try {
        wings.forEach((wing,i)=>{
          const duration=hero ? .48 : .32+index*.025;
          const control=engine.animate(wing,{transform:['rotateY(0deg)',`rotateY(${i?-68:68}deg)`,'rotateY(0deg)']},{duration,repeat:Infinity,ease:'easeInOut',autoplay:false});
          control.pause();control.time=hero?0:index*.07%duration;field.wings.push(control);
        });
        makeFlight(field,index/anchors.length);fields.push(field);
      } catch (_) {field.wings.forEach(control=>control.stop());sprite.remove();}
      });
    });
    const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{fields.filter(item=>item.target===entry.target).forEach(field=>{field.visible=entry.isIntersecting;});});syncFields();},{threshold:.12});
    fields.forEach(field=>observer.observe(field.target));
    const mutation=new MutationObserver(syncFields);
    [$('gate'),$('nav-menu')].forEach(node=>mutation.observe(node,{attributes:true,attributeFilter:['hidden']}));
    mutation.observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  function revealChapters() {
    // Reveal physical artwork once. Reading layers stay fully visible and still.
    const targets=Array.from(document.querySelectorAll('.story-photo-wrap,.memory'));
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting||!$('gate').hidden)return;
        const target=entry.target;
        if(target.matches('.story-photo-wrap')) effect(target,{transform:['rotate(-5deg) scale(.97)','rotate(-2deg) scale(1)']},{duration:1.2,ease:[.22,.7,.26,1]});
        else if(target.matches('.memory')) {
          const angle=Array.from(target.parentElement.children).indexOf(target)%2?2:-2;
          effect(target,{transform:[`rotate(${angle*2}deg) scale(.96)`,`rotate(${angle}deg) scale(1)`]},{duration:1.1,ease:[.22,.7,.26,1]});
        } else effect(target,{clipPath:['inset(0 0 9% 0)','inset(0 0 0% 0)']},{duration:1.2,ease:[.22,.7,.26,1]});
        observer.unobserve(target);
      });
    },{threshold:.18});
    targets.forEach(target=>observer.observe(target));
  }
  function refreshEventArtwork() {
    const cutouts = new Set(['ceremony-mehendi-cutout.webp','ceremony-music-cutout.webp','ceremony-wedding-cutout.webp','ceremony-reception-cutout.webp']);
    const legacy = new Set(['celebration-garden.png','celebration-garden.webp','celebration-evening.png','celebration-evening.webp']);
    const assetBase = new URL(ctx.model.assets, document.baseURI);
    const assetName = value => {
      try {
        const url = new URL(value, document.baseURI);
        return url.origin === assetBase.origin && url.pathname.startsWith(assetBase.pathname) ? url.pathname.slice(assetBase.pathname.length) : '';
      } catch (_) { return ''; }
    };
    document.querySelectorAll('.ceremony').forEach(article => {
      const event = ctx.config.events[Number(article.dataset.eventIndex)] || {};
      const stage = article.querySelector('.ceremony-art'), image = stage?.querySelector('img');
      if (!image) return;
      const fitArtwork = () => {
        if (cutouts.has(assetName(image.getAttribute('src') || image.src))) {
          stage.setAttribute('data-event-art','cutout');
          image.width = 1536; image.height = 1024;
        } else stage.removeAttribute('data-event-art');
      };
      // A failed custom upload can load the shared scene fallback later.
      // Recheck its real source so the transparent fallback also fits in full.
      image.addEventListener('load',fitArtwork);
      if (event.image && !legacy.has(assetName(event.image)) && !cutouts.has(assetName(event.image))) { fitArtwork(); return; }
      const preset = ctx.model.defaults?.events?.find(item => item.id === event.id);
      const scene = ctx.model.sceneAssets[event.scene] || ctx.model.sceneAssets.garden;
      const source = event.image && cutouts.has(assetName(event.image)) ? event.image : preset?.image || scene?.image;
      if (!cutouts.has(assetName(source))) return;
      // Upgrade only template-owned defaults at render time. Saved drafts and
      // custom uploads retain their exact data, even after events are reordered.
      image.src = source;
      image.alt = event.imageAlt || preset?.imageAlt || scene?.alt || event.name || '';
      fitArtwork();
    });
  }
  function bindSceneFilms() {
    if (!window.EverafterSceneVideo) return;
    const absolute = value => { try { return new URL(value, document.baseURI).href; } catch (_) { return ''; } };
    const matches = (image, expected) => Boolean(image && absolute(image.getAttribute('src')) === absolute(expected));
    const scenes = [], hero = document.querySelector('.hero-scene');
    if (hero && matches(hero.querySelector('img'), ctx.model.assets + 'ring-ceremony.webp')) scenes.push({target:hero,src:ctx.model.assets+'ring-ceremony.mp4',poster:ctx.model.assets+'ring-ceremony.webp',loop:true,restartOnEnter:false,waitForReveal:true,previewMotion:true});
    // Ceremony artwork is transparent. The retired opaque garden/evening
    // films must not cover these cutouts or any guest-supplied photograph.
    ambience=window.EverafterSceneVideo.init(ctx,{scenes});
  }
  window.EverafterGuest.init({model:window.AmethystModel,onReady(context){
    ctx=context;
    if (ctx.cardPreview) {
      fitNames(); document.fonts?.ready.then(fitNames); bindSceneFilms();
      window.addEventListener('resize',fitNames,{passive:true});
      return;
    }
    door=window.AmethystDoor.init(ctx);book=window.AmethystBook.init(ctx);
    fitNames();document.fonts?.ready.then(fitNames);
    refreshEventArtwork();bindSceneFilms();buildRoyalWorld();attendants=window.AmethystAttendants?.init(ctx);buildButterflies();revealChapters();
    album=window.AmethystAlbum?.init(ctx);
    window.addEventListener('invitation:revealed',revealHero);
    window.addEventListener('invitation:replay',()=>{
      effects.forEach(control=>control.stop());effects.clear();book.reset();door.reset();syncFields();
    });
    window.addEventListener('resize',()=>{
      if(resizeFrame)return;
      resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;fitNames();fields.forEach(field=>{const duration=field.duration||14;const phase=field.flight&&Number.isFinite(field.flight.time)?field.flight.time%duration/duration:0;makeFlight(field,phase);});syncFields();});
    },{passive:true});
    document.addEventListener('visibilitychange',syncFields);
    window.addEventListener('pagehide',()=>{suspended=true;effects.forEach(control=>control.pause());syncFields();});
    window.addEventListener('pageshow',()=>{suspended=false;syncFields();});
    ctx.reduced.addEventListener('change',()=>{
      if(ctx.reduced.matches){effects.forEach(control=>control.stop());effects.clear();document.querySelectorAll('.hero-copy *,.hero-next,.ceremony-art,.story-photo-wrap,.memory,.arrival-art,.reply-art').forEach(node=>['opacity','transform','clip-path'].forEach(key=>node.style.removeProperty(key)));}
      syncFields();
    });
  }}).catch(()=>{});
})();
