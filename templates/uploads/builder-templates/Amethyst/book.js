/* The heart book follows the reader. Its letter remains live, editable HTML. */
(function (root) {
  'use strict';
  let current;

  function init(ctx) {
    current?.destroy();
    const $ = id => document.getElementById(id);
    const book = $('heart-book'), media = $('book-media'), film = $('book-film'), poster = $('book-poster');
    const letter = $('family-letter'), read = $('read-letter');
    const gate = $('gate'), menu = $('nav-menu'), section = $('invitation');
    if (!book || !letter || !poster) return { reset() {}, destroy() {} };
    const reduced = ctx.reduced || root.matchMedia('(prefers-reduced-motion: reduce)');
    const assets = ctx.model?.assets || '/wedding-invitations/uploads/builder-templates/Amethyst/assets/';
    const closedSource = book.dataset.closedPoster || poster.getAttribute('src') || assets + 'book-closed.webp';
    const openSource = book.dataset.openPoster || assets + 'book-open.webp';
    const filmSource = film?.dataset.src || assets + 'book-open.mp4';
    const configuredOpenTime = Number(book.dataset.openTime || film?.dataset.openTime || 4.85);
    const openTime = Number.isFinite(configuredOpenTime) && configuredOpenTime >= 0 ? configuredOpenTime : 4.85;
    const disposers = [];
    let phase = 'closed', destroyed = false, visible = false, reading = false, playable = false;
    let suspended = false, replaying = false, heldFrame = false;
    let epoch = 0, playEpoch = 0, playingRequest = false, scrollFrame = 0, videoFrame = 0, watchdog = 0;
    let lastMediaTime = -1;
    const usesFrames = typeof film?.requestVideoFrameCallback === 'function';
    function listen(target, name, listener, options) {
      target?.addEventListener(name, listener, options);
      disposers.push(() => target?.removeEventListener(name, listener, options));
    }
    function dimensions() {
      const rect = book.getBoundingClientRect(), chapter = section?.getBoundingClientRect() || rect;
      const art = media?.getBoundingClientRect() || rect;
      const viewport = root.visualViewport, top = viewport?.offsetTop || 0;
      const height = viewport?.height || root.innerHeight || document.documentElement.clientHeight;
      const hidden = Boolean(book.closest('[hidden]'));
      // Keep the final page while any of its invitation section remains in view,
      // including the heading above and a longer live letter below the film.
      visible = !hidden && chapter.bottom > top && chapter.top < top + height && chapter.height > 0;
      // Wait for the physical page, independently of a possibly much taller
      // live letter. Keep the fixed controls clear. A short viewport can show
      // its largest useful portion without forcing scrolling or shrinking art.
      const readingTop = top + 12, readingBottom = top + height - 64;
      const available = Math.max(0, readingBottom - readingTop);
      const shown = Math.max(0, Math.min(art.bottom, readingBottom) - Math.max(art.top, readingTop));
      const target = Math.min(art.height, available);
      reading = visible && target > 0 && shown >= target * .98;
      // Once begun, tolerate a little continued scrolling; stop when a large
      // part of the scene has left, even if the growing letter is still visible.
      playable = visible && target > 0 && shown >= target * .75;
    }
    function layoutLetter() {
      const height = media?.getBoundingClientRect().height;
      if (!Number.isFinite(height) || height <= 0) return;
      book.style.setProperty('--book-art-height', height + 'px');
      // Measure live prose independently of the fixed film. The lower reading
      // surface may extend, but neither the film nor its poster is ever resized.
      book.classList.remove('is-extended');
      if (book.classList.contains('is-open') && letter.scrollHeight > height + 2) book.classList.add('is-extended');
    }
    function exposed() {
      return !destroyed && !suspended && !replaying && !document.hidden && (!gate || gate.hidden) && (!menu || menu.hidden) && !document.body?.classList.contains('dialog-open');
    }
    function canPlay() { return exposed() && playable && !reduced.matches && !ctx.cardPreview && phase === 'opening'; }
    function clearWatchdog() { if (watchdog) root.clearTimeout(watchdog); watchdog = 0; }
    function cancelFrame() {
      if (videoFrame && typeof film?.cancelVideoFrameCallback === 'function') film.cancelVideoFrameCallback(videoFrame);
      videoFrame = 0;
    }
    function pause() {
      ++playEpoch; playingRequest = false; clearWatchdog(); cancelFrame(); film?.pause(); book.classList.remove('is-playing');
    }
    function filmReady(ready) {
      film?.classList.toggle('ready', ready); film?.classList.toggle('is-ready', ready);
    }
    function releaseLetter() {
      book.classList.add('is-open'); letter.inert = false;
      layoutLetter();
      read?.setAttribute('aria-expanded', 'true');
      if (read) read.textContent = 'Read our letter';
    }
    function settleOpen({ keepFrame = false, focus = false } = {}) {
      if (destroyed) return;
      phase = 'open'; ++epoch; pause(); releaseLetter();
      heldFrame = Boolean(keepFrame && film?.classList.contains('ready'));
      poster.src = openSource;
      poster.alt = 'An open mauve invitation book with an embossed heart and gold edges';
      filmReady(heldFrame);
      // Ten milliseconds is shorter than one source frame. Seek inside the
      // final frame and retain the decoded video above the fallback poster for
      // this entire visit. Poster decoding must never replace that held frame.
      if (heldFrame && Number.isFinite(film.duration) && film.duration > 0) {
        try { film.currentTime = Math.max(0, film.duration - .01); }
        catch (_) { /* An already decoded final frame is safe to retain. */ }
      }
      if (focus) letter.focus({ preventScroll: true });
    }
    function reset() {
      if (destroyed) return;
      ++epoch; phase = 'closed'; heldFrame = false; pause(); lastMediaTime = -1;
      filmReady(false); book.classList.remove('is-open', 'is-extended'); letter.inert = true;
      poster.src = closedSource;
      poster.alt = 'An embossed heart on a gold-edged mauve invitation book';
      read?.setAttribute('aria-expanded', 'false');
      if (read) read.textContent = 'Open our letter';
      if (film) { try { film.currentTime = 0; } catch (_) { /* Metadata may not have arrived yet. */ } }
    }
    function watchProgress() {
      clearWatchdog(); if (!canPlay()) return;
      watchdog = root.setTimeout(() => {
        watchdog = 0; dimensions();
        if (canPlay()) settleOpen(); else sync();
      }, 8000);
    }
    function progress(mediaTime) {
      // A callback may already be queued when a retained video is rewound.
      // Neither an in-flight seek nor a frame from the old media clock proves
      // that this visit's cover has decoded.
      if (!canPlay() || !Number.isFinite(mediaTime) || film?.seeking || film?.readyState < 2 || Math.abs(film.currentTime - mediaTime) > .35) return;
      filmReady(true); book.classList.add('is-playing');
      if (mediaTime > lastMediaTime + 0.001) { lastMediaTime = mediaTime; watchProgress(); }
      if (mediaTime >= openTime) releaseLetter();
    }
    function queueVideoFrame() {
      if (!usesFrames || videoFrame || !canPlay()) return;
      const token = epoch;
      const handle = film.requestVideoFrameCallback((_now, metadata) => {
        if (videoFrame !== handle) return;
        videoFrame = 0;
        if (destroyed || token !== epoch || !canPlay()) return;
        progress(metadata.mediaTime); queueVideoFrame();
      });
      videoFrame = handle;
    }
    function fallbackProgress() {
      // On browsers with frame callbacks, media time alone does not prove that
      // the moving cover has decoded and been presented to the reader.
      if (!usesFrames && film && film.readyState >= 2 && !film.seeking) progress(film.currentTime);
    }
    function completedMedia() {
      if (!film || film.seeking || lastMediaTime < 0 || film.currentTime < openTime) return false;
      // A queued ended event from an earlier visit cannot finish an opening
      // that has merely reached the letter's earlier text-release timestamp.
      return !Number.isFinite(film.duration) || film.duration <= 0 || film.currentTime >= film.duration - .04;
    }
    function play() {
      if (!canPlay() || !film || playingRequest) return;
      if (film.error) { settleOpen(); return; }
      if (film.seeking) { if (!watchdog) watchProgress(); return; }
      if (film.ended && completedMedia()) { settleOpen({ keepFrame: true }); return; }
      if (!film.paused) { queueVideoFrame(); if (!watchdog) watchProgress(); return; }
      playingRequest = true; const token = ++playEpoch;
      watchProgress(); queueVideoFrame();
      try {
        Promise.resolve(film.play()).then(() => {
          if (destroyed || token !== playEpoch) { if (!canPlay()) film.pause(); return; }
          playingRequest = false;
          if (!canPlay()) { pause(); return; }
          fallbackProgress(); queueVideoFrame();
        }, () => {
          if (!destroyed && token === playEpoch && canPlay()) { playingRequest = false; settleOpen(); }
        });
      } catch (_) { playingRequest = false; if (canPlay()) settleOpen(); }
    }
    function begin() {
      if (phase !== 'closed' || !exposed() || !visible) return;
      if (reduced.matches || ctx.cardPreview || !film) { settleOpen(); return; }
      phase = 'opening'; ++epoch; lastMediaTime = -1;
      film.muted = true; film.playsInline = true; film.loop = false;
      // Retain the source between visits so scrolling back does not redownload it.
      if (!film.getAttribute('src')) film.src = filmSource;
      // Source assignment resets the playback rate in some browsers. Set both
      // after assigning it so first entry and every replay use the same pace.
      film.defaultPlaybackRate = 1; film.playbackRate = 1;
      try { film.currentTime = 0; } catch (_) { /* Start naturally when ready. */ }
      play();
    }
    function sync() {
      if (destroyed) return; dimensions(); layoutLetter();
      if (!visible) {
        if (!letter.contains(document.activeElement)) { if (phase !== 'closed') reset(); else pause(); }
        else pause();
        return;
      }
      if (!exposed()) { pause(); return; }
      if (reduced.matches || ctx.cardPreview) { if (phase !== 'open' || heldFrame) settleOpen(); return; }
      if (phase === 'closed' && reading) begin();
      else if (phase === 'opening') { if (playable) play(); else pause(); }
    }
    function schedule() { if (!destroyed && !scrollFrame) scrollFrame = root.requestAnimationFrame(() => { scrollFrame = 0; sync(); }); }
    function destroy() {
      if (destroyed) return;
      pause(); destroyed = true; ++epoch;
      if (scrollFrame) root.cancelAnimationFrame(scrollFrame); scrollFrame = 0;
      disposers.splice(0).forEach(dispose => dispose());
      mutations?.disconnect(); intersection?.disconnect(); resize?.disconnect();
    }

    const mutations = typeof MutationObserver === 'function' ? new MutationObserver(schedule) : null;
    if (gate) mutations?.observe(gate, { attributes: true, attributeFilter: ['hidden'] });
    if (menu) mutations?.observe(menu, { attributes: true, attributeFilter: ['hidden'] });
    if (document.body) mutations?.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    if (section) mutations?.observe(section, { attributes: true, attributeFilter: ['hidden'] });
    const intersection = typeof IntersectionObserver === 'function' ? new IntersectionObserver(sync, { threshold: [0, 0.25, 0.7, 1] }) : null;
    intersection?.observe(book); if (media) intersection?.observe(media); if (section) intersection?.observe(section);
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    resize?.observe(book); if (media) resize?.observe(media); resize?.observe(letter);
    read?.setAttribute('aria-controls', 'family-letter');
    listen(read, 'click', () => { settleOpen({ keepFrame: heldFrame, focus: true }); });
    listen(root, 'scroll', schedule, { passive: true }); listen(root, 'resize', schedule, { passive: true });
    listen(root, 'orientationchange', schedule);
    listen(root.visualViewport, 'resize', schedule); listen(root.visualViewport, 'scroll', schedule);
    listen(root, 'invitation:replay', () => { replaying = true; pause(); });
    listen(root, 'invitation:entered', () => { replaying = false; sync(); });
    listen(root, 'pagehide', () => { suspended = true; pause(); });
    listen(root, 'pageshow', () => { suspended = false; sync(); });
    listen(document, 'visibilitychange', sync); listen(reduced, 'change', sync);
    listen(document, 'click', schedule); listen(document, 'keydown', schedule);
    listen(letter, 'focusout', schedule);
    listen(film, 'playing', () => { if (canPlay()) { fallbackProgress(); queueVideoFrame(); } else film?.pause(); });
    listen(film, 'loadeddata', fallbackProgress); listen(film, 'timeupdate', fallbackProgress);
    listen(film, 'seeking', () => { if (phase === 'opening') { filmReady(false); cancelFrame(); } });
    listen(film, 'seeked', () => { fallbackProgress(); if (canPlay()) play(); });
    listen(film, 'ended', () => {
      if (phase === 'opening' && canPlay() && completedMedia()) {
        settleOpen({ keepFrame: Boolean(film?.classList.contains('ready')) });
      }
    });
    listen(film, 'error', () => { if ((phase === 'opening' && canPlay()) || heldFrame) settleOpen(); });
    // Waiting/stalled events do not extend the deadline: only advancing visible
    // media does. Repeated network events therefore cannot trap the live letter.
    listen(film, 'waiting', () => { if (canPlay() && !watchdog) watchProgress(); });
    listen(film, 'stalled', () => { if (canPlay() && !watchdog) watchProgress(); });
    reset(); sync();
    current = { reset, destroy };
    return current;
  }
  root.AmethystBook = { init };
})(window);
