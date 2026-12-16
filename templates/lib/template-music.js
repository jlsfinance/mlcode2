/* Shared fallback for designs without native background music. The track is
   the existing bundled Sargam product asset; no new audio is downloaded. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EverafterTemplateMusic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const fallbackIds = Object.freeze(['royal-gateway','vivaha','dear-you','ivory-reverie','lilac-vows','woven-garden','the-light-i-left-on','the-moonlit-post','royal-punjabi','embroidered-garden-duo']);
  const fallback = Object.freeze({src:'/wedding-invitations/uploads/builder-templates/Sargam/assets/music.mp3',name:'A melody of forever'});
  const silentFlags = Object.freeze(['silentPreview','cardPreview','staticPreview','builder','preview']);
  function isFullDemo(query, documentURL, hasPublicProject = false) {
    const params = new URLSearchParams(query || '');
    if (hasPublicProject || params.has('public') || silentFlags.some(key => params.has(key))) return false;
    if (params.has('demo')) return params.get('demo') === '1';
    try { return new URL(documentURL).pathname.includes('/wedding-invitations/uploads/demo-templates/'); } catch (_) { return false; }
  }
  return Object.freeze({fallbackIds, fallbackFor: id => fallbackIds.includes(id) ? fallback : null, isFullDemo});
});
