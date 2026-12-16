/* A deliberate tap stamps a little someday. All motion is finite and settles
   when its own postcard leaves view; no scroll listeners or animation clock. */
(() => {
  'use strict';
  if (window.LightPersonalization.isCardPreview) return;
  const scene = document.querySelector('[data-am-scene="plans"]');
  if (!scene) return;
  const reduced = window.LightPersonalization.motionPreference();
  const dialog = document.querySelector('[data-am-memory-dialog]');
  const records = new Map();
  let pageHidden = false, selected = null, selections = 0;

  function stampArt(id) {
    return `<svg viewBox="0 0 76 128" aria-hidden="true" focusable="false"><defs><linearGradient id="ps-wood-${id}" x2="1"><stop stop-color="#6d3e24"/><stop offset=".3" stop-color="#bd8d58"/><stop offset=".53" stop-color="#e0b47a"/><stop offset=".72" stop-color="#af7847"/><stop offset="1" stop-color="#694127"/></linearGradient><linearGradient id="ps-brass-${id}" x2="1"><stop stop-color="#8b663c"/><stop offset=".4" stop-color="#eed59c"/><stop offset=".7" stop-color="#c0a16a"/><stop offset="1" stop-color="#7c5e37"/></linearGradient></defs><ellipse cx="38" cy="111" rx="32" ry="9" fill="#8f67444a"/><path d="M23 35C13 22 15 6 38 5S64 23 53 35C45 46 43 66 46 77H30C33 64 32 45 23 35Z" fill="url(#ps-wood-${id})" stroke="#704a2e" stroke-width="1.2"/><path d="M26 14C29 10 35 9 39 9M28 41C35 51 36 65 35 71" fill="none" stroke="#f9d39a" stroke-width="2" opacity=".35"/><ellipse cx="38" cy="77" rx="12" ry="4" fill="#6e492e"/><path d="M27 76H49L50 96H26Z" fill="url(#ps-brass-${id})" stroke="#8f7045"/><path d="M13 94Q38 85 63 94L66 107Q38 120 10 107Z" fill="url(#ps-brass-${id})" stroke="#85643c"/><path d="M11 104Q38 114 65 104V110Q38 123 11 110Z" fill="#754d3a"/><ellipse cx="38" cy="95" rx="25" ry="7" fill="#d4b67e"/><path d="M38 104C25 98 27 91 33 93L38 97 43 93C51 90 53 98 38 104Z" fill="none" stroke="#7d5b39" stroke-width="1.2"/></svg>`;
  }

  scene.querySelectorAll('[data-am-plan]').forEach(entry => {
    const key = entry.dataset.amPlan;
    const button = entry.querySelector('[data-am-wish]');
    const tool = document.createElement('span');
    tool.className = 'ps-heart-stamp';
    tool.setAttribute('aria-hidden', 'true');
    tool.innerHTML = stampArt(key);
    button.append(tool);
    const dust = document.createElement('span');
    dust.className = 'ps-stamp-dust';
    dust.setAttribute('aria-hidden', 'true');
    for (let index = 0; index < 5; index++) {
      const spark = document.createElement('i');
      spark.className = index % 2 ? 'ps-spark ps-spark-heart' : 'ps-spark';
      dust.append(spark);
    }
    button.append(dust);
    records.set(key, {
      key, entry, button, tool, dust,
      print: entry.querySelector('.am-plan-print'),
      kept: entry.querySelector('.am-plan-kept'),
      response: entry.querySelector('[data-am-plan-response]'),
      visible: !('IntersectionObserver' in window),
      animations: new Set(), generation: 0, phase: 'idle'
    });
  });
  scene.dataset.plansStory = 'true';

  function settle(record) {
    record.generation++;
    record.animations.forEach(animation => animation.cancel());
    record.animations.clear();
    record.phase = 'idle';
    record.entry.dataset.planStamping = 'false';
  }
  function settleAll() { records.forEach(settle); }
  function animate(record, element, frames, options) {
    const animation = element.animate(frames, { fill: 'both', ...options });
    record.animations.add(animation);
    // Keep completed fill effects until the whole sequence settles, then cancel
    // them together so each tap leaves no retained WAAPI animation objects.
    return animation.finished.catch(() => {});
  }
  function canAnimate(record) {
    return record.visible && !document.hidden && !pageHidden && !reduced.matches && !dialog?.open && typeof record.tool.animate === 'function';
  }
  function select(button) {
    const record = records.get(button.dataset.amWish);
    if (!record) return;
    settleAll();
    selected = record.key;
    selections++;
    if (!canAnimate(record)) return;
    const generation = record.generation;
    record.phase = 'stamping';
    record.entry.dataset.planStamping = 'true';
    const pending = [];
    pending.push(animate(record, record.print, [
      { transform: 'translate(0,0) rotate(0deg)' },
      { transform: 'translate(0,-9px) rotate(-1.2deg)', offset: .33 },
      { transform: 'translate(0,2px) rotate(.35deg)', offset: .66 },
      { transform: 'translate(0,0) rotate(0deg)' }
    ], { duration: 1450, easing: 'cubic-bezier(.22,.7,.3,1)' }));
    pending.push(animate(record, record.tool, [
      { transform: 'translate(126px,-23px) rotate(29deg) scale(1.06)', opacity: 0 },
      { transform: 'translate(39px,-22px) rotate(7deg) scale(1.06)', opacity: 1, offset: .28 },
      { transform: 'translate(0,0) rotate(-7deg) scale(.97)', opacity: 1, offset: .48 },
      { transform: 'translate(0,3px) rotate(-7deg) scale(.94)', opacity: 1, offset: .55 },
      { transform: 'translate(0,-8px) rotate(-7deg) scale(1)', opacity: 1, offset: .65 },
      { transform: 'translate(68px,-49px) rotate(21deg) scale(1.05)', opacity: 0 }
    // These offsets line the physical press up with the 900ms ink reveal.
    // Easing the whole track would make the stamp leave before its mark lands.
    ], { duration: 1850, easing: 'linear' }));
    pending.push(animate(record, record.kept, [
      { opacity: 0, transform: 'rotate(-4deg) scale(.86)' },
      { opacity: 1, transform: 'rotate(-4deg) scale(1.035)', offset: .6 },
      { opacity: 1, transform: 'rotate(-4deg) scale(1)' }
    ], { delay: 900, duration: 440, easing: 'ease-out' }));
    if (record.response) pending.push(animate(record, record.response, [
      { opacity: 0, transform: 'translateY(12px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { delay: 1050, duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }));
    const directions = [[-27, -18], [19, -27], [37, -8], [-15, 18], [25, 14]];
    Array.from(record.dust.children).forEach((spark, index) => {
      const [x, y] = directions[index];
      pending.push(animate(record, spark, [
        { opacity: 0, transform: 'translate(0,0) rotate(0deg) scale(.25)' },
        { opacity: .9, transform: `translate(${x * .3}px,${y * .3}px) rotate(18deg) scale(1)`, offset: .2 },
        { opacity: 0, transform: `translate(${x}px,${y}px) rotate(50deg) scale(.4)` }
      ], { delay: 970 + index * 35, duration: 810, easing: 'ease-out' }));
    });
    Promise.all(pending).then(() => {
      if (record.generation === generation) settle(record);
    });
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        const record = records.get(target.dataset.amPlan);
        record.visible = isIntersecting;
        if (!isIntersecting) settle(record);
      });
    }, { threshold: .02 });
    records.forEach(record => observer.observe(record.entry));
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) settleAll(); });
  window.addEventListener('pagehide', () => { pageHidden = true; settleAll(); });
  window.addEventListener('pageshow', () => { pageHidden = false; });
  if (reduced.addEventListener) reduced.addEventListener('change', () => { if (reduced.matches) settleAll(); });
  else reduced.addListener(() => { if (reduced.matches) settleAll(); });
  if (dialog) new MutationObserver(() => { if (dialog.open) settleAll(); }).observe(dialog, { attributes: true, attributeFilter: ['open'] });

  window.PlansStory = {
    select,
    reset() { settleAll(); selected = null; selections = 0; },
    getSnapshot() {
      return {
        selected, selections, reducedMotion: reduced.matches,
        activeAnimations: Array.from(records.values()).reduce((total, record) => total + record.animations.size, 0),
        framePending: false,
        cards: Array.from(records.values(), record => ({ key: record.key, visible: record.visible, phase: record.phase, animations: record.animations.size }))
      };
    }
  };
})();
