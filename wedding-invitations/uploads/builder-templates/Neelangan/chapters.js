/* Garden chapters enhance the shared guest runtime's live, editable content. */
(function (root) {
  'use strict';
  let current;
  const scenes = {
    mehendi: { type: 'mehendi', image: 'assets/chapters-mehendi-v37.webp', lead: 'A little colour. A little laughter. A beautiful beginning.' },
    haldi: { type: 'haldi', image: 'assets/chapters-haldi-v37.webp', lead: 'Love, laughter and a little golden glow.' },
    evening: { type: 'sangeet', image: 'assets/emblem-sangeet.webp', lead: 'Every note brings us a little closer.' },
    vows: { type: 'wedding', image: 'assets/emblem-wedding.webp', lead: 'Two hearts, one promise, and everyone we love.' },
    reception: { type: 'reception', image: 'assets/emblem-reception.webp', lead: 'A celebration of love, laughter and all of us.' },
    vidaai: { type: 'vidaai', image: 'assets/emblem-vidaai.webp', lead: 'With full hearts, a new chapter begins.' }
  };

  function init(ctx) {
    current?.destroy();
    const page = document.getElementById('invitation-page');
    if (page?.dataset.chapters !== 'garden-v37') return { nodes: [], sync() {}, reset() {}, destroy() {} };
    const gate = document.getElementById('gate'), menu = document.getElementById('nav-menu');
    const reduced = ctx.reduced || root.matchMedia('(prefers-reduced-motion: reduce)');
    const rituals = page.dataset.rituals === 'lotus-v38';
    const chapters = [], decorations = [], restores = [];
    let destroyed = false;

    function remember(node, attribute) {
      const value = node.getAttribute(attribute);
      restores.push(() => {
        if (value === null) node.removeAttribute(attribute);
        else node.setAttribute(attribute, value);
      });
    }
    function register(node, type) {
      if (!node) return;
      ['data-chapter-type', 'data-chapter-state', 'data-chapter-motion'].forEach(attribute => remember(node, attribute));
      node.setAttribute('data-chapter-type', type);
      chapters.push({ node, opened: false });
    }
    function move(node, target) {
      const parent = node.parentNode || node.parentElement, next = node.nextSibling;
      restores.push(() => parent?.insertBefore(node, next?.parentNode === parent || next?.parentElement === parent ? next : null));
      target.append(node);
    }
    if (!rituals) register(document.getElementById('invitation'), 'invitation');
    document.querySelectorAll('#events-list .ceremony').forEach((article, position) => {
      if (rituals) return;
      const copy = article.querySelector('.ceremony-copy'), art = article.querySelector('.ceremony-art');
      if (!copy) return;
      const configuredIndex = Number(article.dataset.eventIndex);
      const index = Number.isInteger(configuredIndex) && configuredIndex >= 0 ? configuredIndex : position;
      const configured = ctx.config?.events?.[index] || {};
      const key = article.dataset.scene || configured.scene;
      const design = scenes[key === 'sangeet' ? 'evening' : key === 'wedding' ? 'vows' : key] || scenes.mehendi;
      register(article, design.type);
      const scene = document.createElement('div'); scene.className = 'chapter-scene';
      const content = document.createElement('div'); content.className = 'chapter-content';
      const lead = document.createElement('p'); lead.className = 'chapter-lead'; lead.textContent = design.lead;
      article.insertBefore(scene, copy); article.insertBefore(content, copy);
      if (art) {
        move(art, scene);
        const image = art.querySelector('img');
        // Keep the actual image and figure: the shared loader's error handler
        // owns this figure, and uploaded photographs must retain their source.
        if (image && !ctx.safeUrl?.(configured.image, 'image')) {
          remember(image, 'src'); remember(image, 'alt');
          image.setAttribute('src', design.image); image.setAttribute('alt', '');
          scene.setAttribute('aria-hidden', 'true');
        }
      }
      move(copy, content);
      const heading = copy.querySelector('h3');
      copy.insertBefore(lead, heading?.nextSibling || copy.firstChild);
      decorations.push(scene, content, lead);
    });
    register(document.getElementById('story'), 'couple');
    const events = rituals ? null : document.getElementById('events');
    if (events) remember(events, 'data-chapter-motion');

    function exposed() {
      return !document.hidden && (!gate || gate.hidden) && (!menu || menu.hidden) && !page.hidden && !page.inert &&
        !document.body?.classList.contains('dialog-open') && !document.querySelector('dialog[open]');
    }
    function state(node) {
      if (node.hidden || node.closest?.('[hidden]')) return { intersects: false, ready: false };
      const box = node.getBoundingClientRect(), viewport = root.visualViewport;
      const top = viewport?.offsetTop || 0, left = viewport?.offsetLeft || 0;
      const height = viewport?.height || root.innerHeight, width = viewport?.width || root.innerWidth;
      const shown = Math.max(0, Math.min(box.bottom, top + height) - Math.max(box.top, top));
      const intersects = box.height > 0 && box.width > 0 && shown > 0 && box.right > left && box.left < left + width;
      return { intersects, ready: intersects && shown >= Math.min(box.height, height) * .15 };
    }
    function sync(allowed = exposed()) {
      if (destroyed) return;
      const still = reduced.matches || ctx.cardPreview;
      let eventActive = false;
      chapters.forEach(chapter => {
        const { node } = chapter, view = state(node);
        const focused = Boolean(document.activeElement && node.contains(document.activeElement));
        if (still || focused || (allowed && view.ready)) chapter.opened = true;
        // Nothing starts closed beneath the gate or requires a tap to read.
        // Once revealed, a chapter remains open until an explicit replay.
        if (allowed || still || focused) node.setAttribute('data-chapter-state', chapter.opened ? 'open' : 'closed');
        const active = !still && allowed && view.intersects;
        node.setAttribute('data-chapter-motion', active ? 'active' : 'paused');
        if (active && node.classList.contains('ceremony')) eventActive = true;
      });
      events?.setAttribute('data-chapter-motion', eventActive ? 'active' : 'paused');
    }
    function reset() {
      if (destroyed) return;
      chapters.forEach(chapter => {
        chapter.opened = false;
        chapter.node.setAttribute('data-chapter-state', 'open');
        chapter.node.setAttribute('data-chapter-motion', 'paused');
      });
      events?.setAttribute('data-chapter-motion', 'paused');
    }
    reset();
    current = {
      nodes: chapters.map(chapter => chapter.node), sync, reset,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        restores.reverse().forEach(restore => restore());
        decorations.forEach(node => node.remove());
      }
    };
    return current;
  }
  root.NeelanganChapters = { init };
})(window);
