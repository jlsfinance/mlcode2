(() => {
  'use strict';

  const stage = document.getElementById('opening-stage');
  if (!stage) return;
  const envelope = document.getElementById('opening-envelope');
  const open = document.getElementById('open-invitation');
  const cardArt = stage.querySelector('.card-surface');
  const copy = document.getElementById('invitation-copy');
  const title = document.getElementById('invitation-title');
  const controls = document.getElementById('opening-controls');
  const replay = document.getElementById('replay-opening');
  const music = document.getElementById('music-control');
  const audio = document.getElementById('invitation-music');
  const runtime = window.MotiInvitation;
  const coverLogos = window.MotiCoverLogos;
  const params = new URLSearchParams(window.EA_RENDER_QUERY || location.search);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const silent = params.get('silent') === '1' || runtime?.silent ||
    ['silentPreview', 'cardPreview', 'staticPreview', 'builder', 'preview'].some(key => params.has(key));
  const fullDemo = params.get('demo') === '1' && !params.has('public') && !window.EA_PUBLIC_PROJECT;
  const publishedGuest = window.EA_PUBLIC_PROJECT?.status === 'published';
  const automaticGuestMusic = publishedGuest && !runtime?.manualMusic;
  const preparationLimit = 1400;
  const decodeArtwork = image => image.decode().then(() => true, () => false);
  let cardReady = false, baseReady = false, classicReady = false, frameReady = false;
  let preparing, finishTimer, coverWait;
  const cardArtwork = decodeArtwork(cardArt).then(ready => { cardReady = ready; return ready; });
  const envelopeArtwork = Array.from(envelope.querySelectorAll('img'), decodeArtwork);
  const baseArtwork = Promise.all([cardArtwork, ...envelopeArtwork]).then(results => {
    baseReady = results.every(Boolean);
    return baseReady;
  });
  const classicPictures = Array.from(stage.querySelectorAll('.ribbon img, .foil img'), decodeArtwork);
  const classicArtwork = Promise.all([baseArtwork, ...classicPictures]).then(results => {
    classicReady = results.every(Boolean);
    return classicReady;
  });
  const artwork = window.motiRibbonFramesReady ? window.motiRibbonFramesReady.then(ready => {
    frameReady = ready;
    return ready ? baseArtwork : classicArtwork;
  }) : classicArtwork;

  stage.tabIndex = -1;
  audio.volume = .45;
  const suppressed = () => silent || window.EAMusic?.suppressesNative();
  window.EAMusic?.registerNative(() => { audio.pause(); });

  function syncControls() {
    if (silent || music.dataset.eaAdopted === undefined) music.hidden = suppressed() || !audio.getAttribute('src');
    controls.hidden = stage.dataset.motiScene !== 'open' || params.get('controls') === '0' || (music.hidden && !replay);
  }

  function showMusicState() {
    if (suppressed()) return;
    const label = audio.paused ? 'Play music' : audio.muted ? 'Unmute music' : 'Mute music';
    music.setAttribute('aria-label', label);
    music.title = label;
    music.toggleAttribute('data-muted', audio.muted || audio.paused);
  }

  function playMusic() {
    if (!suppressed() && !document.hidden && !audio.muted && audio.getAttribute('src') && audio.paused) audio.play().catch(showMusicState);
  }

  function retryGuestMusic(event) {
    if (event.isTrusted && !event.repeat && !music.contains(event.target) && !replay?.contains(event.target)) playMusic();
  }

  function cancelCoverWait() {
    if (coverWait) clearTimeout(coverWait.timer);
    coverWait = undefined;
  }

  function showCard(focus = false, artworkFallback = false) {
    cancelCoverWait();
    coverLogos?.seal();
    if (preparing) clearTimeout(preparing.timer);
    preparing = null;
    clearTimeout(finishTimer);
    finishTimer = undefined;
    stage.removeAttribute('aria-busy');
    cardArt.hidden = artworkFallback && !cardReady;
    envelope.hidden = true;
    copy.inert = false;
    copy.removeAttribute('aria-hidden');
    stage.dataset.motiScene = 'open';
    syncControls();
    if (focus) title.focus({ preventScroll: true });
  }

  function showCardWhenReady(focus = false, artworkFallback = false) {
    if (!coverLogos?.pending) {
      showCard(focus, artworkFallback);
      return;
    }
    if (coverWait) return;
    if (preparing) clearTimeout(preparing.timer);
    preparing = null;
    stage.setAttribute('aria-busy', 'true');
    const request = {};
    coverWait = request;
    const finish = () => {
      if (coverWait === request) showCard(focus, artworkFallback);
    };
    request.timer = setTimeout(finish, preparationLimit);
    coverLogos.whenReady().then(finish);
  }

  function showEnvelope(focus = false) {
    cancelCoverWait();
    stage.dataset.motiScene = 'closed';
    envelope.hidden = false;
    open.setAttribute('aria-expanded', 'false');
    open.disabled = false;
    cardArt.hidden = false;
    copy.inert = true;
    copy.setAttribute('aria-hidden', 'true');
    controls.hidden = true;
    if (focus) open.focus({ preventScroll: true });
  }

  function finishPreparation(request, ready) {
    if (preparing !== request) return;
    if (!ready || reducedMotion.matches) {
      showCardWhenReady(true, !ready);
      return;
    }
    clearTimeout(request.timer);
    preparing = null;
    stage.dataset.motiScene = 'opening';
    const ink = copy.getAnimations?.().find(animation => animation.animationName === 'ink-appears');
    const endTime = ink?.effect?.getComputedTiming().endTime;
    // Read the active animation after the scene change so the fallback cannot cut it short.
    const openDuration = Number.isFinite(endTime) && endTime > 0 ? Math.ceil(endTime) : 14000;
    finishTimer = setTimeout(() => showCard(true), openDuration + 100);
  }

  copy.addEventListener('animationstart', event => {
    if (event.target === copy && event.animationName === 'ink-appears') coverLogos?.seal();
  });
  copy.addEventListener('animationend', event => {
    if (finishTimer && event.target === copy && event.animationName === 'ink-appears' && stage.dataset.motiScene === 'opening') {
      showCard(true);
    }
  });

  envelope.addEventListener('click', () => {
    if (open.disabled || stage.dataset.motiScene !== 'closed') return;
    // Keep the soundtrack inside the activating gesture, independent of decoding.
    if (!runtime?.manualMusic && !automaticGuestMusic) playMusic();
    open.blur();
    open.setAttribute('aria-expanded', 'true');
    open.disabled = true;
    if (reducedMotion.matches && cardReady) { showCardWhenReady(true); return; }
    stage.setAttribute('aria-busy', 'true');
    const request = {};
    preparing = request;
    request.timer = setTimeout(() => {
      const ready = reducedMotion.matches ? cardReady : classicReady || (baseReady && frameReady);
      finishPreparation(request, ready);
    }, preparationLimit);
    (reducedMotion.matches ? cardArtwork : artwork).then(ready => finishPreparation(request, ready));
  });

  replay?.addEventListener('click', event => {
    audio.pause();
    if (audio.readyState > 0) audio.currentTime = 0;
    showEnvelope(event.detail === 0);
    if (event.detail !== 0) stage.focus({ preventScroll: true });
  });

  music.addEventListener('click', () => {
    if (suppressed()) return;
    if (audio.paused) { audio.muted = false; playMusic(); }
    else audio.muted = !audio.muted;
    showMusicState();
  });
  for (const event of ['playing', 'pause', 'volumechange', 'error']) audio.addEventListener(event, showMusicState);
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && open.disabled && stage.dataset.motiScene !== 'open') showCard(true, true);
  });
  reducedMotion.addEventListener('change', event => {
    if (event.matches && open.disabled && stage.dataset.motiScene !== 'open') showCard(true, true);
  });

  document.addEventListener('everafter:moti-content-updated', () => { syncControls(); showMusicState(); });
  window.MotiOpening = Object.freeze({
    finish: () => { if (stage.dataset.motiScene !== 'open') showCardWhenReady(); },
    reset: () => {
      if (stage.dataset.motiScene === 'closed' && !coverWait) return;
      if (preparing) clearTimeout(preparing.timer);
      preparing = null;
      clearTimeout(finishTimer);
      finishTimer = undefined;
      stage.removeAttribute('aria-busy');
      audio.pause();
      showEnvelope();
    }
  });
  showMusicState();
  if (params.has('skipIntro') || runtime?.skipIntro) {
    envelope.hidden = true;
    showCardWhenReady();
  } else showEnvelope();
  // A guest's first interaction also satisfies the builder's click-to-start choice.
  if (!silent && (publishedGuest || fullDemo)) {
    if (window.EAMusic?.onGesture) window.EAMusic.onGesture(music, retryGuestMusic);
    else {
      document.addEventListener('click', retryGuestMusic, true);
      document.addEventListener('keydown', retryGuestMusic, true);
    }
  }
  if (automaticGuestMusic || runtime?.buttonActions?.music === false) playMusic();
})();
