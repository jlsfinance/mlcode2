(() => {
  'use strict';
  const template = window.NoorMahalTemplate;
  if (!template) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => {n = clamp(n);return n * n * (3 - 2 * n);};
  const phase = (p, a, b) => ease((p - a) / (b - a));
  const duration = 2300;
  const still = () => reduced.matches || body.classList.contains('gentle');
  const entered = () => body.classList.contains('entered');
  const paused = () => document.hidden || !entered() || body.classList.contains('motion-paused');
  const value = template.params.get('ceremonyPose');
  const review = value !== null && Number.isFinite(+value) ? clamp(+value) : null;
  let raf = 0, last = 0, scrollIntent = 0, editorRecord;
  const records = new Map();

  function createRecord(node) {
    const record = {
      node, button: $('.palace-open', node), content: $('.ceremony-details', node),
      words: $$('[data-ceremony-ink]', node), lantern: $('.jharokha-lantern>img', node),
      age: 0, target: 0, manual: false, manualScroll: 0, manualIntent: 0, started: false, complete: false, moving: false, near: false
    };
    record.button.addEventListener('click', () => {record.manual = true;record.manualScroll=scrollY;record.manualIntent=scrollIntent;queue();});
    // Clipped images can be deferred by a browser. Artwork readiness never
    // gates live wording or an explicit guest action.
    $$('img', node).forEach(image => {image.addEventListener('load', queue);image.addEventListener('error', queue);});
    node.addEventListener('focusin', e => {
      if (record.transferring || e.target === record.button || record.button.contains(e.target)) return;
      open(record, 'focus');queue();
    });
    return record;
  }

  function paint(record) {
    const {node, age, button, content, words} = record;
    const p = clamp(age / duration);
    const left = phase(p, .05, .66), right = phase(p, .10, .72);
    node.style.setProperty('--door-left', `${left * 106}deg`);
    node.style.setProperty('--door-right', `${right * -106}deg`);
    node.style.setProperty('--doors-alpha', (1 - phase(p, .70, .86)).toFixed(4));
    node.style.setProperty('--door-light', (1 - Math.sin(Math.max(left, right) * Math.PI) * .18).toFixed(4));
    node.style.setProperty('--palace-scale', (.975 + phase(p, .08, .82) * .025).toFixed(4));
    node.style.setProperty('--palace-rise', `${(1 - phase(p, 0, .64)) * 9}px`);
    node.dataset.ceremonyProgress = p.toFixed(4);
    node.dataset.ceremonyState = record.complete ? 'open' : !record.started ? 'waiting' : record.target < p ? 'closing' : 'opening';
    const delays = [560, 760, 880, 1010, 1190, 1330, 1470];
    const lengths = [500, 460, 430, 420, 400, 380, 380];
    words.forEach((word, i) => {
      const delay = delays[i] ?? (1470 + Math.max(0, i - 6) * 120);
      const amount = ease((age - delay) / (lengths[i] ?? 380));
      word.style.setProperty('--ceremony-ink', amount.toFixed(4));
      word.style.setProperty('--ceremony-ink-y', `${(1 - amount) * 10}px`);
      word.style.setProperty('--ceremony-ink-clip', `${(1 - amount) * 100}%`);
    });
    content.inert = p < .70;
    content.setAttribute('aria-hidden', String(p < .70));
    button.style.opacity = (1 - phase(p, .05, .24)).toFixed(4);
    button.style.pointerEvents = p >= .70 ? 'none' : '';
    button.tabIndex = p >= .70 ? -1 : 0;
    button.setAttribute('aria-expanded', String(p >= .70));
    if (p >= .70 && !button.hidden) {
      if (document.activeElement === button) {
        record.transferring = true;
        $('h3', node).focus({preventScroll: true});
        record.transferring = false;
      }
      button.hidden = true;
    }
    if(p<.70&&button.hidden){button.hidden=false;if(content.contains(document.activeElement)){record.transferring=true;button.focus({preventScroll:true});record.transferring=false;}}
    node.classList.toggle('window-open', record.complete);
  }
  function open(record, reason) {
    record.age = duration;record.target=1;record.started = true;record.complete = true;
    record.manual=true;record.manualScroll=scrollY;record.manualIntent=scrollIntent;
    record.node.dataset.ceremonyReason = reason;paint(record);
  }
  function reset(record) {
    record.age = 0;record.target=0;record.started = false;record.complete = false;record.manual = false;
    record.button.hidden = false;record.node.dataset.ceremonyReason = 'waiting';paint(record);
  }
  function decor(record, near) {
    record.node.classList.toggle('is-near', near);
    const moving = near && !paused() && !still() && review === null;
    if (record.moving !== moving) {
      record.lantern.src = moving ? 'assets/lantern-loop.webp' : 'assets/lantern-rest.webp';
      record.moving = moving;
    }
  }
  function scrollProgress(r, top, height) {
    const start = top + height * .91;
    const end = top + Math.max(height * .07, (height - Math.min(r.height, height * .86)) / 2);
    return clamp((start-r.top)/Math.max(1,start-end));
  }
  function frame(now) {
    raf = 0;
    const active = [...records.values()].filter(record => !record.node.closest('[hidden]'));
    const rects = active.map(record => record.node.getBoundingClientRect());
    const top = window.visualViewport?.offsetTop || 0;
    const height = window.visualViewport?.height || innerHeight;
    const bottom = top + height;
    active.forEach((record, i) => {
      record.near = rects[i].bottom > top + 1 && rects[i].top < bottom;
      decor(record, record.near);
    });
    if (!entered()) {last = 0;return;}
    if (still() && review === null) {
      active.forEach(record => {if (!record.complete && record !== editorRecord) open(record, 'gentle');});
      last = 0;return;
    }
    if (paused()) {last = 0;return;}
    const dt = last ? Math.min(64,Math.max(0, now - last)) : 16;last = now;
    let pending = false;
    active.forEach((record, i) => {
      if (review !== null || record === editorRecord) return;
      if(record.manual&&(!record.near||(scrollIntent!==record.manualIntent&&Math.abs(scrollY-record.manualScroll)>32)))record.manual=false;
      const active=document.activeElement,focused=active&&active!==record.button&&record.node.contains(active)&&active.matches('a,button,input,textarea,select');
      record.target = record.manual || focused ? 1 : record.near ? scrollProgress(rects[i], top, height) : 0;
      const destination=duration*record.target,delta=destination-record.age;
      if(Math.abs(delta)<.1)return;
      record.node.dataset.ceremonyReason=record.manual?'tap':focused?'focus':'scroll';
      record.node.dataset.ceremonyDirection=delta<0?'reverse':'forward';
      record.age+=Math.sign(delta)*Math.min(Math.abs(delta),record.near?dt*1.7:Math.abs(delta));
      record.started=record.age>0;record.complete=record.age===duration;paint(record);
      if(Math.abs(destination-record.age)>=.1)pending=true;
    });
    if (pending) queue();else last = 0;
  }
  function queue() {if (!raf) raf = requestAnimationFrame(frame);}
  const observer = new IntersectionObserver(queue, {threshold:[0,.15,.35,.55,.64,1]});
  function syncRecords() {
    for (const node of records.keys()) {
      if (node.isConnected) continue;
      observer.unobserve(node);
      records.delete(node);
    }
    for (const node of $$('[data-noor-ceremony]')) {
      if (records.has(node)) continue;
      const record = createRecord(node);
      records.set(node, record);
      if (review !== null) {
        record.age = duration * review;
        record.started = review > 0;
        record.complete = review === 1;
        body.classList.add('ceremony-review');
      }
      paint(record);
      observer.observe(node);
    }
    queue();
  }
  syncRecords();
  document.addEventListener('noor:configuration', syncRecords);
  function releaseEditorRecord() {
    editorRecord?.node.classList.remove('editor-closed');
    editorRecord = undefined;
  }
  window.NoorCeremonies = Object.freeze({
    reveal(element, openDetails = true) {
      releaseEditorRecord();
      editorRecord = records.get(element.closest('[data-noor-ceremony]'));
      if (!editorRecord) return;
      if (openDetails) open(editorRecord, 'editor');
      else {
        editorRecord.node.classList.add('editor-closed');
        reset(editorRecord);
      }
    },
    release() { releaseEditorRecord(); queue(); }
  });
  let fitFrame = 0;
  function fitCards() {
    fitFrame = 0;
    for (const record of records.values()) {
      const { node, content, words } = record;
      node.classList.remove('flowing-copy');
      if (!content.clientHeight) continue;
      const needsSpace = words.some(word => word.offsetHeight &&
        (word.offsetTop < 0 || word.offsetTop + word.offsetHeight > content.clientHeight));
      if (needsSpace) {
        node.style.setProperty('--noor-frame-height', node.offsetHeight + 'px');
        node.classList.add('flowing-copy');
      }
    }
    queue();
  }
  function scheduleFit() { if (!fitFrame) fitFrame = requestAnimationFrame(fitCards); }
  const edits = new MutationObserver(scheduleFit);
  edits.observe($('.palace-celebrations'), { childList: true, subtree: true, characterData: true });
  document.addEventListener('noor:configuration', scheduleFit);
  document.fonts.ready.then(scheduleFit);
  window.addEventListener('resize', scheduleFit);
  fitCards();
  new MutationObserver(() => {last = 0;queue();}).observe(body, {attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange', () => {last = 0;queue();});
  document.addEventListener('noor:replay', () => {releaseEditorRecord();records.forEach(reset);last = 0;queue();});
  reduced.addEventListener('change', () => {last = 0;queue();});
  const guestScroll=()=>{if(!paused())scrollIntent++;};
  addEventListener('wheel',guestScroll,{passive:true});addEventListener('touchmove',guestScroll,{passive:true});
  addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key)&&!e.target.closest('input,select,textarea,[contenteditable=true]'))guestScroll();});
  addEventListener('scroll', queue, {passive:true});
  addEventListener('resize', () => {last = 0;queue();}, {passive:true});
  window.visualViewport?.addEventListener('resize', queue);
  if (document.fonts) {
    document.fonts.ready.then(queue);
    document.fonts.addEventListener('loadingdone', queue);
    document.fonts.addEventListener('loadingerror', queue);
  }
  body.classList.add('ceremonies-ready');queue();
})();

