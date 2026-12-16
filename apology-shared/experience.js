/* Delivery and live-preview bridge for the two completed apology scenes. */
(function () {
  'use strict';
  var current, original, templateId, model, draftKey;
  var available = true;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  // A published bootstrap always wins, even if a preview query is also present.
  var publicRequest = params.has('public') || Object.prototype.hasOwnProperty.call(window, 'EA_PUBLIC_PROJECT');
  var editing = !publicRequest && params.has('builder') && !params.has('demo') && !params.has('cardPreview');
  // about:srcdoc reports a null location.origin but inherits its window origin.
  var messageOrigin = window.origin || location.origin;
  if (messageOrigin === 'null') { try { messageOrigin = parent.location.origin; } catch (_) {} }
  var videos = [];
  var pendingSection = null, collectionSignature, collectionReload;
  function setText(node, value) {
    if (node._apCoreValue === value) return;
    node._apCoreValue = value; node.textContent = value;
  }

  function copy(key, fallback, variables) {
    var value = current && current.copy && typeof current.copy[key] === 'string' ? current.copy[key] : (fallback || '');
    return value.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, function (token, name) {
      if (variables && Object.prototype.hasOwnProperty.call(variables, name)) return String(variables[name]);
      if ((name === 'to' || name === 'from') && current) return current[name];
      return token;
    });
  }
  function bindStory(root) {
    root = root || document;
    var nodes = Array.from(root.querySelectorAll('[data-story]'));
    if (root.matches && root.matches('[data-story]')) nodes.unshift(root);
    nodes.forEach(function (node) {
      var key = node.dataset.story;
      if (!current || !current.copy || typeof current.copy[key] !== 'string') return;
      var value = copy(key);
      // Authors should not need to type an invisible trailing space to separate
      // a heading from its italic ending.
      var following = node.nextElementSibling;
      if (value && !/\s$/.test(value) && node.parentElement && /^H[1-6]$/.test(node.parentElement.tagName) && following && following.matches('em[data-story]')) value += ' ';
      // Rebinding unrelated fields must not restart a handwritten line or an
      // active scene. Only replace the DOM when this particular text changes.
      if (node._apStoryValue === value && node._apStoryKey === key) return;
      if (!node._apStoryNameTags) {
        node._apStoryNameTags = {};
        ['from', 'to'].forEach(function (name) {
          var existing = node.querySelector('[data-copy="' + name + '"], [data-opening-' + name + ']');
          if (existing) node._apStoryNameTags[name] = existing.tagName.toLowerCase();
          if (node.getAttribute('data-story-em') === name) node._apStoryNameTags[name] = 'em';
        });
      }
      node._apStoryValue = value; node._apStoryKey = key;
      var raw = current.copy[key];
      if (/\{(?:to|from)\}/.test(raw) && Object.keys(node._apStoryNameTags).length) {
        node.textContent = '';
        raw.split(/(\{(?:to|from)\})/g).forEach(function (part) {
          var name = part === '{to}' ? 'to' : part === '{from}' ? 'from' : null;
          if (name && node._apStoryNameTags[name]) {
            var span = document.createElement(node._apStoryNameTags[name]);
            span.setAttribute('data-ea-story-name', name);
            span.textContent = current[name]; node.appendChild(span);
          } else node.appendChild(document.createTextNode(name ? current[name] : part));
        });
      } else node.textContent = value;
      if (value) node.removeAttribute('data-story-empty');
      else node.setAttribute('data-story-empty', '');
    });
  }
  function previewSection(id) {
    if (!editing || !model) return;
    var section = model.storySections.find(function (item) { return item.id === id; });
    if (!section) return;
    document.documentElement.dataset.apologyPreviewSection = id;
    pendingSection = id;
    if (!window.ApologyOpenings) return; // Opening scripts may still be loading.
    if (id === 'opening') {
      if (window.ApologyOpenings.open()) pendingSection = null;
      return;
    }
    if (document.documentElement.classList.contains('ap-opening-active')) {
      window.ApologyOpenings.close(); return;
    }
    var target = section.target && document.querySelector(section.target);
    if (target) { target.scrollIntoView({ behavior: 'instant', block: 'start' }); pendingSection = null; }
  }

  function mediaURL(value) {
    // Stored config uses portable app-relative media URLs. A public srcdoc has
    // the renderer's real URL in <base>, rather than its parent's /p/ location.
    if (!/^\/(?:uploads|api)\//.test(value)) return value;
    if (window.EA_APP && typeof window.EA_APP.path === 'function') return window.EA_APP.path(value);
    try {
      var pathname = new URL(document.baseURI || location.href).pathname;
      var marker = pathname.indexOf('/wedding-invitations/uploads/');
      return marker > 0 ? pathname.slice(0, marker) + value : value;
    } catch (_) {}
    return value;
  }
  function normalize(incoming) {
    var next = model.create(incoming);
    // Animated paper, ink and canvas scenes read their wording from the native model.
    if (next.presentation) {
      var slots = window.EA_TEMPLATE_PRESENTATION_SLOTS?.getSlots(templateId) || [];
      for (var slot of slots) {
        var wording = next.presentation[slot.id]?.text;
        if (typeof wording !== 'string' || !slot.sourcePath?.length) continue;
        var path = slot.sourcePath;
        var container = path.slice(0, -1).reduce(function (value, key) { return value?.[key]; }, next);
        var key = path[path.length - 1];
        if (container && typeof container[key] === 'string') container[key] = wording;
      }
    }
    if (window.EA_APP && window.EA_APP.resolveMediaConfig) next = window.EA_APP.resolveMediaConfig(next);
    var visible = next.photos.map(function (photo, index) { return {photo:photo,index:index}; }).filter(function (item) { return item.photo.src; });
    if (next.memoryNotes) next.memoryNotes = visible.map(function (item) { return next.memoryNotes[item.index] || ''; });
    next.photos = visible.map(function (item) { return item.photo; });
    next.photos.forEach(function (photo) { photo.src = mediaURL(photo.src); });
    (next.filmPhotos || []).forEach(function (photo) { if (photo.src) photo.src = mediaURL(photo.src); });
    return next;
  }
  function validProject(project) {
    var slug = params.get('slug') || window.EA_PUBLIC_SLUG;
    return Boolean(project && project.template_id === templateId && project.status === 'published' &&
      typeof project.id === 'string' && /^[a-z0-9_-]{1,100}$/i.test(project.id) &&
      typeof project.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) &&
      (!slug || project.slug === slug) && project.config && typeof project.config === 'object' && !Array.isArray(project.config));
  }
  function readDraft() {
    var requested = params.get('draftKey');
    if (requested && (requested.indexOf(model.key + ':draft:') !== 0 || requested.length > 700 || /[\u0000-\u001f]/.test(requested))) return null;
    if (model.scopedPreview && !requested) return null;
    draftKey = requested || model.key;
    for (var i = 0, stores = ['sessionStorage', 'localStorage']; i < stores.length; i++) {
      try {
        var value = JSON.parse(window[stores[i]].getItem(draftKey) || 'null');
        if (value && typeof value === 'object' && !Array.isArray(value)) return value;
      } catch (_) { /* Blocked or damaged storage does not hide the preview. */ }
    }
    return null;
  }
  function unavailable() {
    available = false;
    if (publicRequest) window.EA_PUBLIC_RENDER_FAILED?.();
    document.documentElement.setAttribute('data-ea-unavailable', 'true');
    var style = document.createElement('style');
    style.textContent = 'html[data-ea-unavailable] body>*{display:none!important}html[data-ea-unavailable] body::before{content:"This page is unavailable. Please open the link shared with you.";display:block;padding:64px 24px;text-align:center;color:#59483e;font:20px/1.6 Georgia,serif;background:#fff3ef;min-height:100vh;box-sizing:border-box}';
    document.head.appendChild(style);
  }
  function apply(value) {
    current = normalize(value);
    if (window.ApologyDynamic) window.ApologyDynamic.apply(current, model, {editing:editing, demo:!publicRequest && (params.has('demo') || params.has('cardPreview'))});
    var sound = document.querySelector('.pocketful-sound');
    window.EAMusic?.configure(current, {
      templateId: templateId, control: sound,
      onState: function (playing) {
        sound.dataset.sound = playing ? 'on' : 'off';
        var label = sound.querySelector('span');
        label.dataset.story = playing ? 'soundOnLabel' : 'soundOffLabel';
        setText(label, copy(label.dataset.story, playing ? 'Sound on' : 'Sound off'));
      }
    });
    document.querySelectorAll('[data-copy]').forEach(function (node) {
      var key = node.dataset.copy;
      if (typeof current[key] === 'string') setText(node, current[key]);
    });
    document.querySelectorAll('[data-promise]').forEach(function (node) {
      var text = current.promises[Number(node.dataset.promise)];
      if (text !== undefined) setText(node, text);
    });
    document.querySelectorAll('[data-photo]').forEach(function (node) {
      var photo = current.photos[Number(node.dataset.photo)];
      if (!photo) { node.removeAttribute('src'); node.removeAttribute('data-full-src'); return; }
      if (params.has('cardPreview') && node.hasAttribute('data-full-src')) node.setAttribute('data-full-src', photo.src);
      else if (!photo.src && model.optionalPhotos) node.removeAttribute('src');
      else if (node.getAttribute('src') !== photo.src) node.setAttribute('src', photo.src);
      if (node.getAttribute('aria-hidden') !== 'true') node.setAttribute('alt', photo.caption ? 'Memory ' + (Number(node.dataset.photo) + 1) + ': ' + photo.caption : 'A photograph kept with love');
    });
    document.querySelectorAll('[data-caption]').forEach(function (node) {
      var photo = current.photos[Number(node.dataset.caption)];
      setText(node, photo ? photo.caption : '');
    });
    if (current.memoryNotes) document.querySelectorAll('[data-memory-note]').forEach(function (node) {
      var text = current.memoryNotes[Number(node.dataset.memoryNote)];
      setText(node, text === undefined ? '' : text);
    });
    bindStory();
    document.dispatchEvent(new CustomEvent('apology:config', { detail: current }));
    return current;
  }
  function media() {
    videos = Array.from(document.querySelectorAll('video[data-ambient-video]'));
    var play = function (video) {
      if (!available || reduced.matches || document.hidden || params.has('cardPreview') || video.hidden || video.dataset.photoFilmActive === 'true' || document.documentElement.classList.contains('ap-opening-active')) { video.pause(); return; }
      video.muted = true;
      video.play().catch(function () { /* Its poster remains visible if autoplay is unavailable. */ });
    };
    videos.forEach(function (video) {
      video.addEventListener('error', function () { video.dataset.failed = 'true'; });
      video.addEventListener('loadeddata', function () { video.classList.add('is-ready'); });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          entry.target.dataset.inView = String(entry.isIntersecting);
          if (entry.isIntersecting) play(entry.target); else entry.target.pause();
        });
      }, { threshold: 0.12 });
      videos.forEach(function (video) { io.observe(video); });
    }
    function sync() { videos.forEach(function (video) { if (video.dataset.inView === 'true') play(video); else video.pause(); }); }
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('apology:opened', sync);
    document.addEventListener('apology:opening-start', sync);
    document.addEventListener('apology:photo-film-change', sync);
    if (reduced.addEventListener) reduced.addEventListener('change', sync);
  }
  window.ApologyExperience = {
    init: function (defaults, id) {
      templateId = id;
      model = window.ApologyModels && window.ApologyModels[id];
      if (!model) { unavailable(); throw new Error('The apology content model is unavailable.'); }
      original = normalize(model.defaults);
      window.AP_DEFAULTS = original;
      window.AP_TEMPLATE_ID = id;
      var saved = null;
      if (publicRequest) {
        if (validProject(window.EA_PUBLIC_PROJECT) && (!model.scopedPreview || !model.validate(window.EA_PUBLIC_PROJECT.config, {required:true}).length)) saved = window.EA_PUBLIC_PROJECT.config;
        else unavailable();
      } else if (editing) saved = readDraft();
      var emptyDraft = model.scopedPreview ? model.createAuthorDraft() : original;
      apply(saved || (editing || publicRequest ? emptyDraft : original));
      window.addEventListener('message', function (event) {
        if (!editing || event.origin !== messageOrigin || event.source !== parent || !event.data || event.data.templateId !== templateId) return;
        if (event.data.type === 'everafter:apology-config') {
          if (model.scopedPreview && (!draftKey || event.data.draftKey !== draftKey || !event.data.config || typeof event.data.config !== 'object' || Array.isArray(event.data.config))) return;
          apply(event.data.config);
        }
        else if (event.data.type === 'everafter:apology-section') previewSection(event.data.sectionId);
      });
      window.addEventListener('storage', function (event) {
        if (editing && draftKey && event.key === draftKey) { try { apply(JSON.parse(event.newValue) || emptyDraft); } catch (_) {} }
      });
      media();
      document.addEventListener('apology:opening-ready', function () { if (pendingSection) previewSection(pendingSection); });
      document.addEventListener('apology:opened', function () { if (pendingSection) previewSection(pendingSection); });
      if (editing && params.get('previewSection')) previewSection(params.get('previewSection'));
      if (editing && parent !== window && messageOrigin !== 'null') parent.postMessage({ type: 'everafter:apology-ready', templateId: templateId, draftKey: draftKey }, messageOrigin);
      if (publicRequest && available) window.EA_PUBLIC_RENDER_READY?.();
      return current;
    },
    getConfig: function () { return current ? JSON.parse(JSON.stringify(current)) : null; },
    normalize: normalize,
    apply: apply,
    copy: copy,
    bindStory: bindStory
  };
})();
