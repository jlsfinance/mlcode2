/* Story defaults supplied by the template that owns them. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../../templates/editor-registry.cjs').loadEditors(), require('./apology-light-defaults.js'), require('./apology-moonlit-defaults.js'));
  else root.EA_APOLOGY_DEFAULTS = factory(root.EverafterTemplateEditors || {}, root.EA_APOLOGY_LIGHT_DEFAULTS, root.EA_APOLOGY_MOONLIT_DEFAULTS);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (editors, light, moonlit) {
  const definitions = Object.values(editors).map(editor => editor.apologyDefaults).filter(Boolean);
  return Object.fromEntries([...definitions, light, moonlit].filter(Boolean).map(definition => [definition.id, definition]));
});
