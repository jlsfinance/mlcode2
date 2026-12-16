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
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Morbagh//EN', 'CALSCALE:GREGORIAN',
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

  window.renderMorbagh = function (config, { enabled, builder }) {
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
    contain(note,note.clientWidth,$('morbagh').clientHeight*.2);
    const bar=$('titles').clientWidth;
    if(bar){
      contain(wish,bar*.96);
      contain($('message'),bar*.99);
      contain(prompt,$('bloom').clientWidth*.79);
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

  window.startMorbagh = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('morbagh'), cover = $('opening'), cardFace = $('announcement');
    const button = $('bloom');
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
      config, templateId:'morbagh', audio:$('song'), button:sound, volume:.52, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });

    const song=$('song'),bird=$('perch'),court=$('court'),plume=$('plume');
    const caption=$('caption'), gesture=$('gesture'), written=$('wishLight'), message=$('message');
    const when=$('when'), where=$('where'), details=$('details'), palace=$('palace');
    const actions=details.querySelector('.actions'), seal=$('seal');
    const garden=window.morbaghScene($('garden'),$('train'),plume,$('portrait'),court);
    const duration=12800;
    let desired=!opening||params.has('skipIntro')||params.has('skipGate')?'open':'sealed';
    let ready=false,pending=window.earlyPress,focused=false,drag=null,from=0,pull=0;
    let width=0,height=0,t=0,clock=0,last=null,painted=-100,raf=0,onScreen=true;
    const pose={x:0,y:0,span:0,spread:0,iris:0};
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
      pose.span=button.offsetHeight;
      pose.x=bird.offsetLeft;
      pose.y=bird.offsetTop;
      pose.size=bird.offsetHeight;
      pose.long=width>height ? .49*height : .384*height;
      // The eye on the longest upright plume becomes the optical centre.
      pose.hub=pose.y-.285*pose.size;
      pose.focus=pose.hub-.805*pose.long;
      cover.style.transformOrigin=pose.x+'px '+pose.focus+'px';
      plume.style.top=(pose.hub-pose.long)+'px';
      plume.style.left=(pose.x-pose.long*.102)+'px';
      plume.style.width=(pose.long*.204)+'px';
      plume.style.height=pose.long+'px';
    }
    function displayFan(amount){
      pose.spread=amount;
      bird.style.transform='scale('+(1-.06*amount)+')';
      court.style.transform='scale('+(1+.034*amount)+')';
    }
    function compose(ms){
      const entered=ms>=7100;
      root.toggleAttribute('data-palace',entered);
      skip.hidden=ms>=9510;
      skip.style.opacity=ms>8970?'0':'';
      const iris=ramp(ms,7100,8600);
      pose.iris=iris;
      pose.radius=0;
      if(!cover.hidden){
        const rise=ms?from+(1-from)*ramp(ms,80,3560):pull;
        displayFan(rise);
        appear(gesture,1-ramp(ms,0,460));
        appear(caption,1-ramp(ms,380,1640),-8);
        const light=ramp(ms,3430,4400)*(1-ramp(ms,5430,6060));
        written.style.visibility=light>0?'visible':'hidden';
        written.style.opacity=light;
        message.style.clipPath=ms>=4490?'none':'inset(-35% '+(100-110*ramp(ms,3410,4490))+'% -35% -10%)';
        written.style.setProperty('--written',100*(1-ramp(ms,4120,4850)));
        // The dolly follows the eye as the last plume leans towards us.
        // Hold the exact texture behind the portrait until it fills the view.
        const fly=ramp(ms,5560,7520);
        pose.fly=fly;
        const dx=(width*.5-pose.x)*fly,dy=(height*.48-pose.focus)*fly;
        pose.irisX=pose.x+dx;pose.irisY=pose.focus+dy;
        const zoom=1+fly*fly*3.8;
        cover.style.transform=fly?'translate3d('+dx+'px,'+dy+'px,0) scale('+zoom+')':'';
        plume.hidden=ms<5480;
        plume.style.opacity=ramp(ms,5480,6060);
        plume.style.transform='scale('+(1+1.95*ramp(ms,6020,7620)**2)+')';
        if(iris===1)cover.hidden=true;
      }
      cardFace.style.visibility=entered?'visible':'hidden';
      if(entered&&iris<1){
        pose.radius=Math.hypot(height*.56,width*.58)*iris;
        cardFace.style.clipPath='circle('+pose.radius+'px at '+pose.irisX+'px '+pose.irisY+'px)';
      }else cardFace.style.clipPath='';
      const settling=1-ramp(ms,7100,8700);
      palace.style.transform=entered&&settling?'scale('+(1+.14*settling)+')':'';
      appear(seal,ramp(ms,8100,8980),4);
      appear(greeting,ramp(ms,8210,9240),6);
      appear(names,ramp(ms,8430,9690),9);
      appear(occasion,ramp(ms,9290,10120),6);
      appear(when,ramp(ms,9670,10630),6);
      appear(where,ramp(ms,10160,11130),6);
      appear(note,ramp(ms,10740,11800),5);
      appear(actions,ramp(ms,11400,12790),5);
      cardFace.inert=ms<11400;
    }
    function schedule(){
      if(!raf && ready && onScreen && !document.hidden && !signal.aborted && !reduce.matches && !staticView && !inline)
        raf=requestAnimationFrame(tick);
    }
    function draw(){
      const still=staticView||inline||reduce.matches;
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
      }else if(!drag&&root.dataset.scene==='sealed'&&pull){
        pull*=Math.exp(-dt/125);
        if(Math.abs(pull)<.0005)pull=0;
        displayFan(pull);
      }
      if(clock-painted>=32||drag||(moving&&(t<3540||(t>7100&&t<8650))))draw();
      schedule();
    }
    function settle(scene){
      const opened=scene==='open';
      root.dataset.scene=scene;
      t=opened?duration:scene==='message'?4750:0;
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
      if(!ready){pending=skipMotion?'skip':'bloom';return}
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
      const distance=drag.y-e.clientY;
      pull=Math.min(.51,clamp(drag.base+distance/(pose.span*1.14)));
      if(!reduce.matches&&!inline)displayFan(pull);
    }
    button.addEventListener('pointermove',move,{signal});
    button.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      move(e);
      const dx=e.clientX-drag.x;
      const release=drag.y-e.clientY>=pose.span*.17||Math.hypot(dx,e.clientY-drag.y)<10;
      drag=null;ignoreClick=true;
      if(release)launch(false,false);
      else if(reduce.matches||inline){pull=0;displayFan(0)}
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
      garden.resize(width,height);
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
