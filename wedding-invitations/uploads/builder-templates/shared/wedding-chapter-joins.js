/* Keep the decorative dissolve outside the reading and interaction area. */
(() => {
  'use strict';

  const sceneSelector = document.currentScript?.dataset.eaChapterJoins;
  if (!sceneSelector) return;
  const scenes = [...document.querySelectorAll(sceneSelector)];
  if (scenes.length < 2) return;

  const joins = new Map();
  const body = document.body;
  const layer = document.createElement('div');
  layer.className = 'ea-chapter-join-layer';
  layer.setAttribute('aria-hidden', 'true');
  body.append(layer);
  const content = 'h1,h2,h3,h4,p,blockquote,figcaption,summary,button,a,input,label,select,textarea,.ea-guest-guide-cards,[data-ea-join-protect]';
  let frame;

  function edges(scene, bounds) {
    let before = bounds.height;
    let after = bounds.height;
    const stages = [...scene.children]
      .filter(element => getComputedStyle(element).position === 'sticky')
      .map(element => ({ element, bounds: element.getBoundingClientRect() }));
    for (const node of scene.querySelectorAll(content)) {
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      before = Math.min(before, rect.top - bounds.top);
      after = Math.min(after, bounds.bottom - rect.bottom);
      const stage = stages.find(({ element }) => element.contains(node));
      if (stage) {
        // A pinned stage aligns with its chapter edge at the end of the scroll.
        before = Math.min(before, rect.top - stage.bounds.top);
        after = Math.min(after, stage.bounds.bottom - rect.bottom);
      }
    }
    return { before: Math.max(0, before), after: Math.max(0, after) };
  }

  function refresh() {
    frame = 0;
    if (body.matches('.opening-locked, .waiting, .sealed, .at-the-door, .is-locked')) return;
    const origin = layer.getBoundingClientRect();
    const visible = [...document.querySelectorAll(sceneSelector)]
      .map(scene => ({ scene, bounds: scene.getBoundingClientRect() })).filter(({ bounds }) => bounds.height > 0);
    const safe = visible.map(({ scene, bounds }) => edges(scene, bounds));
    const following = new Set(visible.slice(1).map(({ scene }) => scene));

    for (const [scene, join] of joins) {
      if (following.has(scene)) continue;
      join.remove();
      joins.delete(scene);
    }
    for (let i = 1; i < visible.length; i++) {
      const { scene, bounds } = visible[i];
      const style = getComputedStyle(scene);
      const tone = style.getPropertyValue('--ea-chapter-tone').trim() || style.backgroundColor;
      const guide = scene.matches('.ea-guest-guide:not(.ea-guest-guide--embedded)');
      // The illustrated guide paints its own entrance from the adjoining venue tone.
      const entry = guide ? 0 : Math.max(0, Math.min(64, safe[i].before - 16));
      const exit = guide && visible[i - 1].scene.id === 'venue' ? 0 : Math.max(0, Math.min(84, safe[i - 1].after - 16));
      let join = joins.get(scene);
      if (!join) {
        join = document.createElement('div');
        join.className = 'ea-chapter-join';
        layer.append(join);
        joins.set(scene, join);
      }
      join.hidden = (!entry && !exit) || tone === 'rgba(0, 0, 0, 0)';
      join.style.left = bounds.left - origin.left + 'px';
      join.style.top = bounds.top - origin.top + 'px';
      join.style.width = bounds.width + 'px';
      join.style.setProperty('--ea-join-tone', tone);
      join.style.setProperty('--ea-join-in', entry + 'px');
      join.style.setProperty('--ea-join-out', exit + 'px');
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(refresh);
  }

  const resize = new ResizeObserver(schedule);
  scenes.forEach(scene => resize.observe(scene));
  const observer = new MutationObserver(schedule);
  observer.observe(body, { attributes: true, attributeFilter: ['class'] });
  for (const parent of new Set(scenes.map(scene => scene.parentElement))) observer.observe(parent, { childList: true });
  for (const scene of scenes) observer.observe(scene, {
    subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'open', 'aria-hidden'],
  });
  body.addEventListener('toggle', schedule, true);
  document.fonts?.ready.then(schedule);
  schedule();
})();
