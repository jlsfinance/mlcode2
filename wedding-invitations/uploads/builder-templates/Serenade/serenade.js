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
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Serenade//EN', 'CALSCALE:GREGORIAN',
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

  window.renderSerenade = function (config, { enabled, builder }) {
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
    for(const el of [ink,names,note,prompt,wish])el.style.removeProperty('font-size');
    names.classList.remove('stacked');
    if(names.scrollWidth>ink.clientWidth*1.35)names.classList.add('stacked');
    contain(names,ink.clientWidth*.97);
    contain(ink,ink.clientWidth,ink.clientHeight);
    contain(note,note.clientWidth,$('serenade').clientHeight*.2);
    const span=Math.min($('serenade').clientWidth,$('serenade').clientHeight*.69);
    contain(prompt,span*.72);
    contain(wish,span*.68);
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

  window.startSerenade = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('serenade'), cover = $('opening'), cardFace = $('announcement');
    const button = $('play');
    const skip = $('skip'), sound = $('sound'), cue = $('cue');
    const replay = $('replay'), ink = $('ink');
    const greeting = ink.querySelector('[data-greeting]'), names = ink.querySelector('h1');
    const occasion = cardFace.querySelector('.occasion'), note = cardFace.querySelector('[data-note]');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const staticView = card || params.has('staticPreview');
    const opening = enabled('opening');
    const silent = builder || staticView || params.has('silentPreview') || params.has('preview');
    $('song').dataset.fullSrc = $('song').dataset.song;
    const music = window.EverafterDemoMusic.bindInvitation({
      config, templateId:'serenade', audio:$('song'), button:sound, volume:.52, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });



    const song=$('song'), hinge=$('hinge'), machine=$('machine'), garden=$('garden');
    const title=$('title'), label=$('label'), pin=$('pin'), mechanism=$('mechanism');
    const when=$('when'), where=$('where'), details=$('details');
    const actions=details.querySelector('.actions'), seal=$('seal');
    const air=window.serenadeBreeze($('air'));
    const duration=11600;
    let desired=!opening||params.has('skipIntro')||params.has('skipGate')?'open':'sealed';
    let ready=false, pending=window.earlyPress, focused=false;
    let drag=null, angle=0, from=0, target=0, span=0, center=0;
    let width=0,height=0,t=0,clock=0,last=null,painted=-100,raf=0;
    let onScreen=true;
    actions.hidden=$('calendar').hidden&&$('directions').hidden;

    // Keep the original score silent on an incidental touch to the case.
    // Unlock the media synchronously on the first play, including mobile Safari.
    let waitingForPlay=desired==='sealed' && !silent && !sound.hidden && config.music?.source!=='upload';
    if(waitingForPlay)music.sync({paused:true});
    sound.addEventListener('click',()=>{
      if(waitingForPlay){
        waitingForPlay=false;
        music.sync({paused:false});
      }
    },{capture:true,signal});
    function playTrack(){
      if(!waitingForPlay)return;
      sound.click();
      song.volume=0;
    }
    function appear(node,v,rise=0){
      node.style.opacity=v;
      if(rise)node.style.transform=v===1?'':'translateY('+((1-v)*rise)+'px)';
    }
    function rotate(degrees){
      // Specular reflections stay with the window, the print turns on the spindle.
      label.style.transform='rotate('+degrees+'deg)';
    }
    function compose(ms){
      if (root.hasAttribute('data-dusk') !== (ms >= 4900)) root.toggleAttribute('data-dusk', ms >= 4900);
      // Clear the bottom margin before the couple's note uses it.
      skip.hidden=ms>=9300;
      skip.style.opacity=ms>8700?'0':'';
      if(!cover.hidden){
        const raised=ramp(ms,0,290)-ramp(ms,890,1250);
        const sweep=ramp(ms,170,1010);
        const travel=ramp(ms,1350,4500);
        hinge.style.transform='rotate('+ (17*sweep+4.6*travel) +'deg) scale('+(1+raised*.024)+')';
        machine.toggleAttribute('data-zoom',ms>1650);
        // Accelerate up to playing speed, coast, then match the label's
        // horizon to the mountains as we travel into the illustration.
        const u=clamp(ms/3880);
        const turns=u<.12 ? u*u/.24 : u>.72 ? .8-(1-u)**2/.56 : u-.06;
        rotate(from+(target-from)*turns/.8);
        appear(title,1-ramp(ms,380,1520),-6);
        appear(cue,1-ramp(ms,0,650),6);
        appear(pin,1-ramp(ms,3450,3970));
        const move=ramp(ms,1560,5420);
        machine.style.transform='translate3d('+((width/2-center)*move)+'px,0,0) scale('+Math.pow(3.75,move)+')';
        if(ms>=5960)cover.hidden=true;
      }
      // A moving circular aperture replaces the pin, then sweeps past the
      // brass edge. The people are always opaque inside the aperture.
      const iris=ramp(ms,3670,5940);
      cardFace.style.visibility=iris===0?'hidden':'visible';
      const point=center+(width/2-center)*ramp(ms,1560,5420);
      const radius=iris*Math.hypot(width,height)*.51;
      cardFace.style.clipPath=iris>0&&iris<1?'circle('+radius+'px at '+point+'px 50%)':'';
      garden.style.transform=ms>3650&&ms<6420?'scale('+(1+.095*(1-ramp(ms,3800,6420)))+')':'';
      seal.style.setProperty('--trace',90*(1-ramp(ms,5730,7100)));
      appear(seal,ramp(ms,5910,7030),4);
      appear(greeting,ramp(ms,6230,7430),4);
      appear(names,ramp(ms,6560,8100),8);
      appear(occasion,ramp(ms,7440,8620),4);
      appear(when,ramp(ms,8020,9450),5);
      appear(where,ramp(ms,8960,10230),4);
      appear(note,ramp(ms,9670,10900),5);
      appear(actions,ramp(ms,10340,11510),5);
      cardFace.inert=ms<10340;
      if(ms>0 && !song.paused && !sound.hidden && (ms<1590 || song.volume<.52)){
        song.volume=.52*ramp(ms,840,1440);
      }
    }
    function schedule(){
      if(!raf&&ready&&onScreen&&!document.hidden&&!signal.aborted&&!reduce.matches&&!staticView&&!inline)
        raf=requestAnimationFrame(tick);
    }
    function draw(){
      if(!staticView&&!inline&&!reduce.matches)air.draw(clock,t,span,center);
      else air.clear();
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
      }else if(!drag&&root.dataset.scene==='sealed'&&angle){
        angle*=Math.exp(-dt/135);
        if(Math.abs(angle)<.04)angle=0;
        rotate(angle);
      }
      if(moving||clock-painted>=32)draw();
      schedule();
    }
    function settle(scene){
      const opened=scene==='open';
      root.dataset.scene=scene;
      t=opened?duration:0;
      cover.hidden=cover.inert=button.disabled=opened;
      if(!opened)measureDeck();
      replay.hidden=!opened||!opening;
      drag=null;angle=from=target=0;
      compose(t);
      fit();draw();
      if(focused)(opened?names:button).focus({preventScroll:true});
      focused=false;
      schedule();
    }
    function launch(skipMotion,keys){
      if(staticView||root.dataset.scene==='open')return;
      if(!ready){pending=skipMotion?'skip':'play';return}
      if(!skipMotion&&root.dataset.scene!=='sealed')return;
      focused=keys;
      playTrack();
      if(skipMotion||inline||reduce.matches){
        song.volume=.52;
        return settle('open');
      }
      from=angle;
      target=(Math.round(from/360)+2)*360;
      drag=null;
      root.dataset.scene='opening';
      button.disabled=true;
      t=0;
      compose(0);
      last=null;
      schedule();
    }

    // Polar movement is measured cumulatively so a finger crossing -π
    // stays attached to the same point on the disc.
    let ignoreClick=false;
    button.addEventListener('pointerdown',e=>{
      if(!ready||staticView||drag||e.button!==0||!e.isPrimary)return;
      const box=button.getBoundingClientRect();
      ignoreClick=false;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:box.left+box.width/2,cy:box.top+box.height/2,delta:0};
      drag.last=Math.atan2(e.clientY-drag.cy,e.clientX-drag.cx);
      button.setPointerCapture(e.pointerId);
    },{signal});
    function move(e){
      if(!drag||drag.id!==e.pointerId)return;
      const x=e.clientX-drag.cx,y=e.clientY-drag.cy;
      const a=Math.atan2(y,x), d=a-drag.last;
      drag.last=a;
      if(Math.hypot(x,y)<span*.055)return;
      const step=Math.atan2(Math.sin(d),Math.cos(d))*180/Math.PI;
      drag.delta+=step;
      angle+=step;
      if(!reduce.matches&&!inline)rotate(angle);
    }
    button.addEventListener('pointermove',move,{signal});
    button.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      move(e);
      const release=Math.abs(drag.delta)>18||Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<12;
      drag=null;ignoreClick=true;
      if(release)launch(false,false);
    },{signal});
    button.addEventListener('lostpointercapture',e=>{
      if(drag?.id===e.pointerId)drag=null;
    },{signal});
    button.addEventListener('click',e=>{
      if(!e.detail||!ignoreClick)launch(false,!e.detail);
      ignoreClick=false;
    },{signal});
    cue.addEventListener('click',()=>launch(false,false),{signal});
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
      showSection(node?.closest('#opening,#skip')?'opening':'couple');
    }
    function measureDeck(){
      span=mechanism.offsetWidth;
      center=width/2-.065*span;
      machine.style.transformOrigin=(machine.clientWidth/2-.065*span)+'px 50%';
    }
    function resize(){
      width=root.clientWidth;height=root.clientHeight;
      if(!cover.hidden)measureDeck();
      air.resize(width,height);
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
