/* Apply optional wording and styling after each invitation's native renderer. */
(function () {
  'use strict';

  const templateId = document.currentScript?.dataset.eaPresentationTemplate;
  const slots = window.EA_TEMPLATE_PRESENTATION_SLOTS?.getSlots(templateId) || [];
  const contract = window.EA_TEMPLATE_PRESENTATION;
  if (!slots.length || !contract) return;

  const query = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const draftKey = query.get('draftKey');
  const preview = query.get('builder') === '1' && Boolean(draftKey);
  const styleKeys = Object.freeze({
    font: 'font-family', size: 'font-size', bold: 'font-weight', italic: 'font-style',
    underline: 'text-decoration-line', color: 'color', align: 'text-align',
    letterSpacing: 'letter-spacing', lineHeight: 'line-height'
  });
  const slotMap = new Map(slots.map(slot => [slot.id, slot]));
  // Capture hard-coded family captions before any custom layer
  // paints. Authored text, linked fields and generated labels stay live.
  const roleDefaults = new Map();
  for (const slot of slots) {
    if (!/(?:bride|groom)-(?:family-label|label|title|heading)$/.test(slot.id)
      || slot.sourcePath || templateId === 'rose-mehfil') continue;
    const element = document.querySelector(slot.selector);
    if (element) roleDefaults.set(slot.id, element.textContent);
  }
  const eventFields = window.EA_TEMPLATE_PRESENTATION_SLOTS?.getEventFields?.(templateId) || [];
  const eventMarker = '[data-ea-event-name], [data-ea-event-field]';
  const eventAttributes = ['data-ea-event-name', 'data-ea-event-id', 'data-ea-event-index', 'data-ea-event-field', 'data-ea-event-key'];
  const dynamicAttributes = ['data-story', 'data-copy-state', 'data-light-word', 'data-moonlit-word', 'data-ea-postcard-source', 'data-ea-photo-position'];
  const active = new Map();
  const localScripts = /[\u0600-\u06ff\u0750-\u077f\u0870-\u08ff\u0900-\u0d7f]/;
  let needsScriptFallback = false;
  const nativeFonts = new Map();
  const wordFrame = {
    'haveli-dusk': '#hero .hero-names',
    'moonlit-mehfil': '.hero-cinema .hc-title',
    'the-us-archive': '.hero-dedication .hero-from'
  }[templateId];
  let wordRules;

  // Measure an unbroken word in its rendered face, including rich text. Keep
  // the rows proportional and allow emergency wrapping below the legible floor.
  // Moonlit's per-letter blocks also separate Indic vowel signs, so complex
  // names enter as whole lines while the original character nodes stay intact.
  function fitHeroWords() {
    const frame = wordFrame && document.querySelector(wordFrame);
    if (!frame || !frame.clientWidth) return;
    const signature = templateId === 'the-us-archive';
    const rows = [...frame.querySelectorAll(':scope > :is(.hn-line,.hc-name,[data-copy="from"],[data-ea-story-name="from"])')];
    const complex = rows.some(row => row.textContent.trim().length > 10 || localScripts.test(row.textContent)
      || (templateId === 'moonlit-mehfil' && row.hasAttribute('data-ea-custom-style')));
    frame.removeAttribute('data-ea-word-size');
    frame.toggleAttribute('data-ea-word-flow', complex);
    if (!complex) return;
    if (!wordRules) {
      wordRules = document.createElement('style');
      wordRules.textContent = `
        [data-ea-word-flow][data-ea-word-size] { font-size: var(--ea-word-size) !important; }
        [data-ea-word-flow].hc-title { width:100%; min-width:0 }
        [data-ea-word-flow] .hc-name { min-width:0; line-height:1.2 }
        [data-ea-word-flow] .hc-name .sh-l { display:contents; animation:none }
        [data-ea-word-flow] .hc-name .sh-l::after { display:none }
        @media (prefers-reduced-motion:no-preference) {
          [data-ea-word-flow] .hc-name { animation:sh-letter-in .95s cubic-bezier(.19,1,.22,1) var(--shimmer-delay,280ms) both }
        }
        [data-ea-word-flow].hero-from { max-width:40%; min-width:0 }
        [data-ea-word-measure] > :is(.hn-line,.hc-name,[data-copy="from"],[data-ea-story-name="from"]) {
          display:block !important; width:min-content !important; max-width:none !important;
          overflow-wrap:normal !important; word-break:normal !important;
        }`;
      document.head.appendChild(wordRules);
    }
    const width = frame.clientWidth;
    const base = parseFloat(getComputedStyle(frame).fontSize);
    frame.setAttribute('data-ea-word-measure', '');
    const longest = Math.max(...rows.map(row => row.offsetWidth));
    frame.removeAttribute('data-ea-word-measure');
    if (longest > width - 2) {
      const size = Math.max(signature ? 12 : 17, base * (width - 2) / longest);
      frame.style.setProperty('--ea-word-size', size + 'px');
      frame.setAttribute('data-ea-word-size', '');
    }
  }

  // A native name, date or event can have no Layers override at all. Keep
  // the template's own typeface first and supplement only text nodes whose
  // script might be missing on the guest's device. Never restyle the frame.
  function updateNativeFonts() {
    if (!needsScriptFallback && !nativeFonts.size) return;
    const targets = new Set();
    if (needsScriptFallback) {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const element = node.parentElement;
        if (localScripts.test(node.data) && element && !element.matches('script,style,noscript')) targets.add(element);
      }
    }
    for (const [element, previous] of nativeFonts) {
      if (targets.has(element) && element.style.fontFamily === previous.applied) continue;
      if (element.style.fontFamily === previous.applied) restoreStyle(element, 'font-family', previous);
      nativeFonts.delete(element);
    }
    for (const element of targets) {
      if (nativeFonts.has(element)) continue;
      const family = getComputedStyle(element).fontFamily;
      if (family.includes('EA Languages')) continue;
      const original = { value: element.style.fontFamily, priority: element.style.getPropertyPriority('font-family') };
      element.style.setProperty('font-family', family + ', ' + contract.fontFallback(), original.priority);
      nativeFonts.set(element, { ...original, applied: element.style.fontFamily });
    }
  }
  let presentation;
  let frame;

  function textNode(element) {
    return Array.from(element.childNodes).find(node => node.nodeType === Node.TEXT_NODE && node.nodeValue.trim())
      || Array.from(element.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
  }

  function updateText(element, record, override, isDefault = false, replaceContents = false) {
    // Some native headings are assembled from multiple words, initials or
    // decorated spans. Keep the actual nodes for reset (including listeners).
    if (record.contents) {
      const { target, applied, children } = record.contents;
      if (element.childNodes.length !== 1 || element.firstChild !== target || target.data !== applied) {
        // The template repainted this layer. Its new content wins on reset.
        if (target.parentNode === element && target.data === applied) target.remove();
        record.contents = undefined;
      } else if (!replaceContents || !Object.hasOwn(override, 'text')) {
        element.replaceChildren(...children);
        record.contents = undefined;
      }
    }
    if (replaceContents && Object.hasOwn(override, 'text')) {
      if (!record.contents) {
        const target = document.createTextNode(override.text);
        record.contents = { children: Array.from(element.childNodes), target };
        element.replaceChildren(target);
      }
      if (record.contents.target.data !== override.text) record.contents.target.data = override.text;
      record.contents.applied = override.text;
      element.toggleAttribute('data-ea-custom-text', !isDefault);
      return;
    }
    const node = record.text?.node?.parentNode === element ? record.text.node : textNode(element);
    if (!Object.hasOwn(override, 'text')) {
      if (record.text && node === record.text.node && node.nodeValue === record.text.applied) node.nodeValue = record.text.original;
      for (const [sibling, value] of record.text?.siblingText || []) {
        if (sibling.parentNode === element && sibling.nodeValue === '') sibling.nodeValue = value;
      }
      for (const [lineBreak, value] of record.text?.lineBreaks || []) {
        if (lineBreak.parentNode === element) lineBreak.hidden = value;
      }
      record.text = undefined;
      if (element.hasAttribute('data-ea-custom-text')) element.removeAttribute('data-ea-custom-text');
      return;
    }
    const target = node || element.appendChild(document.createTextNode(''));
    record.text ||= { siblingText: new Map(), lineBreaks: new Map() };
    if (record.text.node !== target || target.nodeValue !== record.text.applied) record.text.original = target.nodeValue;
    record.text.node = target;
    const children = Array.from(element.childNodes);
    if (children.some(child => child.nodeName === 'BR') && children.every(child => child.nodeType === Node.TEXT_NODE || child.nodeName === 'BR')) {
      for (const child of children) {
        if (child.nodeName === 'BR') {
          if (!record.text.lineBreaks.has(child)) record.text.lineBreaks.set(child, child.hidden);
          if (!child.hidden) child.hidden = true;
        } else if (child !== target && child.nodeValue !== '') {
          record.text.siblingText.set(child, child.nodeValue);
          child.nodeValue = '';
        }
      }
    }
    record.text.applied = override.text;
    if (target.nodeValue !== override.text) target.nodeValue = override.text;
    element.toggleAttribute('data-ea-custom-text', !isDefault);
  }

  function styleValue(name, setting, baseSize) {
    switch (name) {
      case 'font': return contract.fontFamily(setting);
      case 'size': return `${baseSize * setting / 100}px`;
      case 'bold': return setting ? '700' : '400';
      case 'italic': return setting ? 'italic' : 'normal';
      case 'underline': return setting ? 'underline' : 'none';
      case 'letterSpacing': return `${setting}em`;
      default: return String(setting);
    }
  }

  function restoreRichText(record) {
    for (const { original, replacements, text } of record.rich?.parts || []) {
      const first = replacements[0], parent = first.parentNode;
      const together = parent && replacements.every((node, index) =>
        node.parentNode === parent && (index === 0 || replacements[index - 1].nextSibling === node));
      if (together && replacements.every((node, index) => node.textContent === text[index])) {
        parent.insertBefore(original, first);
        replacements.forEach(node => node.remove());
      } else {
        for (const node of replacements) {
          if (node.nodeType === Node.ELEMENT_NODE && node.parentNode) node.replaceWith(...node.childNodes);
        }
      }
    }
    record.rich = undefined;
  }

  function markOffset(layer, source, slot, wording) {
    if (layer.raw === source) return 0;
    const word = source.trim(), padding = source.length - source.trimStart().length;
    if (layer.text === word) return layer.leading - padding;
    // Linked wording may be painted with an introductory phrase, as an
    // uppercase place name, or as a single monogram. Offsets are UTF-16.
    // Never guess which occurrence to style or apply stale free-text marks.
    const linked = slot.sourcePath || (slot.sourceKey === 'time' && (slot.eventField || slot.id) === 'dateTime');
    if (!word || (!(linked && slot.nativeText) && wording !== source)) return;
    const text = layer.text.toLowerCase(), match = word.toLowerCase();
    if (match.length !== word.length || text.length !== layer.text.length) return;
    if (/(?:initial|monogram|seal)/.test(slot.id) && text && match.startsWith(text)) return layer.leading - padding;
    const start = text.indexOf(match);
    if (start < 0 || start !== text.lastIndexOf(match)) return;
    const adjacent = /[\p{Letter}\p{Mark}\p{Number}]/u;
    if (adjacent.test(text[start - 1] || '') || adjacent.test(text[start + match.length] || '')) return;
    return layer.leading + start - padding;
  }

  let people;
  function updateRichText(element, record, override, slot) {
    const rich = override.richText && contract.expandMarks(override.richText, slot, people);
    const layer = rich && contract.readLayerText(element);
    if (!layer?.nodes.length) return;
    const offset = markOffset(layer, rich.text.replaceAll('\u00a0', ' '), slot, override.text);
    if (offset === undefined) return;
    const parts = [];
    for (const { node, from, to } of layer.nodes) {
      const ranges = rich.ranges.filter(range => range.from + offset < to && range.to + offset > from);
      if (!ranges.length) continue;
      const text = node.nodeValue, replacements = [];
      let previous = 0;
      for (const range of ranges) {
        const start = Math.max(0, range.from + offset - from);
        const end = Math.min(text.length, range.to + offset - from);
        if (start > previous) replacements.push(document.createTextNode(text.slice(previous, start)));
        // Many invitations use h1/h2 span for a small ampersand, a block
        // caption or an animated initial. Leave those rules on the artwork.
        const mark = document.createElement('ea-text-mark');
        mark.dataset.eaTextMark = '';
        mark.textContent = text.slice(start, end);
        for (const name of ['font', 'size', 'bold', 'italic', 'underline', 'color']) {
          if (!Object.hasOwn(range, name)) continue;
          const value = name === 'size' ? range.size + '%' : styleValue(name, range[name]);
          mark.style.setProperty(styleKeys[name], value);
        }
        if (range.bold || range.italic) mark.style.setProperty('font-synthesis', 'weight style');
        if (range.color) mark.style.setProperty('-webkit-text-fill-color', range.color);
        if (range.underline === false && (override.underline || getComputedStyle(element).textDecorationLine.includes('underline'))) {
          mark.style.display = 'inline-block';
        }
        replacements.push(mark);
        previous = end;
      }
      if (previous < text.length) replacements.push(document.createTextNode(text.slice(previous)));
      node.replaceWith(...replacements);
      parts.push({ original: node, replacements, text: replacements.map(part => part.textContent) });
    }
    if (parts.length) record.rich = { signature: JSON.stringify(override.richText), text: override.text, source: layer.raw, parts };
  }

  function retainRichText(element, record, override) {
    const rich = record.rich;
    return Boolean(rich && override.richText && rich.text === override.text && rich.signature === JSON.stringify(override.richText)
      && rich.parts.every(({ replacements }) => replacements.every(node => element.contains(node)))
      && contract.readLayerText(element)?.raw === rich.source);
  }

  function restoreStyle(element, property, original) {
    if (original.value) element.style.setProperty(property, original.value, original.priority);
    else element.style.removeProperty(property);
  }

  function updateStyle(element, record, override, measure) {
    const fields = Object.entries(styleKeys).map(([name, property]) => [name, property, override[name]]);
    // A template can disable synthesized faces for its default appearance.
    // Explicit editor emphasis still needs to paint with a regular-only face.
    fields.push(['emphasis', 'font-synthesis', override.bold || override.italic ? 'weight style' : undefined]);
    const fillColor = override.color && (record.styles.has('-webkit-text-fill-color') ||
      getComputedStyle(element).webkitTextFillColor === 'rgba(0, 0, 0, 0)');
    fields.push(['color', '-webkit-text-fill-color', fillColor ? override.color : undefined]);
    fields.push(['whiteSpace', 'white-space', override.text?.includes('\n') ? 'pre-wrap' : undefined]);
    for (const [name, property, setting] of fields) {
      let previous = record.styles.get(property);
      const value = element.style.getPropertyValue(property);
      const priority = element.style.getPropertyPriority(property);
      if (previous && (value !== previous.applied || priority !== 'important')) {
        record.styles.delete(property);
        previous = undefined;
      }
      if (setting === undefined) {
        if (previous) restoreStyle(element, property, previous);
        record.styles.delete(property);
        continue;
      }
      const original = previous || { value, priority };
      if (name === 'font' && !previous && nativeFonts.has(element)) {
        const native = nativeFonts.get(element);
        if (native.applied === value) Object.assign(original, native);
        nativeFonts.delete(element);
      }
      if (name === 'size' && (!original.baseSize || measure)) {
        if (previous) restoreStyle(element, property, original);
        // Measure in the original hierarchy even if a previous edit left
        // the title in its stacked layout. Its wrapper can be much smaller
        // than the name itself. Only the multiplier belongs to the layer.
        const nameFrame = element.matches('[data-bride], [data-groom], [data-and], [data-join]') &&
          element.closest('[data-name-frame]');
        const stacked = nameFrame && nameFrame.hasAttribute('data-name-stack');
        if (stacked) nameFrame.removeAttribute('data-name-stack');
        original.baseSize = parseFloat(getComputedStyle(element).fontSize) || 16;
        original.row = Boolean(nameFrame);
        // These templates fit the pair by resizing a shared parent after
        // the fonts have loaded. A fixed pixel override would lock just one
        // partner at the initial size while the other continued to scale.
        const fittedPair = element.matches('[data-bride], [data-groom]') &&
          (element.closest('[data-name-frame], #names, #pair, #folio .pair') ||
            slotMap.has('card-bride') || templateId === 'mogra');
        if (nameFrame || fittedPair || (slotMap.has('card-bride') && element.closest('#announcement')) ||
            (wordFrame && element.closest(wordFrame) && !element.matches(wordFrame)) ||
            (templateId === 'sargam' && element.matches('.hero-name'))) {
          const parentSize = parseFloat(getComputedStyle(element.parentElement).fontSize);
          if (parentSize > 0) original.ratio = original.baseSize / parentSize;
        }
        if (stacked) nameFrame.setAttribute('data-name-stack', '');
      }
      const custom = name === 'size' && original.ratio
        ? original.row ? `calc(var(--ea-row-base, ${original.ratio}em) * ${setting / 100})`
          : (original.ratio * setting / 100) + 'em'
        : styleValue(name, setting, original.baseSize);
      if (element.style.getPropertyValue(property) !== custom || priority !== 'important') element.style.setProperty(property, custom, 'important');
      original.applied = element.style.getPropertyValue(property);
      record.styles.set(property, original);
    }
    if (element.hasAttribute('data-ea-custom-style') !== Boolean(record.styles.size)) {
      element.toggleAttribute('data-ea-custom-style', Boolean(record.styles.size));
    }
    if (element.hasAttribute('data-ea-custom-color') !== Boolean(override.color)) {
      element.toggleAttribute('data-ea-custom-color', Boolean(override.color));
    }
  }

  function updateImage(element, record, override) {
    if (element.tagName !== 'IMG') return;
    const crop = override.focusX !== undefined || override.focusY !== undefined;
    if (crop && !record.framing) {
      record.framing = ['object-fit', 'object-position'].map(name => [name, {
        value: element.style.getPropertyValue(name), priority: element.style.getPropertyPriority(name)
      }]);
    }
    if (crop) {
      element.style.setProperty('object-fit', 'cover', 'important');
      element.style.setProperty('object-position', (override.focusX ?? 50) + '% ' + (override.focusY ?? 50) + '%', 'important');
    } else if (record.framing) {
      for (const [name, original] of record.framing) restoreStyle(element, name, original);
      record.framing = undefined;
    }
    const requested = override.image;
    if (requested) {
      const current = element.getAttribute('src');
      const srcset = element.getAttribute('srcset');
      if (!record.image) record.image = { src: current, srcset, sources: new Map() };
      else if (current !== record.image.applied) Object.assign(record.image, { src: current, srcset });
      if (srcset != null) element.removeAttribute('srcset');
      if (element.parentElement?.tagName === 'PICTURE') {
        for (const source of element.parentElement.querySelectorAll('source[srcset]')) {
          record.image.sources.set(source, source.getAttribute('srcset'));
          source.removeAttribute('srcset');
        }
      }
      if (current !== requested) element.setAttribute('src', requested);
      record.image.applied = requested;
      if (!element.hasAttribute('data-ea-custom-image')) element.setAttribute('data-ea-custom-image', '');
    } else if (record.image) {
      if (element.getAttribute('src') === record.image.applied) {
        for (const attr of ['src', 'srcset']) {
          const original = record.image[attr];
          if (original == null) element.removeAttribute(attr);
          else element.setAttribute(attr, original);
        }
      }
      for (const [source, srcset] of record.image.sources) {
        if (source.parentElement === element.parentElement && !source.hasAttribute('srcset')) source.setAttribute('srcset', srcset);
      }
      element.removeAttribute('data-ea-custom-image');
      record.image = undefined;
    }
  }

  // Outside illustrated covers, each partner can have a separate column,
  // a different font and a different requested size. Only constrain the
  // column that actually breaks a word. Never rewrite the saved percentage.
  const nameSelector = [...new Set(slots.filter(slot => slot.kind === 'text' &&
    (/(?:^|-)(?:bride|groom|first-name|second-name|sender|recipient|bride-name|groom-name)$/.test(slot.id)
      || /^(?:story|closing|opening-preloader|envelope|contents)-names$/.test(slot.id)) &&
    !/(?:monogram|seal)-/.test(slot.id) && slot.sourcePath?.[0] !== 'venue')
    .map(slot => slot.selector))].join(',');
  // Several reduced-motion themes shorten every transition to 1ms.
  // Layout reads in the same frame still see the *previous* font size,
  // compounding the last edit on each resize. Type must settle immediately.
  if (nameSelector) {
    const rule = document.createElement('style');
    rule.textContent = `@media (prefers-reduced-motion: reduce) {
      html body :is(${nameSelector}, [data-ea-word-flow], [data-name-frame], [data-name-frame] *, [data-ea-custom-style]) {
        transition-duration: 0s !important;
        transition-delay: 0s !important;
      }
    }`;
    document.head.appendChild(rule);
  }
  const fitted = new Map();
  function releaseFits() {
    for (const [el, previous] of fitted) {
      if (el.style.fontSize === previous.applied) restoreStyle(el, 'font-size', previous);
    }
    fitted.clear();
  }
  function wordRanges(element) {
    const layer = contract.readLayerText(element);
    const ranges = [];
    if (!layer) return ranges;
    // A selection mark, a script-specific span or per-letter animation can
    // divide one word into several different text nodes.
    for (const word of layer.raw.matchAll(/[^\s\u200b\u00ad-]{2,}/gu)) {
      const start = word.index, end = start + word[0].length;
      const a = layer.nodes.find(n => n.to > start), b = layer.nodes.find(n => n.to >= end);
      if (!a || !b) continue;
      const range = document.createRange();
      range.setStart(a.node, start - a.from);
      range.setEnd(b.node, end - b.from);
      ranges.push(range);
    }
    return ranges;
  }
  // Some designs hide the entire invitation behind a gate. Text has no
  // measurable box until it opens. Watch only those hidden names, and stop
  // observing them as soon as they are measurable to avoid a resize loop.
  const hiddenNames = nameSelector && typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
    if (entries.some(entry => entry.contentRect.width > 0 && entry.contentRect.height > 0)) schedule(true);
  }) : null;
  function fitNameColumns() {
    if (!nameSelector) return;
    hiddenNames?.disconnect();
    for (const el of document.querySelectorAll(nameSelector)) {
      if (el.closest('[data-name-frame]')) continue;
      if (!el.getClientRects().length) {
        hiddenNames?.observe(el);
        continue;
      }
      const words = wordRanges(el);
      if (!words.length) continue;
      const fits = () => {
        if (el.clientWidth && el.scrollWidth > el.clientWidth + 2) return false;
        return words.every(word => {
          const boxes = word.getClientRects();
          // Tilted paper can make two lines overlap in screen coordinates.
          // A plain, single-direction word in one text node needs just one
          // fragment. Styled or bidirectional runs still need the line check.
          if (boxes.length > 1 && word.startContainer === word.endContainer &&
              /^[\p{Script=Latin}\p{Script=Devanagari}\p{Script=Gurmukhi}]+$/u.test(word.toString())) return false;
          let previous;
          for (const box of boxes) {
            if (box.width <= 0 || box.height <= 0) continue;
            if (previous && box.top + box.bottom - previous.top - previous.bottom >
                Math.max(box.height, previous.height)) return false;
            previous = box;
          }
          return true;
        });
      };
      if (fits()) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (!(size > 13)) continue;
      const previous = { value: el.style.fontSize, priority: el.style.getPropertyPriority('font-size') };
      const set = px => el.style.setProperty('font-size', px + 'px', 'important');
      // Fit at half-pixel resolution, keeping a readable lower bound for
      // exceptionally long unbroken words. Preserve natural word wrapping.
      let low = 26, high = Math.floor(size * 2), best = 0;
      while (low <= high) {
        const mid = (low + high) >> 1;
        set(mid / 2);
        if (fits()) { best = mid; low = mid + 1; }
        else high = mid - 1;
      }
      if (!best) {
        restoreStyle(el, 'font-size', previous);
        continue;
      }
      set(best / 2);
      fitted.set(el, { ...previous, applied: el.style.fontSize });
    }
  }

  // Swapping changes the names in the existing visual slots. Remember the
  // original faces *before* any custom layer is painted, even if the first
  // view is already reversed. Keep the host slot's layout and relative size.
  const pairSlots = slots.filter(slot => slot.kind === 'text' && !slot.nativeSurface &&
    /(?:^|-)(?:(?:bride|groom)(?:-name|-initial)?|(?:first|second)-(?:name|initial))$/.test(slot.id) &&
    (!slot.sourcePath || slot.sourcePath[0] === 'couple'));
  const pairSelector = pairSlots.map(slot => slot.selector).join(',');
  const originalFaces = new WeakMap();
  let pairRules;
  function nameFaces() {
    const pairs = new Map();
    if (!preview && !document.documentElement.hasAttribute('data-ea-names-reversed')) return pairs;
    for (const slot of pairSlots) {
      const el = document.querySelector(slot.selector);
      if (!el) continue;
      if (!originalFaces.has(el)) {
        const style = getComputedStyle(el);
        originalFaces.set(el, {
          'font-family': style.fontFamily, 'font-weight': style.fontWeight, 'font-style': style.fontStyle,
          'font-variant-caps': style.fontVariantCaps, 'text-transform': style.textTransform
        });
      }
      pairs.set(slot.id, el);
    }
    return pairs;
  }
  function updateNameFonts(pairs) {
    const rules = [];
    for (const [id, source] of pairs) {
      const target = pairs.get(slotMap.get(id)?.displaySlotId);
      if (!target) {
        source.removeAttribute('data-ea-pair-face');
        continue;
      }
      const destination = originalFaces.get(target);
      const styles = [];
      for (const [property, value] of Object.entries(originalFaces.get(source))) {
        if (value === destination[property]) continue;
        const fallback = property === 'font-family' && needsScriptFallback ? ', ' + contract.fontFallback() : '';
        styles.push(property + ':' + value + fallback + '!important');
      }
      if (!styles.length) continue;
      // Inline layer choices and more specific template-wide substitutions
      // still win, and resetting either restores the right person's face.
      if (target.getAttribute('data-ea-pair-face') !== id) target.setAttribute('data-ea-pair-face', id);
      rules.push('[data-ea-pair-face="' + id + '"]{' + styles.join(';') + '}');
    }
    if (!rules.length) {
      pairRules?.remove();
      pairRules = undefined;
      return;
    }
    if (!pairRules) pairRules = document.head.appendChild(document.createElement('style'));
    const css = rules.join('\n');
    if (pairRules.textContent !== css) pairRules.textContent = css;
  }

  // Match the template's native font once per paint, before applying the
  // user's substitutions. A→B and B→A must also work in the same invitation.
  // Scoped rules leave explicit one-layer and rich-text choices in control.
  let fontRules;
  const markedFonts = new Set();
  function applyTemplateFonts(replacements) {
    if (!replacements && !fontRules) return;
    const next = new Map();
    if (replacements) {
      const aliases = new Map(Object.entries(contract.templateFontFamilies(templateId))
        .map(([family, id]) => [family.toLowerCase(), id]));
      const targets = new Set(document.querySelectorAll('input,textarea,select'));
      // Shimmer titles can contain one span per letter. The name wrapper
      // also sets the metrics used for fitting and its generated shadow.
      if (pairSelector) document.querySelectorAll(pairSelector).forEach(el => targets.add(el));
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.data.trim() && !node.parentElement.matches('script,style,noscript')) targets.add(node.parentElement);
      }
      // Read together before setting any attributes, including in scenes
      // hidden until the guest scrolls, opens a flap or changes their reply.
      for (const element of targets) {
        const family = getComputedStyle(element).fontFamily.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
        const source = aliases.get(family.toLowerCase());
        if (source && replacements[source]) next.set(element, source);
      }
    }
    for (const element of markedFonts) {
      if (!next.has(element)) element.removeAttribute('data-ea-template-face');
    }
    markedFonts.clear();
    if (!replacements) {
      fontRules.remove();
      fontRules = undefined;
      return;
    }
    for (const [element, source] of next) {
      if (element.getAttribute('data-ea-template-face') !== source) element.setAttribute('data-ea-template-face', source);
      markedFonts.add(element);
    }
    const css = Object.entries(replacements).map(([source, choice]) =>
      `:root body [data-ea-template-face="${source}"][data-ea-template-face]{font-family:${contract.fontFamily(choice)}!important}`
    ).join('\n');
    if (!fontRules) fontRules = document.head.appendChild(document.createElement('style'));
    if (fontRules.textContent !== css) fontRules.textContent = css;
    fontRules.disabled = false;
  }
  function apply(measure = false) {
    if (fontRules) fontRules.disabled = true;
    releaseFits();
    const pairs = nameFaces();
    const next = new Map();
    const targets = new Map();
    const theme = presentation?.[contract.themeKey];
    const selected = theme ? slotMap : new Map(Object.keys(presentation || {}).map(id => [id, slotMap.get(id)]));
    // Collection defaults go underneath a photo's own settings, even
    // when the user edited the collection last or saved keys in another order.
    const ordered = [...selected].sort((a, b) => Number(!!b[1]?.groupStyle) - Number(!!a[1]?.groupStyle));
    for (const [id, slot] of ordered) {
      if (!slot || slot.nativeSurface) continue;
      const override = presentation?.[id];
      const color = slot.kind === 'text' && theme?.[contract.colorRole(slot)];
      if (!override && !color) continue;
      const elements = slot.match === 'all' ? document.querySelectorAll(slot.selector) : [document.querySelector(slot.selector)];
      for (const element of elements) {
        if (!element) continue;
        const previous = targets.get(element);
        const writable = previous?.writable || (slot.kind === 'text' && !slot.nativeText);
        targets.set(element, { slot, color: color || previous?.color, writable, override: { ...previous?.override, ...override } });
      }
    }
    for (const [element, { slot, color, writable, override: local }] of targets) {
      const record = active.get(element) || { styles: new Map() };
      const override = color ? { color, ...local } : local;
      if (slot.kind === 'image') updateImage(element, record, override);
      else {
        const retain = retainRichText(element, record, override);
        if (!retain) {
          restoreRichText(record);
          if (writable) updateText(element, record, override, override.roleDefault, slot.replaceContents);
        }
        updateStyle(element, record, override, measure);
        if (!retain) updateRichText(element, record, override, slot);
      }
      next.set(element, record);
    }
    for (const [element, record] of active) {
      if (next.has(element) || !element.isConnected) continue;
      restoreRichText(record);
      updateText(element, record, {});
      updateStyle(element, record, {});
      updateImage(element, record, {});
    }
    active.clear();
    for (const [element, record] of next) active.set(element, record);
    updateNameFonts(pairs);
    updateNativeFonts();
    applyTemplateFonts(presentation?.fontReplacements);
    fitHeroWords();
    fitNameColumns();
    if (measure) document.dispatchEvent(new Event('ea:typeset'));
  }

  let remeasure = false;
  function schedule(measure = false) {
    remeasure ||= measure;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      apply(remeasure);
      remeasure = false;
    });
  }

  const observer = new MutationObserver(changes => {
    // Optional layers can be absent for the entire visit. A ticking clock
    // shouldn't cause us to re-fit all names while waiting for those layers.
    const mounted = changes.some(change => Array.from(change.addedNodes || [])
      .some(node => node.nodeType === Node.ELEMENT_NODE && !node.hasAttribute('data-ea-text-mark')));
    const awaitingElement = mounted && Object.keys(presentation || {}).length > active.size;
    const themeMounted = mounted && (presentation?.[contract.themeKey] || presentation?.fontReplacements);
    const eventMounted = eventFields.length && changes.some(change => eventAttributes.includes(change.attributeName) ||
      Array.from(change.addedNodes || []).some(node => node.nodeType === 1 && (node.matches(eventMarker) || node.querySelector(eventMarker))));
    const surfaceChanged = changes.some(change => dynamicAttributes.includes(change.attributeName));
    const scriptChanged = needsScriptFallback && changes.some(change => nativeFonts.has(change.target)
      || (change.type === 'characterData' && (nativeFonts.has(change.target.parentElement) || localScripts.test(change.target.data)))
      || Array.from(change.addedNodes).some(node => localScripts.test(node.textContent)));
    const remounted = pairSelector && document.documentElement.hasAttribute('data-ea-names-reversed') &&
      changes.some(change => Array.from(change.addedNodes).some(node => node.nodeType === 1 &&
        (node.matches(pairSelector) || node.querySelector(pairSelector))));
    const namesChanged = wordFrame && changes.some(change => change.target.parentElement?.closest(wordFrame) ||
      (change.type === 'childList' && (change.target.matches?.(wordFrame) ||
        Array.from(change.addedNodes).some(node => node.matches?.(wordFrame) || node.querySelector?.(wordFrame)))));
    if (remounted || namesChanged || awaitingElement || themeMounted || eventMounted || surfaceChanged || scriptChanged || changes.some(change => Array.from(active.keys()).some(element =>
      !element.isConnected || element.contains(change.target) || (change.type === 'childList' && change.target.contains(element)) ||
      (element.parentElement?.tagName === 'PICTURE' && element.parentElement.contains(change.target))))) schedule();
  });
  function setConfig(config) {
    if (typeof config === 'string') {
      try { config = JSON.parse(config); } catch (_) { return; }
    }
    people = config && (typeof config.to === 'string' || typeof config.from === 'string')
      ? { from: config.from, to: config.to } : undefined;
    presentation = contract.normalize(config?.presentation, templateId) || {};
    needsScriptFallback = localScripts.test(JSON.stringify(config));
    const reversed = Boolean(presentation.nameOrder?.reversed);
    delete presentation.nameOrder;
    document.documentElement.toggleAttribute('data-ea-names-reversed', reversed);
    for (const slot of contract.orderedSlots(slots, templateId, reversed)) {
      slotMap.set(slot.id, slot);
      if (reversed && roleDefaults.has(slot.id)) {
        if (presentation[slot.id]?.text === undefined)
          presentation[slot.id] = { text: roleDefaults.get(slot.id), roleDefault: true, ...presentation[slot.id] };
      }
    }
    for (const key of slotMap.keys()) if (key.startsWith('event-field:')) slotMap.delete(key);
    if (eventFields.length && Array.isArray(config?.events)) {
      const ids = new Map();
      config.events.forEach(row => {
        if (typeof row?.id === 'string' && row.id) ids.set(row.id, (ids.get(row.id) || 0) + 1);
      });
      config.events.forEach((row, index) => {
        if (!row) return;
        const uniqueId = ids.get(row.id) === 1 ? CSS.escape(row.id) : '';
        const fieldStyles = contract.normalizeEventFieldStyles(templateId, row.fieldStyles);
        for (const field of eventFields) {
          const name = field.id === 'name';
          const legacy = name && contract.normalizeTextStyle(row.nameStyle);
          const style = fieldStyles?.[field.id] || legacy;
          if (!style && !presentation.theme) continue;
          const indexSelector = name ? '[data-ea-event-name="' + index + '"]'
            : '[data-ea-event-field="' + field.id + '"][data-ea-event-index="' + index + '"]';
          const idSelector = name ? '[data-ea-event-name][data-ea-event-id="' + uniqueId + '"]'
            : '[data-ea-event-field="' + field.id + '"][data-ea-event-key="' + uniqueId + '"]';
          // Support old in-memory markup by only using the index for nodes with no
          // identity. A reordered preview may still show the previous config.
          const selector = uniqueId ? idSelector + ', ' + indexSelector + ':not([' + (name ? 'data-ea-event-id' : 'data-ea-event-key') + '])' : indexSelector;
          const key = 'event-field:' + index + ':' + field.id;
          slotMap.set(key, { ...field, nativeText: !field.editableText, match: 'all', selector });
          if (style) presentation[key] = { ...legacy, ...style };
        }
      });
    }
    observer.disconnect();
    if (wordFrame || reversed || needsScriptFallback || Object.keys(presentation).length) {
      observer.observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset', ...dynamicAttributes, ...eventAttributes] });
    }
    schedule(true);
  }

  if (window.EA_PUBLIC_PROJECT?.template_id === templateId) setConfig(window.EA_PUBLIC_PROJECT.config);
  else if (preview) {
    try { setConfig(JSON.parse(sessionStorage.getItem(draftKey) || 'null')); } catch (_) { /* Draft preview still works without storage. */ }
    window.addEventListener('message', event => {
      if (event.origin !== location.origin || event.source !== parent || event.data?.templateId !== templateId || event.data.draftKey !== draftKey) return;
      if (['everafter:apology-config', 'everafter:keepsake-config', 'everafter:save-the-date-config', 'everafter:royal-config'].includes(event.data.type)) setConfig(event.data.config);
    });
  }
  if (preview || window.EA_PUBLIC_PROJECT?.template_id === templateId) {
    document.addEventListener('apology:config', event => setConfig(event.detail));
  }

  // Native layouts can fit their headings a frame later, and animated
  // phone-size containers keep changing after the window resize event.
  // Coalesce the final read so we don't pin text to the old dimensions.
  let settle;
  function refit() {
    if (!wordFrame && !nameSelector && !active.size && !fontRules) return;
    schedule(true);
    clearTimeout(settle);
    settle = setTimeout(() => schedule(true), 140);
  }
  document.fonts?.addEventListener('loadingdone', refit);
  addEventListener('resize', refit);
})();
