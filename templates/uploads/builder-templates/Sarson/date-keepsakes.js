export function startCalendar(calendar, signal, staticView) {
  const section = calendar.closest('.sa-date-chapter');
  const panel = section.querySelector('.sa-date-composition');
  const stitch = calendar.querySelector('.sa-date-stamp');
  const days = [...calendar.querySelectorAll('li[data-day]')].slice(0, Number(calendar.dataset.day));
  if (!days.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const travelMs = 5200;
  let points = [], elapsed = 0, direction = 1, nearestDay = 0;
  let frame = 0, measureFrame = 0, previous = null, lastY = scrollY, lastScroll = -Infinity;
  let waitingForGesture = true, viewportWidth = 0;
  let onScreen = false, dateRevealed = false, leavingForFamily = false;
  let fullRunway = 0, runway = 0, viewportHeight = 0;
  let geometryDirty = true, gridReadable = false, exitSide = 'below';

  function setRunway(value) {
    const pixels = Math.round(value);
    if (pixels === runway) return;
    runway = pixels;
    section.style.setProperty('--sa-reading-runway', pixels + 'px');
  }

  function measure() {
    measureFrame = 0;
    if (signal.aborted || !calendar.offsetWidth) return;
    const width = document.documentElement.clientWidth;
    if (width !== viewportWidth) { waitingForGesture = true; direction = 1; viewportWidth = width; }
    viewportHeight = window.visualViewport?.height ?? document.documentElement.clientHeight;
    const fits = !(staticView || reduced.matches) && panel.offsetHeight + 16 < viewportHeight;
    const nextRunway = fits ? Math.round(Math.max(0, 1960 - (viewportHeight - 265))) : 0;
    section.toggleAttribute('data-reading-room', fits);
    section.style.setProperty('--sa-panel-height', panel.offsetHeight + 'px');
    section.style.setProperty('--sa-panel-top', Math.max(8,(viewportHeight - panel.offsetHeight) / 2) + 'px');
    if (nextRunway !== fullRunway) {
      const alreadyShortened = runway < fullRunway;
      fullRunway = nextRunway;
      setRunway(alreadyShortened ? Math.min(runway, fullRunway) : fullRunway);
    }
    const card = calendar.getBoundingClientRect();
    let distance = 0;
    let last = null;
    points = days.map(day => {
      const rect = day.getBoundingClientRect();
      const x = rect.left + rect.width / 2 - card.left - calendar.clientLeft;
      const y = rect.top + rect.height / 2 - card.top - calendar.clientTop;
      const wrap = last !== null && x < last.x;
      if (last) distance += wrap ? 3.2 : 1;
      last = {x, y, distance, wrap};
      return last;
    });
    for (const point of points) point.time = distance ? travelMs * point.distance / distance : 0;
    paint();
    geometryDirty = true;
    schedule();
  }

  function paint() {
    if (!points.length) return;
    let end = points.findIndex(point => point.time >= elapsed);
    if (end < 0) end = points.length - 1;
    const start = Math.max(0,end - 1), to = points[end], from = points[start];
    const fraction = (elapsed - from.time) / (to.time - from.time || 1);
    nearestDay = fraction < .5 ? start : end;
    // Lift the stitch off Saturday and set it down on Sunday. The invisible
    // handoff retraces on rewind, without circling a date in another week.
    const ink = to.wrap ? Math.min(1,Math.max(0,(Math.abs(fraction - .5) - .06) / .38)) : 1;
    const x = to.wrap ? points[nearestDay].x : from.x + (to.x - from.x) * fraction;
    const y = to.wrap ? points[nearestDay].y - (1 - ink) * 3 : from.y + (to.y - from.y) * fraction;
    stitch.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) translate(-50%,-45%)';
    stitch.style.setProperty('--sa-stitch-ink',ink.toFixed(3));
    calendar.dataset.stitchDay = String(nearestDay + 1);
    if (elapsed === travelMs) dateRevealed = true;
    calendar.toggleAttribute('data-date-revealed',dateRevealed);
    calendar.toggleAttribute('data-held', elapsed === travelMs);
  }

  function geometry() {
    const visual = window.visualViewport;
    const top = visual?.offsetTop ?? 0;
    const height = visual?.height ?? document.documentElement.clientHeight;
    const margin = Math.min(58, height * .075);
    const first = days[0].getBoundingClientRect(), row = days[days.length - 1].getBoundingClientRect();
    const rowVisible = row.height > 0 && row.top >= top + margin && row.bottom <= top + height - margin;
    // When a tall grid spans the whole screen, use the wedding row as the anchor.
    gridReadable = rowVisible && (first.top >= top + 4 || row.bottom - first.top > height - margin - 4);
    // A reader returning from the programme sees the finished date while
    // the calendar is centred. Unstitch it as the panel moves toward Family.
    const panelTop = panel.getBoundingClientRect().top;
    const restingTop = Math.max(8,(height - panel.offsetHeight) / 2);
    leavingForFamily = panelTop > top + restingTop + Math.max(22,height * .055);
    calendar.toggleAttribute('data-visible-row', rowVisible);
    if (!rowVisible) {
      const side = row.top < top + margin ? 'above' : 'below';
      if (onScreen || side !== exitSide) {
        // Resizing can briefly push the row outside the viewport. A guest
        // who was reading the wedding date should find it in the same place.
        if (side === 'below' && (!waitingForGesture || section.getBoundingClientRect().top >= top + height)) dateRevealed = false;
        exitSide = side;
        elapsed = (staticView || reduced.matches) ? travelMs : 0;
        paint();
      }
      onScreen = false;
    } else if (!onScreen) {
      const returning = exitSide === 'above' && !waitingForGesture;
      elapsed = (staticView || reduced.matches) || returning || (waitingForGesture && dateRevealed) ? travelMs : 0;
      direction = returning ? -1 : 1;
      previous = null;
      onScreen = true;
      paint();
    }
    // Restore the full track only when the whole chapter is ahead of the reader.
    if (runway < fullRunway && section.getBoundingClientRect().top >= top + height - 1) setRunway(fullRunway);
  }

  function releaseRunway() {
    if (!runway) return;
    const unused = section.getBoundingClientRect().bottom - parseFloat(getComputedStyle(section).paddingBottom) - panel.getBoundingClientRect().bottom;
    // A guest who already watched the full journey can leave on the next swipe.
    setRunway(Math.max(0, runway - Math.max(0, unused - Math.min(180,viewportHeight * .26))));
  }

  function schedule() {
    if (!signal.aborted && !frame && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    if (document.hidden) return;
    if (calendar.offsetWidth && viewportWidth !== document.documentElement.clientWidth) {
      queueMeasure();
      return;
    }
    if (geometryDirty) { geometry(); geometryDirty = false; }
    const dt = previous === null ? 0 : Math.max(0,Math.min(160,now - previous));
    previous = now;
    let next = elapsed;
    const reversing = !waitingForGesture && direction < 0 && (elapsed < travelMs || leavingForFamily);
    if ((staticView || reduced.matches) || days.length === 1) next = travelMs;
    else if (gridReadable && direction > 0) next = Math.min(travelMs,elapsed + dt);
    else if (gridReadable && reversing) {
      if (now - lastScroll < 125) next = Math.max(0,elapsed - dt);
      else {
        // After the finger lifts, finish the short stitch onto a printed
        // number. Keep that exact pose until the next scroll gesture.
        const target = points[nearestDay].time;
        next = elapsed + Math.sign(target - elapsed) * Math.min(Math.abs(target - elapsed),dt * 1.6);
      }
    }
    const moved = next !== elapsed;
    if (moved) {
      elapsed = next;
      paint();
      if (elapsed === travelMs && !(staticView || reduced.matches)) releaseRunway();
    }
    if (!(staticView || reduced.matches) && gridReadable && (direction > 0 && elapsed < travelMs || reversing && (moved || dt === 0))) schedule();
    else previous = null;
  }
  function scroll() {
    const y = scrollY;
    const delta = y - lastY;
    if (Math.abs(delta) >= 3) {
      // The browser can adjust its scroll anchor while fonts and preceding
      // cloth tracks settle on a cold chapter link. Only the guest reverses it.
      if (!waitingForGesture) direction = delta > 0 ? 1 : -1;
      lastY = y;
      lastScroll = performance.now();
    }
    geometryDirty = true;
    schedule();
  }

  calendar.setAttribute('data-live', '');
  function queueMeasure() {
    if (!signal.aborted && !measureFrame) measureFrame = requestAnimationFrame(measure);
  }
  function guestNavigation() { waitingForGesture = false; }
  measure();
  const resize = new ResizeObserver(queueMeasure);
  resize.observe(panel);
  resize.observe(section.parentElement);
  document.fonts?.ready.then(queueMeasure);
  // Read the cells themselves in the scroll/layout frame. A chapter link
  // can open the book and scroll before an intersection observer delivers.
  document.addEventListener('sarson:ready',queueMeasure,{once:true,signal});
  window.addEventListener('scroll',scroll,{passive:true,signal});
  for (const event of ['wheel','touchstart','pointerdown','keydown']) {
    window.addEventListener(event,guestNavigation,{passive:true,signal});
  }
  document.addEventListener('sarson:chapter-arrival', event => {
    if (event.detail?.id !== 'date') return;
    waitingForGesture = true;
    direction = 1;
    lastY = scrollY;
    queueMeasure();
  }, {signal});
  window.addEventListener('resize',queueMeasure,{passive:true,signal});
  window.visualViewport?.addEventListener('resize',queueMeasure,{passive:true,signal});
  reduced.addEventListener('change', () => {
    elapsed = (staticView || reduced.matches) ? travelMs : 0;
    dateRevealed = (staticView || reduced.matches);direction = 1;previous = null;
    measure();
  }, {signal});
  document.addEventListener('visibilitychange', () => {
    previous = null;
    calendar.toggleAttribute('data-sleep',document.hidden);
    if (document.hidden) {cancelAnimationFrame(frame);frame = 0;}
    else {geometryDirty = true;schedule();}
  }, {signal});
  signal.addEventListener('abort', () => {
    resize.disconnect();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(measureFrame);
  }, {once:true,signal});
}
