/* Published data and scoped author previews, independent of the artwork/motion. */
(function (root) {
  'use strict';
  const templateId = 'save-the-date';
  const params = new URLSearchParams(root.EA_RENDER_QUERY || location.search);
  const publicRequest = Object.prototype.hasOwnProperty.call(root, 'EA_PUBLIC_PROJECT') || params.has('public');
  const preview = !publicRequest && ['builder', 'preview', 'draftKey'].some(key => params.has(key));
  const staticMode = !publicRequest && (params.has('staticPreview') || params.has('cardPreview'));
  const silent = !publicRequest && (preview || staticMode || params.has('silentPreview'));
  const skipIntro = !publicRequest && !staticMode && (params.has('skipIntro') || params.has('builder') && params.get('intro') !== '1');
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const view = Object.freeze({ publicRequest, preview, staticMode, silent, skipIntro, section: preview ? params.get('previewSection') : null });
  function fail() {
    if (publicRequest) root.EA_PUBLIC_RENDER_FAILED?.();
    clearTimeout(root.__saveDateLoadTimeout);
    document.documentElement.classList.remove('save-date-pending');
    document.documentElement.dataset.invitationReady = 'error';
    document.body.replaceChildren();
    const main = document.createElement('main'); main.className = 'save-date-error';
    const heading = document.createElement('h1'); heading.textContent = 'This invitation could not open';
    const message = document.createElement('p'); message.textContent = 'Please refresh, or check the published link with the couple.';
    main.append(heading, message); document.body.append(main);
  }
  function mount(onConfig, onSection, musicControl) {
    const M = root.SaveTheDateModel?.models?.[templateId];
    if (!M) { fail(); return null; }
    let config, project = null;
    const notify = type => {
      if (root.parent !== root && location.origin !== 'null') root.parent.postMessage({ type: 'everafter:save-the-date-' + type, templateId }, location.origin);
    };
    const apply = source => {
      if (!object(source) || M.validate(source, { required: publicRequest }).length) throw new Error('Invalid invitation data');
      config = root.EverafterTemplateOptions.orderCouple(M.create(source));
      root.EAMusic?.configure(config, {
        templateId, control: musicControl,
        onState: playing => musicControl.classList.toggle('muted', !playing)
      });
      onConfig(config);
      document.documentElement.dataset.invitationReady = 'true';
      notify('rendered');
    };
    try {
      if (publicRequest) {
        project = root.EA_PUBLIC_PROJECT;
        if (!object(project) || project.template_id !== templateId || project.status !== 'published' || !project.id) throw new Error('Missing published project');
        apply(typeof project.config === 'string' ? JSON.parse(project.config) : project.config);
      } else if (preview) {
        let source = M.createAuthorDraft();
        const key = params.get('draftKey');
        if (key?.startsWith(M.key + ':draft:') && key.length < 500) {
          for (const storageName of ['sessionStorage', 'localStorage']) {
            try {
              const saved = JSON.parse(root[storageName].getItem(key) || 'null');
              if (object(saved)) { source = saved; break; }
            } catch (_) { /* A blocked draft store still allows live parent updates. */ }
          }
        }
        apply(source);
      } else apply(M.defaults);
    } catch (_) { fail(); return null; }
    root.addEventListener('message', event => {
      if (publicRequest || !preview || event.source !== root.parent || event.origin !== location.origin || location.origin === 'null') return;
      const data = event.data;
      if (!object(data) || data.templateId !== templateId) return;
      if (data.type === 'everafter:save-the-date-config' && object(data.config)) {
        if (data.draftKey !== params.get('draftKey')) return;
        // Invalid live edits do not replace a valid frame or expose demo content.
        try { apply(data.config); } catch (_) { notify('invalid'); }
      }
      if (data.type === 'everafter:save-the-date-section') {
        const section = M.sections.find(section => section.id === (data.section || data.sectionId));
        if (section) onSection(section.id);
      }
    });
    clearTimeout(root.__saveDateLoadTimeout);
    document.documentElement.classList.remove('save-date-pending');
    return { view, get config() { return config; }, project, ready: () => {
      if (publicRequest) root.EA_PUBLIC_RENDER_READY?.();
      notify('ready'); notify('rendered');
    } };
  }
  root.EASaveTheDateRuntime = Object.freeze({ view, mount, fail });
})(window);
