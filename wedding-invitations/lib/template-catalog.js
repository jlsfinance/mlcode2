/* The browser and API use the same catalog and availability rules. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../../templates/catalog.js'));
  else root.TemplateCatalog = factory(root.EA_TEMPLATE_CONFIG);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (config) {
  'use strict';
  function createCatalog(source) {
    if (!source || !Array.isArray(source.templates) || !Array.isArray(source.categories)) throw new Error('Template configuration is missing.');
    const categoryIds = new Map();
    for (const { id, aliases = [] } of source.categories) {
      for (const key of [id, ...aliases]) {
        if (categoryIds.has(key)) throw new Error('Duplicate template category or alias: ' + key);
        categoryIds.set(key, id);
      }
    }
    const normalizeCategoryId = id => typeof id === 'string' ? categoryIds.get(id.trim().toLowerCase()) || 'all' : 'all';
    const communityIds = new Set();
    const communities = Object.freeze((source.communities ?? config.communities ?? []).map(community => {
      const { id, label } = community;
      if (typeof id !== 'string' || id === 'all' || !/^[a-z]+(?:-[a-z]+)*$/.test(id) || communityIds.has(id) || typeof label !== 'string' || !label.trim()) {
        throw new Error('Invalid or duplicate wedding community: ' + id);
      }
      communityIds.add(id);
      return Object.freeze({ id, label });
    }));
    const normalizeCommunityId = id => {
      const key = typeof id === 'string' ? id.trim().toLowerCase() : '';
      return communityIds.has(key) ? key : 'all';
    };
    const ids = new Set();
    const all = source.templates.map(template => {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(template.id) || ids.has(template.id)) throw new Error('Invalid or duplicate template ID: ' + template.id);
      ids.add(template.id);
      if (template.community !== undefined && (!communityIds.has(template.community) || !template.categories?.includes('shaadi'))) {
        throw new Error(template.id + ': use a wedding community from the catalog.');
      }
      for (const flag of ['enabled', 'showInDemo', 'showInBuilder', 'featured']) {
        if (typeof template[flag] !== 'boolean') throw new Error(template.id + ': ' + flag + ' must be true or false.');
      }
      if (!template.builderTemplatePath?.startsWith('/wedding-invitations/uploads/builder-templates/') || template.builderTemplatePath.includes('..')) throw new Error(template.id + ': invalid builder path.');
      if (template.demoPath) {
        const sample = template.demoPath === template.builderTemplatePath + '?demo=1';
        if (template.demoPath.includes('..') || (!template.demoPath.startsWith('/wedding-invitations/uploads/demo-templates/') && !sample)) throw new Error(template.id + ': use a demo folder or its builder renderer with ?demo=1.');
      }
      if (template.showInDemo && !template.demoPath) throw new Error(template.id + ': add a demoPath before enabling showInDemo.');
      if (template.demoUsesBuilderAssets !== undefined && (typeof template.demoUsesBuilderAssets !== 'boolean' ||
        (template.demoUsesBuilderAssets && !template.demoPath?.startsWith('/wedding-invitations/uploads/demo-templates/')))) {
        throw new Error(template.id + ': demoUsesBuilderAssets requires a separate demo.');
      }
      return Object.freeze({ ...template, staticPath: template.demoPath || template.builderTemplatePath + '?demo=1' });
    });
    const normalizeId = id => {
      const value = typeof id === 'string' ? id.trim().toLowerCase() : '';
      return value === 'template09' || value === 'template9' ? 'royal-pichwai' : value;
    };
    const get = id => all.find(template => template.id === normalizeId(id)) || null;
    const canCreate = id => { const template = get(id); return Boolean(template?.enabled && template.showInBuilder); };
    const list = surface => {
      if (!['demo', 'builder', 'featured'].includes(surface)) throw new Error('Unknown template surface: ' + surface);
      return all.filter(template => template.enabled && (surface === 'builder' ? template.showInBuilder : template.showInDemo && (surface !== 'featured' || template.featured)));
    };
    return Object.freeze({ all: Object.freeze(all), categories: Object.freeze(source.categories.slice()), communities, get, normalizeId, normalizeCategoryId, normalizeCommunityId, canCreate, list });
  }
  return Object.freeze({ ...createCatalog(config), createCatalog });
});
