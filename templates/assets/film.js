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
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//First Frame//EN', 'CALSCALE:GREGORIAN',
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

  window.renderFrame = function (config, { enabled, builder }) {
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
    $('initials').textContent = [couple.bride, couple.groom].filter(Boolean)
      .map(name => Array.from(name.trim())[0]).join(' & ');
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
    $('weekday').textContent = enabled('date') ? formatDay(couple.date, { weekday:'short' }) : '';
    $('title').querySelector('[data-date]').hidden = !enabled('date') || !couple.date;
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
  const mix = (a,b,r) => a + (b-a)*r;

  // Measure at the natural printed size. Never measure the moving photo.
  function fit() {
    const title = $('title'), names = title.querySelector('.names');
    const h1 = $('ink').querySelector('h1'), ink = $('ink');
    const fitWidth = (node, max) => {
      if (max && node.scrollWidth > max) node.style.fontSize =
        (parseFloat(getComputedStyle(node).fontSize) * (max / node.scrollWidth) * .985) + 'px';
    };
    const fitHeight = (node, max) => {
      if (!max) return;
      for (let i=0; i<4 && node.scrollHeight > max+1; i++) {
        node.style.fontSize = (parseFloat(getComputedStyle(node).fontSize) * max / node.scrollHeight * .98) + 'px';
      }
    };
    [title, names, h1, ink, $('cue'), $('when')].forEach(node => node.style.removeProperty('font-size'));
    title.classList.remove('stacked');
    if (names.scrollWidth > title.clientWidth * 1.8) title.classList.add('stacked');
    fitWidth(names, title.clientWidth * .98);
    fitHeight(title, title.clientHeight);
    fitWidth($('cue'), $('camera').offsetWidth * .95);
    h1.classList.remove('stacked');
    if (h1.scrollWidth > ink.clientWidth * 2.05) h1.classList.add('stacked');
    fitWidth(h1, ink.clientWidth * .98);
    fitWidth($('when'), ink.clientWidth);
    fitHeight(ink, $('letter').clientHeight - parseFloat(getComputedStyle($('letter')).paddingTop));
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

  window.startFrame = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('first-frame'), cover = $('opening'), print = $('announcement'), feed = $('feed');
    const shutter = $('shutter'), camera = $('camera'), skip = $('skip'), sound = $('sound');
    const iris = $('iris'), title = $('title'), cue = $('cue'), lamp = $('lamp'), flash = $('flash');
    const monogram = $('monogram'), image = $('image');
    const emulsion = $('emulsion'), replay = $('replay'), lines = [...$('ink').children];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const staticView = card || params.has('staticPreview');
    const opening = enabled('opening');
    const silent = builder || staticView || params.has('silentPreview') || params.has('preview');
    $('song').dataset.fullSrc = $('song').dataset.song;
    window.EverafterDemoMusic.bindInvitation({
      config, templateId:'first-frame', audio:$('song'), button:sound, volume:.27, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });

    for (const [index, x] of [3,90,11,76,95,6,20,88,97,3].entries()) {
      const petal = document.createElement('i');
      petal.style.left = x + '%';
      petal.style.animationDelay = -(index * 4.7 + 1) + 's';
      petal.style.animationDuration = (11 + index % 4 * 1.8) + 's';
      $('breeze').append(petal);
    }
    const finish = 6250;
    const openOnLoad = !opening || params.has('skipIntro') || params.has('skipGate');
    let desired = openOnLoad ? finish : 0;
    let pending = window.earlyPress, ready = false, raf = 0, elapsed = 0, metrics;
    let held = null, holdTimer, keyboard = false;

    function measure() {
      fit();
      const w = camera.offsetWidth, h = camera.offsetHeight;
      // Bottom lip of the black slit on the embroidered camera artwork.
      const slot = camera.offsetTop + h * .403;
      metrics = { slot, h, dx: camera.offsetLeft - root.clientWidth/2,
        scale: w * .853 / print.offsetWidth, top: print.offsetTop, length: print.offsetHeight };
    }
    function draw(t) {
      elapsed = t;
      const { slot, h, dx, scale, top, length } = metrics;
      const press = pulse(t, 0, 490), irisClose = pulse(t, 105, 650);
      const lift = ramp(t, 750, 3610);
      const centre = ramp(t, 200, 1290);
      const leave = ramp(t, 3410, 4350);
      const advance = ramp(t, 875, 3590);
      const develop = ramp(t, 2600, 4720);
      const settle = ramp(t, 3450, 4740);
      const flare = ramp(t, 280, 438) * (1 - ramp(t, 438, 1190));
      const paperScale = mix(scale, 1, settle);
      const mouth = mix(slot, top*.7, lift);
      const dxNow = -dx * centre;
      const y = mouth - slot - (top+h*.24)*leave;
      camera.style.transform = 'translate(-50%,-50%) translate3d(' + dxNow + 'px,' + y + 'px,0) scale(' + (1-press*.022) + ')';
      title.style.opacity = 1-ramp(t,90,770);
      title.style.transform = 'translateY(' + (-h*.25*centre) + 'px)';
      cue.style.opacity = 1-ramp(t,0,300);
      lamp.style.opacity = flare;
      flash.style.opacity = .9 * flare;
      iris.style.opacity = irisClose;
      iris.style.transform = 'rotate(' + (irisClose*52) + 'deg)';
      iris.style.maskImage = 'radial-gradient(circle,transparent ' + (1-irisClose)*72 + '%,black ' + ((1-irisClose)*72+1) + '%)';

      // Move the leading edge at the speed of the rollers. Once the rear
      // edge clears the slot, let the whole print drift down onto the silk.
      const back = mouth - (1-advance)*length*scale;
      const paperY = mix(back, top, settle) + .024 * length * pulse(t, 3550, 4640);
      const skew = -2.4 * pulse(t, 3580, 4710);
      const cut = Math.max(0, mouth - (h+top)*leave);
      feed.style.visibility = t > 875 ? 'visible' : 'hidden';
      feed.style.clipPath = t >= 4350 ? 'none' : 'inset(' + cut + 'px 0 0)';
      print.style.transform = t >= 4740 ? '' : 'translate3d(' + (dx + dxNow) + 'px,' + (paperY - top) + 'px,0) rotate(' + skew + 'deg) scale(' + paperScale + ')';
      emulsion.style.opacity = 1-develop;
      monogram.style.opacity = ramp(t, 965, 1450) * (1 - ramp(t, 3260, 3980));
      image.style.opacity = develop;
      image.style.transform = develop < 1 ? 'scale(' + (1.06 - .06 * develop) + ')' : '';
      lines.forEach((line, i) => {
        const amount = ramp(t, 3870 + i*185, 5090 + i*185);
        line.style.opacity = amount;
        line.style.transform = amount === 1 ? '' : 'translateY(' + (1-amount)*7 + 'px)';
      });
    }
    function resetHold() {
      clearTimeout(holdTimer);
      held = null;
      root.removeAttribute('data-held');
    }
    function settle(time) {
      cancelAnimationFrame(raf);
      resetHold();
      const open = time === finish;
      root.dataset.scene = open ? 'open' : 'sealed';
      if (!open) cover.hidden = false;
      cover.inert = open;
      print.inert = !open;
      replay.hidden = !open || !opening;
      shutter.disabled = open;
      if (!open || !metrics) measure();
      draw(time);
      cover.hidden = open;
      if (keyboard) (open ? print.querySelector('h1') : shutter).focus({preventScroll:true});
      keyboard = false;
    }
    function capture(skipMotion, keys) {
      if (staticView || root.dataset.scene === 'open') return;
      if (!ready) { pending = skipMotion ? 'skip' : 'shutter'; return; }
      if (!skipMotion && root.dataset.scene === 'printing') return;
      resetHold();
      keyboard = keys;
      if (skipMotion || reduce.matches) return settle(finish);
      root.dataset.scene = 'printing';
      shutter.disabled = true;
      let last = performance.now();
      function step(now) {
        const dt = now-last;
        last = now;
        const t = elapsed + (document.hidden || dt > 850 ? 0 : Math.max(dt,0));
        if (t >= finish || reduce.matches) return settle(finish);
        draw(t);
        raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }
    shutter.addEventListener('pointerdown', event => {
      if (!ready || staticView || inline || !event.isPrimary || event.button !== 0) return;
      held = event.pointerId;
      root.setAttribute('data-held','');
      shutter.setPointerCapture(held);
      holdTimer = setTimeout(() => capture(false, false), 540);
    }, {signal});
    for (const name of ['pointerup','pointercancel','lostpointercapture']) {
      shutter.addEventListener(name, event => {
        if (held !== event.pointerId) return;
        resetHold();
        if (name === 'pointerup') capture(false, false);
      }, {signal});
    }
    shutter.addEventListener('click', event => capture(false, !event.detail), {signal});
    skip.addEventListener('click', event => capture(true, !event.detail), {signal});
    replay.addEventListener('click', event => {
      keyboard = !event.detail;
      settle(0);
    }, {signal});
    function showSection(section) {
      if (!section) return;
      desired = opening && ['opening','transition'].includes(section) ? 0 : finish;
      if (ready) settle(desired);
    }
    function reveal(node) {
      showSection(node?.closest('#opening') ? 'opening' : 'couple');
    }
    const observer = new ResizeObserver(() => {
      if (!ready) return;
      if (cover.hidden) fit();
      else { measure(); draw(elapsed); }
    });
    observer.observe(root);
    document.addEventListener('visibilitychange', () => {
      root.toggleAttribute('data-paused', document.hidden);
      if (document.hidden) resetHold();
    }, {signal});
    signal.addEventListener('abort', () => {
      resetHold();
      observer.disconnect();
      cancelAnimationFrame(raf);
    }, {once:true});
    const art = Promise.all([...root.querySelectorAll('img')].map(artwork));
    window.EA_REQUIRE_OPENING_ARTWORK?.(art);
    const fonts = Promise.all(Array.from(document.fonts, f => f.load().catch(() => null)));
    const loaded = Promise.all([art, fonts]).then(() => {
      if (signal.aborted) return;
      ready = true;
      settle(desired);
      document.documentElement.removeAttribute('data-waiting');
      if (pending && !builder && !card) capture(pending === 'skip', false);
    });
    return {ready:loaded, showSection, reveal, isInside:() => root.dataset.scene === 'open'};
  };
})();
