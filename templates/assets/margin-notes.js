(function () {
  'use strict';

  // Quiet marks in the margins of the album. These are intentionally static:
  // no scrolling work, drawing animation, or changes to the sticky scene hosts.
  const hosts = [
    '.developing-sticky',
    '#the-words',
    '#say-it-better',
    '.boats-sticky',
    '#little-things-i-love',
    '#what-stays',
    '.archive-closing'
  ];
  const couples = [];
  const artwork = `
    <div class="margin-name-whisper"><span data-margin-from></span><i> &amp; </i><span data-margin-to></span><b> \u2661</b></div>
    <div class="margin-name-heart">
      <svg viewBox="0 0 240 220" fill="none" focusable="false" aria-hidden="true">
        <path class="margin-heart-fill" d="M119 191C100 176 32 137 24 90C17 51 43 26 71 32C94 35 109 55 120 73C130 41 159 24 184 34C215 46 219 74 208 103C195 138 149 170 119 191Z"/>
        <path class="margin-heart-outline" d="M119 191C100 176 32 137 24 90C17 51 43 26 71 32C94 35 109 55 120 73C130 41 159 24 184 34C215 46 219 74 208 103C195 138 149 170 119 191Z"/>
        <path class="margin-heart-outline margin-heart-echo" d="M114 196C86 174 26 136 19 93C11 50 39 21 72 27C96 32 113 54 120 64C135 33 162 21 188 32C222 48 224 78 211 108C194 144 153 177 128 193"/>
        <path class="margin-heart-flourish" d="M89 201C116 206 151 190 169 177"/>
      </svg>
      <div class="margin-couple"><span data-margin-from></span><i>&amp;</i><span data-margin-to></span></div>
    </div>
    <div class="margin-postmark">
      <svg viewBox="0 0 120 120" fill="none" focusable="false" aria-hidden="true">
        <circle class="margin-postmark-ring" cx="60" cy="60" r="50"/>
        <circle class="margin-postmark-ring margin-postmark-inner" cx="60" cy="60" r="45"/>
        <text class="margin-postmark-label" data-story="marginStampLabel" x="60" y="37" text-anchor="middle">KEPT WITH LOVE</text>
        <text class="margin-postmark-note" data-story="marginStampNote" x="60" y="69" text-anchor="middle">still us.</text>
        <path class="margin-postmark-heart" d="M60 91C55 87 50 84 52 80C54 76 58 78 60 81C62 76 66 77 68 80C71 84 65 89 60 91Z"/>
        <path class="margin-postmark-lines" d="M3 53C12 50 15 56 24 52M0 62C9 59 14 64 23 61M97 52C107 49 108 56 119 52M97 62C106 59 110 66 120 61"/>
      </svg>
    </div>
    <svg class="margin-pencil" viewBox="0 0 160 90" fill="none" focusable="false" aria-hidden="true">
      <path d="M7 65C34 42 57 74 86 59C111 46 95 26 81 40C65 57 120 75 146 32"/>
      <path d="M125 13L126 28M119 20L133 20M146 5L144 15M140 10L151 11M143 30L148 27L150 34"/>
    </svg>`;

  function marginName(value, fallback) {
    const clean = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
    return clean || fallback;
  }

  function personalize() {
    for (const label of document.querySelectorAll('.boat-name')) {
      label.toggleAttribute('data-long-label', label.textContent.length > 9);
    }
    const defaults = window.AP_DEFAULTS || {};
    const experience = window.ApologyExperience;
    const config = experience && typeof experience.getConfig === 'function'
      ? experience.getConfig() || defaults
      : defaults;
    const from = marginName(config.from, '');
    const to = marginName(config.to, '');
    couples.forEach(couple => {
      couple.querySelector('[data-margin-from]').textContent = from;
      couple.querySelector('[data-margin-to]').textContent = to;
      couple.classList.toggle('has-long-names', from.length > 18 || to.length > 18);
      couple.style.visibility = from || to ? '' : 'hidden';
    });
  }

  function mount() {
    hosts.forEach((selector, index) => {
      const host = document.querySelector(selector);
      if (!host || host.querySelector(':scope > .archive-margin-notes')) return;
      const field = document.createElement('div');
      field.className = 'archive-margin-notes';
      field.dataset.marginVariant = String(index % 3);
      field.setAttribute('aria-hidden', 'true');
      field.setAttribute('inert', '');
      field.innerHTML = artwork;
      host.prepend(field);
      if (window.ApologyExperience?.bindStory) window.ApologyExperience.bindStory(field);
      couples.push(field.querySelector('.margin-couple'), field.querySelector('.margin-name-whisper'));
    });
    personalize();
    document.addEventListener('apology:config', personalize);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
}());
