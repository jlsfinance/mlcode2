/* One gentle, truthful count-in as each date detail reaches the guest.
   The actual configured value always remains in the accessible reading layer. */
(() => {
  'use strict';
  window.WovenDateMotion?.destroy?.();
  const preference = window.EverafterKeepsake.motionPreference();
  const opening = document.getElementById('opening');
  const records = new Map(), groups = [], disposers = [];
  let frame = 0, last = null, disposed = false, suspended = false;
  const listen = (target, event, callback, options) => {
    target?.addEventListener(event, callback, options);
    disposers.push(() => target?.removeEventListener(event, callback, options));
  };
  const open = () => !opening || opening.classList.contains('opening-finished') || opening.dataset.openingState === 'finished';
  const available = () => open() && !document.hidden && !suspended && !document.querySelector('dialog[open]');
  const display = (record, value) => String(Math.max(0, Math.floor(value))).padStart(record.pad, '0');
  function paint(record, fraction) {
    const target = Number(record.actual.textContent);
    if (!Number.isFinite(target) || target < 0) return;
    // Smooth deceleration, without a fake slot-machine loop or unrelated digits.
    const eased = 1 - Math.pow(1 - fraction, 2.35);
    const value = target * eased, whole = Math.floor(value), part = value - whole;
    record.current.textContent = display(record, whole);
    record.next.textContent = display(record, Math.min(whole + 1, target));
    record.current.style.transform = `translateY(${-part * 100}%)`;
    record.next.style.transform = `translateY(${(1 - part) * 100}%)`;
    record.visual = value;
  }
  function settle(group) {
    if (group.finished) return;
    group.finished = true;
    group.elapsed = group.duration;
    group.records.forEach(record => {
      record.node.classList.remove('number-is-counting');
      record.overlay.hidden = true;
      record.visual = Number(record.actual.textContent);
    });
  }
  function activeGroups() {
    if (!available() || preference.matches) return [];
    return groups.filter(group => group.started && !group.finished && group.visible);
  }
  function tick(now) {
    frame = 0;
    if (disposed) return;
    const active = activeGroups();
    if (!active.length) { last = null; return; }
    const delta = last === null ? 0 : Math.min(now - last, 64);
    last = now;
    active.forEach(group => {
      group.elapsed = Math.min(group.duration, group.elapsed + delta);
      const p = group.elapsed / group.duration;
      group.records.forEach((record, index) => paint(record, Math.min(1, Math.max(0, (p - index * .035) / (1 - index * .035)))));
      if (p >= 1) settle(group);
    });
    if (activeGroups().length) frame = requestAnimationFrame(tick);
    else last = null;
  }
  function sync() {
    if (disposed) return;
    if (preference.matches) groups.forEach(settle);
    else if (available()) groups.forEach(group => {
      if (!group.started && !group.finished && group.ratio >= .6 && !group.target.closest('[inert], [hidden]')) group.started = true;
    });
    if (activeGroups().length) { if (!frame) { last = null; frame = requestAnimationFrame(tick); } }
    else { cancelAnimationFrame(frame); frame = 0; last = null; }
  }
  function register(target, nodes, duration) {
    if (!target || !nodes.length) return;
    const group = { target, duration, elapsed: 0, started: false, finished: false, visible: false, ratio: 0, records: [] };
    nodes.forEach(node => {
      const value = node.textContent.trim();
      if (!/^\d+$/.test(value)) return;
      const actual = document.createElement('span'); actual.className = 'number-actual'; actual.textContent = value;
      const overlay = document.createElement('span'); overlay.className = 'number-reel'; overlay.setAttribute('aria-hidden', 'true');
      const current = document.createElement('span'), next = document.createElement('span');
      current.className = 'number-reel-current'; next.className = 'number-reel-next'; overlay.append(current, next);
      const record = { node, actual, overlay, current, next, pad: node.id === 'date-day' ? 1 : 2, visual: 0, group };
      records.set(node, record); group.records.push(record);
      node.replaceChildren(actual, overlay); node.classList.add('woven-number', 'number-is-counting');
      paint(record, 0);
    });
    if (group.records.length) groups.push(group);
  }
  register(document.getElementById('date-day'), [document.getElementById('date-day')].filter(Boolean), 2050);
  register(document.querySelector('.garden-countdown'), ['countdown-days', 'countdown-hours', 'countdown-minutes'].map(id => document.getElementById(id)).filter(Boolean), 2250);
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const group = groups.find(item => item.target === entry.target);
      if (group) { group.visible = entry.isIntersecting; group.ratio = entry.intersectionRatio; }
    });
    sync();
  }, { threshold: [0, .01, .6, 1], rootMargin: '0px 0px -18px 0px' }) : null;
  if (observer) groups.forEach(group => observer.observe(group.target)); else groups.forEach(settle);
  const state = new MutationObserver(sync);
  if (opening) state.observe(opening, { attributes: true, attributeFilter: ['class', 'data-opening-state'] });
  state.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open', 'inert', 'hidden'] });
  listen(opening, 'woven:opened', sync);
  listen(document, 'visibilitychange', sync);
  listen(preference, 'change', sync);
  listen(window, 'pagehide', () => { suspended = true; sync(); });
  listen(window, 'pageshow', () => { suspended = false; sync(); });
  window.WovenDateMotion = Object.freeze({
    update(node, value) {
      const record = records.get(node);
      if (!record || disposed) return false;
      record.actual.textContent = value;
      // The live countdown owns the real value. Entrance never replaces it.
      if (!record.group.started && !record.group.finished) paint(record, 0);
      if (record.group.finished) record.visual = Number(value);
      return true;
    },
    getSnapshot: () => groups.map(group => ({ id: group.target.id || 'countdown-values', started: group.started, finished: group.finished,
      elapsed: group.elapsed, duration: group.duration, visible: group.visible,
      values: group.records.map(record => ({ id: record.node.id, actual: record.actual.textContent, visual: record.visual })) })),
    destroy() {
      if (disposed) return;
      disposed = true; cancelAnimationFrame(frame); observer?.disconnect(); state.disconnect(); disposers.forEach(dispose => dispose());
      records.forEach(record => { record.node.textContent = record.actual.textContent; record.node.classList.remove('woven-number', 'number-is-counting'); });
    }
  });
  sync();
})();
