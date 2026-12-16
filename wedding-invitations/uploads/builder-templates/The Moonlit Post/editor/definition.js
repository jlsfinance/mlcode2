/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "the-moonlit-post",
  family: "apology",
  publicContracts: {"config/apology-moonlit-copy.js":"apology-moonlit-copy.js","config/apology-moonlit-defaults.js":"apology-moonlit-defaults.js"},
  ui: {"photoMode":"painting-postcard"},
  transitionHint: 'The collected letter opens into the painted portrait, then your story. Follow the letter and seal gestures in the preview.',
  transitionFields: "^(portrait|openingPortrait|openingCloud|openingMore)",
});
