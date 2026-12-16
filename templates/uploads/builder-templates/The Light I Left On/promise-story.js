/* One firefly, three promises. Native scroll chooses which card can move;
   there is no completion gate and no frame loop while the cards are at rest. */
(() => {
  'use strict';
  if (window.LightPersonalization.isCardPreview) return;
  const bundle = document.querySelector('[data-am-promises]');
  if (!bundle) return;
  const stage = bundle.closest('.am-promise-stage');
  const knot = bundle.querySelector('summary');
  const papers = bundle.querySelector('.am-promise-papers');
  const reduced = window.LightPersonalization.motionPreference();
  const dialog = document.querySelector('[data-am-memory-dialog]');
  const bandLeft = bundle.querySelector('.am-promise-band-left'), bandRight = bundle.querySelector('.am-promise-band-right');
  const bowLeft = bundle.querySelector('.am-bow-left'), bowRight = bundle.querySelector('.am-bow-right');
  const UNTIE = 650, RELEASE = 380, DROP = 850, ARRIVE = 500, LEAVE = 450;
  const clamp = (n, low = 0, high = 1) => Math.max(low, Math.min(high, n));
  const ease = n => n * n * (3 - 2 * n);
  const mix = (a, b, t) => a + (b - a) * t;
  let raf = 0, lastTime = null, active = null, phase = 'closed', ribbonTime = 0;
  let knotVisible = false, pageHidden = false, observedWidth = 0, frames = 0, measures = 0;
  let emissionTime = 0, sparkIndex = 0, bundleScrollY = 0, observer, resizeObserver;
  const svgNS = 'http://www.w3.org/2000/svg';

  function makeGuide(text) {
    const guide = document.createElement('p'); guide.className = 'ps-scroll-guide';
    guide.innerHTML = '<svg viewBox="0 0 44 44" aria-hidden="true" focusable="false"><path class="ps-scroll-arrow" d="M19 13V4M15 8L19 4L23 8"/><g class="ps-scroll-finger"><path d="M16 30V18C16 14 22 14 22 18V26L24 23C25 21 29 22 29 25L31 24C34 24 35 26 35 29V34C35 37 33 39 32 41H21L15 35C12 32 10 29 12 28C13 27 15 29 16 30Z"/><path d="M22 26V29M29 26V30"/></g></svg>';
    const copy = document.createElement('span'); copy.textContent = text; guide.append(copy);
    return guide;
  }
  const bundleGuide = makeGuide('Swipe up for the little promises'); bundleGuide.classList.add('ps-bundle-guide'); knot.after(bundleGuide);
  const cards = Array.from(papers.querySelectorAll('.am-promise-slip'), (node, index) => {
    const slot = document.createElement('div'); slot.className = 'ps-card-slot'; slot.dataset.psSlot = String(index);
    node.before(slot); slot.append(node);
    const tether = document.createElement('span'); tether.className = 'ps-card-tether'; tether.setAttribute('aria-hidden', 'true');
    tether.innerHTML = '<i class="ps-tether-left"></i><i class="ps-tether-right"></i><i class="ps-tether-knot"></i>'; node.append(tether);
    const guide = makeGuide(index === 2 ? 'Swipe up whenever you like' : 'Swipe up for the next little promise'); slot.append(guide);
    const record = { node, slot, guide, index, phase: 'waiting', elapsed: 0, inkTime: 0, geometry: null, cursor: 0,
      visible: false, ratio: 0, complete: false, items: [], words: [], tip: { x: 0, y: 0 }, scrollStart: 0,
      angle: [-1.3, 1.1, -.6][index], dropY: [-84, -64, -72][index], tether,
      tetherLeft: tether.querySelector('.ps-tether-left'), tetherRight: tether.querySelector('.ps-tether-right'), tetherKnot: tether.querySelector('.ps-tether-knot') };
    node.dataset.psCard = String(index); node.dataset.psPhase = 'waiting'; node.style.setProperty('--ps-rest-angle', `${record.angle}deg`);
    node.querySelectorAll('p,.am-promise-postscript').forEach(item => {
      const readable = document.createElement('span'); readable.className = 'ps-readable';
      while (item.firstChild) readable.append(item.firstChild);
      const visual = document.createElement('span'); visual.className = 'ps-ink-visual'; visual.setAttribute('aria-hidden', 'true');
      item.append(readable, visual); record.items.push({ readable, visual, source: null, words: [] });
    });
    return record;
  });
  const fly = document.createElement('span'); fly.className = 'ps-firefly'; fly.setAttribute('aria-hidden', 'true');
  const art = document.createElementNS(svgNS, 'svg'); art.setAttribute('viewBox', '0 0 24 28'); art.setAttribute('focusable', 'false');
  art.innerHTML = '<g class="ps-wings"><path class="ps-wing" d="M12 16C3 19 1 8 5 7C9 6 11 11 12 16Z"/><path class="ps-wing" d="M12 16C21 19 23 8 19 7C15 6 13 11 12 16Z"/></g><path class="ps-antennae" d="M11 12L8 9M13 12L16 9"/><ellipse class="ps-body" cx="12" cy="15" rx="2.1" ry="4.1"/><ellipse class="ps-light" cx="12" cy="20" rx="3.1" ry="3.8"/>';
  fly.append(art); papers.append(fly);
  const sparks = Array.from({ length: 5 }, (_, i) => {
    const node = document.createElement('i'); node.className = 'ps-glimmer'; node.setAttribute('aria-hidden', 'true'); papers.append(node);
    return { node, alive: false, age: 0, life: 390 + i % 3 * 65, x: 0, y: 0, dx: -4 - i % 3 * 3, dy: -5 - i % 4 * 2 };
  });

  function syncText(card) {
    if (!card.items.some(item => item.source !== item.readable.innerHTML)) return false;
    card.words.length = 0;
    card.items.forEach(item => {
      item.source = item.readable.innerHTML; item.words = [];
      item.visual.replaceChildren(...Array.from(item.readable.childNodes, node => node.cloneNode(true)));
      item.visual.querySelectorAll('[data-to],[data-from],[id]').forEach(node => { node.removeAttribute('data-to'); node.removeAttribute('data-from'); node.removeAttribute('id'); });
      const walker = document.createTreeWalker(item.visual, NodeFilter.SHOW_TEXT), nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(text => {
        const fragment = document.createDocumentFragment();
        text.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { fragment.append(document.createTextNode(part)); return; }
          const word = document.createElement('span'); word.className = 'ps-ink-word'; word.textContent = part; fragment.append(word);
          const entry = { node: word, text: part, left: 0, width: 1 }; card.words.push(entry); item.words.push(entry);
        });
        text.replaceWith(fragment);
      });
    });
    card.cursor = 0; card.geometry = null;
    return true;
  }
  cards.forEach(syncText);
  stage.classList.add('ps-ready'); bundle.open = false; delete bundle.dataset.untying;

  function setPhase(value) { phase = value; bundle.dataset.psPhase = value; }
  function setCardPhase(card, value) { card.phase = value; card.elapsed = 0; card.node.dataset.psPhase = value; if (active === card) setPhase(value); }
  function blocked() { return !bundle.open || document.hidden || pageHidden || Boolean(dialog && dialog.open) || Boolean(bundle.closest('[hidden]')); }
  function hideFly() {
    fly.dataset.active = 'false'; fly.style.opacity = '0'; fly.style.transform = 'translate3d(0,0,0)';
    sparks.forEach(s => { s.alive = false; s.node.style.opacity = '0'; s.node.style.transform = 'translate3d(0,0,0)'; });
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; lastTime = null; fly.dataset.active = 'false'; }
  function canRun() { return !reduced.matches && !blocked() && (phase === 'untying' ? knotVisible : Boolean(active && active.visible && !active.complete)); }
  function showAll(card) { card.words.forEach(word => word.node.style.clipPath = 'none'); }
  function restCard(card) { card.node.style.transform = `rotate(${card.angle}deg)`; card.node.style.opacity = '1'; card.tether.style.opacity = '0'; }
  function measure(card) {
    if (!bundle.open || !card.node.getClientRects().length) return false;
    syncText(card);
    card.node.style.transform = 'none';
    const box = card.node.getBoundingClientRect();
    const originX = box.left + card.node.clientLeft, originY = box.top + card.node.clientTop;
    const range = document.createRange(), glyphs = []; let units = 0;
    card.items.forEach(item => {
      item.words.forEach(word => {
        const rect = word.node.getBoundingClientRect(); word.left = rect.left - originX; word.width = Math.max(1, rect.width);
        let offset = 0;
        Array.from(word.text).forEach((character, i, characters) => {
          range.setStart(word.node.firstChild, offset); offset += character.length; range.setEnd(word.node.firstChild, offset);
          const glyph = range.getBoundingClientRect();
          glyphs.push({ word, start: units, end: units + 1, x0: glyph.left - originX, x1: glyph.right - originX,
            y: glyph.bottom - originY - glyph.height * .19, last: i === characters.length - 1 }); units += 1;
        });
        units += /[.!?…]$/.test(word.text) ? 2.6 : /[,;:]$/.test(word.text) ? 1.4 : .4;
      });
      units += 6;
    });
    range.detach();
    card.geometry = { glyphs, units: Math.max(1, units - 6), width: card.node.clientWidth, height: card.node.clientHeight,
      duration: clamp(units * 52, 6500, 10500) };
    card.cursor = 0; measures++;
    if (card.complete) showAll(card); else inkPoint(card);
    drawPose(card);
    return true;
  }
  function inkPoint(card) {
    const geometry = card.geometry, amount = clamp(card.inkTime / geometry.duration) * geometry.units, glyphs = geometry.glyphs;
    if (!glyphs.length) return { x: geometry.width / 2, y: 80, drawing: false };
    while (card.cursor < glyphs.length && amount >= glyphs[card.cursor].end) {
      const glyph = glyphs[card.cursor++], fraction = clamp((glyph.x1 - glyph.word.left) / glyph.word.width);
      glyph.word.node.style.clipPath = glyph.last ? 'none' : `inset(0 ${(1 - fraction) * 100}% 0 0)`;
    }
    if (card.cursor >= glyphs.length) { const glyph = glyphs[glyphs.length - 1]; return { x: glyph.x1, y: glyph.y, drawing: false }; }
    const glyph = glyphs[card.cursor];
    if (amount < glyph.start) {
      const previous = glyphs[Math.max(0, card.cursor - 1)], t = ease(clamp((amount - previous.end) / Math.max(.1, glyph.start - previous.end)));
      return { x: mix(previous.x1, glyph.x0, t), y: mix(previous.y, glyph.y, t) - Math.sin(t * Math.PI) * 12, drawing: false };
    }
    const t = clamp(amount - glyph.start), x = mix(glyph.x0, glyph.x1, t), fraction = clamp((x - glyph.word.left) / glyph.word.width);
    glyph.word.node.style.clipPath = `inset(0 ${(1 - fraction) * 100}% 0 0)`;
    return { x, y: glyph.y + Math.sin(t * Math.PI * 2) * .5, drawing: true };
  }
  function moveFly(point, opacity = 1) {
    fly.style.transform = `translate3d(${point.x.toFixed(2)}px,${point.y.toFixed(2)}px,0)`;
    fly.style.opacity = String(opacity); if (active) active.tip = { x: point.x, y: point.y };
  }
  function trail(delta, point) {
    emissionTime += delta;
    if (point && point.drawing && emissionTime >= 95) {
      emissionTime = 0; const spark = sparks[sparkIndex++ % sparks.length];
      spark.alive = true; spark.age = 0; spark.x = point.x; spark.y = point.y;
    }
    sparks.forEach(spark => {
      if (!spark.alive) return;
      spark.age += delta; const t = clamp(spark.age / spark.life);
      if (t >= 1) { spark.alive = false; spark.node.style.opacity = '0'; return; }
      spark.node.style.opacity = String(Math.sin(t * Math.PI) * .85);
      spark.node.style.transform = `translate3d(${spark.x + spark.dx * t}px,${spark.y + spark.dy * t}px,0) scale(${1 - t * .6}) rotate(${t * 60}deg)`;
    });
  }
  function drawRibbon() {
    const t = ease(clamp(ribbonTime / UNTIE));
    bandLeft.style.transform = `translate(${-9 * t}px,${6 * t}px) rotate(${-12 * t}deg)`;
    bandRight.style.transform = `translate(${9 * t}px,${6 * t}px) rotate(${12 * t}deg)`;
    bowLeft.style.transform = `translate(${-12 * t}px,${5 * t}px) rotate(${-24 * t}deg)`;
    bowRight.style.transform = `translate(${12 * t}px,${5 * t}px) rotate(${24 * t}deg)`;
  }
  function drawPose(card) {
    if (card.phase === 'releasing') {
      const t = ease(clamp(card.elapsed / RELEASE));
      card.node.style.opacity = String(clamp(card.elapsed / 90));
      card.node.style.transform = `translateY(${card.dropY}px) rotate(${card.angle + (card.index === 1 ? -6 : 6)}deg)`;
      card.tether.style.opacity = String(1 - clamp((t - .65) / .35));
      card.tetherLeft.style.transform = `translate(${-21 * t}px,${-9 * t}px) rotate(${-28 * t}deg)`;
      card.tetherRight.style.transform = `translate(${21 * t}px,${-9 * t}px) rotate(${28 * t}deg)`;
      card.tetherKnot.style.opacity = String(1 - clamp((t - .3) / .3));
      return;
    }
    card.tether.style.opacity = '0';
    if (card.phase !== 'dropping') { if (card.phase !== 'waiting') restCard(card); else { card.node.style.opacity = '0'; card.node.style.transform = `translateY(${card.dropY}px) rotate(${card.angle + 6}deg)`; } return; }
    const t = clamp(card.elapsed / DROP), first = ease(clamp(t / .76)), settle = ease(clamp((t - .76) / .24));
    const y = t < .76 ? mix(card.dropY, 5, first) : mix(5, 0, settle);
    const angle = t < .76 ? mix(card.angle + (card.index === 1 ? -6 : 6), card.angle - .7, first) : mix(card.angle - .7, card.angle, settle);
    card.node.style.transform = `translate3d(${mix(card.index === 1 ? 7 : -7, 0, first)}px,${y}px,0) rotate(${angle}deg)`;
    // Release already revealed the paper; keep it solid throughout the fall.
    card.node.style.opacity = '1';
  }
  function updateGuides() {
    const available = !blocked();
    bundleGuide.dataset.psVisible = String(available && knotVisible && phase !== 'untying');
    bundleGuide.dataset.psMoving = String(available && knotVisible && phase !== 'untying' && bundleGuide.dataset.psSeen !== 'true' && !reduced.matches);
    cards.forEach(card => {
      const show = available && card.visible && !['waiting', 'releasing', 'dropping'].includes(card.phase);
      card.guide.dataset.psVisible = String(show);
      card.guide.dataset.psMoving = String(show && card.guide.dataset.psSeen !== 'true' && !reduced.matches);
    });
  }
  function selectCard() {
    const candidates = cards.filter(card => card.visible && !card.complete).sort((a, b) => b.ratio - a.ratio || a.index - b.index);
    let chosen = candidates[0] || null;
    if (active && active.visible && !active.complete && active.ratio >= .25 && (!chosen || chosen.ratio <= active.ratio + .2)) chosen = active;
    if (chosen === active) { if (!chosen) setPhase(cards.every(card => card.complete) ? 'complete' : 'idle'); return; }
    hideFly(); active = chosen;
    if (!active) { setPhase(cards.every(card => card.complete) ? 'complete' : 'idle'); return; }
    if (!active.geometry && !measure(active)) { active.complete = true; setCardPhase(active, 'complete'); showAll(active); restCard(active); active = null; selectCard(); return; }
    active.node.append(fly, ...sparks.map(spark => spark.node));
    active.scrollStart = scrollY;
    if (active.phase === 'waiting') { setCardPhase(active, 'releasing'); drawPose(active); }
    else setPhase(active.phase);
  }
  function settleCard(card) { card.complete = true; if (card.geometry) card.inkTime = card.geometry.duration; setCardPhase(card, 'complete'); showAll(card); restCard(card); }
  function settleAll() {
    stop(); ribbonTime = UNTIE; drawRibbon(); hideFly(); cards.forEach(settleCard); active = null;
    setPhase(bundle.open ? 'complete' : 'closed'); updateGuides();
  }
  function paint(delta) {
    if (phase === 'untying') {
      ribbonTime = Math.min(UNTIE, ribbonTime + delta); drawRibbon();
      if (ribbonTime >= UNTIE) { setPhase('idle'); selectCard(); updateGuides(); }
      return;
    }
    const card = active; if (!card) return;
    card.elapsed += delta;
    if (card.phase === 'releasing') {
      drawPose(card);
      if (card.elapsed >= RELEASE) { card.tether.style.opacity = '0'; setCardPhase(card, 'dropping'); }
    } else if (card.phase === 'dropping') {
      drawPose(card);
      if (card.elapsed >= DROP) { restCard(card); setCardPhase(card, 'arriving'); updateGuides(); }
    } else if (card.phase === 'arriving') {
      const t = ease(clamp(card.elapsed / ARRIVE)), target = inkPoint(card);
      moveFly({ x: mix(card.geometry.width * .73, target.x, t), y: mix(-24, target.y, t) - Math.sin(t * Math.PI) * 19 }, clamp(t * 3));
      if (card.elapsed >= ARRIVE) { setCardPhase(card, 'writing'); emissionTime = 0; }
    } else if (card.phase === 'writing') {
      card.inkTime = Math.min(card.geometry.duration, card.inkTime + delta);
      const point = inkPoint(card); moveFly(point); trail(delta, point);
      if (card.inkTime >= card.geometry.duration) { showAll(card); card.leaveFrom = { ...card.tip }; setCardPhase(card, 'leaving'); }
    } else if (card.phase === 'leaving') {
      const t = ease(clamp(card.elapsed / LEAVE));
      moveFly({ x: mix(card.leaveFrom.x, card.geometry.width - 3, t), y: card.leaveFrom.y - 36 * t - Math.sin(t * Math.PI) * 13 }, 1 - t);
      trail(delta, null);
      if (card.elapsed >= LEAVE) { settleCard(card); hideFly(); active = null; selectCard(); updateGuides(); }
    }
  }
  function schedule() {
    if (!raf && canRun()) { fly.dataset.active = String(Boolean(active && ['arriving', 'writing', 'leaving'].includes(active.phase))); raf = requestAnimationFrame(tick); }
  }
  function tick(time) {
    raf = 0;
    if (!canRun()) { lastTime = null; fly.dataset.active = 'false'; return; }
    const delta = lastTime === null ? 0 : Math.min(50, Math.max(0, time - lastTime)); lastTime = time; frames++;
    paint(delta); schedule();
  }
  function syncVisibility() {
    stop();
    if (blocked()) { hideFly(); updateGuides(); return; }
    if (reduced.matches) { updateGuides(); return; }
    if (phase === 'untying' && !knotVisible && cards.some(card => card.visible)) { ribbonTime = UNTIE; drawRibbon(); setPhase('idle'); }
    if (phase !== 'untying') selectCard();
    updateGuides(); schedule();
  }
  function open() {
    stop(); hideFly(); active = null; delete bundle.dataset.untying;
    knot.setAttribute('aria-label', 'Fold these three little promises'); knot.dataset.amCueUsed = 'true';
    bundleScrollY = scrollY;
    cards.forEach(card => { syncText(card); if (card.complete) showAll(card); });
    if (reduced.matches || bundle.dataset.lightPreview === 'true' || !('IntersectionObserver' in window)) { settleAll(); return; }
    ribbonTime = 0; setPhase('untying'); drawRibbon(); syncVisibility();
  }
  function close() {
    stop(); hideFly(); active = null; setPhase('closed');
    [bandLeft, bandRight, bowLeft, bowRight].forEach(node => node.style.removeProperty('transform'));
    delete bundle.dataset.untying; knot.setAttribute('aria-label', 'Untie these three little promises'); updateGuides();
  }
  function reset() {
    delete bundle.dataset.lightPreview;
    stop(); bundle.open = false; close(); ribbonTime = 0;
    delete knot.dataset.amCueUsed; delete bundleGuide.dataset.psSeen;
    cards.forEach(card => {
      card.complete = false; card.inkTime = card.elapsed = card.cursor = 0; card.geometry = null;
      setCardPhase(card, 'waiting'); card.words.forEach(word => word.node.style.clipPath = 'inset(0 100% 0 0)');
      delete card.guide.dataset.psSeen; drawPose(card);
    });
  }
  function invalidateGeometry() {
    stop(); cards.forEach(card => { card.geometry = null; if (card.complete) showAll(card); });
    if (active && bundle.open) {
      if (!measure(active)) { settleCard(active); active = null; }
    }
    syncVisibility();
  }
  bundle.addEventListener('toggle', () => bundle.open ? open() : close());
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target === knot) knotVisible = entry.isIntersecting;
        else {
          const card = cards[Number(entry.target.dataset.psSlot)];
          card.ratio = entry.intersectionRatio; card.visible = entry.isIntersecting && card.ratio >= .12;
        }
      });
      syncVisibility();
    }, { threshold: [0, .12, .25, .4, .6, .8, 1] });
    observer.observe(knot); cards.forEach(card => observer.observe(card.slot));
  } else { knotVisible = true; cards.forEach(card => { card.visible = true; card.ratio = 1; }); }
  function resize() { const width = stage.clientWidth; if (width && width !== observedWidth) { observedWidth = width; invalidateGeometry(); } }
  if ('ResizeObserver' in window) { resizeObserver = new ResizeObserver(resize); resizeObserver.observe(stage); }
  else window.addEventListener('resize', resize, { passive: true });
  if ('MutationObserver' in window) {
    if (dialog) new MutationObserver(syncVisibility).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    const textObserver = new MutationObserver(() => { cards.forEach(syncText); invalidateGeometry(); });
    cards.forEach(card => card.items.forEach(item => textObserver.observe(item.readable, { childList: true, characterData: true, subtree: true })));
  }
  window.addEventListener('scroll', () => {
    if (!bundle.open || document.hidden || pageHidden) return;
    if (knotVisible && bundleGuide.dataset.psSeen !== 'true' && Math.abs(scrollY - bundleScrollY) >= 24) {
      bundleGuide.dataset.psSeen = 'true'; bundleGuide.dataset.psMoving = 'false';
    }
    cards.forEach(card => {
      if (card.visible && card.phase !== 'waiting' && card.guide.dataset.psSeen !== 'true' && Math.abs(scrollY - card.scrollStart) >= 24) {
        card.guide.dataset.psSeen = 'true'; card.guide.dataset.psMoving = 'false';
      }
    });
  }, { passive: true });
  document.addEventListener('visibilitychange', syncVisibility);
  window.addEventListener('pagehide', () => { pageHidden = true; syncVisibility(); });
  window.addEventListener('pageshow', () => { pageHidden = false; syncVisibility(); });
  const preference = () => { if (reduced.matches && bundle.open) settleAll(); else syncVisibility(); };
  if (reduced.addEventListener) reduced.addEventListener('change', preference); else reduced.addListener(preference);
  if (document.fonts) document.fonts.ready.then(() => { if (bundle.open) invalidateGeometry(); });
  setPhase('closed');
  window.PromiseStory = {
    reset, syncVisibility,
    preview() { bundle.dataset.lightPreview = 'true'; bundle.open = true; open(); },
    getSnapshot: () => ({ phase, open: bundle.open, activeCard: active ? active.index : null, pendingFrame: Boolean(raf), paused: !canRun(),
      visibleKnot: knotVisible, ribbonElapsed: ribbonTime, frames, measurements: measures, nativeScroll: true, reducedMotion: reduced.matches,
      durations: { untie: UNTIE, release: RELEASE, drop: DROP, arrive: ARRIVE, leave: LEAVE }, fireflyCount: 1, sparkCount: sparks.length,
      activeSparks: sparks.filter(spark => spark.alive).length,
      cards: cards.map(card => ({ index: card.index, phase: card.phase, complete: card.complete, visible: card.visible, ratio: card.ratio,
        elapsed: card.elapsed, writingElapsed: card.inkTime, writingDuration: card.geometry ? card.geometry.duration : 0,
        progress: card.complete ? 1 : card.geometry ? clamp(card.inkTime / card.geometry.duration) : 0,
        glyphs: card.geometry ? card.geometry.glyphs.length : 0, tip: { ...card.tip }, swipeHintSeen: card.guide.dataset.psSeen === 'true' })) })
  };
})();
