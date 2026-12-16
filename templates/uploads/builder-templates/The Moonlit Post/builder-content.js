/* Content adapter for the original Moonlit scenes. No owner/account data is read here. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MoonlitContent = factory(root);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (window) {
  'use strict';
  var config, initialSignature, reloadTimer, preview = { demo: false, card: false, static: false };
  var neutral = ['assets/quiet-window.webp', 'assets/moonlit-garden.webp', 'assets/moonlit-terrace.webp'];
  // These are the pinned original examples, never customer-photo fallbacks.
  var demoPhotos = ['assets/portrait-paint.webp', 'assets/painting-2.webp', 'assets/painting-3.webp',
    'assets/memory-1.webp', 'assets/memory-2.webp', 'assets/memory-3.webp'];
  function previewMode(query, publicRequest, reduced, saveData) {
    var params = new URLSearchParams(query), card = params.has('cardPreview');
    return { demo: !publicRequest && (params.has('demo') || card), card: card,
      static: params.has('staticPreview') || (card && (reduced || saveData)) };
  }
  function graphemes(value) {
    var text = String(value == null ? '' : value);
    return typeof Intl !== 'undefined' && Intl.Segmenter
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), function (part) { return part.segment; })
      : Array.from(text);
  }
  function interpolate(value, source) {
    return String(value == null ? '' : value).replace(/\{(to|from)\}/g, function (_, key) { return typeof source[key] === 'string' ? source[key] : ''; });
  }
  function text(key, fallback) {
    var value = config && config.copy && typeof config.copy[key] === 'string' ? config.copy[key] : (fallback || '');
    return interpolate(value, config || {});
  }
  function photoItems(source, demo) {
    var originals = demo && !(source.photos || []).some(function(photo){return photo.src;}) ? demoPhotos.map(function(src,index){return {src:src,role:index<3?'painting':'postcard'};}) : source.photos || [];
    return originals.map(function (photo, sourceIndex) { return { photo: photo, sourceIndex: sourceIndex }; })
      .filter(function (entry) { return entry.photo && entry.photo.src; }).map(function (entry, index) {
      var photo = entry.photo;
      var supplied = typeof photo.src === 'string' && photo.src.trim();
      var example = demo && demoPhotos.includes(supplied);
      return { src: supplied, caption: typeof photo.caption === 'string' ? photo.caption : '',role:photo.role || (index<3?'painting':'postcard'),note:photo.note || '',label:photo.label || '',
        alt: supplied ? (photo.caption || 'A personal photograph') : example ? 'Original demonstration portrait of Aanya' : 'A quiet illustrated keepsake',
        supplied: Boolean(supplied), demo: Boolean(example), sourceIndex: entry.sourceIndex };
    });
  }
  function set(node, value, heading) {
    if (!node) return;
    node.textContent = '';
    var lines = String(value).split('\n');
    if (heading && lines.length > 1) {
      node.appendChild(document.createTextNode(lines.shift()));
      node.appendChild(document.createElement('br'));
      var em = document.createElement('em'); em.textContent = lines.join('\n'); node.appendChild(em);
    } else node.textContent = value;
    node.classList.toggle('moonlit-long-copy', graphemes(value).length > (heading ? 90 : 240));
  }
  function render(source) {
    config = source;
    var document = window.document;
    document.querySelectorAll('[data-to], [data-from]').forEach(function (node) {
      node.textContent = source[node.hasAttribute('data-to') ? 'to' : 'from'];
    });
    document.body.classList.toggle('long-sender', graphemes(source.from).length > 18);
    (window.EA_APOLOGY_MOONLIT_COPY || []).forEach(function (section) {
      section.fields.forEach(function (field) {
        if (!field.selector) return;
        var nodes = document.querySelectorAll(field.selector);
        if (Number.isInteger(field.index)) nodes = nodes[field.index] ? [nodes[field.index]] : [];
        nodes.forEach(function (node) {
          // The hidden guide and the animated ink share the same line's typography.
          var placement = /^typedLine\d+$/.test(field.key) && node.parentElement ? node.parentElement : node;
          placement.dataset.moonlitWord = field.key;
          set(node, text(field.key), /^H[1-6]$/.test(node.tagName));
        });
      });
    });
    set(document.querySelector('#story-title'), source.headline, true);
    var paragraphs = document.querySelectorAll('.tw-letter-paragraph');
    paragraphs.forEach(function (node, index) { if (index === 0) set(node, source.message); else node.remove(); });
    var closing = document.querySelector('[data-birds-message]');
    closing.textContent = '';
    source.closing.split('\n').forEach(function (line, index) {
      var p = document.createElement('p'); p.className = index ? 'lovebirds-message-last' : 'lovebirds-message-first';
      p.setAttribute('data-birds-line', ''); p.textContent = line; closing.appendChild(p);
    });
    var photos = photoItems(source, preview.demo), portrait = document.querySelector('[data-portrait]');
    var paintings = photos.filter(function(photo){return photo.role==='painting';}), postcards = photos.filter(function(photo){return photo.role==='postcard';});
    var first = paintings[0] || {src:neutral[0],alt:'',caption:''};
    portrait.dataset.empty = String(!paintings.length);
    // The portrait renderer derives a pencil layer from a customer's own photo
    // before brushing in its original colours. Only demos have a supplied sketch.
    portrait.dataset.paintSrc = first.src;
    portrait.dataset.sketchSrc = first.demo ? 'assets/portrait-sketch.webp' : first.src;
    portrait.dataset.portraitAlt = first.alt;
    portrait.setAttribute('aria-label', first.alt);
    document.querySelectorAll('[data-portrait-fallback], [data-keepsake-portrait]').forEach(function (image) {
      image.src = first.src; image.alt = first.alt;
    });
    document.querySelector('[data-painting-list]').textContent = JSON.stringify(paintings);
    document.querySelector('[data-painting-caption]').textContent = first.caption;
    var gallery = document.querySelector('.hero-keepsake');
    if(gallery) gallery.toggleAttribute('data-ap-omitted',!paintings.length);
    var caption = document.querySelector('[data-paint-caption]');
    caption.dataset.moonlitWord = 'portraitWaiting';
    caption.textContent = text('portraitWaiting');
    var originals = Array.from(document.querySelectorAll('[data-memory]')), prototype = originals[0];
    if(prototype && prototype.parentNode && prototype.cloneNode){
      var parent=prototype.parentNode; originals.forEach(function(card){card.remove();});
      postcards.forEach(function(){parent.appendChild(prototype.cloneNode(true));});
    }
    document.querySelectorAll('[data-memory]').forEach(function (card, index) {
      var photo = postcards[index];
      if(!photo){card.hidden=true;return;}
      card.dataset.eaPostcardSource = String(photo.sourceIndex);
      var image = card.querySelector('img'); image.src = photo.src; image.alt = photo.alt;
      set(card.querySelector('.postcard-front > span'), photo.caption);
      var note=card.querySelector('.postcard-back strong');
      if(note) set(note,photo.note || (preview.demo?text('memoryNote'+(index+1)):''));
      set(card.querySelector('.postcard-back small'),photo.label || (preview.demo?text('memoryLabel'+(index+1)):''));
      card.setAttribute('aria-label', photo.caption ? 'Turn the postcard over: ' + photo.caption : 'Turn the postcard over');
    });
    var memories=document.querySelector('#little-memories');
    if(memories) memories.toggleAttribute('data-ap-omitted',!postcards.length || source.sections?.photos===false);
    document.querySelectorAll('.story-footer > span').forEach(function (node) { node.remove(); });
    document.title = text('pageTitle');
  }
  function init() {
    var document = window.document;
    var params = new URLSearchParams(window.EA_RENDER_QUERY || window.location.search);
    var publicRequest = params.has('public') || Object.prototype.hasOwnProperty.call(window, 'EA_PUBLIC_PROJECT');
    var editing = !publicRequest && params.has('builder') && !params.has('demo') && !params.has('cardPreview');
    preview = previewMode(params.toString(), publicRequest, window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      Boolean(window.navigator && window.navigator.connection && window.navigator.connection.saveData));
    document.body.classList.toggle('moonlit-card-preview', preview.card);
    document.body.classList.toggle('moonlit-static-preview', preview.static);
    if (preview.static) document.body.classList.add('motion-paused');
    document.addEventListener('apology:config', function (event) {
      var { presentation, ...nativeContent } = event.detail;
      var signature = JSON.stringify(nativeContent);
      clearTimeout(reloadTimer);
      if (initialSignature === undefined) { initialSignature = signature; render(event.detail); return; }
      // Original motion modules capture their text and geometry at startup. A scoped
      // builder reload makes the complete scene consistent, including its hidden face.
      if (editing && signature !== initialSignature) {
        reloadTimer = setTimeout(function () {
          var url = new URL(window.location.href), section = document.documentElement.dataset.apologyPreviewSection;
          if (section) url.searchParams.set('previewSection', section);
          window.location.replace(url.href);
        }, 350);
      }
    });
    window.ApologyExperience.init(window.EA_APOLOGY_MOONLIT_DEFAULTS.defaults, 'the-moonlit-post');
  }
  var api = { text: text, graphemes: graphemes, interpolate: interpolate, photoItems: photoItems, previewMode: previewMode,
    promises: function () { return config.promises.slice(); }, getConfig: function () { return config; } };
  if (window && window.document) init();
  return api;
});
