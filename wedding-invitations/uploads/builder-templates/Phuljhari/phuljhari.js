(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function displayTime(time) {
    if (!window.WeddingKeepsakeModel.validTime(time)) return '';
    const [hours, minutes] = time.split(':');
    return (Number(hours) % 12 || 12) + ':' + minutes + (Number(hours) < 12 ? ' AM' : ' PM');
  }

  const timestamp = date => date.toISOString().split('.')[0].replace(/[-:]/g, '') + 'Z';
  const escapeText = value => value.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/[,;]/g, '\\$&');

  // RFC 5545 folds at 75 UTF-8 octets. Keep each Unicode code point intact.
  function fold(line) {
    let bytes = 0, result = '';
    for (const character of line) {
      const code = character.codePointAt(0);
      const width = code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4;
      if (bytes + width > 75) {
        result += '\r\n ';
        bytes = 1;
      }
      result += character;
      bytes += width;
    }
    return result;
  }

  function calendarData(event, couple) {
    const start = window.WeddingKeepsakeModel.dateTime(event.date, event.time, couple.timezone);
    if (!start) return null;
    const requested = Number(event.durationMinutes);
    const minutes = Number.isInteger(requested) && requested > 0 && requested <= 1440 ? requested : 120;
    const end = new Date(start.getTime() + minutes * 60000);
    const names = [couple.bride, couple.groom].filter(Boolean).join(' and ');
    const title = [names, event.name].filter(Boolean).join(' - ');
    const address = [event.venue, event.address].filter(Boolean).join(', ');
    const description = [event.desc, event.dress, event.mapsLink].filter(Boolean).join('\n');
    const uid = [window.EA_PUBLIC_PROJECT?.id || names, event.id, event.date].join('-');
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Phuljhari//EN', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT', 'UID:' + escapeText(uid) + '@everafter.makebiodata.shop',
      'DTSTAMP:' + timestamp(new Date()), 'DTSTART:' + timestamp(start), 'DTEND:' + timestamp(end),
      'SUMMARY:' + escapeText(title), 'LOCATION:' + escapeText(address), 'DESCRIPTION:' + escapeText(description),
      'END:VEVENT', 'END:VCALENDAR', ''
    ];
    const body = lines.map(fold).join('\r\n');
    // Encoding via URLSearchParams also handles an incomplete surrogate during a
    // live text edit. Unlike a Blob URL this link needs no revocation on re-render.
    const encoded = new URLSearchParams([['', body]]).toString().slice(1).replace(/\+/g, '%20');
    return {
      href: 'data:text/calendar;charset=utf-8,' + encoded,
      filename: (title.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').slice(0, 64) || 'Engagement') + '.ics'
    };
  }

  function download(link, data) {
    link.hidden = !data;
    if (data) {
      link.href = data.href;
      link.download = data.filename;
    } else {
      link.removeAttribute('href');
      link.removeAttribute('download');
    }
  }

  window.renderPhuljhari = function (config, { enabled, builder }) {
    const { couple, invite, venue } = config;
    const { safeUrl, formatDay } = window.WeddingKeepsakeModel;
    const hasVenue = enabled('venue');
    const mapsLink = hasVenue && safeUrl(venue.mapsLink);
    function fill(key, text) {
      document.querySelectorAll('[data-' + key + ']').forEach(node => {
        node.textContent = text || '';
        node.hidden = !text && !builder;
      });
    }
    document.title = [couple.bride, couple.groom].filter(Boolean).join(' & ') + ' · ' + (couple.ceremony || 'Engagement');
    fill('cover-label', invite.coverLabel);
    fill('bride', couple.bride);
    fill('groom', couple.groom);
    fill('and', couple.bride && couple.groom ? '&' : '');
    fill('greeting', invite.greeting);
    fill('invite', invite.text);
    fill('ceremony', couple.ceremony);
    fill('note', invite.note);
    fill('venue', hasVenue && venue.name);
    fill('address', hasVenue && venue.address);
    fill('date', enabled('date') && formatDay(couple.date, { day:'numeric', month:'long', year:'numeric' }));
    fill('time', enabled('date') && (couple.timeWording || displayTime(couple.time)));
    $('where').hidden = !hasVenue || !(venue.name || venue.address || builder);
    $('when').hidden = !enabled('date') || !(couple.date || couple.time || couple.timeWording || builder);

    $('directions').hidden = !mapsLink;
    if (mapsLink) $('directions').href = mapsLink;
    download($('calendar'), enabled('date') && calendarData({
      id:'engagement', name:couple.ceremony, date:couple.date, time:couple.time,
      venue:hasVenue && venue.name, address:hasVenue && venue.address, mapsLink, desc:invite.note
    }, couple));
    $('replay').hidden = !enabled('opening');
  };


  const clamp = x => Math.max(0, Math.min(1, x));
  function ramp(t, a, b) {
    const x = clamp((t - a) / (b - a));
    return x*x*(3 - 2*x);
  }
  function fit(){
    const ink=$('ink'), names=ink.querySelector('h1'), note=$('details'), prompt=$('prompt'), wish=$('wish');
    function contain(el,w,h=Infinity) {
      for(let i=0;i<5;i++){
        const factor=Math.min(w/el.scrollWidth,h/el.scrollHeight);
        if(!Number.isFinite(factor)||factor>=1)break;
        el.style.fontSize=parseFloat(getComputedStyle(el).fontSize)*factor*.98+'px';
      }
    }
    for(const el of [ink,names,note,prompt,wish,$('message')])el.style.removeProperty('font-size');
    contain(names,ink.clientWidth*.97);
    contain(ink,ink.clientWidth,ink.clientHeight);
    const stage=$('phuljhari');
    const room=stage.clientHeight*(stage.clientWidth>stage.clientHeight?.355:.228);
    // The touch row stays finger-sized as the written information reflows.
    const links=note.querySelector('.actions');
    for(let i=0;i<5;i++){
      const ratio=Math.min(1,note.clientWidth/Math.max(note.scrollWidth,links.scrollWidth),
        (room-links.offsetHeight)/Math.max(1,note.scrollHeight-links.offsetHeight));
      if(ratio>=1)break;
      note.style.fontSize=Math.max(10,parseFloat(getComputedStyle(note).fontSize)*ratio*.98)+'px';
    }
    const bar=$('titles').clientWidth;
    if(bar){
      contain(wish,bar*.96);
      contain($('message'),$('wishLight').clientWidth);
      contain(prompt,$('spark').clientWidth*.79);
    }
  }
  function artwork(img) {
    if (!img.hasAttribute('src')) return;
    // An orientation change or a layer replacement can interrupt decode().
    // Wait for the actual image rather than failing the invitation on a stale decode.
    return new Promise(resolve => {
      if (img.complete) return resolve();
      const done = () => {
        img.removeEventListener('load', done);
        img.removeEventListener('error', done);
        resolve();
      };
      img.addEventListener('load', done);
      img.addEventListener('error', done);
    }).then(() => img.decode?.().catch(() => {}));
  }

  window.startPhuljhari = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('phuljhari'), cover = $('opening'), cardFace = $('announcement');
    const button = $('spark');
    const skip = $('skip'), sound = $('sound');
    const replay = $('replay'), ink = $('ink');
    const greeting = ink.querySelector('[data-greeting]'), names = ink.querySelector('h1');
    const occasion = cardFace.querySelector('.occasion'), note = cardFace.querySelector('[data-note]');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const staticView = card || params.has('staticPreview');
    const opening = enabled('opening');
    const silent = builder || staticView || params.has('silentPreview') || params.has('preview');
    $('song').dataset.fullSrc = $('song').dataset.song;
    const music = window.EverafterDemoMusic.bindInvitation({
      config, templateId:'phuljhari', audio:$('song'), button:sound, volume:.52, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });

    const song=$('song'),wand=$('wand'),court=$('twilight'),night=$('night');
    const caption=$('caption'), gesture=$('gesture'), written=$('wishLight'), message=$('message');
    const when=$('when'), where=$('where'), details=$('details'), palace=$('palace');
    const actions=details.querySelector('.actions'), seal=$('seal');
    const garden=window.phuljhariScene($('garden'),$('ripples'),$('lake'),$('court'),$('portrait'));
    const duration=13300, threshold=550;
    let desired=!opening||params.has('skipIntro')||params.has('skipGate')?'open':'sealed';
    let ready=false,pending=window.earlyPress,focused=false,press=null,ignoreClick=false;
    let width=0,height=0,t=0,clock=0,last=null,painted=-100,raf=0,onScreen=true;
    const pose={x:0,y:0,power:0,unveil:0};
    actions.hidden=$('calendar').hidden&&$('directions').hidden;
    // An unfinished gesture is silent. Respect mute through Skip and Replay.
    let waitingForPlay=desired==='sealed' && !silent && !sound.hidden && config.music?.source!=='upload';
    if(waitingForPlay)music.sync({paused:true});
    sound.addEventListener('click',()=>{
      if(waitingForPlay){
        waitingForPlay=false;
        music.sync({paused:false});
      }
    },{capture:true,signal});
    function appear(node,v,rise=0){
      node.style.opacity=v;
      if(rise)node.style.transform=v===1?'':'translateY('+((1-v)*rise)+'px)';
    }


    function measure(){
      // All positions use the same CSS-pixel space as the live spark canvas.
      // A rotation changes the projection, never the current moment of the film.
      const wide=width>height;
      pose.cx=wand.offsetLeft;
      pose.base=wand.offsetTop;
      pose.bottom=height*(wide?.697:.559);
      pose.span=Math.min(width*.82,height*(wide?.72:.426));
      pose.depth=pose.span*.87;
      written.style.top=(pose.bottom-pose.depth*.54)+'px';
      written.style.left=pose.cx+'px';
      written.style.width=pose.span*.7+'px';
      written.style.fontSize=pose.span*.146+'px';
    }
    function aim(ms,now){
      const still=inline||staticView||reduce.matches;
      const sec=still?0:now*.001;
      const lower=ramp(ms,0,680),fall=ramp(ms,4100,7060);
      const sway=1-lower;
      const dx=width*(.006*Math.sin(1.43*sec)*sway+.1*fall);
      const dy=(pose.bottom-pose.base)*lower+height*(sway*.002*Math.sin(1.16*sec)+.53*fall**2);
      pose.x=pose.cx+dx;pose.y=pose.base+dy;
      const angle=-7+1.1*Math.sin(sec*1.56)*sway+3.6*lower-9*fall;
      wand.style.transform='translate3d('+dx+'px,'+dy+'px,0) rotate('+angle+'deg)';
    }
    function compose(ms){
      const entered=ms>=7200;
      skip.hidden=ms>=10000;
      skip.style.opacity=ms>9400?'0':'';
      pose.unveil=ramp(ms,7200,9000);
      if(!cover.hidden){
        appear(gesture,1-ramp(ms,0,440));
        appear(caption,1-ramp(ms,80,910),-8);
        night.style.opacity=.24+.68*ramp(ms,0,1130)+.08*ramp(ms,5720,6950);
        const light=ramp(ms,3860,4710)*(1-ramp(ms,5790,6520));
        written.style.visibility=light>0?'visible':'hidden';
        written.style.opacity=light;
        message.style.clipPath=ms>=4740?'none':'inset(-28% '+(100-110*ramp(ms,3790,4740))+'% -28% -10%)';
        const push=ramp(ms,5780,8530);
        court.style.transform=push?'scale('+(1+.18*push)+')':'';
        if(pose.unveil===1)cover.hidden=true;
      }
      cardFace.style.visibility=entered?'visible':'hidden';
      // The front of the falling spark shower uncovers the photograph.
      // Only a narrow band blends, so the two skylines never overlap.
      if(entered&&pose.unveil<1){
        const edge=pose.unveil*112;
        cardFace.style.maskImage='linear-gradient(#000 '+(edge-12)+'%,transparent '+edge+'%)';
      }else cardFace.style.maskImage='';
      const settle=1-ramp(ms,7200,9300);
      palace.style.transform=entered&&settle?'scale('+(1+.079*settle)+')':'';
      appear(seal,ramp(ms,8810,9620),5);
      appear(greeting,ramp(ms,9130,9930),6);
      appear(names,ramp(ms,9460,10590),8);
      appear(occasion,ramp(ms,10160,10990),5);
      appear(when,ramp(ms,10520,11410),5);
      appear(where,ramp(ms,11010,11900),5);
      appear(note,ramp(ms,11560,12450),5);
      appear(actions,ramp(ms,12200,duration),5);
      cardFace.inert=ms<12200;
    }
    function schedule(){
      if(!raf && ready && onScreen && !document.hidden && !signal.aborted && !reduce.matches && !staticView && !inline)
        raf=requestAnimationFrame(tick);
    }
    function draw(){
      const still=staticView||inline||reduce.matches;
      if(!cover.hidden)aim(t,clock);
      garden.draw(clock,t,pose,still);
      painted=clock;
    }
    function tick(now){
      raf=0;
      if(signal.aborted||!onScreen||document.hidden)return;
      const dt=last===null?0:Math.min(110,Math.max(0,now-last));
      last=now;clock+=dt;
      const moving=root.dataset.scene==='opening';
      if(moving){
        t+=dt;
        if(t>=duration){settle('open');return}
        compose(t);
      }else if(press)pose.power=clamp((performance.now()-press.start)/threshold);
      if(clock-painted>=32||press||(moving&&t<9200))draw();
      schedule();
    }
    function resetPress(){
      if(press)clearTimeout(press.timer);
      press=null;pose.power=0;
    }
    function settle(scene){
      const opened=scene==='open';
      root.dataset.scene=scene;
      t=opened?duration:scene==='message'?4950:0;
      cover.hidden=cover.inert=opened;
      button.disabled=scene!=='sealed';
      if(!opened)measure();
      replay.hidden=!opened||!opening;
      resetPress();compose(t);
      fit();draw();
      if(focused)(opened?names:button).focus({preventScroll:true});
      focused=false;
      schedule();
    }
    function launch(skipMotion,keys){
      if(staticView||root.dataset.scene==='open')return;
      if(!ready){pending=skipMotion?'skip':'spark';return}
      if(!skipMotion&&root.dataset.scene!=='sealed')return;
      resetPress();
      focused=keys;
      if(waitingForPlay)sound.click()
      if(skipMotion||inline||reduce.matches)return settle('open');
      root.dataset.scene='opening';
      button.disabled=true;
      t=0;last=null;
      compose(0);
      schedule();
    }
    // Short stationary presses also open it. A swipe off the tip, an OS
    // interruption or loss of visibility cancels the long press completely.
    button.addEventListener('pointerdown',e=>{
      if(!ready||staticView||press||e.button!==0||!e.isPrimary)return;
      ignoreClick=true;
      button.setPointerCapture(e.pointerId);
      press={id:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now(),
        timer:setTimeout(()=>launch(false,false),threshold)};
    },{signal});
    const far=e=>Math.hypot(e.clientX-press.x,e.clientY-press.y)>35;
    button.addEventListener('pointermove',e=>{
      if(press?.id===e.pointerId&&far(e))resetPress();
    },{signal});
    button.addEventListener('pointerup',e=>{
      if(press?.id!==e.pointerId)return;
      if(far(e))resetPress();
      else launch(false,false);
    },{signal});
    for(const type of ['lostpointercapture','pointercancel']){
      button.addEventListener(type,e=>{if(press?.id===e.pointerId)resetPress()},{signal});
    }
    button.addEventListener('click',e=>{
      if(!e.detail||!ignoreClick)launch(false,!e.detail);
      ignoreClick=false;
    },{signal});
    skip.addEventListener('touchend',e=>{
      if(e.touches.length || e.changedTouches.length!==1)return;
      const {clientX,clientY}=e.changedTouches[0];
      if(!skip.contains(document.elementFromPoint(clientX,clientY)))return;
      if(e.cancelable)e.preventDefault();
      launch(true,false);
    },{signal,passive:false});
    skip.addEventListener('click',e=>launch(true,!e.detail),{signal});
    replay.addEventListener('click',e=>{
      focused=!e.detail;
      if(!song.paused){
        sound.click();
        music.sync({paused:true});
        song.currentTime=0;
        waitingForPlay=true;
      }
      settle('sealed');
    },{signal});
    function showSection(section){
      if(!section)return;
      desired=opening&&['opening','transition'].includes(section)?'sealed':'open';
      if(ready)settle(desired);
    }
    function reveal(node){
      if(node?.closest('#wishLight')){
        desired='message';
        if(ready)settle(desired);
      }else showSection(node?.closest('#opening,#skip')?'opening':'couple');
    }
    function resize(){
      width=root.clientWidth;height=root.clientHeight;
      if(!cover.hidden)measure();
      garden.resize(width,height);
      if(!ready)return;
      resetPress();fit();
      compose(t);
      draw();
    }
    const size=new ResizeObserver(resize);
    size.observe(root);
    function visibility(){
      last=null;
      root.toggleAttribute('data-paused',document.hidden||!onScreen);
      if(document.hidden||!onScreen){resetPress();cancelAnimationFrame(raf);raf=0}
      else schedule();
    }
    const visible=new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;visibility()});
    visible.observe(root);
    document.addEventListener('visibilitychange',visibility,{signal});
    reduce.addEventListener('change',()=>{
      if(reduce.matches&&root.dataset.scene==='opening')settle('open');
      else {draw();schedule()}
    },{signal});
    signal.addEventListener('abort',()=>{
      resetPress();size.disconnect();visible.disconnect();cancelAnimationFrame(raf);
    },{once:true});

    const art=Promise.all([...root.querySelectorAll('img')].map(artwork));
    window.EA_REQUIRE_OPENING_ARTWORK?.(art);
    const fonts=Promise.all(Array.from(document.fonts,f=>f.load().catch(()=>null)));
    const loaded=Promise.all([art,fonts]).then(()=>{
      if(signal.aborted)return;
      resize();ready=true;
      settle(desired);
      document.documentElement.removeAttribute('data-waiting');
      if(pending&&!builder&&!card)launch(pending==='skip',false);
    });
    return {ready:loaded,showSection,reveal,isInside:()=>root.dataset.scene==='open'};
  };
})();
