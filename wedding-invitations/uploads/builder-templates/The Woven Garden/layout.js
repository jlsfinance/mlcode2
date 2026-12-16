/* Natural-flow paper chapters. Only the viewport opening and its edge join need measurement. */
(() => {
  const hero = document.querySelector('#opening');
  const copy = document.querySelector('#hero-copy');
  const invitation = document.querySelector('#invitation');
  if (!hero || !copy || !invitation) return;
  let frame = 0;
  function fit() {
    frame = 0;
    const longNames = [...copy.querySelectorAll('h1 span')].some(el => el.textContent.length > 18);
    document.body.classList.toggle('has-long-names', longNames);
    hero.classList.toggle('hero-expanded', longNames);
    const height = Math.round(hero.getBoundingClientRect().height);
    const value = `${height}px`;
    if (invitation.style.getPropertyValue('--opening-height') !== value) invitation.style.setProperty('--opening-height', value);
  }
  function queue() { if (!frame) frame = requestAnimationFrame(fit); }
  document.fonts?.ready.then(queue);
  window.addEventListener('resize', queue, { passive: true });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(queue);
    observer.observe(hero); observer.observe(copy);
  }
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries => entries.forEach(entry => hero.classList.toggle('hero-in-view', entry.isIntersecting)));
    visibility.observe(hero);
  } else hero.classList.add('hero-in-view');
  hero.addEventListener('woven:opened', queue);
  queue();
})();
