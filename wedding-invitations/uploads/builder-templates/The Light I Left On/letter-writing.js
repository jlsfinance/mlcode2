/* The pencil writes only while its own paper is visible. Glyph geometry is
   measured on open/real width changes, never inside the animation clock. */
(() => {
  'use strict';
  if (window.LightPersonalization.isCardPreview) return;
  const letter = document.querySelector('[data-am-letter]');
  if (!letter) return;
  const desk = letter.closest('.am-letter-desk');
  const sheet = letter.querySelector('.am-letter-sheet');
  const pencil = desk.querySelector('.am-pencil');
  const summary = letter.querySelector('summary');
  const reduced = window.LightPersonalization.motionPreference();
  const dialog = document.querySelector('[data-am-memory-dialog]');
  if (!sheet || !pencil) return;
  const UNROLL = 1250, LIFT = 650, RETURN = 700;
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const ease = n => n * n * (3 - 2 * n);
  const mix = (a, b, n) => a + (b - a) * n;
  const words = [], paragraphs = [];
  let phase = 'closed', raf = 0, lastTime = null, phaseTime = 0, writtenTime = 0;
  let complete = false, visible = false, pageHidden = false, geometry = null, cursor = 0;
  let foldedHeight = 0;
  let frames = 0, measures = 0, generation = 0, sparkIndex = 0, emissionTime = 0;
  let rest = { x: 0, y: 222, angle: -16 }, tip = { x: 0, y: 222, angle: -16 };
  let liftFrom = null, liftTo = null, returnFrom = null, observedWidth = 0;
  let observer, resizeObserver;

  const shell = document.createElement('div'); shell.className = 'lw-paper-shell';
  const reveal = document.createElement('div'); reveal.className = 'lw-paper-reveal';
  sheet.before(shell); shell.append(reveal); reveal.append(sheet);
  const curl = document.createElement('i'); curl.className = 'lw-paper-curl'; curl.setAttribute('aria-hidden', 'true'); shell.append(curl);
  const anchor = document.createElement('div'); anchor.className = 'lw-pencil-anchor'; anchor.setAttribute('aria-hidden', 'true');
  pencil.before(anchor); anchor.append(pencil);
  const glow = document.createElement('i'); glow.className = 'lw-nib-glow'; glow.setAttribute('aria-hidden', 'true'); desk.append(glow);
  const sparks = Array.from({ length: 7 }, (_, i) => {
    const node = document.createElement('i'); node.className = 'lw-spark'; node.setAttribute('aria-hidden', 'true'); desk.append(node);
    return { node, alive: false, age: 0, life: 510 + i % 3 * 70, x: 0, y: 0, dx: (i % 3 - 1) * 7 - 4, dy: -8 - i % 4 * 3 };
  });

  sheet.querySelectorAll('p').forEach(p => {
    const readable = document.createElement('span'); readable.className = 'lw-readable';
    // These original nodes remain the canonical text. The asynchronous scene
    // controller may safely personalize data-to/from without deleting ink tokens.
    while (p.firstChild) readable.append(p.firstChild);
    const visual = document.createElement('span'); visual.className = 'lw-ink-visual'; visual.setAttribute('aria-hidden', 'true');
    p.append(readable, visual);
    paragraphs.push({ readable, visual, source: null, words: [] });
  });
  function syncText() {
    if (!paragraphs.some(p => p.source !== p.readable.innerHTML)) return false;
    words.length = 0;
    paragraphs.forEach((p, paragraphIndex) => {
      p.source = p.readable.innerHTML; p.words = [];
      p.visual.replaceChildren(...Array.from(p.readable.childNodes, node => node.cloneNode(true)));
      p.visual.querySelectorAll('[data-to],[data-from]').forEach(name => {
        name.removeAttribute('data-to'); name.removeAttribute('data-from'); name.classList.add('lw-person-name');
      });
      p.visual.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      const walker = document.createTreeWalker(p.visual, NodeFilter.SHOW_TEXT), nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(text => {
        const fragment = document.createDocumentFragment();
        text.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { fragment.append(document.createTextNode(part)); return; }
          const span = document.createElement('span'); span.className = 'lw-ink-word'; span.textContent = part;
          fragment.append(span);
          const word = { node: span, text: part, paragraph: paragraphIndex, glyphs: [], left: 0, width: 1 };
          words.push(word); p.words.push(word);
        });
        text.replaceWith(fragment);
      });
    });
    cursor = 0;
    return true;
  }
  syncText();
  desk.classList.add('lw-ready');
  letter.open = false;
  delete letter.dataset.unfolding;

  function setPhase(next) {
    phase = next; phaseTime = 0;
    letter.dataset.letterPhase = next; desk.dataset.letterPhase = next;
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; lastTime = null; }
  function moving() { return ['unrolling', 'lifting', 'writing', 'returning'].includes(phase); }
  function blocked() { return !letter.open || !visible || document.hidden || pageHidden || Boolean(dialog && dialog.open) || Boolean(letter.closest('[hidden]')); }
  function canRun() { return moving() && !reduced.matches && !blocked(); }
  function movePencil(point) {
    tip = { x: point.x, y: point.y, angle: point.angle };
    anchor.style.transform = `translate3d(${point.x.toFixed(2)}px,${point.y.toFixed(2)}px,0) rotate(${point.angle.toFixed(2)}deg)`;
  }
  function hideSparks() { glow.style.opacity = '0'; sparks.forEach(s => { s.alive = false; s.node.style.opacity = '0'; }); }
  function restPencil() { movePencil(rest); hideSparks(); }
  function revealAll() { words.forEach(word => { word.node.style.clipPath = 'none'; }); }
  function concealAll() { words.forEach(word => { word.node.style.clipPath = 'inset(0 100% 0 0)'; }); }
  function visibleAtOpen(rect) { return rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth; }
  function measure() {
    if (!letter.open || !letter.getClientRects().length) return false;
    syncText();
    // Restore the untransformed page just for this single read batch. No layout
    // reads occur after the clock begins to move the pencil or curled edge.
    shell.style.transform = 'none';
    const deskBox = desk.getBoundingClientRect(), sheetBox = sheet.getBoundingClientRect();
    const height = sheet.offsetHeight, width = desk.clientWidth;
    const glyphs = [], range = document.createRange();
    let units = 0;
    paragraphs.forEach(paragraph => {
      paragraph.words.forEach(word => {
        const box = word.node.getBoundingClientRect();
        word.left = box.left - deskBox.left; word.width = Math.max(1, box.width); word.glyphs = [];
        let offset = 0;
        Array.from(word.text).forEach((character, index, characters) => {
          range.setStart(word.node.firstChild, offset); offset += character.length; range.setEnd(word.node.firstChild, offset);
          const rect = range.getBoundingClientRect();
          const glyph = { word, start: units, end: units + 1, x0: rect.left - deskBox.left, x1: rect.right - deskBox.left,
            y: rect.bottom - deskBox.top - rect.height * .19, last: index === characters.length - 1 };
          word.glyphs.push(glyph); glyphs.push(glyph); units += 1;
        });
        units += /[.!?…]$/.test(word.text) ? 3.1 : /[,;:]$/.test(word.text) ? 1.6 : .45;
      });
      units += 6;
    });
    range.detach();
    rest = { x: width - 14, y: width <= 350 ? 210 : 222, angle: -16 };
    observedWidth = width;
    geometry = { glyphs, units: Math.max(1, units - 6), height, width,
      foldHeight: foldedHeight || parseFloat(getComputedStyle(desk).getPropertyValue('--lw-fold-height')) || 240,
      duration: clamp(units * 29, 20000, 30000), sheetLeft: sheetBox.left - deskBox.left, sheetTop: sheetBox.top - deskBox.top };
    measures++;
    visible = visibleAtOpen(sheetBox);
    cursor = 0;
    if (complete) revealAll();
    else renderInk(false);
    return true;
  }
  function inkPoint(amount) {
    const list = geometry.glyphs;
    if (!list.length) return { x: rest.x, y: rest.y, angle: 18, drawing: false };
    while (cursor < list.length && amount >= list[cursor].end) {
      const ended = list[cursor];
      const fraction = clamp((ended.x1 - ended.word.left) / ended.word.width);
      ended.word.node.style.clipPath = ended.last ? 'none' : `inset(0 ${(1 - fraction) * 100}% 0 0)`;
      cursor++;
    }
    if (cursor >= list.length) { const last = list[list.length - 1]; return { x: last.x1, y: last.y, angle: 18, drawing: false }; }
    const glyph = list[cursor];
    if (amount < glyph.start) {
      const previous = list[Math.max(0, cursor - 1)];
      const t = ease(clamp((amount - previous.end) / Math.max(.1, glyph.start - previous.end)));
      return { x: mix(previous.x1, glyph.x0, t), y: mix(previous.y, glyph.y, t) - Math.sin(t * Math.PI) * 9, angle: mix(18, 23, Math.sin(t * Math.PI)), drawing: false };
    }
    const progress = clamp(amount - glyph.start), x = mix(glyph.x0, glyph.x1, progress);
    const fraction = clamp((x - glyph.word.left) / glyph.word.width);
    glyph.word.node.style.clipPath = `inset(0 ${(1 - fraction) * 100}% 0 0)`;
    return { x, y: glyph.y + Math.sin(progress * Math.PI * 2) * .65, angle: 18 + Math.sin(progress * Math.PI) * .7, drawing: true };
  }
  function renderInk(move = true) {
    if (!geometry) return null;
    const point = inkPoint(clamp(writtenTime / geometry.duration) * geometry.units);
    if (move) movePencil(point);
    return point;
  }
  function trail(delta, point) {
    const drawing = point && point.drawing;
    glow.style.opacity = drawing ? '.85' : '0';
    if (drawing) glow.style.transform = `translate3d(${point.x}px,${point.y}px,0)`;
    emissionTime += delta;
    if (drawing && emissionTime >= 85) {
      emissionTime = 0;
      const spark = sparks[sparkIndex++ % sparks.length];
      spark.alive = true; spark.age = 0; spark.x = point.x; spark.y = point.y;
    }
    sparks.forEach(spark => {
      if (!spark.alive) return;
      spark.age += delta;
      const age = clamp(spark.age / spark.life);
      if (age >= 1) { spark.alive = false; spark.node.style.opacity = '0'; return; }
      spark.node.style.opacity = String(Math.sin(Math.PI * age) * .8);
      spark.node.style.transform = `translate3d(${spark.x + spark.dx * age}px,${spark.y + spark.dy * age}px,0) scale(${1 - age * .65}) rotate(${age * 70}deg)`;
    });
  }
  function drawUnroll() {
    const t = ease(clamp(phaseTime / UNROLL));
    const edge = mix(geometry.foldHeight, geometry.height + 28, t);
    shell.style.setProperty('--lw-paper-edge', `${edge.toFixed(2)}px`);
    shell.style.transform = `scaleX(${mix(.92, 1, t).toFixed(4)})`;
    curl.style.opacity = String(t < .86 ? 1 : (1 - t) / .14);
    curl.style.scale = `1 ${mix(1, .25, Math.max(0, (t - .8) / .2))}`;
  }
  function beginLift() {
    setPhase('lifting'); liftFrom = { ...rest }; liftTo = renderInk(false) || { ...rest };
  }
  function settle() {
    stop(); complete = true;
    if (geometry) {
      writtenTime = geometry.duration; shell.style.setProperty('--lw-paper-edge', `${geometry.height + 28}px`);
    }
    shell.style.transform = 'none'; curl.style.opacity = '0'; revealAll(); restPencil(); setPhase(letter.open ? 'complete' : 'closed');
  }
  function paint(delta) {
    phaseTime += delta;
    if (phase === 'unrolling') {
      drawUnroll();
      if (phaseTime >= UNROLL) { shell.style.transform = 'none'; curl.style.opacity = '0'; if (complete) settle(); else beginLift(); }
    } else if (phase === 'lifting') {
      const t = ease(clamp(phaseTime / LIFT));
      movePencil({ x: mix(liftFrom.x, liftTo.x, t), y: mix(liftFrom.y, liftTo.y, t) - Math.sin(t * Math.PI) * 42, angle: mix(liftFrom.angle, 18, t) });
      if (phaseTime >= LIFT) { setPhase('writing'); emissionTime = 0; }
    } else if (phase === 'writing') {
      writtenTime = Math.min(geometry.duration, writtenTime + delta);
      const point = renderInk(); trail(delta, point);
      if (writtenTime >= geometry.duration) { revealAll(); returnFrom = { ...tip }; setPhase('returning'); glow.style.opacity = '0'; }
    } else if (phase === 'returning') {
      const t = ease(clamp(phaseTime / RETURN));
      movePencil({ x: mix(returnFrom.x, rest.x, t), y: mix(returnFrom.y, rest.y, t) - Math.sin(t * Math.PI) * 34, angle: mix(returnFrom.angle, rest.angle, t) });
      trail(delta, null);
      if (phaseTime >= RETURN) settle();
    }
  }
  function tick(time) {
    raf = 0;
    if (!canRun()) { lastTime = null; return; }
    const delta = lastTime === null ? 0 : Math.min(50, Math.max(0, time - lastTime));
    lastTime = time; frames++; paint(delta);
    schedule();
  }
  function schedule() { if (!raf && canRun()) raf = requestAnimationFrame(tick); }
  function syncVisibility() {
    if (!canRun()) { stop(); glow.style.opacity = '0'; }
    else { lastTime = null; schedule(); }
  }
  function open() {
    generation++; stop(); hideSparks(); delete letter.dataset.unfolding;
    summary.setAttribute('aria-label', 'Fold this little letter'); summary.dataset.amCueUsed = 'true';
    letter.dataset.opened = 'true';
    if (!measure()) { revealAll(); setPhase('complete'); complete = true; return; }
    restPencil();
    if (reduced.matches || letter.dataset.lightPreview === 'true') { settle(); return; }
    setPhase('unrolling'); drawUnroll(); schedule();
  }
  function close() {
    generation++; stop(); hideSparks(); setPhase('closed'); restPencil();
    shell.style.transform = 'none'; shell.style.removeProperty('--lw-paper-edge'); curl.style.opacity = '0';
    delete letter.dataset.unfolding; letter.dataset.opened = 'false'; summary.setAttribute('aria-label', 'Open this little letter');
  }
  function reset() {
    delete letter.dataset.lightPreview;
    generation++; stop(); complete = false; writtenTime = 0; cursor = 0; geometry = null;
    letter.open = false; close(); concealAll(); delete summary.dataset.amCueUsed;
  }
  function resize() {
    const width = desk.clientWidth;
    if (!width || width === observedWidth) return;
    observedWidth = width; rest = { x: width - 14, y: width <= 350 ? 210 : 222, angle: -16 };
    if (!letter.open) { restPencil(); geometry = null; return; }
    const token = generation;
    stop();
    if (!measure() || token !== generation) return;
    if (phase === 'unrolling') drawUnroll();
    else {
      shell.style.setProperty('--lw-paper-edge', `${geometry.height + 28}px`);
      if (phase === 'writing') renderInk();
      else if (phase === 'lifting') { liftTo = renderInk(false); }
      else if (phase === 'complete') restPencil();
    }
    schedule();
  }
  // Capture the real paper before the native details toggle replaces it with
  // the small close control. Long names may make the closed paper taller.
  summary.addEventListener('click', () => { if (!letter.open) foldedHeight = summary.offsetHeight; }, { capture: true });
  letter.addEventListener('toggle', () => { if (letter.open) open(); else close(); });
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; syncVisibility(); }, { threshold: 0 });
    observer.observe(letter);
  } else visible = true;
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(resize); resizeObserver.observe(desk);
  } else window.addEventListener('resize', resize, { passive: true });
  if (dialog && 'MutationObserver' in window) new MutationObserver(syncVisibility).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  if ('MutationObserver' in window) {
    const textObserver = new MutationObserver(() => {
      if (!letter.open) return; // Opening always reconciles the latest names.
      const progress = geometry ? clamp(writtenTime / geometry.duration) : 0;
      stop();
      if (!measure()) return;
      writtenTime = geometry.duration * progress; cursor = 0;
      if (phase === 'unrolling') drawUnroll();
      else {
        shell.style.setProperty('--lw-paper-edge', `${geometry.height + 28}px`);
        if (complete) revealAll(); else renderInk(phase === 'writing');
        if (phase === 'lifting') liftTo = renderInk(false);
      }
      schedule();
    });
    paragraphs.forEach(p => textObserver.observe(p.readable, { subtree: true, childList: true, characterData: true }));
  }
  document.addEventListener('visibilitychange', syncVisibility);
  window.addEventListener('pagehide', () => { pageHidden = true; syncVisibility(); });
  window.addEventListener('pageshow', () => { pageHidden = false; syncVisibility(); });
  const preference = () => { if (reduced.matches && letter.open) settle(); else syncVisibility(); };
  if (reduced.addEventListener) reduced.addEventListener('change', preference); else reduced.addListener(preference);
  if (document.fonts) document.fonts.ready.then(() => {
    if (!letter.open) return;
    const token = generation; stop();
    if (measure() && token === generation) {
      if (phase === 'unrolling') drawUnroll();
      else {
        shell.style.setProperty('--lw-paper-edge', `${geometry.height + 28}px`);
        // A late handwriting font can move the first glyph while the pencil lifts.
        if (phase === 'lifting') liftTo = renderInk(false);
      }
      schedule();
    }
  });
  setPhase('closed');
  window.LetterWriting = {
    reset, syncVisibility,
    preview() { letter.dataset.lightPreview = 'true'; letter.open = true; open(); },
    getSnapshot: () => ({ phase, open: letter.open, complete, visible, paused: moving() && !canRun(), pendingFrame: Boolean(raf),
      progress: complete ? 1 : geometry ? clamp(writtenTime / geometry.duration) : 0,
      phaseElapsed: phaseTime, writingElapsed: writtenTime, writingDuration: geometry ? geometry.duration : 0,
      durations: { unroll: UNROLL, lift: LIFT, returning: RETURN }, frames, measurements: measures,
      glyphs: geometry ? geometry.glyphs.length : 0, words: words.length, sparkCount: sparks.length,
      activeSparks: sparks.filter(spark => spark.alive).length, tip: { ...tip }, rest: { ...rest }, nativeScroll: true,
      reducedMotion: reduced.matches, retainedHeight: geometry ? geometry.height : 0, foldedHeight: geometry ? geometry.foldHeight : foldedHeight })
  };
})();
