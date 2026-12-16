globalThis.EA_ROUTE_HOSTS = Object.freeze(["everafter.makebiodata.shop"]);
/* Public product settings. Secrets belong in the server environment. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(root);
  else {
    root.EA_APP = factory(root);
    root.API_BASE = root.EA_APP.apiBase;
    // A guest renderer uses srcdoc with a base URL for its artwork. Hash links
    // scroll within that document instead of navigating away from its content.
    if (root.EA_PUBLIC_PROJECT && root.document) root.document.addEventListener('click', event => {
      const anchor = event.target?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute('href').slice(1);
      const target = root.document.getElementById(id);
      if (target) { event.preventDefault(); target.scrollIntoView({behavior:root.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';
  const mountPath = '/wedding-invitations';
  const publicOrigin = 'https://makebiodata.shop';
  const invitationOrigin = 'https://everafter.makebiodata.shop';
  const rootHosts = Array.isArray(root.EA_ROUTE_HOSTS) ? root.EA_ROUTE_HOSTS : ['everafter.makebiodata.shop'];
  const basePath = rootHosts.includes(root.location?.hostname) ? '' : mountPath;
  const external = value => /^(?:https?:|data:|blob:|\/\/|#)/i.test(value);
  const mountedPath = value => {
    const route = String(value || '/');
    if (external(route)) return route;
    if (route === mountPath || route.startsWith(mountPath + '/') || route.startsWith(mountPath + '?')) return route;
    return mountPath + (route.startsWith('/') ? route : '/' + route);
  };
  const path = value => {
    const route = String(value || '/');
    if (external(route)) return route;
    const absolute = route.startsWith('/') ? route : '/' + route;
    // Only application pages move to the domain root. Existing renderer,
    // uploaded-media and API URLs keep their physical namespace on every host.
    const page = /^\/(?:$|[?#]|(?:templates|video-samples|reviews|how-it-works|builder|dashboard|admin|p)(?:[/?#]|$))/.test(absolute);
    return page ? basePath + absolute : mountedPath(absolute);
  };
  // A studio name is both a possible DNS label and a first-level guest route.
  // This source also drives the provider API and the Next route matcher.
  const reservedStudioNames = ['admin', 'api', 'auth', 'builder', 'dashboard', 'p', 'templates', 'uploads', 'wedding-invitations',
    'www', 'mail', 'webmail', 'smtp', 'imap', 'pop', 'ftp', 'ns1', 'ns2', 'autodiscover', 'localhost'];
  const studioNamePattern = '(?!(?:' + reservedStudioNames.join('|') + ')(?:/|$)|xn--)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?';
  const studioNameRegex = new RegExp('^' + studioNamePattern + '$');
  const validStudioName = name => typeof name === 'string' && studioNameRegex.test(name);
  function parseIndividualAddress(value) {
    if (typeof value !== 'string') return null;
    const input = value.trim().replace(/^https?:\/\//i, '');
    const parts = /^([^/]+)(?:\/([^/]+))?\/?$/.exec(input);
    if (!parts || /[\s:@*#?%\\\[\]\x00-\x1f\x7f]/.test(parts[1])) return null;
    const name = parts[2] || '';
    if (name && !validStudioName(name)) return null;
    try {
      const hostname = new URL('https://' + parts[1]).hostname.replace(/\.$/, '');
      if (hostname.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*$/.test(hostname)) return null;
      return {hostname, name};
    } catch { return null; }
  }
  function individualLink(value, domain) {
    const address = parseIndividualAddress(value);
    if (!address) return null;
    if (address.hostname === domain) return {format:address.name ? 'individual_path' : 'root', name:address.name};
    if (address.name || !address.hostname.endsWith('.' + domain)) return null;
    const label = address.hostname.slice(0,-domain.length-1);
    return validStudioName(label) ? {format:'individual_subdomain',name:label} : null;
  }
  const publicUrl = (value, shareDomain, shareFormat, shareName) => {
    let route = String(value || '/');
    if (external(route)) return route;
    if (route === mountPath || route.startsWith(mountPath + '/') || route.startsWith(mountPath + '?')) route = route.slice(mountPath.length) || '/';
    if (!route.startsWith('/')) route = '/' + route;
    if (/^\/p\/[^/?#]+(?:[?#]|$)/.test(route) && typeof shareDomain === 'string' && shareDomain.length <= 253 &&
        /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*$/i.test(shareDomain)) {
      const host = shareDomain.toLowerCase();
      if (!shareFormat) return 'https://' + host + route;
      const suffix = route.match(/[?#].*$/)?.[0] || '';
      if (shareFormat === 'root' && !shareName) return 'https://' + host + (suffix ? '/' + suffix : '');
      if (!validStudioName(shareName)) return '';
      if (['path','individual_path'].includes(shareFormat)) return 'https://' + host + '/' + shareName + suffix;
      if (['subdomain','individual_subdomain'].includes(shareFormat) && shareName.length + host.length + 1 <= 253) return 'https://' + shareName + '.' + host + (suffix ? '/' + suffix : '');
      return '';
    }
    const origin = root.location?.origin || invitationOrigin;
    const production = [publicOrigin, 'https://www.makebiodata.shop', invitationOrigin].includes(origin);
    return production ? invitationOrigin + route : origin + path(route);
  };
  // Only reviewed, bundled storefront artwork is versioned by the build.
  // Route, account and uploaded-media URLs retain their original semantics.
  const asset = value => {
    const route = mountedPath(value);
    return root.EA_STOREFRONT_ASSETS?.resolve?.(route) || route;
  };
  // Build-time namespacing cannot update portable paths in persisted projects.
  // Resolve only bundled media in a renderer copy, including reopened previews.
  function mediaUrl(value, templateUrl = root.document?.baseURI || root.location?.href) {
    if (typeof value !== 'string' || !/^(?:\/(?!\/)|https?:\/\/)/i.test(value) || /[\\\u0000-\u001f\u007f]/.test(value)) return value;
    try {
      const base = new URL(templateUrl), url = new URL(value, base);
      const marker = base.pathname.search(/\/uploads\//);
      const prefix = marker > 0 ? base.pathname.slice(0, marker) : '';
      if (!prefix || url.username || url.password) return value;
      // Old published projects may contain absolute parent-domain artwork.
      // Move only bundled template media to the new renderer's origin; customer
      // uploads, storage URLs, API media and unrelated external links stay exact.
      const legacyOrigin = [publicOrigin, 'https://www.makebiodata.shop', invitationOrigin].includes(url.origin);
      const bundledPath = url.pathname.replace(/^\/wedding-invitations(?=\/uploads\/)/, '');
      if (prefix === mountPath && (rootHosts.includes(base.hostname) || root.EA_PUBLIC_PROJECT) && legacyOrigin && url.origin !== base.origin && /^\/uploads\/(?:builder-templates|demo-templates|apology-assets)\//.test(bundledPath)) {
        return base.origin + mountPath + bundledPath + url.search + url.hash;
      }
      if (url.origin !== base.origin || !/^\/uploads\/(?:builder-templates|demo-templates|apology-assets)\//.test(url.pathname)) return value;
      url.pathname = prefix + url.pathname;
      return /^https?:\/\//i.test(value) ? url.href : url.pathname + url.search + url.hash;
    } catch (_) { return value; }
  }
  function resolveMediaConfig(config, templateUrl) {
    const mediaKeys = new Set(['src', 'image', 'photo', 'img', 'poster', 'video', 'audio', 'groomLaptop', 'groomPortrait', 'bridePortrait']);
    function copy(value, key = '', parent = '', depth = 0) {
      if (depth > 30) return null;
      if (typeof value === 'string') {
        const responsiveMedia = ['desktop', 'mobile'].includes(key) && ['hero', 'opening'].includes(parent);
        return mediaKeys.has(key) || key === 'photos' || responsiveMedia ? mediaUrl(value, templateUrl) : value;
      }
      if (Array.isArray(value)) return value.map(item => copy(item, key, parent, depth + 1));
      if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value)
        .filter(([name]) => !['__proto__', 'constructor', 'prototype'].includes(name))
        .map(([name, item]) => [name, copy(item, name, key, depth + 1)]));
      return value;
    }
    return copy(config);
  }
  return Object.freeze({
    name: 'Everafter', brand: 'Everafter by Makebiodata.shop',
    basePath, mountPath, apiBase: mountPath, path, asset, publicUrl, mediaUrl, resolveMediaConfig, studioNamePattern, validStudioName, parseIndividualAddress, individualLink,
    publicOrigin, parentOrigin: publicOrigin, invitationOrigin,
    brandMark: asset('/wedding-invitations/uploads/builder-templates/shared/everafter-mark.png'),
    brandEmblem: asset('/wedding-invitations/uploads/builder-templates/shared/everafter-messenger.png'),
    brandUrl: invitationOrigin,
    brandDomain: 'everafter.makebiodata.shop',
    maxImageBytes: 2500000, maxImageDimension: 1600
  });
});
