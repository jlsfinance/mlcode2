/* EverAfter — gentle, one-use text reveals driven by the reader's scroll.
 * Ivory cadence: long scroll travel, small lift, short input smoothing.
 */
(() => {
  'use strict';
  let initialized = false;

  function init() {
    if (initialized) return;
    initialized = true;
    const elements = [...document.querySelectorAll('[data-scroll-text]')].filter(element => element.textContent.trim());
    const preference = window.EverafterKeepsake.motionPreference();
    if (!elements.length || preference.matches || !('IntersectionObserver' in window)) return;

    const pending = new Map();
    const active = new Set();
    let frame = 0;
    let stopped = false;
    const clamp = value => Math.max(0, Math.min(1, value));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.add(entry.target);
        else active.delete(entry.target);
      }
      schedule();
    }, {rootMargin: '100px 0px', threshold: 0});
    const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;

    function complete(element, immediate = false) {
      if (!pending.has(element)) return;
      if (immediate) element.setAttribute('data-scroll-immediate', '');
      element.style.setProperty('--scroll-ink', '1');
      element.style.setProperty('--scroll-lift', '0px');
      element.dataset.scrollState = 'complete';
      pending.delete(element);
      active.delete(element);
      observer.unobserve(element);
    }

    function stop() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      frame = 0;
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', revealDestination);
      window.removeEventListener('beforeprint', revealAll);
      document.removeEventListener('focusin', revealFocusedSection);
      document.removeEventListener('visibilitychange', visibilityChanged);
      preference.removeEventListener?.('change', motionChanged);
    }

    function update() {
      frame = 0;
      if (stopped || document.hidden) return;
      const height = document.documentElement.clientHeight;
      const remaining = Math.max(0, document.documentElement.scrollHeight - window.scrollY - height);
      // Read every active layout before writing styles. Account for the current
      // animated translation so the reveal cannot accelerate its own trigger.
      const positions = [...active].filter(element => pending.has(element)).map(element => {
        const translate = (getComputedStyle(element).translate || 'none').split(/\s+/);
        const lift = Number.parseFloat(translate[1]) || 0;
        return {element, top: element.getBoundingClientRect().top - lift};
      });
      for (const {element, top} of positions) {
        let progress = clamp((height * .94 - top) / (height * .54));
        // The last lines cannot always reach mid-screen. Fully reveal them as
        // the reader reaches the bottom, rather than leaving a faint footer.
        if (top < height) progress = Math.max(progress, clamp(1 - remaining / (height * .35)));
        const eased = progress * progress * (3 - 2 * progress);
        const previous = pending.get(element);
        const next = Math.max(previous, eased);
        if (next >= .999) complete(element);
        else if (next > previous + .001) {
          pending.set(element, next);
          element.style.setProperty('--scroll-ink', next.toFixed(4));
          element.style.setProperty('--scroll-lift', `${((1 - next) * 16).toFixed(2)}px`);
          element.dataset.scrollState = 'revealing';
        }
      }
      if (!pending.size) stop();
    }

    function schedule() {
      if (!stopped && !frame && !document.hidden) frame = requestAnimationFrame(update);
    }

    function revealWithin(container) {
      if (!container) return;
      for (const element of pending.keys()) {
        if (container === element || container.contains(element)) complete(element, true);
      }
      if (!pending.size) stop();
    }

    function revealFocusedSection(event) {
      // Keyboard navigation must never land in a section of invisible copy.
      if (event.target instanceof Element) revealWithin(event.target.closest('section, footer') || event.target);
    }

    function revealDestination() {
      try { revealWithin(document.getElementById(decodeURIComponent(location.hash.slice(1)))); }
      catch { /* An invalid fragment must not interrupt scrolling. */ }
    }

    function revealAll() {
      for (const element of pending.keys()) complete(element, true);
      stop();
    }

    function motionChanged() { if (preference.matches) revealAll(); }
    function visibilityChanged() {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
      else schedule();
    }

    for (const element of elements) {
      pending.set(element, 0);
      element.style.setProperty('--scroll-ink', '0');
      element.style.setProperty('--scroll-lift', '16px');
      element.dataset.scrollState = 'waiting';
      element.classList.add('scroll-text');
      observer.observe(element);
    }
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule, {passive: true});
    window.addEventListener('hashchange', revealDestination);
    window.addEventListener('beforeprint', revealAll);
    document.addEventListener('focusin', revealFocusedSection);
    document.addEventListener('visibilitychange', visibilityChanged);
    preference.addEventListener?.('change', motionChanged);
    resizeObserver?.observe(document.querySelector('main') || document.body);
    document.fonts?.ready.then(schedule);
    revealDestination();
    schedule();
  }

  window.EverAfterScrollText = Object.freeze({init});
})();
