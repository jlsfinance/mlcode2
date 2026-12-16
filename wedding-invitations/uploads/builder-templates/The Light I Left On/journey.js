/* Each chapter has its own place in the document. Scroll explores; taps open memories. */
(function(){
  'use strict';
  function initialize(){
    var body=document.body,viewport=document.querySelector('[data-viewport]'),track=document.querySelector('[data-story-track]');
    var continueButton=document.querySelector('[data-continue]'),main=document.querySelector('[data-main-content]');
    if(!body||!viewport||!continueButton||!main||!track)return;
    var canvas=document.querySelector('[data-scene]'),fallback=document.querySelector('[data-journey-fallback]');
    var moving=document.querySelector('[data-journey-moving]'),status=document.querySelector('[data-journey-status]');
    var recovery=document.querySelector('[data-journey-recovery]'),phone=document.querySelector('[data-phone-world]');
    var phoneOrigin=document.querySelector('[data-phone-origin]'),tail=document.querySelector('[data-after-phone]');
    var reader=document.querySelector('[data-memory-book]')||document.querySelector('.memory-book-reader');
    var content=window.LightPersonalization.getConfig(),albumEnabled=content.sections?.album!==false&&content.photos.length>0;
    var reduced=window.LightPersonalization.motionPreference(),shortLandscape=matchMedia('(orientation:landscape) and (max-height:500px)');
    var state='opening',elapsed=0,ambient=0,duration=7.8,frame=0,scrollFrame=0,lastTime=null,generation=0;
    var failed=false,ownsScene=false,sceneAvailable=false,leaving=false,observed=null,lastPhase='',visible=true;
    var cinematic=false,approach=0,tailOpen=false,bookSuspended=false,releaseTimer=0;
    var bridgeProgress=0,bridgeFixed=false,scrollDormant=false,scrollUpdates=0;
    var geometryDirty=true,sizeDirty=true,geometry={trackTop:0,phoneTop:0,phoneBottom:0,width:0,height:1},bookMotionKnown=false,nativeResizePending=false,geometryResized=false;
    function dataset(node,key,value){value=String(value);if(node.dataset[key]!==value)node.dataset[key]=value;}
    function style(node,key,value){if(node.style.getPropertyValue(key)!==value)node.style.setProperty(key,value);}
    function measureGeometry(){
      if(state!=='opening'&&!main.hidden&&(geometryDirty||sizeDirty)){
        // A browser-toolbar resize may leave the actual 100svh scene unchanged.
        // It needs no native redraw and no document-position reads.
        var width=viewport.clientWidth,height=Math.max(1,viewport.clientHeight);
        var changed=width!==geometry.width||height!==geometry.height;
        geometryResized=geometryResized||changed;
        if(geometryDirty||changed){
          var y=window.scrollY;
          var phoneTop=phoneOrigin.getBoundingClientRect().top+y;
          geometry={trackTop:track.getBoundingClientRect().top+y,phoneTop:phoneTop,phoneBottom:phoneTop+phoneOrigin.offsetHeight,width:width,height:height};
        }
        geometryDirty=false;sizeDirty=false;
      }
      if(window.PhoneWorld&&window.PhoneWorld.measureLayout)window.PhoneWorld.measureLayout();
    }
    function clamp(value){return Math.max(0,Math.min(1,value));}
    var originalMarkup=continueButton.innerHTML;
    var phaseCopy={lowering:'Come, sit with me.',walking:'Come, sit with me.',turning:'Come, sit with me.',sitting:'Come, sit with me.',reaching:'I kept something for you.',lifting:'I kept something for you.',reading:''};
    function hidden(){return leaving||document.hidden||!visible||(cinematic&&bridgeProgress>=1);}
    function syncBookMotion(){
      var next=state!=='opening'&&(hidden()||(cinematic&&bridgeProgress>0));
      if(bookMotionKnown&&bookSuspended===next)return;
      bookMotionKnown=true;bookSuspended=next;
      if(window.MemoryBook){if(bookSuspended)window.MemoryBook.suspendMotion();else window.MemoryBook.resumeMotion();}
    }
    function cancelRelease(){if(releaseTimer)clearTimeout(releaseTimer);releaseTimer=0;}
    function releaseResources(delayed){
      cancelRelease();
      if(state==='opening')return;
      syncBookMotion();
      function release(){releaseTimer=0;if(hidden()&&window.LightScene&&window.LightScene.suspendResources)window.LightScene.suspendResources({release:true});}
      if(delayed)releaseTimer=setTimeout(release,700);else release();
    }
    function focus(node){if(!node)return;try{node.focus({preventScroll:true});}catch(_){node.focus();}}
    function snapshot(){return{state:state,elapsed:elapsed,duration:duration,progress:Math.min(1,elapsed/duration),ambient:ambient,sceneAvailable:sceneAvailable,rendering:!!frame,paused:hidden()||reduced.matches,ready:state==='book',mainVisible:!main.hidden,visible:visible,scrollable:state!=='opening',cinematic:cinematic,approach:approach,bridgeProgress:bridgeProgress,bridgeFixed:bridgeFixed,tailOpen:tailOpen,bookSuspended:bookSuspended,scrollDormant:scrollDormant,scrollUpdates:scrollUpdates,scrollPending:!!scrollFrame};}
    function emit(name,reason){document.dispatchEvent(new CustomEvent('light-story:'+name,{detail:Object.assign(snapshot(),{reason:reason})}));}
    function setState(next){state=next;body.dataset.world=next;}
    function cancelFrame(){generation++;if(frame)cancelAnimationFrame(frame);frame=0;lastTime=null;}
    function sceneMode(){body.dataset.journeyScene=sceneAvailable?'live':'fallback';if(fallback)fallback.hidden=sceneAvailable||state==='opening';if(canvas)canvas.hidden=state!=='opening'&&!sceneAvailable;}
    function syncContinue(){
      var opening=window.LightOpening,s=opening&&opening.getState(),available=failed||s==='error'||s==='revealed';
      continueButton.hidden=state!=='opening'||!available;continueButton.disabled=state!=='opening'||!available;
      if((failed||s==='error')&&continueButton.dataset.fallback!=='true'){continueButton.textContent='Open our book';continueButton.dataset.fallback='true';}
      else if(!failed&&s!=='error'&&continueButton.dataset.fallback==='true'){continueButton.innerHTML=originalMarkup;delete continueButton.dataset.fallback;}
    }
    function openingUI(inStory){
      var controls=document.querySelector('.controls'),final=document.querySelector('[data-final]'),begin=document.querySelector('[data-begin]'),unavailable=document.querySelector('.unavailable');
      if(controls){controls.hidden=inStory;controls.inert=inStory;}
      if(final){final.inert=inStory;if(inStory){final.hidden=true;final.setAttribute('aria-hidden','true');}}
      if(begin){begin.inert=inStory;if(inStory)begin.hidden=true;}
      if(unavailable)unavailable.hidden=inStory;
    }
    function resetChapters(){tailOpen=false;tail.hidden=true;tail.inert=true;body.dataset.memoriesUnlocked='false';}
    function showChapters(){
      if(tailOpen)return;
      tailOpen=true;tail.hidden=false;tail.inert=false;body.dataset.memoriesUnlocked='true';
      if(window.AfterMemories&&window.AfterMemories.init)window.AfterMemories.init();
      // Every chapter belongs to the same scroll. Phone apps are optional
      // memories, never a prerequisite or a reason to move the visitor.
      emit('memories','free-scroll');
    }
    function setCinematic(){
      cinematic=albumEnabled&&sceneAvailable&&!reduced.matches&&!shortLandscape.matches&&state!=='static';
      body.dataset.cinematic=String(cinematic);
      body.dataset.bookBridge=String(cinematic);
      // Keep bound pages in positive viewport coordinates so browser
      // clipping cannot cut off their captions during departure.
      body.dataset.albumLayer=String(state!=='opening'&&state!=='static');
      // The book remains chapter one. The phone has its own table, viewport
      // and native scroll approach, without moving either chapter's DOM.
      if(phone){if(phone.parentElement!==phoneOrigin)phoneOrigin.appendChild(phone);if(window.PhoneWorld)window.PhoneWorld.setCinematic(false);}
      geometryDirty=true;
      // First layout is measured after mode classes and phone visibility settle.
      paintBridge(cinematic?bridgeProgress:0,cinematic&&bridgeProgress<1,window.scrollY);
    }
    function exposeMain(){
      main.hidden=false;setCinematic();
      if(window.PhoneWorld){
        window.PhoneWorld.configure(window.LightPersonalization.getConfig());
        window.PhoneWorld.open();
      }
      showChapters();measureGeometry();
      // The phone's document position exists only after its chapter opens.
      // Place it below the room before this click can paint a seating frame.
      paintBridge(bridgeProgress,cinematic&&window.scrollY<geometry.phoneTop,window.scrollY);
      requestScroll();
    }
    function render(){
      if(!sceneAvailable||hidden())return false;
      // Measure the unchanged native pose before applying the common CSS
      // departure again. This also restores hands correctly after a resize.
      viewport.dataset.bridgeRendering='true';
      try{window.LightScene.renderStory(Math.min(1,elapsed/duration),ambient);
        if(state==='book'&&window.MemoryBook&&window.LightScene.renderBookHands){var pose=window.MemoryBook.getSnapshot().gesture;if(pose&&pose.active)window.LightScene.renderBookHands(Object.assign({},pose,{visible:true}));}
        var s=window.LightScene.getSnapshot(),phase=s.storyPhase||s.phase;
        if(phase&&phase!==lastPhase){lastPhase=phase;var copy=Object.prototype.hasOwnProperty.call(phaseCopy,phase)?phaseCopy[phase]:'Come, sit with me.';if(status&&status.textContent!==copy)status.textContent=copy;}return true;
      }catch(_){failed=true;sceneAvailable=false;sceneMode();setCinematic();return false;}
      finally{delete viewport.dataset.bridgeRendering;}
    }
    function openReader(useNativeRect){
      if(!albumEnabled)return false;
      if(!window.MemoryBook||typeof window.MemoryBook.open!=='function'){recovery.hidden=false;return false;}
      var coverURL=null,rect=null;
      if(sceneAvailable){try{coverURL=window.LightScene.getBookCover();if(useNativeRect)rect=window.LightScene.getSnapshot().bookRect;}catch(_){}}
      window.MemoryBook.configure({onGesture:function(pose){
        if(!sceneAvailable||!window.LightScene||!window.LightScene.renderBookHands||bookSuspended||hidden())return;
        try{window.LightScene.renderBookHands(pose);}catch(_){/* The readable album survives a decorative hand-pass failure. */}
      }});
      try{window.MemoryBook.open({coverURL:coverURL,rect:rect});bookMotionKnown=false;return true;}catch(_){recovery.hidden=false;return false;}
    }
    function paintBridge(progress,fixed,scrollY){
      bridgeProgress=progress;approach=progress;bridgeFixed=fixed;
      // The assembled room softly recedes without moving its 3D pages outside
      // their viewport. The opaque table follows the real document scroll;
      // no opposing book motion, scene zoom or native redraw is needed.
      var fade=cinematic?clamp((progress-.08)/.62):0;
      style(viewport,'--book-opacity',(1-fade*fade*(3-2*fade)).toFixed(5));
      dataset(body,'bridgeActive',cinematic&&progress>0);
      dataset(body,'bookAway',cinematic&&progress>=1);
      if(reader&&reader.inert!==(cinematic&&progress>0))reader.inert=cinematic&&progress>0;
      if(window.PhoneWorld&&window.PhoneWorld.setBridge)window.PhoneWorld.setBridge({enabled:cinematic,progress:progress,fixed:fixed,offset:fixed?Math.max(0,geometry.phoneTop-scrollY):0,scrollY:scrollY});
    }
    function updateScroll(){
      if(state==='opening'||state==='static')return;
      scrollUpdates++;
      measureGeometry();
      var scrollY=window.scrollY,distance=Math.max(0,scrollY-geometry.trackTop);
      // A visitor may scroll on immediately, even while the sofa approach runs.
      if(state==='seating'&&distance>2)settle('scroll-to-next-chapter');
      if(cinematic&&state==='seating'){
        // A viewport resize can change the table's pixel offset mid-journey.
        // Keep it in its own document slot while the sofa sequence plays.
        paintBridge(0,scrollY<geometry.phoneTop,scrollY);
        return;
      }
      if(!cinematic||state!=='book'){
        // The ordinary phone owns its own scroll updates. Once it is past,
        // reduced-motion and short-landscape reading can rest here too.
        scrollDormant=state==='book'&&scrollY>=geometry.phoneBottom+64;
        return;
      }
      var next=clamp(distance/Math.max(1,geometry.phoneTop-geometry.trackTop));
      var wasAway=bridgeProgress>=1;
      paintBridge(next,scrollY<geometry.phoneTop,scrollY);
      // Send the phone its final offscreen pose, then leave later chapters
      // alone. Reverse scrolling re-enters this cached range without polling.
      scrollDormant=scrollY>=geometry.phoneBottom+64;
      syncBookMotion();
      if(next>=1){if(!wasAway)releaseResources(true);}
      else{
        cancelRelease();
        if(wasAway&&sceneAvailable&&!hidden()){
          var native=window.LightScene.getSnapshot();
          if(native.performance&&native.performance.resourcesReleased)render();
        }
      }
    }
    function requestScroll(){
      if(scrollFrame||document.hidden||leaving||state==='opening'||state==='static')return;
      if(scrollDormant&&!geometryDirty&&!sizeDirty&&window.scrollY>=geometry.phoneBottom+64)return;
      scrollFrame=requestAnimationFrame(function(){
        scrollFrame=0;updateScroll();
        if(nativeResizePending){
          nativeResizePending=false;
          if(geometryResized&&state==='book'&&sceneAvailable&&!hidden())render();
        }
        geometryResized=false;
      });
    }
    function cancelScroll(){if(scrollFrame)cancelAnimationFrame(scrollFrame);scrollFrame=0;}
    function resumeVisible(){
      // Track intersection can return while the table still fully covers the
      // album. Keep its pending release instead of waking an invisible scene.
      if(hidden()){releaseResources(!document.hidden&&!leaving);return;}
      cancelRelease();
      if(state==='seating'){if(reduced.matches)settle('reduced-motion');else schedule();}
      else if(state==='book'&&sceneAvailable&&!hidden())render();
      syncBookMotion();
    }
    function settle(reason){
      if(state!=='seating')return;
      elapsed=duration;var finalRendered=render();cancelFrame();setState('book');moving.hidden=true;moving.inert=true;syncContinue();sceneMode();openReader(finalRendered);syncBookMotion();requestScroll();emit('ready',reason);
    }
    function schedule(){
      if(frame||state!=='seating'||hidden()||reduced.matches||!sceneAvailable)return;
      if(lastTime===null)lastTime=performance.now();var current=generation;
      frame=requestAnimationFrame(function(time){
        if(current!==generation)return;frame=0;if(state!=='seating'||hidden()){lastTime=null;return;}
        var delta=Math.max(0,time-lastTime)/1000;lastTime=time;elapsed=Math.min(duration,elapsed+delta);ambient+=delta;
        render();if(elapsed>=duration||!sceneAvailable)settle(sceneAvailable?'seated':'fallback');else schedule();
      });
    }
    function enter(){
      if(state!=='opening')return false;
      var opening=window.LightOpening,s=opening&&opening.getState();
      if(!failed&&s!=='revealed'&&s!=='error')return false;
      cancelFrame();elapsed=0;lastPhase='';var before=opening&&opening.getSnapshot();ambient=before?before.ambient:0;
      sceneAvailable=!failed&&!!(before&&before.ready&&window.LightScene&&window.LightScene.renderStory);
      ownsScene=sceneAvailable&&!!opening.acquireRendering('story');sceneAvailable=sceneAvailable&&ownsScene;
      duration=Number(window.LightScene&&window.LightScene.storyDuration)||7.8;
      resetChapters();setState('seating');openingUI(true);moving.hidden=false;moving.inert=false;if(status)status.textContent=phaseCopy.lowering;
      sceneMode();syncContinue();exposeMain();emit('enter','sofa');
      if(!albumEnabled){cancelFrame();setState('book');moving.hidden=true;moving.inert=true;if(window.LightScene?.suspendResources)window.LightScene.suspendResources({release:true});return true;}
      // Native scroll is available immediately, even during the sofa journey.
      if(reduced.matches||!sceneAvailable)settle(reduced.matches?'reduced-motion':'fallback');else{render();schedule();}return true;
    }
    function toPhone(){if(state==='opening')return false;if(phone)phone.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});return!!phone;}
    function returnToBook(){if(state==='opening')return false;track.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});return true;}
    function replay(){
      if(state==='opening')return false;cancelRelease();cancelFrame();cancelScroll();scrollDormant=false;if(window.MemoryBook)window.MemoryBook.close();if(window.PhoneWorld)window.PhoneWorld.close();
      if(window.AfterMemories&&window.AfterMemories.replay)window.AfterMemories.replay();
      if(ownsScene&&window.LightOpening)window.LightOpening.releaseRendering('story',{ambient:ambient,resume:false});
      ownsScene=false;elapsed=0;recovery.hidden=true;moving.hidden=true;moving.inert=true;main.hidden=true;resetChapters();
      cinematic=false;body.dataset.cinematic='false';body.dataset.albumLayer='false';body.dataset.bookBridge='false';bookSuspended=false;bookMotionKnown=false;geometryDirty=true;paintBridge(0,false,0);
      if(phone){phoneOrigin.appendChild(phone);if(window.PhoneWorld)window.PhoneWorld.setCinematic(false);}
      setState('opening');openingUI(false);sceneMode();window.scrollTo({top:0,left:0,behavior:'instant'});
      var reset=window.LightOpening&&window.LightOpening.replay();syncContinue();if(!reset)focus(continueButton);emit('exit','replay');return true;
    }
    function showStatic(){
      cancelFrame();if(window.MemoryBook)window.MemoryBook.close();recovery.hidden=true;moving.hidden=true;setState('static');sceneAvailable=false;openingUI(true);sceneMode();exposeMain();
      var header=document.querySelector('[data-static-journey] h1');if(header&&!window.LightPersonalization.isStaticPreview){header.tabIndex=-1;focus(header);}window.scrollTo(0,0);
    }
    function fail(){failed=true;if(state==='opening'){if(!window.LightOpening)body.dataset.state='error';syncContinue();}else{sceneAvailable=false;cancelFrame();sceneMode();setCinematic();if(state==='seating')settle('fallback');}}
    function observe(){var s=window.LightScene;if(s&&s.ready&&observed!==s){observed=s;Promise.resolve(s.ready).catch(fail);}}
    window.LightStory={enter:enter,replay:replay,showStatic:showStatic,settlePreview:function(){settle('builder-preview');},toPhone:toPhone,returnToBook:returnToBook,getSnapshot:snapshot};
    setState('opening');body.dataset.reducedMotion=String(reduced.matches);body.dataset.cinematic='false';body.dataset.albumLayer='false';main.hidden=true;moving.hidden=true;moving.inert=true;resetChapters();syncContinue();observe();
    continueButton.addEventListener('click',enter);
    document.addEventListener('phone-world:layout',function(){geometryDirty=true;requestScroll();});
    document.querySelector('[data-recovery-read]').addEventListener('click',showStatic);
    var staticReplay=document.querySelector('[data-static-replay]');if(staticReplay)staticReplay.addEventListener('click',replay);
    document.addEventListener('light-opening:complete',syncContinue);document.addEventListener('light-opening:start',syncContinue);document.addEventListener('light-opening:reset',syncContinue);
    document.addEventListener('light-opening:ready',function(){observe();syncContinue();});document.addEventListener('light-opening:error',fail);
    window.addEventListener('error',function(event){if(event.target&&event.target.tagName==='SCRIPT'&&/scene-engine\.js/.test(event.target.src||''))fail();},true);
    function loaded(){observe();if(!window.LightScene&&!window.LightOpening&&!window.LightSceneLoading)fail();else syncContinue();}
    if(document.readyState==='complete')loaded();else window.addEventListener('load',loaded,{once:true});
    // The document slot controls visibility of the departing album and
    // releases its native resources once it has left the viewport.
    if('IntersectionObserver'in window)new IntersectionObserver(function(entries){visible=entries[0].isIntersecting&&entries[0].intersectionRatio>.0001;body.dataset.sceneVisible=String(visible);if(!visible){cancelFrame();releaseResources(true);}else resumeVisible();},{threshold:[0,.0001]}).observe(track);
    document.addEventListener('visibilitychange',function(){body.dataset.pageHidden=String(document.hidden);if(document.hidden){cancelScroll();cancelFrame();releaseResources(false);}else{requestScroll();resumeVisible();}});
    window.addEventListener('pagehide',function(){leaving=true;cancelScroll();cancelFrame();releaseResources(false);});window.addEventListener('pageshow',function(){leaving=false;geometryDirty=true;requestScroll();resumeVisible();});
    window.addEventListener('scroll',requestScroll,{passive:true});
    // Restore the album's native background once after a real layout resize.
    // Scrolling the independent phone never redraws the room.
    function resized(){sizeDirty=true;nativeResizePending=true;requestScroll();}
    window.addEventListener('resize',resized,{passive:true});
    if('ResizeObserver'in window)new ResizeObserver(resized).observe(viewport);
    function motionChange(){body.dataset.reducedMotion=String(reduced.matches);cancelFrame();if(state!=='opening'){setCinematic();if(state==='seating'){if(reduced.matches)settle('reduced-motion');else schedule();}else{render();requestScroll();}}}
    [reduced,shortLandscape].forEach(function(mq){if(mq.addEventListener)mq.addEventListener('change',motionChange);else mq.addListener(motionChange);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();
}());
