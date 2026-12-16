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
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Kudmai//EN', 'CALSCALE:GREGORIAN',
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

  window.renderKudmai = function (config, { enabled, builder }) {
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

  window.startKudmai = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('kudmai'), cover = $('opening'), cardFace = $('announcement');
    const button = $('clasp');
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
      config, templateId:'kudmai', audio:$('song'), button:sound, volume:.65, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });
    const song=$('song'), box=$('box'), jewel=$('jewel'), shade=$('shade');
    const left=$('leftLid'), right=$('rightLid');
    const details=$('details'), title=$('titles'), cue=$('cue');
    const air=window.kudmaiArt($('air'));
    const portrait=$('portrait'), seal=$('seal'), venue=$('where'), date=$('when');
    const duration=11100, page=root.parentElement;
    let desired=!opening||params.has('skipIntro')||params.has('skipGate')?'open':'sealed';
    let ready=false, pending=window.earlyPress, keyboard=false, onScreen=true;
    let t=0, clock=0, last=null, painted=-100, frame=0;
    let waiting=desired==='sealed'&&!silent&&!sound.hidden&&config.music?.source!=='upload';
    if(waiting)music.sync({paused:true});
    sound.addEventListener('click',()=>{
      if(waiting){waiting=false;music.sync({paused:false})}
    },{capture:true,signal});
    const still=()=>staticView||inline||reduce.matches;
    const actions=details.querySelector('.actions');
    actions.hidden=$('calendar').hidden&&$('directions').hidden;
    // Keep actual text sizes on the common path and fit longer edited names
    // without changing the dimensions of the two bottom touch targets.
    function fit(){
      function fitText(target,box,limit=0){
        for(let pass=0;pass<5;pass++){
          const scale=Math.min(box.clientWidth/box.scrollWidth, limit?limit/box.scrollHeight:1);
          if(!(scale>0&&scale<.999))break;
          target.style.fontSize=parseFloat(getComputedStyle(target).fontSize)*scale*.975+'px';
        }
      }
      for(const el of [title,names,ink,cue,details])el.style.removeProperty('font-size');
      names.classList.toggle('stack',names.textContent.trim().length>25);
      fitText(names,names);
      fitText(ink,ink,ink.clientHeight);
      if(!cover.hidden){
        fitText(title,title,title.clientHeight);
        fitText(cue,cue);
      }
      if(!actions.hidden)fitText(details,actions,Math.max(48,root.clientHeight*.09));
    }
    let width=0,height=0,diameter=0,centre=0;
    let drag=null,pull=0,release=0,rewind=null,suppressClick=false,view=null;
    function measure(){
      width=root.clientWidth;
      height=root.clientHeight;
      diameter=button.offsetWidth;
      centre=button.offsetTop;
    }
    function moveJewel(distance){
      jewel.style.transform='translate3d(0,'+distance+'px,0)';
    }
    function jewellery(){
      const unlatch=ramp(t,0,880), hinge=ramp(t,870,3290);
      const travel=release+(diameter*.48-release)*unlatch;
      moveJewel(t===0?pull:travel);
      const angle=hinge*101;
      // Carry the hinged edges out of the frame before they turn edge-on.
      const exit=ramp(t,1930,2650)*Math.min(diameter*.32,(width-diameter)*.5+diameter*.08);
      left.style.transform='translateX('+(-exit)+'px) rotateY('+(-angle)+'deg)';
      right.style.transform='translateX('+exit+'px) rotateY('+angle+'deg)';
      left.style.opacity=right.style.opacity=1-ramp(t,2410,2590);
      shade.style.opacity=1-ramp(t,940,2690);
      if(t<=3320)box.style.setProperty('--bevel',ramp(t,1030,2120));
      // Move the box as one piece so the velvet, clasp and hinges stay registered.
      const approach=ramp(t,570,3350),focus=ramp(t,3440,5400);
      const zoom=1+.15*approach+3.15*ramp(t,3580,6620)**2;
      const turn=.237*ramp(t,3420,5010);
      const span=diameter*zoom;
      // The centre of the gold band in the original tray, including its inset rim.
      const dx=span*(.143*Math.cos(turn)-.001*Math.sin(turn));
      const dy=span*(.143*Math.sin(turn)+.001*Math.cos(turn));
      const x=width/2-dx*focus, y=centre+(height/2-centre)*approach-dy*focus;
      box.style.transform='translate3d('+(x-width/2)+'px,'+(y-centre)+'px,0) rotate('+turn+'rad) scale('+zoom+')';
      view={x,y,span,turn,ringX:x+dx,ringY:y+dy};
      if(t<=4650)return;
      const aperture=ramp(t,5360,6620)**1.85;
      const rx=.135*span+width*.85*aperture;
      const ry=.05*span+height*.96*aperture;
      // A tiny reflection begins inside the band. Feather the edge as the
      // camera crosses the gold lip, then let the full photograph take over.
      const edge=84-56*ramp(t,5320,5950)+60*ramp(t,6010,6610);
      const mask='radial-gradient(ellipse '+rx+'px '+ry+'px at '+view.ringX+'px '+view.ringY+'px,#000 '+edge+'%,transparent 100%)';
      cardFace.style.webkitMaskImage=mask;
      cardFace.style.maskImage=mask;
    }
    function appear(node,v,rise=0){
      node.style.opacity=v;
      if(rise)node.style.transform=v===1?'':'translateY('+((1-v)*rise)+'px)';
    }
    function compose(){
      const open=t>=6620;
      page.style.setProperty('--daylight',ramp(t,4650,6620));
      cover.hidden=cover.inert=open;
      skip.hidden=t>=9430;
      skip.style.opacity=t>=8930?'0':'';
      if(!open){
        appear(cue,1-ramp(t,0,430));
        appear(title,1-ramp(t,720,2110),-12);
        jewellery();
      }else view=null;
      cardFace.style.visibility=t>4650?'visible':'hidden';
      cardFace.style.opacity=ramp(t,4650,5460);
      if(open||t<=4650){
        cardFace.style.webkitMaskImage='';
        cardFace.style.maskImage='';
      }
      // Compose the little reflection around the couple's shoulders, then
      // widen the frame while the mustard fields fill the screen.
      const reflected=height>510 ? 1-ramp(t,5170,6090) : 0;
      const scale=1+.085*(1-ramp(t,6100,7350))-.59*reflected;
      const lift=height>510 ? -13.6*(1-ramp(t,5420,6490)) : 0;
      portrait.style.transform=scale===1?'':'translateY('+lift+'%) scale('+scale+')';
      appear(seal,ramp(t,6560,7430),5);
      appear(greeting,ramp(t,6940,7810),6);
      appear(names,ramp(t,7330,8650),8);
      appear(occasion,ramp(t,8180,8980),4);
      appear(date,ramp(t,8590,9570),6);
      appear(venue,ramp(t,9210,10190),5);
      appear(note,ramp(t,9660,10560),4);
      appear(actions,ramp(t,10180,duration),5);
      cardFace.inert=t<10180;
    }
    function paint(){
      if(rewind){
        pull=rewind.from*(1-ramp(clock,rewind.start,rewind.start+315));
        moveJewel(pull);
        if(!pull)rewind=null;
      }
      if(still())air.clear();else air.atmosphere(clock,t,view);
      painted=clock;
    }
    function schedule(){
      if(!frame&&ready&&onScreen&&!signal.aborted&&!document.hidden&&!still())frame=requestAnimationFrame(tick);
    }
    function tick(now){
      frame=0;
      if(signal.aborted||!onScreen||document.hidden||still())return;
      // Follow elapsed time on phones that present fewer frames. Visibility
      // changes reset last, and a long stall cannot skip the ring reveal.
      const delta=last===null?0:Math.min(380,Math.max(0,now-last));
      last=now;clock+=delta;
      const moving=root.dataset.scene==='opening';
      if(moving){
        t+=delta;
        if(t>=duration)return settle('open');
        compose();
      }
      if(clock-painted>=32||moving&&t<6620||rewind)paint();
      schedule();
    }
    function settle(scene){
      const opened=scene==='open';
      root.dataset.scene=scene;
      button.disabled=opened;
      replay.hidden=!opened||!opening;
      t=opened?duration:0;
      drag=rewind=null;pull=release=0;suppressClick=false;
      if(!opened){cover.hidden=false;measure()}
      compose();fit();paint();
      if(keyboard)(opened?names:button).focus({preventScroll:true});
      keyboard=false;schedule();
    }
    function launch(immediate,keys){
      if(staticView||root.dataset.scene==='open')return;
      if(!ready){pending=immediate?'skip':'clasp';return}
      if(!immediate&&root.dataset.scene!=='sealed')return;
      keyboard=keys;
      if(waiting)sound.click();
      if(immediate||still())return settle('open');
      release=pull;
      drag=rewind=null;
      root.dataset.scene='opening';
      button.disabled=true;
      t=0;last=null;
      compose();paint();schedule();
    }
    function resetPull(){
      if(!pull)return;
      if(still()){pull=0;moveJewel(0)}
      else rewind={start:clock,from:pull};
    }
    button.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||staticView||inline||!ready||root.dataset.scene!=='sealed')return;
      suppressClick=false;
      rewind=null;
      drag={id:e.pointerId,y:e.clientY,from:pull};
      button.setPointerCapture(e.pointerId);
    },{signal});
    button.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId)return;
      const delta=e.clientY-drag.y;
      if(Math.abs(delta)>7)suppressClick=true;
      pull=Math.max(0,Math.min(diameter*.41,drag.from+delta));
      moveJewel(pull);
    },{signal});
    function finish(e){
      if(e.pointerId!==drag?.id)return;
      drag=null;
      if(e.type==='pointerup'&&pull>=Math.min(52,diameter*.155))launch(false,false);
      else resetPull();
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture']){
      button.addEventListener(event,finish,{signal});
    }
    button.addEventListener('click',e=>{
      if(e.detail&&suppressClick)return;
      launch(false,!e.detail);
    },{signal});
    skip.addEventListener('click',e=>launch(true,!e.detail),{signal});
    replay.addEventListener('click',e=>{
      keyboard=!e.detail;
      if(!song.paused){
        sound.click();
        music.sync({paused:true});
        song.currentTime=0;
        waiting=true;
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
    function resize(){
      if(!still())air.resize(root.clientWidth,root.clientHeight);
      if(ready){measure();fit();compose();paint()}
    }
    const size=new ResizeObserver(resize);
    size.observe(root);
    function visibility(){
      last=null;
      root.toggleAttribute('data-paused',document.hidden||!onScreen);
      if(document.hidden||!onScreen){cancelAnimationFrame(frame);frame=0}
      else schedule();
    }
    const viewport=new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;visibility()});
    viewport.observe(root);
    document.addEventListener('visibilitychange',visibility,{signal});
    reduce.addEventListener('change',()=>{
      if(reduce.matches&&root.dataset.scene==='opening')settle('open');
      else {resize();schedule()}
    },{signal});
    signal.addEventListener('abort',()=>{
      size.disconnect();viewport.disconnect();cancelAnimationFrame(frame);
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
