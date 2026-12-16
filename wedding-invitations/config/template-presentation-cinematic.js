/* Shared helpers used by the cinematic template appearance modules. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('../../templates/editor-registry.cjs').loadPresentations(), { light: require('./apology-light-copy.js'), moonlit: require('./apology-moonlit-copy.js') });
  } else {
    root.EA_TEMPLATE_PRESENTATION_CINEMATIC = factory(root.EverafterTemplatePresentations || {}, { light: root.EA_APOLOGY_LIGHT_COPY, moonlit: root.EA_APOLOGY_MOONLIT_COPY });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (presentations, copy) {
  'use strict';
  function native(section, id, label, selector, sourcePath, options = {}) {
    return { section, id, label, selector, sourcePath, nativeText: true, kind: 'text', ...options };
  }
  function artwork(section, rows) {
    return rows.map(([id, label, selector, match]) => ({ section, id, label, selector, kind: 'image', ...(match ? {match} : {}) }));
  }
  function labels(section, rows) {
    return rows.map(([id, label, selector]) => ({ id, label, section, selector, kind: 'text' }));
  }
  function wording(sections, selectorFor) {
    return sections.flatMap(section => section.fields.flatMap(field => {
      const selector = selectorFor(field);
      if (!selector) return [];
      const duplicate = section.fields.some(other => other !== field && other.label === field.label);
      const label = duplicate ? field.label + ' · ' + field.defaultValue.replace(/\s+/g, ' ').slice(0, 42) : field.label;
      return [native(section.id, field.key, label, selector, ['copy', field.key], { match: 'all', maxLength: field.maxLength })];
    }));
  }
  const helpers = { native, artwork, labels, wording, ...copy };
  return Object.fromEntries(Object.entries(presentations)
    .filter(([, presentation]) => presentation.family === 'cinematic')
    .map(([id, presentation]) => [id, presentation.create(helpers)]));
});
