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
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Snowfall//EN', 'CALSCALE:GREGORIAN',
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

  window.renderSnowfall = function (config, { enabled, builder }) {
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
    names.classList.remove('stacked');
    if(names.scrollWidth>ink.clientWidth*1.6)names.classList.add('stacked');
    contain(names,ink.clientWidth*.97);
    contain(ink,ink.clientWidth,ink.clientHeight);
    contain(note,note.clientWidth,$('snowfall').clientHeight*.2);
    const bar=$('titles').clientWidth;
    if(bar){
      contain(wish,bar*.96);
      contain($('message'),bar*.99);
      contain(prompt,$('globe').clientWidth*.85);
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

  window.startSnowfall = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('snowfall'), cover = $('opening'), cardFace = $('announcement');
    const button = $('globe');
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
      config, templateId:'snowfall', audio:$('song'), button:sound, volume:.52, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });

    const song=$('song'), keepsake=$('keepsake'), terrace=$('terrace'), shadow=$('baseShadow');
    const caption=$('caption'), gesture=$('gesture'), written=$('wishLight'), message=$('message');
    const when=$('when'), where=$('where'), details=$('details'), mountains=$('mountains');
    const actions=details.querySelector('.actions'), seal=$('seal');
    const flurries=window.snowfallScene($('snow'),$('portrait'));
    const duration=12400;
    let desired=!opening||params.has('skipIntro')||params.has('skipGate')?'open':'sealed';
    let ready=false,pending=window.earlyPress,focused=false,drag=null,from=0,pull=0;
    let width=0,height=0,t=0,clock=0,last=null,painted=-100,raf=0,onScreen=true;
    const pose={x:0,y:0,span:0,angle:0,scale:1};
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
      pose.span=button.offsetWidth;
      pose.footX=button.offsetLeft;
      pose.footY=button.offsetTop;
    }

    // The rocker pivots at the downhill brass foot. The snow has its own
    // inertia, with the glass and its reflections sharing this transform.
    function rock(v,lift=0,approach=0){
      const a=Math.max(-1,Math.min(1,v))*.112, span=pose.span;
      const magnification=1+lift*.05+approach*3.48;
      const pushX=(width*.5-pose.footX)*approach;
      const pushY=(height*.5-pose.footY+.556*span)*approach;
      const x=pushX+Math.sin(a)*span*.045;
      const y=pushY+span*(magnification-1)*.556-span*(Math.abs(a)*.29+lift*.049);
      pose.x=pose.footX+x;pose.y=pose.footY+y;
      pose.angle=a;pose.scale=magnification;
      keepsake.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+a+'rad) scale('+magnification+')';
      shadow.style.transform='translateX('+(v*span*.12)+'px) scale('+(1-.15*lift)+')';
      shadow.style.opacity=(1-.65*lift)*(1-approach);
    }
    function compose(ms){
      const entered=ms>=6450;
      root.toggleAttribute('data-valley',entered);
      skip.hidden=ms>=9290;
      skip.style.opacity=ms>8750?'0':'';
      if(!cover.hidden){
        const sign=from<0?-1:1;
        const grip=ramp(ms,0,240)*(1-ramp(ms,1020,1870));
        const swing=sign*Math.sin(ms*.01055)*ramp(ms,0,190)*(1-ramp(ms,570,1940));
        const zoom=ramp(ms,4900,6600);
        const approach=zoom*zoom;
        rock((ms?from:pull)*(1-ramp(ms,0,190))+swing,grip,approach);
        terrace.style.transform='scale('+(1+zoom*.29)+')';
        appear(gesture,1-ramp(ms,0,440));
        appear(caption,1-ramp(ms,610,1420),-7);
        const light=ramp(ms,2510,3650)*(1-ramp(ms,4980,5700));
        written.style.visibility=light>0?'visible':'hidden';
        written.style.opacity=light;
        message.style.clipPath=ms>=3630?'none':'inset(-25% '+(100-108*ramp(ms,2470,3630))+'% -25% -10%)';
        written.style.setProperty('--written',100*(1-ramp(ms,3420,4160)));
        if(entered)cover.hidden=true;
      }
      cardFace.style.visibility=entered?'visible':'hidden';
      if(entered){
        const arrival=1-ramp(ms,6450,7950);
        mountains.style.transform=arrival?'scale('+(1+arrival*.115)+')':'';
      }
      appear(seal,ramp(ms,7150,8070),7);
      appear(greeting,ramp(ms,7450,8450),6);
      appear(names,ramp(ms,7850,9250),9);
      appear(occasion,ramp(ms,8810,9700),6);
      appear(when,ramp(ms,9350,10340),6);
      appear(where,ramp(ms,9910,10960),6);
      appear(note,ramp(ms,10500,11560),5);
      appear(actions,ramp(ms,11100,12390),5);
      cardFace.inert=ms<11100;
    }
    function schedule(){
      if(!raf && ready && onScreen && !document.hidden && !signal.aborted && !reduce.matches && !staticView && !inline)
        raf=requestAnimationFrame(tick);
    }
    function draw(){
      if(!staticView&&!inline&&!reduce.matches)flurries.draw(clock,t,pose);
      else flurries.clear();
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
      }else if(!drag&&root.dataset.scene==='sealed'&&pull){
        pull*=Math.exp(-dt/125);
        if(Math.abs(pull)<.0005)pull=0;
        rock(pull);
      }
      if(clock-painted>=32||drag||(moving&&(t<1900||(t>4850&&t<7700))))draw();
      schedule();
    }
    function settle(scene){
      const opened=scene==='open';
      root.dataset.scene=scene;
      t=opened?duration:scene==='message'?4200:0;
      cover.hidden=cover.inert=opened;
      button.disabled=scene!=='sealed';
      skip.hidden=opened;
      if(!opened)measure();
      replay.hidden=!opened||!opening;
      drag=null;pull=from=0;
      compose(t);
      fit();draw();
      if(focused)(opened?names:button).focus({preventScroll:true});
      focused=false;
      schedule();
    }
    function launch(skipMotion,keys){
      if(staticView||root.dataset.scene==='open')return;
      if(!ready){pending=skipMotion?'skip':'globe';return}
      if(!skipMotion&&root.dataset.scene!=='sealed')return;
      focused=keys;
      if(waitingForPlay)sound.click();
      if(skipMotion||inline||reduce.matches)return settle('open');
      from=pull;
      drag=null;
      root.dataset.scene='opening';
      button.disabled=true;
      t=0;last=null;
      compose(0);
      schedule();
    }

    let ignoreClick=false;
    button.addEventListener('pointerdown',e=>{
      if(!ready||staticView||drag||e.button!==0||!e.isPrimary)return;
      ignoreClick=false;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:pull};
      button.setPointerCapture(e.pointerId);
    },{signal});
    function move(e){
      if(!drag||drag.id!==e.pointerId||!pose.span)return;
      const dx=e.clientX-drag.x;
      pull=Math.tanh(drag.base+dx/(pose.span*.26));
      if(!reduce.matches&&!inline)rock(pull);
    }
    button.addEventListener('pointermove',move,{signal});
    button.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      move(e);
      const dx=e.clientX-drag.x;
      const release=Math.abs(dx)>=pose.span*.17||Math.hypot(dx,e.clientY-drag.y)<10;
      drag=null;ignoreClick=true;
      if(release)launch(false,false);
      else if(reduce.matches||inline){pull=0;rock(0)}
    },{signal});
    button.addEventListener('lostpointercapture',e=>{
      if(drag?.id===e.pointerId)drag=null;
    },{signal});
    button.addEventListener('click',e=>{
      if(!e.detail||!ignoreClick)launch(false,!e.detail);
      ignoreClick=false;
    },{signal});
    // After a drag, a phone can suppress the next synthetic click. Consume
    // this touch here before the calendar replaces the skip control.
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
      flurries.resize(width,height);
      if(!ready)return;
      drag=null;fit();
      compose(t);
      draw();
    }
    const size=new ResizeObserver(resize);
    size.observe(root);
    function visibility(){
      last=null;
      root.toggleAttribute('data-paused',document.hidden||!onScreen);
      if(document.hidden||!onScreen){cancelAnimationFrame(raf);raf=0}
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
      size.disconnect();visible.disconnect();cancelAnimationFrame(raf);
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
