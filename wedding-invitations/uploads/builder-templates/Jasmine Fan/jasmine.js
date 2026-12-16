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
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Jasmine Fan//EN', 'CALSCALE:GREGORIAN',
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

  window.renderJasmine = function (config, { enabled, builder }) {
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
  const pulse = (t,a,b) => Math.sin(Math.PI * clamp((t-a)/(b-a)));

  function fit() {
    const ink = $('ink'), names = ink.querySelector('h1');
    const details = $('details'), date = $('inscription');
    // Measure the real text in its print area. Do not measure a transformed
    // bounding box or shrink the artwork along with long names.
    function contain(node,maxWidth,maxHeight) {
      for (let i=0; i<4; i++) {
        const ratio = Math.min(maxWidth/node.scrollWidth, maxHeight/node.scrollHeight);
        if (!Number.isFinite(ratio) || ratio>=1) break;
        node.style.fontSize = parseFloat(getComputedStyle(node).fontSize)*ratio*.985+'px';
      }
    }
    for (const node of [names, ink, details, date, $('prompt'), $('invitation-cue')]) {
      node.style.removeProperty('font-size');
    }
    names.classList.remove('stacked');
    if (names.scrollWidth > ink.clientWidth*1.55) names.classList.add('stacked');
    contain(names,ink.clientWidth,Infinity);
    for (const node of [ink,date,details]) contain(node,node.clientWidth,node.clientHeight);
    contain($('prompt'),$('unfold').clientWidth*.91,Infinity);
    contain($('invitation-cue'),$('locket').clientWidth*1.65,Infinity);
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

  window.startJasmine = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('jasmine-fan'), cover = $('opening'), cardFace = $('announcement');
    const button = $('unfold'), gate = $('fan-art'), garden = $('garden');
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
      config, templateId:'jasmine-fan', audio:$('song'), button:sound, volume:.27, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });

    for (const [index, x] of [3,90,11,76,95,6,20,88,97,3,64,34,16,81].entries()) {
      const petal = document.createElement('i');
      petal.style.left = x + '%';
      petal.style.animationDelay = -(index * 4.7 + 1) + 's';
      petal.style.animationDuration = (11 + index % 4 * 1.8) + 's';
      if (index%3===0) {
        petal.className='floret';
        petal.style.backgroundPosition=index%2?'100% 100%':'0 0';
      }
      $('breeze').append(petal);
    }
    const palace = $('palace'), aperture = $('aperture'), portal = $('portal');
    const west = $('west'), east = $('east'), light = $('light'), mist = $('sunmist');
    const heading = ink.querySelector('[data-cover-label]');
    const when = $('when'), actions = cardFace.querySelector('.actions');
    const blossoms = $('blossoms'), invitationCue = $('invitation-cue');
    const date = when.querySelector('[data-date]');
    const time = when.querySelector('[data-time]');
    const bed = window.createJasmineBed(blossoms);
    const day = date.querySelector('.day'), month = date.querySelector('.month'), year = date.querySelector('.year');
    const inscription = $('inscription'), where = $('where'), directions = $('directions');
    const address = where.querySelector('[data-address]'), details = $('details');
    const glints = palace.querySelectorAll('.shine');
    const hasDate = !when.hidden;
    const waitTime = 8080, finish = waitTime + 6290;
    const gardenView = 4950;
    const inside = !opening || params.has('skipIntro') || params.has('skipGate');
    let desired = inside ? finish : 0;
    let pending = window.earlyPress, ready = false, raf = 0, elapsed = 0, last = null;
    let keyboard = false, tappedAt = waitTime;

    // The same image supplies the masonry and the moving halves, including
    // when a replacement entrance is chosen in the Layers editor.
    function syncArtwork() {
      portal.style.setProperty('--gates','url(' + JSON.stringify(gate.currentSrc || gate.src) + ')');
    }
    gate.addEventListener('load', syncArtwork, {signal});
    syncArtwork();

    function entrance(t) {
      // Light at the seam, then two hinged leaves. The camera only starts
      // its move once the entrance has begun to let the light through.
      const turn = ramp(t,720,4870);
      const push = ramp(t,1730,6170);
      const wash = ramp(t,5310,6250);
      cue.style.opacity = 1-ramp(t,0,370);
      aperture.style.visibility = t>0 ? 'visible':'hidden';
      for (const glint of glints) glint.hidden = t>1480;
      palace.style.transform = push ? 'scale('+(1+.28*push)+')' : '';
      west.style.transform = 'rotateY('+107*turn+'deg)';
      east.style.transform = 'rotateY('+(-107*ramp(t,800,4920))+'deg)';
      portal.style.setProperty('--depth',turn);
      garden.style.transform = 'scale('+(1.105-.105*push)+')';
      $('sunlight').style.opacity = 1-.85*turn;
      light.style.opacity = .46*pulse(t,50,2800);
      light.style.transform = 'scaleX('+(.075+1.1*ramp(t,300,2790))+')';
      cover.style.opacity = 1-ramp(t,5690,7020);
      mist.style.opacity = .38*wash*(1-ramp(t,6250,7080));
      $('breeze').style.opacity = 1-.93*pulse(t,4840,7610);
    }

    function appear(node, t, a, b, dy=0) {
      if (!node) return;
      const v = ramp(t,a,b);
      node.style.opacity = v;
      if (dy) node.style.transform = v===1 ? '' : 'translateY('+(1-v)*dy+'px)';
    }
    function draw(t) {
      elapsed = t;
      if (t<waitTime) entrance(t);
      else {
        mist.style.opacity = 0;
        $('breeze').style.opacity = 1;
      }
      cardFace.style.visibility = t>=5610 ? 'visible':'hidden';
      appear($('filigree'),t,5880,6890,7);
      appear(heading,t,5990,7100,7);
      appear(greeting,t,6080,7220,6);
      appear(names,t,6210,7360,8);
      appear(note,t,6740,7880,6);

      // Accept a tap as soon as the last of the doors has dissolved.
      // The caption and names may still be settling when a guest taps.
      if (hasDate && t>=7020 && t<waitTime && root.dataset.scene==='opening' && !cover.hidden) {
        cover.hidden = cover.inert = true;
        cardFace.inert = false;
        blossoms.disabled = false;
      }
      const after = Math.max(0,t-tappedAt);
      if (t>=5610) bed.draw(hasDate ? after : 6290);
      invitationCue.style.opacity = hasDate ? ramp(Math.min(t,tappedAt),7260,waitTime)*(1-ramp(after,0,380)) : 0;
      // There are two independent clocks. The second clock starts at the
      // guest's actual tap, however long they have spent enjoying the flowers.
      const reveal = hasDate ? after : t-2700;
      const easeOut = (start,duration) => 1-(1-clamp((reveal-start)/duration))**3;
      const call = easeOut(2710,910);
      actions.style.opacity = easeOut(2710,800);
      actions.style.transform = call===1 ? '' : 'translateY('+(1-call)*10+'px) scale('+(.96+.04*call)+')';
      details.inert = call<.65;
      appear(occasion,reveal,2900,3730,4);
      const numeral = easeOut(3100,1300);
      when.style.opacity = easeOut(3100,530);
      if (day) {
        day.style.transform = numeral===1 ? '' : 'translateY('+(1-numeral)*12+'px) scale('+(1.20-.20*numeral)+')';
        day.style.filter = numeral===1 ? '' : 'blur('+(1-numeral)*5+'px)';
      }
      if (month) {
        const unfold = easeOut(3360,900);
        month.style.clipPath = unfold===1 ? '' : 'inset(0 '+(1-unfold)*50+'%)';
        month.style.opacity = unfold;
      }
      appear(year,reveal,3520,4320,4);
      appear(time,reveal,3630,4410,3);
      appear(where,reveal,3770,4670,6);
      appear(address,reveal,3930,4730,3);
      appear(directions,reveal,4240,5050,3);
      inscription.inert = reveal<4730;
    }

    function settle(t) {
      cancelAnimationFrame(raf);
      tappedAt = waitTime;
      const open = t===finish, waiting = t===waitTime, preview = t===gardenView;
      root.dataset.scene = open ? 'open' : waiting ? 'waiting' : preview ? 'garden' : 'sealed';
      cover.hidden = cover.inert = open || waiting;
      cardFace.inert = !(open || waiting);
      replay.hidden = !open || !opening;
      button.disabled = open || waiting;
      blossoms.disabled = !waiting;
      blossoms.inert = open;
      invitationCue.hidden = open || !hasDate;
      if (open || waiting) cover.style.opacity = 0;
      fit();
      bed.resize();
      draw(t);
      if (keyboard) (open ? names : waiting ? blossoms : button).focus({preventScroll:true});
      keyboard = false;
    }

    function animate(end,until=end) {
      cancelAnimationFrame(raf);
      last=null;
      function step(now) {
        if (signal.aborted) return;
        const dt = last===null || document.hidden ? 0 : Math.min(135,Math.max(now-last,0));
        last=now;
        if (reduce.matches) return settle(finish);
        const t=elapsed+dt;
        if (t>=until) return settle(end);
        draw(t);
        raf=requestAnimationFrame(step);
      }
      raf=requestAnimationFrame(step);
    }

    function enter(skipMotion,keys) {
      if (staticView || root.dataset.scene==='open') return;
      if (!ready) { pending = skipMotion ? 'skip' : 'unfold'; return; }
      if (!skipMotion && root.dataset.scene!=='sealed') return;
      keyboard=keys;
      if (skipMotion || reduce.matches || inline) return settle(finish);
      root.dataset.scene='opening';
      button.disabled=true;
      animate(hasDate ? waitTime : finish);
    }
    blossoms.addEventListener('click', event => {
      if (blossoms.disabled || !['opening','waiting'].includes(root.dataset.scene)) return;
      keyboard = !event.detail;
      if (reduce.matches || inline) return settle(finish);
      tappedAt = elapsed;
      bed.touch(event);
      root.dataset.scene='revealing';
      blossoms.disabled = true;
      animate(finish,tappedAt + (finish-waitTime));
    },{signal});
    button.addEventListener('click',event => enter(false,!event.detail),{signal});
    skip.addEventListener('click',event => enter(true,!event.detail),{signal});
    replay.addEventListener('click',event => {
      keyboard = !event.detail;
      settle(0);
    },{signal});
    // Wider screens have a soft margin around the scene. It is part of
    // the same tap target, without intercepting the music or editor controls.
    root.parentElement.addEventListener('click',event => {
      if (event.target===root.parentElement && !builder) enter(false,false);
    },{signal});

    function showSection(section) {
      if (!section) return;
      desired = opening && ['opening','transition'].includes(section) ? 0 : finish;
      if (ready) settle(desired);
    }
    function reveal(node) {
      if (opening && node?.closest('#portrait')) desired = gardenView;
      else if (hasDate && node?.closest('#blossoms')) desired = waitTime;
      else return showSection(node?.closest('#opening') ? 'opening' : 'couple');
      if (ready) settle(desired);
    }
    const observer = new ResizeObserver(() => {
      if (!ready) return;
      fit();
      bed.resize();
      draw(elapsed);
    });
    observer.observe(root);
    document.addEventListener('visibilitychange', () => {
      last=null;
      root.toggleAttribute('data-paused',document.hidden);
    },{signal});
    signal.addEventListener('abort', () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    },{once:true});
    const art = Promise.all([...root.querySelectorAll('img')].map(artwork));
    window.EA_REQUIRE_OPENING_ARTWORK?.(art);
    const fonts = Promise.all(Array.from(document.fonts, f => f.load().catch(() => null)));
    const loaded = Promise.all([art, fonts]).then(() => {
      if (signal.aborted) return;
      ready = true;
      settle(desired);
      document.documentElement.removeAttribute('data-waiting');
      if (pending && !builder && !card) enter(pending === 'skip', false);
    });
    return {ready:loaded, showSection, reveal, isInside:() => root.dataset.scene === 'open'};
  };
})();
