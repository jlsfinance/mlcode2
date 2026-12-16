/* Shared contract for optional, template-specific authoring overrides. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(() => require('../config/template-presentation-slots.js'));
  else root.EA_TEMPLATE_PRESENTATION = factory(() => root.EA_TEMPLATE_PRESENTATION_SLOTS);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (registry) {
  'use strict';

  // One allow-list for the editor, guest renderer and saved styles. Each row
  // is a Fontsource family, label, then optional weight, script and Latin-ext flag.
  // Files and copyright notices live together in templates/shared/layer-fonts.
  const families = {
    Script: [
      ['great-vibes', 'Great Vibes'],
      ['parisienne', 'Parisienne'],
      ['pinyon-script', 'Pinyon Script'],
      ['allura', 'Allura'],
      ['italianno', 'Italianno'],
      ['tangerine', 'Tangerine', 700, 'latin', false],
      ['alex-brush', 'Alex Brush'],
      ['monsieur-la-doulaise', 'Monsieur La Doulaise'],
      ['mea-culpa', 'Mea Culpa'],
      ['imperial-script', 'Imperial Script'],
      ['cookie', 'Cookie', 400, 'latin', false],
      ['dancing-script', 'Dancing Script'],
      ['berkshire-swash', 'Berkshire Swash'],
      ['marck-script', 'Marck Script'],
      ['mrs-saint-delafield', 'Mrs Saint Delafield'],
    ],
    Serif: [
      ['cormorant-garamond', 'Cormorant Garamond', 500],
      ['playfair-display', 'Playfair Display'],
      ['bodoni-moda', 'Bodoni Moda'],
      ['lora', 'Lora'],
      ['libre-baskerville', 'Libre Baskerville'],
      ['eb-garamond', 'EB Garamond'],
      ['dm-serif-display', 'DM Serif Display'],
      ['fraunces', 'Fraunces', 500],
      ['vollkorn', 'Vollkorn'],
      ['alegreya', 'Alegreya'],
      ['instrument-serif', 'Instrument Serif'],
      ['spectral', 'Spectral'],
      ['libre-caslon-display', 'Libre Caslon Display'],
      ['marcellus', 'Marcellus'],
    ],
    Display: [
      ['cinzel-decorative', 'Cinzel Decorative'],
      ['cinzel', 'Cinzel', 500],
      ['yeseva-one', 'Yeseva One'],
      ['monoton', 'Monoton'],
      ['abril-fatface', 'Abril Fatface'],
      ['limelight', 'Limelight'],
      ['bungee', 'Bungee'],
      ['pacifico', 'Pacifico'],
      ['sacramento', 'Sacramento'],
      ['elsie', 'Elsie'],
      ['courgette', 'Courgette'],
      ['forum', 'Forum'],
      ['alice', 'Alice'],
    ],
    Handwritten: [
      ['caveat', 'Caveat', 500],
      ['patrick-hand', 'Patrick Hand'],
      ['indie-flower', 'Indie Flower'],
      ['kalam', 'Kalam'],
      ['shadows-into-light', 'Shadows Into Light'],
      ['handlee', 'Handlee', 400, 'latin', false],
      ['gochi-hand', 'Gochi Hand', 400, 'latin', false],
    ],
    Sans: [
      ['josefin-sans', 'Josefin Sans'],
      ['montserrat', 'Montserrat', 500],
      ['raleway', 'Raleway'],
      ['jost', 'Jost'],
      ['nunito', 'Nunito'],
      ['quicksand', 'Quicksand', 500],
      ['poppins', 'Poppins'],
      ['outfit', 'Outfit', 500],
      ['space-grotesk', 'Space Grotesk'],
      ['manrope', 'Manrope'],
      ['dm-sans', 'DM Sans'],
      ['inter-tight', 'Inter Tight'],
      ['inter', 'Inter'],
      ['noto-sans', 'Noto Sans'],
    ],
    Punjabi: [
      ['noto-serif-gurmukhi', 'Noto Serif Gurmukhi', 400, 'gurmukhi'],
      ['noto-sans-gurmukhi', 'Noto Sans Gurmukhi', 400, 'gurmukhi'],
      ['mukta-mahee', 'Mukta Mahee', 400, 'gurmukhi'],
      ['tiro-gurmukhi', 'Tiro Gurmukhi', 400, 'gurmukhi'],
      ['baloo-paaji-2', 'Baloo Paaji 2', 500, 'gurmukhi'],
    ],
    Devanagari: [
      ['noto-serif-devanagari', 'Noto Serif Devanagari', 400, 'devanagari'],
      ['tiro-devanagari-hindi', 'Tiro Devanagari Hindi', 400, 'devanagari'],
      ['yatra-one', 'Yatra One', 400, 'devanagari'],
      ['hind', 'Hind', 400, 'devanagari'],
      ['khand', 'Khand', 500, 'devanagari'],
      ['baloo-2', 'Baloo 2', 500, 'devanagari'],
      ['tiro-devanagari-sanskrit', 'Tiro Devanagari Sanskrit', 400, 'devanagari'],
    ],
    Regional: [
      ['noto-serif-bengali', 'Noto Serif Bengali', 400, 'bengali'],
      ['noto-serif-gujarati', 'Noto Serif Gujarati', 400, 'gujarati'],
      ['noto-serif-tamil', 'Noto Serif Tamil', 400, 'tamil'],
      ['noto-serif-telugu', 'Noto Serif Telugu', 400, 'telugu'],
      ['noto-serif-kannada', 'Noto Serif Kannada', 400, 'kannada'],
      ['noto-serif-malayalam', 'Noto Serif Malayalam', 400, 'malayalam'],
      ['noto-sans-oriya', 'Noto Sans Oriya', 400, 'oriya'],
      ['noto-nastaliq-urdu', 'Noto Nastaliq Urdu', 400, 'arabic'],
      ['amiri', 'Amiri', 400, 'arabic'],
      ['noto-naskh-arabic', 'Noto Naskh Arabic', 400, 'arabic'],
      ['almarai', 'Almarai', 400, 'arabic', false],
    ],
  };
  const ranges = {
    latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    'latin-ext': 'U+0100-0130,U+0132-0151,U+0154-02BA,U+02BD-02C5,U+02C7-02D9,U+02DB,U+02DD-0303,U+0305-0307,U+0309-0328,U+032A-036F,U+1D00-1EFF,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
    gurmukhi: 'U+0A00-0A7F', devanagari: 'U+0900-097F,U+1CD0-1CFF,U+A8E0-A8FF',
    bengali: 'U+0980-09FF', gujarati: 'U+0A80-0AFF', oriya: 'U+0B00-0B7F',
    tamil: 'U+0B80-0BFF', telugu: 'U+0C00-0C7F', kannada: 'U+0C80-0CFF', malayalam: 'U+0D00-0D7F',
    arabic: 'U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF'
  };
  const fallback = '"EA Languages"';
  const catalog = {
    serif: { label: 'Classic serif', css: 'Georgia, "Times New Roman", ' + fallback + ', serif' },
    sans: { label: 'Clean sans serif', css: 'Arial, Helvetica, ' + fallback + ', sans-serif' },
    system: { label: 'System sans', css: 'system-ui, ' + fallback + ', sans-serif' },
    monospace: { label: 'Typewriter', css: '"Courier New", Courier, ' + fallback + ', monospace' }
  };
  for (const font of Object.values(catalog)) Object.freeze(Object.assign(font, { group: 'Classic', script: 'latin' }));
  const languageFonts = new Map();
  for (const [group, rows] of Object.entries(families)) {
    for (const [slug, label, weight = 400, script = 'latin', extended = true] of rows) {
      // Retain IDs from invitations created with the original five choices.
      const id = slug === 'cormorant-garamond' ? 'elegant' : slug === 'noto-serif-devanagari' ? 'devanagari' : slug;
      const family = 'EA ' + label;
      const css = '"' + family + '", ' + fallback + ', ' + (group === 'Sans' ? 'sans-serif' : 'serif');
      catalog[id] = Object.freeze({ label, group, slug, family, css, weight, script, extended });
      if (script !== 'latin' && !languageFonts.has(script)) languageFonts.set(script, catalog[id]);
    }
  }
  // Samaa Moonlit already ships the two licensed Latin Modern faces.
  catalog['latin-modern-roman'] = Object.freeze({
    label: 'Latin Modern Roman', family: 'EA Latin Modern Roman', script: 'latin', group: 'Serif',
    css: '"EA Latin Modern Roman", ' + fallback + ', serif'
  });
  const fonts = Object.freeze(catalog);

  // Key each font by the name used in the template stylesheet. Several
  // designs rename the same webfont (e.g. Caslon, GardenCaslon). Resolve
  // those aliases to one stable gallery ID for previews and saved drafts.
  const palettes = new Map();
  const emptyPalette = Object.freeze({ families: Object.freeze({}), ids: Object.freeze([]) });
  function registerFonts(templates, ...entries) {
    const families = Object.freeze(Object.fromEntries(entries.map(entry =>
      typeof entry === 'string' ? [fonts[entry].label, entry] : entry)));
    const ids = Object.freeze([...new Set(Object.values(families))]);
    const palette = Object.freeze({ families, ids });
    for (const template of templates.split(' ')) palettes.set(template, palette);
  }
  const caslon = ['Caslon', 'libre-caslon-display'];
  const cormorant = ['Cormorant', 'elegant'];
  const garamond = ['Garamond', 'elegant'];
  const pinyon = ['Pinyon', 'pinyon-script'];
  const vibes = ['Vibes', 'great-vibes'];
  const gurmukhi = ['Gurmukhi', 'noto-serif-gurmukhi'];
  const tiro = ['Tiro', 'tiro-devanagari-sanskrit'];
  // Include system fonts only for designs that use them for their wording,
  // not for generic fallback stacks, close buttons or browser controls.
  const georgia = ['Georgia', 'serif'];
  const arial = ['Arial', 'sans'];
  const system = ['system-ui', 'system'];

  registerFonts('sargam', 'elegant', 'pinyon-script', 'jost', 'mrs-saint-delafield');
  registerFonts('patjhad', 'elegant', 'pinyon-script', 'bodoni-moda', 'lora');
  registerFonts('amethyst', 'marcellus', 'dm-sans');
  registerFonts('neelangan', 'elegant', 'eb-garamond', 'pinyon-script');
  registerFonts('haveli-dusk', 'elegant', 'great-vibes', 'cinzel', 'jost');
  registerFonts('royal-pichwai', 'marcellus', 'great-vibes', 'lora', 'dm-sans');
  registerFonts('moonlit-mehfil', 'elegant', 'great-vibes', 'marcellus', 'inter-tight');
  registerFonts('vivaha', 'instrument-serif', 'almarai');
  registerFonts('dear-you', 'elegant', 'pinyon-script', 'caveat', 'inter-tight');
  registerFonts('pocketful-of-sorry', 'fraunces', 'caveat', 'dm-sans', 'dm-serif-display');
  registerFonts('the-us-archive', 'fraunces', 'caveat', 'dm-sans');
  registerFonts('the-light-i-left-on', ['LightSerif', 'fraunces'], ['LightHand', 'caveat'], arial);
  registerFonts('the-moonlit-post', ['MoonSerif', 'fraunces'], ['MoonHand', 'caveat'], arial, ['Courier New', 'monospace']);
  registerFonts('moti-jharokha', ['Pearl Serif', 'elegant'], ['Pearl Script', 'pinyon-script'],
    ['Pearl Calligraphy', 'monsieur-la-doulaise'], ['Pearl Sans', 'jost'], georgia);
  registerFonts('ivory-reverie', cormorant, pinyon, arial);
  registerFonts('lilac-vows', ['Garden', 'elegant'], pinyon, arial);
  registerFonts('woven-garden', ['Garden', 'elegant'], ['GardenScript', 'pinyon-script'], georgia);
  registerFonts('save-the-date', 'elegant', 'great-vibes', 'montserrat', 'playfair-display');
  registerFonts('royal-gateway', 'elegant', 'great-vibes', 'cinzel-decorative', 'playfair-display', 'inter', arial);
  registerFonts('samaa chandni rose-mehfil noor-mahal gulistan', 'elegant', 'great-vibes', 'manrope', 'noto-naskh-arabic');
  registerFonts('noor-garden', cormorant, 'inter', ['Naskh', 'noto-naskh-arabic']);
  registerFonts('samaa-moonlit', ['Serif', 'latin-modern-roman'], ['Wedding', 'great-vibes'],
    ['Sans', 'noto-sans'], ['Arabic', 'noto-naskh-arabic']);
  registerFonts('embroidered-garden-duo', ['GardenCaslon', 'libre-caslon-display'],
    ['GardenDisplay', 'elegant'], ['GardenBody', 'eb-garamond'], 'devanagari', georgia);
  registerFonts('royal-punjabi', 'playfair-display', 'great-vibes', 'cinzel', 'elegant', 'inter',
    ['Wedding Gurmukhi', 'noto-serif-gurmukhi'], arial, georgia);
  registerFonts('rang-mahal punjabi-chandni rangrez gulbagh neel-chhaap patang chiraag',
    'elegant', 'great-vibes', 'manrope', gurmukhi);
  registerFonts('aarsi pankhi resham', 'elegant', 'great-vibes', 'manrope');
  registerFonts('sarson', 'elegant', 'great-vibes', 'manrope', gurmukhi, ['Sarson Gurmukhi', 'noto-serif-gurmukhi']);
  registerFonts('mogra', cormorant, vibes, 'cinzel', 'jost', tiro);
  registerFonts('pankhuri', cormorant, vibes, 'manrope', ['Deva', 'devanagari']);
  registerFonts('mayur aangan', caslon, pinyon, 'cinzel', garamond, tiro, georgia, system);
  registerFonts('padma', caslon, vibes, 'cinzel', garamond, tiro, system);
  registerFonts('toran', caslon, vibes, 'cinzel', cormorant, tiro);
  registerFonts('jaimala', caslon, ['Script', 'great-vibes'], cormorant, tiro, system);
  registerFonts('dori jhoola kaleera', caslon, vibes, cormorant, tiro, system);
  registerFonts('pearl-vow', caslon, vibes, cormorant, 'manrope');
  registerFonts('first-frame skywish serenade snowfall phuljhari', caslon, pinyon, cormorant, 'jost');
  registerFonts('jasmine-fan rosewater', caslon, pinyon, cormorant, 'cinzel');
  registerFonts('postmark', caslon, vibes, cormorant, 'jost');
  registerFonts('morbagh', caslon, vibes, cormorant, 'jost', 'cinzel');
  registerFonts('kudmai', caslon, pinyon, cormorant, 'jost', gurmukhi);
  registerFonts('amrit-vela', caslon, pinyon, ['Poetry', 'elegant'], 'jost', ['Punjabi', 'noto-serif-gurmukhi']);

  function templateFonts(templateId) {
    return (palettes.get(templateId) || emptyPalette).ids;
  }
  function templateFontFamilies(templateId) {
    return (palettes.get(templateId) || emptyPalette).families;
  }

  const installed = new Set();
  function addSubset(family, font, subset) {
    const path = '/wedding-invitations/uploads/builder-templates/shared/layer-fonts/' + font.slug + '-' + subset + '-' + font.weight + '-normal.woff2';
    document.fonts.add(new FontFace(family, 'url("' + path + '") format("woff2")', {
      display: 'swap', unicodeRange: ranges[subset]
    }));
  }
  // Registering a face does not fetch it. Browsers request only the subsets
  // containing characters that are actually painted in this document.
  function fontFallback() {
    if (!installed.has(fallback) && typeof FontFace === 'function' && typeof document !== 'undefined' && document.fonts?.add) {
      for (const [script, font] of languageFonts) addSubset('EA Languages', font, script);
      installed.add(fallback);
    }
    return fallback;
  }
  function fontFamily(id) {
    if (typeof id !== 'string' || !own(fonts, id)) return undefined;
    const font = fonts[id];
    fontFallback();
    if (id === 'latin-modern-roman' && installed.has(fallback) && !installed.has(id)) {
      const base = '/wedding-invitations/uploads/builder-templates/Samaa%20Moonlit/assets/fonts/';
      for (const [file, style] of [['moon-serif', 'normal'], ['moon-italic', 'italic']]) {
        document.fonts.add(new FontFace(font.family, 'url("' + base + file + '.woff") format("woff")', { display: 'swap', style }));
      }
      installed.add(id);
    } else if (font.slug && installed.has(fallback) && !installed.has(id)) {
      addSubset(font.family, font, 'latin');
      if (font.extended) addSubset(font.family, font, 'latin-ext');
      if (font.script !== 'latin') addSubset(font.family, font, font.script);
      installed.add(id);
    }
    return font.css;
  }
  const bounds = Object.freeze({
    size: Object.freeze([50, 200]),
    lineHeight: Object.freeze([0.8, 2.5]),
    letterSpacing: Object.freeze([-0.1, 0.35])
  });
  const maxTextLength = 4000;
  const maxTextRanges = 160;
  const themeKey = 'theme';
  const themeRoles = Object.freeze({ text: 'Body text', heading: 'Headings', accent: 'Links and accents' });
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const isBoolean = value => typeof value === 'boolean';
  const inRange = (value, [min, max]) => typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
  const idPattern = /^[a-z][a-z0-9_.:-]{0,95}$/i;

  function imageUrl(value) {
    if (typeof value !== 'string' || value.length > 500 || !/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(value)) return '';
    try {
      const url = new URL(value);
      const mediaPath = /^\/wedding-invitations\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/i;
      if (url.href !== value || !mediaPath.test(url.pathname) || url.search || url.hash) return '';
      return value;
    } catch (_) { return ''; }
  }

  const colorValid = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  const textValue = {
    text: (value, slot) => typeof value === 'string' && value.length <= (slot.maxLength || maxTextLength),
    font: value => typeof value === 'string' && own(fonts, value),
    size: value => inRange(value, bounds.size),
    bold: isBoolean,
    italic: isBoolean,
    underline: isBoolean,
    color: colorValid,
    align: value => ['left', 'center', 'right'].includes(value),
    letterSpacing: value => inRange(value, bounds.letterSpacing),
    lineHeight: value => inRange(value, bounds.lineHeight),
    richText: validRichText
  };
  const markKeys = Object.freeze(['bold', 'italic', 'underline', 'color', 'font', 'size']);
  const markStyle = (range = {}) => Object.fromEntries(markKeys.filter(key => own(range, key)).map(key => [key, range[key]]));
  const markEquals = (a, b) => markKeys.every(key => a[key] === b[key]);
  const lowSurrogate = code => code >= 0xDC00 && code <= 0xDFFF;
  const highSurrogate = code => code >= 0xD800 && code <= 0xDBFF;
  const splitsPair = (text, offset) => highSurrogate(text.charCodeAt(offset - 1)) && lowSurrogate(text.charCodeAt(offset));

  function validRichText(value, slot = {}) {
    if (!object(value) || typeof value.text !== 'string' || value.text.length > (slot.maxLength || maxTextLength) ||
      !Array.isArray(value.ranges) || !value.ranges.length || value.ranges.length > maxTextRanges ||
      Object.keys(value).some(key => key !== 'text' && key !== 'ranges')) return false;
    let end = 0;
    for (const range of value.ranges) {
      if (!object(range) || !Number.isInteger(range.from) || !Number.isInteger(range.to) || range.from < end ||
        range.to <= range.from || range.to > value.text.length || splitsPair(value.text, range.from) || splitsPair(value.text, range.to) ||
        !markKeys.some(key => own(range, key)) || Object.keys(range).some(key => key !== 'from' && key !== 'to' &&
          (!markKeys.includes(key) || !textValue[key](range[key])))) return false;
      end = range.to;
    }
    return true;
  }

  function appendRange(ranges, from, to, style) {
    if (to <= from || !Object.keys(style).length) return;
    const last = ranges.at(-1);
    if (last?.to === from && markEquals(last, style)) last.to = to;
    else ranges.push({ from, to, ...style });
  }

  function applyTextMark(text, richText, from, to, patch, slot = {}) {
    if (typeof text !== 'string' || text.length > (slot.maxLength || maxTextLength) || !Number.isInteger(from) || !Number.isInteger(to) ||
      from < 0 || to > text.length || from >= to || !object(patch)) return richText;
    if (splitsPair(text, from)) from -= 1;
    if (splitsPair(text, to)) to += 1;
    const previous = text === richText?.text && validRichText(richText, slot) ? richText.ranges : [];
    const edges = [...new Set([from, to, ...previous.flatMap(range => [range.from, range.to])])].sort((a, b) => a - b);
    const ranges = [];
    let index = 0;
    for (let i = 1; i < edges.length; i++) {
      const start = edges[i - 1], end = edges[i];
      while (previous[index]?.to <= start) index += 1;
      const style = previous[index]?.from <= start ? markStyle(previous[index]) : {};
      if (start >= from && end <= to) {
        for (const key of markKeys) {
          if (own(patch, key)) {
            if (textValue[key](patch[key])) style[key] = patch[key];
            else if (patch[key] === undefined) delete style[key];
          }
        }
      }
      appendRange(ranges, start, end, style);
    }
    if (ranges.length > maxTextRanges) return richText;
    return ranges.length ? { text, ranges } : undefined;
  }

  function textMarkAt(richText, from, to, slot) {
    if (!validRichText(richText, slot) || from >= to) return {};
    let cursor = from;
    let common;
    for (const range of richText.ranges) {
      if (range.to <= cursor) continue;
      if (range.from > cursor) return {};
      if (!common) common = markStyle(range);
      else for (const key of Object.keys(common)) if (common[key] !== range[key]) delete common[key];
      cursor = range.to;
      if (cursor >= to) return common;
    }
    return {};
  }

  function rebaseTextMarks(richText, nextText, slot = {}) {
    if (!validRichText(richText, slot) || typeof nextText !== 'string' || nextText.length > (slot.maxLength || maxTextLength)) return undefined;
    const { text, ranges: previous } = richText;
    if (text === nextText) return richText;
    let left = 0;
    while (left < text.length && left < nextText.length && text[left] === nextText[left]) left += 1;
    if (splitsPair(text, left) || splitsPair(nextText, left)) left -= 1;
    let right = 0;
    while (right < text.length - left && right < nextText.length - left && text.at(-right - 1) === nextText.at(-right - 1)) right += 1;
    if (splitsPair(text, text.length - right) || splitsPair(nextText, nextText.length - right)) right -= 1;
    const end = text.length - right;
    const shift = nextText.length - text.length;
    const ranges = [];
    for (const range of previous) {
      const style = markStyle(range);
      appendRange(ranges, range.from, Math.min(range.to, left), style);
      if (range.to > end) appendRange(ranges, Math.max(range.from, end) + shift, range.to + shift, style);
    }
    return ranges.length && ranges.length <= maxTextRanges ? { text: nextText, ranges } : undefined;
  }

  function readLayerText(element) {
    if (!element?.childNodes) return undefined;
    const nodes = [];
    let source = '';
    const walk = node => {
      if (node.nodeType === 3) {
        const value = node.nodeValue.replaceAll('\u00a0', ' ');
        nodes.push({ node, from: source.length, to: source.length + value.length });
        source += value;
        return;
      }
      if (node.nodeType !== 1 || node.matches('[hidden], [aria-hidden="true"]:not([data-ea-painted-text]), svg, img, canvas, script, style, select, textarea, .sr-only, .visually-hidden')) return;
      // Some templates retain their original lines for a wording reset.
      // Those invisible lines must not contribute to selection offsets.
      if (element.hasAttribute?.('data-ea-custom-text') && node.matches('br, em, .ea-native-line, .date-ordinal')
        && node.ownerDocument?.defaultView?.getComputedStyle(node).display === 'none') return;
      if (node.tagName === 'BR') source += '\n';
      else for (const child of node.childNodes) walk(child);
    };
    for (const child of element.childNodes) walk(child);
    const leading = source.length - source.trimStart().length;
    return { raw: source, text: source.trim(), leading, nodes };
  }

  function colorRole(slot) {
    if (slot?.colorOnly) return undefined;
    if (own(themeRoles, slot?.colorRole)) return slot.colorRole;
    const label = slot?.label || '';
    if (/\b(link|button|instruction|accent|label|eyebrow|overline)\b/i.test(label)) return 'accent';
    if (/\b(title|heading|headline|monogram|initials)\b/i.test(label) ||
      (/\b(names?)\b/i.test(label) && !/\b(family|venue|guest)\b/i.test(label))) return 'heading';
    return 'text';
  }
  const focalCoordinate = value => inRange(value, [0, 100]);
  const imageValue = { image: value => Boolean(imageUrl(value)), focusX: focalCoordinate, focusY: focalCoordinate };
  const colorValue = { color: colorValid };
  function slotsFor(templateId) {
    const source = registry();
    const slots = source?.getStoredSlots?.(templateId) ?? source?.getSlots?.(templateId) ?? [];
    return new Map(slots.map(slot => [slot.id, slot]));
  }
  function properties(slot) {
    if (slot?.colorOnly) return colorValue;
    if (slot?.kind === 'text') return textValue;
    if (slot?.kind === 'image') return imageValue;
    return {};
  }
  function propertyValid(toValidate, key, value, slot) {
    if (key === 'text' && slot.nativeText && !slot.nativeOverride && !slot.sourcePath) return false;
    if (slot?.fixedFrame && (key === 'focusX' || key === 'focusY')) return false;
    return own(toValidate, key) && toValidate[key](value, slot);
  }
  const styleValid = (key, setting) => key !== 'text' && key !== 'richText' && propertyValid(textValue, key, setting);
  function normalizeTextStyle(value) {
    if (!object(value)) return undefined;
    const entries = Object.entries(value).filter(([key, setting]) => styleValid(key, setting));
    return entries.length ? Object.fromEntries(entries) : undefined;
  }
  function validTextStyle(value) {
    return value === undefined || (object(value) && Object.entries(value).every(([key, setting]) => styleValid(key, setting)));
  }
  function validEventFieldProperty(field, key, value) {
    if (field.kind === 'image') return ['focusX', 'focusY'].includes(key) && focalCoordinate(value);
    if (key === 'text') return field.editableText === true && textValue.text(value, { maxLength: 180 });
    if (key === 'richText') return validRichText(value, field);
    return styleValid(key, value);
  }
  function eventFields(templateId) {
    return registry()?.getEventFields(templateId) || [];
  }
  function normalizeEventFieldStyle(templateId, fieldId, value) {
    const field = eventFields(templateId).find(field => field.id === fieldId);
    if (!field || !object(value)) return undefined;
    const entries = Object.entries(value).filter(([key, setting]) => validEventFieldProperty(field, key, setting));
    return entries.length ? Object.fromEntries(entries) : undefined;
  }
  function normalizeEventFieldStyles(templateId, value) {
    if (!object(value)) return undefined;
    const entries = Object.entries(value)
      .map(([id, style]) => [id, normalizeEventFieldStyle(templateId, id, style)])
      .filter(([, style]) => style !== undefined);
    return entries.length ? Object.fromEntries(entries) : undefined;
  }
  function validEventFieldStyles(templateId, value) {
    if (value === undefined) return true;
    if (!object(value)) return false;
    const fields = new Map(eventFields(templateId).map(field => [field.id, field]));
    return Object.entries(value).every(([id, style]) => fields.has(id) && object(style)
      && Object.entries(style).every(([key, setting]) => validEventFieldProperty(fields.get(id), key, setting)));
  }
  function validNameOrder(value, slots) {
    return object(value) && own(value, 'reversed') && isBoolean(value.reversed) &&
      Object.keys(value).length === 1 && [...slots.keys()].some(id => /(?:^|-)bride(?:-|$)|-first-name$/.test(id));
  }

  // Keep the semantic layer ID and its editable source. Only its target on
  // the invitation changes, for both lettering and the builder's layer picker.
  function orderedSlots(slots, templateId, reversed) {
    if (!reversed) return slots;
    const byId = new Map(slots.map(slot => [slot.id, slot]));
    const other = { bride: 'groom', groom: 'bride', first: 'second', second: 'first' };
    return slots.map(slot => {
      // Vivaha narrates each person's own story alongside their photograph.
      if (templateId === 'vivaha' && /^(bride|groom)-scene-/.test(slot.id)) return slot;
      if (templateId === 'samaa' && /^(promise|nikah)-/.test(slot.id)) return slot;
      const id = slot.id.replace(/\b(bride|groom)\b|\b(first|second)(?=-(name|family|role|initial)$)/,
        role => other[role]);
      const target = byId.get(id);
      if (!target || target === slot) return slot;
      const label = /\b(first|second)\b/i.test(slot.label) ? target.label : slot.label;
      return { ...slot, label, selector: target.selector, displaySlotId: id };
    });
  }
  // A replacement is scoped to a typeface in this design. Persist only
  // catalog IDs, never CSS or client-provided URLs. Replacements are one-hop.
  function fontPairs(templateId, value) {
    if (!object(value)) return [];
    const available = templateFonts(templateId);
    return Object.entries(value).filter(([from, to]) => available.includes(from) && textValue.font(to));
  }
  function validate(value, templateId) {
    if (value === undefined) return [];
    if (!object(value)) return ['Invitation customization must be an object.'];
    const slots = slotsFor(templateId);
    for (const [id, override] of Object.entries(value)) {
      if (id === 'fontReplacements' && slots.size) {
        if (!object(override) || fontPairs(templateId, override).length !== Object.keys(override).length)
          return ['Choose a template font and a font from the library.'];
        continue;
      }
      if (id === 'nameOrder') {
        if (!validNameOrder(override, slots)) return ['Check the name order for this invitation.'];
        continue;
      }
      if (id === themeKey && slots.size) {
        if (!object(override) || Object.entries(override).some(([role, color]) => !own(themeRoles, role) || !colorValid(color))) return ['Check the invitation colours.'];
        continue;
      }
      const slot = slots.get(id);
      if (!idPattern.test(id) || !slot) return ['Choose a customization field for this template.'];
      if (!object(override)) return ['Check the customization for ' + slot.label + '.'];
      const fields = properties(slot);
      for (const [key, setting] of Object.entries(override)) {
        if (!propertyValid(fields, key, setting, slot)) return ['Check the customization for ' + slot.label + '.'];
      }
    }
    return [];
  }
  function expandMarks(rich, slot, people) {
    if (!people || slot.sourcePath?.[0] !== 'copy' || !rich.text.includes('{')) return rich;
    // A placeholder is one logical token. Keep ranges before and after it
    // anchored to the same words, even when a person's name changes length.
    const spans = [];
    const text = rich.text.replace(/\{(to|from)\}/g, (token, role, start) => {
      const value = people[role];
      if (typeof value !== 'string') return token;
      spans.push({ start, length: token.length, width: value.length });
      return value;
    });
    const offset = index => {
      let delta = 0;
      for (const span of spans) {
        if (index <= span.start) break;
        if (index < span.start + span.length) return span.start + delta;
        delta += span.width - span.length;
      }
      return index + delta;
    };
    const ranges = rich.ranges.map(r => ({ ...r, from: offset(r.from), to: offset(r.to) }))
      .filter(r => r.from < r.to);
    return { text, ranges };
  }

  function normalize(value, templateId) {
    if (!object(value)) return undefined;
    const slots = slotsFor(templateId);
    const result = [];
    for (const [id, override] of Object.entries(value)) {
      if (id === 'fontReplacements' && slots.size) {
        const pairs = fontPairs(templateId, override).filter(([from, to]) => from !== to);
        if (pairs.length) result.push([id, Object.fromEntries(pairs)]);
        continue;
      }
      if (id === 'nameOrder' && validNameOrder(override, slots)) {
        result.push([id, { reversed: override.reversed }]);
        continue;
      }
      if (id === themeKey && slots.size && object(override)) {
        const theme = Object.fromEntries(Object.entries(override).filter(([role, color]) => own(themeRoles, role) && colorValid(color)));
        if (Object.keys(theme).length) result.push([id, theme]);
        continue;
      }
      const slot = slots.get(id);
      if (!idPattern.test(id) || !slot || !object(override)) continue;
      const fields = properties(slot);
      const entries = Object.entries(override).filter(([key, setting]) => propertyValid(fields, key, setting, slot));
      if (entries.length) result.push([id, Object.fromEntries(entries)]);
    }
    return Object.fromEntries(result);
  }
  return Object.freeze({ fonts, fontFamily, fontFallback, templateFonts, templateFontFamilies,
    bounds, maxTextLength, themeRoles, themeKey, colorRole, imageUrl, validate, normalize,
    orderedSlots, normalizeTextStyle, validTextStyle, validRichText, applyTextMark, textMarkAt, rebaseTextMarks, readLayerText, expandMarks,
    normalizeEventFieldStyle, normalizeEventFieldStyles, validEventFieldStyles });
});
