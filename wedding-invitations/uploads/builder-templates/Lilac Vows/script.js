/* Original artwork/animation with saved-project personalization. */
(() => {
  'use strict';
  const $ = (s, scope = document) => scope?.querySelector(s);
  const $$ = (s, scope = document) => scope ? [...scope.querySelectorAll(s)] : [];
  const root = document.documentElement;
  const set = (s, value, scope = document) => $$(s, scope).forEach(el => { if (!window.WovenDateMotion?.update(el, String(value ?? ''))) el.textContent = String(value ?? ''); });
  const ctx = window.EverafterKeepsake.mount('lilac-vows');
  const params = ctx.params;
  const weddingDate = ctx.weddingDate;
  const dateParts = ctx.dateParts;
  const zonedParts = ctx.zonedParts;
  const localDateTime = ctx.localDateTime;
  const reduced = window.EverafterKeepsake.motionPreference();
  const invitation = $('#invitation');
  const untie = $('#untie');
  const film = $('#opening-film');
  const leaves = $$('.cloth-leaf');
  const clothPatterns = $$('.cloth-weave pattern');
  const clothImages = $$('.cloth-weave image');
  const clothCanvas = $('.cloth-opening-canvas');
  const innerCurtains = $$('.inner-curtain');
  const canopyImage = $('.cloth-canopy img');
  const gardenArt = $('.garden-art');
  const expandedGarden = $('.expanded-canopy img');
  let leafClock = 0, leafElapsed = 0, leafStart = 0;
  const leafDuration = 10000;
  let clothRenderer = null, leafReady = false, leafPreparing = null;
  const heroScroll = $('.hero-scroll');
  const openingStatus = $('#opening-status');
  let openingRequested = false;
  let openingFinished = false;
  let openingFromKeyboard = false;
  let openingVisible = true;
  let loadTimer;
  const gatedSections = $$('main > .scene').filter(section => section !== invitation);
  root.classList.add('opening-locked');
  window.scrollTo(0, 0);
  gatedSections.forEach(section => {
    section.inert = true;
    section.setAttribute('data-opening-gated', '');
  });
  const unlockInvitation = () => {
    root.classList.remove('opening-locked');
    gatedSections.forEach(section => {
      section.inert = false;
      section.removeAttribute('data-opening-gated');
    });
    if (openingFromKeyboard) {
      const heading = $('#couple-title');
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
    }
  };
  const syncClasp = (playing) => {
    for (const animation of untie.getAnimations()) {
      if (animation.animationName !== 'clasp-with-cloth') continue;
      animation.currentTime = Math.min(4600, film.currentTime * 1000);
      if (playing && film.currentTime < 4.6) animation.play(); else animation.pause();
    }
  };
  const revealHeroScroll = () => { heroScroll?.removeAttribute('inert'); heroScroll?.removeAttribute('aria-hidden'); };
  heroScroll.inert = true; heroScroll.setAttribute('aria-hidden', 'true');
  untie.setAttribute('aria-label', `Open ${ctx.config.couple.bride} and ${ctx.config.couple.groom}'s wedding invitation`);
  const showInk = () => {
    invitation.classList.add('has-ink');
    const content = $('.invitation-content');
    content.removeAttribute('inert'); content.removeAttribute('aria-hidden');
  };
  const easeCloth = value => { const p = Math.max(0, Math.min(1, value)); return p * p * (3 - 2 * p); };
  const recordOpeningTime = seconds => {
    invitation.style.setProperty('--opening-elapsed', String(seconds));
    invitation.dataset.openingPhase = seconds < .75 ? 'closed-hold' : seconds < 4.4 ? 'outer-peel' :
      seconds < 5.25 ? 'inner-hold' : seconds < 9.6 ? 'inner-gather' : 'final-hold';
  };
  const useClothFallback = () => {
    clothRenderer?.dispose(); clothRenderer = null;
    invitation.classList.remove('cloth-webgl-active');
    invitation.dataset.openingBackend = 'css-fallback';
  };
  const updateClothGarden = () => {
    const stage = $('.opening-leaves').getBoundingClientRect();
    const backgroundArt = invitation.classList.contains('hero-expanded') ? expandedGarden : gardenArt;
    const art = backgroundArt.getBoundingClientRect();
    const bounds = { left: art.left - stage.left, top: art.top - stage.top,
      width: art.width, height: art.height, objectFit: getComputedStyle(backgroundArt).objectFit };
    if (backgroundArt.complete && backgroundArt.naturalWidth && stage.width) clothRenderer?.updateGarden(backgroundArt, bounds);
    if (invitation.dataset.openingRenderer === 'leaves') {
      const source = backgroundArt.currentSrc || backgroundArt.src;
      if (canopyImage.src !== source) canopyImage.src = source;
      Object.assign(canopyImage.style, { left: `${bounds.left}px`, top: `${bounds.top}px`,
        width: `${bounds.width}px`, height: `${bounds.height}px`, objectFit: bounds.objectFit });
    }
  };
  const paintLeaves = milliseconds => {
    const seconds = milliseconds / 1000;
    recordOpeningTime(seconds);
    invitation.style.setProperty('--leaf-progress', String(milliseconds / leafDuration));
    let pose;
    if (clothRenderer) {
      try { clothRenderer.render(seconds); pose = clothRenderer.claspPose(seconds); }
      catch { useClothFallback(); }
    }
    if (!clothRenderer) {
      // A two-stage reduced-depth alternative for browsers without WebGL.
      // It retains the original cadence and inner curtain instead of skipping it.
      const outer = easeCloth((seconds - .75) / 3.65);
      const inner = easeCloth((seconds - 5.25) / 4.35);
      leaves.forEach((leaf, index) => {
        leaf.style.transform = `translateX(${(index ? 1 : -1) * outer * 105}%)`;
        leaf.style.visibility = seconds >= 4.6 ? 'hidden' : 'visible';
      });
      innerCurtains.forEach((curtain, index) => {
        curtain.style.transform = `translateX(${(index ? 1 : -1) * inner * 103}%) scaleX(${1 - .16 * Math.sin(Math.PI * inner)})`;
        curtain.style.borderRadius = index ? `${45 * Math.sin(Math.PI * inner)}% 0 0 0` : `0 ${45 * Math.sin(Math.PI * inner)}% 0 0`;
        curtain.style.visibility = seconds >= 9.8 ? 'hidden' : 'visible';
      });
      pose = { x: .5 - outer * .525, y: .48, angle: 0, visible: seconds < 4.6 };
    }
    invitation.style.setProperty('--clasp-x', `${pose.x * 100}%`);
    invitation.style.setProperty('--clasp-y', `${pose.y * 100}%`);
    invitation.style.setProperty('--clasp-angle', `${pose.angle}deg`);
    invitation.style.setProperty('--clasp-opacity', pose.visible ? '1' : '0');
  };
  const prepareLeaves = () => {
    if (leafPreparing || leafReady || openingFinished) return;
    leafPreparing = (async () => {
      let timeout;
      try {
        const coverImage = new Image(); coverImage.src = 'assets/embroidered-cover.webp';
        await Promise.race([coverImage.decode(), new Promise((_, reject) => {
          timeout = setTimeout(() => reject(new Error('Cloth image load timed out')), 8000);
        })]);
        if (openingFinished) return;
        const stage = $('.opening-leaves');
        clothRenderer = window.LilacClothOpening.create({ canvas: clothCanvas, coverImage,
          width: stage.clientWidth, height: stage.clientHeight, pixelRatio: Math.min(devicePixelRatio || 1, 1.5) });
        updateClothGarden();
        clothRenderer.render(leafElapsed / 1000);
        invitation.classList.add('cloth-webgl-active');
        invitation.dataset.openingBackend = 'webgl';
      } catch { if (!openingFinished) useClothFallback(); }
      finally { clearTimeout(timeout); }
      if (openingFinished) return;
      leafReady = true;
      openingStatus.textContent = '';
      paintLeaves(leafElapsed);
      invitation.classList.remove('cloth-transfer');
      playLeaves();
    })();
  };
  const pauseLeaves = () => {
    if (!leafClock) return;
    leafElapsed = Math.min(leafDuration, performance.now() - leafStart);
    cancelAnimationFrame(leafClock);
    leafClock = 0;
  };
  const playLeaves = () => {
    if (leafClock || openingFinished || document.hidden || !openingVisible) return;
    if (!leafReady) { prepareLeaves(); return; }
    invitation.classList.add('is-open', 'is-opening');
    invitation.dataset.openingState = 'opening';
    leafStart = performance.now() - leafElapsed;
    const paint = now => {
      leafElapsed = Math.min(leafDuration, now - leafStart);
      paintLeaves(leafElapsed);
      if (leafElapsed >= leafDuration) { leafClock = 0; finishOpening(); }
      else leafClock = requestAnimationFrame(paint);
    };
    leafClock = requestAnimationFrame(paint);
  };
  const finishOpening = () => {
    if (openingFinished) return;
    openingFinished = true;
    clearTimeout(loadTimer);
    pauseLeaves();
    film.pause();
    invitation.dataset.openingState = 'finished';
    invitation.dataset.openingPhase = 'finished';
    clothRenderer?.dispose(); clothRenderer = null;
    openingStatus.textContent = '';
    invitation.classList.add('is-open', 'is-opening', 'cover-finished');
    showInk(); revealHeroScroll();
    unlockInvitation();
  };
  const filmLoadExpired = () => { if (invitation.dataset.openingRenderer === 'film') finishOpening(); };
  const playFilm = () => {
    if (!openingRequested || openingFinished || !openingVisible || document.hidden) return;
    if (invitation.dataset.openingRenderer === 'leaves') { playLeaves(); return; }
    if (film.readyState < 3) { clearTimeout(loadTimer); loadTimer = setTimeout(filmLoadExpired, 12000); }
    const attempt = film.play();
    attempt?.catch(() => { if (!openingFinished && openingVisible && !document.hidden && invitation.dataset.openingRenderer === 'film') finishOpening(); });
  };
  const openInvitation = (event) => {
    if (openingRequested) return;
    openingFromKeyboard = event?.detail === 0 && document.activeElement === untie;
    openingRequested = true;
    untie.disabled = true;
    untie.setAttribute('aria-expanded', 'true');
    untie.setAttribute('aria-label', 'Invitation opened');
    if (reduced.matches || params.has('skipIntro') || params.has('cardPreview')) {
      invitation.classList.add('skip-intro'); finishOpening(); return;
    }
    openingStatus.textContent = 'Opening your invitation…';
    if (invitation.dataset.openingRenderer === 'leaves') { playLeaves(); return; }
    film.load();
    loadTimer = setTimeout(filmLoadExpired, 12000);
    playFilm();
  };
  untie.addEventListener('click', openInvitation);
  film.addEventListener('playing', () => {
    if (invitation.dataset.openingRenderer !== 'film') { film.pause(); return; }
    clearTimeout(loadTimer);
    invitation.classList.add('is-open', 'is-opening');
    invitation.dataset.openingState = 'opening';
    invitation.dataset.openingBackend = 'film';
    recordOpeningTime(film.currentTime);
    openingStatus.textContent = '';
    syncClasp(true);
  });
  film.addEventListener('pause', () => syncClasp(false));
  film.addEventListener('timeupdate', () => { if (!openingFinished && invitation.dataset.openingRenderer === 'film') recordOpeningTime(film.currentTime); });
  gardenArt.addEventListener('load', () => { if (!openingFinished) updateClothGarden(); });
  expandedGarden.addEventListener('load', () => { if (!openingFinished) updateClothGarden(); });
  clothCanvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    if (!openingFinished) { useClothFallback(); if (openingRequested && leafReady) paintLeaves(leafElapsed); }
  });
  // The cloth clears before the live inscription appears. The original garden
  // composition remains the same on phones, tablets and desktop.
  film.addEventListener('ended', () => { if (invitation.dataset.openingRenderer === 'film') finishOpening(); });
  film.addEventListener('error', () => { if (openingRequested && invitation.dataset.openingRenderer === 'film') finishOpening(); });
  film.addEventListener('waiting', () => {
    if (invitation.dataset.openingRenderer !== 'film') return;
    syncClasp(false);
    clearTimeout(loadTimer);
    if (openingRequested && !openingFinished && openingVisible && !document.hidden) loadTimer = setTimeout(filmLoadExpired, 12000);
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    openingVisible = entries[0].isIntersecting;
    if (openingVisible) playFilm(); else { pauseLeaves(); film.pause(); clearTimeout(loadTimer); }
  }, {threshold: 0}).observe(invitation);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pauseLeaves(); film.pause(); clearTimeout(loadTimer); } else playFilm();
  });
  window.addEventListener('pagehide', () => { pauseLeaves(); film.pause(); clearTimeout(loadTimer); });
  window.addEventListener('pageshow', playFilm);
  reduced.addEventListener('change', () => {
    if (reduced.matches && openingRequested) { invitation.classList.add('skip-intro'); finishOpening(); }
  });
  if (params.has('skipIntro') || params.has('cardPreview')) openInvitation();
  const invitationContent = $('.invitation-content');
  const coupleHeading = $('#couple-title');
  const nameNodes = $$('[data-config="bride"], [data-config="groom"]', coupleHeading);
  const dateMedallions = $('.date-medallions');
  const ownedNameSizes = new WeakMap();
  const layoutText = [invitationContent, ...$$('p, h1, span', invitationContent), ...$$('.date-medallion strong, .date-medallion span')];
  let layoutSignature = '';
  let measuringLayout = false;
  const textLayoutSignature = () => [innerWidth, innerHeight, getComputedStyle(document.body).fontSize,
    ...layoutText.map(element => {
      const style = getComputedStyle(element);
      return [element.textContent, style.fontSize, style.fontFamily, style.fontWeight, style.lineHeight, style.letterSpacing].join('|');
    })
  ].join('\n');
  // Recheck a normal layout once per font/viewport/content change. Classes alone
  // cannot retrigger the pass, so a larger fallback never oscillates with itself.
  const fitInvitationLayout = (force = false) => {
    if (measuringLayout || (!force && textLayoutSignature() === layoutSignature)) return;
    measuringLayout = true;
    try {
      invitation.dataset.artMode = invitation.clientWidth / (window.visualViewport?.height || innerHeight) > .82 ? 'wide' : 'portrait';
      invitation.classList.remove('hero-expanded', 'hero-fitted');
      invitation.style.removeProperty('--hero-height');
      dateMedallions?.classList.remove('expanded-dates');
      const available = coupleHeading.clientWidth;
      const largerBodyText = parseFloat(getComputedStyle(document.body).fontSize) > 22;
      document.body.classList.toggle('has-large-type', largerBodyText || parseFloat(getComputedStyle($('.guest-copy p')).fontSize) > 25);
      let wrapped = false;
      nameNodes.forEach(name => {
        const ownSize = ownedNameSizes.get(name);
        if (ownSize && name.style.fontSize === ownSize) name.style.removeProperty('font-size');
        ownedNameSizes.delete(name);
        const externalFontSize = !!name.style.fontSize;
        name.style.whiteSpace = 'nowrap';
        const base = parseFloat(getComputedStyle(name).fontSize);
        const natural = name.scrollWidth;
        if (available && natural > available + 1) {
          // Preserve explicitly enlarged text; use the flowing paper layout instead.
          if (!largerBodyText && !externalFontSize) {
            name.style.fontSize = `${Math.max(34, Math.min(base, base * available / natural * .97))}px`;
            ownedNameSizes.set(name, name.style.fontSize);
          }
          if (name.scrollWidth > available + 1) { name.style.whiteSpace = 'normal'; wrapped = true; }
        }
        name.style.overflowWrap = 'anywhere';
      });
      invitation.classList.toggle('has-long-names', wrapped);
      const nominalHeight = invitation.offsetHeight;
      const children = [...invitationContent.children].filter(element => !element.hidden);
      // offsetTop/Height ignore the small animated ink translation during opening.
      const top = Math.min(...children.map(element => invitationContent.offsetTop + element.offsetTop));
      const bottom = Math.max(...children.map(element => invitationContent.offsetTop + element.offsetTop + element.offsetHeight));
      const copySpan = bottom - top;
      const slotFraction = invitationContent.clientHeight / nominalHeight;
      const fittedHeight = Math.ceil((copySpan + 16) / slotFraction);
      // Keep the film and the full garden in the very same rectangle on ordinary
      // phones. A little extra scrolling is preferable to changing the artwork
      // at the end of playback. Large text retains its accessible flowing paper.
      const fittedLimit = Math.max(nominalHeight, invitation.clientWidth * 2.65);
      if (!largerBodyText && fittedHeight > nominalHeight && fittedHeight <= fittedLimit) {
        invitation.style.setProperty('--hero-height', `${fittedHeight}px`);
        invitation.classList.add('hero-fitted');
      } else {
        const slotTop = invitationContent.offsetTop;
        const slotBottom = slotTop + invitationContent.clientHeight;
        invitation.classList.toggle('hero-expanded', top < slotTop - 2 || bottom > slotBottom + 2);
      }
      if (dateMedallions) {
        const crowded = $$('.date-medallion>div', dateMedallions).some(content => {
          const items = [...content.children];
          const height = items.reduce((total, element) => {
            const style = getComputedStyle(element);
            return total + element.offsetHeight + parseFloat(style.marginTop || 0) + parseFloat(style.marginBottom || 0);
          }, 0);
          return height > content.clientHeight + 2 || items.some(element => element.scrollWidth > content.clientWidth + 2);
        });
        dateMedallions.classList.toggle('expanded-dates', crowded);
      }
    } finally {
      // Match object-fit: cover exactly, including its centered crop. The clasp
      // and its hinge animation share the same 9:16 artwork coordinates.
      const stageHeight = Math.max(1, Math.min(invitation.clientHeight, window.visualViewport?.height || innerHeight));
      const aspect = invitation.clientWidth / stageHeight;
      // Keep an active entrance on its original finite clock through rotation.
      // Its geometry still follows the new viewport, and finish always unlocks.
      if (!openingRequested) {
        invitation.dataset.openingRenderer = aspect > .82 ? 'leaves' : 'film';
        invitation.dataset.openingState = 'closed';
      }
      const artMode = aspect > .82 ? 'wide' : 'portrait';
      if (gardenArt.dataset.artMode !== artMode) {
        invitation.dataset.artMode = artMode;
        gardenArt.dataset.artMode = artMode;
        const source = artMode === 'wide' ? 'assets/embroidered-garden-wide-v2-1280.webp' : 'assets/embroidered-garden.webp';
        for (const art of [gardenArt, expandedGarden]) {
          art.src = source;
          art.width = artMode === 'wide' ? 1536 : 900;
          art.height = artMode === 'wide' ? 1024 : 1599;
          if (artMode === 'wide') {
            art.srcset = 'assets/embroidered-garden-wide-v2-768.webp 768w, assets/embroidered-garden-wide-v2-1280.webp 1280w, assets/embroidered-garden-wide-v2-1536.webp 1536w';
            art.sizes = '100vw';
          } else { art.removeAttribute('srcset'); art.removeAttribute('sizes'); }
        }
      }
      const leafArtWidth = Math.min(invitation.clientWidth, stageHeight * 2 / 3);
      invitation.style.setProperty('--leaf-art-width', `${leafArtWidth}px`);
      clothPatterns.forEach(pattern => pattern.setAttribute('patternTransform', `scale(${leafArtWidth / 700})`));
      if (invitation.dataset.openingRenderer === 'leaves') {
        clothImages.forEach(image => {
          if (!image.hasAttribute('href')) image.setAttribute('href', 'assets/embroidered-cover.webp');
        });
      }
      const filmWidth = Math.max(invitation.clientWidth, stageHeight * 9 / 16);
      const filmHeight = filmWidth * 16 / 9;
      invitation.style.setProperty('--opening-stage-height', `${stageHeight}px`);
      invitation.style.setProperty('--film-width', `${filmWidth}px`);
      invitation.style.setProperty('--film-height', `${filmHeight}px`);
      invitation.style.setProperty('--film-left', `${(invitation.clientWidth - filmWidth) / 2}px`);
      invitation.style.setProperty('--film-top', `${(stageHeight - filmHeight) / 2}px`);
      if (openingRequested && !openingFinished && invitation.dataset.openingRenderer === 'film' && aspect > .82) {
        // A portrait movie cannot retain its composition after a wide rotation.
        // Hold its current frame until the responsive mesh is ready at that same
        // point in the shared ten-second choreography, rather than jumping at end.
        film.pause(); clearTimeout(loadTimer);
        leafElapsed = Math.min(leafDuration, film.currentTime * 1000);
        invitation.dataset.openingRenderer = 'leaves';
        invitation.dataset.openingTransfer = 'film-to-cloth';
        invitation.classList.add('cloth-transfer');
        clothImages.forEach(image => { if (!image.hasAttribute('href')) image.setAttribute('href', 'assets/embroidered-cover.webp'); });
        recordOpeningTime(leafElapsed / 1000);
        prepareLeaves();
      }
      if (leafReady && !openingFinished) {
        try { clothRenderer?.resize(invitation.clientWidth, stageHeight); updateClothGarden(); }
        catch { useClothFallback(); }
        paintLeaves(leafClock ? Math.min(leafDuration, performance.now() - leafStart) : leafElapsed);
      } else if (invitation.dataset.openingRenderer === 'leaves') updateClothGarden();
      layoutSignature = textLayoutSignature();
      measuringLayout = false;
    }
  };
  fitInvitationLayout(true);
  // Observer notifications, toolbar resizing and a completed font load can land
  // in the same frame. Defer their DOM writes until after resize delivery, and
  // preserve a forced fit when it shares a frame with an ordinary observation.
  let layoutFrame = 0, forceLayout = false;
  const scheduleInvitationLayout = (force = false) => {
    forceLayout = forceLayout || force;
    if (layoutFrame) return;
    layoutFrame = requestAnimationFrame(() => {
      layoutFrame = 0;
      const shouldForce = forceLayout;
      forceLayout = false;
      fitInvitationLayout(shouldForce);
    });
  };
  document.fonts?.ready.then(() => scheduleInvitationLayout(true));
  window.addEventListener('resize', () => scheduleInvitationLayout(true), {passive: true});
  window.visualViewport?.addEventListener('resize', () => scheduleInvitationLayout(true), {passive: true});
  if ('ResizeObserver' in window) {
    const textSizeObserver = new ResizeObserver(() => scheduleInvitationLayout());
    [invitationContent, ...invitationContent.children, ...nameNodes, ...$$('.date-medallion>div, .date-medallion strong, .date-medallion span')]
      .forEach(element => textSizeObserver.observe(element));
  }

  // Count local calendar days, not 24-hour blocks until the ceremony time.
  const localDay = date => {
    const parts = zonedParts(date);
    return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  };
  const refreshCountdown = () => {
    if (!Number.isFinite(+weddingDate)) { set('#countdown-number', '?'); set('#countdown', ''); fitInvitationLayout(); return; }
    const days = Math.round((localDay(weddingDate) - localDay(new Date(Date.now()))) / 86400000);
    const remainingDays = Math.max(0, days);
    set('#countdown-number', String(remainingDays));
    set('#countdown-unit', remainingDays === 1 ? 'day' : 'days');
    fitInvitationLayout();
    set('#countdown', days > 1 ? `${days} days until our beautiful beginning` : days === 1 ? 'One more sleep until our beautiful beginning' : days === 0 ? 'Our beautiful day is here' : 'A beautiful day. A lifetime of memories.');
  };
  let countdownVisible = false;
  let midnightTimer;
  const manageCountdown = () => {
    clearTimeout(midnightTimer);
    if (!countdownVisible || document.hidden) return;
    refreshCountdown();
    const tomorrow = new Date(localDay(new Date(Date.now())) + 86400000).toISOString().slice(0, 10);
    const nextMidnight = +new Date(localDateTime(tomorrow, '00:00'));
    midnightTimer = setTimeout(manageCountdown, Math.max(1000, Math.min(86400000, nextMidnight - Date.now() + 200)));
  };
  refreshCountdown();
  root.classList.add('js');
  window.EverAfterScrollText?.init();
  document.body.classList.toggle('is-hidden', document.hidden);
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); revealObserver.unobserve(entry.target); }
    }), {threshold: .08, rootMargin: '0px 0px -12px 0px'});
    $$('.reveal').forEach(element => revealObserver.observe(element));
    const sceneObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle('is-visible', entry.isIntersecting);
      if (entry.target.id === 'save-our-date') { countdownVisible = entry.isIntersecting; manageCountdown(); }
    }), {rootMargin: '60px 0px'});
    $$('.scene').forEach(element => sceneObserver.observe(element));
    const objectObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle('is-in-view', entry.isIntersecting);
      if (entry.isIntersecting && entry.intersectionRatio >= .1) entry.target.classList.add('has-entered');
    }), {threshold: [0, .1], rootMargin: '0px'});
    $$('.object-motion').forEach(element => objectObserver.observe(element));
  } else {
    $$('.reveal').forEach(element => element.classList.add('revealed'));
    $$('.scene').forEach(element => element.classList.add('is-visible'));
    $$('.object-motion').forEach(element => element.classList.add('has-entered', 'is-in-view'));
    countdownVisible = true; manageCountdown();
  }
  document.addEventListener('visibilitychange', () => { document.body.classList.toggle('is-hidden', document.hidden); manageCountdown(); });
  window.addEventListener('pagehide', () => clearTimeout(midnightTimer));
  window.addEventListener('pageshow', manageCountdown);

  const renderCelebrationPhotos = () => $$('#events .event .embroidered-motif').forEach((motif, index) => {
    const image = ctx.config.events[index]?.image;
    const artwork = $('img', motif);
    const source = image || 'assets/embroidered-motifs.webp';
    motif.classList.toggle('has-custom-celebration-photo', Boolean(image));
    if (artwork.getAttribute('src') !== source) artwork.setAttribute('src', source);
  });
  ctx.onChange = () => {
    if (!ctx.model.isSectionEnabled(ctx.config, 'opening')) finishOpening();
    renderCelebrationPhotos();
    refreshCountdown();
    fitInvitationLayout(true);
  };
  renderCelebrationPhotos();
  ctx.ready();
  clearTimeout(window.__lilacOpeningFallback);
  delete window.__lilacOpeningFallback;
})();
