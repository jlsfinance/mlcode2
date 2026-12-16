import { initReply } from './reply.js';

export function initLower(context) {
  const releaseReply = initReply(context);
  const gallery = document.getElementById('print-lightbox');
  const photos = [...document.querySelectorAll('[data-print-photo]')];
  if (!gallery || !photos.length) return releaseReply;
  const image = gallery.querySelector('#print-full');
  const caption = gallery.querySelector('#print-title');
  const count = gallery.querySelector('#print-count');
  const close = gallery.querySelector('.close-print');
  const events = new AbortController();
  const options = { signal: events.signal };
  const previousImage = new Image();
  previousImage.className = 'nc-previous-print';
  previousImage.alt = '';
  previousImage.setAttribute('aria-hidden', 'true');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let dissolve = null, paintVersion = 0;
  let current = 0, opener = null, touch = null;

  function clearDissolve() {
    if (dissolve) dissolve.onfinish = null;
    dissolve?.cancel();
    dissolve = null;
    previousImage.remove();
  }

  function paint(index) {
    const version = ++paintVersion;
    current = (index + photos.length) % photos.length;
    const thumb = photos[current].querySelector('img');
    const nextSrc = thumb.currentSrc || thumb.src;
    const previousSrc = image.src;
    const animate = gallery.open && previousSrc && nextSrc !== previousSrc &&
      !reduced.matches && !document.body.matches('.gentle,.paused-by-user');
    // Going straight back mid-dissolve preserves the amount of each photograph already on screen.
    const alpha = previousImage.isConnected && previousImage.src === nextSrc
      ? 1 - Number(getComputedStyle(previousImage).opacity) : 1;
    clearDissolve();
    if (animate && alpha > .01) {
      previousImage.src = previousSrc;
      previousImage.style.opacity = String(alpha);
      image.after(previousImage);
    }
    image.src = nextSrc;
    image.alt = thumb.alt;
    caption.textContent = photos[current].closest('figure').querySelector('figcaption').textContent || thumb.alt;
    count.textContent = (current + 1) + ' / ' + photos.length;
    if (!previousImage.isConnected) return;
    const finishPaint = () => {
      if (version !== paintVersion || !gallery.open || !previousImage.isConnected || dissolve) return;
      dissolve = previousImage.animate([{opacity: alpha}, {opacity: 0}], {
        duration: 380 * alpha, easing: 'ease-in-out', fill: 'forwards',
      });
      dissolve.onfinish = clearDissolve;
    };
    if (image.complete && image.naturalWidth) finishPaint();
    else image.decode().then(finishPaint, finishPaint);
  }
  for (const [index, button] of photos.entries()) button.addEventListener('click', () => {
    opener = button;
    paint(index);
    gallery.showModal();
    close.focus({ preventScroll: true });
  }, options);
  close.addEventListener('click', () => gallery.close(), options);
  gallery.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click',
    () => paint(current + Number(button.dataset.step)), options));
  // A touch browser can consume the first synthetic click after a swipe.
  // Activate controls on a release over the same button and suppress its
  // compatibility click. Mouse, keyboard and assistive input use click.
  gallery.addEventListener('touchend', event => {
    const button = event.target.closest('button');
    if (!button || event.touches.length || event.changedTouches.length !== 1) return;
    const point = event.changedTouches[0];
    if (!button.contains(document.elementFromPoint(point.clientX, point.clientY))) return;
    event.preventDefault();
    button.click();
  }, { ...options, passive: false });
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    paint(current + (event.key === 'ArrowLeft' ? -1 : 1));
  }, options);
  gallery.addEventListener('click', event => {
    if (event.target !== gallery) return;
    const rect = gallery.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) gallery.close();
  }, options);
  gallery.addEventListener('close', () => {
    clearDissolve();
    touch = null;
    opener?.focus({ preventScroll: true });
    opener = null;
  }, options);
  image.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? [event.touches[0].clientX, event.touches[0].clientY] : null;
  }, { ...options, passive: true });
  image.addEventListener('touchend', event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch[0];
    const dy = event.changedTouches[0].clientY - touch[1];
    touch = null;
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.5) paint(current + (dx < 0 ? 1 : -1));
  }, { ...options, passive: true });
  return () => {
    clearDissolve();
    if (gallery.open) gallery.close();
    events.abort();
    releaseReply();
  };
}
