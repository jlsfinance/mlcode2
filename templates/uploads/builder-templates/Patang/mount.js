import { renderContent } from './content.js';
import { renderDynamic } from './dynamic.js';
import { renderReply } from './guest-actions.js';

const id = 'patang';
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

function setVisibility(model, enabled) {
  for (const section of model.sections) {
    if (section.id === 'opening' || section.id === 'couple') continue;
    const el = document.getElementById(section.target);
    if (!el) continue;
    if (card || !enabled(section.id)) el.hidden = true;
    el.toggleAttribute('data-ea-section-hidden', el.hidden);
  }
  const next = document.querySelector('#journey > :is(section,footer):not(#beginning):not([hidden])');
  for (const link of document.querySelectorAll('.pk-proceed,.pg-skip')) {
    link.hidden = !next;
    if (next) link.setAttribute('href', '#' + next.id);
  }
  for (const link of document.querySelectorAll('#patang-guide nav a')) {
    const target = document.getElementById(link.hash.slice(1));
    if (!target || target.closest('[hidden]')) link.hidden = true;
  }
  for (const el of document.querySelectorAll('.replay')) el.hidden = !enabled('opening');
  if (card) document.querySelector('.patang-tools').hidden = true;
}

function createStage(model, config, start, section) {
  const controller = new AbortController();
  const enabled = key => key === 'couple' || model.isSectionEnabled(config, key);
  let runtime;
  const context = {
    config, sync: () => runtime?.sync(),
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
  setVisibility(model, enabled);
  runtime = start(config, context);
  function visit(key) {
    const target = model.sections.find(item => item.id === key);
    if (!target || !enabled(key)) return;
    if (key === 'opening') {
      if (runtime.entry.isArrived()) runtime.entry.replay();
    } else {
      runtime.entry.finish();
      const el = document.getElementById(target.target);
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
  if (!model) throw new Error('Patang editor definition unavailable');
  const initial = load(model);
  let section = builder ? params.get('previewSection') : null;
  // Rebuild only the invitation on a structural edit. Keep the shared layer
  // controller and watermark mounted on the same document.
  const elements = builder ? [...document.querySelectorAll('body > :is(.pg-skip,#journey,.patang-tools,#patang-guide,#patang-music)')] : [];
  const originals = elements.map(el => el.cloneNode(true));
  let stage, previous;
  function render(source) {
    const config = model.forDisplay(source);
    // The presentation engine handles styling in place. A type or colour edit
    // must not restart the entrance, reset the album or recreate listeners.
    const { presentation, ...structure } = config;
    const key = builder ? JSON.stringify(structure) : '';
    if (!stage || previous !== key) {
      // Keep the selected cover in view across linked edits that recreate the stage.
      const inspected = builder && document.querySelector('[data-inspecting-cover]');
      const guideOpen = builder && document.getElementById('patang-guide').open;
      if (stage) {
        stage.dispose();
        elements.forEach((el, i) => {
          const fresh = originals[i].cloneNode(true);
          el.replaceWith(fresh);
          elements[i] = fresh;
        });
        document.body.classList.remove('gentle', 'motion-paused');
      }
      stage = createStage(model, config, start, section);
      if (guideOpen) {
        stage.entry.finish();
        document.getElementById('patang-guide').showModal();
      }
      if (inspected) {
        const cover = document.querySelector(inspected.matches('.pg-mail-stage') ? '.pg-mail-stage' : '.pg-mail-folds');
        if (cover && !cover.closest('[hidden]')) {
          cover.setAttribute('data-inspecting-cover', '');
          cover.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      }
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
        document.querySelector('[data-inspecting-cover]')?.removeAttribute('data-inspecting-cover');
        document.getElementById('patang-guide').close();
        section = data.sectionId || data.section;
        stage.visit(section);
      }
    });
    // The editable image is mirrored inside the SVG so the string stays
    // connected while the kite turns. Focus the visible surface in the editor.
    window.EverafterLayerPreviewSurface = node => node.matches('.pk-kite-art')
      ? document.querySelector('.pk-paper-surface') : node;
    window.EverafterRevealLayer = node => {
      // Close the appropriate envelope when editing its exterior.
      document.querySelectorAll('[data-inspecting-cover]').forEach(el => el.removeAttribute('data-inspecting-cover'));
      const cover = node.matches('.pg-wax-art') ? node.closest('.pg-mail-stage') : node.closest('.pg-mail-folds');
      cover?.setAttribute('data-inspecting-cover', '');
      if (node.closest('#patang-opening')) {
        if (stage.entry.isArrived()) stage.entry.replay();
      } else stage.entry.finish();
      node.closest('.pg-print-mount')?.scrollIntoView({ block: 'center', behavior: 'instant' });
      const guide = document.getElementById('patang-guide');
      if (guide?.contains(node)) {
        if (!guide.open) guide.showModal();
      } else if (guide?.open) guide.close();
    };
  }
  root.dataset.invitationReady = id;
  if (published) window.EA_PUBLIC_RENDER_READY?.();
  notify('ready');
}
