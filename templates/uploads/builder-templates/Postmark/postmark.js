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
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Postmark//EN', 'CALSCALE:GREGORIAN',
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

  window.renderPostmark = function (config, { enabled, builder }) {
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
    contain(note,note.clientWidth,$('postmark').clientHeight*.2);
    const span=$('packet').clientWidth;
    if(span){
      contain(prompt,span*.6);
      contain(wish,span*.765);
      contain($('message'),span*.69,$('letter').clientHeight*.248);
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

  window.startPostmark = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('postmark'), cover = $('opening'), cardFace = $('announcement');
    const button = $('tear');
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
      config, templateId:'postmark', audio:$('song'), button:sound, volume:.52, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });

    const song=$('song'), packet=$('packet'), tape=$('tape'), peel=$('peel');
    const tab=$('tab'), curl=$('curl'), pocket=$('pocket'), rim=$('rim');
    const lining=$('lining'), letter=$('letter'), message=$('lettering'), diamond=$('diamond');
    const when=$('when'), where=$('where'), details=$('details'), beach=$('beach');
    const actions=details.querySelector('.actions'), seal=$('seal');
    const tide=window.postmarkTide($('salt'),$('portrait'));
    const duration=12000;
    let desired=!opening||params.has('skipIntro')||params.has('skipGate')?'open':'sealed';
    let ready=false, pending=window.earlyPress, focused=false;
    let drag=null, pull=0, from=0, span=0, packetHeight=0;
    let width=0,height=0,t=0,clock=0,last=null,painted=-100,raf=0;
    let onScreen=true;
    actions.hidden=$('calendar').hidden&&$('directions').hidden;
    // The exposed fibre edge stays attached to the front of the envelope.
    const fibres=Array.from({length:171},(_,i)=>(i/1.7)+'% '+(14.46+.16*Math.sin(i*17.2)+.11*Math.cos(i*42.6))+'%');
    pocket.style.clipPath='polygon('+fibres.join(',')+',100% 100%,0 100%)';

    // Neither touching the cloth nor cancelling a tear should start the music.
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

    // Half the finger travel peels the paper, the other half folds back
    // over the unbroken part. Pin the underside to the moving crease.
    function strip(p,drift=0){
      if(t<1200)letter.style.visibility=p>0?'visible':'hidden';
      const degree=-Math.min(18,43*p)-drift*13;
      tape.style.clipPath='inset(0 0 0 '+(p*100)+'%)';
      peel.style.transform='translate3d('+((p+drift*.43)*span)+'px,'+(-drift*height*.19)+'px,0) rotate('+degree+'deg)';
      const length=p*.92;
      curl.style.transform='scaleX('+length+')';
      tab.style.transform='translateX('+(length*span)+'px)';
    }
    function compose(ms){
      root.toggleAttribute('data-shore',ms>=6230);
      skip.hidden=ms>=9240;
      skip.style.opacity=ms>8690?'0':'';
      const turn=ramp(ms,4830,6560);
      const facing=turn>=.5;
      if(!cover.hidden){
        const loose=ramp(ms,960,1720);
        const lift=ramp(ms,1430,3300);
        const fall=ramp(ms,1620,3700);
        const float=ramp(ms,2970,4100);
        const angle=-4+4*ramp(ms,290,2060);
        packet.style.transform='rotate('+angle+'deg)';
        button.style.visibility=ms>=1700?'hidden':'visible';
        rim.style.transform='translate3d('+loose*span*.33+'px,'+(-loose*height*.35)+'px,0) rotate('+(loose*17)+'deg)';
        appear(rim,1-ramp(ms,1180,1680));
        if(ms<1700)strip(from+(1-from)*ramp(ms,0,1150),loose);

        // Front and back of the paper pocket move together. The rigid
        // insert is behind its front face until the lower edge has cleared.
        const drop=fall*(height/2+packetHeight*.66);
        const sleeve='translate3d('+(-fall*span*.07)+'px,'+drop+'px,0) rotate('+(-6*fall)+'deg)';
        pocket.style.transform=lining.style.transform=sleeve;
        const shown=(ms>0||pull>0)&&!facing;
        letter.style.visibility=shown?'visible':'hidden';
        letter.setAttribute('aria-hidden',String(!shown));
        if(shown){
          const raised=-packetHeight*.16*lift+packetHeight*.125*float;
          const grow=1+.082*float+.028*ramp(ms,4620,5670);
          letter.style.transform='perspective(1250px) translate3d(0,'+raised+'px,0) rotateZ('+(2.3*lift-3.5*float+1.2*turn*2)+'deg) rotateY('+(-180*turn)+'deg) scale('+grow+')';
          const inkIn=ramp(ms,2310,3510);
          message.style.opacity=inkIn;
          message.style.clipPath=inkIn>=1?'none':'inset(0 '+100*(1-inkIn)+'% 0 0)';
          message.style.setProperty('--sign',100*(1-ramp(ms,3450,4290)));
          const gleam=Math.exp(-(((ms-4020)/320)**2))+.33*Math.exp(-(((ms-4610)/145)**2));
          diamond.style.opacity=gleam;
          diamond.style.transform='scale('+(gleam+.4)+') rotate('+(ms*.041)+'deg)';
        }
        if(ms>=7300)cover.hidden=true;
      }
      // Switch faces only when the paper is edge-on. Open the crop from
      // the physical postcard size into the full portrait as it lands.
      cardFace.style.visibility=facing?'visible':'hidden';
      const full=ramp(ms,5860,7260);
      cardFace.classList.toggle('turning',facing&&full<1);
      if(facing&&full<1){
        const x=Math.max(0,(width-span*1.02)/2)*(1-full);
        const y=Math.max(0,(height-packetHeight*.966)/2)*(1-full);
        cardFace.style.setProperty('--margins',y+'px '+x+'px');
        cardFace.style.setProperty('--trim',((1-full)*span*.026)+'px');
        cardFace.style.clipPath='inset('+y+'px '+x+'px)';
        cardFace.style.transform='perspective(1250px) rotateY('+(180*(1-turn))+'deg)';
        const crop=Math.max(1-2*x/width,1-2*y/height);
        beach.style.transform='scale('+Math.max(crop,1-.14*(1-full))+')';
      }else{
        cardFace.style.transform=cardFace.style.clipPath=beach.style.transform='';
      }
      appear(seal,ramp(ms,6720,7780),5);
      appear(greeting,ramp(ms,6940,7990),5);
      appear(names,ramp(ms,7090,8450),8);
      appear(occasion,ramp(ms,7970,8990),5);
      appear(when,ramp(ms,8590,9660),5);
      appear(where,ramp(ms,9240,10320),4);
      appear(note,ramp(ms,10040,11140),5);
      appear(actions,ramp(ms,10780,11990),6);
      cardFace.inert=ms<10780;
    }
    function schedule(){
      if(!raf && ready && onScreen && !document.hidden && !signal.aborted && !reduce.matches && !staticView && !inline)
        raf=requestAnimationFrame(tick);
    }
    function draw(){
      if(!staticView&&!inline&&!reduce.matches)tide.draw(clock,t,span,pull);
      else tide.clear();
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
        if(pull<.0005)pull=0;
        strip(pull);
      }
      if(clock-painted>=32)draw();
      schedule();
    }
    function measure(){
      span=packet.offsetWidth;
      packetHeight=packet.offsetHeight;
    }
    function settle(scene){
      const opened=scene==='open';
      root.dataset.scene=scene;
      t=opened?duration:scene==='letter'?4410:0;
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
      if(!ready){pending=skipMotion?'skip':'tear';return}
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
      if(!drag||drag.id!==e.pointerId||!span)return;
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
      pull=Math.min(.59,clamp(drag.base+(dx-.07*dy)/(1.87*span)));
      if(!reduce.matches&&!inline)strip(pull);
    }
    button.addEventListener('pointermove',move,{signal});
    button.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      move(e);
      const dx=e.clientX-drag.x;
      const release=dx>=span*.32||Math.hypot(dx,e.clientY-drag.y)<10;
      drag=null;ignoreClick=true;
      if(release)launch(false,false);
      else if(reduce.matches||inline){pull=0;strip(0)}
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
      if(node?.closest('#letter')){
        desired='letter';
        if(ready)settle(desired);
      }else showSection(node?.closest('#opening,#skip')?'opening':'couple');
    }
    function resize(){
      width=root.clientWidth;height=root.clientHeight;
      if(!cover.hidden)measure();
      tide.resize(width,height);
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
