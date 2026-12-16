/* Woven Garden — a quiet, one-use arrival for chapter headings.
 * Reading copy and controls remain still. Once a heading arrives, its short
 * animation completes even when the guest stops scrolling. */
(() => {
  'use strict';
  let initialized = false;

  function init() {
    if (initialized) return;
    initialized = true;
    const elements = [...document.querySelectorAll('[data-scroll-text]')].filter(node => node.textContent.trim());
    const preference = window.EverafterKeepsake.motionPreference();
    if (!elements.length || preference.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

    const pending = new Set(elements), animations = new Map(), disposers = [];
    let frame = 0, stopped = false, suspended = false, firstScan = true;
    const listen = (target, type, callback, options) => {
      target?.addEventListener(type, callback, options);
      disposers.push(() => target?.removeEventListener(type, callback, options));
    };
    const locked = () => document.documentElement.classList.contains('opening-locked');
    const available = () => !document.hidden && !suspended;
    const observer = new IntersectionObserver(() => schedule(), {threshold: [0, .25, .5, 1]});
    const gateObserver = new MutationObserver(() => schedule());

    function stop() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame); frame = 0;
      observer.disconnect(); gateObserver.disconnect();
      disposers.forEach(dispose => dispose());
    }

    function complete(node) {
      if (!pending.has(node)) return;
      node.dataset.scrollState = 'complete';
      const animation = animations.get(node);
      animations.delete(node); pending.delete(node);
      if (animation) { animation.onfinish = null; animation.cancel(); }
      observer.unobserve(node);
      if (!pending.size) stop();
    }

    function enter(node) {
      if (!pending.has(node) || animations.has(node)) return;
      node.dataset.scrollState = 'revealing';
      try {
        const animation = node.animate(
          [{opacity: .48, translate: '0 12px'}, {opacity: 1, translate: '0 0px'}],
          {duration: 1400, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both'}
        );
        animations.set(node, animation);
        animation.onfinish = () => complete(node);
      } catch { complete(node); }
    }

    function update() {
      frame = 0;
      if (stopped || !available() || locked()) return;
      const height = document.documentElement.clientHeight;
      const remaining = document.documentElement.scrollHeight - window.scrollY - height;
      const restoring = firstScan && window.scrollY > 80;
      // Read layout before starting animations. No continuous JS rendering loop.
      const positions = [...pending].filter(node => !node.closest('[inert], [hidden]')).map(node => ({node, box: node.getBoundingClientRect()}));
      firstScan = false;
      for (const {node, box} of positions) {
        if (!box.width || !box.height || animations.has(node)) continue;
        if (box.bottom <= 0 || (restoring && box.top < height * .5)) complete(node);
        else if (box.top <= height * .84 || box.bottom <= height - 24 || (remaining <= 2 && box.top < height)) enter(node);
      }
      revealDestination();
    }

    function schedule() {
      if (!stopped && !frame && available()) frame = requestAnimationFrame(update);
    }

    function revealWithin(container) {
      if (!container) return;
      for (const node of [...pending]) if (node === container || container.contains(node)) complete(node);
    }

    function revealDestination() {
      if (locked()) return;
      try { revealWithin(document.getElementById(decodeURIComponent(location.hash.slice(1)))); }
      catch { /* Malformed fragments must not interrupt the invitation. */ }
    }

    function revealAll() { [...pending].forEach(complete); }
    function syncVisibility() {
      if (!available()) { cancelAnimationFrame(frame); frame = 0; }
      animations.forEach(animation => available() ? animation.play() : animation.pause());
      if (available()) schedule();
    }

    for (const node of elements) {
      node.classList.add('scroll-text'); node.dataset.scrollState = 'waiting';
      observer.observe(node);
    }
    gateObserver.observe(document.documentElement, {attributes: true, attributeFilter: ['class']});
    gateObserver.observe(document.querySelector('main') || document.body, {subtree: true, attributes: true, attributeFilter: ['inert']});
    listen(window, 'scroll', schedule, {passive: true});
    listen(window, 'resize', schedule, {passive: true});
    listen(window, 'hashchange', revealDestination);
    listen(window, 'beforeprint', revealAll);
    listen(window, 'pagehide', () => { suspended = true; syncVisibility(); });
    listen(window, 'pageshow', () => { suspended = false; syncVisibility(); });
    listen(document, 'focusin', event => { if (event.target instanceof Element) revealWithin(event.target.closest('section, footer') || event.target); });
    listen(document, 'visibilitychange', syncVisibility);
    listen(preference, 'change', () => { if (preference.matches) revealAll(); });
    document.fonts?.ready.then(schedule);
    schedule();
  }

  window.EverAfterScrollText = Object.freeze({init});
})();
