(() => {
  'use strict';
  if (!window.SamaaTemplate) return;
  const q = (selector, root = document) => root.querySelector(selector);
  const finePointer = matchMedia('(pointer: fine)');
  const fan = q('.memory-fan');
  const section = q('.memories-section');
  const cards = [...fan.querySelectorAll('[data-samaa-photo]')];
  let photos = [];
  const clasp = q('#open-invitation');
  const explore = q('.scroll-cue');
  let active = 1;
  let drag = null;
  let suppressClickUntil = 0;

  function language() {
    const desktop = finePointer.matches;
    function label(selector, text) {
      const node = q(selector);
      if (!node.hasAttribute('data-ea-custom-text')) node.textContent = text;
    }
    label('#opening-gesture', desktop ? 'Click the pearl to open' : 'Tap the pearl to open');
    label('.explore-label', desktop ? 'Scroll down' : 'Swipe up');
    label('.scratch-label', desktop ? 'DRAG LEFT AND RIGHT' : 'WITH YOUR FINGER');
    if (!q('.date-medallion').classList.contains('date-revealed')) {
      label('[data-samaa-layer="date-instruction"]', desktop ? 'Drag across the gold to reveal our date.\nA little celebration is waiting.' : 'Rub the gold with your finger.\nA little celebration is waiting.');
    }
    label('.swipe-label', desktop ? 'Drag photos to browse' : 'Swipe to explore');
    label('.photo-tap-label', desktop ? 'Click a photo to enlarge' : 'Tap a photo to enlarge');
    if (!q('#reveal-date').disabled) label('#reveal-date', desktop ? 'Or click to reveal' : 'Or tap to reveal');
  }
  language();
  finePointer.addEventListener('change', language);
  function useClasp() { clasp.classList.add('gesture-used'); }
  clasp.addEventListener('pointerdown', useClasp, { passive: true });
  clasp.addEventListener('click', useClasp);

  function useExplore() {
    explore.classList.add('gesture-used');
    explore.setAttribute('aria-hidden', 'true');
    explore.tabIndex = -1;
  }
  explore.addEventListener('click', useExplore);
  window.addEventListener('scroll', () => {
    if (document.body.classList.contains('entered') && scrollY > 48) useExplore();
  }, { passive: true });

  function useGallery() { section.classList.add('gallery-used'); }
  function paint(index, focus = false) {
    if (!photos.length) return;
    active = (index + photos.length) % photos.length;
    photos.forEach((button, i) => {
      const offset = (i - active + photos.length) % photos.length;
      button.dataset.fanPosition = offset === 0 ? 'center' : offset === 1 ? 'right' : 'left';
    });
    q('#photo-position').textContent = `${active + 1} of ${photos.length}`;
    fan.dataset.activePhoto = photos[active].dataset.image;
    if (focus) photos[active].focus({ preventScroll: true });
  }
  function syncGallery() {
    const selected = photos[active];
    photos = cards.filter(button => !button.hidden);
    const previous = photos.indexOf(selected);
    paint(previous >= 0 ? previous : Math.min(1, photos.length - 1));
    q('.gallery-navigation').hidden = photos.length < 2;
    q('.swipe-label').hidden = photos.length < 2;
  }
  syncGallery();
  cards.forEach(button => button.setAttribute('aria-describedby', 'gallery-gesture'));
  document.addEventListener('samaa:configuration', () => { language(); syncGallery(); });

  fan.addEventListener('pointerdown', e => {
    if (photos.length < 2 || !e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, horizontal: false };
  }, { passive: true });
  window.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.horizontal && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      drag.horizontal = true;
      try { fan.setPointerCapture(e.pointerId); } catch { /* The browser may have cancelled a native pan. */ }
      fan.classList.add('fan-dragging');
    }
    if (!drag.horizontal) return;
    if (e.cancelable) e.preventDefault();
    fan.style.setProperty('--swipe-drag', `${Math.max(-22, Math.min(22, dx * .16))}px`);
  }, { passive: false });

  function endDrag(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.horizontal) {
      suppressClickUntil = performance.now() + 400;
      if (e.type !== 'pointercancel' && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        paint(active + (dx < 0 ? 1 : -1));
        useGallery();
      }
    }
    if (fan.hasPointerCapture(e.pointerId)) fan.releasePointerCapture(e.pointerId);
    drag = null;
    fan.classList.remove('fan-dragging');
    fan.style.setProperty('--swipe-drag', '0px');
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  fan.addEventListener('click', e => {
    if (performance.now() < suppressClickUntil) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const button = e.target.closest('[data-image]');
    if (button) { paint(photos.indexOf(button)); useGallery(); }
  }, true);
  fan.addEventListener('keydown', e => {
    if (photos.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    paint(active + (e.key === 'ArrowLeft' ? -1 : 1), true);
    useGallery();
  });
  q('#photo-previous')?.addEventListener('click', () => { paint(active - 1); useGallery(); });
  q('#photo-next')?.addEventListener('click', () => { paint(active + 1); useGallery(); });

  const coachObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const host = entry.target === fan ? section : q('.date-section');
      host.classList.add('gesture-ready');
      coachObserver.unobserve(entry.target);
    });
  }, { threshold: .5 });
  coachObserver.observe(fan);
  coachObserver.observe(q('.date-medallion'));
})();
