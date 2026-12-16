/* A folded photo keepsake. One gentle gesture unfolds the memories into a wish. */
(function () {
  'use strict';
  const story = (key, fallback) => window.ApologyExperience?.copy ? window.ApologyExperience.copy(key, fallback) : fallback;
  const section = document.querySelector('.reunion-section');
  if (!section) return;
  const strip = section.querySelector('.keepsake-strip');
  const panels = Array.from(section.querySelectorAll('[data-reunion-panel]'));
  const pull = section.querySelector('.keepsake-pull');
  const hint = section.querySelector('.reunion-hint');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = new URLSearchParams(location.search).has('cardPreview');
  const duration = 2800;
  let opened = false, opening = false, visible = false, raf = 0, prior = 0, elapsed = 0;
  let geometry = null, gesture = null, suppression = 0;
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const smooth = value => { const x = clamp(value); return x * x * (3 - 2 * x); };
  const blocked = () => document.hidden || document.documentElement.classList.contains('ap-opening-active') || document.documentElement.classList.contains('ap-opening-pending');
  if (preview) { pull.hidden = true; return; }
  section.classList.add('reunion-ready');
  panels.forEach((panel, index) => {
    panel.style.setProperty('--panel-index', index);
    if (index) { panel.setAttribute('aria-hidden', 'true'); panel.inert = true; }
  });

  function measure() {
    section.classList.toggle('has-long-keepsake', panels.some(panel => (panel.querySelector('figcaption')?.textContent || '').length > 180));
    const mobile = innerWidth < 850;
    const width = strip.clientWidth;
    const panelWidth = mobile ? width - 16 : Math.min(340, Math.max(270, width * .28));
    const openedWidth = mobile ? width - 16 : width / panels.length;
    const currentWidths = panels.map(panel => panel.style.width);
    panels.forEach(panel => { panel.style.width = `${panelWidth}px`; });
    const closedHeights = panels.map(panel => panel.offsetHeight);
    panels.forEach(panel => { panel.style.width = `${openedWidth}px`; });
    const openHeights = panels.map(panel => panel.offsetHeight);
    panels.forEach((panel, index) => { panel.style.width = currentWidths[index]; });
    const totalHeight = mobile ? openHeights.reduce((sum, value) => sum + value - 1, 0) + 14 : Math.max(...openHeights) + 20;
    geometry = { mobile, width, panelWidth, openedWidth, closedHeight: Math.max(...closedHeights) + 16, totalHeight, openHeights };
    reserveSpace();
    render(opened ? 1 : elapsed / duration);
  }

  function reserveSpace() {
    if (!geometry) return;
    // Allocate the unfolded paper once, at the recipient's gesture. Animating
    // normal-flow height for 2.8 seconds keeps pushing the following section
    // away while they scroll, which feels like the page is fighting their hand.
    const height = opening || opened ? Math.max(geometry.closedHeight, geometry.totalHeight) : geometry.closedHeight;
    strip.style.height = `${height}px`;
  }

  function render(value) {
    if (!geometry) return;
    const g = geometry, global = smooth(value);
    let accumulated = 0;
    panels.forEach((panel, index) => {
      const local = index === 0 ? global : smooth((value - (index - 1) * .15) / (.7 - index * .04));
      const closedX = (g.width - g.panelWidth) / 2 + index * 3;
      const closedY = index * -3;
      const targetX = g.mobile ? (index % 2 ? 11 : 5) : index * g.openedWidth;
      const targetY = g.mobile ? accumulated : (index % 2 ? 4 : 0);
      const width = g.panelWidth + (g.openedWidth - g.panelWidth) * global;
      const openingBend = Math.sin(local * Math.PI) * (g.mobile ? 35 : 12) * (index % 2 ? -1 : 1);
      panel.style.width = `${width}px`;
      panel.style.setProperty('--panel-x', `${closedX + (targetX - closedX) * local}px`);
      panel.style.setProperty('--panel-y', `${closedY + (targetY - closedY) * local}px`);
      panel.style.setProperty('--panel-tilt', `${section.classList.contains('has-long-keepsake') ? 0 : (-3 + index * 2.3) * (1 - local) + (index % 2 ? .65 : -.65) * local}deg`);
      panel.style.setProperty('--panel-fold', `${openingBend}deg`);
      panel.style.setProperty('--panel-light', `${1 - Math.abs(openingBend) / 300}`);
      accumulated += g.openHeights[index] - 1;
    });
    pull.style.setProperty('--pull-x', `${(g.width + g.panelWidth) / 2 - 70}px`);
    pull.style.setProperty('--pull-y', `${g.closedHeight - 93}px`);
  }

  function finish() {
    opening = false; opened = true; elapsed = duration;
    section.classList.remove('is-unfolding');
    section.classList.add('is-unfolded');
    section.dataset.keepsakeState = 'open';
    panels.forEach(panel => { panel.removeAttribute('aria-hidden'); panel.inert = false; });
    pull.setAttribute('aria-expanded', 'true');
    pull.setAttribute('aria-label', 'Our photograph keepsake is unfolded');
    pull.setAttribute('aria-disabled', 'true');
    if (document.activeElement === pull) {
      const title = section.querySelector('h2');
      title.setAttribute('tabindex', '-1');
      title.focus({ preventScroll: true });
    }
    pull.disabled = true;
    if (hint) { hint.dataset.story = 'keepsakeOpenedHint'; hint.textContent = story('keepsakeOpenedHint', 'Three memories. And room for one more.'); hint.toggleAttribute('data-story-empty', !hint.textContent.trim()); }
    render(1);
  }
  function frame(time) {
    raf = 0;
    if (!opening || blocked() || !visible) { prior = 0; return; }
    if (prior) elapsed += Math.min(time - prior, 64);
    prior = time;
    render(elapsed / duration);
    if (elapsed >= duration) finish();
    else raf = requestAnimationFrame(frame);
  }
  function sync() {
    if (blocked() || !visible) { cancelAnimationFrame(raf); raf = 0; prior = 0; }
    else if (opening && !raf) raf = requestAnimationFrame(frame);
  }
  function unfold() {
    if (opened || opening || blocked()) return;
    opening = true;
    reserveSpace();
    section.classList.add('is-unfolding');
    section.dataset.keepsakeState = 'unfolding';
    pull.setAttribute('aria-expanded', 'true');
    if (reduce.matches) finish();
    else sync();
  }
  pull.addEventListener('click', () => { if (performance.now() > suppression) unfold(); });
  pull.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || opened || opening) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  pull.addEventListener('pointermove', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const x = event.clientX - gesture.x, y = event.clientY - gesture.y;
    // A horizontal pull is deliberate. Vertical swipes remain normal page scrolling.
    if (Math.abs(x) > 22 && Math.abs(x) > Math.abs(y) * 1.2) {
      if (event.cancelable) event.preventDefault();
      suppression = performance.now() + 450;
      gesture = null; unfold();
    }
  }, { passive: false });
  pull.addEventListener('pointerup', () => { gesture = null; });
  pull.addEventListener('pointercancel', () => { gesture = null; });
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    section.classList.toggle('is-in-view', visible);
    sync();
  }, { threshold: 0 });
  observer.observe(section);
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { cancelAnimationFrame(raf); raf = 0; prior = 0; });
  window.addEventListener('pageshow', sync);
  reduce.addEventListener('change', () => { if (reduce.matches && opening) { cancelAnimationFrame(raf); raf = 0; finish(); } });
  let resizeFrame = 0;
  const remeasure = () => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(measure); };
  // Mobile browser chrome changes the viewport height while scrolling. The
  // photo strip depends on width, so leave its geometry alone for those events.
  let measuredWidth = strip.clientWidth;
  const widthResize = () => {
    const next = strip.clientWidth;
    if (Math.abs(next - measuredWidth) < .5) return;
    measuredWidth = next;
    remeasure();
  };
  window.addEventListener('resize', widthResize, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(widthResize).observe(strip);
  panels.forEach(panel => {
    const caption = panel.querySelector('figcaption');
    if (caption) new MutationObserver(remeasure).observe(caption, { childList: true, subtree: true, characterData: true });
  });
  document.fonts?.ready.then(remeasure);
  document.addEventListener('apology:config', remeasure);
  section.dataset.keepsakeState = 'folded';
  measure();
})();
