(() => {
  'use strict';

  function initialize() {
    if (document.documentElement.dataset.moonlitStoryReady === 'true') return;
    document.documentElement.dataset.moonlitStoryReady = 'true';

    const all = selector => [...document.querySelectorAll(selector)];
    const scenes = all('[data-story-scene]');
    const portrait = document.querySelector('[data-portrait]');
    const keepsake = document.querySelector('[data-keepsake-portrait]');
    if (portrait?.dataset.paintSrc && keepsake) {
      keepsake.src = portrait.dataset.paintSrc;
      keepsake.alt = portrait.dataset.portraitAlt || keepsake.alt;
    }

    function updateVisibility() {
      document.body.classList.toggle('main-page-hidden', document.hidden);
    }

    updateVisibility();
    document.addEventListener('visibilitychange', updateVisibility);
    window.addEventListener('pagehide', () => document.body.classList.add('main-page-hidden'));
    window.addEventListener('pageshow', updateVisibility);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const visible = entry.isIntersecting && entry.intersectionRatio >= .08;
          entry.target.classList.toggle('is-visible', visible);
          if (visible) entry.target.classList.add('has-entered');
        });
      }, { threshold: [0, .08] });
      scenes.forEach(scene => observer.observe(scene));
    } else {
      // Keep the story readable if reveal observers are unavailable.
      scenes.forEach(scene => scene.classList.add('has-entered'));
    }

    all('[data-memory]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.classList.contains('is-turned')));
      button.dataset.frontLabel = button.getAttribute('aria-label') || 'Turn the photograph over';
    });
    const strip = document.querySelector('[data-memory-strip]');
    if (strip) {
      const cards = [...strip.querySelectorAll('[data-memory]')].filter(card => !card.hidden);
      const navigation = document.querySelector('.memory-navigation');
      const counter = document.querySelector('[data-memory-count]');
      const counterGroup = counter?.parentNode;
      const total = cards.length;
      strip.setAttribute('aria-label', total === 0 ? 'No memories.' : total === 1
        ? 'One memory. Tap the photograph to turn it over.'
        : `${total} memories. Swipe sideways, or tap a photograph to turn it over.`);
      if (navigation) {
        navigation.hidden = total === 0;
        const hand = navigation.querySelector('.swipe-hand');
        if (hand) hand.style.display = total < 2 ? 'none' : '';
        const hint = navigation.querySelector('p');
        if (total === 1 && hint && hint.textContent.replace(/\s+/g, ' ').trim() === 'Swipe a little. Tap a photo.') {
          hint.textContent = 'Tap the photo to turn it over.';
        }
      }
      if (counterGroup) counterGroup.replaceChildren(counter, document.createTextNode(` / ${String(total).padStart(2, '0')}`));
      function showIndex(index) {
        if (counter) counter.textContent = String(index).padStart(2, '0');
        if (counterGroup) counterGroup.setAttribute('aria-label', total ? `Memory ${index} of ${total}` : 'No memories');
      }
      showIndex(total ? 1 : 0);
      function updateCurrent() {
        if (!total) return;
        const bounds = strip.getBoundingClientRect();
        if (!bounds.width) return; // The opening keeps the story hidden initially.
        const center = bounds.left + bounds.width / 2;
        let closest = 0, distance = Infinity;
        cards.forEach((card, index) => {
          const rect = card.getBoundingClientRect();
          const next = Math.abs(rect.left + rect.width / 2 - center);
          if (next < distance) { closest = index; distance = next; }
        });
        showIndex(closest + 1);
      }
      if (total > 1) {
        strip.addEventListener('scroll', updateCurrent, { passive: true });
        window.addEventListener('resize', updateCurrent, { passive: true });
        if ('IntersectionObserver' in window) {
          const cardObserver = new IntersectionObserver(updateCurrent, { root: strip, threshold: [0, .6] });
          cards.forEach(card => cardObserver.observe(card));
        }
        updateCurrent();
      }
    }


  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
