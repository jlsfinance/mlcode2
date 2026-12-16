/* A living embroidered garden. Reading layers stay still; only small physical
   details in the margins perform. This enhancement has no library dependency. */
(() => {
  'use strict';
  window.WovenLivingGarden?.destroy?.();
  const preference = window.EverafterKeepsake.motionPreference();
  const opening = document.getElementById('opening');
  const script = document.currentScript;
  const jasmine = script?.dataset.jasmineAsset || 'assets/album-botanical.webp';
  const fallback = 'assets/album-botanical.webp';
  const disposers = [], extras = [], records = [];
  let disposed = false, suspended = false;
  const listen = (node, event, handler, options) => {
    node?.addEventListener(event, handler, options);
    disposers.push(() => node?.removeEventListener(event, handler, options));
  };
  const image = className => {
    const node = document.createElement('img');
    node.className = className; node.alt = ''; node.src = jasmine;
    node.width = 600; node.height = 900; node.decoding = 'async'; node.loading = 'lazy';
    node.addEventListener('error', () => {
      if (node.getAttribute('src') !== fallback) node.src = fallback;
      else node.hidden = true;
    });
    return node;
  };
  function sprig(side, position, shadow = false) {
    const branch = document.createElement('div');
    branch.className = `living-sprig living-sprig--${side} living-sprig--${position}${shadow ? ' living-sprig--shadow' : ''}`;
    const stem = image('living-sprig-stem');
    const tip = image('living-sprig-tip living-loop');
    branch.append(stem, tip); return branch;
  }
  function butterfly(side, index) {
    const node = document.createElement('div');
    node.className = `living-butterfly living-butterfly--${side} living-loop`;
    node.style.setProperty('--flight-duration', `${17 + index % 3 * 2}s`);
    node.style.setProperty('--flight-delay', `${-5 - index % 4 * 2.2}s`);
    node.innerHTML = `<svg viewBox="0 0 60 52" fill="none"><g class="living-wing living-wing--left living-loop"><path d="M30 28C7 29 5 7 14 8C26 10 29 20 30 28Z" fill="#e5d6c0" stroke="#aa966d"/><path d="M30 28C10 24 10 44 18 44C26 44 29 35 30 28Z" fill="#e7dcc9" stroke="#b4a078"/><path d="m28 26-12-13m10 17-10 9" stroke="#fdf7e8" stroke-width="1.8" stroke-dasharray="2 2"/></g><g class="living-wing living-wing--right living-loop"><path d="M30 28C53 29 55 7 46 8C34 10 31 20 30 28Z" fill="#dddabf" stroke="#9ba17b"/><path d="M30 28C50 24 50 44 42 44C34 44 31 35 30 28Z" fill="#e3dfc9" stroke="#a9aa83"/><path d="m32 26 12-13M34 30l10 9" stroke="#fdf8e9" stroke-width="1.8" stroke-dasharray="2 2"/></g><path d="M30 22v15m0-14-4-6m4 6 4-6" stroke="#8e8a67" stroke-width="1.5" stroke-linecap="round"/></svg>`;
    return node;
  }
  function thread(side) {
    const node = document.createElement('div');
    node.className = `living-thread living-thread--${side}`;
    node.innerHTML = `<svg viewBox="0 0 46 290" fill="none"><path d="M27 5C7 75 43 117 24 174S21 248 29 284" stroke="#b9a480" stroke-opacity=".3" stroke-width=".6"/><path class="living-thread-light living-loop" d="M27 5C7 75 43 117 24 174S21 248 29 284" pathLength="100" stroke="#c8ad71" stroke-width=".85" stroke-dasharray="6 94"/><circle cx="27" cy="5" r="1.6" fill="#c4b08a" fill-opacity=".5"/><circle cx="29" cy="284" r="1.6" fill="#c4b08a" fill-opacity=".5"/></svg>`;
    return node;
  }
  const choices = {
    welcome: {sprigs: [['left', 'upper'], ['right', 'lower']], butterfly: 'right'},
    countdown: {sprigs: [['right', 'upper']]},
    celebration: {sprigs: [['left', 'lower']], thread: 'right'},
    timeline: {sprigs: [['right', 'lower']], thread: 'left'},
    'our-story': {sprigs: [['left', 'upper']]},
    'guest-guide': {sprigs: [['right', 'upper']], thread: 'left'},
    'morning-after': {sprigs: [['left', 'lower']]},
    rsvp: {sprigs: [['right', 'lower']], butterfly: 'left'}
  };
  [...document.querySelectorAll('[data-garden-scene]')].forEach((scene, index) => {
    const settings = choices[scene.id] || {thread: 'right'};
    const field = document.createElement('div');
    field.className = 'living-garden-field'; field.setAttribute('aria-hidden', 'true');
    const light = document.createElement('div');
    light.className = 'living-daylight living-loop'; field.append(light);
    settings.sprigs?.forEach(([side, position]) => {
      const edge = document.createElement('div');
      edge.className = `living-sprig-window living-sprig-window--${side}`;
      edge.append(sprig(side, position)); field.append(edge);
    });
    if (settings.thread) field.append(thread(settings.thread));
    if (settings.butterfly) field.append(butterfly(settings.butterfly, index));
    scene.append(field); scene.classList.add('living-garden-chapter');
    const record = {scene, field, visible: false, running: false};
    records.push(record);
  });
  // A separate second plume belongs to the illustrated cup, not the page itself.
  const tea = document.querySelector('.tea-keepsake');
  if (tea) {
    const steam = document.createElement('span');
    steam.className = 'living-tea-steam living-loop'; steam.setAttribute('aria-hidden', 'true');
    tea.append(steam); extras.push(steam);
  }
  // Quiet botanical stationery in the wide desktop margins. The centered
  // invitation remains exactly the same width and keeps all interaction targets.
  const desktop = document.createElement('aside');
  desktop.className = 'living-desktop-garden'; desktop.setAttribute('aria-hidden', 'true');
  desktop.append(sprig('left', 'lower', true), sprig('right', 'upper', true));
  document.body.append(desktop);
  const open = () => !opening || opening.classList.contains('opening-finished') || opening.dataset.openingState === 'finished';
  const available = () => !disposed && !suspended && open() && !document.hidden && !preference.matches && !document.querySelector('dialog[open]');
  function sync() {
    if (disposed) return;
    const allowed = available();
    records.forEach(record => {
      record.running = Boolean(allowed && record.visible && !record.scene.closest('[inert], [hidden]'));
      record.scene.classList.toggle('living-garden-running', record.running);
    });
    desktop.classList.toggle('living-garden-running', allowed);
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const record = records.find(item => item.scene === entry.target);
      if (record) record.visible = entry.isIntersecting && entry.intersectionRect.height > 1;
    }); sync();
  }, {threshold: [0, .01]}) : null;
  if (observer) records.forEach(record => observer.observe(record.scene));
  else records.forEach(record => { record.visible = false; }); // Static fallback keeps all art readable.
  const state = new MutationObserver(sync);
  if (opening) state.observe(opening, {attributes: true, attributeFilter: ['class', 'data-opening-state']});
  state.observe(document.body, {subtree: true, attributes: true, attributeFilter: ['open', 'inert', 'hidden']});
  listen(opening, 'woven:opened', sync);
  listen(document, 'visibilitychange', sync);
  listen(preference, 'change', sync);
  listen(window, 'pagehide', () => { suspended = true; sync(); });
  listen(window, 'pageshow', () => { suspended = false; sync(); });
  sync();
  window.WovenLivingGarden = Object.freeze({
    getSnapshot: () => ({jasmine, reducedMotion: preference.matches, hidden: document.hidden,
      chapters: records.map(record => ({id: record.scene.id || 'closing', visible: record.visible, running: record.running,
        loops: record.scene.querySelectorAll('.living-loop').length}))}),
    destroy() {
      if (disposed) return;
      disposed = true; observer?.disconnect(); state.disconnect(); disposers.forEach(fn => fn());
      records.forEach(record => { record.field.remove(); record.scene.classList.remove('living-garden-chapter', 'living-garden-running'); });
      extras.forEach(node => node.remove()); desktop.remove();
    }
  });
})();
