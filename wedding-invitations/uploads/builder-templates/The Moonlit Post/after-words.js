/* Three stitched acts of care and two paper birds. One finite, visibility-aware clock. */
(() => {
  'use strict';
  const stitch = document.querySelector('[data-stitch-ritual]');
  const birds = document.querySelector('[data-lovebirds-ritual]');
  if (!stitch && !birds) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rituals = [], visibility = new WeakMap();
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { const p = clamp(n); return p * p * (3 - 2 * p); };
  const mix = (a, b, p) => a + (b - a) * p;
  let frame = 0, previous = 0, painted = 0, away = false, paused = false;
  let checkBirdsEntry = () => {};
  const still = () => reduced.matches || paused || document.body.classList.contains('motion-paused');
  const awake = scope => visibility.get(scope) !== false && !document.hidden && !away &&
    !document.body.classList.contains('main-page-hidden') && document.body.classList.contains('story-active') &&
    !document.body.classList.contains('story-arriving');
  function stop() { if (frame) cancelAnimationFrame(frame); frame = 0; previous = painted = 0; }
  function sync() {
    checkBirdsEntry();
    if (still()) rituals.filter(r => r.running).forEach(r => {r.elapsed = r.duration; r.render(r.duration); r.finish(); r.running = false;});
    if (rituals.some(r => r.running && awake(r.scope))) { if (!frame) frame = requestAnimationFrame(tick); }
    else stop();
  }
  function tick(time) {
    frame = 0;
    const dt = previous ? Math.min(time - previous, 90) : 0; previous = time;
    rituals.filter(r => r.running && awake(r.scope)).forEach(r => {r.elapsed = Math.min(r.duration, r.elapsed + dt);});
    if (!painted || time - painted > 31) {
      painted = time;
      rituals.filter(r => r.running && awake(r.scope)).forEach(r => {
        r.render(r.elapsed);
        if (r.elapsed >= r.duration) {r.finish(); r.running = false;}
      });
    }
    sync();
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => visibility.set(entry.target, entry.isIntersecting && entry.intersectionRatio > .06)); sync();
  }, {threshold:[0,.06]}) : null;
  function register(scope, render, finish) {
    const ritual = {scope, render, finish, duration:0, elapsed:0, running:false};
    rituals.push(ritual); visibility.set(scope, !observer); observer?.observe(scope); return ritual;
  }
  function begin(ritual, duration) {
    ritual.elapsed = 0; ritual.duration = duration; ritual.running = true; ritual.render(0); sync();
  }
  function ink(element, text) {
    const letters = [], fragment = document.createDocumentFragment();
    text.split(/(\s+)/).forEach(word => {
      if (/^\s+$/.test(word)) {fragment.append(document.createTextNode(word)); return;}
      const span = document.createElement('span'); span.className = 'aw-ink-word';
      MoonlitContent.graphemes(word).forEach(letter => {const char = document.createElement('span'); char.className = 'aw-ink-char'; char.textContent = letter; char.style.opacity = '0'; letters.push(char); span.append(char);});
      fragment.append(span);
    });
    element.replaceChildren(fragment); return letters;
  }
  function write(letters, progress) {
    const n = clamp(progress) * letters.length;
    letters.forEach((letter, i) => {letter.style.opacity = String(clamp(n - i));});
  }

  let step = 0, promise = -1, stitchRitual;
  if (stitch) {
    const touch = stitch.querySelector('[data-stitch-touch]');
    const path = stitch.querySelector('[data-stitch-reveal]');
    const needle = stitch.querySelector('[data-stitch-needle]');
    const tail = stitch.querySelector('[data-stitch-tail]');
    const label = stitch.querySelector('[data-stitch-label]');
    const copy = stitch.querySelector('[data-stitch-copy]');
    const center = stitch.querySelector('[data-stitch-center]');
    const guidance = stitch.querySelector('[data-stitch-guidance]');
    const announcement = stitch.querySelector('[data-stitch-announcement]');
    const length = path.getTotalLength();
    const promises = MoonlitContent.promises().map((value,index)=>({label:MoonlitContent.text('promiseLabel'+(index+1)),center:MoonlitContent.text('promiseCenter'+(index+1)),lines:value.split('\n')}));
    const SEW = 4100, INK_START = 4250, INK = 1550, HOLD = 2500;
    const CHAPTER = INK_START + INK + HOLD, RECAP = 1300;
    const recap = MoonlitContent.promises();
    let letters = [], summary = false, announced = -1;
    function draw(amount, time, busy) {
      path.style.strokeDashoffset = String(1 - amount);
      const p = path.getPointAtLength(amount * length);
      const before = path.getPointAtLength(Math.max(0, amount * length - 3));
      const after = path.getPointAtLength(Math.min(length, amount * length + 3));
      const angle = Math.atan2(after.y - before.y, after.x - before.x) + Math.PI;
      const lift = busy ? Math.sin(time / 150) * 3 : 0;
      const x = p.x - Math.sin(angle) * lift, y = p.y + Math.cos(angle) * lift;
      needle.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle * 180 / Math.PI})`);
      const eyeX = x + Math.cos(angle) * 113, eyeY = y + Math.sin(angle) * 113;
      tail.setAttribute('d', `M${eyeX.toFixed(2)} ${eyeY.toFixed(2)} Q${(eyeX + Math.sin(angle) * 70).toFixed(2)} ${(eyeY - Math.cos(angle) * 70).toFixed(2)} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
    }
    function setCopy(lines) {
      copy.replaceChildren(); letters = [];
      lines.forEach(line => {const row = document.createElement('span'); letters.push(...ink(row, line)); copy.append(row);});
    }
    function setPromise(index) {
      if (promise === index && !summary) return;
      promise = index; step = index + 1; summary = false;
      stitch.dataset.step = String(step);
      label.dataset.moonlitWord = 'promiseLabel' + (index + 1);
      delete center.dataset.moonlitWord;
      delete copy.dataset.moonlitWord;
      label.textContent = promises[index].label;
      const prefix = document.createElement('span');
      prefix.dataset.moonlitWord = 'promiseCenterPrefix';
      prefix.textContent = MoonlitContent.text('promiseCenterPrefix');
      const emphasis = document.createElement('em');
      emphasis.dataset.moonlitWord = 'promiseCenter' + (index + 1);
      emphasis.textContent = promises[index].center;
      center.replaceChildren(prefix, emphasis);
      setCopy(promises[index].lines);
    }
    function showSummary() {
      if (summary) return;
      summary = true; promise = 2; step = 3; stitch.dataset.step = '3';
      label.dataset.moonlitWord = 'promiseSummaryLabel';
      label.textContent = MoonlitContent.text('promiseSummaryLabel');
      center.dataset.moonlitWord = 'promiseSummaryCenter';
      center.textContent = MoonlitContent.text('promiseSummaryCenter');
      setCopy(recap);
    }
    function finish() {
      showSummary(); draw(1, 0, false); write(letters, 1);
      stitch.dataset.busy = 'false'; stitch.dataset.complete = 'true';
      touch.disabled = true; touch.removeAttribute('aria-busy');
      needle.style.opacity = tail.style.opacity = '0';
      guidance.dataset.moonlitWord = 'promiseFinishedHint';
      guidance.textContent = MoonlitContent.text('promiseFinishedHint');
      touch.setAttribute('aria-label', 'A finished stitched heart. Three little promises, kept close.');
      announcement.textContent = recap.join(' ');
    }
    stitchRitual = register(stitch, time => {
      if (time >= CHAPTER * 3) {
        showSummary(); draw(1, 0, false);
        needle.style.opacity = tail.style.opacity = '0';
        write(letters, (time - CHAPTER * 3) / RECAP);
        return;
      }
      const index = Math.min(2, Math.floor(time / CHAPTER));
      const local = time - index * CHAPTER;
      setPromise(index);
      draw((index + ease(local / SEW)) / 3, local, local < SEW);
      const park = ease((local - SEW) / 450);
      needle.style.opacity = index === 2 ? String(1 - park) : '1';
      tail.style.opacity = index === 2 ? String(.9 * (1 - park)) : '.9';
      write(letters, (local - INK_START) / INK);
      // Each finished message stays fully readable for 2.5 seconds before the next stitch.
      if (local >= INK_START + INK && announced !== index) {
        announced = index; announcement.textContent = promises[index].lines.join(' ');
      }
    }, finish);
    touch.addEventListener('click', () => {
      if (stitch.dataset.started === 'true') return;
      stitch.dataset.started = 'true'; stitch.dataset.busy = 'true';
      touch.disabled = true; touch.setAttribute('aria-busy', 'true');
      touch.setAttribute('aria-label', 'Stitching three little promises.');
      announcement.textContent = '';
      guidance.textContent = 'Three little promises, stitched in.';
      begin(stitchRitual, CHAPTER * 3 + RECAP);
    });
    draw(0, 0, false);
  }

  let birdsState = 'waiting', birdsRitual, birdsStarted = false;
  if (birds) {
    const blush = birds.querySelector('[data-birds-touch]');
    const ivory = birds.querySelector('[data-bird=ivory]');
    const stage = birds.querySelector('.lovebirds-stage');
    const thread = [...birds.querySelectorAll('[data-birds-thread]')];
    const guidance = birds.querySelector('[data-birds-guidance]');
    const announcement = birds.querySelector('[data-birds-announcement]');
    const lines = [...birds.querySelectorAll('[data-birds-line]')];
    const letters = lines.flatMap(line => ink(line, line.textContent));
    let finals, entryVisible = false;
    const LEAD_IN = 650, DURATION = LEAD_IN + 7700;
    const images = [...stage.querySelectorAll('img')];
    // Image-space beaks keep the folded birds together at every mobile width.
    const anchors = {blush:{x:.970833,y:.430208}, ivory:{x:.0625,y:.40625}};
    function measure() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      const destination = {x:w * .5, y:h * .52};
      const final = (element, anchor, angle, separation) => {
        const ew = element.offsetWidth, eh = element.offsetHeight, ox=ew*.5, oy=eh*.85;
        const ax=anchor.x*ew-ox, ay=anchor.y*eh-oy, rad=angle*Math.PI/180;
        return {x:destination.x+separation-(element.offsetLeft+ox+ax*Math.cos(rad)-ay*Math.sin(rad)), y:destination.y-(element.offsetTop+oy+ax*Math.sin(rad)+ay*Math.cos(rad)), angle};
      };
      finals = {blush:final(blush, anchors.blush, 3, -1), ivory:final(ivory, anchors.ivory, -3, 1)};
      if (birdsRitual) birdsRitual.render(birdsRitual.elapsed);
      checkBirdsEntry();
    }
    function place(element, target, p, dip) {
      if (!target) return;
      element.style.transform=`translate(${(target.x*p).toFixed(2)}px,${(target.y*p+dip*1.1).toFixed(2)}px) rotate(${(target.angle*p+dip).toFixed(2)}deg)`;
    }
    function render(time) {
      if (!finals) return;
      const sceneTime = Math.max(0, time - LEAD_IN);
      const approach = ease(sceneTime / 2800);
      const dip = sceneTime > 2800 && sceneTime < 4300 ? Math.sin((sceneTime-2800)/1500*Math.PI)*1.3 : 0;
      place(blush, finals.blush, approach, dip); place(ivory, finals.ivory, approach, -dip);
      const drawn = ease((sceneTime - 2400) / 3300);
      thread.forEach(path => {path.style.strokeDashoffset=String(1-drawn);});
      write(letters, (sceneTime - 5000) / 2300);
    }
    function finish() {
      birdsState='complete'; birds.dataset.state=birdsState;
      guidance.dataset.moonlitWord = 'birdsFinished';
      guidance.textContent=MoonlitContent.text('birdsFinished');
      announcement.textContent=MoonlitContent.getConfig().closing;
    }
    birdsRitual=register(birds, render, finish);
    // Observe the artwork plane, not the tall section heading. Returning to it
    // resumes the same scene; only its first sufficiently visible entry starts it.
    const entryObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entryVisible = entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .25);
      sync();
    }, {threshold:[0,.25]}) : null;
    checkBirdsEntry = () => {
      if (birdsStarted || !finals || !awake(birds) || !images.every(img => img.complete && img.naturalWidth > 0)) return;
      if (!entryObserver) {
        const rect = stage.getBoundingClientRect();
        entryVisible = Math.max(0, Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top)) >= rect.height * .25;
      }
      if (!entryVisible) return;
      birdsStarted = true; birdsState='meeting'; birds.dataset.state=birdsState;
      guidance.dataset.moonlitWord = 'birdsMeeting';
      guidance.textContent=MoonlitContent.text('birdsMeeting');
      announcement.textContent='';
      entryObserver?.disconnect();
      begin(birdsRitual, DURATION);
    };
    entryObserver?.observe(stage);
    if (!entryObserver) window.addEventListener('scroll',sync,{passive:true});
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(stage);
    else window.addEventListener('resize', measure, {passive:true});
    images.forEach(img => img.addEventListener('load',measure));
    window.addEventListener('moonlit:storyready',measure); measure();
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('moonlit:motionchange',event=>{paused=!!event.detail?.paused;sync();});
  window.addEventListener('pagehide',()=>{away=true;sync();});
  window.addEventListener('pageshow',()=>{away=false;sync();});
  reduced.addEventListener('change',sync);
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  window.MoonlitAfterWords={getSnapshot:()=>({step,promise,birdsState,birdsStarted,motionOff:still(),raf:!!frame,rituals:rituals.map(r=>({kind:r.scope===stitch?'stitch':'birds',running:r.running,visible:awake(r.scope),elapsed:Math.round(r.elapsed),duration:r.duration}))})};
})();
