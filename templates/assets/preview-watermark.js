/* Preview branding is visual attribution, not a replacement for publication access checks. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else if (!root.EverafterPreviewWatermark) root.EverafterPreviewWatermark = factory(root);
})(typeof window !== 'undefined' ? window : globalThis, function createPreviewWatermark(root) {
  'use strict';
  const doc = root.document;
  const script = doc.currentScript || doc.querySelector('script[data-ea-watermark-template]');
  const templateId = script?.getAttribute('data-ea-watermark-template') || '';
  const previewFlags = ['builder', 'dashboard', 'preview', 'demo', 'cardPreview', 'staticPreview', 'silentPreview'];

  function isPublishedContext() {
    const query = new URLSearchParams(root.EA_RENDER_QUERY || '');
    const locationQuery = new URLSearchParams(root.location?.search || '');
    if (previewFlags.some(key => query.has(key) || locationQuery.has(key))) return false;
    const project = root.EA_PUBLIC_PROJECT;
    // Only the existing public-route bootstrap supplies the server-approved DTO.
    // A URL flag, a payment choice or an editor draft never authorizes a clean preview.
    return Boolean(templateId && project && typeof project.id === 'string' && project.id
      && project.template_id === templateId && project.status === 'published'
      && typeof project.slug === 'string' && project.slug
      && project.slug === root.EA_PUBLIC_SLUG && query.get('slug') === project.slug
      && query.get('public') === '1'
      && project.config && typeof project.config === 'object' && !Array.isArray(project.config));
  }

  // Freeze the decision for this document. Late preview messages or restored
  // editor state cannot change its publication classification.
  const published = isPublishedContext();
  const name = root.EA_APP?.name || 'Everafter';
  const mark = root.EA_APP?.brandEmblem || new URL('everafter-messenger.png', script?.src || doc.baseURI).href;
  // Only templates that bundle a local 4x watermark can use the smaller WebP.
  const hasLocalMark = ['neel-chhaap', 'patang', 'chiraag', 'aarsi', 'pankhi', 'resham', 'sarson', 'mogra', 'pankhuri', 'mayur', 'aangan', 'padma', 'toran', 'jaimala', 'dori', 'jhoola', 'kaleera'].includes(templateId);
  const params = new URLSearchParams(root.EA_RENDER_QUERY || '');
  const locationParams = new URLSearchParams(root.location?.search || '');
  const compact = ['cardPreview', 'staticPreview', 'openingPoster'].some(key => params.has(key) || locationParams.has(key));
  // Compact presentation belongs to the document, independent of whether its
  // current verified viewer needs a watermark. This flag grants no access.
  if (!published && compact) doc.documentElement?.setAttribute('data-ea-preview-compact', '');
  const dialogOverlays = new Map();
  let dialogObserver = null;
  let dialogResizeObserver = null;
  let motionListening = false;
  let pageHidden = false;
  let adminExempt = false;
  let adminInitialized = false;
  let adminRequest = null;
  let adminController = null;
  let cancelAdminRequest = null;
  let adminGeneration = 0;
  let adminRefreshTimer = null;
  let adminExpiryTimer = null;
  const adminEventTargets = new Set();
  const motionPreference = !published && root.matchMedia?.('(prefers-reduced-motion: reduce)');
  const connection = root.navigator?.connection;

  function syncMotion() {
    // Slow travelling figures belong to full previews only. Static cards, dialogs,
    // background pages and motion/data-saving preferences remain still.
    const running = !compact && !published && !adminExempt && !doc.hidden && !pageHidden
      && !motionPreference?.matches && !connection?.saveData && !dialogOverlays.size;
    const overlay = doc.getElementById('ea-preview-watermark');
    overlay?.setAttribute('data-ea-watermark-motion', running ? 'running' : 'still');
    overlay?.setAttribute('data-ea-watermark-dialog-open', dialogOverlays.size ? 'true' : 'false');
    for (const {overlay: mirror} of dialogOverlays.values()) mirror.setAttribute('data-ea-watermark-motion', 'still');
  }
  function pauseForPage() {
    pageHidden = true;
    if (adminInitialized) { invalidateAdmin(false); unbindAdminTargets(); }
    syncMotion();
  }
  function resumeForPage() {
    pageHidden = false;
    if (adminInitialized) { bindAdminTargets(); invalidateAdmin(); }
    syncMotion();
  }

  function clearAdminTimers() {
    if (adminRefreshTimer !== null) root.clearTimeout(adminRefreshTimer);
    if (adminExpiryTimer !== null) root.clearTimeout(adminExpiryTimer);
    adminRefreshTimer = null; adminExpiryTimer = null;
  }
  function clearOverlays() {
    dialogObserver?.disconnect(); dialogObserver = null;
    for (const [dialog, record] of dialogOverlays) {
      dialog.removeEventListener('scroll', record.update);
      dialogResizeObserver?.unobserve(dialog);
      record.overlay.remove();
    }
    dialogOverlays.clear(); dialogResizeObserver?.disconnect();
    doc.getElementById('ea-preview-watermark')?.remove();
  }
  function applyAdminPermission(allowed) {
    clearAdminTimers();
    adminExempt = allowed === true;
    if (!adminExempt) { mount(); return; }
    clearOverlays();
    // Only a verified administrator polls. A short hard lease also covers a
    // stalled refresh, session expiry and server-side allowlist revocation.
    adminRefreshTimer = root.setTimeout(() => { adminRefreshTimer = null; verifyAdmin(); }, 45000);
    adminExpiryTimer = root.setTimeout(() => { adminExpiryTimer = null; invalidateAdmin(false); }, 60000);
  }
  function verifyAdmin() {
    if (published || doc.hidden || pageHidden || typeof root.fetch !== 'function'
      || typeof root.setTimeout !== 'function' || typeof root.clearTimeout !== 'function') return Promise.resolve(false);
    if (adminRequest) return adminRequest;
    const generation = ++adminGeneration;
    const controller = typeof root.AbortController === 'function' ? new root.AbortController() : null;
    adminController = controller;
    let timeout = null;
    const verification = Promise.resolve().then(async () => {
      // The fixed same-origin endpoint is the sole authority. Neither preview
      // configuration nor parent messages/storage can grant this exception.
      const response = await root.fetch('/wedding-invitations/api/preview/access', {
        method: 'GET', credentials: 'same-origin', mode: 'same-origin',
        cache: 'no-store', redirect: 'error',
        headers: {'X-Everafter-Request': '1'},
        ...(controller ? {signal: controller.signal} : {})
      });
      if (!response.ok) return false;
      const data = await response.json();
      return data?.adminPreview === true;
    });
    const deadline = new Promise(resolve => {
      timeout = root.setTimeout(() => { controller?.abort(); resolve(false); }, 5000);
      cancelAdminRequest = () => {
        controller?.abort();
        if (timeout !== null) root.clearTimeout(timeout);
        timeout = null;
        resolve(false);
      };
    });
    const request = Promise.race([verification, deadline]).catch(() => false).then(allowed => {
      if (generation !== adminGeneration || doc.hidden || pageHidden) return false;
      applyAdminPermission(allowed);
      return allowed;
    }).finally(() => {
      if (timeout !== null) root.clearTimeout(timeout);
      if (adminRequest === request) { adminRequest = null; adminController = null; cancelAdminRequest = null; }
    });
    adminRequest = request;
    return request;
  }
  function invalidateAdmin(verify = true) {
    adminGeneration++;
    cancelAdminRequest?.(); cancelAdminRequest = null;
    adminController?.abort(); adminController = null; adminRequest = null;
    clearAdminTimers(); adminExempt = false;
    mount();
    if (verify) verifyAdmin();
  }
  function onSessionSignal() { invalidateAdmin(); }
  function onAdminVisibility() { invalidateAdmin(!doc.hidden); }
  function bindAdminTargets() {
    let target = root;
    for (let depth = 0; target && depth < 6; depth++) {
      if (!adminEventTargets.has(target)) {
        target.addEventListener?.('everafter:session', onSessionSignal);
        target.addEventListener?.('focus', onSessionSignal);
        adminEventTargets.add(target);
      }
      try {
        const parent = target.parent;
        if (!parent || parent === target) break;
        const ownOrigin = root.origin || root.location?.origin;
        const parentOrigin = parent.origin || parent.location?.origin;
        if (ownOrigin && ownOrigin !== 'null' && parentOrigin && parentOrigin !== 'null' && parentOrigin !== ownOrigin) break;
        // A srcdoc URL has a null location origin but can inherit a same-origin
        // document. Accessing the parent document is the browser's SOP check.
        if (!parent.document) break;
        target = parent;
      } catch (_) { break; }
    }
  }
  function unbindAdminTargets() {
    for (const target of adminEventTargets) {
      target.removeEventListener?.('everafter:session', onSessionSignal);
      target.removeEventListener?.('focus', onSessionSignal);
    }
    adminEventTargets.clear();
  }
  function initializeAdminVerification() {
    if (adminInitialized || published || typeof root.fetch !== 'function'
      || typeof root.setTimeout !== 'function' || typeof root.clearTimeout !== 'function') return;
    adminInitialized = true;
    bindAdminTargets();
    doc.addEventListener('visibilitychange', onAdminVisibility);
    verifyAdmin();
  }

  function element(tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function logo(size = 60) {
    const image = element('img', 'ea-preview-watermark__mark');
    if (hasLocalMark && script?.src) {
      image.addEventListener('error', () => { image.src = mark; }, { once: true });
      image.src = 'assets/everafter-messenger.webp';
    } else image.src = mark;
    image.alt = ''; image.width = size; image.height = size;
    image.setAttribute('draggable', 'false');
    return image;
  }
  function identity(copies = 1) {
    const group = element('span', 'ea-preview-watermark__identity');
    // A bounded set of names protects the canvas without a dense repeating tile.
    for (let index = 0; index < copies; index++) group.appendChild(element('span', 'ea-preview-watermark__name', name));
    return group;
  }
  function createOverlay(inDialog = false) {
    const overlay = element('div', 'ea-preview-watermark');
    if (inDialog) overlay.setAttribute('data-ea-watermark-dialog', '');
    else overlay.id = 'ea-preview-watermark';
    overlay.setAttribute('data-ea-preview-watermark', '');
    overlay.setAttribute('data-ea-watermark-template', templateId);
    if (compact) overlay.setAttribute('data-ea-watermark-compact', '');
    overlay.setAttribute('role', 'img');
    overlay.setAttribute('aria-label', name + ' preview. Watermark is removed on the published guest link.');
    if (!inDialog && !compact) {
      const flightArea = element('div', 'ea-preview-watermark__flight-area');
      flightArea.setAttribute('aria-hidden', 'true');
      const floater = element('div', 'ea-preview-watermark__floater ea-preview-watermark__floater--one');
      floater.appendChild(logo()); flightArea.appendChild(floater);
      overlay.appendChild(flightArea);
    }
    const signature = element('div', 'ea-preview-watermark__signature');
    signature.setAttribute('aria-hidden', 'true');
    signature.appendChild(identity(!inDialog && !compact ? 3 : 1));
    overlay.appendChild(signature);
    return overlay;
  }
  function syncDialogs() {
    if (published || adminExempt || !doc.body) return;
    const openDialogs = new Set(doc.body.querySelectorAll('dialog[open]'));
    for (const [dialog, record] of dialogOverlays) {
      if (!openDialogs.has(dialog)) {
        dialog.removeEventListener('scroll', record.update);
        dialogResizeObserver?.unobserve(dialog);
        record.overlay.remove(); dialogOverlays.delete(dialog);
      }
    }
    for (const dialog of openDialogs) {
      if (dialogOverlays.has(dialog)) continue;
      const overlay = createOverlay(true);
      const update = () => {
        // Read the natural scroll position without this mirror's old translated
        // extent. This also lets a shorter/resized dialog clamp its scroll offset.
        overlay.style.transform = 'none';
        const left = dialog.scrollLeft || 0, top = dialog.scrollTop || 0;
        overlay.style.transform = 'translate(' + left + 'px, ' + top + 'px)';
      };
      dialogOverlays.set(dialog, {overlay, update});
      dialog.appendChild(overlay);
      update();
      dialog.addEventListener('scroll', update, {passive: true});
      if (!dialogResizeObserver && typeof root.ResizeObserver === 'function') {
        dialogResizeObserver = new root.ResizeObserver(entries => {
          for (const entry of entries) dialogOverlays.get(entry.target)?.update();
        });
      }
      dialogResizeObserver?.observe(dialog);
    }
    if (!dialogOverlays.size) dialogResizeObserver?.disconnect();
    syncMotion();
  }
  function isDialog(node) { return node?.tagName === 'DIALOG'; }
  function containsDialog(node) { return isDialog(node) || Boolean(node?.querySelector?.('dialog')); }
  function dialogMutation(record) {
    if (record.type === 'attributes') return record.attributeName === 'open' && isDialog(record.target);
    return record.type === 'childList' && [...record.addedNodes, ...record.removedNodes].some(containsDialog);
  }
  function mount() {
    if (published || adminExempt || !doc.body) return null;
    let overlay = doc.getElementById('ea-preview-watermark');
    if (!overlay) { overlay = createOverlay(); doc.body.appendChild(overlay); }
    // Native modal dialogs live in the browser's top layer, above any body
    // z-index. A local, non-interactive mirror covers their enlarged preview.
    syncDialogs();
    if (!motionListening) {
      motionListening = true;
      doc.addEventListener('visibilitychange', syncMotion);
      root.addEventListener?.('pagehide', pauseForPage);
      root.addEventListener?.('pageshow', resumeForPage);
      motionPreference?.addEventListener?.('change', syncMotion);
      connection?.addEventListener?.('change', syncMotion);
    }
    if (!dialogObserver && typeof root.MutationObserver === 'function') {
      dialogObserver = new root.MutationObserver(records => {
        if (records.some(dialogMutation)) syncDialogs();
      });
      dialogObserver.observe(doc.body, {subtree: true, childList: true, attributes: true, attributeFilter: ['open']});
    }
    initializeAdminVerification();
    return overlay;
  }
  if (!published) {
    if (doc.body) mount();
    else doc.addEventListener('DOMContentLoaded', mount, {once: true});
  }
  return Object.freeze({isPublishedContext, mount, syncDialogs, published, verifyAdmin, get adminExempt() { return adminExempt; }});
});
