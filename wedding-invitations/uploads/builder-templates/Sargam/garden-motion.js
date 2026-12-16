/* Quiet butterflies belong to the letter and visit, away from the ornate event mounts. */
(function () {
  'use strict';
  let current;
  function init() {
    current?.destroy();
    const engine = window.Motion;
    if (!engine || typeof engine.animate !== 'function') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const gate = document.getElementById('gate'), menu = document.getElementById('nav-menu');
    const dialogs = Array.from(document.querySelectorAll('dialog'));
    const asset = (window.SargamModel?.assets || '/wedding-invitations/uploads/builder-templates/Sargam/assets/') + 'butterfly-ivory.png';
    const fields = [], disposers = [];
    let suspended = false, destroyed = false, resizeFrame = 0;
    function listen(target, name, fn, settings) {
      target?.addEventListener(name, fn, settings);
      disposers.push(() => target?.removeEventListener(name, fn, settings));
    }
    function allowed() {
      return !destroyed && !suspended && !document.hidden && !reduced.matches &&
        (!gate || gate.hidden) && (!menu || menu.hidden) && !dialogs.some(dialog => dialog.open);
    }
    function active(field) { return Boolean(allowed() && !field.failed && field.visible && !field.target.closest('[hidden]')); }
    function sync() {
      fields.forEach(field => {
        const on = active(field);
        field.layer.dataset.active = String(on);
        if (field.active === on) return;
        field.active = on;
        field.controls.forEach(control => on ? control.play() : control.pause());
      });
    }
    function dimensions(field) {
      const bounds = field.target.getBoundingClientRect();
      const width = bounds.width || field.target.clientWidth;
      const height = bounds.height || field.target.clientHeight;
      const size = field.sprite.getBoundingClientRect().width || (width < 600 ? 48 : 60);
      const gutter = width < 600 ? 7 : Math.max(14, width * .035);
      const edge = field.side === 'right' ? width - size - gutter : gutter;
      const direction = field.side === 'right' ? -1 : 1;
      const reach = Math.min(32, Math.max(12, width * .045));
      const anchor = field.kind === 'letter' ? field.target.querySelector('#letter-scene') : field.target.querySelector('.venue-portrait');
      const anchorBounds = anchor?.getBoundingClientRect();
      let top = field.kind === 'letter' && anchorBounds ? anchorBounds.top - bounds.top + 28 :
        field.kind === 'visit' && anchorBounds ? anchorBounds.top - bounds.top + anchorBounds.height * field.height :
        Math.min(height * .22, 200);
      top = Math.max(size, Math.min(height - size * 2, top));
      const rise = Math.min(100, Math.max(38, height * .11));
      const points = [[0,.50,-18],[.62,.12,-34],[1,-.44,-17],[.32,-.72,12],[.1,-.25,25],[.75,.33,8],[0,.5,-18]];
      return points.map(([dx,dy,tilt]) => {
        const x = Math.max(2, Math.min(width - size - 2, edge + direction * reach * dx));
        const y = Math.max(5, Math.min(height - size - 5, top + rise * dy));
        return 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (tilt * direction) + 'deg)';
      });
    }
    function startFlight(field, phase = 0) {
      if (field.failed) return;
      field.flight?.stop();
      if (field.flight) field.controls = field.controls.filter(control => control !== field.flight);
      field.flight = null;
      try {
        field.flight = engine.animate(field.sprite, {
          transform:dimensions(field), opacity:field.kind === 'visit' ? [.76,.96,1,.88,.96,.76,.76] : [0,.95,1,1,.95,0,0]
        }, {duration:field.duration, times:[0,.10,.29,.48,.65,.80,1], repeat:Infinity, ease:'easeInOut', autoplay:false});
        field.flight.pause(); field.flight.time = phase * field.duration;
        field.controls.push(field.flight);
        field.active = null;
      } catch (_) {
        field.failed = true;
        field.layer.hidden = true;
        field.controls.forEach(control => control.stop()); field.controls = [];
      }
    }
    function build(target, kind, {side = 'right', height = .55, phase = 0, duration = 17, size = 'regular'} = {}) {
      if (!target) return;
      const layer = document.createElement('div'); layer.className = 'garden-flight-layer';
      layer.setAttribute('aria-hidden', 'true'); layer.dataset.active = 'false';
      const sprite = document.createElement('span'); sprite.className = 'garden-butterfly'; sprite.dataset.size = size;
      const parts = ['garden-wing garden-wing-left','garden-wing garden-wing-right','garden-butterfly-body'].map(className => {
        const image = document.createElement('img'); image.className = className; image.src = asset;
        image.alt = ''; image.width = image.height = 1254; image.draggable = false;
        sprite.appendChild(image); return image;
      });
      layer.appendChild(sprite); target.appendChild(layer);
      const field = {target, kind, layer, sprite, side, height,
        controls:[], flight:null, visible:false, active:null, duration:kind === 'letter' ? 13 : duration};
      try {
        const left = engine.animate(parts[0], {transform:['rotateY(0deg)','rotateY(69deg)','rotateY(0deg)']},
          {duration:.42, repeat:Infinity, ease:'easeInOut', autoplay:false});
        field.controls.push(left);
        const right = engine.animate(parts[1], {transform:['rotateY(0deg)','rotateY(-66deg)','rotateY(0deg)']},
          {duration:.42, repeat:Infinity, ease:'easeInOut', autoplay:false});
        left.pause(); right.pause(); left.time = phase * .42; right.time = phase * .42 + .025;
        field.controls.push(right); startFlight(field, phase);
        fields.push(field);
      } catch (_) {
        field.controls.forEach(control => control.stop()); layer.remove();
      }
    }
    build(document.getElementById('invitation'), 'letter');
    const visit = document.getElementById('travel');
    build(visit, 'visit', {side:'left',height:.23,phase:.12,duration:16,size:'small'});
    build(visit, 'visit', {side:'right',height:.45,phase:.46,duration:19});
    build(visit, 'visit', {side:'left',height:.82,phase:.71,duration:22,size:'small'});
    if (!fields.length) return;
    const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      if (destroyed) return;
      entries.forEach(entry => { fields.filter(item => item.target === entry.target).forEach(field => { field.visible = entry.isIntersecting; }); });
      sync();
    }, {threshold:.1}) : null;
    fields.forEach(field => { if (observer) observer.observe(field.target); else field.visible = true; });
    const mutation = typeof MutationObserver === 'function' ? new MutationObserver(sync) : null;
    [gate, menu].filter(Boolean).forEach(target => mutation?.observe(target, {attributes:true, attributeFilter:['hidden']}));
    dialogs.forEach(target => mutation?.observe(target, {attributes:true, attributeFilter:['open']}));
    listen(document, 'visibilitychange', sync); listen(reduced, 'change', sync);
    listen(window, 'pagehide', () => { suspended = true; sync(); });
    listen(window, 'pageshow', () => { suspended = false; sync(); });
    listen(window, 'resize', () => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        fields.forEach(field => {
          const phase = field.flight && Number.isFinite(field.flight.time) ? (field.flight.time % field.duration) / field.duration : 0;
          startFlight(field, phase);
        });
        sync();
      });
    }, {passive:true});
    sync();
    current = {destroy() {
      if (destroyed) return; destroyed = true;
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      observer?.disconnect(); mutation?.disconnect(); disposers.forEach(dispose => dispose());
      fields.forEach(field => { field.controls.forEach(control => control.stop()); field.layer.remove(); });
    }};
    return current;
  }
  window.SargamGarden = {init};
})();
