/* The heirloom scroll has its own visible-time clock; scrolling never scrubs it. */
(function (root) {
  'use strict';
  let current = null;
  function init(context = {}) {
    current?.destroy();
    const document = root.document, page = document.getElementById('invitation-page');
    const section = document.getElementById('invitation');
    const noop = { sync() {}, reset() {}, destroy() {} };
    if (!page || !section || section.getAttribute('data-invitation-scene') !== 'v40') {
      current = noop; return noop;
    }
    const stage = section.querySelector('.autumn-scroll-stage');
    const trigger = section.querySelector('.autumn-scroll-trigger');
    const paper = section.querySelector('.autumn-scroll-paper');
    const gate = document.getElementById('gate');
    const reduced = context.reduced || root.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false };
    const disposers = [], original = new Map(), optionalHidden = new Map();
    let destroyed = false, suspended = false, awaitingEntry = false;
    let stageVisible = false, triggerVisible = false, triggerPassed = false, started = false, settled = false, failedAsset = false;
    let observer, mutation;
    let capable = !context.cardPreview && !!stage && !!trigger && !!paper &&
      typeof root.IntersectionObserver === 'function' &&
      typeof root.getComputedStyle === 'function' &&
      root.CSS?.supports?.('animation-name', 'patjhad-scroll-probe') === true;
    const flight = root.PatjhadButterflyFlight?.init(section);

    function mark(name, value) {
      if (!original.has(name)) original.set(name, section.classList.contains(name));
      section.classList.toggle(name, value);
    }
    function listen(target, type, callback) {
      if (!target?.addEventListener) return;
      target.addEventListener(type, callback);
      disposers.push(() => target.removeEventListener(type, callback));
    }
    function exposed() {
      return !destroyed && !suspended && !awaitingEntry && !document.hidden &&
        (!gate || gate.hidden) && !page.inert && !section.closest('[hidden]') &&
        !document.body.classList.contains('menu-open') && !document.body.classList.contains('dialog-open');
    }
    function settle() {
      settled = true;
      mark('scroll-settled', true);
    }
    function animationPresent() {
      // A blocked/missing stylesheet must never leave the live invitation clipped shut.
      try {
        const style = root.getComputedStyle(paper);
        const names = String(style.animationName || '').split(',').map(name => name.trim());
        const durations = String(style.animationDuration || '').split(',').map(value => parseFloat(value));
        if (!names.some((name, index) => name && name !== 'none' && durations[index % durations.length] > 0)) return false;
        // A declared name alone is not proof that its @keyframes loaded.
        return typeof paper.getAnimations !== 'function' || paper.getAnimations().some(animation =>
          animation.effect?.target === paper && (!animation.animationName || names.includes(animation.animationName)));
      } catch (_) { return false; }
    }
    function closeAfterViewportExit() {
      // Close only after the whole card leaves the viewport. Partial visibility
      // keeps the current reveal stable; menus/background tabs merely pause it.
      if (started && !settled && !stageVisible && exposed()) {
        started = false;
        mark('scroll-open', false);
        mark('scroll-running', false);
        flight?.sync(false); flight?.reset();
        // Commit the closed animation state so a quick return starts at zero.
        // This runs once per exit, never on a scroll/frame loop.
        try { void root.getComputedStyle(paper).animationName; } catch (_) {}
      }
    }
    function sync() {
      if (destroyed) return;
      if (reduced.matches || !capable || failedAsset) settle();
      const moving = capable && !reduced.matches && exposed() && stageVisible;
      mark('scroll-running', moving);
      if (!settled && !started && moving && (triggerVisible || triggerPassed)) {
        started = true;
        mark('scroll-open', true);
        if (!animationPresent()) settle();
      }
      flight?.sync(moving && (started || settled));
    }
    function reset() {
      if (destroyed) return;
      // The replay event may reach us before the opening controller re-locks the page.
      // Wait for an explicit entry, even when old observer samples still say visible.
      awaitingEntry = true; started = false; settled = false;
      flight?.sync(false); flight?.reset();
      mark('scroll-open', false); mark('scroll-running', false); mark('scroll-settled', false);
      if (reduced.matches || !capable || failedAsset) settle();
    }
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      flight?.destroy();
      observer?.disconnect(); mutation?.disconnect();
      disposers.splice(0).forEach(dispose => dispose());
      original.forEach((value, name) => section.classList.toggle(name, value));
      optionalHidden.forEach((value, node) => { node.hidden = value; });
    }

    mark('scroll-enhanced', capable);
    mark('scroll-open', false); mark('scroll-running', false); mark('scroll-settled', false);
    if (capable) {
      try {
        observer = new root.IntersectionObserver(entries => {
          if (destroyed) return;
          entries.forEach(entry => {
            const visible = entry.isIntersecting && entry.intersectionRatio > 0;
            if (entry.target === stage) stageVisible = visible;
            if (entry.target === trigger) triggerVisible = visible;
          });
          // A fast fling can cross the small trigger between observer samples.
          // Only read geometry on observer delivery, never in a scroll listener.
          triggerPassed = stageVisible && !triggerVisible && trigger.getBoundingClientRect().bottom <= 0;
          closeAfterViewportExit();
          sync();
        }, { threshold: [0, 0.001] });
        observer.observe(stage); observer.observe(trigger);
      } catch (_) { capable = false; mark('scroll-enhanced', false); settle(); }
    }
    if (typeof root.MutationObserver === 'function') {
      mutation = new root.MutationObserver(sync);
      mutation.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      mutation.observe(page, { attributes: true, attributeFilter: ['inert', 'hidden'] });
      mutation.observe(section, { attributes: true, attributeFilter: ['hidden'] });
      if (gate) mutation.observe(gate, { attributes: true, attributeFilter: ['hidden'] });
    }
    listen(root, 'invitation:entered', () => { awaitingEntry = false; sync(); });
    listen(root, 'invitation:replay', reset);
    listen(root, 'pagehide', () => { suspended = true; sync(); });
    listen(root, 'pageshow', () => { suspended = false; sync(); });
    listen(document, 'visibilitychange', sync);
    listen(reduced, 'change', sync);
    listen(paper, 'animationcancel', event => {
      if (!destroyed && started && !settled && event.target === paper && !animationPresent()) settle();
    });
    // The invitation text remains usable if one of its decorative files cannot load.
    section.querySelectorAll('img').forEach(image => {
      const butterfly = image.closest('.autumn-scroll-butterfly');
      function failed() {
        if (destroyed) return;
        // Optional wildlife must never interrupt the scroll's visible-time reveal.
        if (butterfly) {
          if (!optionalHidden.has(butterfly)) optionalHidden.set(butterfly, butterfly.hidden);
          butterfly.hidden = true;
        } else { failedAsset = true; settle(); }
      }
      listen(image, 'error', failed);
      if (image.complete && image.naturalWidth === 0) failed();
    });
    current = { sync, reset, destroy };
    sync(); return current;
  }
  root.PatjhadInvitationV40 = { init };
})(window);
