/* Position builder-uploaded artwork relative to its invitation section. */
(() => {
  'use strict';

  const runtime = window.MotiInvitation;
  if (!runtime) return;
  const templateId = 'moti-jharokha';
  const query = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const editor = runtime.editorPreview && query.get('editorStage') === 'logo' &&
    parent !== window && location.origin !== 'null';
  const templateBase = new URL('../../../', document.currentScript.src);
  const targets = new Map(Object.entries({
    opening: 'opening-envelope',
    couple: 'pearl-card',
    invite: 'wedding-invitation',
    date: 'countdown',
    story: 'our-story',
    venue: 'venue',
    events: 'celebrations',
    dress: 'dress-code',
    transport: 'transportation',
    stay: 'where-to-stay',
    gift: 'wedding-gift',
    rsvp: 'rsvp',
    closing: 'closing'
  }).map(([section, id]) => [section, document.getElementById(id)]));
  const layers = new Map();
  const entries = new Map();
  let selectedId = '';
  let drag;

  function imageSource(source) {
    const safe = window.WeddingKeepsakeModel.image(source);
    if (!safe) return '';
    try {
      const url = /^\/(?:uploads|api)\//.test(safe)
        ? new URL(safe.slice(1), templateBase)
        : new URL(safe, document.baseURI);
      return !url.username && !url.password &&
        (url.protocol === 'https:' || (url.protocol === 'http:' && url.origin === templateBase.origin)) ? url.href : '';
    } catch (_) { return ''; }
  }

  function position(node, x, y) {
    node.style.setProperty('--moti-logo-x', x + '%');
    node.style.setProperty('--moti-logo-y', y + '%');
  }

  function setEditable(entry) {
    const editable = editor && entry.logo.id === selectedId;
    entry.node.toggleAttribute('data-moti-logo-editable', editable);
    if (editable) {
      const label = entry.logo.alt ? 'Move ' + entry.logo.alt + ' logo' : 'Move logo';
      entry.node.tabIndex = 0;
      entry.node.setAttribute('role', 'button');
      entry.node.setAttribute('aria-label', label + ' with the arrow keys');
    } else {
      entry.node.removeAttribute('tabindex');
      entry.node.removeAttribute('role');
      entry.node.removeAttribute('aria-label');
    }
  }

  function keepInFrame(node, x, y) {
    const bounds = node.parentElement.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    const halfWidth = bounds.width ? Math.min(50, 50 * rect.width / bounds.width) : 0;
    const halfHeight = bounds.height ? Math.min(50, 50 * rect.height / bounds.height) : 0;
    const clamp = (percent, half) => Math.round(Math.max(half, Math.min(100 - half, percent)) * 100) / 100;
    return [clamp(x, halfWidth), clamp(y, halfHeight)];
  }

  function commitPosition(entry, x, y) {
    if (entry.logo.id !== selectedId || !entries.has(entry.logo.id)) return;
    entry.logo = { ...entry.logo, x, y };
    position(entry.node, x, y);
    parent.postMessage({ type: 'everafter:moti-logo-position', templateId, logoId: entry.logo.id, x, y }, location.origin);
  }

  function addEditorControls(entry) {
    const { node } = entry;
    node.addEventListener('pointerdown', event => {
      if (entry.logo.id !== selectedId || drag || event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      const rect = node.getBoundingClientRect();
      drag = {
        entry,
        pointerId: event.pointerId,
        offsetX: event.clientX - rect.left - rect.width / 2,
        offsetY: event.clientY - rect.top - rect.height / 2
      };
      node.setPointerCapture(event.pointerId);
      node.focus({ preventScroll: true });
    });
    node.addEventListener('pointermove', event => {
      if (drag?.entry !== entry || drag.pointerId !== event.pointerId) return;
      const bounds = node.parentElement.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      drag.coordinates = keepInFrame(node,
        100 * (event.clientX - bounds.left - drag.offsetX) / bounds.width,
        100 * (event.clientY - bounds.top - drag.offsetY) / bounds.height);
      position(node, ...drag.coordinates);
    });
    function finishDrag(event) {
      if (drag?.entry !== entry || drag.pointerId !== event.pointerId) return;
      const coordinates = drag.coordinates;
      drag = undefined;
      if (event.type === 'pointerup' && coordinates) commitPosition(entry, ...coordinates);
      else position(node, entry.logo.x, entry.logo.y);
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) node.addEventListener(type, finishDrag);
    // Moving artwork over the wax seal must not activate the envelope.
    node.addEventListener('click', event => {
      if (entry.logo.id === selectedId) event.stopPropagation();
    });
    node.addEventListener('keydown', event => {
      const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!direction || event.altKey || event.ctrlKey || event.metaKey || entry.logo.id !== selectedId) return;
      event.preventDefault();
      const step = event.shiftKey ? 5 : 1;
      const bounds = node.parentElement.getBoundingClientRect();
      const rect = node.getBoundingClientRect();
      const x = 100 * (rect.left + rect.width / 2 - bounds.left) / bounds.width;
      const y = 100 * (rect.top + rect.height / 2 - bounds.top) / bounds.height;
      commitPosition(entry, ...keepInFrame(node, x + direction[0] * step, y + direction[1] * step));
    });
  }

  function layerFor(section) {
    if (!layers.has(section)) {
      const layer = document.createElement('div');
      layer.className = 'moti-logo-layer';
      targets.get(section).append(layer);
      layers.set(section, layer);
    }
    return layers.get(section);
  }

  function entryFor(logo) {
    if (!entries.has(logo.id)) {
      const node = document.createElement('div');
      node.className = 'moti-logo';
      node.dataset.motiLogoId = logo.id;
      node.hidden = true;
      const image = document.createElement('img');
      image.decoding = 'async';
      image.draggable = false;
      node.append(image);
      const entry = { node, image, logo };
      if (editor) addEditorControls(entry);
      entries.set(logo.id, entry);
    }
    return entries.get(logo.id);
  }

  function setImage(entry, src) {
    const { image, node, logo } = entry;
    node.hidden = true;
    image.fetchPriority = logo.section === 'couple' ? 'high' : 'auto';
    image.src = src;
    const finish = decoded => {
      if (entry.pending !== pending) return;
      entry.pending = undefined;
      if (!decoded || entry.omitted) return;
      const ratio = image.naturalWidth / image.naturalHeight;
      if (Number.isFinite(ratio) && ratio > 0) {
        node.style.setProperty('--moti-logo-ratio', ratio);
        node.hidden = false;
      }
    };
    const pending = image.decode().then(() => finish(true), () => finish(false));
    entry.pending = pending;
  }

  function syncLogos(logos) {
    const visible = new Set();
    for (const logo of logos || []) {
      const src = imageSource(logo.src);
      if (!src || !targets.get(logo.section)) continue;
      const entry = entryFor(logo);
      const layer = layerFor(logo.section);
      if (entry.node.parentElement !== layer) layer.append(entry.node);
      entry.logo = logo;
      if (drag?.entry !== entry) position(entry.node, logo.x, logo.y);
      entry.node.style.setProperty('--moti-logo-width', logo.width + 'cqw');
      entry.image.alt = logo.alt;
      if (entry.image.src !== src) setImage(entry, src);
      setEditable(entry);
      visible.add(logo.id);
    }
    for (const [id, entry] of entries) {
      if (visible.has(id)) continue;
      if (drag?.entry === entry) drag = undefined;
      entry.node.remove();
      entries.delete(id);
    }
    for (const [section, layer] of layers) {
      if (layer.firstElementChild) continue;
      layer.remove();
      layers.delete(section);
    }
  }
  syncLogos(runtime.logos);
  document.addEventListener('apology:config', event => syncLogos(event.detail?.logos));

  if (!runtime.editorPreview) {
    const pendingCover = () => [...entries.values()].filter(entry => entry.logo.section === 'couple' && entry.pending);
    window.MotiCoverLogos = Object.freeze({
      get pending() { return pendingCover().length > 0; },
      whenReady: () => Promise.all(pendingCover().map(entry => entry.pending)),
      seal: () => pendingCover().forEach(entry => { entry.omitted = true; })
    });
  }

  if (editor) window.addEventListener('message', event => {
    if (event.source !== parent || event.origin !== location.origin ||
      event.data?.type !== 'everafter:moti-logo-edit' || event.data?.templateId !== templateId) return;
    selectedId = typeof event.data.logoId === 'string' ? event.data.logoId : '';
    for (const entry of entries.values()) setEditable(entry);
  });
})();
