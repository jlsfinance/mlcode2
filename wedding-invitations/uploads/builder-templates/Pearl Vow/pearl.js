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
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EverAfter//Pearl Vow//EN', 'CALSCALE:GREGORIAN',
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

  window.renderPearl = function (config, { enabled, builder }) {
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
    fill('date', enabled('date') && formatDay(couple.date, { weekday:'short', day:'numeric', month:'long', year:'numeric' }));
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

  // Measure in the resting layout. A moving lid or a zoom into the stone
  // must not change the name sizing while the invitation opens.
  function fit() {
    const print = $('print'), letter = $('letter');
    const lid = $('monogram'), coverNames = lid.querySelector('.names'), names = print.querySelector('h1');
    function shrink(node, ratio) {
      if (ratio < 1) node.style.fontSize = (parseFloat(getComputedStyle(node).fontSize) * ratio * .98) + 'px';
    }
    for (const node of [print, coverNames, names]) node.style.removeProperty('font-size');
    if (lid.clientWidth) {
      // The crest is SVG and has no offsetHeight. Reserve its rendered height
      // and the two margins before fitting the lettering inside the embroidery.
      const room = lid.clientHeight - lid.querySelector('.crest').clientHeight
        - lid.querySelector('[data-cover-label]').offsetHeight - lid.clientWidth * .09;
      shrink(coverNames, Math.min(lid.clientWidth * .9 / coverNames.offsetWidth, room / coverNames.offsetHeight));
    }
    names.classList.remove('stack');
    if (names.scrollWidth > print.clientWidth * 2.15) names.classList.add('stack');
    shrink(names, print.clientWidth * .96 / names.scrollWidth);
    for (let i = 0; i < 4 && print.offsetHeight > letter.clientHeight; i++) {
      shrink(print, letter.clientHeight / print.offsetHeight);
    }
  }

  function scatter(id, count, seed) {
    const host = $(id);
    for (let i = 0; i < count; i++) {
      const item = document.createElement('i');
      seed(item.style, i);
      host.append(item);
    }
  }

  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => value * value * (3 - 2 * value);
  const ramp = (t, from, to) => smooth(clamp((t-from) / (to-from)));
  const pulse = (t, start, end) => Math.sin(Math.PI * clamp((t-start) / (end-start)));
  const finish = 6100;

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

  window.startPearl = function (config, { card, inline, signal, params, builder, enabled }) {
    const root = $('pearl-vow'), box = $('case'), cardView = $('announcement');
    const lift = $('lift'), skip = $('skip'), sound = $('sound'), jewel = $('jewel');
    const diamond = document.querySelector('.solitaire'), band = document.querySelector('.gold');
    const lines = [...$('print').children];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const staticView = card || params.has('staticPreview');
    const opening = enabled('opening');
    const silent = builder || staticView || params.has('silentPreview') || params.has('preview');
    $('song').dataset.fullSrc = $('song').dataset.song;
    window.EverafterDemoMusic.bindInvitation({
      config, templateId:'pearl-vow', audio:$('song'), button:sound, volume:.27, silent, signal,
      onState(playing) {
        sound.setAttribute('aria-pressed', String(playing));
        sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      }
    });
    scatter('petals', 9, (style, i) => {
      style.left = [4,86,19,97,12,78,7,90,24][i] + '%';
      style.animationDelay = -(i * 4.6 + 2) + 's';
      style.animationDuration = (12 + i % 4 * 1.8) + 's';
    });
    scatter('ripples', 22, (style, i) => {
      style.left = ((i%3 === 0 ? 78 : i%3 === 1 ? 0 : 35) + i*7%12) + '%';
      style.top = (i * 43 % 95) + '%';
      style.animationDelay = -i * .41 + 's';
    });

    let animation, elapsed = 0, drag = null, pending = window.earlyLift, loaded = false;
    let target = opening && !params.has('skipIntro') && !params.has('skipGate') ? 0 : finish;
    let focusAfter = false;
    function sparkle(node, value) {
      node.style.opacity = value;
      node.style.transform = 'translate(-50%,-50%) rotate(' + (value*48) + 'deg) scale(' + (.24 + value) + ')';
    }
    // The first part of this same timeline can also be scrubbed by hand.
    function draw(t) {
      elapsed = t;
      const angle = ramp(t, 0, 2150) * 142 - ramp(t, 2160, 2500) * 4;
      $('hinge').style.transform = 'rotateX(' + angle + 'deg)';
      // Flip just the visible face. Some mobile WebKit builds composite both
      // faces after a rotation when the velvet artwork is its own layer.
      $('hinge').classList.toggle('back', angle > 90);
      $('tray').style.opacity = ramp(t, 0, 220);
      $('tray').style.setProperty('--cast', 1 - ramp(t, 240, 1770));
      $('face').style.setProperty('--lustre', pulse(t, 80, 1310));
      const push = ramp(t, 2800, 4490);
      jewel.style.transform = 'translate(' + (-12 * push) + '%, ' + (10 * push) + '%) scale(' +
        (1 + .12 * ramp(t, 300, 2600) + 2.1 * push * push) + ')';
      sparkle(band, pulse(t, 1500, 2620) * .83);
      sparkle(diamond, pulse(t, 2080, 3400) + pulse(t, 3400, 4390));
      const mix = ramp(t, 3470, 4460);
      box.style.opacity = 1 - mix;
      $('light').style.opacity = .91 * pulse(t, 3340, 4600);
      $('landscape').style.transform = 'scale(' + (1 + .13 * (1 - ramp(t, 3500, 5740))) + ')';
      lines.forEach((line, i) => {
        const k = ramp(t, 3940 + i * 147, 5010 + i * 147);
        line.style.opacity = k;
        line.style.transform = k === 1 ? '' : 'translateY(' + ((1-k)*9) + 'px)';
      });
    }
    function scene(name) {
      root.dataset.scene = name;
      box.hidden = name === 'open';
      box.inert = box.hidden;
      lift.disabled = name !== 'sealed' && name !== 'lifting';
      cardView.inert = !box.hidden;
      cardView.style.visibility = name === 'sealed' || name === 'lifting' ? 'hidden' : '';
      $('replay').hidden = !opening || !box.hidden;
    }
    function settle(time) {
      cancelAnimationFrame(animation);
      drag = null;
      scene(time === finish ? 'open' : time ? 'rings' : 'sealed');
      draw(time);
      if (!time && loaded) fit();
      if (focusAfter) (time ? cardView.querySelector('h1') : lift).focus({ preventScroll:true });
      focusAfter = false;
    }
    function travel(to) {
      cancelAnimationFrame(animation);
      if (reduce.matches || to === elapsed) return settle(to);
      scene(to ? 'opening' : 'lifting');
      let last = performance.now();
      function step(now) {
        // Use elapsed time on slower phones too. Only suspend the clock
        // for a backgrounded page or a prolonged stall.
        const dt = document.hidden || now - last > 850 ? 0 : Math.max(0, now - last);
        last = now;
        const next = to ? elapsed + dt : elapsed - dt * 3;
        if (reduce.matches || (to ? next >= to : next <= to)) return settle(to);
        draw(next);
        animation = requestAnimationFrame(step);
      }
      animation = requestAnimationFrame(step);
    }
    function begin(skipMotion, keyboard) {
      if (staticView) return;
      if (!loaded) { pending = skipMotion ? 'skip' : 'lift'; return; }
      if (root.dataset.scene === 'open' || (!skipMotion && root.dataset.scene === 'opening')) return;
      focusAfter = keyboard;
      if (skipMotion) settle(finish);
      else travel(finish);
    }
    lift.addEventListener('pointerdown', event => {
      suppressClick = false;
      if (!loaded || event.button !== 0 || !event.isPrimary || staticView || inline || reduce.matches) return;
      cancelAnimationFrame(animation);
      lift.setPointerCapture(event.pointerId);
      drag = { id:event.pointerId, y:event.clientY, start:elapsed };
    }, { signal });
    lift.addEventListener('pointermove', event => {
      if (event.pointerId !== drag?.id) return;
      const distance = drag.y - event.clientY;
      if (Math.abs(distance) < 4 && !drag.moved) return;
      drag.moved = true;
      scene('lifting');
      draw(Math.min(2110, Math.max(0, drag.start + distance / jewel.offsetWidth * 3950)));
    }, { signal });
    let suppressClick = false;
    function release(event) {
      if (event.pointerId !== drag?.id) return;
      suppressClick = drag.moved || event.type !== 'pointerup';
      drag = null;
      if (!suppressClick) return;
      if (event.type === 'pointerup' && elapsed > 490) begin(false, false);
      else travel(0);
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) lift.addEventListener(event, release, { signal });
    lift.addEventListener('click', event => {
      if (!event.detail || !suppressClick) begin(false, !event.detail);
      suppressClick = false;
    }, { signal });
    skip.addEventListener('click', event => begin(true, !event.detail), { signal });
    $('replay').addEventListener('click', event => {
      focusAfter = !event.detail;
      settle(0);
    }, { signal });
    function showSection(section) {
      if (!section) return;
      target = opening && ['opening','transition'].includes(section) ? 0 : finish;
      if (loaded) settle(target);
    }
    function reveal(node) {
      if (node?.closest('#rings') && opening) {
        target = 2500;
        if (loaded) settle(target);
      } else showSection(node?.closest('#case') ? 'opening' : 'couple');
    }
    const observer = new ResizeObserver(fit);
    observer.observe(root);
    signal.addEventListener('abort', () => {
      observer.disconnect();
      cancelAnimationFrame(animation);
    }, { once:true });
    const art = Promise.all([...root.querySelectorAll('img')].map(artwork));
    window.EA_REQUIRE_OPENING_ARTWORK?.(art);
    const fonts = Promise.all(Array.from(document.fonts, font => font.load().catch(() => null)));
    const ready = Promise.all([art, fonts]).then(() => {
      if (signal.aborted) return;
      loaded = true;
      settle(target);
      if (target) fit();
      document.documentElement.removeAttribute('data-waiting');
      if (pending && !builder && !card) begin(pending === 'skip', false);
    });
    return { ready, showSection, reveal, isInside:() => root.dataset.scene === 'open' };
  };
})();
