/* The lotus and ceremony films play in their own time; scroll selects a scene. */
(function (root) {
  'use strict';
  let current;
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const LOTUS_DURATION = 6800;
  const types = { mehendi:'mehendi', garden:'mehendi', haldi:'haldi', evening:'sangeet', sangeet:'sangeet', vows:'wedding', wedding:'wedding', reception:'reception', vidaai:'vidaai' };

  function init(ctx) {
    current?.destroy();
    const $ = id => document.getElementById(id), page = $('invitation-page');
    if (page?.dataset.rituals !== 'lotus-v38') return { nodes:[], sync() {}, reset() {}, destroy() {} };
    const gate = $('gate'), menu = $('nav-menu'), home=$('home'), invitation = $('invitation'), events = $('events'), list = $('events-list');
    const cinematicEvents=Boolean(root.NeelanganRitualFilms?.create);
    const reduced = ctx.reduced || root.matchMedia('(prefers-reduced-motion: reduce)');
    const restores = [], added = [], articles = [], records = [];
    let destroyed = false, frame = 0, frameTime = null, allowed = false;
    // Capture one mobile scene height so browser chrome cannot shorten the
    // document during a swipe; visualViewport is used only for exposure.
    const layoutProbe = document.createElement('div');
    layoutProbe.className = 'ritual-layout-viewport'; layoutProbe.setAttribute('aria-hidden', 'true');
    page.append(layoutProbe); added.push(layoutProbe);
    const coarsePointer = root.matchMedia?.('(pointer: coarse)');
    let sceneHeight = 0, sceneWidth = 0, sceneOrientation;
    property(page, '--neel-scene-vh');
    attribute(page, 'data-neel-compact-lotus');

    function attribute(node, key) {
      const value = node.getAttribute(key);
      restores.push(() => value === null ? node.removeAttribute(key) : node.setAttribute(key, value));
    }
    function property(node, key) {
      const value = node.style.getPropertyValue?.(key) || node.style[key] || '';
      restores.push(() => value ? node.style.setProperty(key, value) : node.style.removeProperty(key));
    }
    function attributes(node, keys) { keys.forEach(key => attribute(node, key)); }
    function changedAttribute(node, key, value) { if (node.getAttribute(key) !== String(value)) node.setAttribute(key, value); }
    function changedProperty(node, key, value) { if (node.style.getPropertyValue(key) !== String(value)) node.style.setProperty(key, value); }
    function record(section, host, kind, copy) {
      if (!section) return null;
      attributes(section, ['data-ritual-state','data-ritual-renderer','data-ritual-progress','data-ritual-event-progress','data-ritual-type','data-ritual-reading','data-lotus-effects','data-lotus-playback','data-lotus-arrival']);
      ['--ritual-progress','--ritual-reveal','--ritual-event-progress','--lotus-light','--lotus-release','--lotus-emerge','--lotus-origin-x','--lotus-origin-y','--lotus-rise','--lotus-foil-shift','--lotus-entry-alpha','--lotus-entry-shift','--lotus-beam-height'].forEach(key => property(section, key));
      if (copy) { property(copy, 'opacity'); property(copy, 'transform'); property(copy, 'transform-origin'); }
      if (host && kind === 'events') property(host, 'opacity');
      const value = { section, host, kind, copy, controller:null, loading:false, failed:false, readingStatic:false, measure:true, measuredWidth:0, measuredHeight:0, progress:0, elapsed:0, started:false, playVisible:false, target:0, local:0, type:kind, near:false, visible:false, width:0, height:0 };
      value.waves = copy ? ['.letter-blessing','.letter-request','.family-person','.letter-ampersand','.letter-occasion']
        .flatMap(selector=>Array.from(copy.querySelectorAll(selector))) : [];
      value.waves.forEach(node=>['--lotus-wave-x','--lotus-wave-y','--lotus-wave-turn','--lotus-wave-opacity'].forEach(key=>property(node,key)));
      // Paint the original glyphs with light. The bound text nodes and their
      // natural line wrapping remain intact for editing and assistive tools.
      value.ink=[];
      if(copy) {
        const ink=(node,delay,reverse=false)=>{
          attributes(node,['data-lotus-ink','data-lotus-ink-reverse']);
          ['--lotus-ink-opacity'].forEach(key=>property(node,key));
          node.setAttribute('data-lotus-ink-reverse',String(reverse));
          value.ink.push({node,delay,name:node.classList.contains('letter-name')});
        };
        ['.letter-blessing','.letter-request','.letter-name','.letter-ampersand','.letter-date','.letter-venue'].forEach((selector,group)=>{
          copy.querySelectorAll(selector).forEach((node,index)=>ink(node,[.04,.12,0,.16,.30,.38][group]+index*.045,selector==='.letter-name'&&index===0));
        });
        copy.querySelectorAll('.letter-parents').forEach((parents,index)=>{
          parents.querySelectorAll('span').forEach(node=>ink(node,.20+index*.045));
          parents.querySelectorAll('p').forEach(node=>ink(node,.25+index*.045));
        });
      }
      records.push(value); return value;
    }
    const lotus = record(invitation, invitation?.querySelector('.ritual-canvas'), 'invitation', invitation?.querySelector('.lotus-invitation'));
    if(home&&lotus){attribute(page,'data-lotus-bridge');property(page,'--lotus-bridge');page.setAttribute('data-lotus-bridge','true');}
    if(lotus){
      lotus.section.setAttribute('data-lotus-arrival','arrived');
      lotus.section.style.setProperty('--lotus-entry-alpha','1');
      lotus.section.style.setProperty('--lotus-entry-shift','0px');
    }
    if (lotus?.host?.parentElement) {
      const radiance = document.createElement('div'); radiance.className = 'lotus-radiance'; radiance.setAttribute('aria-hidden','true');
      ['lotus-light-column','lotus-core-glow','lotus-heart-glint','lotus-ripple'].forEach(name => { const node=document.createElement('span'); node.className=name; radiance.append(node); });
      for (let index=0;index<12;index++) {
        const mote=document.createElement('span'); mote.className='lotus-light-mote';
        mote.style.setProperty('--mote-index',index);
        mote.style.setProperty('--mote-drift',(((index*47)%137)-68)+'px');
        mote.style.setProperty('--mote-height',(66+(index*37)%94)+'px');
        mote.style.setProperty('--mote-duration',(4.2+(index*7)%19/10).toFixed(1)+'s');
        mote.style.setProperty('--mote-delay',(-index*.61).toFixed(2)+'s');
        radiance.append(mote);
      }
      lotus.host.parentElement.append(radiance); added.push(radiance);
      lotus.leaves=root.NeelanganLotusLeaves?.create(lotus.host.parentElement);
      lotus.glyphs=root.NeelanganLotusGlyphs?.create(lotus.host.parentElement);
    }
    let atmosphere;
    if (events && list) {
      if(cinematicEvents){attribute(events,'data-event-cinema');events.setAttribute('data-event-cinema','film-v57');}
      const originals = Array.from(list.querySelectorAll('.ceremony'));
      if (originals.length) {
        const stage = document.createElement('div'); stage.className = 'ritual-events-stage'; stage.setAttribute('aria-hidden', 'true');
        atmosphere = document.createElement('div'); atmosphere.className = 'ritual-event-atmosphere';
        const canvas = document.createElement('div'); canvas.className = 'ritual-canvas';
        const steps = document.createElement('div'); steps.className = 'ritual-event-steps';
        stage.append(atmosphere); stage.append(canvas);
        list.insertBefore(stage, list.firstChild); list.append(steps);
        originals.forEach((article, position) => {
          const parent = article.parentNode || article.parentElement, next = article.nextSibling;
          restores.push(() => parent.insertBefore(article, next?.parentNode === parent || next?.parentElement === parent ? next : null));
          attributes(article, ['data-ritual-type','data-ritual-active','data-ritual-progress','data-film-reading','data-film-caption-visible']);
          ['--ritual-progress','--ritual-copy-rise','--ritual-copy-opacity','--film-copy-top'].forEach(key => property(article, key));
          const configuredIndex = Number(article.dataset.eventIndex);
          const index = Number.isInteger(configuredIndex) && configuredIndex >= 0 ? configuredIndex : position;
          const configured = ctx.config?.events?.[index] || {};
          const type = types[article.dataset.scene || configured.scene] || 'mehendi';
          article.setAttribute('data-ritual-type', type);
          if(cinematicEvents && article.getAttribute('data-custom-art') !== 'true') {
            const image=article.querySelector('.ceremony-art img');
            if(image){
              attributes(image,['src','alt']);
              image.setAttribute('src','assets/cinema-v57/'+type+'-poster.webp');
              image.setAttribute('alt','');
            }
          }
          steps.append(article); articles.push({ node:article, type, copy:article.querySelector('.ceremony-copy'), key:String(index)+':'+String(position), measure:true, measuredWidth:0, measuredHeight:0 });
        });
        added.push(stage, steps);
        record(events, canvas, 'events');
      }
    }

    function exposed() {
      return allowed && !document.hidden && (!gate || gate.hidden) && (!menu || menu.hidden) && !page.hidden && !page.inert &&
        !document.body?.classList.contains('dialog-open') && !document.querySelector('dialog[open]');
    }
    function viewport() {
      const visual = root.visualViewport;
      return { top:visual?.offsetTop || 0, left:visual?.offsetLeft || 0, height:Math.max(1, visual?.height || root.innerHeight), width:Math.max(1, visual?.width || root.innerWidth) };
    }
    function layoutViewport() {
      const width = Math.max(1, root.innerWidth);
      const height = Math.max(1, Number(layoutProbe.offsetHeight) || root.innerHeight);
      const orientation = root.screen?.orientation?.type ?? root.orientation ?? null;
      // Some mobile browsers resize even svh when their toolbar changes. Once
      // shown, the scene must keep its document height through those swipes.
      // A real width/orientation change starts a new layout; desktop resizing
      // remains responsive in both dimensions.
      if (!sceneHeight || width !== sceneWidth || orientation !== sceneOrientation || !(width < 760 || coarsePointer?.matches)) {
        sceneHeight = height; sceneWidth = width; sceneOrientation = orientation;
      }
      const unit = (sceneHeight / 100).toFixed(4) + 'px';
      if (page.style.getPropertyValue('--neel-scene-vh') !== unit) page.style.setProperty('--neel-scene-vh', unit);
      const compact = String(sceneHeight <= 650);
      if (page.getAttribute('data-neel-compact-lotus') !== compact) page.setAttribute('data-neel-compact-lotus', compact);
      return { top:0, left:0, height:sceneHeight, width:sceneWidth };
    }
    function geometry(node, view, layout = view) {
      const box = node.getBoundingClientRect();
      const hidden = node.hidden || node.closest?.('[hidden]');
      const horizontal = box.width > 0 && box.right > view.left && box.left < view.left + view.width;
      return {
        box,
        present: !hidden && box.width > 0 && box.height > 0,
        near: !hidden && horizontal && box.height > 0 && box.bottom > view.top - view.height * .75 && box.top < view.top + view.height * 1.75,
        visible: !hidden && horizontal && box.height > 0 && box.bottom > view.top && box.top < view.top + view.height,
        progress: clamp((layout.top - box.top) / Math.max(1, box.height - layout.height))
      };
    }
    function playback(item) {
      if(item.kind!=='invitation')return false;
      const focused=document.activeElement&&item.copy?.contains(document.activeElement);
      const still=reduced.matches||ctx.cardPreview||item.readingStatic||item.failed||focused;
      const ready=Boolean(item.controller)&&item.controller.isReady?.()!==false;
      const running=!still&&exposed()&&item.visible&&item.playVisible&&ready&&item.progress<1;
      const state=still?'static':item.progress>=1?'complete':running?'playing':!ready?'waiting':item.started?'paused':'idle';
      if(item.section.getAttribute('data-lotus-playback')!==state)item.section.setAttribute('data-lotus-playback',state);
      return running;
    }
    function paintCopy(item, still) {
      if (!item.copy) return;
      const focused = document.activeElement && item.copy.contains(document.activeElement);
      const settled = still || item.failed || focused;
      const active=exposed() && item.visible && !settled;
      item.leaves?.setActive(active);
      item.section.setAttribute('data-lotus-effects',active && item.progress>.16 ? 'active' : 'paused');
      const reveal = settled ? 1 : smooth((item.progress - .18) / .66);
      // The title leaves before family details enter. A single crossfade
      // painted both complete text blocks over each other midway through.
      const introGone = still || item.failed || focused ? 1 : smooth((item.progress - .12) / .14);
      item.section.style.setProperty('--ritual-reveal', introGone.toFixed(4));
      const view=layoutViewport(), coreX=item.coreX ?? view.width*.5, coreY=item.coreY ?? view.height*.65;
      const copyHeight=item.copyHeight||Number(item.copy.scrollHeight)||view.height*.42;
      const copyTop=item.copyTop??view.height*.13,copyLeft=item.copyLeft??0;
      const originX=item.typeOriginX??view.width*.5,originY=item.typeOriginY??copyHeight*.38;
      const rise=coreY-copyTop-originY,across=coreX-copyLeft-originX;
      // The finished letter is still made of the flower's light. The renderer
      // supplies its actual illumination on the existing ambient bloom clock.
      const envelopeLight=smooth((item.progress-.16)/.15);
      const light=settled ? 0 : Math.min(envelopeLight,item.lightStrength??envelopeLight);
      item.section.style.setProperty('--lotus-light',light.toFixed(4));
      item.section.style.setProperty('--lotus-foil-shift',(settled?50:50+Math.sin((item.lightTime||0)*.42)*35).toFixed(2)+'%');
      item.section.style.setProperty('--lotus-release',smooth((item.progress-.20)/.40).toFixed(4));
      item.section.style.setProperty('--lotus-emerge',reveal.toFixed(4));
      item.section.style.setProperty('--lotus-origin-x',coreX.toFixed(2)+'px');
      item.section.style.setProperty('--lotus-origin-y',coreY.toFixed(2)+'px');
      item.section.style.setProperty('--lotus-beam-height',Math.max(120,coreY-copyTop+30).toFixed(2)+'px');
      item.section.style.setProperty('--lotus-rise',Math.min(view.height*.45,360).toFixed(2)+'px');
      item.copy.style.opacity = String(smooth(reveal/.12)*(settled?1:light));
      // The name row begins INSIDE the seedpod. Its anchor, not the bottom of
      // the whole letter, travels to the reading position as the light unfolds.
      const flight=smooth((reveal-.08)/.84),growth=smooth((reveal-.10)/.82);
      const envelope=reveal===0||reveal===1?0:Math.sin(Math.PI*reveal);
      const side=Math.sin(reveal*Math.PI*2)*envelope*Math.min(22,view.width*.05);
      const lift=-envelope*8,turn=-14*envelope*(1-flight),scale=.04+.96*growth;
      const tx=(1-flight)*across+side,ty=(1-flight)*rise+lift;
      item.copy.style.setProperty('transform-origin',originX.toFixed(2)+'px '+originY.toFixed(2)+'px');
      item.copy.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${scale.toFixed(5)}) rotateZ(${turn.toFixed(3)}deg)`;
      item.waves.forEach((node,index)=>{
        const phase=settled?1:smooth((reveal-index*.022)/.84);
        const wave=node.classList.contains('family-person')||phase===0||phase===1?0:Math.sin(Math.PI*phase), angle=phase*Math.PI*2-index*.55;
        node.style.setProperty('--lotus-wave-x',(Math.sin(angle)*wave*16).toFixed(2)+'px');
        node.style.setProperty('--lotus-wave-y',(Math.cos(angle)*wave*9).toFixed(2)+'px');
        node.style.setProperty('--lotus-wave-turn',(Math.sin(angle)*wave*5).toFixed(2)+'deg');
        node.style.setProperty('--lotus-wave-opacity','1');
      });
      item.ink.forEach(ink=>{
        const {node,delay}=ink;
        // Particles land in the name glyphs before the live type takes over.
        // Supporting lines unfold afterwards, with no clipped or sliced words.
        const hasParticles=Boolean(item.glyphs)&&item.glyphs.isAvailable?.()!==false;
        const start=ink.name?(hasParticles ? .65 : .28):.55+delay*.34;
        const phase=settled?1:smooth((reveal-start)/(1-start));
        if(ink.phase===phase)return;
        ink.phase=phase;
        node.setAttribute('data-lotus-ink',phase===1?'ready':'forming');
        node.style.setProperty('--lotus-ink-opacity',phase.toFixed(4));
      });
      // Keep a few points glowing in the finished glyphs: the original names
      // remain the readable surface while their gold still comes from the heart.
      const gathering=active&&reveal>0;
      item.glyphs?.setActive(gathering);
      if(gathering && item.glyphs) {
        const angle=turn*Math.PI/180,a=Math.cos(angle)*scale,b=Math.sin(angle)*scale;
        const centreX=copyLeft+originX+tx,centreY=copyTop+originY+ty;
        const targets=(item.names||[]).map(name=>({...name,
          matrix:[a,b,-b,a,centreX+a*(name.x-originX)-b*(name.y-originY),centreY+b*(name.x-originX)+a*(name.y-originY)]
        }));
        item.glyphs.setPose({progress:reveal,sourceX:coreX,sourceY:coreY,targets,time:item.lightTime||0,light});
      }
    }
    function measureCopy(item, view, still) {
      if (!item.copy) return;
      if (still) { item.measure = true; return; }
      if (!item.measure && item.measuredWidth === view.width && item.measuredHeight === view.height) return;
      // A static reading layout can have a wider letter. Measure in the same
      // animated layout every time, restore it before paint, then decide once.
      // This prevents long copy oscillating between static and pinned widths.
      const previous = item.section.getAttribute('data-ritual-state');
      if (previous === 'static' || previous === null) item.section.setAttribute('data-ritual-state', 'waiting');
      const height = Number(item.copy.offsetHeight) || Number(item.copy.scrollHeight);
      const top = Number(item.copy.offsetTop);
      item.copyHeight = height;
      item.copyTop = Number.isFinite(top) ? top : undefined;
      item.copyLeft=Number(item.copy.offsetLeft)||0;
      // offsetParent coordinates describe the authored layout even while the
      // visible letter is scaled/rotated. Never measure its transformed rect.
      const relative=node=>{
        let x=0,y=0,part=node,depth=0;
        while(part&&part!==item.copy&&depth++<24){x+=Number(part.offsetLeft)||0;y+=Number(part.offsetTop)||0;part=part.offsetParent;}
        return {x,y};
      };
      item.names=Array.from(item.copy.querySelectorAll('.letter-name')).map(node=>{
        const style=root.getComputedStyle?.(node),fontSize=parseFloat(style?.fontSize)||40;
        const box=relative(node),layoutWidth=Number(node.offsetWidth)||view.width*.38,layoutHeight=Number(node.offsetHeight)||fontSize*1.12;
        return {...box,text:node.textContent||'',layoutWidth,layoutHeight,width:layoutWidth,height:layoutHeight,
          fontSize,fontFamily:style?.fontFamily||'serif',fontWeight:style?.fontWeight||'600',fontStyle:style?.fontStyle||'normal',
          letterSpacing:parseFloat(style?.letterSpacing)||0,lineHeight:parseFloat(style?.lineHeight)||fontSize*1.12};
      });
      const measuredNames=item.names.filter(name=>name.layoutWidth>0&&name.layoutHeight>0);
      if(measuredNames.length){
        const left=Math.min(...measuredNames.map(name=>name.x)),right=Math.max(...measuredNames.map(name=>name.x+name.layoutWidth));
        const upper=Math.min(...measuredNames.map(name=>name.y)),lower=Math.max(...measuredNames.map(name=>name.y+name.layoutHeight));
        item.typeOriginX=(left+right)/2;item.typeOriginY=(upper+lower)/2;
      }
      item.glyphs?.resize();
      if (previous === 'static') item.section.setAttribute('data-ritual-state', previous);
      else if (previous === null) item.section.removeAttribute('data-ritual-state');
      if (!(height > 0)) return;
      const available = view.height * .7;
      item.readingStatic = height > available || (item.readingStatic && height > available - 24);
      item.measure = false; item.measuredWidth = view.width; item.measuredHeight = view.height;
      item.section.setAttribute('data-ritual-reading', item.readingStatic ? 'overflow' : 'fit');
    }
    function selectEvent(item, view, staticReading) {
      const layout = layoutViewport(), centre = layout.top + layout.height * .5;
      let selected = null, distance = Infinity;
      // Read every chapter before painting selection. Copy metrics only change
      // with layout, fonts or an observed edit, never with the scroll position.
      articles.forEach(article => {
        if(cinematicEvents && article.copy && (article.measure || article.measuredWidth !== layout.width || article.measuredHeight !== layout.height)){
          // Translated entrance glyphs can enlarge scrollHeight temporarily.
          // Use the resting layout box so the caption never chases its reveal.
          const height=article.copy.offsetHeight || article.copy.scrollHeight || article.copy.getBoundingClientRect().height;
          article.copyHeight=height;
          article.copyTop=Math.max(layout.height*.18,layout.height-height-110);
          article.flow=height>layout.height*.68;
          article.measure=false;article.measuredWidth=layout.width;article.measuredHeight=layout.height;
        }
        const { box, visible } = geometry(article.node, view, layout);
        const local = clamp((centre - box.top) / Math.max(1, box.height));
        const away = centre < box.top ? box.top - centre : centre > box.bottom ? centre - box.bottom : 0;
        const focused = visible && document.activeElement && article.node.contains(document.activeElement);
        article.local = local; article.rise = Math.max(0, box.top - layout.top);
        article.custom = article.node.getAttribute('data-custom-art') === 'true';
        article.box = box; article.visible = visible;
        article.eligible = !article.node.hidden && !article.node.closest?.('[hidden]');
        if (article.eligible && (focused || (!selected?.focused && away < distance))) {
          selected = { ...article, focused, visible }; distance = away;
        }
      });
      // A shared boundary must not restart two films on subpixel scroll noise.
      // Focus, hidden events and deliberate crossings still select immediately.
      const previous = cinematicEvents && articles.find(article => article.key === item.selectionKey);
      if (previous?.eligible && selected && !selected.focused && selected.node !== previous.node &&
          centre >= previous.box.top - 18 && centre <= previous.box.bottom + 18) {
        selected = { ...previous, focused:false };
      }
      const stage=cinematicEvents?item.host.getBoundingClientRect():null;
      const visibleFilm=stage?Math.max(0,Math.min(stage.bottom,view.top+view.height)-Math.max(stage.top,view.top))/Math.max(1,Math.min(stage.height,view.height)):1;
      const filmOpacity=smooth((visibleFilm-.2)/.35);
      articles.forEach(article => {
        const chosen = article.node === selected?.node;
        const opacity = staticReading || (chosen && selected.focused) ? 1 : chosen ? cinematicEvents ? filmOpacity : Math.min(smooth(article.local / .09), smooth((1 - article.local) / .12)) : 0;
        changedAttribute(article.node,'data-ritual-active',staticReading || chosen ? 'true' : 'false');
        changedProperty(article.node,'--ritual-copy-opacity',opacity.toFixed(4));
        if(cinematicEvents){
          changedAttribute(article.node,'data-film-caption-visible',chosen&&opacity>.001?'true':'false');
          if(article.copy){
            changedAttribute(article.node,'data-film-reading',article.flow?'flow':'pinned');
            changedProperty(article.node,'--film-copy-top',article.copyTop.toFixed(2)+'px');
          }
          // CSS positions the cinematic caption. Selection restores
          // its original reveal without adding a second scroll translation.
          return;
        }
        changedAttribute(article.node,'data-ritual-progress',article.local.toFixed(4));
        changedProperty(article.node,'--ritual-progress',article.local.toFixed(4));
        changedProperty(article.node,'--ritual-copy-rise',(chosen && !staticReading && !article.custom && !article.flow ? article.rise : 0).toFixed(2)+'px');
      });
      item.type = selected?.type || 'mehendi'; item.local = selected?.local || 0;
      item.custom=Boolean(selected?.custom);
      item.selectionKey=selected?.key;
      changedAttribute(item.section,'data-ritual-type',item.type);
      changedAttribute(item.section,'data-ritual-event-progress',item.local.toFixed(4));
      changedProperty(item.section,'--ritual-event-progress',item.local.toFixed(4));
      if(atmosphere)changedAttribute(atmosphere,'data-ritual-type',item.type);
      // Films keep their decoded surface through a timed dissolve; legacy
      // object renderers still use the scroll fade around each scene boundary.
      const opacity = selected?.custom ? 0 : cinematicEvents ? 1 : Math.min(smooth(item.local / .1), smooth((1 - item.local) / .1));
      if(item.host.style.opacity !== String(opacity))item.host.style.opacity=String(opacity);
    }
    function fail(item) {
      item.loading = false; item.failed = true;
      item.controller?.setActive(false); item.controller?.destroy(); item.controller = null;
      item.section.setAttribute('data-ritual-renderer', 'fallback');
      item.section.setAttribute('data-ritual-state', 'static');
      if(item.kind==='invitation'){
        if(home)changedProperty(page,'--lotus-bridge','0');
        changedAttribute(item.section,'data-lotus-arrival','arrived');
        changedProperty(item.section,'--lotus-entry-alpha','1');
      }
      if (item.kind === 'events') selectEvent(item, viewport(), true);
      playback(item);
      paintCopy(item, true);
    }
    function requestRenderer(item) {
      if (item.controller || item.loading || item.failed || !item.host) return;
      const renderer=item.kind==='events'&&cinematicEvents?root.NeelanganRitualFilms:root.NeelanganRituals3D;
      if (!renderer?.create) { fail(item); return; }
      item.loading = true; item.section.setAttribute('data-ritual-renderer', 'loading');
      let pending;
      try { pending = renderer.create(item.host, { kind:item.kind, catalogue:'garden-v53', onError:() => { if (!destroyed) fail(item); },
        onReady:() => { if(!destroyed && item.kind==='invitation')sync(); },
        onBloomAnchor:anchor => {
          if (destroyed || item.kind!=='invitation' || !Number.isFinite(anchor.y)) return;
          const stage=item.host.parentElement?.getBoundingClientRect();
          const host=item.host.getBoundingClientRect();
          item.coreX=Number.isFinite(anchor.x)?anchor.x+(host.left-(stage?.left??host.left)):undefined;
          item.coreY=anchor.y+(host.top-(stage?.top ?? host.top));
          if(Number.isFinite(anchor.lightStrength))item.lightStrength=clamp(anchor.lightStrength);
          if(Number.isFinite(anchor.time))item.lightTime=Math.max(0,anchor.time);
          paintCopy(item,reduced.matches||ctx.cardPreview||item.readingStatic);
        }
      }); }
      catch (_) { fail(item); return; }
      Promise.resolve(pending).then(controller => {
        item.loading = false;
        if (destroyed || item.failed) { controller?.destroy(); return; }
        if (!controller?.setProgress) { controller?.destroy(); throw new Error('Ritual renderer is unavailable'); }
        item.controller = controller; item.section.setAttribute('data-ritual-renderer', 'ready');
        sync();
      }).catch(() => {
        item.loading = false;
        if (destroyed) return;
        fail(item);
      });
    }
    function paintProgress(item) {
      item.section.style.setProperty('--ritual-progress', item.progress.toFixed(4));
      item.section.setAttribute('data-ritual-progress', item.progress.toFixed(4));
    }
    function cancelFrame() { if (frame) root.cancelAnimationFrame(frame); frame = 0; frameTime = null; }
    function scheduleFrame() {
      if (frame) return;
      frameTime = root.performance?.now() ?? null;
      frame = root.requestAnimationFrame(render);
    }
    function render(timestamp) {
      frame = 0;
      if (destroyed || !exposed() || reduced.matches || ctx.cardPreview) {
        frameTime = null;
        if(!destroyed)records.forEach(item=>{item.leaves?.setActive(false);item.glyphs?.setActive(false);if(item.copy)item.section.setAttribute('data-lotus-effects','paused');});
        return;
      }
      const now = Number.isFinite(timestamp) ? timestamp : (root.performance?.now() ?? 0);
      const elapsed = frameTime === null ? 0 : Math.max(0, now - frameTime);
      frameTime = now;
      let playing = false;
      records.forEach(item => {
        if (!item.near || !item.controller || item.readingStatic) return;
        if (item.section.hidden || item.section.closest?.('[hidden]')) { item.controller.setActive(false); return; }
        const bounds = item.host.getBoundingClientRect();
        const controller = item.controller;
        try {
          if (bounds.width !== item.width || bounds.height !== item.height) {
            item.width = bounds.width; item.height = bounds.height; controller.resize();
          }
          if (item.kind === 'invitation') {
            // Scroll only brings the scene into view. A visible-time clock
            // carries the flower, particles and live text through one film.
            if(playback(item)){
              item.started=true;
              item.elapsed=Math.min(LOTUS_DURATION,item.elapsed+elapsed);
              item.progress=clamp(item.elapsed/LOTUS_DURATION);
            }
            paintProgress(item); paintCopy(item, false);
            playing=playback(item)||playing;
          }
          controller.setProgress(item.kind === 'invitation' ? item.progress : item.local, item.type, item.selectionKey);
          let visible=item.visible;
          if(item.kind==='events'&&cinematicEvents){
            const view=viewport();
            const seen=Math.max(0,Math.min(bounds.bottom,view.top+view.height)-Math.max(bounds.top,view.top));
            visible=visible && seen/Math.max(1,Math.min(bounds.height,view.height))>=.5;
          }
          controller.setActive(visible&&!item.custom);
        } catch (_) { fail(item); }
      });
      if (playing) frame = root.requestAnimationFrame(render);
      else frameTime = null;
    }
    function sync(isAllowed) {
      if (destroyed) return;
      if (typeof isAllowed === 'boolean') allowed = isAllowed;
      const active = exposed(), still = reduced.matches || ctx.cardPreview, view = viewport(), layout = layoutViewport();
      if (!active || still) cancelFrame();
      records.forEach(item => {
        measureCopy(item, layout, still);
        const reading = still || item.readingStatic;
        const state = geometry(item.section, view, layout);
        Object.assign(item, { target:state.progress, near:state.near, visible:state.visible });
        if(item.kind==='invitation'){
          // Keep the original garden dissolve. CSS owns the fixed arrival
          // position, while only its alpha follows the scroll into this scene.
          // A disabled letter has a zero rectangle at the viewport origin.
          // That is not an arrival and must not fade the names out.
          const bridge=Boolean(home)&&state.present&&!reading&&!item.failed;
          const entry=bridge?smooth((1-(state.box.top-layout.top)/layout.height-.08)/.82):1;
          changedProperty(item.section,'--lotus-entry-alpha',entry.toFixed(4));
          changedAttribute(item.section,'data-lotus-arrival',entry>=.95?'arrived':'entering');
          if(home)changedProperty(page,'--lotus-bridge',bridge?entry.toFixed(4):'0');
          const stage=item.host?.parentElement?.getBoundingClientRect()||state.box;
          const seen=Math.max(0,Math.min(stage.bottom,view.top+view.height)-Math.max(stage.top,view.top));
          const fraction=seen/Math.max(1,Math.min(stage.height,view.height));
          item.playVisible=fraction>=(item.started ? .15 : .70)&&entry>=(item.started ? .15 : .95);
        } else item.progress=item.target;
        paintProgress(item);
        item.section.setAttribute('data-ritual-state', reading || item.failed ? 'static' : active && state.visible ? 'entered' : 'waiting');
        if (item.kind === 'events') selectEvent(item, view, reading || item.failed);
        if (reading) item.section.setAttribute('data-ritual-renderer', 'static');
        else if (item.failed) item.section.setAttribute('data-ritual-renderer', 'fallback');
        else if (item.controller) item.section.setAttribute('data-ritual-renderer', 'ready');
        if (active && !reading && state.near) requestRenderer(item);
        if (!active || reading || !state.visible) item.controller?.setActive(false);
        paintCopy(item, reading);
        if(item.kind==='invitation'&&!playback(item))cancelFrame();
      });
      if (active && !still && records.some(item => item.near && item.controller && !item.readingStatic)) scheduleFrame();
    }
    function reset() {
      if (destroyed) return;
      allowed = false; cancelFrame();
      if(home)changedProperty(page,'--lotus-bridge','0');
      records.forEach(item => {
        item.controller?.setActive(false); item.leaves?.setActive(false);item.glyphs?.setActive(false);
        if(item.kind==='events')item.controller?.reset?.();
        if(item.kind==='invitation'){
          item.elapsed=0;item.progress=0;item.started=false;item.lightStrength=undefined;item.lightTime=0;
          item.controller?.setProgress(0,item.type);paintProgress(item);paintCopy(item,false);
          item.section.setAttribute('data-lotus-playback','idle');
        }
        if(item.copy)item.section.setAttribute('data-lotus-effects','paused');
        item.section.setAttribute('data-ritual-state','waiting');
      });
    }
    const resize = typeof root.ResizeObserver === 'function' ? new root.ResizeObserver(entries => {
      records.forEach(item => { if (item.copy && (!entries?.length || entries.some(entry => entry.target === item.copy))) item.measure = true; });
      articles.forEach(article => { if (article.copy && (!entries?.length || entries.some(entry => entry.target === article.copy))) article.measure = true; });
      sync();
    }) : null;
    records.forEach(item => { resize?.observe(item.section); if (item.host) resize?.observe(item.host); if (item.copy) resize?.observe(item.copy); });
    resize?.observe(layoutProbe);
    if(cinematicEvents)articles.forEach(article=>{if(article.copy)resize?.observe(article.copy);});
    document.fonts?.ready.then(() => { if (!destroyed) { records.forEach(item => { item.measure = true; }); articles.forEach(article=>{article.measure=true;}); sync(); } });
    sync(false);
    current = {
      nodes:[...records.map(item => item.section), ...articles.map(item => item.node)], sync, reset,
      destroy() {
        if (destroyed) return;
        destroyed = true; cancelFrame(); resize?.disconnect();
        records.forEach(item => {item.controller?.destroy();item.leaves?.destroy();item.glyphs?.destroy();});
        restores.reverse().forEach(restore => restore()); added.forEach(node => node.remove());
      }
    };
    return current;
  }
  root.NeelanganRituals = { init };
})(window);
