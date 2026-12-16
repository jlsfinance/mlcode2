/* One config source for the DOM and all native canvas scenes. No draft reads here. */
(function () {
  'use strict';
  var id = 'the-light-i-left-on', current, initialSignature, reloadTimer;
  var params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  var publicRequest = params.has('public') || Object.prototype.hasOwnProperty.call(window, 'EA_PUBLIC_PROJECT');
  var editing = !publicRequest && params.has('builder') && !params.has('demo') && !params.has('cardPreview');
  var cardPreview = params.has('cardPreview');
  var staticPreview = cardPreview || params.has('staticPreview');
  var silentPreview = staticPreview || params.has('silentPreview');
  document.documentElement.classList.toggle('light-static-preview', staticPreview);
  document.documentElement.classList.toggle('light-card-preview', cardPreview);
  document.documentElement.classList.toggle('light-silent-preview', silentPreview);
  function motionPreference() {
    return staticPreview ? { matches: true, addEventListener: function () {}, addListener: function () {} } : window.matchMedia('(prefers-reduced-motion: reduce)');
  }
  var placeholder = 'assets/photo-placeholder.svg';
  var queryAll = function (selector) { return Array.from(document.querySelectorAll(selector)); };

  // Keep the original italic line endings and decorative icons. User copy is
  // always text: a line break is the only formatting instruction accepted.
  queryAll('[data-story], [data-copy="headline"], [data-copy="closing"]').forEach(function (node) {
    if (!node.querySelector('em,svg')) return;
    node._lightEmphasis = Boolean(node.querySelector('em'));
    node._lightIcons = Array.from(node.children).filter(function (child) { return child.tagName.toLowerCase() === 'svg'; });
    if (node.hasAttribute('data-story')) {
      node.dataset.lightStory = node.dataset.story; node.removeAttribute('data-story');
    } else {
      node.dataset.lightCore = node.dataset.copy; node.removeAttribute('data-copy');
    }
  });
  function text(key, fallback, variables) {
    return window.ApologyExperience.copy(key, fallback, variables);
  }
  // Canvas lettering belongs to the scene texture, so draw it at its original
  // coordinates with the same validated typography choices as ordinary text.
  function letteringStyle(key) {
    var presentation = current?.presentation;
    var contract = window.EA_TEMPLATE_PRESENTATION;
    var entry = presentation?.[key];
    var template = presentation?.[contract?.themeKey];
    if (!template) return entry;
    var slot = window.EA_TEMPLATE_PRESENTATION_SLOTS?.getSlots(id).find(function (item) { return item.id === key; });
    var color = slot && template[contract.colorRole(slot)];
    return color ? { color: color, ...entry } : entry;
  }
  function fillMarkedLine(ctx, line, ranges, offset, x, baseline, width, base) {
    var end = offset + line.length;
    var marked = ranges.filter(function (range) { return range.from < end && range.to > offset; });
    if (!marked.length) return false;
    var parts = [], last = offset;
    function add(start, stop, mark) {
      if (start >= stop) return;
      var value = line.slice(start - offset, stop - offset);
      var size = base.size * (mark?.size ?? 100) / 100;
      var weight = mark?.bold === undefined ? base.weight : (mark.bold ? '700' : '400');
      var italic = mark?.italic ?? base.italic;
      var family = window.EA_TEMPLATE_PRESENTATION.fontFamily(mark?.font) || base.family;
      var font = (italic ? 'italic ' : '') + weight + ' ' + size + 'px ' + family;
      ctx.font = font;
      parts.push({ value: value, font: font, ink: ctx.measureText(value).width, size: size,
        color: mark?.color || base.color, underline: mark?.underline ?? base.underline });
    }
    ctx.save();
    marked.forEach(function (range) {
      var start = Math.max(offset, range.from), stop = Math.min(end, range.to);
      add(last, start);
      add(start, stop, range);
      last = stop;
    });
    add(last, end);
    var total = parts.reduce(function (sum, part) { return sum + part.ink; }, 0);
    var scale = Math.min(1, width / (total || 1));
    var aligned = x - (ctx.textAlign === 'right' ? total * scale : ctx.textAlign === 'center' ? total * scale / 2 : 0);
    ctx.translate(aligned, baseline);
    ctx.scale(scale, 1);
    ctx.textAlign = 'left';
    var cursor = 0;
    parts.forEach(function (part) {
      ctx.font = part.font;
      ctx.fillStyle = part.color;
      ctx.fillText(part.value, cursor, 0);
      if (part.underline) ctx.fillRect(cursor, part.size * .1, part.ink, Math.max(1, part.size * .045));
      cursor += part.ink;
    });
    ctx.restore();
    return true;
  }
  function fillLettering(ctx, key, value, x, y, width) {
    var style = letteringStyle(key);
    var replacements = current?.presentation?.fontReplacements;
    if (!style && !replacements) { ctx.fillText(value, x, y, width); return; }
    style = style || {};
    var font = ctx.font.match(/^(.*?)([\d.]+)px\s+(.+)$/);
    if (!font) { ctx.fillText(value, x, y, width); return; }
    var contract = window.EA_TEMPLATE_PRESENTATION;
    var source = replacements && contract.templateFontFamilies(id)[font[3].split(',')[0].trim().replace(/['"]/g, '')];
    var family = contract?.fontFamily(style.font || replacements?.[source]) || font[3];
    var size = Number(font[2]) * (style.size ?? 100) / 100;
    var weight = style.bold === undefined ? (font[1].match(/\b(?:bold|[1-9]00)\b/) || ['normal'])[0] : (style.bold ? '700' : '400');
    var italic = style.italic ?? /italic/.test(font[1]);
    ctx.save();
    ctx.font = (italic ? 'italic ' : '') + weight + ' ' + size + 'px ' + family;
    if (style.color) ctx.fillStyle = style.color;
    if (style.letterSpacing !== undefined) ctx.letterSpacing = style.letterSpacing * size + 'px';
    if (style.align) {
      var left = ctx.textAlign === 'center' ? x - width / 2 : ctx.textAlign === 'right' ? x - width : x;
      ctx.textAlign = style.align;
      x = left + (style.align === 'right' ? width : style.align === 'center' ? width / 2 : 0);
    }
    var content = String(style.text ?? value);
    var lines = content.split('\n');
    var rich = style.richText;
    if (rich && rich.text !== content && current?.copy?.[key] === rich.text) {
      rich = window.EA_TEMPLATE_PRESENTATION.expandMarks(rich, { sourcePath: ['copy', key] }, current);
    }
    var ranges = rich?.text === content ? rich.ranges : [];
    var offset = 0;
    var leading = size * (style.lineHeight ?? 1.12);
    lines.forEach(function (line, index) {
      var baseline = y + (index - (lines.length - 1) / 2) * leading;
      var drawn = ranges.length && fillMarkedLine(ctx, line, ranges, offset, x, baseline, width, {
        family: family, weight: weight, italic: italic, size: size, color: ctx.fillStyle, underline: style.underline
      });
      offset += line.length + 1;
      if (drawn) return;
      ctx.fillText(line, x, baseline, width);
      if (style.underline) {
        var ink = Math.min(ctx.measureText(line).width, width);
        var start = x - (ctx.textAlign === 'right' ? ink : ctx.textAlign === 'center' ? ink / 2 : 0);
        ctx.fillRect(start, baseline + size * .1, ink, Math.max(1, size * .045));
      }
    });
    ctx.restore();
  }
  function photo(index) {
    var item = current && current.photos && current.photos[index];
    return item && item.src ? item.src : placeholder;
  }
  function bindStructured(node, value) {
    node.textContent = '';
    var lines = String(value == null ? '' : value).split('\n');
    lines.forEach(function (line, index) {
      if (index) node.appendChild(document.createElement('br'));
      if (node._lightEmphasis && index === lines.length - 1 && lines.length > 1) {
        var emphasis = document.createElement('em'); emphasis.textContent = line; node.appendChild(emphasis);
      } else node.appendChild(document.createTextNode(line));
    });
    (node._lightIcons || []).forEach(function (icon) { node.appendChild(icon); });
  }
  function bind(config) {
    current = config;
    queryAll('[data-light-story]').forEach(function (node) { bindStructured(node, text(node.dataset.lightStory)); });
    queryAll('[data-light-core]').forEach(function (node) { bindStructured(node, current[node.dataset.lightCore]); });
    queryAll('[data-to]').forEach(function (node) { node.textContent = current.to; });
    queryAll('[data-from]').forEach(function (node) { node.textContent = current.from; });
    queryAll('[data-photo]').forEach(function (node) {
      var index=Number(node.dataset.photo),hasPhoto=Boolean(current.photos[index]?.src);
      node.src = photo(index);
      (node.closest('figure,.am-kept-photo')||node).toggleAttribute('data-ap-omitted',!hasPhoto);
      // Broken or inaccessible uploads never reveal a fictional demo person.
      node.onerror = function () { node.onerror = null; node.src = placeholder; };
      if (node.closest('[aria-hidden="true"]')) node.alt = '';
    });
    queryAll('[data-caption],.memory-page-heading h2,.invitation h1').forEach(function (node) {
      if (Array.from(node.textContent).length > 85) node.setAttribute('data-light-long', '');
      else node.removeAttribute('data-light-long');
    });
    queryAll('.demo-caption,.pw-demo-pill,.pw-demo-caption').forEach(function (node) {
      node.hidden = !params.has('demo') && !params.has('cardPreview');
    });
    document.title = current.to ? 'For ' + current.to + ' — The Light I Left On' : 'The Light I Left On';
  }
  function canvasSlots() {
    return (window.EA_TEMPLATE_PRESENTATION_SLOTS?.getSlots(id) || []).filter(slot =>
      slot.nativeSurface || slot.id === 'phoneNotesLabel' || slot.id === 'phoneDateLabel');
  }
  // Bitmap lettering cannot swap typefaces after the texture has been drawn.
  function loadLetteringFonts() {
    if (!document.fonts?.load || !current?.presentation) return;
    var loading = [];
    for (const choice of Object.values(current.presentation.fontReplacements || {})) {
      const family = window.EA_TEMPLATE_PRESENTATION?.fontFamily(choice);
      if (family) loading.push(document.fonts.load('40px ' + family, 'Aa'));
    }
    for (const slot of canvasSlots()) {
      var style = current.presentation[slot.id];
      if (!style) continue;
      var sample = style.richText?.text || style.text || text(slot.id) || 'Aa';
      for (const mark of [style, ...(style.richText?.ranges || [])]) {
        var family = window.EA_TEMPLATE_PRESENTATION?.fontFamily(mark.font);
        if (family) loading.push(document.fonts.load('40px ' + family, sample));
      }
    }
    return Promise.allSettled(loading);
  }
  function signature(config) {
    var { presentation, ...content } = config;
    // The shared runtime has already shown or hidden the later chapters.
    // Only the entrance and 3D album are fixed when the journey is constructed.
    if (editing && silentPreview) {
      content.sections = {
        opening: config.sections?.opening !== false,
        album: config.sections?.album !== false
      };
    }
    if (presentation) {
      var textureStyles = canvasSlots().filter(slot => presentation[slot.id]).map(slot => [slot.id, presentation[slot.id]]);
      var themeKey = window.EA_TEMPLATE_PRESENTATION?.themeKey;
      if (presentation.fontReplacements) textureStyles.push(['fontReplacements', presentation.fontReplacements]);
      if (themeKey && presentation[themeKey]) textureStyles.push([themeKey, presentation[themeKey]]);
      if (textureStyles.length) content.presentation = Object.fromEntries(textureStyles);
    }
    return JSON.stringify(content);
  }
  var paperPromise;
  function paper() {
    if (paperPromise) return paperPromise;
    paperPromise = Promise.all([
      new Promise(function (resolve, reject) { var img = new Image(); img.onload = function () { resolve(img); }; img.onerror = reject; img.src = 'assets/sorry-paper.webp'; }),
      loadLetteringFonts(),
      document.fonts ? document.fonts.load('500 90px LightHand').catch(function () {}) : Promise.resolve()
    ]).then(function (loaded) {
      var img = loaded[0], word = text('openingNoteWord');
      if (word === 'Sorry' && !letteringStyle('openingNoteWord') && !current?.presentation?.fontReplacements?.caveat) return img.src;
      var canvas = document.createElement('canvas'); canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      var ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0);
      // Reuse the photograph's unprinted paper grain above the original ink.
      // The fold and original teddy drawing remain untouched.
      ctx.drawImage(img, 180, 20, 680, 290, 180, 315, 680, 300);
      ctx.fillStyle = '#786f5d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '500 138px LightHand, cursive';
      fillLettering(ctx, 'openingNoteWord', word.replace(/\s+/g, ' '), canvas.width / 2, 465, 620);
      var url = canvas.toDataURL('image/png');
      queryAll('.unavailable img').forEach(function (node) { node.src = url; node.alt = word ? word + ' — a folded note with a pencil teddy' : 'A folded note with a pencil teddy'; });
      return url;
    });
    return paperPromise;
  }
  function changed(event) {
    var nextSignature = signature(event.detail);
    clearTimeout(reloadTimer);
    if (initialSignature === nextSignature) { current = event.detail; return; }
    bind(event.detail);
    if (!initialSignature) { initialSignature = nextSignature; return; }
    if (!editing) return;
    // Shared Experience has already authenticated the parent and account/project
    // scope. Rebuild cached page facets, glyphs and WebGL textures together.
    reloadTimer = setTimeout(function () {
      var section = document.documentElement.dataset.apologyPreviewSection || params.get('section') || 'opening';
      params.set('section', section); params.set('skipIntro', '1');
      var base = new URL(document.baseURI); base.search = params.toString();
      location.replace(base.href);
    }, 700);
  }
  window.LightPersonalization = { text: text, fillLettering: fillLettering, photo: photo, paper: paper, motionPreference: motionPreference, isCardPreview: cardPreview, isStaticPreview: staticPreview, isSilentPreview: silentPreview, getConfig: function () { return current; } };
  document.addEventListener('apology:config', changed);
  window.ApologyExperience.init(window.EA_APOLOGY_LIGHT_DEFAULTS.defaults, id);

  // The native story uses its own opening controller. Adapt the shared preview
  // section protocol without changing public playback or skipping user gestures.
  function revealSection() {
    if (!editing) return;
    var sectionId = document.documentElement.dataset.apologyPreviewSection || params.get('section');
    if (!sectionId || sectionId === 'opening') return;
    var section = (window.EA_APOLOGY_LIGHT_COPY || []).find(function (item) { return item.id === sectionId; });
    if (!section || !window.LightOpening || !window.LightStory) return;
    if (window.LightOpening.getState() !== 'revealed') window.LightOpening.skip();
    window.LightStory.enter();
    if (window.LightStory.settlePreview) window.LightStory.settlePreview();
    var target = document.querySelector(section.target);
    if ((sectionId === 'phone' || sectionId === 'date') && window.PhoneWorld && window.PhoneWorld.preview) window.PhoneWorld.preview(sectionId === 'date' ? 'date' : 'note');
    if ((sectionId === 'letter' || sectionId === 'letter-title') && window.LetterWriting && window.LetterWriting.preview) window.LetterWriting.preview();
    if (sectionId === 'promises' && window.PromiseStory && window.PromiseStory.preview) window.PromiseStory.preview();
    if (sectionId === 'keepsakes' && window.KeepsakeBox && window.KeepsakeBox.preview) window.KeepsakeBox.preview();
    if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  window.ApologyOpenings = {
    open: function () { if (window.LightStory) window.LightStory.replay(); if (window.LightOpening) window.LightOpening.replay(); return Boolean(window.LightOpening); },
    close: revealSection
  };
  document.addEventListener('light-opening:ready', revealSection);
  window.addEventListener('load', revealSection, { once: true });
  new MutationObserver(revealSection).observe(document.documentElement, { attributes: true, attributeFilter: ['data-apology-preview-section'] });
  var staticEntered = false;
  function previewEntry() {
    if (staticPreview && !staticEntered && window.LightStory && window.LightStory.showStatic) {
      staticEntered = true; window.LightStory.showStatic();
    } else if (!staticPreview && current?.sections?.opening===false && window.LightStory) {
      if(current.sections?.album===false || !current.photos.length) window.LightStory.showStatic();
      else if(window.LightOpening){window.LightOpening.skip();window.LightStory.enter();window.LightStory.settlePreview();}
    } else if (!editing && !staticPreview && params.has('skipIntro') && window.LightOpening && window.LightStory) {
      window.LightOpening.skip(); window.LightStory.enter(); window.LightStory.settlePreview();
    }
  }
  document.addEventListener('DOMContentLoaded', previewEntry, { once: true });
  document.addEventListener('light-opening:ready', previewEntry);
  window.addEventListener('load', previewEntry, { once: true });
})();
