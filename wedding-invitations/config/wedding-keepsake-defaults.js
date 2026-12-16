/* Template-owned wedding model definitions for Node and the current browser document. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../../templates/editor-registry.cjs').loadEditors());
  else root.WeddingKeepsakeDefaults = factory(root.EverafterTemplateEditors || {});
})(typeof globalThis !== 'undefined' ? globalThis : this, function (editors) {
  return Object.fromEntries(Object.entries(editors).filter(([, definition]) => definition.family === 'keepsake'));
});
