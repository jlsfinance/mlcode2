/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "the-light-i-left-on",
  family: "apology",
  publicContracts: {"config/apology-light-copy.js":"apology-light-copy.js","config/apology-light-defaults.js":"apology-light-defaults.js"},
  transitionHint: 'The doorstep leads into your memory album. Follow the opening gesture in the preview to watch the transition.',
});
