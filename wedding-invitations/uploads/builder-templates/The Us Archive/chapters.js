(function () {
  'use strict';
  const story = (key, fallback) => window.ApologyExperience?.copy ? window.ApologyExperience.copy(key, fallback) : fallback;
  function storyText(node, key, fallback) { node.dataset.story = key; node.textContent = story(key, fallback); node.toggleAttribute('data-story-empty', !node.textContent.trim()); }
  const rewrite = document.querySelector('.rewrite-chapter');
  const flowers = document.querySelector('.flower-chapter');
  if (!rewrite && !flowers) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = new URLSearchParams(location.search).has('cardPreview');
  document.body.classList.add('chapters-ready');
  const opening = () => document.documentElement.classList.contains('ap-opening-active') || document.documentElement.classList.contains('ap-opening-pending');
  let active = false;
  let remaining = 6800;
  let timer = 0;
  let timerStarted = 0;
  let onScreen = true;
  const rewriteButton = rewrite?.querySelector('.rewrite-trigger');
  const rewriteStatus = rewrite?.querySelector('.rewrite-status');
  const written = rewrite?.querySelector('.rewrite-after');
  const blocked = () => document.hidden || opening() || !onScreen;

  function measurePen() {
    if (!written) return;
    const lines = written.querySelectorAll('.rewrite-written');
    written.setAttribute('aria-label', Array.from(lines, line => line.textContent.trim()).filter(Boolean).join(' '));
    written.style.setProperty('--rewrite-line-one', `${Math.max(0, lines[0].getBoundingClientRect().width - 12)}px`);
    written.style.setProperty('--rewrite-line-two', `${Math.max(0, lines[1].getBoundingClientRect().width - 12)}px`);
  }
  function completeRewrite() {
    clearTimeout(timer); timer = 0; active = false;
    if (!rewrite) return;
    rewrite.classList.remove('is-rewriting');
    rewrite.classList.add('is-rewritten');
    rewriteButton.setAttribute('aria-expanded', 'true');
    rewriteButton.setAttribute('aria-disabled', 'true');
    rewriteButton.querySelector('[aria-hidden]').textContent = '♡';
    storyText(rewriteButton.querySelector('.story-label'), 'rewriteDoneLabel', 'This is what I mean.');
    storyText(rewriteStatus, 'rewriteDoneStatus', 'I want to understand you. Tumhari feelings. Pehle.');
    written.removeAttribute('aria-hidden');
    rewrite.querySelector('.rewrite-understanding').removeAttribute('aria-hidden');
  }
  function sync() {
    const paused = blocked();
    document.body.classList.toggle('chapters-motion-paused', paused);
    if (!active) return;
    if (paused && timer) {
      remaining = Math.max(0, remaining - (performance.now() - timerStarted));
      clearTimeout(timer); timer = 0;
    } else if (!paused && !timer) {
      timerStarted = performance.now();
      timer = setTimeout(completeRewrite, remaining);
    }
  }
  if (rewrite) {
    written.setAttribute('aria-hidden', 'true');
    rewrite.querySelector('.rewrite-understanding').setAttribute('aria-hidden', 'true');
    rewriteButton.addEventListener('click', () => {
      if (active || rewrite.classList.contains('is-rewritten') || preview) return;
      rewriteButton.setAttribute('aria-disabled', 'true');
      rewriteButton.setAttribute('aria-expanded', 'true');
      if (reduced.matches) { completeRewrite(); return; }
      measurePen(); active = true; remaining = 6800;
      storyText(rewriteStatus, 'rewriteWritingStatus', 'Finding a softer way to say it…');
      rewrite.classList.add('is-rewriting');
      sync();
    });
    if (preview) completeRewrite();
    if ('ResizeObserver' in window) new ResizeObserver(measurePen).observe(written);
    document.fonts?.ready.then(measurePen);
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
      onScreen = entries[0].isIntersecting; sync();
    }, { threshold: 0 }).observe(rewrite);
  }
  if (flowers) {
    const leaves = Array.from(flowers.querySelectorAll('.flower-leaf'));
    const progress = flowers.querySelector('.flower-progress');
    const final = flowers.querySelector('.flower-last-reason');
    const announcement = document.createElement('span');
    announcement.className = 'sr-only';
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    flowers.append(announcement);
    progress.setAttribute('aria-live', 'off');
    const opened = new Set();
    function updateProgress() {
      if (!opened.size) return;
      if (opened.size === leaves.length) storyText(progress, 'flowerProgressDone', 'And one reason in every little thing…');
      else {
        progress.removeAttribute('data-story');
        progress.removeAttribute('data-story-empty');
        progress.textContent = `${opened.size} / ${leaves.length} ${story('flowerProgressCount', 'little reasons, kept close.')}`;
      }
    }
    final.setAttribute('aria-hidden', 'true');
    leaves.forEach((leaf, index) => {
      const button = leaf.querySelector('button');
      const note = leaf.querySelector('.flower-leaf-note');
      note.setAttribute('aria-hidden', 'true');
      button.addEventListener('click', () => {
        if (opened.has(index)) return;
        opened.add(index); leaf.classList.add('is-open');
        button.setAttribute('aria-expanded', 'true');
        button.setAttribute('aria-disabled', 'true');
        button.tabIndex = -1;
        note.removeAttribute('aria-hidden');
        note.tabIndex = -1;
        if (!preview) note.focus({ preventScroll: true });
        const reason = `${note.querySelector('p').textContent} ${note.querySelector('span').innerText.replace(/\s+/g, ' ')}`;
        updateProgress();
        announcement.textContent = `${reason} ${progress.textContent}`;
        if (opened.size === leaves.length) {
          flowers.classList.add('all-leaves-open');
          final.removeAttribute('aria-hidden');
          announcement.textContent = `${reason} ${final.textContent.trim()}`;
        }
      });
      if (preview) button.click();
    });
    document.addEventListener('apology:config', updateProgress);
  }
  document.addEventListener('apology:config', measurePen);
  reduced.addEventListener('change', () => { if (reduced.matches && active) completeRewrite(); });
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('pagehide', () => { clearTimeout(timer); timer = 0; });
  window.addEventListener('pageshow', sync);
  sync();
})();
