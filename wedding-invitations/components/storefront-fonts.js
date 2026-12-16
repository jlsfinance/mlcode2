/* First-view fonts are local. Extended editor/preset fonts load without blocking home. */
(function () {
  'use strict';
  const sheet = document.getElementById('ea-extended-fonts');
  if (!sheet) return;
  const home = location.pathname === '/' || location.pathname.replace(/\/+$/, '') === '/wedding-invitations';
  let timer = null, idle = null, started = false;
  function cancelPending() {
    clearTimeout(timer); timer = null;
    if (idle !== null) window.cancelIdleCallback?.(idle); idle = null;
  }
  function cleanup() {
    cancelPending();
    window.removeEventListener('ea:welcome-revealed', schedule);
    window.removeEventListener('pageshow', schedule);
    window.removeEventListener('pagehide', cancelPending);
    document.removeEventListener('click', intent, true);
  }
  function activate() {
    if (started) return;
    started = true; if (sheet.dataset.href) sheet.href = sheet.dataset.href; sheet.media = 'all'; cleanup();
  }
  function intent(event) { if (event.target.closest?.('#root button,#root a,#root summary')) activate(); }
  function schedule() {
    if (started || timer !== null || idle !== null || ['pending','revealing'].includes(document.documentElement.dataset.eaWelcome)) return;
    const animation = document.querySelector('.hero-price-note')?.getAnimations?.()[0];
    const remaining = animation ? Math.max(0, Number(animation.effect.getComputedTiming().endTime) - Number(animation.currentTime || 0)) : 2100;
    timer = setTimeout(() => {
      timer = null;
      if (window.requestIdleCallback) idle = window.requestIdleCallback(activate, {timeout:1200});
      else activate();
    }, Math.min(2200, remaining));
  }
  if (!home || new URLSearchParams(location.search).has('view')) return activate();
  window.addEventListener('ea:welcome-revealed', schedule);
  window.addEventListener('pageshow', schedule);
  window.addEventListener('pagehide', cancelPending);
  document.addEventListener('click', intent, true);
  // Home anchors and repeat visits may have no welcome dialog.
  schedule();
})();
