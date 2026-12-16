/* The cup film follows the real page position; it is scrubbed, never autoplayed. */
(() => {
  'use strict';
  const section = document.querySelector('.tea-pour-section');
  if (!section) return;
  const video = section.querySelector('[data-tea-pour-film]');
  if (!video) return;
  const beats = [...section.querySelectorAll('[data-tea-beat]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cardPreview = new URLSearchParams(location.search).has('cardPreview');
  const staticScene = () => reduced.matches || cardPreview || section.classList.contains('has-long-story');
  const openingActive = () => document.documentElement.classList.contains('ap-opening-active');
  video.preload = 'none';
  section.classList.toggle('is-preview', cardPreview);
  let frame = 0;
  let desiredTime = 0;
  let duration = 0;
  let inView = false;
  let started = false;
  let failed = false;
  let activeBeat = -1;

  function refreshCopy() {
    const read = (key, fallback) => window.ApologyExperience?.copy ? window.ApologyExperience.copy(key, fallback) : fallback;
    const accessible = section.querySelector('.tea-pour-accessible');
    if (accessible) accessible.textContent = [read('teaBeatTwo', "You talk. I'll listen. Poore dil se."), read('teaBeatThree', "And if the chai goes cold, we'll make another.")].join(' ').replace(/\s+/g, ' ').trim();
    // Longer personal wording gets an ordinary page, never clipped inside a viewport.
    const heading = read('teaHeading', '') + read('teaAccent', '');
    const intro = read('teaIntro', '') + read('teaIntroSecond', '');
    section.classList.toggle('has-long-story', heading.length > 75 || intro.length > 200 || ['teaBeatOne', 'teaBeatTwo', 'teaBeatThree'].some(key => read(key, '').length > 95));
    requestRender();
  }

  function showBeat(index) {
    if (index === activeBeat) return;
    activeBeat = index;
    beats.forEach((beat, n) => beat.classList.toggle('is-current', n === index));
  }

  function seek() {
    if (failed || staticScene() || !inView || !duration || video.seeking || document.hidden || openingActive()) return;
    // Let each seek finish; a new scroll position replaces the pending target.
    if (Math.abs(video.currentTime - desiredTime) < 0.045) return;
    try { video.currentTime = desiredTime; } catch (_) { /* A not-yet-seekable film keeps its poster. */ }
  }

  function render() {
    frame = 0;
    if (staticScene() || failed) {
      video.pause();
      showBeat(2);
      section.classList.remove('has-film');
      return;
    }
    if (!inView || document.hidden || openingActive()) return;
    const rect = section.getBoundingClientRect();
    const travel = Math.max(1, section.offsetHeight - innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / travel));
    section.style.setProperty('--tea-progress', progress.toFixed(4));
    section.classList.toggle('is-finished', progress > 0.94);
    showBeat(progress < 0.3 ? 0 : progress < 0.76 ? 1 : 2);
    desiredTime = progress * Math.max(0, duration - 0.065);
    revealFilm();
    seek();
  }

  function requestRender() {
    if (!frame && (inView || staticScene())) frame = requestAnimationFrame(render);
  }

  function loadFilm() {
    if (started || staticScene() || failed || document.hidden || openingActive()) return;
    started = true;
    video.preload = 'auto';
    video.load();
  }

  function onMetadata() {
    duration = Number.isFinite(video.duration) ? video.duration : 0;
    requestRender();
  }

  function revealFilm() {
    if (!staticScene() && !failed && video.readyState >= 2) section.classList.add('has-film');
  }

  video.addEventListener('loadedmetadata', onMetadata);
  video.addEventListener('loadeddata', revealFilm);
  video.addEventListener('seeked', () => { revealFilm(); if (inView) seek(); });
  function onFailure() {
    failed = true;
    section.classList.remove('has-film');
    section.classList.add('film-unavailable');
    showBeat(2);
  }
  video.addEventListener('error', onFailure);
  video.querySelector('source')?.addEventListener('error', onFailure);

  const observer = new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    section.classList.toggle('is-in-view', inView && !staticScene() && !document.hidden && !openingActive());
    if (inView) { loadFilm(); requestRender(); }
  }, { rootMargin: '200px 0px' });
  observer.observe(section);
  addEventListener('scroll', requestRender, { passive: true });
  addEventListener('resize', requestRender, { passive: true });
  function syncVisibility() {
    video.pause();
    section.classList.toggle('is-in-view', inView && !staticScene() && !document.hidden && !openingActive());
    if (inView && !document.hidden && !openingActive()) { loadFilm(); requestRender(); }
  }
  document.addEventListener('visibilitychange', syncVisibility);
  document.addEventListener('apology:opening-start', syncVisibility);
  document.addEventListener('apology:opened', syncVisibility);
  document.addEventListener('apology:config', refreshCopy);
  reduced.addEventListener('change', () => {
    syncVisibility();
    requestRender();
  });
  if (video.readyState >= 1) onMetadata();
  refreshCopy();
  if (staticScene()) render();
})();
