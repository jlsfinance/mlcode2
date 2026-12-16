/* Measure the real typeset names, including a custom font and any styled
   ranges. A cover's room is the portion above its date, portrait or clasp. */
(() => {
  'use strict';
  const frames = [...document.querySelectorAll('[data-name-frame]')];
  if (!frames.length) return;
  function fit(frame) {
    const first = frame.querySelector('[data-bride]');
    const second = frame.querySelector('[data-groom]');
    if (!first || !second || !frame.clientWidth) return;
    frame.removeAttribute('data-name-stack');
    frame.removeAttribute('data-name-scroll');
    const names = [first, second];
    const width = Math.min(frame.clientWidth, frame.parentElement.clientWidth);
    const room = Math.floor(document.documentElement.clientHeight * Number(frame.dataset.nameFrame) / 100);
    // overflow-wrap can put the last letter on its own line with zero
    // horizontal overflow. Check the actual line boxes before accepting.
    const natural = names.every(el => {
      if (el.hidden) return true;
      const text = document.createRange();
      text.selectNodeContents(el);
      const boxes = Array.from(text.getClientRects()).filter(rect => rect.width > 0 && rect.height > 0);
      const firstBox = boxes[0];
      return el.scrollWidth <= el.clientWidth + 1 && boxes.every(rect =>
        Math.abs(rect.top + rect.bottom - firstBox.top - firstBox.bottom) <
          Math.max(firstBox.height, rect.height));
    });
    if (natural && frame.scrollWidth <= width + 1 && frame.offsetHeight <= room + 2 &&
        names.every(el => el.textContent.trim().length <= 12) &&
        !names.some(el => el.style.scale) && !frame.style.scale) return;

    frame.setAttribute('data-name-stack', '');
    frame.style.setProperty('--ea-name-room', room + 'px');
    // Start with two balanced lines of type separated by the original
    // ampersand. Only use a second line per partner if a single line would
    // have to be too small. offsetHeight ignores any moving camera or fold.
    const max = Math.max(16, Math.floor(Math.min(width * .14, room / 3)));
    function largest(min, max, lines) {
      let best = 0;
      while (min <= max) {
        const px = (min + max) >> 1;
        frame.style.setProperty('--ea-name-size', px + 'px');
        const fits = frame.offsetHeight <= room && names.every(el => {
          const line = parseFloat(getComputedStyle(el).lineHeight);
          return el.scrollWidth <= el.clientWidth + 1 && el.offsetHeight <= Math.ceil(line * lines) + 1;
        });
        if (fits) { best = px; min = px + 1; }
        else max = px - 1;
      }
      return best;
    }
    const floor = Math.min(max, Math.max(18, Math.round(width * .06)));
    const size = largest(floor, max, 1) || largest(14, max, 2) || largest(14, max, Infinity) || 14;
    frame.style.setProperty('--ea-name-size', size + 'px');
    if (frame.offsetHeight > room + 2) frame.setAttribute('data-name-scroll', '');
  }
  let pending;
  function schedule() {
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      frames.forEach(fit);
    });
  }
  const updates = new MutationObserver(schedule);
  const sizes = new ResizeObserver(schedule);
  for (const frame of frames) {
    updates.observe(frame, { subtree: true, childList: true, characterData: true });
    sizes.observe(frame);
  }
  document.fonts?.addEventListener('loadingdone', schedule);
  document.addEventListener('ea:typeset', schedule);
  addEventListener('resize', schedule);
  schedule();
})();
