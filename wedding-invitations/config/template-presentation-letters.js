/* Shared helpers used by the letters template appearance modules. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('../../templates/editor-registry.cjs').loadPresentations(), { pocketful: require('./apology-pocketful-copy.js'), archive: require('./apology-archive-copy.js') });
  } else {
    root.EA_TEMPLATE_PRESENTATION_LETTERS = factory(root.EverafterTemplatePresentations || {}, { pocketful: root.EA_APOLOGY_POCKETFUL_COPY, archive: root.EA_APOLOGY_ARCHIVE_COPY });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (presentations, copy) {
  'use strict';
  function text(section, rows) {
    return rows.map(([id, label, selector]) => ({ id, section, label, selector, kind: 'text' }));
  }
  function images(section, rows) {
    return rows.map(([id, label, selector]) => ({ id, section, label, selector, kind: 'image' }));
  }
  function native(section, id, label, selector, sourcePath) {
    return { section, id, label, selector, kind: 'text', nativeText: true, match: 'all', ...(sourcePath ? { sourcePath } : {}) };
  }
  function story(schema, omitted) {
    return (schema || []).flatMap(section => section.fields
      .filter(field => !omitted.has(field.key))
      .map(field => ({
        ...native(section.id, 'copy-' + field.key, field.label, '[data-story="' + field.key + '"]', ['copy', field.key]),
        maxLength: field.maxLength
      })));
  }
  function core(section, key, label) {
    return native(section, key, label, '[data-copy="' + key + '"]', [key]);
  }
  function promises() {
    return [0, 1, 2].map(index => native('promises', 'promise-' + (index + 1), 'Promise ' + (index + 1),
      '[data-promise="' + index + '"]', ['promises', index]));
  }
  function photoLayers(section, label, count, sourceKey) {
    return Array.from({ length: count }, (_, index) => {
      const image = 'img[data-photo="' + index + '"]';
      const caption = '[data-caption="' + index + '"]';
      return [
        { id: 'memory-photo-' + index, section, label: label + ' ' + (index + 1), selector: image, kind: 'image',
          whenPresent: true, match: 'all', sourcePath: [sourceKey, index, 'src'] },
        { ...native(section, 'memory-caption-' + index, label + ' ' + (index + 1) + ' caption', caption,
          [sourceKey, index, 'caption']), whenPresent: true }
      ];
    }).flat();
  }
  const openingTitle = text('opening', [['opening-title', 'Opening title as displayed', '#ap-opening-title']]);
  const helpers = { text, images, native, story, core, promises, photoLayers, openingTitle, ...copy };
  return Object.fromEntries(Object.entries(presentations)
    .filter(([, presentation]) => presentation.family === 'letters')
    .map(([id, presentation]) => [id, presentation.create(helpers)]));
});
