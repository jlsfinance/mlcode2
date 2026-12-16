// Opening states stay in the first viewport, independently of page scroll.
export function createRangMahalOpening({ skipMotion, onChange = () => {}, signal }) {
  const root = document.documentElement;
  const stage = document.getElementById('beginning');
  const controls = document.getElementById('opening');
  const gate = document.getElementById('open-gate');
  const skip = document.getElementById('skip-opening');
  const film = document.getElementById('opening-film');
  const arrival = document.getElementById('arrival');
  const cue = stage.querySelector('.wander');
  const chapters = document.querySelectorAll('[data-after-entry]');
  const landscape = matchMedia('(orientation: landscape)');
  const finePointer = matchMedia('(pointer: fine)');
  let attempt = 0;
  let playbackGeneration = 0;
  let timeout;
  let lastProgress = 0;
  let moveFocus = false;
  let pose = 0;

  const isArrived = () => root.dataset.entry === 'arrived';
  const isPlaying = () => root.dataset.entry === 'travelling';

  function paint(state) {
    const arrived = state === 'arrived';
    root.dataset.entry = state;
    controls.hidden = arrived;
    gate.disabled = state === 'travelling';
    gate.hidden = state === 'closed' && pose > 0;
    arrival.inert = !arrived;
    cue.inert = !arrived;
    chapters.forEach(chapter => { chapter.inert = !arrived; });
    document.body.classList.toggle('entered', arrived);
    onChange();
  }

  function finish({ reveal = false, focus = false } = {}) {
    if (signal?.aborted || isArrived()) return;
    attempt++;
    playbackGeneration++;
    clearTimeout(timeout);
    film.pause();
    stage.classList.remove('has-entry-frame');
    stage.classList.toggle('reveal-arrival', reveal);
    paint('arrived');
    if (focus) arrival.focus({ preventScroll: true });
  }

  function prepareFilm() {
    const source = landscape.matches ? film.dataset.landscape : film.dataset.portrait;
    if (film.getAttribute('src') === source && !film.error) return;
    film.src = source;
    film.load();
  }

  function seekClosedFrame() {
    if (root.dataset.entry !== 'closed' || film.readyState < 1) return;
    film.currentTime = pose * Math.max(0, film.duration - 1 / 24);
  }

  function open({ focus = false, previewPose = 0 } = {}) {
    attempt++;
    playbackGeneration++;
    clearTimeout(timeout);
    film.pause();
    stage.classList.remove('has-entry-frame', 'reveal-arrival');
    pose = Number.isFinite(previewPose) ? Math.min(1, Math.max(0, previewPose)) : 0;
    paint('closed');
    scrollTo({ top: 0, left: 0, behavior: 'instant' });
    prepareFilm();
    seekClosedFrame();
    if (focus) gate.focus({ preventScroll: true });
  }

  function play() {
    if (!isPlaying() || document.hidden) return;
    const playback = attempt;
    const generation = ++playbackGeneration;
    const fallback = () => {
      if (playback === attempt && generation === playbackGeneration && isPlaying() && !document.hidden) {
        finish({ focus: moveFocus });
      }
    };
    clearTimeout(timeout);
    // Only a stalled film should fall back. A slow download can legitimately
    // use most of the original 13 seconds before the first moving frame.
    lastProgress = performance.now();
    timeout = setTimeout(function checkProgress() {
      const remaining = 13000 - (performance.now() - lastProgress);
      if (remaining > 0) timeout = setTimeout(checkProgress, remaining);
      else fallback();
    }, 13000);
    film.play().catch(fallback);
  }

  function start(event) {
    if (root.dataset.entry !== 'closed') return;
    moveFocus = event.detail === 0;
    if (skipMotion() || film.error) {
      finish({ focus: moveFocus });
      return;
    }
    if (film.readyState >= 1) film.currentTime = 0;
    paint('travelling');
    if (moveFocus) skip.focus({ preventScroll: true });
    play();
  }

  function syncMotion() {
    if (!isPlaying()) return;
    if (skipMotion()) {
      finish({ focus: moveFocus });
    } else if (document.hidden) {
      playbackGeneration++;
      clearTimeout(timeout);
      film.pause();
    } else if (film.paused) {
      play();
    }
  }

  signal?.addEventListener('abort', () => {
    attempt++;
    playbackGeneration++;
    clearTimeout(timeout);
    film.pause();
    film.removeAttribute('src');
    film.load();
  }, { once: true });
  gate.addEventListener('click', start);
  skip.addEventListener('click', event => finish({ focus: event.detail === 0 }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !isArrived()) {
      event.preventDefault();
      finish({ focus: true });
    }
  }, { signal });
  document.addEventListener('visibilitychange', syncMotion, { signal });
  landscape.addEventListener('change', () => {
    if (root.dataset.entry === 'closed') prepareFilm();
  }, { signal });
  const setGateLabel = () => {
    if (signal?.aborted || !gate.querySelector('.gate-label')) return;
    gate.querySelector('.gate-label').textContent = finePointer.matches
      ? 'Click the ring to open'
      : 'Touch the ring to open';
  };
  finePointer.addEventListener('change', setGateLabel, { signal });
  setGateLabel();

  film.addEventListener('loadedmetadata', seekClosedFrame);
  function noteProgress() {
    if (isPlaying() && !document.hidden) lastProgress = performance.now();
  }
  film.addEventListener('progress', noteProgress, { signal });
  film.addEventListener('timeupdate', noteProgress, { signal });
  film.addEventListener('seeked', () => {
    if (root.dataset.entry === 'closed' && pose > 0) stage.classList.add('has-entry-frame');
  });
  film.addEventListener('playing', () => {
    if (isPlaying()) stage.classList.add('has-entry-frame');
  });
  film.addEventListener('ended', () => {
    if (isPlaying()) finish({ reveal: true, focus: moveFocus });
  });
  film.addEventListener('error', () => {
    if (!signal?.aborted && isPlaying() && film.error) finish({ focus: moveFocus });
  });

  return { finish, isArrived, open, syncMotion };
}
