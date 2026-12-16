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
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Rosewater//EN', 'CALSCALE:GREGORIAN',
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

  window.renderRosewater = function (config, { enabled, builder }) {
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
    // Keep one editable date. Separating its parts allows the day to lead.
    const date = $('when').querySelector('[data-date]');
    const parts = date.textContent.split(' ');
    if (parts.length === 3) {
      date.replaceChildren();
      parts.forEach((value, index) => {
        const part = document.createElement('span');
        part.className = ['day','month','year'][index];
        part.textContent = value;
        if (index) date.append(' ');
        date.append(part);
      });
    }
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
    const ink=$('ink'),names=ink.querySelector('h1'),info=$('inscription'),details=$('details');
    const label=$('brush-label'),prompt=$('prompt');
    function contain(node,maxWidth,maxHeight=Infinity) {
      for (let i=0;i<5;i++){
        const f=Math.min(maxWidth/node.scrollWidth,maxHeight/node.scrollHeight);
        if(!Number.isFinite(f)||f>=1)break;
        node.style.fontSize=parseFloat(getComputedStyle(node).fontSize)*f*.98+'px';
      }
    }
    for (const el of [ink,names,info,details,label,prompt])el.style.removeProperty('font-size');
    names.classList.remove('stacked');
    if(names.scrollWidth>ink.clientWidth*1.34) names.classList.add('stacked');
    contain(names,ink.clientWidth);
    for(const el of [ink,info,details])contain(el,el.clientWidth,el.clientHeight);
    contain(label,$('wipe').clientWidth*.9);
    contain(prompt,$('spritz').clientWidth*.9);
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

  window.startRosewater = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('rosewater'), cover = $('opening'), cardFace = $('announcement');
    const button = $('spritz'), wipe = $('wipe'), portrait = $('portrait');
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
      config, templateId:'rosewater', audio:$('song'), button:sound, volume:.27, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });


    const room=$('room'), bulb=room.querySelector('.bulb'), silk=room.querySelector('.silk');
    const letter=$('letter'),heading=ink.querySelector('[data-cover-label]');
    const inscription=$('inscription'),when=$('when'),where=$('where'),details=$('details');
    const day=when.querySelector('.day'),month=when.querySelector('.month'),year=when.querySelector('.year');
    const ring=when.querySelector('.ring'),circles=ring.querySelectorAll('circle');
    const actions=details.querySelector('.actions'),time=when.querySelector('[data-time]');
    const address=where.querySelector('[data-address]'),directions=$('directions');
    const dew=$('dew'),silver=$('silver');
    const hasDate=!when.hidden, inside=!opening||params.has('skipIntro')||params.has('skipGate');
    function showPortrait(visible) {
      portrait.style.opacity=visible?1:0;
      portrait.setAttribute('aria-hidden',String(!visible));
    }
    const glass=window.rosewaterGlass(dew,$('vanity'),wipe,clearGlass,signal,()=>showPortrait(true));
    const spray=window.rosewaterSpray($('spray'),$('nozzle'));
    const waitTime=8020, mirrorTime=5650, revealTime=7760, heartLead=1600;
    let ready=false,pending=window.earlyPress,desired=inside?'open':'sealed';
    let keyboard=false,auto=false,tapTime=waitTime,elapsed=0,last=null,raf=0;
    if (!day) ring.hidden=true;
    const portraitOnly=!hasDate && where.hidden;
    if (portraitOnly) {
      letter.classList.add('portrait-only');
      details.prepend(occasion);
    }
    actions.hidden=$('calendar').hidden;

    // The two lake surfaces shimmer independently, even when the guest pauses.
    for(const lake of [$('lake'),$('ripples')]){
      for(let i=0;i<28;i++){
        const star=document.createElement('i');
        star.style.cssText='left:'+((i*31)%96)+'%;top:'+((i*193)%93)+'%;width:'+(1+(i%5))+'%;animation-delay:-'+(i*1.23)+'s;animation-duration:'+(1.6+i%7*.55)+'s';
        lake.append(star);
      }
    }
    for (const [i,x] of [4,88,19,81,9,71,96,22,3,93,45,29].entries()) {
      const petal=document.createElement('i');
      petal.style.left=x+'%';
      petal.style.animationDelay=-(i*5.9+1)+'s';
      petal.style.animationDuration=(12+i%4*2.3)+'s';
      $('breeze').append(petal);
    }
    function appear(el,v,dy=0) {
      if(!el) return;
      el.style.opacity=v;
      if(dy) el.style.transform=v===1?'':'translateY('+(1-v)*dy+'px)';
    }
    function spritz(t) {
      const press=ramp(t,0,455)*(1-ramp(t,495,1280));
      bulb.style.transform='scale('+(1-.29*press)+','+(1+.05*press)+')';
      silk.style.transform='translateY('+(press*2)+'%) rotate('+(-7*press+3*ramp(t,640,1090)*(1-ramp(t,1090,1700)))+'deg)';
      const push=ramp(t,500,3650);
      room.style.transform=push?'translate('+12*push+'%,'+18*push+'%) scale('+(1+push*.85)+')':'';
      room.style.opacity=1-ramp(t,1830,2050);
      appear(cue,1-ramp(t,0,455),-7);
      appear(cover,1-ramp(t,2350,3510));
      spray.draw(t);
    }
    function enableWipe() {
      if(!wipe.disabled) return;
      cardFace.inert=false;wipe.disabled=false;glass.enable();
    }
    function draw(t) {
      elapsed=t;
      if(!cover.hidden)spritz(t);
      if(t<1140){
        cardFace.style.visibility='hidden';
        showPortrait(false);
        dew.style.opacity=1;
        return;
      }
      const scene=root.dataset.scene;
      const preview=scene==='mirror', open=scene==='open';
      const misted=hasDate&&!preview&&!open;
      const after=Math.max(0,t-tapTime);
      // Only advance the second act once enough of the glass has been
      // wiped or a guest has asked for the heart gesture by tapping.
      const stage=preview?0:hasDate?after-(auto?heartLead:0):t-mirrorTime;
      if(misted&&stage<1600){
        glass.prepare();
        if(auto&&after<=1230)glass.trace(ramp(after,0,1080));
        if(stage>0)glass.disperse(ramp(stage,50,1620));
      }
      showPortrait(!misted||glass.touched||scene==='revealing');
      dew.style.opacity=misted?1-ramp(stage,470,1560):0;
      cardFace.style.visibility='visible';

      // The spray dissolves into a close-up of the beads. Finish this
      // move before accepting input so a finger stays aligned to its stroke.
      const approach=1-ramp(t,2470,mirrorTime);
      const closeUp=preview?0:1-ramp(stage,1510,4010);
      letter.style.transform=closeUp?
        'translate('+(-2*approach)+'%,'+(2.8*closeUp+3*approach)+'%) scale('+(1+.18*closeUp+.74*approach)+')':'';
      const hint=misted?ramp(Math.min(t,tapTime),5450,6610)*(1-ramp(after,0,260)):0;
      appear(wipe,hint);
      wipe.style.visibility=misted?'visible':'hidden';
      if(hasDate && t>=mirrorTime && scene==='opening')enableWipe();

      // Leave the unbroken portrait for a beat. Keep it in the same
      // mirror as the names dissolve in and the gold ring is drawn.
      ink.inert=stage<2550;
      appear($('crest'),ramp(stage,2440,3470),-5);
      appear(heading,ramp(stage,2620,3650),6);
      appear(greeting,ramp(stage,2760,3890),7);
      appear(names,ramp(stage,2880,4290),9);
      const wash=portraitOnly?0:ramp(stage,3350,4920);
      silver.style.opacity=wash;
      silver.style.transform=wash===1?'':'translateY('+12*(1-wash)+'%)';
      const rise=(a,d)=>1-(1-clamp((stage-a)/d))**3;
      appear(occasion,ramp(stage,4170,5080),5);
      appear(when,ramp(stage,4440,5130));
      appear(ring,ramp(stage,4440,5120));
      circles.forEach((c,i)=>c.style.strokeDashoffset=100-100*ramp(stage,4520+140*i,5940+155*i));
      if(day){
        const numeral=rise(4820,1190);
        day.style.opacity=rise(4820,770);
        day.style.transform=numeral===1?'':'translateY('+8*(1-numeral)+'px) scale('+(1.13-.13*numeral)+')';
        day.style.filter=numeral===1?'':'blur('+(1-numeral)*3+'px)';
      }
      appear(month,ramp(stage,5090,6070),5);
      appear(year,ramp(stage,5230,6220),5);
      appear(time,ramp(stage,5410,6350),5);
      appear(where,ramp(stage,5610,6600),6);
      appear(address,ramp(stage,5780,6740),3);
      appear(directions,ramp(stage,5970,6920),3);
      appear(note,ramp(stage,6180,7210),4);
      appear(actions,rise(6510,1200),11);
      inscription.inert=stage<6430;
      details.inert=stage<6870;
    }
    function settle(scene) {
      cancelAnimationFrame(raf);
      root.dataset.scene=scene;
      const sealed=scene==='sealed',open=scene==='open',waiting=scene==='waiting';
      cover.hidden=cover.inert=!sealed;
      button.disabled=!sealed;
      replay.hidden=!open||!opening;
      cardFace.inert=!(open||waiting);
      wipe.disabled=!waiting;
      if(!waiting)glass.reset();
      else glass.enable();
      auto=false;tapTime=waitTime;
      if(sealed){cardFace.style.visibility='hidden';wipe.style.visibility='hidden'}
      if(sealed&&hasDate&&!staticView&&!reduce.matches&&!inline)glass.prepare();
      fit();
      draw(sealed?0:open?waitTime+revealTime:waiting?waitTime:mirrorTime);
      if(keyboard)(open?names:waiting?wipe:button).focus({preventScroll:true});
      keyboard=false;
    }
    function run(target,end){
      cancelAnimationFrame(raf);
      last=null;
      function tick(now){
        if(signal.aborted)return;
        if(reduce.matches)return settle('open');
        const dt=last===null||document.hidden?0:Math.min(135,Math.max(0,now-last));
        last=now;
        const t=elapsed+dt;
        if(t>=end)return settle(target);
        if(t>3590&&!cover.hidden){
          cover.hidden=cover.inert=true;
        }
        draw(t);
        raf=requestAnimationFrame(tick);
      }
      raf=requestAnimationFrame(tick);
    }
    function enter(skipMotion,keys) {
      if (staticView||root.dataset.scene==='open')return;
      if (!ready){pending=skipMotion?'skip':'spritz';return}
      if (!skipMotion && root.dataset.scene!=='sealed')return;
      keyboard=keys;
      if(skipMotion||reduce.matches||inline)return settle('open');
      root.dataset.scene='opening';
      button.disabled=true;
      run(hasDate?'waiting':'open',hasDate?waitTime:mirrorTime+revealTime);
    }
    function clearGlass(assisted){
      if (wipe.disabled || staticView)return;
      keyboard=wipe.matches(':focus-visible');
      if(reduce.matches||inline)return settle('open');
      auto=assisted;tapTime=elapsed;
      root.dataset.scene='revealing';wipe.disabled=true;
      run('open',tapTime+revealTime+(auto?heartLead:0));
    }
    button.addEventListener('click',event=>enter(false,!event.detail),{signal});
    skip.addEventListener('click',event=>enter(true,!event.detail),{signal});
    replay.addEventListener('click',event=>{
      keyboard=!event.detail;
      settle('sealed');
    },{signal});
    root.parentElement.addEventListener('click',event=>{
      if(event.target===root.parentElement&&!builder)enter(false,false);
    },{signal});
    function showSection(section){
      if(!section)return;
      desired=opening&&['opening','transition'].includes(section)?'sealed':'open';
      if(ready)settle(desired);
    }
    function reveal(node){
      if(node?.closest('#portrait'))desired='mirror';
      else if(hasDate&&node?.closest('#wipe'))desired='waiting';
      else return showSection(node?.closest('#opening')?'opening':'couple');
      if(ready)settle(desired);
    }
    const observer=new ResizeObserver(()=>{
      if(!ready)return;
      fit();glass.resize();
      if(!$('spray').hidden)spray.resize();
      draw(elapsed);
    });
    observer.observe(root);
    document.addEventListener('visibilitychange',()=>{
      last=null;
      root.toggleAttribute('data-paused',document.hidden);
    },{signal});
    signal.addEventListener('abort',()=>{
      observer.disconnect();
      cancelAnimationFrame(raf);
    },{once:true});
    const art=Promise.all([...root.querySelectorAll('img')].map(artwork));
    window.EA_REQUIRE_OPENING_ARTWORK?.(art);
    const fonts=Promise.all(Array.from(document.fonts,f=>f.load().catch(()=>null)));
    const loaded=Promise.all([art,fonts]).then(()=>{
      if(signal.aborted)return;
      ready=true;
      settle(desired);
      document.documentElement.removeAttribute('data-waiting');
      if(pending&&!builder&&!card)enter(pending==='skip',false);
    });
    return {ready:loaded,showSection,reveal,isInside:()=>root.dataset.scene==='open'};
  };
})();
