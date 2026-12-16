/* Original artwork/animation with saved-project personalization. */
(() => {
  'use strict';
  const $ = (s, scope = document) => scope?.querySelector(s);
  const $$ = (s, scope = document) => scope ? [...scope.querySelectorAll(s)] : [];
  const root = document.documentElement;
  const set = (s, value, scope = document) => $$(s, scope).forEach(el => { if (!window.WovenDateMotion?.update(el, String(value ?? ''))) el.textContent = String(value ?? ''); });
  const ctx = window.EverafterKeepsake.mount('woven-garden');
  const params = ctx.params;
  const weddingDate = ctx.weddingDate;
  const dateParts = ctx.dateParts;
  const zonedParts = ctx.zonedParts;
  const localDateTime = ctx.localDateTime;
  const menus = $$('.link-menu');
  menus.forEach(menu => {
    menu.addEventListener('toggle', () => { if (menu.open) menus.forEach(other => { if (other !== menu) other.open = false; }); });
    menu.addEventListener('click', event => { if (event.target.closest('a, button')) menu.open = false; });
  });
  // Dismiss after activation: closing an in-flow panel on pointerdown would
  // move the next summary away before the user's pointerup/click reaches it.
  document.addEventListener('click', event => menus.forEach(menu => { if (menu.open && !menu.contains(event.target)) menu.open = false; }));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menu = menus.find(element => element.open);
    if (menu) { menu.open = false; $('summary', menu)?.focus(); event.preventDefault(); }
  });

  const reduced = window.EverafterKeepsake.motionPreference();
  // Lower text follows the guest's scroll; independent artwork keeps its own reveal.
  window.EverAfterScrollText?.init();
  const revealElements = $$('.reveal');
  document.documentElement.classList.add('js');
  let revealObserver;
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-in-view', 'revealed'); revealObserver.unobserve(entry.target); }
    }), {threshold: .08, rootMargin: '0px 0px -12px 0px'});
    revealElements.forEach(element => revealObserver.observe(element));
    const swayObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('is-in-view', entry.isIntersecting)), {rootMargin: '0px'});
    $$('.sway').forEach(element => swayObserver.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add('is-in-view', 'revealed'));
    $$('.sway').forEach(element => element.classList.add('is-in-view'));
  }
  const revealForReducedMotion = () => { if (reduced.matches) { revealObserver?.disconnect(); revealElements.forEach(element => element.classList.add('is-in-view', 'revealed')); } };
  revealForReducedMotion();

  let suspended = false;
  let countdownVisible = false;
  let countdownTimer;
  const renderCountdown = () => {
    if (!Number.isFinite(+weddingDate)) { set('#countdown-days, #countdown-hours, #countdown-minutes', '?'); set('#countdown-status', ''); return 0; }
    const remaining = Math.max(0, +weddingDate - Date.now());
    const minutes = Math.floor(remaining / 60000);
    set('#countdown-days', String(Math.floor(minutes / 1440)).padStart(2, '0'));
    set('#countdown-hours', String(Math.floor(minutes / 60) % 24).padStart(2, '0'));
    set('#countdown-minutes', String(minutes % 60).padStart(2, '0'));
    const today = zonedParts(new Date(Date.now()));
    const isWeddingDay = ['year', 'month', 'day'].every(part => today[part] === dateParts[part]);
    set('#countdown-status', remaining === 0 ? (isWeddingDay ? 'Our beautiful day is here.' : 'A beautiful day. A lifetime of memories.') : remaining < 60000 ? 'Less than a minute until our beautiful beginning.' : 'Until we celebrate together.');
    return remaining;
  };
  const manageCountdown = () => {
    clearTimeout(countdownTimer);
    if (!countdownVisible || document.hidden || suspended) return;
    const remaining = renderCountdown();
    if (remaining > 0) countdownTimer = setTimeout(manageCountdown, Math.max(40, remaining % 60000 + 40));
  };
  renderCountdown();
  const countdownScene = $('#countdown-days')?.closest('section') || $('#countdown');
  if (countdownScene && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { countdownVisible = entry.isIntersecting; manageCountdown(); }), {rootMargin: '0px'});
    observer.observe(countdownScene);
  } else if (countdownScene) { countdownVisible = true; manageCountdown(); }

  const track = $('.timeline-track');
  let timelineVisible = false;
  let frame = 0;
  let listening = false;
  const updateTimeline = () => {
    frame = 0;
    if (!track || !timelineVisible || document.hidden || suspended) return;
    const rect = track.getBoundingClientRect();
    const progress = reduced.matches ? 1 : Math.max(0, Math.min(1, (innerHeight * .6 - rect.top) / Math.max(1, rect.height)));
    track.style.setProperty('--progress', progress.toFixed(4));
  };
  const scheduleTimeline = () => { if (!frame && timelineVisible && !document.hidden && !suspended) frame = requestAnimationFrame(updateTimeline); };
  const syncTimeline = () => {
    const active = timelineVisible && !document.hidden && !suspended && !reduced.matches;
    if (active !== listening) {
      window[active ? 'addEventListener' : 'removeEventListener']('scroll', scheduleTimeline, {passive: true});
      listening = active;
    }
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    updateTimeline();
  };
  if (track && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { timelineVisible = entry.isIntersecting; syncTimeline(); }), {rootMargin: '0px'});
    observer.observe($('#timeline') || track);
  } else if (track) { timelineVisible = true; syncTimeline(); }
  window.addEventListener('resize', scheduleTimeline, {passive: true});
  reduced.addEventListener('change', () => { revealForReducedMotion(); syncTimeline(); });
  const syncVisibility = () => { document.body.classList.toggle('is-hidden', document.hidden || suspended); manageCountdown(); syncTimeline(); };
  document.addEventListener('visibilitychange', syncVisibility);
  window.addEventListener('pagehide', () => { suspended = true; syncVisibility(); });
  window.addEventListener('pageshow', () => { suspended = false; syncVisibility(); });
  syncVisibility();

  ctx.onChange = () => { renderCountdown(); window.dispatchEvent(new Event('resize')); };
  ctx.ready();
})();
