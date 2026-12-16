/* Brush autumn aside; let the family's leaves gather into one heart. */
(function (root) {
  'use strict';
  let current;
  function init(context, options = {}) {
    current?.destroy();
    const $ = id => document.getElementById(id);
    const gate = $('gate'), button = $('open-letter'), leaf = $('entry-leaf-motion'), veil = $('opening-veil'), gust = $('entry-gust');
    if (!gate || !button || !leaf || !veil) return null;
    const landscape = gate.querySelector('.gate-landscape'), copy = gate.querySelector('.gate-copy'), guidance = gate.querySelector('.gate-guidance');
    const canvas = $('leaf-bed'), clearButton = $('clear-leaves'), reduced = context.reduced;
    const lightReveal = $('entry-light-reveal'), lightLeaf = $('entry-light-leaf'), familyStack = $('entry-family-stack');
    const revealLight = $('entry-reveal-light');
    const lightHalo = gate.querySelector('.entry-light-halo'), lightRays = gate.querySelector('.entry-light-rays');
    const familyFlight = { start:800, stagger:1000, duration:1250 };
    const hearts = [button.querySelector('.entry-heart-leaf--bride'), button.querySelector('.entry-heart-leaf--groom')].filter(Boolean);
    const names = hearts.map(heart => heart.querySelector('.entry-leaf-name')).filter(Boolean).map(node => ({
      node, value:node.style.getPropertyValue('font-size'), priority:node.style.getPropertyPriority('font-size')
    }));
    const controls = new Set(), timers = new Set(), disposers = [], saved = [], moved = [], familyLeaves = [], familyPoses = new Map();
    let destroyed = false, running = false, handed = false, epoch = 0, bed = null, phase = 'covered', armed = false, suspended = false, needsBed = false, focusAfterClear = false;
    let nameFrame = 0;
    const originalDisabled = button.disabled, originalVeilHidden = veil.hidden;
    const originalLightHidden = revealLight?.hidden;
    const still = () => Boolean(context.cardPreview || reduced?.matches);
    function on(target, event, callback, settings) { target?.addEventListener(event, callback, settings); disposers.push(() => target?.removeEventListener(event, callback, settings)); }
    function restoreName({node, value, priority}) {
      node.style.removeProperty('--leaf-name-fit');
      // The shared typesetter applies a fitted layer size after binding.
      // Clearing the leaf bed or returning to the page must retain that edit.
      if (node.style.getPropertyPriority('font-size') === 'important') return;
      if (value && priority !== 'important') node.style.setProperty('font-size', value, priority);
      else node.style.removeProperty('font-size');
    }
    function fitNames(records = names) {
      if (destroyed || gate.hidden || (running && records === names)) return;
      records.forEach(record => {
        const {node} = record;
        restoreName(record);
        const style = root.getComputedStyle?.(node);
        const font = Number.parseFloat(style?.fontSize);
        // The broad middle of each real leaf is deliberately left clear for ink.
        // Measure layout dimensions, not the tilted / animated bounding box.
        const width = node.clientWidth, height = node.parentElement?.clientHeight * .26;
        if (!(font > 0 && width > 0 && height > 0)) return;
        if (node.style.getPropertyPriority('font-size') === 'important') {
          // The lower leaf overlaps the right quarter of a second line.
          // Fit the whole label against the artwork, preserving the layer size.
          const stacked = node.scrollHeight > parseFloat(style.lineHeight) + 1;
          const limit = stacked && node.parentElement === hearts[0] ? .72 : 1;
          const scale = Math.min(limit, height / node.scrollHeight, width / node.scrollWidth);
          if (scale < .98) node.style.setProperty('--leaf-name-fit', scale.toFixed(3));
          return;
        }
        const fits = () => node.scrollWidth <= width + 1 && node.scrollHeight <= height + 1;
        if (fits()) return;
        let low = Math.min(9, font), high = font;
        for (let step = 0; step < 9; step++) {
          const size = (low + high) / 2;
          node.style.setProperty('font-size', size.toFixed(2) + 'px');
          if (fits()) low = size; else high = size;
        }
        node.style.setProperty('font-size', low.toFixed(2) + 'px');
      });
    }
    function queueNameFit() {
      if (destroyed || !names.length || nameFrame || !root.requestAnimationFrame) return;
      nameFrame = root.requestAnimationFrame(() => { nameFrame = 0; fitNames(); });
    }
    function saveStyle(node, name) {
      if (!node) return;
      const value = node.style.getPropertyValue(name), priority = node.style.getPropertyPriority(name);
      saved.push(() => value ? node.style.setProperty(name, value, priority) : node.style.removeProperty(name));
    }
    [leaf, landscape, copy, guidance, veil, gust, lightReveal, lightLeaf, lightHalo, lightRays, revealLight, familyStack, ...hearts].filter(Boolean).forEach(node => { saveStyle(node, 'transform'); saveStyle(node, 'opacity'); });
    [revealLight, veil].filter(Boolean).forEach(node => { saveStyle(node, '--reveal-x'); saveStyle(node, '--reveal-y'); });
    saveStyle(revealLight, 'clip-path');
    saveStyle(familyStack, 'transform-origin');
    saveStyle(veil, 'clip-path');
    const originalState = gate.getAttribute('data-entry-state'), originalMotion = gate.getAttribute('data-entry-motion');
    const originalCopy = gate.getAttribute('data-entry-copy');
    function revealCopy() { if (gate.getAttribute('data-entry-copy') !== 'revealed') gate.setAttribute('data-entry-copy', 'revealed'); }
    function later(callback, ms) { const token = epoch, id = root.setTimeout(() => { timers.delete(id); if (!destroyed && token === epoch) callback(); }, ms); timers.add(id); }
    function cancel(control) { try { if (control.cancel) control.cancel(); else control.stop?.(); } catch (_) {} controls.delete(control); }
    function animate(node, frames, settings) {
      if (!node || still()) return null;
      let result;
      try {
        if (node.animate) result = node.animate(frames, { fill: 'both', ...settings });
        else if (root.Motion?.animate) {
          const properties = {};
          frames.forEach(frame => Object.keys(frame).filter(key => key !== 'offset').forEach(key => { (properties[key] ||= []).push(frame[key]); }));
          result = root.Motion.animate(node, properties, { duration: settings.duration / 1000, delay: (settings.delay || 0) / 1000, ease: settings.easing || 'easeInOut', times: frames.map((frame, index) => frame.offset ?? index / (frames.length - 1)) });
        }
      } catch (_) { return null; }
      if (result) controls.add(result); return result;
    }
    function move(node, parent) {
      if (!node || !parent || node.parentNode === parent) return;
      moved.push({node,parent:node.parentNode,next:node.nextSibling}); parent.append(node);
    }
    function clearFlight() {
      epoch++; timers.forEach(id => root.clearTimeout(id)); timers.clear(); controls.forEach(cancel);
      familyLeaves.splice(0).forEach(node => node.remove());
      familyPoses.clear();
      moved.splice(0).reverse().forEach(({node,parent,next}) => parent?.insertBefore(node, next?.parentNode === parent ? next : null));
      saved.forEach(restore => restore()); veil.hidden = true; running = false;
      if (revealLight) revealLight.hidden = true;
      document.body.classList.remove('opening'); leaf.classList.remove('entry-flight');
    }
    function sync() {
      if (destroyed) return;
      if (needsBed && !gate.hidden && !still()) { needsBed = false; makeBed(true); return; }
      const visible = !suspended && !document.hidden && !gate.hidden && !still() && !document.body.classList.contains('menu-open') && !document.body.classList.contains('dialog-open');
      gate.setAttribute('data-entry-state', gate.hidden || handed ? 'entered' : phase);
      gate.setAttribute('data-entry-motion', visible ? 'active' : 'paused');
      if (visible && !running && phase !== 'ready') bed?.resume(); else bed?.pause();
    }
    function ready(needsGuard = true) {
      if (destroyed || handed || gate.hidden) return;
      revealCopy(); phase = 'ready'; armed = !needsGuard; button.disabled = needsGuard; fitNames(); sync();
      if (needsGuard) later(() => { if (phase === 'ready' && !gate.hidden) { armed = true; button.disabled = false; if (focusAfterClear || document.activeElement === clearButton) button.focus({preventScroll:true}); focusAfterClear = false; } }, 600);
    }
    function makeBed(force = false) {
      armed = false; button.disabled = true; phase = 'covered';
      if (still() || (!force && context.skipIntro) || !canvas || !root.PatjhadLeafBed?.init) { ready(false); return; }
      const assets = String(context.model?.assets || 'assets/').replace(/\/?$/, '/') ;
      bed = root.PatjhadLeafBed.init({ canvas, reduced,
        assets: ['entry-leaf-v2.webp','entry-maple-russet-v3.webp','entry-oak-v3.webp'].map(file => assets + file),
        onGesture() { if (!running && !handed && phase !== 'clearing') { revealCopy(); phase = 'brushing'; sync(); } },
        onProgress(value) { if (!running && !handed && phase !== 'clearing' && value > 0 && value < 1) { phase = value >= .7 ? 'clearing' : 'brushing'; gate.setAttribute('data-entry-state', phase); } },
        onClear() { ready(true); }
      });
      sync();
    }
    function stop() {
      if (destroyed) return;
      clearFlight(); handed = false; armed = false; phase = 'covered'; button.disabled = true; focusAfterClear = false;
      gate.removeAttribute('data-entry-copy');
      if (bed && !still()) bed.reset();
      else if (!still() && canvas && root.PatjhadLeafBed?.init) needsBed = true;
      else { phase = 'ready'; armed = true; button.disabled = false; revealCopy(); }
      sync();
    }
    function enter() { if (handed) return; handed = true; if (!gate.hidden) (options.onEnter || (() => context.enter()))(); }
    function finishNow() { if (!running) return; enter(); clearFlight(); sync(); }
    function heartWindow(width, height, cx, cy, size) {
      const point = (x, y) => x.toFixed(2) + 'px ' + y.toFixed(2) + 'px';
      const edge = [point(0,0), point(width,0), point(width,height), point(0,height), point(0,0)];
      const heart = [];
      for (let index = 0; index <= 80; index++) {
        const t = index / 80 * Math.PI * 2;
        const x = Math.pow(Math.sin(t), 3) * .5;
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) / 32;
        heart.push(point(cx + x * size, cy + y * size));
      }
      // Even-odd fill makes the heart a window through the original scene.
      // Its twice-traversed bridge to the outer rectangle has no visible area.
      return 'polygon(evenodd, ' + [...edge, ...heart, edge[0]].join(', ') + ')';
    }
    function familyNames() {
      const invite = context.config?.invite || {}, couple = context.config?.couple || {};
      const extra = Array.isArray(invite.familyMembers) ? invite.familyMembers : [];
      const values = [invite.brideFather, invite.brideMother, invite.groomFather, invite.groomMother,
        ...extra.map(member => typeof member === 'string' ? member : member?.name), couple.bride, couple.groom];
      const unique = new Set();
      values.forEach(value => { if (typeof value === 'string' && value.trim()) unique.add(value.trim()); });
      return [...unique, 'Love'];
    }
    function gatherFamily(labels, width, height, cx, cy) {
      if (!familyStack) return;
      const assets = String(context.model?.assets || 'assets/').replace(/\/?$/, '/');
      const sources = ['heart-leaf-copper-v5.webp', 'heart-leaf-ochre-v5.webp'];
      const text = [];
      labels.forEach((label, index) => {
        const node = document.createElement('span'), image = document.createElement('img'), name = document.createElement('span');
        node.className = 'entry-family-leaf'; node.setAttribute('data-family-index', String(index));
        node.setAttribute('aria-hidden', 'true'); node.style.opacity = '0'; node.style.setProperty('z-index', String(index + 1));
        node.style.setProperty('will-change', 'auto');
        if (index === labels.length - 1) node.setAttribute('data-family-final', 'true');
        image.src = assets + sources[index % sources.length]; image.alt = ''; image.draggable = false;
        name.className = 'entry-family-name'; name.textContent = label;
        node.append(image, name); familyStack.append(node); familyLeaves.push(node);
        text.push({node:name, value:'', priority:''});
        // Every departure begins entirely beyond a different edge. The curved
        // route loses its flutter as it settles, like a light dry leaf landing.
        const directions = [
          [-cx - 190, -cy * .72], [width - cx + 190, -cy * .56],
          [-cx - 190, height - cy + 140], [width - cx + 190, height - cy + 160],
          [width * .13, -cy - 200], [-width * .22, height - cy + 200]
        ];
        const [sx, sy] = directions[index % directions.length];
        const side = sx < 0 ? -1 : 1;
        const final = index === labels.length - 1;
        const ex = final ? 0 : Math.sin(index * 2.4) * 6, ey = final ? 0 : Math.cos(index * 1.7) * 5;
        const angle = final ? -2 : Math.sin(index * 1.8) * 6;
        const frames = [];
        for (let step = 0; step <= 48; step++) {
          const t = step / 48, q = 1 - t;
          const x = q * q * q * sx + 3 * q * q * t * sx * .57 + 3 * q * t * t * -side * width * .09 + t * t * t * ex;
          const y = q * q * q * sy + 3 * q * q * t * (sy * .56 - height * .11) + 3 * q * t * t * -height * .07 + t * t * t * ey;
          const turn = side * (34 * q + Math.sin(t * Math.PI * 2.2) * 18 * q) + angle * t;
          const tilt = side * Math.sin(t * Math.PI * 2) * 28 * q;
          const size = .76 + .24 * t + Math.sin(t * Math.PI) * .09;
          frames.push({offset:t, opacity:Math.min(1, t * 8),
            transform:'translate(-50%,-50%) translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + turn.toFixed(2) + 'deg) rotateY(' + tilt.toFixed(2) + 'deg) scale(' + size.toFixed(3) + ')'});
        }
        const flight = animate(node, frames, {duration:familyFlight.duration,delay:familyFlight.start + index * familyFlight.stagger,easing:'cubic-bezier(.22,.4,.25,1)'});
        later(() => node.style.setProperty('will-change', 'transform, opacity'), familyFlight.start + index * familyFlight.stagger - 150);
        // The landed pose has no depth. Commit an equivalent 2D transform so
        // translate3d / rotateY(0) cannot keep a hidden GPU surface alive.
        const pose = {opacity:1,x:ex,y:ey,turn:angle,transform:'translate(-50%,-50%) translate(' + ex.toFixed(2) + 'px,' + ey.toFixed(2) + 'px) rotate(' + angle.toFixed(2) + 'deg) scale(1)'};
        familyPoses.set(node, pose);
        later(() => {
          // A settled leaf is just artwork. Retaining its filled 3D animation
          // and compositor hint keeps every filtered layer alive on phones.
          node.style.transform = pose.transform; node.style.opacity = '1';
          node.style.setProperty('will-change', 'auto');
          node.style.setProperty('backface-visibility', 'visible');
          if (flight) cancel(flight);
        }, familyFlight.start + index * familyFlight.stagger + familyFlight.duration);
      });
      fitNames(text);
    }
    function open() {
      if (destroyed || running || handed || gate.hidden || phase !== 'ready' || !armed) return;
      context.startMusic();
      if (still() || (!leaf.animate && !root.Motion?.animate)) { enter(); clearFlight(); sync(); return; }
      const centerLeaf = lightLeaf || leaf;
      const rect = centerLeaf.getBoundingClientRect();
      const width = root.innerWidth || 390, height = root.innerHeight || 844;
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      revealLight?.style.setProperty('--reveal-x', cx + 'px');
      revealLight?.style.setProperty('--reveal-y', cy + 'px');
      const labels = familyNames();
      const loveSettledAt = familyFlight.start + (labels.length - 1) * familyFlight.stagger + familyFlight.duration;
      // Default six names: Love settles 8050; soft light starts 8400; the
      // heart opens 9400..12000; cleanup 12100 ms. Extra names add 1000 ms.
      const bloomAt = loveSettledAt + 350, revealAt = bloomAt + 1000;
      const apertureDuration = 2600, completeAt = revealAt + apertureDuration + 100;
      const masked = !root.CSS?.supports || root.CSS.supports('clip-path', 'polygon(evenodd, 0px 0px, 1px 0px, 0px 1px)');
      const apertureFrames = [], initialHeart = masked ? heartWindow(width, height, cx, cy, 1) : '';
      // Build the geometry before the long family sequence, keeping the handoff
      // free of thousands of coordinate calculations while the hero starts.
      if (masked) {
        const maximum = Math.hypot(width, height) * 5;
        for (let index = 0; index <= 42; index++) {
          const t = index / 42;
          const size = 1 + rect.width * .9 * t + maximum * Math.pow(t, 3.35);
          // Preserve the small, readable heart first. As it fills the screen,
          // dissolve its outer remnants so the cleft cannot cover the names.
          const fade = Math.max(0, Math.min(1, (t - .38) / .30));
          apertureFrames.push({offset:t,opacity:1 - fade * fade * (3 - 2 * fade),clipPath:heartWindow(width, height, cx, cy, size)});
        }
      }
      const gardenPose = landscape ? root.getComputedStyle?.(landscape).transform || 'none' : 'none';
      const gardenStart = gardenPose === 'none' ? 'scale(1)' : gardenPose;
      // Capture each leaf's current sway before switching the gate's CSS state.
      const poses = hearts.map(node => root.getComputedStyle?.(node).transform || 'none');
      const centerPose = lightLeaf ? root.getComputedStyle?.(lightLeaf).transform || 'none' : 'none';
      const centerStart = centerPose === 'none' ? '' : centerPose;
      phase = 'opening'; running = true; epoch++; button.disabled = true; bed?.pause();
      document.body.classList.add('opening'); leaf.classList.add('entry-flight');
      const smooth = value => { const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t); };
      const departures = hearts.map((node, index) => {
        const direction = index === 0 ? -1 : 1, pose = poses[index] === 'none' ? '' : poses[index];
        const span = node.getBoundingClientRect().width;
        const distance = width * .82 + span * .55;
        const frames = [];
        for (let step = 0; step <= 40; step++) {
          const t = step / 40, q = 1 - t;
          const x = direction * (3 * q * q * t * width * .07 + 3 * q * t * t * width * .36 + t * t * t * distance);
          const y = height * (3 * q * q * t * -.10 + 3 * q * t * t * (index ? -.08 : -.20) + t * t * t * (index ? -.12 : -.17));
          const bank = direction * (Math.sin(Math.PI * t) * 16 + 23 * t) + Math.sin(t * Math.PI * 3) * 5 * q;
          // Translation precedes the captured rotation, so departures really
          // travel to the viewport's left and right instead of along leaf axes.
          frames.push({offset:t, opacity:t < .84 ? 1 : 1 - smooth((t - .84) / .16),
            transform:'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) ' + pose +
              ' rotate(' + bank.toFixed(2) + 'deg) rotateY(' + (direction * Math.sin(Math.PI * t) * 26).toFixed(2) + 'deg) scale(' + (1 - .13 * t).toFixed(3) + ')'});
        }
        return animate(node, frames, {duration:index ? 1500 : 1400,easing:'cubic-bezier(.3,.1,.42,1)'});
      });
      if (departures.length ? departures.some(value => !value) : !animate(leaf, [{opacity:1},{opacity:0}], {duration:1400,easing:'ease-in-out'})) { finishNow(); return; }
      animate(lightReveal, [{opacity:0},{opacity:1}], {duration:850,delay:300,easing:'cubic-bezier(.2,.6,.25,1)'});
      animate(lightHalo, [
        {opacity:.38,transform:'translate(-50%,-50%) scale(.86)'},
        {opacity:.6,transform:'translate(-50%,-50%) scale(1.18)'}
      ], {duration:1000,delay:bloomAt,easing:'cubic-bezier(.4,0,.2,1)'});
      animate(lightRays, [
        {opacity:.28,transform:'translate(-50%,-50%) scale(.9)'},
        {opacity:.35,transform:'translate(-50%,-50%) scale(1.1)'}
      ], {duration:1000,delay:bloomAt,easing:'cubic-bezier(.4,0,.2,1)'});
      gatherFamily(labels, width, height, cx, cy);
      if (lightLeaf) {
        animate(lightLeaf, [
          {opacity:0,transform:centerStart + ' translateY(26px) rotate(12deg) scale(.68)'},
          {opacity:1,transform:centerStart + ' translateY(0px) rotate(-2deg) scale(1)'}
        ], {duration:550,delay:700,easing:'cubic-bezier(.2,.6,.25,1)'});
      }
      animate(landscape, [{transform:gardenStart},{transform:gardenStart + ' scale(1.055)'}], {duration:completeAt,easing:'cubic-bezier(.2,.45,.35,1)'});
      animate(copy, [{opacity:1},{opacity:0}], {duration:550,easing:'ease-in-out'});
      animate(guidance, [{opacity:1},{opacity:0}], {duration:280,easing:'ease-out'});
      sync();
      later(() => {
        if (!revealLight) return;
        // This translucent light remains outside the mask. It softens the
        // seam while the heart silhouette stays clearly visible underneath.
        revealLight.hidden = false; revealLight.style.opacity = '0';
        animate(revealLight, [
          {offset:0,opacity:0}, {offset:1000 / 3600,opacity:.46},
          {offset:1600 / 3600,opacity:.32}, {offset:1,opacity:0}
        ], {duration:3600,easing:'linear'});
      }, bloomAt);
      later(() => {
        familyLeaves[familyLeaves.length - 1]?.style.setProperty('will-change', 'transform, opacity');
      }, revealAt - 180);
      later(() => {
        const love = familyLeaves[familyLeaves.length - 1], pose = familyPoses.get(love);
        const zoom = [];
        for (let index = 0; index <= 42; index++) {
          const t = index / 42;
          zoom.push({offset:t,opacity:1 - smooth((t - .12) / .50),
            transform:(pose?.transform || centerStart + ' rotate(-2deg)') + ' scale(' + (1 + 4.2 * Math.pow(t, 1.35)).toFixed(3) + ')'});
        }
        // Keep the GPU work local: only Love enlarges, never its viewport-sized
        // parent or the lower filtered leaves resting beneath it.
        animate(love || lightLeaf, zoom, {duration:apertureDuration,easing:'linear'});
        veil.hidden = false; veil.style.opacity = '1';
        if (masked) veil.style.setProperty('clip-path', initialHeart);
        else veil.style.removeProperty('clip-path');
        move(landscape, veil); move(lightReveal || leaf, veil);
        enter();
        const aperture = masked && animate(veil, apertureFrames, {duration:apertureDuration,easing:'linear'});
        if (!aperture) {
          veil.style.removeProperty('clip-path');
          const dissolve = animate(veil, [{opacity:1},{opacity:0}], {duration:apertureDuration,easing:'ease-in-out'});
          if (!dissolve) finishNow();
        }
      }, revealAt);
      later(() => { clearFlight(); sync(); }, completeAt);
    }
    on(button, 'click', open);
    on(root, 'resize', queueNameFit);
    on(document, 'ea:typeset', queueNameFit);
    on(clearButton, 'click', event => { if (!running && !handed && bed && phase !== 'ready') { revealCopy(); focusAfterClear = event.detail === 0 || document.activeElement === clearButton; phase = 'clearing'; gate.setAttribute('data-entry-state', phase); bed.clear(); } });
    on(document, 'visibilitychange', () => { if (document.hidden && running) finishNow(); else sync(); });
    on(root, 'pagehide', () => { suspended = true; if (running) finishNow(); else sync(); });
    on(root, 'pageshow', () => { suspended = false; sync(); queueNameFit(); });
    on(root, 'invitation:entered', () => { if (!handed) { handed = true; clearFlight(); } sync(); });
    on(reduced, 'change', () => { if (reduced.matches && running) finishNow(); else sync(); });
    current = { open, stop, sync, destroy() {
      if (destroyed) return;
      clearFlight(); destroyed = true; bed?.destroy(); disposers.forEach(dispose => dispose()); button.disabled = originalDisabled; veil.hidden = originalVeilHidden;
      if (revealLight) revealLight.hidden = originalLightHidden;
      if (nameFrame) root.cancelAnimationFrame?.(nameFrame); nameFrame = 0; names.forEach(restoreName);
      if (originalState == null) gate.removeAttribute('data-entry-state'); else gate.setAttribute('data-entry-state', originalState);
      if (originalMotion == null) gate.removeAttribute('data-entry-motion'); else gate.setAttribute('data-entry-motion', originalMotion);
      if (originalCopy == null) gate.removeAttribute('data-entry-copy'); else gate.setAttribute('data-entry-copy', originalCopy);
    }};
    if (names.length && root.MutationObserver) {
      const observer = new root.MutationObserver(queueNameFit);
      names.forEach(({node}) => observer.observe(node, {childList:true, characterData:true, subtree:true}));
      disposers.push(() => observer.disconnect());
    }
    document.fonts?.ready?.then(queueNameFit, () => {});
    makeBed(); queueNameFit(); return current;
  }
  root.PatjhadEntry = { init };
})(window);
