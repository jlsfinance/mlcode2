/* Authored scenes enter once; editable copy and controls stay in normal flow. */
(function (root) {
  'use strict';
  let current;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };

  function init(ctx = {}) {
    current?.destroy();
    const doc = root.document;
    const page = doc.getElementById('invitation-page');
    const nodes = Array.from(page?.querySelectorAll('[data-finale]') || []);
    if (!nodes.length) return { nodes:[], sync() {}, reset() {}, destroy() {} };
    const story = doc.getElementById('story'), gate = doc.getElementById('gate'), menu = doc.getElementById('nav-menu');
    const photo = doc.getElementById('story-photo'), photoFrame = photo?.closest('[data-photo-frame]');
    const reduced = ctx.reduced || root.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches:false };
    const couple=story&&story.getAttribute('data-couple-scene')!==null?root.NeelanganCoupleLake?.init?.({story,reduced,cardPreview:ctx.cardPreview}):null;
    const scenes = new Map(nodes.filter(node => node.getAttribute('data-finale-scene') !== null)
      .map(node => [node, {
        anchor:node.querySelector('[data-finale-anchor]') || node, revealed:false,
        artwork:Array.from(node.querySelectorAll('[data-finale-ready]')).map(image => ({ image, failed:Boolean(image.complete && !(image.naturalWidth > 0)) }))
      }]));
    const restores = [], disposers = [];
    let destroyed = false, allowed = false, suspended = false;
    function rememberAttribute(node, name) {
      const previous = node.getAttribute(name);
      restores.push(() => previous === null ? node.removeAttribute(name) : node.setAttribute(name, previous));
    }
    function rememberProperty(node, name) {
      const previous = node.style.getPropertyValue(name), priority = node.style.getPropertyPriority?.(name) || '';
      restores.push(() => previous ? node.style.setProperty(name, previous, priority) : node.style.removeProperty(name));
    }
    nodes.forEach(node => {
      ['data-finale-state','data-finale-motion'].forEach(name => rememberAttribute(node, name));
      ['--finale-progress','--finale-parallax'].forEach(name => rememberProperty(node, name));
      if (scenes.has(node)) rememberAttribute(node, 'data-finale-scene-revealed');
    });
    if (story) rememberAttribute(story, 'data-couple-photo');
    function on(target, type, callback) {
      target?.addEventListener?.(type, callback);
      disposers.push(() => target?.removeEventListener?.(type, callback));
    }
    scenes.forEach(scene => scene.artwork.forEach(art => {
      on(art.image, 'load', () => { if (destroyed) return; art.failed = false; sync(); });
      on(art.image, 'error', () => { if (destroyed) return; art.failed = true; sync(); });
    }));
    function exposed() {
      return allowed && !suspended && !doc.hidden && !page.hidden && !page.inert && (!gate || gate.hidden) && (!menu || menu.hidden) &&
        !doc.body?.classList.contains('dialog-open') && !doc.querySelector('dialog[open]');
    }
    function photoState() {
      if (!story) return;
      // The shared loader alone owns src, alt, hidden and its error fallback.
      const custom = photoFrame && !photoFrame.hidden && Boolean(photo?.getAttribute('src')) && photo.complete && photo.naturalWidth > 0;
      story.setAttribute('data-couple-photo', custom ? 'custom' : 'illustration');
      couple?.photo(custom?photo:null);
    }
    function setPose(node, progress, parallax) {
      node.style.setProperty('--finale-progress', progress.toFixed(4));
      node.style.setProperty('--finale-parallax', parallax.toFixed(4));
    }
    function changed(node, name, value) {
      if (node.getAttribute(name) !== value) node.setAttribute(name, value);
    }
    function sync(isAllowed) {
      if (destroyed) return;
      if (typeof isAllowed === 'boolean') allowed = isAllowed;
      photoState();
      const still = reduced.matches || ctx.cardPreview;
      const active = exposed(), viewport = root.visualViewport;
      const top = viewport?.offsetTop || 0, left = viewport?.offsetLeft || 0;
      const height = Math.max(1, viewport?.height || root.innerHeight || 1), width = Math.max(1, viewport?.width || root.innerWidth || 1);
      nodes.forEach(node => {
        if(node===story&&couple){
          const anchor=node.querySelector('.couple-reveal')||node,box=anchor.getBoundingClientRect();
          const visible=!node.hidden&&!node.closest('[hidden]')&&box.width>0&&box.height>0&&box.right>left&&box.left<left+width&&box.bottom>top&&box.top<top+height;
          couple.sync(active,visible);
          node.setAttribute('data-finale-motion',node.getAttribute('data-couple-motion')||'paused');
          node.setAttribute('data-finale-state',still?'static':node.getAttribute('data-couple-state')==='settled'?'open':'entering');
          return;
        }
        const scene = scenes.get(node);
        if (scene) {
          if (still) {
            scene.revealed = true; changed(node, 'data-finale-scene-revealed', 'true');
            changed(node, 'data-finale-state', 'static'); changed(node, 'data-finale-motion', 'paused'); return;
          }
          changed(node, 'data-finale-state', scene.revealed ? 'open' : 'waiting');
          if (!active || node.hidden || node.closest('[hidden]')) { changed(node, 'data-finale-motion', 'paused'); return; }
          const box = scene.anchor.getBoundingClientRect();
          const visible = !scene.anchor.closest('[hidden]') && box.width > 0 && box.height > 0 && box.right > left && box.left < left + width && box.bottom > top && box.top < top + height;
          const shown = Math.max(0, Math.min(box.bottom, top + height) - Math.max(box.top, top));
          const ready = scene.artwork.every(art => art.failed || (art.image.complete && art.image.naturalWidth > 0));
          if (!scene.revealed && ready && visible && shown >= Math.min(box.height, height) * .3) {
            scene.revealed = true; changed(node, 'data-finale-scene-revealed', 'true'); changed(node, 'data-finale-state', 'open');
          }
          // CSS owns the entrance clock. Scroll only supplies exposure, never
          // a transform/progress value or a restart of the completed entrance.
          changed(node, 'data-finale-motion', scene.revealed && visible ? 'active' : 'paused'); return;
        }
        if (still) {
          setPose(node, 1, 0); node.setAttribute('data-finale-state','static'); node.setAttribute('data-finale-motion','paused'); return;
        }
        if (!active || node.hidden || node.closest('[hidden]')) { node.setAttribute('data-finale-motion','paused'); return; }
        const anchor = node.querySelector('.couple-reveal') || node;
        const box = anchor.getBoundingClientRect();
        const visible = box.width > 0 && box.height > 0 && box.right > left && box.left < left + width && box.bottom > top && box.top < top + height;
        node.setAttribute('data-finale-motion', visible ? 'active' : 'paused');
        if (!visible) return;
        // Stage geometry is independent of the length of the couple's story.
        const progress = ease((top + height * .88 - box.top) / Math.max(1, height * .58));
        const parallax = clamp((top + height - box.top) / (height + box.height)) * 2 - 1;
        setPose(node, progress, parallax);
        node.setAttribute('data-finale-state', progress >= .999 ? 'open' : 'entering');
      });
    }
    function reset() {
      if (destroyed) return;
      allowed = false;
      nodes.forEach(node => {
        setPose(node, 1, 0);
        const scene = scenes.get(node);
        if (scene) {
          scene.revealed = Boolean(reduced.matches || ctx.cardPreview);
          changed(node, 'data-finale-scene-revealed', String(scene.revealed));
        }
        node.setAttribute('data-finale-state', scene?.revealed ? 'static' : 'waiting'); node.setAttribute('data-finale-motion','paused');
      });
      couple?.reset();
      photoState();
    }
    on(photo, 'load', () => sync()); on(photo, 'error', () => sync());
    on(doc, 'visibilitychange', () => sync());
    on(root, 'pagehide', () => { suspended = true; sync(); });
    on(root, 'pageshow', () => { suspended = false; sync(); });
    on(reduced, 'change', () => sync());
    const resize = typeof root.ResizeObserver === 'function' ? new root.ResizeObserver(() => sync()) : null;
    nodes.forEach(node => resize?.observe(scenes.get(node)?.anchor || node.querySelector('.couple-reveal') || node));
    const mutation = photoFrame && typeof root.MutationObserver === 'function' ? new root.MutationObserver(() => sync()) : null;
    mutation?.observe(photoFrame, { attributes:true, attributeFilter:['hidden'] });
    if (photo) mutation?.observe(photo, { attributes:true, attributeFilter:['src'] });
    reset();
    current = {
      nodes, sync, reset,
      destroy() {
        if (destroyed) return;
        destroyed = true; resize?.disconnect(); mutation?.disconnect(); disposers.forEach(dispose => dispose());
        couple?.destroy();
        restores.reverse().forEach(restore => restore());
      }
    };
    return current;
  }
  root.NeelanganFinale = { init };
})(window);
