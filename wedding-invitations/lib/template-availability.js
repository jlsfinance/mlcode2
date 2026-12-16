(function (root) {
  'use strict';
  const base = root.TemplateCatalog;
  const listeners = new Set();
  let state = Object.freeze({ loaded: root.EA_UI_PREVIEW === true, pricingReady: root.EA_UI_PREVIEW === true, error: '', revision: 0 });
  // Saved invitations still need their renderer metadata. New design choices
  // (including empty-dashboard suggestions) wait for the first server check.
  root.TemplateCatalog = Object.freeze({
    ...base, pricingReady: state.pricingReady, minimumPricePaise: null,
    ...(!state.loaded && { list: () => [], canCreate: () => false }),
  });
  let sequence = 0, signature = '';
  const validPrice = price => Number.isSafeInteger(price) && price >= 100 && price <= 2000000000;
  function publish(next) {
    state = Object.freeze({ ...state, ...next });
    for (const listener of listeners) listener(state);
    return state;
  }
  function apply(rows, minimum) {
    if (!Array.isArray(rows) || rows.length !== base.all.length) throw new Error('Current designs and prices could not be confirmed. Try again.');
    const values = new Map();
    for (const row of rows) {
      if (!row || typeof row.id !== 'string' || typeof row.enabled !== 'boolean' || !base.all.some(template => template.id === row.id) || values.has(row.id) || !validPrice(row.price_paise) || row.price !== row.price_paise / 100) throw new Error('Current designs and prices could not be confirmed. Try again.');
      values.set(row.id, { enabled: row.enabled, price_paise: row.price_paise });
    }
    const nextSignature = base.all.map(template => template.id + ':' + values.get(template.id).enabled + ':' + values.get(template.id).price_paise).join('|');
    const changed = nextSignature !== signature;
    const catalog = changed
      ? base.createCatalog({ categories: base.categories, communities: base.communities, templates: base.all.map(template => ({ ...template, enabled: template.enabled && values.get(template.id).enabled, price_paise: values.get(template.id).price_paise, price: values.get(template.id).price_paise / 100 })) })
      : root.TemplateCatalog;
    // The build owns template identities, paths and composition. The server
    // supplies reviewed prices and can only narrow release availability.
    root.TemplateCatalog = Object.freeze({ ...catalog, createCatalog: base.createCatalog, pricingReady: true, minimumPricePaise: validPrice(minimum) ? minimum : null });
    signature = nextSignature;
    return publish({ loaded: true, pricingReady: true, error: '', revision: state.revision + Number(changed) });
  }
  async function refresh() {
    if (root.EA_UI_PREVIEW === true) return publish({ loaded: true, pricingReady: true, error: '' });
    const current = ++sequence;
    try {
      const result = await root.EA.templateAvailability();
      if (current !== sequence) return state;
      return apply(result?.templates, result?.minimum_price_paise);
    } catch (error) {
      if (current !== sequence) return state;
      root.TemplateCatalog = Object.freeze({ ...root.TemplateCatalog, pricingReady: false, minimumPricePaise: null });
      return publish({ pricingReady: false, error: error.message || 'Current designs and prices could not be checked. Try again.' });
    }
  }
  root.EA_TEMPLATE_AVAILABILITY = Object.freeze({
    getSnapshot: () => state,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    refresh,
  });
})(window);
