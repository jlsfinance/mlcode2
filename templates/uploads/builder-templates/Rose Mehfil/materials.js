(() => {
  'use strict';
  const template = window.RoseMehfilTemplate;
  if (!template) return;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { n = clamp(n); return n * n * n * (n * (n * 6 - 15) + 10); };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || document.body.classList.contains('gentle');
  const stopped = () => document.hidden || !document.body.classList.contains('entered') || document.body.classList.contains('motion-paused');
  const chapters = $$('.material-chapter');
  const records = new Map();
  const durations = {letter: 1500, scroll: 2000, frame: 950, venue: 1100, reply: 1000};
  const reviewValue = template.params.get('materialPose');
  const reviewPose=reviewValue!==null&&Number.isFinite(Number(reviewValue))?clamp(Number(reviewValue)):null;
  let last = 0, editorRecord;

  function paint(record) {
    const {node, kind, age} = record;
    const p = clamp(age / durations[kind]);
    node.dataset.materialProgress=p.toFixed(4);
    node.style.setProperty('--material-progress', ease(p).toFixed(5));
    if (kind === 'scroll') {
      node.style.setProperty('--unroll', ease(age / 1450).toFixed(5));
      node.style.setProperty('--ink-clock', Math.max(0, (age - 430) / 540).toFixed(5));
    } else if (kind === 'letter') {
      node.style.setProperty('--unfold', ease(age / 1200).toFixed(5));
      node.style.setProperty('--letter-ink', ease((age - 330) / 800).toFixed(5));
    }
    node.classList.toggle('material-open', record.complete);
  }
  function open(record) {
    record.age = durations[record.kind]; record.started = true; record.complete = true; paint(record);
  }
  function syncRecords() {
    for (const node of records.keys()) if (!node.isConnected) records.delete(node);
    for (const node of $$('[data-material]')) {
      if (records.has(node)) continue;
      const kind = node.dataset.material;
      const record = { node, kind, age: durations[kind] * (reviewPose ?? 0), started: false, complete: reviewPose === 1 };
      records.set(node, record);
      if (kind === 'scroll') $$('.farman-words > *', node).forEach((piece, index) => piece.style.setProperty('--ink-order', index));
      paint(record);
      node.addEventListener('focusin', () => open(record));
    }
  }
  syncRecords();
  document.addEventListener('rose:configuration', syncRecords);
  window.RoseMaterials = Object.freeze({
    reveal(node) {
      editorRecord = records.get(node.closest('[data-material]'));
      if (editorRecord) open(editorRecord);
    },
    release() { editorRecord = undefined; }
  });
  const story = $('#promise');
  const storyTitle = $('.vows-heading', story), storyLine = $('.vow-line', story), voices = $('.vow-whispers', story);
  const hero = $('#welcome'), names = $('.names', hero), moments = $('#moments');
  let layoutFrame = 0;
  function fitLayout() {
    hero.classList.remove('long-identity');
    if (names.offsetHeight > hero.clientHeight * .41) hero.classList.add('long-identity');

    story.classList.remove('long-copy');
    if (!story.hidden) {
      const bottom = item => item.offsetTop + item.offsetHeight;
      if (bottom(storyTitle) + 12 > storyLine.offsetTop || bottom(storyLine) + 12 > voices.offsetTop ||
          voices.offsetTop < 0 || bottom(voices) > story.clientHeight) story.classList.add('long-copy');
    }

    for (const { node, kind } of records.values()) {
      if (kind !== 'scroll') continue;
      node.classList.remove('flowing-scroll');
      const words = $('.farman-words', node);
      if (!words.clientHeight) continue;
      const pieces = [...words.children].filter(piece => piece.offsetHeight);
      const overflows = pieces.some(piece => piece.offsetTop < 0 || piece.offsetTop + piece.offsetHeight > words.clientHeight);
      const compact = getComputedStyle(words).display === 'grid';
      if (overflows || (compact && pieces.some(piece => piece.matches('.ceremony-note, .custom-ceremony-photo, .rose-event-map')))) {
        node.style.setProperty('--rose-scroll-height', node.offsetHeight + 'px');
        node.classList.add('flowing-scroll');
      }
    }

    for (const frame of $$('[data-rose-photo]', moments)) {
      frame.classList.remove('flowing-caption');
      if ($('.frame-caption', frame).offsetHeight > 36 && frame.offsetHeight) {
        frame.style.setProperty('--rose-frame-height', frame.offsetHeight + 'px');
        frame.classList.add('flowing-caption');
      }
    }
  }
  function scheduleLayout() {
    if (layoutFrame) return;
    layoutFrame = requestAnimationFrame(() => { layoutFrame = 0; fitLayout(); });
  }
  const copyChanges = new MutationObserver(records => {
    if (records.some(record => {
      const node = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
      return node?.closest('.vows-heading, .vow-line, .vow-whispers, .farman-words, .frame-caption') ||
        (record.type !== 'attributes' && node?.closest('.names'));
    })) scheduleLayout();
  });
  for (const scope of [story, $('.ceremony-journey'), hero, moments]) {
    copyChanges.observe(scope, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'hidden'] });
  }
  window.addEventListener('resize', scheduleLayout);
  document.fonts.ready.then(scheduleLayout);
  document.addEventListener('rose:configuration', scheduleLayout);
  fitLayout();
  $$('.keepsake-slot').forEach(slot => {
    const rail=document.createElement('span');rail.className='suspension-rail';rail.setAttribute('aria-hidden','true');
    const img=document.createElement('img');img.src='assets/brass-scroll-rod-v2.webp';img.alt='';img.loading='lazy';rail.append(img);slot.prepend(rail);
  });

  // Each physical object owns its clock and arrival threshold. Active time
  // stops offscreen, under a dialog and on hidden pages.
  function frame(now) {
    const dt = last ? Math.min(64, now - last) : 0; last = now;
    if (!stopped() && reviewPose === null) {
      const top = window.visualViewport?.offsetTop || 0;
      const height = window.visualViewport?.height || innerHeight;
      const bottom = top + height;
      const reducedMotion = still();
      for (const record of records.values()) {
        if (record === editorRecord || record.node.closest('[hidden]')) continue;
        if (reducedMotion) { if (!record.complete) open(record); continue; }
        const rect = record.node.getBoundingClientRect();
        const visible = Math.min(bottom, rect.bottom) - Math.max(top, rect.top);
        const start = top + height * .88;
        const end = top + Math.max(height * .07, (height - Math.min(rect.height, height * .86)) / 2);
        const focus = document.activeElement;
        const focused = record.node.contains(focus) && focus.matches('button,a,input,select,textarea');
        const readingArea = visible >= Math.min(rect.height * .28, height * .22) && visible > 1;
        const target = focused ? 1 : readingArea ? clamp((start - rect.top) / Math.max(1, start - end)) : 0;
        const duration = durations[record.kind];
        const delta = target * duration - record.age;
        if (Math.abs(delta) < .1) continue;
        record.node.dataset.materialDirection = delta < 0 ? 'reverse' : 'forward';
        record.age += Math.sign(delta) * Math.min(Math.abs(delta), visible > 1 ? dt * 1.7 : Math.abs(delta));
        record.started = record.age > 0;
        record.node.classList.toggle('material-entering', record.started);
        record.complete = record.age === duration;
        paint(record);
      }
    }
    requestAnimationFrame(frame);
  }

  $$('.reply-field, #reply-form fieldset, .reply-save, .preview-notice').forEach(node => node.setAttribute('data-ink',''));
  $$('[data-ink-group]').forEach(group => $$(':scope>[data-ink]', group).forEach((node, i) => node.style.setProperty('--ink-delay', `${i * 120}ms`)));
  const ink = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting || still()) entry.target.classList.add('ink-visible');
  }), {threshold: [0, .18], rootMargin: '0px 0px -5% 0px'});
  $$('[data-ink]').forEach(node => {
    ink.observe(node);
    node.addEventListener('focusin', () => node.classList.add('ink-visible'));
  });

  function butterfly(parent) {
    const insect = document.createElement('span'); insect.className = 'butterfly';
    ['left','right'].forEach(side => {
      const wing = document.createElement('span'); wing.className = `wing-${side}`;
      const img = document.createElement('img'); img.src = 'assets/garden-butterfly-v2.webp'; img.alt = ''; img.loading = 'lazy'; wing.append(img); insect.append(wing);
    }); parent.append(insect);
  }
  const lanterns = [];
  chapters.forEach((chapter, scene) => {
    if (chapter.matches('.ea-guest-guide')) return;
    const layer = document.createElement('div'); layer.className = 'living-layer'; layer.setAttribute('aria-hidden','true');
    for (let i = 0; i < 4; i++) {
      const petal = document.createElement('span'); petal.className = 'living-petal';
      petal.style.setProperty('--edge', `${i % 2 ? 93 - i % 3 : 2 + i % 3}%`);
      petal.style.setProperty('--fall-time', `${19 + i * 2.1}s`); petal.style.setProperty('--fall-delay', `${-i * 4.7 - scene * 2.9}s`);
      layer.append(petal);
    }
    ['left','right'].forEach(side => {
      const stem=document.createElement('img');stem.className=`living-jasmine jasmine-${side}`;stem.src='assets/jasmine-trail.webp';stem.alt='';stem.loading='lazy';layer.append(stem);
    });
    if (chapter.matches('.blessings,.memories')) butterfly(layer);
    if (chapter.matches('.celebrations,.memories')) {
      const bird = document.createElement('span'); bird.className = 'courtyard-bird'; bird.innerHTML='<span></span>'; layer.append(bird);
    }
    if (chapter.matches('.celebrations,.reply-scene,.farewell')) ['left','right'].forEach(side => {
      const holder = document.createElement('span'); holder.className = `living-lantern living-lantern-${side}`;
      const img = document.createElement('img'); img.src = 'assets/lantern-rest.webp'; img.alt=''; img.width=144; img.height=320;
      holder.append(img); layer.append(holder); lanterns.push({img,chapter,playing:false});
    });
    chapter.append(layer);
    new ResizeObserver(() => {
      chapter.style.setProperty('--fall-distance', `${chapter.clientHeight + 40}px`);
      chapter.style.setProperty('--flight-distance', `${chapter.clientWidth + 100}px`);
    }).observe(chapter);
  });
  function syncLiving() {
    lanterns.forEach(item => {
      const playing = !stopped() && !still() && item.chapter.classList.contains('material-live');
      if (playing !== item.playing) { item.img.src = playing ? 'assets/lantern-loop.webp' : 'assets/lantern-rest.webp'; item.playing = playing; }
    });
    if (still()) records.forEach(open);
  }
  const scenery = new IntersectionObserver(entries => {
    entries.forEach(e => e.target.classList.toggle('material-live', e.isIntersecting)); syncLiving();
  }, {threshold: 0});
  chapters.forEach(chapter => scenery.observe(chapter));
  new MutationObserver(syncLiving).observe(document.body, {attributes:true, attributeFilter:['class']});
  document.addEventListener('visibilitychange', () => {last=0;syncLiving();}); reduced.addEventListener('change', syncLiving);

  document.addEventListener('rose:rsvp-sent', () => {
    if (still()) return;
    $('.reply-paper').classList.remove('reply-saved'); requestAnimationFrame(()=>$('.reply-paper').classList.add('reply-saved'));
  });
  document.addEventListener('invitation:replay', () => {
    editorRecord = undefined;
    records.forEach(record => {record.age=0;record.started=false;record.complete=false;record.node.classList.remove('material-entering');paint(record);});
  });
  document.body.classList.add('materials-ready'); syncLiving(); requestAnimationFrame(frame);
})();
