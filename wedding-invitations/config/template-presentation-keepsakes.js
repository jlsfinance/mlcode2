/* Shared helpers used by the keepsakes template appearance modules. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('../../templates/editor-registry.cjs').loadPresentations());
  } else {
    root.EA_TEMPLATE_PRESENTATION_KEEPSAKES = factory(root.EverafterTemplatePresentations || {});
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (presentations) {
  'use strict';
  // A source path links the layer to Details. Keep older numeric size hints
  // and saved text overrides readable until the user edits the source.
  const text = (section, rows) => rows.map(([id, label, selector, source, options]) => ({
    id, section, label, selector, kind: 'text',
    ...(typeof source === 'number' ? { baseSize: source } : source ? { sourcePath: source.split('.') } : {}),
    ...options
  }));
  const images = (section, rows) => rows.map(([id, label, selector, options]) =>
    ({ id, section, label, selector, kind: 'image', ...options }));
  const nativeText = template => (section, rows) => rows.map(([id, label, selector, source, options]) => ({
    id, section, label, selector: selector || '[data-' + template + '-layer="' + id + '"]', kind: 'text',
    ...(source ? { sourcePath: source.split('.'), nativeText: true } : {}), ...options
  }));
  const nameInput = { maxLength: 80, colorRole: 'heading' };
  const dateInput = { inputType: 'date', maxLength: 10 };
  const derivedText = { nativeText: true };
  function photoLayers(template, count, { image = ' > img', caption = ' > span', captionAttribute = template + '-photo' } = {}) {
    return Array.from({ length: count }, (_, index) => {
      const selection = '[data-' + template + '-photo="' + index + '"]';
      const presencePath = ['photos', index, 'src'];
      return [
        { id: 'gallery-photo-' + (index + 1), section: 'photos', label: 'Photograph ' + (index + 1),
          kind: 'image', selector: selection + image, sourcePath: presencePath, whenPresent: true, presencePath },
        { id: 'gallery-caption-' + (index + 1), section: 'photos', label: 'Photograph ' + (index + 1) + ' caption',
          kind: 'text', selector: '[data-' + captionAttribute + '="' + index + '"]' + caption, sourcePath: ['photos', index, 'caption'], nativeText: true,
          whenPresent: true, presencePath, maxLength: 500 }
      ];
    }).flat();
  }
  function attireLayers(template) {
    const layerText = nativeText(template);
    const headings = layerText('details', [
      ['guest-guide-dress', 'Guest guide dress code heading'],
      ['guest-guide-venue', 'Guest guide venue heading']
    ]);
    return headings.concat(['Mehndi', 'Nikah', 'Walima'].flatMap(label => {
      const id = label.toLowerCase();
      const row = '[data-' + template + '-attire-event="' + id + '"]';
      return layerText('details', [
        ['attire-' + id + '-name', label + ' attire card title', row + ' .style-occasion', null, { ...derivedText, retired: true }],
        ['attire-' + id + '-dress', label + ' attire card guidance', row + ' .style-colours', null, { ...derivedText, retired: true }],
        ['attire-' + id + '-date', label + ' attire card date and time', row + ' .style-when', null, { ...derivedText, retired: true }]
      ]);
    }));
  }
  function attireNotes(template) {
    return nativeText(template)('details', ['Mehndi', 'Nikah', 'Walima'].map(label => {
      const id = label.toLowerCase();
      const selector = '[data-' + template + '-attire-event="' + id + '"] .style-panel p:last-child';
      return ['attire-' + id + '-note', label + ' attire card note', selector, null, { maxLength: 500, retired: true }];
    }));
  }
  function collection(section, prefix, label, length, filter, rows, presencePath) {
    return Array.from({ length }, (_, index) => {
      const position = index + 1;
      return rows.map(([key, detail, selector, kind = 'text', sourceKey, options]) => ({
        id: prefix + '-' + position + '-' + key, section, label: label + ' ' + position + ' ' + detail,
        selector: filter(position) + selector, kind, whenPresent: true,
        ...(presencePath ? { presencePath: [...presencePath, index] } : {}),
        ...(presencePath && sourceKey ? { sourcePath: [...presencePath, index, sourceKey] } : {}),
        ...options
      }));
    }).flat();
  }
  const gallery = text('photos', [
    ['gallery-eyebrow', 'Gallery subtitle', '#keepsake-photos > .eyebrow'],
    ['gallery-heading', 'Gallery heading', '#keepsake-photos-heading']
  ]).concat(collection('photos', 'gallery-photo', 'Photo frame', 20,
    position => '#keepsake-photos [data-ea-keepsake-photo-index="' + position + '"]', [
    ['image', 'image', ' > img', 'image', 'src'],
    ['caption', 'caption', ' > figcaption', 'text', 'caption']
  ], ['photos']));
  const helpers = { text, images, motiText: text, nativeText, nameInput, dateInput, derivedText, photoLayers, attireLayers, attireNotes, collection, gallery };
  return Object.fromEntries(Object.entries(presentations)
    .filter(([, presentation]) => presentation.family === 'keepsakes')
    .map(([id, presentation]) => [id, presentation.create(helpers)]));
});
