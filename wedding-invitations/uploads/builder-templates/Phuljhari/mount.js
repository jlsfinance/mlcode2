(function () {
  'use strict';
  const id = 'phuljhari';
  const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const published = Object.hasOwn(window, 'EA_PUBLIC_PROJECT') || params.has('public');
  const card = !published && params.has('cardPreview');
  const builder = !published && !card && (params.has('builder') || params.has('draftKey'));
  const demo = !published && !builder;
  const inline = builder && params.has('silentPreview') && !params.has('intro');
  const draftKey = params.get('draftKey');
  const root = document.documentElement;

  function load(model) {
    if (published) {
      const project = window.EA_PUBLIC_PROJECT;
      if (!project?.id || project.template_id !== id || project.status !== 'published') throw Error('Unpublished invitation');
      const source = typeof project.config === 'string' ? JSON.parse(project.config) : project.config;
      if (model.validate(source, { required: true }).length) throw Error('Invalid invitation');
      return source;
    }
    if (demo) return model.defaults;
    if (draftKey?.startsWith(model.key + ':draft:') && draftKey.length < 500) {
      for (const storage of ['sessionStorage', 'localStorage']) {
        try {
          const data = JSON.parse(window[storage].getItem(draftKey));
          if (data && typeof data === 'object' && !Array.isArray(data)) return data;
        } catch { /* The parent can also supply the draft via postMessage. */ }
      }
    }
    return model.createAuthorDraft();
  }

  function notify(type) {
    if (parent !== window && location.origin !== 'null') {
      parent.postMessage({ type: 'everafter:keepsake-' + type, templateId: id }, location.origin);
    }
  }

  function fail(error) {
    document.removeEventListener('click', window.rememberPress);
    window.failPhuljhari();
    console.error(error);
  }

  function mount() {
    const model = window.WeddingKeepsakeModel.models[id];
    let region = document.getElementById('invitation');
    const original = builder && region.cloneNode(true);
    let controller, stage, previous, lastMessage;
    let section = builder ? params.get('previewSection') : null;
    let revision = 0, announced = false;
    root.toggleAttribute('data-ph-inline', inline);
    root.toggleAttribute('data-ph-card', card);

    function render(source) {
      const config = model.forDisplay(source);
      const { presentation, ...structure } = config;
      const key = builder && JSON.stringify(structure);
      // Keep the current view and selection when only the layer styling changes.
      if (!stage || previous !== key) {
        const wasInside = stage?.isInside();
        if (stage) {
          controller.abort();
          const next = original.cloneNode(true);
          region.replaceWith(next);
          region = next;
          delete root.dataset.invitationReady;
        }
        controller = new AbortController();
        const context = {
          signal: controller.signal, model, params, published, card, builder, demo, inline,
          projectId: published ? window.EA_PUBLIC_PROJECT.id : null,
          enabled: key => key === 'couple' || model.isSectionEnabled(config, key)
        };
        window.renderPhuljhari(config, context);
        stage = window.startPhuljhari(config, context);
        previous = key;
        if (builder) {
          window.EverafterRevealLayer = stage.reveal;
          window.EverafterLayerPreviewSurface = node => node.closest('#opening,#announcement') || node;
          // The opening has two separate lines that are never seen together.
          // Hold the second one on screen while the author edits its wording.
          if (inline && context.enabled('opening') && lastMessage !== undefined && lastMessage !== config.invite.text) {
            stage.reveal(region.querySelector('#message'));
          } else {
            stage.showSection(section || (wasInside ? 'couple' : null));
          }
          lastMessage = config.invite.text;
        }
      }
      if (builder || published) document.dispatchEvent(new CustomEvent('apology:config', { detail: config }));

      // A second edit can replace the entire invitation while the stage is decoding.
      const { signal } = controller;
      const current = ++revision;
      const stale = () => signal.aborted || current !== revision;
      Promise.resolve(stage.ready).then(() => {
        if (stale()) return;
        if (root.dataset.invitationReady !== id) root.dataset.invitationReady = id;
        if (!announced) {
          announced = true;
          document.removeEventListener('click', window.rememberPress);
          if (published) window.EA_PUBLIC_RENDER_READY?.();
          notify('ready');
        }
        if (builder) requestAnimationFrame(() => { if (!stale()) notify('rendered'); });
      }).catch(error => { if (!stale()) fail(error); });
    }

    render(load(model));
    if (builder) window.addEventListener('message', event => {
      if (event.source !== parent || event.origin !== location.origin || location.origin === 'null') return;
      const data = event.data;
      if (data?.templateId !== id) return;
      if (data.type === 'everafter:keepsake-config' && data.draftKey === draftKey &&
          data.config && typeof data.config === 'object' && !Array.isArray(data.config)) render(data.config);
      if (data.type === 'everafter:keepsake-section') {
        section = data.sectionId || data.section;
        stage.showSection(section);
      }
    });
  }
  try { mount(); } catch (error) { fail(error); }
})();
