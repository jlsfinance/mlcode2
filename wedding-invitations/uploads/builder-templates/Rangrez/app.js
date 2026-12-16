import { initEventScrolls } from './event-scroll.js?v=1';
import { initRangrezAtmosphere } from './atmosphere.js?v=2';
import { initCanopyOpening } from './opening.js?v=2';
import { initRangrezMotion } from './motion.js?v=4';
import { initReply } from './reply.js?v=1';

import { mount } from './mount.js';
import { createAudio } from './guest-actions.js';

function start(config, runtime) {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const body = document.body;
  const guide = $('#guide');
  const photoDialog = $('#photo-dialog');
  const sound = runtime.card ? null : createAudio(config, runtime);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let entry;
  let userPaused = false;
  let counterTimer = 0;
  let scrollFrame = 0;
  const still = () => reduced.matches || body.classList.contains('gentle');
  const modal = () => guide.open || photoDialog.open;
  const paused = () => document.hidden || userPaused || modal();

  // Lazy images can still be fetched several screens ahead on small devices.
  // Keep scroll artwork out of the film's request and decoding window.
  const emblems = runtime.card ? [] : $$('[data-scroll-src]');
  function sync() {
    if (emblems.length && entry?.isArrived()) {
      for (const img of emblems.splice(0)) {
        if (!img.hasAttribute('src')) img.src = img.dataset.scrollSrc;
        img.removeAttribute('data-scroll-src');
      }
    }
    body.classList.toggle('motion-paused', paused());
    body.classList.toggle('paused-by-user', userPaused);
    body.classList.toggle('dialog-open', modal());
    sound?.sync({ arrived: !!entry?.isArrived(), paused: paused() });
    syncCountdown();
    paintDriftTone();
    syncDrift();
  }

  const { date, time, timezone } = config.couple;
  const wedding = runtime.library.dateTime(date, time, timezone);
  const counter = $('.countdown');
  function actualVisible(element) {
    const r = element.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  }
  function paintCountdown() {
    const seconds = Math.max(0, Math.ceil((wedding - Date.now()) / 1000));
    const values = { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
    $$('[data-countdown]').forEach(element => {
      const value = String(values[element.dataset.countdown]).padStart(2, '0');
      if (element.textContent !== value) element.textContent = value;
    });
  }
  function syncCountdown() {
    clearTimeout(counterTimer); counterTimer = 0;
    if (!wedding || !entry?.isArrived() || paused() || !actualVisible(counter)) return;
    paintCountdown();
    counterTimer = setTimeout(syncCountdown, 1000);
  }

  /* A quiet margin of falling marigold petals, drawn in native vector paths. */
  const canvas = $('#marigold-drift');
  const context = canvas.getContext('2d');
  let driftFrame = 0, lastDrift = 0, driftAge = 0, driftNight = true;
  let width = 0, height = 0, petals = [];
  function sizeDrift() {
    width = innerWidth; height = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    petals = Array.from({ length: 14 }, (_, i) => ({
      x: (i % 2 ? .84 + Math.random() * .16 : Math.random() * .16) * width,
      y: Math.random() * height, s: 5 + Math.random() * 6,
      v: 10 + Math.random() * 11, phase: Math.random() * Math.PI * 2,
    }));
  }
  function driftAllowed() { return context && entry?.isArrived() && !paused() && !still(); }
  function paintDriftTone() {
    const section = document.elementFromPoint(Math.round(innerWidth / 2), Math.round(innerHeight * .42))?.closest('section,footer');
    if (section) driftNight = section.matches('.hero,.wine,.farewell');
  }
  function drift(now) {
    driftFrame = 0;
    if (!driftAllowed()) { lastDrift = 0; return; }
    const dt = lastDrift ? Math.min(50, now - lastDrift) / 1000 : .016;
    lastDrift = now; driftAge += dt;
    context.clearRect(0, 0, width, height);
    petals.forEach(petal => {
      petal.y += petal.v * dt;
      if (petal.y > height + 15) petal.y = -15;
      const x = petal.x + Math.sin(driftAge * .5 + petal.phase) * 12;
      context.save(); context.translate(x, petal.y);
      context.rotate(petal.phase + driftAge * .17);
      context.scale(Math.max(.22, Math.abs(Math.cos(driftAge * .55 + petal.phase))), 1);
      context.globalAlpha = .48;
      context.fillStyle = driftNight ? '#efbb62' : '#b4653a';
      context.beginPath(); context.moveTo(0, -petal.s);
      context.bezierCurveTo(petal.s * .8, -petal.s * .3, petal.s * .65, petal.s * .6, 0, petal.s);
      context.bezierCurveTo(-petal.s * .5, petal.s * .3, -petal.s * .7, -petal.s * .3, 0, -petal.s);
      context.fill(); context.restore();
    });
    driftFrame = requestAnimationFrame(drift);
  }
  function syncDrift() {
    if (!context) return;
    if (!driftAllowed()) {
      cancelAnimationFrame(driftFrame); driftFrame = 0; lastDrift = 0;
      context.clearRect(0, 0, width, height);
    } else if (!driftFrame) driftFrame = requestAnimationFrame(drift);
  }
  if (!runtime.card) sizeDrift();

  for (const dialog of [guide, photoDialog]) {
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', sync);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
  }
  $('#guide-open').addEventListener('click', () => { guide.showModal(); sync(); });
  function visit(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target || target.closest('[hidden]')) return false;
    if (guide.open) guide.close();
    entry.finish();
    remember(hash);
    target.scrollIntoView({ behavior: still() ? 'instant' : 'smooth', block: 'start' });
    sync(); return true;
  }
  $$('#guide nav a,.chapter-link,.skip-link').forEach(link => link.addEventListener('click', event => { event.preventDefault(); visit(link.hash); }));
  $$('.replay').forEach(button => button.addEventListener('click', () => {
    if (guide.open) guide.close(); if (photoDialog.open) photoDialog.close();
    remember('');
    entry.replay(); sync();
  }));
  function setGentle(value) {
    body.classList.toggle('gentle', value); $('#gentle-motion').checked = value;
    entry?.syncMotion(); sync();
  }
  $('#gentle-motion').addEventListener('change', event => setGentle(event.target.checked));
  $('#pause-motion').addEventListener('change', event => { userPaused = event.target.checked; entry.syncMotion(); sync(); });
  const { signal, card, inline, params, enabled } = runtime;
  function remember(hash) {
    if (runtime.demo && !card) history.replaceState(null, '', location.pathname + location.search + hash);
  }
  const staticView = card || params.has('staticPreview') || inline;
  body.classList.toggle('gentle', staticView || reduced.matches);
  $('#gentle-motion').checked = staticView || reduced.matches;
  entry = initCanopyOpening({ onChange: sync });
  const cleanup = [initRangrezMotion()];
  if (!card) {
    reduced.addEventListener('change', event => setGentle(staticView || event.matches), { signal });
    document.addEventListener('visibilitychange', sync, { signal });
    window.addEventListener('resize', () => { sizeDrift(); sync(); }, { passive: true, signal });
    window.addEventListener('scroll', () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; syncCountdown(); paintDriftTone(); });
    }, { passive: true, signal });
    window.addEventListener('hashchange', () => visit(location.hash), { signal });
    if (enabled('rsvp')) cleanup.push(initReply(runtime));
    cleanup.push(initRangrezAtmosphere());
    if (!$('#celebrations').hidden) cleanup.push(initEventScrolls());
  }
  const target = runtime.demo && location.hash && document.getElementById(location.hash.slice(1));
  if (target && !target.closest('[hidden]')) {
    entry.finish();
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (signal.aborted) return;
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      sync();
    }));
  } else if (card || params.has('skipIntro') || !enabled('opening') || (runtime.published && reduced.matches)) {
    entry.finish();
  } else entry.open();
  sync();
  return {
    entry, sync,
    destroy() {
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(driftFrame);
      clearTimeout(counterTimer);
      for (const dispose of cleanup.reverse()) if (typeof dispose === 'function') dispose();
      entry.destroy();
      sound?.destroy();
      const film = $('#canopy-film');
      film.removeAttribute('src');
      film.load();
    }
  };
}

try { mount(start); }
catch (error) {
  console.error('Rangrez could not render.', error);
  window.failRangrez();
}
