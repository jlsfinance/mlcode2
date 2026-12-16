(() => {
  'use strict';
  if(!window.GulistanTemplate)return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { n = clamp(n); return n * n * (3 - 2 * n); };
  const phase = (p, a, b) => ease((p - a) / (b - a));
  const still = () => reduced.matches || body.classList.contains('gentle');
  const paused = () => document.hidden || !body.classList.contains('entered') || body.classList.contains('motion-paused');
  const timings = {letter: 2200, scroll: 1950};
  const query = window.GulistanTemplate.params;
  const poseValue = query.get('materialPose');
  const reviewPose = poseValue !== null && Number.isFinite(+poseValue) ? clamp(+poseValue) : null;
  let raf = 0, last = 0, scrollIntent = 0, editorRecord;

  function artwork(src, className) {
    const image = document.createElement('img');
    image.src = src; image.alt = ''; image.className = className;
    image.draggable = false; image.loading = 'lazy';
    return image;
  }
  function letterLeaf(side) {
    const panel = document.createElement('span'); panel.className = 'material-leaf leaf-' + side;
    panel.append(artwork('assets/garden-letter.webp', 'leaf-paper'), artwork('assets/olive-bough.webp', 'leaf-botanical'));
    return panel;
  }
  const records = new Map();
  function createRecord(node) {
    const kind = node.dataset.material, family = kind === 'letter';
    const record = {node, kind, family, age: 0, target: 0, started: false, complete: false, manual: false, manualScroll: 0, manualIntent: 0, button: null};
    if (family) {
      const cover = document.createElement('div'); cover.className = 'material-cover'; cover.setAttribute('aria-hidden', 'true');
      cover.append(letterLeaf('top'), letterLeaf('bottom')); node.append(cover);
      record.words = $$('.ink', node);
    } else {
      record.words = $$('[data-scroll-ink]', node);
      record.content = $('.scroll-content', node); record.button = $('.scroll-open', node);
      record.button.addEventListener('click', () => {record.manual = true;record.manualScroll = scrollY;record.manualIntent = scrollIntent;queue();});
      // Art may still be loading or fail on a slow connection. It must never
      // block the live invitation or the guest's explicit Unroll action.
      $$('img', node).forEach(image => {image.addEventListener('load', queue);image.addEventListener('error', queue);});
    }
    node.addEventListener('focusin', e => {
      if (record.transferringFocus || e.target === record.button || record.button?.contains(e.target)) return;
      open(record, 'focus'); queue();
    });
    return record;
  }
  function ink(word, amount) {
    word.style.setProperty('--word-alpha', amount.toFixed(4));
    word.style.setProperty('--word-y', `${(1 - amount) * 10}px`);
    word.style.setProperty('--word-clip', `${(1 - amount) * 100}%`);
  }
  function paint(record) {
    const {node, family, age, words, button} = record;
    const p = clamp(age / timings[record.kind]);
    node.dataset.motionProgress = p.toFixed(4);
    node.dataset.motionState = record.complete ? 'open' : !record.started ? 'waiting' : record.target < p ? 'closing' : 'opening';
    if (family) {
      node.style.setProperty('--material-rise', `${(1 - ease(p)) * 10}px`);
      node.style.setProperty('--material-tilt', `${(1 - ease(p)) * 5}deg`);
      node.style.setProperty('--leaf-a', `${phase(p, .07, .75) * -111}deg`);
      node.style.setProperty('--leaf-b', `${phase(p, .15, .80) * 112}deg`);
      node.style.setProperty('--leaf-alpha', (1 - phase(p, .67, .84)).toFixed(4));
      node.style.setProperty('--foil-x', `${-110 + phase(p, .05, .68) * 230}%`);
      words.forEach((word, i) => ink(word, ease((age - 660 - i * 100) / 704)));
      node.classList.toggle('material-open', record.complete);
      return;
    }
    // The paper is revealed in place; only its actual brass lower roller travels.
    // Its reading space is reserved, so the following event never jumps upward.
    const unroll = phase(p, .04, .68);
    node.style.setProperty('--paper-clip', `${(1 - unroll) * 90}%`);
    node.style.setProperty('--roll-y', `${10 + unroll * 86}%`);
    node.style.setProperty('--roll-shadow', (.12 + Math.sin(unroll * Math.PI) * .15).toFixed(3));
    node.style.setProperty('--material-rise', `${(1 - phase(p, 0, .65)) * 8}px`);
    node.style.setProperty('--material-tilt', `${(1 - phase(p, 0, .65)) * 2}deg`);
    const delays = [530, 730, 810, 930, 1090, 1220, 1310, 1400];
    const durations = [500, 440, 440, 420, 400, 380, 380, 380];
    words.forEach((word, i) => ink(word, ease((age - delays[i]) / durations[i])));
    record.content.inert = p < .72;
    record.content.setAttribute('aria-hidden', String(p < .72));
    button.style.opacity = (1 - phase(p, .06, .23)).toFixed(4);
    button.style.pointerEvents = p >= .72 ? 'none' : '';
    button.tabIndex = p >= .72 ? -1 : 0;
    button.setAttribute('aria-expanded', String(p >= .72));
    if (p >= .72 && !button.hidden) {
      if (button === document.activeElement) {
        record.transferringFocus = true;
        $('h3', node).focus({preventScroll: true});
        record.transferringFocus = false;
      }
      button.hidden = true;
    }
    if (p < .72 && button.hidden) {
      button.hidden = false;
      if (record.content.contains(document.activeElement)) {
        record.transferringFocus = true;button.focus({preventScroll:true});record.transferringFocus = false;
      }
    }
    node.classList.toggle('scroll-unrolled', record.complete);
  }
  function open(record, reason) {
    record.node.dataset.motionReason = reason;
    record.age = timings[record.kind]; record.target = 1;record.started = true;record.complete = true;
    record.manual = true;record.manualScroll = scrollY;record.manualIntent = scrollIntent;paint(record);
  }
  function reset(record) {
    record.node.dataset.motionReason = 'waiting';
    record.age = 0;record.target = 0;record.started = false;record.complete = false;record.manual = false;
    if (record.button) record.button.hidden = false;
    paint(record);
  }
  function scrollProgress(r, top, height) {
    // The same physical path works forwards and backwards. The paper is fully
    // open by its centred reading position, before guests need to read details.
    const start = top + height * .91;
    const end = top + Math.max(height * .07, (height - Math.min(r.height, height * .86)) / 2);
    return clamp((start - r.top) / Math.max(1,start - end));
  }
  function frame(now) {
    raf = 0;
    if (paused()) {last = 0;return;}
    // Let slower phones keep the intended pace while bounding jumps after a stall.
    const dt = last ? Math.min(180, Math.max(0, now - last)) : 16;
    last = now;
    let unfinished = false;
    const rects = new Map([...records.values()].map(record => [record, record.node.getBoundingClientRect()]));
    const cameraRects = cameras.map(camera => camera.box.getBoundingClientRect());
    const top = window.visualViewport?.offsetTop || 0;
    const height = window.visualViewport?.height || innerHeight;
    const bottom = top + height;
    for (const record of records.values()) {
      const r = rects.get(record), near = r.bottom > top + 1 && r.top < bottom;
      record.node.classList.toggle('is-near', near);
      if (reviewPose !== null || record === editorRecord || record.node.closest('[hidden]')) continue;
      if (still()) {if (!record.complete) open(record, 'gentle');continue;}
      // Dialog focus restoration and browser anchoring can move the document.
      // Only a guest's actual scrolling gesture releases an explicit opening.
      if (record.manual && (!near || (scrollIntent !== record.manualIntent && Math.abs(scrollY - record.manualScroll) > 32))) record.manual = false;
      const active = document.activeElement;
      const focusedControl = active && active !== record.button && record.node.contains(active) && active.matches('a,button,input,select,textarea');
      record.target = record.manual || focusedControl ? 1 : near ? scrollProgress(r, top, height) : 0;
      const destination = timings[record.kind] * record.target, delta = destination - record.age;
      if (Math.abs(delta) < .1) continue;
      record.node.dataset.motionReason = record.manual ? 'tap' : focusedControl ? 'focus' : 'scroll';
      record.node.dataset.motionDirection = delta < 0 ? 'reverse' : 'forward';
      // Chase scroll changes with a bounded material velocity. A wheel jump
      // cannot snap a visible hinge, roller or word to its final position.
      record.age += Math.sign(delta) * Math.min(Math.abs(delta),near ? dt * 1.7 : Math.abs(delta));
      record.started = record.age > 0;record.complete = record.age >= timings[record.kind];paint(record);
      if (Math.abs(destination - record.age) >= .1) unfinished = true;
    }
    updateCameras(cameraRects);
    if (unfinished) queue();else last = 0;
  }
  function queue() {if (!raf) raf = requestAnimationFrame(frame);}

  // The source photo itself supplies each light: a masked duplicate brightens
  // only photographed lanterns/candles. It shares the exact camera and crop.
  const lightPoints = [[119,864,27,40],[772,764,29,42],[208,1087,18,29],[385,1019,14,24],[482,968,11,20],[522,997,10,20],[37,1208,13,14],[274,1128,13,17],[422,1046,9,12],[256,626,10,10],[360,655,10,10]];
  const waterPoints = [[834,1122,15,15],[887,1266,26,12],[893,1303,25,16],[920,1430,21,13],[875,1356,25,12]];
  const cameras = [];
  $$('.venue-image').forEach(box => {
    const image = $(':scope>img', box); if (!image) return;
    const world = document.createElement('div'); world.className = 'photographic-world';
    image.before(world); world.append(image);
    const original = image.src;
    const layers = [lightPoints, waterPoints].map((points, i) => {
      const layer = document.createElement('span'); layer.className = 'practical-lights' + (i ? ' water-reflections' : '');
      layer.setAttribute('aria-hidden', 'true'); layer.append(artwork(image.getAttribute('src'), 'practical-source')); world.append(layer);
      return {layer, points};
    });
    const position = .58;
    world.style.setProperty('--photo-position', `${position * 100}%`);
    function place() {
      const w = world.clientWidth, h = world.clientHeight;
      const iw = image.naturalWidth || 941, ih = image.naturalHeight || 1672;
      const scale = Math.max(w / iw, h / ih), x = (w - iw * scale) * .5, y = (h - ih * scale) * position;
      for (const {layer, points} of layers) {
        layer.hidden = image.src !== original || !!image.style.objectPosition;
        if (!layer.hidden) layer.style.maskImage = points.map(([px,py,rx,ry]) => `radial-gradient(ellipse ${rx*scale}px ${ry*scale}px at ${px*scale+x}px ${py*scale+y}px,#000 20%,transparent 100%)`).join(',');
      }
    }
    new ResizeObserver(place).observe(world); image.addEventListener('load', place); place();
    new MutationObserver(place).observe(image, {attributes:true,attributeFilter:['src','style']});
    cameras.push({box, world});
  });
  function updateCameras(rects) {
    cameras.forEach(({world}, index) => {
      const r = rects[index]; if (r.bottom <= 0 || r.top >= innerHeight) return;
      const p = Math.max(-1, Math.min(1, (innerHeight*.5-r.top-r.height*.5)/innerHeight));
      world.style.setProperty('--photo-camera-y', `${still() ? 0 : p * 10}px`);
    });
  }

  // Each title line and each form group has its own arrival. Forms become fully
  // visible immediately on focus, even when a guest tabs ahead of scrolling.
  $$('.section-heading h2,.arrival-note h3').forEach(heading => {
    const lines = [[]];
    [...heading.childNodes].forEach(node => { if (node.nodeName === 'BR') lines.push([]); else lines[lines.length-1].push(node); });
    heading.replaceChildren();
    lines.forEach((nodes, i) => {
      const mask = document.createElement('span'); mask.className = 'title-line';
      const ink = document.createElement('span'); ink.className = 'title-line-ink'; ink.style.setProperty('--line-delay', `${i * 150}ms`);
      nodes.forEach(n => ink.append(n)); mask.append(ink); heading.append(mask);
    });
  });
  const quietObserver = new IntersectionObserver(entries => {
    for (const e of entries) if (!e.target.matches(':focus-within')) e.target.classList.toggle('quiet-visible',still() || (e.isIntersecting && e.intersectionRatio >= .18 && body.classList.contains('entered')));
  }, {threshold: [0,.18], rootMargin: '0px 0px -4% 0px'});
  const quiet = $$('.reply-field,.reply-form fieldset,.reply-save,.preview-notice');
  quiet.forEach(node => { node.classList.add('quiet-arrival'); quietObserver.observe(node); node.addEventListener('focusin', () => node.classList.add('quiet-visible')); });
  const observer = new IntersectionObserver(queue, {threshold: [0,.15,.35,.55,.72,1]});
  function syncRecords() {
    for(const [node] of records) if(!node.isConnected){observer.unobserve(node);records.delete(node);}
    for(const node of $$('[data-material]')) {
      if(records.has(node))continue;
      const record=createRecord(node);
      if(reviewPose!==null){
        record.age=timings[record.kind]*reviewPose;record.started=reviewPose>0;record.complete=reviewPose===1;
        body.classList.add('material-review');
      }
      paint(record);observer.observe(node);records.set(node,record);
    }
    fitCards();queue();
  }
  function releaseEditor() {
    editorRecord?.node.classList.remove('editor-closed');editorRecord=undefined;
  }
  if(window.GulistanTemplate.builder){
    document.addEventListener('ea:keepsake-preview-target',event=>{
      const node=event.detail?.element;
      if(!(node instanceof Element))return;
      releaseEditor();
      editorRecord=records.get(node.closest('[data-material]'));
      if(!editorRecord){queue();return;}
      if(node.closest('.scroll-open,.scroll-roller,.ceremony-bough,.material-cover')){
        editorRecord.node.classList.add('editor-closed');reset(editorRecord);
      }else open(editorRecord,'editor');
    });
    for(const type of ['pointerdown','wheel','keydown']) document.addEventListener(type,()=>{releaseEditor();queue();},{passive:true});
  }
  let fitFrame=0;
  function fitCards(){
    fitFrame=0;
    for(const record of records.values()){
      if(record.family)continue;
      const {node,content,words}=record;
      node.classList.remove('flowing-copy');
      if(!content.clientHeight)continue;
      if(words.some(word=>word.offsetHeight&&(word.offsetTop<0||word.offsetTop+word.offsetHeight>content.clientHeight))){
        node.style.setProperty('--gulistan-scroll-min-height',node.offsetHeight+'px');node.classList.add('flowing-copy');
      }
    }
    queue();
  }
  function scheduleFit(){if(!fitFrame)fitFrame=requestAnimationFrame(fitCards);}
  new MutationObserver(scheduleFit).observe($('.celebration-path'),{subtree:true,characterData:true,childList:true});
  document.addEventListener('gulistan:configuration',syncRecords);
  syncRecords();
  document.addEventListener('gulistan:navigate', e => {
    // Recalculate the same two-way path at the chapter's destination.
    last = 0; queue();
  });
  document.addEventListener('gulistan:replay', () => {
    releaseEditor();records.forEach(reset); quiet.forEach(n => {n.classList.remove('quiet-visible');quietObserver.observe(n);}); last = 0; queue();
  });
  new MutationObserver(() => { last = 0; queue(); }).observe(body, {attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange', () => {last = 0;queue();});
  reduced.addEventListener('change', () => {last = 0;queue();});
  const guestScroll=()=>{if(!paused())scrollIntent++;};
  addEventListener('wheel',guestScroll,{passive:true});
  addEventListener('touchmove',guestScroll,{passive:true});
  addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)&&!e.target.closest('input,select,textarea,[contenteditable=true]'))guestScroll();});
  addEventListener('scroll', queue, {passive:true});
  addEventListener('resize', () => {last = 0;scheduleFit();}, {passive:true});
  window.visualViewport?.addEventListener('resize', queue);
  if (document.fonts) {document.fonts.ready.then(scheduleFit);document.fonts.addEventListener('loadingdone',scheduleFit);document.fonts.addEventListener('loadingerror',scheduleFit);}
  body.classList.add('moments-ready'); queue();
})();
