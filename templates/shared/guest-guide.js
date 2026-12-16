(() => {
  'use strict';

  function compactCard(card) {
    const heading = card.querySelector('h3, h4');
    if ((heading?.textContent.trim().length || 0) > 36) return false;
    return [...card.querySelectorAll('p:not([hidden])')].every(node => node.textContent.trim().length <= 135);
  }

  function sync(section, venue) {
    const location = section.querySelector('[data-ea-guest-venue]');
    if (location) {
      const lines = [venue?.name, venue?.address || venue?.city].map(value => value?.trim()).filter(Boolean);
      location.textContent = [...new Set(lines)].join('\n');
      location.hidden = lines.length === 0;
    }
    const cards = [...section.querySelectorAll('[data-ea-guest-card], [data-ea-guest-note]')];
    for (const card of cards) {
      if (card.hasAttribute('data-ea-guest-note')) continue;
      const hasNotes = [...card.querySelectorAll('[data-ea-guest-content]')]
        .some(content => !content.hidden && content.textContent.trim());
      card.hidden = !hasNotes;
    }
    const visible = cards.filter(card => !card.hidden);
    if (section.dataset.guideLayout === 'grid') {
      section.toggleAttribute('data-guide-compact', visible.length === 4 && visible.every(compactCard));
    }
    return visible.length > 0;
  }

  window.EAGuestGuide = Object.freeze({ sync });
})();
