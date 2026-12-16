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
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Skywish//EN', 'CALSCALE:GREGORIAN',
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

  window.renderSkywish = function (config, { enabled, builder }) {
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
    contain(note,note.clientWidth,$('skywish').clientHeight*.2);
    const span=Math.min($('skywish').clientWidth,$('skywish').clientHeight*.69);
    contain(prompt,span*.9);
    contain(wish,span*.725);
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

  window.startSkywish = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('skywish'), cover = $('opening'), cardFace = $('announcement');
    const button = $('release');
    const skip = $('skip'), sound = $('sound'), cue = $('cue');
    const replay = $('replay'), ink = $('ink');
    const greeting = ink.querySelector('[data-greeting]'), names = ink.querySelector('h1');
    const occasion = cardFace.querySelector('.occasion'), note = cardFace.querySelector('[data-note]');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const staticView = card || params.has('staticPreview');
    const opening = enabled('opening');
    const silent = builder || staticView || params.has('silentPreview') || params.has('preview');
    $('song').dataset.fullSrc = $('song').dataset.song;
    window.EverafterDemoMusic.bindInvitation({
      config, templateId:'skywish', audio:$('song'), button:sound, volume:.34, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });


    const lift=$('lift'),arch=$('arch'),invocation=$('invocation'),garden=$('garden');
    const when=$('when'),where=$('where'),details=$('details');
    const actions=details.querySelector('.actions'),seal=$('seal');
    const sky=window.createWishSky($('sky'));
    const duration=11800;
    let desired=!opening||params.has('skipIntro')||params.has('skipGate')?'open':'sealed';
    let ready=false, pending=window.earlyPress, focused=false;
    let drag=null,offset=0,side=0,origin=0,originX=0;
    let width=0,height=0,t=0,clock=0,last=null,painted=-100,raf=0;
    let onScreen=true;
    actions.hidden=$('calendar').hidden&&$('directions').hidden;
    function appear(node,v,rise=0){
      node.style.opacity=v;
      if(rise)node.style.transform=v===1?'':'translateY('+((1-v)*rise)+'px)';
    }
    function liftBy(x,y,scale=1,angle=0){
      lift.style.transform='translate3d('+x*width+'px,'+y*height+'px,0) rotate('+angle+'deg) scale('+scale+')';
    }
    function still(){
      liftBy(side,-offset,1,side*28);
      appear(invocation,1-ramp(offset,.012,.126));
      appear(cue,1-ramp(offset,.001,.062));
      $('pool').style.opacity=Math.max(0,.7-4*offset);
    }
    function compose(ms){
      // The physical lantern stays in the same shot while the arch moves past it.
      if(!cover.hidden){
        const through=ramp(ms,360,4160), fly=ramp(ms,0,3650), coast=ramp(ms,2200,6920);
        const zoom=1+1.16*through;
        arch.style.transform='scale('+zoom+')';
        appear(arch,1-ramp(ms,2370,3960));
        appear(invocation,(1-ramp(origin,.012,.126))*(1-ramp(ms,0,960)), -15);
        appear(cue,(1-ramp(origin,.001,.062))*(1-ramp(ms,0,540)),9);
        const x=originX*(1-fly)-.091*fly+.52*coast;
        const y=-origin*(1-fly)-.19*fly+.038*Math.sin(coast*Math.PI)-.25*coast;
        liftBy(x,y,(1-.69*fly)*(1-.9*coast),originX*28*(1-fly)-9*Math.sin(2*Math.PI*fly)+7*coast);
        appear(lift,1-ramp(ms,5480,6740));
        $('pool').style.opacity=Math.max(0,.7-4*origin)*(1-ramp(ms,0,1410));
        if(ms>=6800)cover.hidden=true;
      }

      // The horizon enters from below. The couple is fully opaque when
      // they enter the frame, and their portrait stays put for the lettering.
      const pan=1-ramp(ms,3120,6100);
      cardFace.style.visibility=ms<2230?'hidden':'visible';
      garden.style.transform=pan?'translate3d(0,'+pan*51+'%,0)':'';
      appear(garden,ramp(ms,2230,2800));
      appear(seal,ramp(ms,6240,7460),5);
      appear(greeting,ramp(ms,6530,7780),6);
      appear(names,ramp(ms,6840,8450),9);
      appear(occasion,ramp(ms,7650,8860),5);
      appear(when,ramp(ms,8210,9610),6);
      appear(where,ramp(ms,8940,10360),5);
      appear(note,ramp(ms,9850,11100),6);
      appear(actions,ramp(ms,10460,11610),7);
      cardFace.inert=ms<10240;
    }
    function schedule(){
      if(!raf&&ready&&onScreen&&!document.hidden&&!signal.aborted&&!reduce.matches&&!staticView&&!inline)
        raf=requestAnimationFrame(tick);
    }
    function drawSky(){
      sky.draw(clock,t);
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
      }else if(!drag&&root.dataset.scene==='sealed'&&(offset||side)){
        offset*=Math.exp(-dt/113);side*=Math.exp(-dt/113);
        if(Math.abs(side)+Math.abs(offset)<.0002)offset=side=0;
        still();
      }
      if(moving||clock-painted>=32)drawSky();
      schedule();
    }
    function settle(scene){
      const opened=scene==='open';
      root.dataset.scene=scene;
      t=opened?duration:0;
      cover.hidden=cover.inert=button.disabled=opened;
      replay.hidden=!opened||!opening;
      drag=null;offset=side=origin=originX=0;
      compose(t);
      if(!opened)still();
      fit();
      drawSky();
      if(focused)(opened?names:button).focus({preventScroll:true});
      focused=false;
      schedule();
    }
    function launch(skipMotion,keys){
      if(staticView||root.dataset.scene==='open')return;
      if(!ready){pending=skipMotion?'skip':'release';return}
      if(!skipMotion&&root.dataset.scene!=='sealed')return;
      focused=keys;
      if(skipMotion||inline||reduce.matches)return settle('open');
      origin=offset;originX=side;
      drag=null;
      root.dataset.scene='opening';
      button.disabled=true;
      t=0;
      compose(0);
      last=null;
      schedule();
    }

    // A small lift returns to the starting position. A deliberate release
    // starts the flight from the guest's actual last fingertip position.
    let ignoreClick=false;
    function onRelease(type,handler,options={}){
      for(const target of [button,cue])target.addEventListener(type,handler,{signal,...options});
    }
    onRelease('touchstart',e=>{
      if(ready&&e.cancelable&&e.touches.length===1)e.preventDefault();
    },{passive:false});
    onRelease('pointerdown',e=>{
      if(button.disabled||!ready||staticView||drag||e.button!==0||!e.isPrimary)return;
      ignoreClick=false;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:offset,side};
      e.currentTarget.setPointerCapture(e.pointerId);
    });
    function move(e){
      if(!drag||drag.id!==e.pointerId)return;
      const dy=(drag.y-e.clientY)/height;
      const dx=(e.clientX-drag.x)/width;
      offset=Math.max(-.022,Math.min(.205,drag.base+dy));
      side=Math.max(-.13,Math.min(.13,drag.side+dx*.55));
      if(!reduce.matches&&!inline)still();
      return {dy,dx};
    }
    onRelease('pointermove',move);
    onRelease('pointerup',e=>{
      const p=move(e);
      if(!p)return;
      drag=null;ignoreClick=true;
      if(p.dy>=.05||Math.hypot(p.dx*width,p.dy*height)<9)launch(false,false);
    });
    onRelease('lostpointercapture',e=>{
      if(drag?.id===e.pointerId)drag=null;
    });
    onRelease('click',e=>{
      if(!e.detail||!ignoreClick)launch(false,!e.detail);
      ignoreClick=false;
    });
    skip.addEventListener('click',e=>launch(true,!e.detail),{signal});
    replay.addEventListener('click',e=>{
      focused=!e.detail;
      settle('sealed');
    },{signal});
    function showSection(section){
      if(!section)return;
      desired=opening&&['opening','transition'].includes(section)?'sealed':'open';
      if(ready)settle(desired);
    }
    function reveal(node){
      showSection(node?.closest('#opening')?'opening':'couple');
    }
    function resize(){
      width=root.clientWidth;height=root.clientHeight;
      sky.resize(width,height);
      if(!ready)return;
      drag=null;fit();
      if(root.dataset.scene==='sealed')still();
      else compose(t);
      drawSky();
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
      else schedule();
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
