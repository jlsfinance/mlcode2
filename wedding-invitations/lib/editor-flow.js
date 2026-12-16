/* Shared editor navigation. Each template supplies its order and scene targets. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../../templates/editor-registry.cjs').loadEditors());
  else root.EverafterEditorFlow = factory(root.EverafterTemplateEditors || {});
})(typeof globalThis !== 'undefined' ? globalThis : this, function (editors) {
  'use strict';

  const definition = id => Object.hasOwn(editors, id) ? editors[id] : undefined;
  const legacyTargets = { essentials: '#home', invitation: '#invitation', events: '#events', story: '#story', gallery: '#gallery', travel: '#travel', rsvp: '#rsvp' };

  function ordered(source, order) {
    const byId = new Map(source.map(section => [section.id, section]));
    return [...order.filter(id => byId.has(id)).map(id => byId.get(id)), ...source.filter(section => !order.includes(section.id))];
  }

  function sections(id, source) {
    const editor = definition(id);
    let result = source.map(section => ({ ...section, fields: section.fields?.slice() }));
    const opening = result.find(section => section.id === 'opening');
    if (opening) {
      if (result.some(section => section.id === 'about')) {
        opening.includeNames = true;
        result = result.filter(section => section.id !== 'about');
      }
      const transitionFields = editor?.transitionFields && new RegExp(editor.transitionFields);
      const fields = (opening.fields || []).filter(field => transitionFields?.test(field.key));
      opening.fields = (opening.fields || []).filter(field => !transitionFields?.test(field.key));
      const transition = {
        id: 'transition', label: 'Opening transition', previewSection: 'opening',
        visibilityId: 'opening', target: opening.target, fields,
        hint: editor?.transitionHint || 'The opening animation leads into the first page. Use the opening gesture in the preview to watch it.',
      };
      result = result.filter(section => section.id !== 'opening');
      result.unshift(opening, transition);
    }
    if (editor?.editorOrder) {
      result = ordered(result, editor.editorOrder).map(section => section.id === 'couple' ? { ...section, label: 'First page · Your names' } : section);
    }
    return result;
  }

  function tabs(id, source) {
    const editor = definition(id);
    if (!editor?.legacyOrder) throw new Error('Missing editor sequence: ' + id);
    const rows = source.map(section => Array.isArray(section) ? { id: section[0], label: section[1] } : { ...section });
    if (editor.legacyOrder.includes('opening')) rows.push({ id: 'opening', label: 'Opening' }, { id: 'transition', label: 'Opening transition' });
    return ordered(rows, editor.legacyOrder).map(section => {
      if (section.id === 'essentials') return { ...section, label: editor.legacyEssentialsLabel || 'First page' };
      if (['sections', 'visibility'].includes(section.id)) return { ...section, label: 'Section settings' };
      return section;
    });
  }

  function target(id, step) {
    const editor = definition(id);
    if (['opening', 'transition', 'sections', 'visibility', 'music'].includes(step) || editor?.preserveLegacyScroll) return null;
    return editor?.legacyTargets?.[step] || legacyTargets[step] || null;
  }

  return Object.freeze({
    definition, sections, tabs, target,
    previewSection: section => section?.previewSection || section?.id,
    transitionHint: id => definition(id)?.transitionHint || 'The opening animation leads into the first page. Use its gesture in the preview to watch the complete transition.',
  });
});
