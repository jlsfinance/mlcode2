(function () {
  'use strict';

  // Phone browser bars and keyboards resize the visible viewport during a
  // gesture. Keep the page's layout and short-screen choices unchanged until
  // its width/orientation changes; only the area through which it is seen moves.
  const root = document.documentElement;
  // All iPhone/iPad browsers use WebKit; desktop Safari uses the same path.
  // Set this before styles load so scene clipping never changes mid-scroll.
  const ua = navigator.userAgent;
  const webkit = /AppleWebKit\//.test(ua) && !/(Chrome|Chromium|Edg|OPR|SamsungBrowser)\//.test(ua);
  root.classList.toggle('archive-webkit-motion', webkit);
  const coarse = window.matchMedia('(pointer: coarse)');
  const limits = [740, 720, 700, 620];
  let width = 0;
  let orientation = screen.orientation?.type || '';
  let timer = 0;

  function apply() {
    clearTimeout(timer);
    timer = 0;
    width = root.clientWidth || window.innerWidth;
    orientation = screen.orientation?.type || '';
    const stable = coarse.matches && width <= 1024;
    const height = root.clientHeight || window.innerHeight;
    root.classList.toggle('archive-stable-viewport', stable);
    limits.forEach(limit => root.classList.toggle(`archive-h-${limit}`, stable && height <= limit));
    if (stable) root.style.setProperty('--archive-svh', `${height / 100}px`);
    else root.style.removeProperty('--archive-svh');
    window.dispatchEvent(new CustomEvent('archive:viewport-layout'));
  }

  function resize() {
    const nextWidth = root.clientWidth || window.innerWidth;
    const nextOrientation = screen.orientation?.type || '';
    if (Math.abs(nextWidth - width) < 1 && nextOrientation === orientation) return;
    clearTimeout(timer);
    // Rotation can report an intermediate width before its final height.
    timer = setTimeout(apply, 150);
  }

  apply();
  window.addEventListener('resize', resize, { passive: true });
  screen.orientation?.addEventListener('change', resize);
  coarse.addEventListener('change', apply);
  window.addEventListener('pageshow', resize);
})();
