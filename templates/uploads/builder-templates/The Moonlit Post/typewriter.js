(() => {
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const controllers=[];

  function createTypewriter(root){
    if(root.dataset.enhanced==='true')return null;
    root.dataset.enhanced='true';
    const paper=root.querySelector('[data-tw-paper]');
    const start=root.querySelector('[data-tw-start]');
    const keyboard=root.querySelector('[data-tw-keyboard]');
    const machine=root.querySelector('[data-tw-machine]');
    const machineImage=machine.querySelector('.tw-machine-art');
    function updateKeys() {
      if (machineImage.hasAttribute('data-ea-custom-image')) {
        keyboard.style.setProperty('--tw-key-image', 'url(' + JSON.stringify(machineImage.src) + ')');
      } else keyboard.style.removeProperty('--tw-key-image');
    }
    const keyArtwork = new MutationObserver(updateKeys);
    keyArtwork.observe(machineImage, { attributes: true, attributeFilter: ['src', 'data-ea-custom-image'] });
    updateKeys();
    const lines=[...root.querySelectorAll('[data-tw-line]')];
    const hint=root.parentElement.querySelector('[data-tw-instruction]');
    const status=root.querySelector('[data-tw-status]');
    if (hint) hint.dataset.copyState = 'waiting';
    function showHint(phase, originalMarkup) {
      if (!hint) return;
      hint.dataset.copyState = phase;
      hint.innerHTML = originalMarkup;
    }
    const back=root.querySelector('[data-tw-back]');
    let state='waiting', visible=false, away=false, elapsed=0, raf=0, stamp=0, next=0;
    let schedule=[], feeds=[], duration=0, typedCount=0, keyPresses=0, motionOff=false;
    let currentFeed=0, keyIndex=-1, disposed=false, paperHeight=0, lastDraw=-Infinity;
    const activeKeys=new Set();
    const keyRects=[
      [160,329,44,37],[259,329,44,37],[357,329,44,37],[455,329,44,37],[553,329,44,37],[653,329,44,37],
      [184,377,44,39],[282,377,44,39],[381,377,44,39],[480,377,44,39],[578,377,44,39],[677,377,44,39],
      [208,427,44,39],[307,427,44,39],[406,427,44,39],[505,427,44,39],[604,427,44,39],
      [208,476,44,39],[307,476,44,39],[407,476,44,39],[507,476,44,39],[607,476,44,39],
      [223,529,509,44]
    ];
    const caps=keyRects.map(([x,y,w,h],i)=>{
      const well=document.createElement('span'),cap=document.createElement('span');
      well.className='tw-key-well';cap.className='tw-key-cap';
      Object.assign(well.style,{left:`${x/9}%`,top:`${y/6.75}%`,width:`${w/9}%`,height:`${h/6.75}%`});
      Object.assign(cap.style,{backgroundSize:`${900/w*100}% ${675/h*100}%`,backgroundPosition:`${x/(900-w)*100}% ${y/(675-h)*100}%`});
      if(i===keyRects.length-1){well.style.borderRadius='7px';cap.style.borderRadius='7px';}
      well.append(cap);keyboard.append(well);return cap;
    });
    function still(){return reduced.matches||motionOff||document.body.classList.contains('motion-paused');}
    function setState(value){state=value;root.dataset.state=value;}
    function setFeed(value){currentFeed=value;root.style.setProperty('--tw-feed',`${value.toFixed(2)}px`);}
    function canRun(){return visible&&!away&&!document.hidden&&!document.body.classList.contains('story-arriving');}
    function releaseKeys(){activeKeys.forEach(animation=>animation.cancel());activeKeys.clear();keyIndex=-1;}
    function press(index){
      if(still()||!canRun())return;
      keyIndex=index;keyPresses++;
      const animation=caps[index].animate([
        {transform:'translateY(0) scaleY(1)',filter:'brightness(1)'},
        {transform:'translateY(2.4px) scaleY(.93)',filter:'brightness(.89)',offset:.3},
        {transform:'translateY(2.4px) scaleY(.93)',filter:'brightness(.89)',offset:.58},
        {transform:'translateY(0) scaleY(1)',filter:'brightness(1)'}
      ],{duration:145,easing:'ease-out'});
      activeKeys.add(animation);
      animation.finished.catch(()=>{}).finally(()=>{activeKeys.delete(animation);if(!activeKeys.size)keyIndex=-1;});
    }
    function constructTimeline(){
      if(!paper.offsetHeight)return;
      schedule=[];feeds=[];
      const lastLine=lines.at(-1);
      if(lastLine)root.style.setProperty('--tw-paper-height', Math.max(365,lastLine.offsetTop+lastLine.offsetHeight+38)+'px');
      const height=paper.offsetHeight;paperHeight=height;
      // The source image's chrome paper bar is at y=68 on its 900px-wide canvas.
      // Cache that registered line once per layout, keeping live ink above the bar.
      const printBottom=machine.offsetTop+machine.clientWidth*(68/900)-8;
      const paperTop=paper.offsetTop;
      let time=650;
      const initial=height-34;
      let from=initial;
      lines.forEach((line,index)=>{
        const text=line.querySelector('.tw-line-guide').textContent.replace(/\s+/g,' ').trim();
        line.dataset.fullText=text;
        const target=Math.max(0,printBottom-paperTop-line.offsetTop-line.offsetHeight);
        feeds.push({start:Math.max(0,time-520),end:time-100,from,to:target});from=target;
        MoonlitContent.graphemes(text).forEach((char,charIndex)=>{
          schedule.push({at:time,line:index,chars:charIndex+1,char});
          time+=char===' '?55:/[,.!?]/.test(char)?145:67+((char.charCodeAt(0)+charIndex*7)%4)*9;
        });
        time+=480;
      });
      feeds.push({start:time,end:time+1050,from,to:0});
      duration=time+1180;
      if(state==='waiting')setFeed(initial);
    }
    function applyFeed(time){
      let value=paperHeight-34;
      for(const feed of feeds){
        if(time<feed.start)break;
        value=feed.from+(feed.to-feed.from)*ease((time-feed.start)/(feed.end-feed.start));
        if(time<feed.end)break;
      }
      setFeed(value);
    }
    function finish(){
      cancelAnimationFrame(raf);raf=0;stamp=0;releaseKeys();
      elapsed=duration;next=schedule.length;
      lines.forEach(line=>{line.querySelector('.tw-ink').textContent=line.dataset.fullText||line.querySelector('.tw-line-guide').textContent;line.classList.remove('is-writing');});
      typedCount=lines.reduce((sum,line)=>sum+Array.from(line.querySelector('.tw-ink').textContent).length,0);
      setFeed(0);setState('ready');paper.disabled=false;start.disabled=true;
      paper.setAttribute('aria-label',`${lines.map(line=>line.querySelector('.tw-ink').textContent).join(' ')} Tap to turn this paper over and read my personal note.`);
      status.textContent='The note is ready. Tap the paper to turn it over and read my personal note.';
      showHint('finished','A little more, just for you.<br>Tap the paper above.');
      root.dispatchEvent(new CustomEvent('moonlit:typewriterready',{bubbles:true}));
    }
    function tick(now){
      raf=0;
      if(disposed||state!=='typing'||!canRun()){stamp=0;return;}
      if(still()){finish();return;}
      if(stamp)elapsed+=Math.min(100,now-stamp);stamp=now;
      if(now-lastDraw<32&&elapsed<duration){raf=requestAnimationFrame(tick);return;}
      lastDraw=now;
      let lastEvent=null;
      while(next<schedule.length&&schedule[next].at<=elapsed){
        const event=schedule[next++],line=lines[event.line];
        line.querySelector('.tw-ink').textContent=MoonlitContent.graphemes(line.dataset.fullText).slice(0,event.chars).join('');
        typedCount++;lastEvent=event;
      }
      if(lastEvent){
        lines.forEach((line,i)=>line.classList.toggle('is-writing',i===lastEvent.line));
        press(lastEvent.char===' '?caps.length-1:(lastEvent.char.codePointAt(0)+typedCount*3)%(caps.length-1));
      }
      applyFeed(elapsed);
      if(elapsed>=duration){finish();return;}
      raf=requestAnimationFrame(tick);
    }
    function framePaper(){
      const target=root.getBoundingClientRect().top+paper.offsetTop;
      // One deliberate action may frame an otherwise hidden paper on a short phone.
      // No scroll handler, repeated scroll correction or scroll locking is installed.
      if(target<24)window.scrollBy({top:target-24,behavior:still()?'instant':'smooth'});
    }
    function begin(){
      if(state!=='waiting')return;
      constructTimeline();framePaper();elapsed=0;next=0;typedCount=0;setState('typing');start.disabled=true;
      status.textContent='Typing your note. The page will be ready to turn over shortly.';
      showHint('typing','A few honest words.<br>One little key at a time.');
      if(still()){finish();return;}
      press(caps.length-1);stamp=0;
      if(canRun())raf=requestAnimationFrame(tick);
    }
    function flip(){
      if(state!=='ready'&&state!=='turned')return;
      const turned=state!=='turned';setState(turned?'turned':'ready');
      paper.setAttribute('aria-pressed',String(turned));
      back.setAttribute('aria-hidden',String(!turned));
      paper.setAttribute('aria-label',turned?`${back.textContent.replace(/\s+/g,' ').trim()} Tap again to return to the typed side.`:`${lines.map(line=>line.querySelector('.tw-ink').textContent).join(' ')} Tap to turn this paper over and read my personal note.`);
      status.textContent=turned?'The personal note is on the back. Tap again to turn it over.':'The typed side. Tap to read the personal note again.';
      showHint(turned?'turned':'finished',turned?'No hurry. Read it in your own time.<br>Tap the page to turn it back.':'A little more, just for you.<br>Tap the paper above.');
      if(turned&&window.MoonlitBalloonNotes){
        showHint('turning','A little heart. A few honest words.<br>You can turn the page whenever you like.');
        window.MoonlitBalloonNotes.play(back,{target:paper,kind:'letter',onComplete:()=>{
          if(state!=='turned')return;
          showHint('turned','No hurry. Read it in your own time.<br>Tap the page to turn it back.');
          status.textContent='Your personal note is ready. Tap again to turn it over.';
        }});
      }else window.MoonlitBalloonNotes?.cancel(back);
    }
    function sync(){
      if(disposed)return;
      const paused=!canRun();root.dataset.paused=String(paused);root.dataset.static=String(still());
      if(state==='typing'&&still()){finish();return;}
      if(paused){cancelAnimationFrame(raf);raf=0;stamp=0;activeKeys.forEach(animation=>animation.pause());}
      else{activeKeys.forEach(animation=>animation.play());if(state==='typing'&&!raf){stamp=0;raf=requestAnimationFrame(tick);}}
    }
    function motion(event){motionOff=typeof event?.detail?.paused==='boolean'?event.detail.paused:document.querySelector('[data-motion]')?.getAttribute('aria-pressed')==='false';sync();}
    function onHide(){away=true;sync();}function onShow(){away=false;sync();}
    function onResize(){
      const previous=duration?elapsed/duration:0;
      constructTimeline();
      if(state==='typing'){elapsed=previous*duration;applyFeed(elapsed);}
      else if(state==='ready'||state==='turned')setFeed(0);
    }
    start.addEventListener('click',begin);paper.addEventListener('click',flip);
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('moonlit:motionchange',motion);window.addEventListener('moonlit:storyready',sync);
    window.addEventListener('pagehide',onHide);window.addEventListener('pageshow',onShow);
    window.addEventListener('resize',onResize);reduced.addEventListener('change',sync);
    const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{const entry=entries[0];visible=entry.isIntersecting&&entry.intersectionRect.height>0;if(visible&&state==='waiting')constructTimeline();sync();},{threshold:0}):null;
    if(observer)observer.observe(root);else visible=true;
    motion();constructTimeline();document.fonts?.ready.then(()=>{if(!disposed)onResize();});
    return {
      start:begin,
      finish:()=>{if(state==='waiting')constructTimeline();if(state==='waiting'||state==='typing')finish();},
      getSnapshot:()=>({state,elapsed,duration,typedCount,keyPresses,keyIndex,activeKeys:activeKeys.size,pendingRAF:!!raf,feed:currentFeed,visible,paused:!canRun(),static:still(),flipped:state==='turned',paperEnabled:!paper.disabled,lines:lines.map(line=>line.querySelector('.tw-ink').textContent)}),
      destroy(){disposed=true;keyArtwork.disconnect();cancelAnimationFrame(raf);releaseKeys();window.MoonlitBalloonNotes?.cancel(back);observer?.disconnect();start.removeEventListener('click',begin);paper.removeEventListener('click',flip);document.removeEventListener('visibilitychange',sync);window.removeEventListener('moonlit:motionchange',motion);window.removeEventListener('moonlit:storyready',sync);window.removeEventListener('pagehide',onHide);window.removeEventListener('pageshow',onShow);window.removeEventListener('resize',onResize);reduced.removeEventListener('change',sync);}
    };
  }
  function initialize(){document.querySelectorAll('[data-typewriter]').forEach(root=>{const controller=createTypewriter(root);if(controller)controllers.push(controller);});}
  window.MoonlitTypewriter={initialize,getSnapshot:()=>controllers.map(controller=>controller.getSnapshot()),finish:()=>controllers.forEach(controller=>controller.finish())};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();
})();
