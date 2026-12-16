import { renderContent } from './content.js';
import { renderDynamic } from './dynamic.js';
import { renderReply } from './guest-actions.js';

const id = 'rang-mahal';
const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
const published = Object.hasOwn(window, 'EA_PUBLIC_PROJECT') || params.has('public');
const card = !published && params.has('cardPreview');
const builder = !published && !card && (params.has('builder') || params.has('draftKey'));
const demo = !published && !builder && (params.has('demo') || card);
const inline = builder && params.has('silentPreview') && !params.has('intro');
const draftKey = params.get('draftKey');
const root = document.documentElement;

function load(model) {
  if (published) {
    const project = window.EA_PUBLIC_PROJECT;
    if (!project?.id || project.template_id !== id || project.status !== 'published') {
      throw new Error('Unpublished invitation');
    }
    const source = typeof project.config === 'string' ? JSON.parse(project.config) : project.config;
    if (model.validate(source, { required: true }).length) throw new Error('Invalid invitation');
    return source;
  }
  if (demo) return model.defaults;
  if (builder && draftKey?.startsWith(model.key + ':draft:') && draftKey.length < 500) {
    for (const storage of ['sessionStorage', 'localStorage']) {
      try {
        const saved = JSON.parse(window[storage].getItem(draftKey) || 'null');
        if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
      } catch { /* A storage-restricted preview can still receive its owning frame's config. */ }
    }
  }
  return model.createAuthorDraft();
}

function notify(type) {
  if (parent !== window && location.origin !== 'null') {
    parent.postMessage({ type: 'everafter:keepsake-' + type, templateId: id }, location.origin);
  }
}

function setVisibility(model, enabled, card) {
  for (const section of model.sections) {
    if (section.id === 'opening' || section.id === 'couple') continue;
    const el = document.getElementById(section.target);
    if (!el) continue;
    if (card || !enabled(section.id)) el.hidden = true;
    el.toggleAttribute('data-ea-section-hidden', el.hidden);
  }
  const next = [...document.querySelectorAll('#invitation-chapters > .scene:not([hidden])')];
  const pointTo = (selector, target) => {
    const link = document.querySelector(selector);
    if (!link) return;
    link.hidden = !target;
    if (target) link.setAttribute('href', '#' + target.id);
  };
  pointTo('.wander', next[0]);
  pointTo('.skip-link', next[0] || document.getElementById('arrival'));
  const afterLetter = next.find(el => el.id !== 'invitation');
  pointTo('.guest-detail-link', afterLetter);
  for (const a of document.querySelectorAll('#guide nav a')) {
    const target = document.getElementById(a.hash.slice(1));
    if (!target || target.closest('[hidden]')) a.hidden = true;
  }
  for (const el of document.querySelectorAll('.replay')) el.hidden = !enabled('opening');
  for (const el of document.querySelectorAll('#attire a[href="#venue"]')) el.hidden = !enabled('venue');
  const controls = document.querySelector('.guest-controls');
  if (card) controls.hidden = true;
}

function createStage(model, config, start, section) {
  const controller = new AbortController();
  const enabled = key => key === 'couple' || model.isSectionEnabled(config, key);
  const context = {
    enabled, builder, published, demo, card, inline, params, model,
    library: window.WeddingKeepsakeModel, projectId: published ? window.EA_PUBLIC_PROJECT.id : null,
    signal: controller.signal
  };
  root.dataset.entry = 'closed';
  renderContent(config, context);
  if (!card) {
    renderDynamic(config, context);
    renderReply(config, context);
  }
  setVisibility(model, enabled, card);
  const runtime = start(config, context);
  function visit(key) {
    const target = model.sections.find(item => item.id === key);
    if (!target || !enabled(key)) return;
    if (key === 'opening') {
      if (runtime.entry.isArrived()) runtime.entry.open();
    } else {
      runtime.entry.finish();
      const el = document.getElementById(key === 'couple' ? 'beginning' : target.target);
      if (el && !el.hidden) el.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  if (section) visit(section);
  return {
    visit,
    entry: runtime.entry,
    dispose() {
      controller.abort();
      runtime.destroy();
    }
  };
}

export function mount(start) {
  const model = window.WeddingKeepsakeModel?.models?.[id];
  if (!model) throw new Error('Rang Mahal editor definition unavailable');
  const initial = load(model);
  let section = builder ? params.get('previewSection') : null;
  // Rebuild structural edits from pristine stationery. Preserve the surrounding
  // shell so the public watermark and the shared presentation engine stay mounted.
  const elements = builder ? [...document.querySelectorAll('body > :is(.skip-link,.invitation-world,#guide,#photo-dialog,#announcement,#ambience)')] : [];
  const originals = elements.map(el => el.cloneNode(true));
  let stage, previous;
  function render(source) {
    const config = model.forDisplay(source);
    // The presentation engine handles styling in place. A type or colour edit
    // must not restart the entrance, reset the album or recreate listeners.
    const { presentation, ...structure } = config;
    const key = builder ? JSON.stringify(structure) : '';
    if (!stage || previous !== key) {
      if (stage) {
        stage.dispose();
        elements.forEach((el, i) => {
          const fresh = originals[i].cloneNode(true);
          el.replaceWith(fresh);
          elements[i] = fresh;
        });
        document.body.classList.remove('gentle','entered','motion-paused','dialog-open','paused-by-user','at-start');
      }
      stage = createStage(model, config, start, section);
      previous = key;
    }
    if (builder || published) document.dispatchEvent(new CustomEvent('apology:config', { detail: config }));
    requestAnimationFrame(() => notify('rendered'));
  }
  render(initial);
  if (builder) {
    window.addEventListener('message', event => {
      if (event.source !== parent || event.origin !== location.origin || location.origin === 'null') return;
      const data = event.data;
      if (data?.templateId !== id) return;
      if (data.type === 'everafter:keepsake-config' && data.draftKey === draftKey &&
          data.config && typeof data.config === 'object' && !Array.isArray(data.config)) {
        render(data.config);
      } else if (data.type === 'everafter:keepsake-section') {
        section = data.sectionId || data.section;
        stage.visit(section);
      }
    });
    window.EverafterRevealLayer = node => {
      if (node.closest('#opening')) {
        if (stage.entry.isArrived()) stage.entry.open();
      } else stage.entry.finish();
      node.closest('[data-memory-slide]')?.dispatchEvent(new Event('rangmahal:select'));
      const guide = document.getElementById('guide');
      if (guide?.contains(node)) {
        if (!guide.open) guide.showModal();
      } else if (guide?.open) guide.close();
      document.querySelectorAll('[data-rm-focus]').forEach(el => el.removeAttribute('data-rm-focus'));
      node.closest('.family-envelope, .calendar-cover, .guest-leaf-cover, .reply-tie, .reply-signoff')?.setAttribute('data-rm-focus','');
    };
  }
  root.dataset.invitationReady = id;
  if (published) window.EA_PUBLIC_RENDER_READY?.();
  notify('ready');
}
