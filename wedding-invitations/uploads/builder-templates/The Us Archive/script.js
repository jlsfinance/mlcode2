(function () {
  'use strict';
  const story = (key, fallback, vars) => window.ApologyExperience?.copy ? window.ApologyExperience.copy(key, fallback, vars) : fallback;
  function storyText(node, key, fallback) {
    if (!node) return;
    node.dataset.story = key;
    const value = story(key, fallback);
    node.toggleAttribute('data-story-empty', !value.trim());
    if (node.textContent !== value) node.textContent = value;
  }

  const defaults = {
    from: 'Rohan',
    to: 'Aanya',
    headline: 'I still look at us\nwith so much love.',
    message: "I hurt you, and I’m sorry. Tumhari feelings mere liye zaroori hain. I want to understand what this felt like for you, without rushing to defend myself.\n\nThese photographs remind me how much you mean to me. They don’t erase what hurt, and they don’t take the place of doing better.\n\nMujhe tumse pyaar hai. I want that love to feel like patience, kinder words, and care you can count on.",
    promises: [
      'I’ll hear you out before I reply. What you feel matters to me, even when we see things differently.',
      'I’ll choose kinder words. If I need a pause, I’ll say so and come back ready to listen.',
      'I’ll show my love in the little things, consistently — in the way I speak to you, make time for you, and show up.'
    ],
    closing: 'I still love you. Aur main humare liye behtar karna chahta hoon. I’d love to hear your voice, understand your side, and begin again with a conversation.',
    photos: [
      { src: '/wedding-invitations/uploads/apology-assets/archive/detail.webp', caption: 'An ordinary moment. My favourite person.' },
      { src: '/wedding-invitations/uploads/apology-assets/pocketful/memory-chai.webp', caption: 'A little moment I never stopped keeping.' },
      { src: '/wedding-invitations/uploads/apology-assets/pocketful/memory-evening.webp', caption: 'A day made better by you.' }
    ]
  };

  window.AP_DEFAULTS = defaults;
  window.AP_TEMPLATE_ID = 'the-us-archive';
  if (window.ApologyExperience) window.ApologyExperience.init(defaults, window.AP_TEMPLATE_ID);
  function updatePageTitle() { document.title = story('pageTitle', 'The Us Archive — still so much love for you.'); }
  updatePageTitle();
  document.addEventListener('apology:config', updatePageTitle);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const preview = new URLSearchParams(location.search).has('cardPreview');
  const hasObserver = 'IntersectionObserver' in window;
  const clamp = value => Math.min(1, Math.max(0, value));
  const ease = value => value * value * (3 - 2 * value);
  const openingActive = () => document.documentElement.classList.contains('ap-opening-active') || document.documentElement.classList.contains('ap-opening-pending');
  let leaving = false;
  let frame = 0;
  let ready = false;
  let motion = false;
  let inkScrollActive = false;
  let inkScrollTimer = 0;
  const pauseInkOnScroll = document.documentElement.classList.contains('archive-webkit-motion') && matchMedia('(pointer: coarse)').matches;
  const blocked = () => document.hidden || leaving || openingActive();

  const developing = document.getElementById('developing');
  const prints = Array.from(document.querySelectorAll('.develop-print[data-memory-index]'));
  const captions = Array.from(document.querySelectorAll('[data-memory-caption]'));
  const whispers = Array.from(document.querySelectorAll('[data-memory-whisper]'));
  const memoryNumber = document.querySelector('[data-memory-number]');
  const memoryControls = Array.from(document.querySelectorAll('[data-memory-step]'));
  const trayStage = document.querySelector('.tray-stage');
  const developTouch = document.querySelector('.develop-touch');
  const developmentStatus = document.querySelector('.development-status');
  const loveNotes = [
    'You make an ordinary day feel special.',
    'The photograph kept a moment. I kept how it felt to be with you.',
    'I don’t just miss these days. I miss you.'
  ];
  // Keep the existing personalized photograph, caption and selectors intact.
  // The recipient turns this same print over, rather than opening another card.
  const printFaces = prints.map((print, index) => {
    const turn = document.createElement('div');
    turn.className = 'print-turn';
    const front = document.createElement('div');
    front.className = 'print-face print-front';
    while (print.firstChild) front.appendChild(print.firstChild);
    const back = document.createElement('div');
    back.className = 'print-face print-back';
    back.id = `archive-photo-note-${index + 1}`;
    const note = document.createElement('p');
    note.className = 'photo-love-note';
    note.dataset.memoryNote = String(index);
    const currentConfig = window.ApologyExperience ? window.ApologyExperience.getConfig() : defaults;
    note.textContent = currentConfig.memoryNotes?.[index] ?? loveNotes[index] ?? loveNotes[2];
    back.appendChild(note);
    turn.append(front, back);
    const corner = document.createElement('span');
    corner.className = 'print-turn-corner';
    corner.setAttribute('aria-hidden', 'true');
    print.append(turn, corner);
    return { turn, front, back };
  });
  const turnHint = document.createElement('p');
  turnHint.className = 'photo-turn-hint';
  turnHint.id = 'photo-turn-hint';
  turnHint.setAttribute('role', 'status');
  turnHint.setAttribute('aria-live', 'polite');
  trayStage?.appendChild(turnHint);
  developTouch?.setAttribute('aria-describedby', 'development-status photo-turn-hint');
  const development = prints.map(print => ({ amount: 0.1, rate: 0.9 / 5000, flipped: false, source: print.querySelector('img')?.getAttribute('src') }));
  const printTurns = new Map();
  const printFaceTurns = new Map();
  let developmentClock = 0;
  const boatsSection = document.getElementById('same-side');
  const water = document.querySelector('.boats-water');
  const waterTouch = document.querySelector('.water-touch');
  const waterResponse = document.querySelector('.water-response');
  const boatOne = document.querySelector('.boat-wrap.boat-one');
  const boatTwo = document.querySelector('.boat-wrap.boat-two');
  let waterWidth = water?.clientWidth || 0;
  let waterHeight = water?.clientHeight || 0;
  const thoughts = Array.from(document.querySelectorAll('[data-boat-beat]'));
  let currentMemory = 0;
  let currentBeat = -1;

  // Temporary object responses share the same pause rules as the scene itself.
  const touchEffects = new Set();
  const ripples = [];
  const boatResponses = new Map();
  const swingResponses = new Map();
  function effectAllowed(section) {
    if (!motion || blocked() || section?.classList.contains('has-long-copy')) return false;
    const rect = section?.getBoundingClientRect();
    return rect && rect.bottom > 0 && rect.top < innerHeight;
  }
  function stopEffect(effect) {
    if (!effect || !touchEffects.has(effect)) return;
    touchEffects.delete(effect);
    effect.animation.onfinish = null;
    effect.animation.cancel();
    if (effect.cleanup) effect.cleanup();
  }
  function touchAnimate(node, section, keyframes, options, cleanup) {
    if (!node?.animate || !effectAllowed(section)) { if (cleanup) cleanup(); return null; }
    const effect = { section, animation: node.animate(keyframes, options), cleanup };
    touchEffects.add(effect);
    effect.animation.onfinish = () => stopEffect(effect);
    return effect;
  }
  function syncTouchEffects(resetDevelopment = true) {
    if (resetDevelopment) developmentClock = 0;
    touchEffects.forEach(effect => {
      if (!motion || effect.section.classList.contains('has-long-copy')) stopEffect(effect);
      else if (effectAllowed(effect.section)) effect.animation.play();
      else effect.animation.pause();
    });
  }
  function trayInReadingArea() {
    if (!effectAllowed(developing) || !trayStage) return false;
    const rect = trayStage.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    return center > innerHeight * 0.18 && center < innerHeight * 0.76;
  }

  function sceneProgress(section) {
    if (!section) return 0;
    const rect = section.getBoundingClientRect();
    const stage = section.querySelector('.developing-sticky, .boats-sticky');
    // Match the actual sticky travel. Mobile address bars can change innerHeight
    // during a swipe while the 100svh stage stays fixed; that must not reverse a
    // photograph reveal or make the boats jump backwards.
    const stageHeight = stage?.offsetHeight || innerHeight;
    return clamp(-rect.top / Math.max(1, rect.height - stageHeight));
  }
  function setSceneClass(node, name, enabled) {
    if (node.classList.contains(name) !== enabled) node.classList.toggle(name, enabled);
  }
  function setSceneAttribute(node, name, value) {
    if (node.getAttribute(name) !== value) node.setAttribute(name, value);
  }
  function showNarrative(nodes, attribute, current, moving = motion) {
    nodes.forEach(node => {
      const visible = !moving || Number(node.dataset[attribute]) === current;
      setSceneClass(node, 'is-current', visible);
      setSceneAttribute(node, 'aria-hidden', String(!visible));
    });
  }
  function renderDeveloping(time = performance.now()) {
    if (!developing || !prints.length) return;
    const moving = motion && !developing.classList.contains('has-long-copy');
    const progress = sceneProgress(developing);
    const previous = currentMemory;
    currentMemory = Math.min(prints.length - 1, Math.floor(progress * prints.length));
    if (previous !== currentMemory) developmentClock = 0;
    const local = progress * prints.length - currentMemory;
    const canDevelop = moving && trayInReadingArea();
    const elapsed = canDevelop && developmentClock ? Math.min(80, time - developmentClock) : 0;
    developmentClock = canDevelop ? time : 0;
    prints.forEach((print, position) => {
      const index = Number(print.dataset.memoryIndex);
      const state = development[position];
      if (moving) {
        const scrolled = index < currentMemory ? 1 : index > currentMemory ? 0.1 : clamp((local - 0.06) / 0.58);
        state.amount = Math.max(state.amount, scrolled, 0.1);
        if (index === currentMemory && canDevelop) state.amount = clamp(state.amount + elapsed * state.rate);
      }
      const amount = moving ? state.amount : 1;
      const value = amount.toFixed(4);
      if (print.style.getPropertyValue('--develop') !== value) print.style.setProperty('--develop', value);
      setSceneClass(print, 'is-current', !moving || index === currentMemory);
      setSceneClass(print, 'is-developed', amount >= 1);
      setSceneClass(print, 'is-turned-over', moving && state.flipped);
      setSceneAttribute(print, 'aria-hidden', String(moving && index !== currentMemory));
      setSceneAttribute(printFaces[position].front, 'aria-hidden', String(moving && state.flipped));
      setSceneAttribute(printFaces[position].back, 'aria-hidden', String(moving && !state.flipped));
      if (!print.id) print.id = `archive-memory-${position + 1}`;
    });
    showNarrative(captions, 'memoryCaption', currentMemory, moving);
    showNarrative(whispers, 'memoryWhisper', currentMemory, moving);
    const recognizable = !moving || development[currentMemory].amount > 0.35;
    setSceneClass(developing, 'is-developing', !recognizable);
    if (!recognizable) [...captions, ...whispers].forEach(node => setSceneAttribute(node, 'aria-hidden', 'true'));
    if (developmentStatus) {
      if (developmentStatus.hidden !== recognizable) developmentStatus.hidden = recognizable;
      const status = story('memoryDevelopingStatus', 'A little colour, coming back…');
      if (developmentStatus.textContent !== status) developmentStatus.textContent = status;
    }
    if (developTouch) {
      if (developTouch.hidden !== !moving) developTouch.hidden = !moving;
      const current = development[currentMemory];
      setSceneAttribute(developTouch, 'aria-label', current.amount >= 1
        ? current.flipped ? 'Turn the print back to our photograph' : 'Turn this photograph over to read my little love note'
        : 'Develop this photograph');
      if (current.amount >= 1) setSceneAttribute(developTouch, 'aria-pressed', String(current.flipped));
      else if (developTouch.hasAttribute('aria-pressed')) developTouch.removeAttribute('aria-pressed');
      setSceneAttribute(developTouch, 'aria-controls', prints[currentMemory].id);
    }
    if (turnHint) {
      if (turnHint.hidden !== !moving) turnHint.hidden = !moving;
      const current = development[currentMemory];
      const hint = current.flipped ? story('memoryBackHint', 'A little thing I wanted you to know. ↶')
        : current.amount >= 1 ? story('memoryTurnHint', 'Turn it over. I left you a little love. ↗')
        : story('memoryWaitHint', 'Let this little memory come back…');
      if (turnHint.textContent !== hint) turnHint.textContent = hint;
    }
    const memoryLabel = String(currentMemory + 1).padStart(2, '0');
    if (memoryNumber && memoryNumber.textContent !== memoryLabel) memoryNumber.textContent = memoryLabel;
    memoryControls.forEach(button => {
      const step = Number(button.dataset.memoryStep);
      const next = currentMemory + step;
      if (button.hidden !== !moving) button.hidden = !moving;
      const disabled = next < 0 || next >= prints.length;
      if (button.disabled !== disabled) button.disabled = disabled;
      setSceneAttribute(button, 'aria-label', step < 0 ? 'Show the previous photograph' : 'Develop the next photograph');
      setSceneAttribute(button, 'aria-controls', prints[Math.max(0, Math.min(prints.length - 1, next))].id);
    });
    if (canDevelop && development[currentMemory].amount < 1) requestUpdate();
  }
  let trayResponse = null;
  let trayGlint = null;
  developTouch?.addEventListener('click', () => {
    if (!effectAllowed(developing)) return;
    const state = development[currentMemory];
    if (state.amount >= 1) {
      const print = prints[currentMemory];
      const turn = printFaces[currentMemory].turn;
      const from = getComputedStyle(turn).transform;
      const webkitTurn = document.documentElement.classList.contains('archive-webkit-motion');
      const faces = [printFaces[currentMemory].front, printFaces[currentMemory].back];
      const faceVisibility = webkitTurn ? faces.map(face => getComputedStyle(face).visibility) : [];
      stopEffect(printTurns.get(turn));
      print.classList.add('is-flipping');
      state.flipped = !state.flipped;
      print.classList.toggle('is-turned-over', state.flipped);
      const to = getComputedStyle(turn).transform;
      const effect = touchAnimate(turn, developing, [{ transform: from }, { transform: to }],
        { duration: 1050, easing: webkitTurn ? 'cubic-bezier(.4,0,.6,1)' : 'cubic-bezier(.3,.04,.2,1)' }, () => {
          printTurns.delete(turn);
          (printFaceTurns.get(turn) || []).forEach(stopEffect);
          printFaceTurns.delete(turn);
          print.classList.remove('is-flipping');
        });
      if (effect) {
        printTurns.set(turn, effect);
        if (webkitTurn) {
          // Some WebKit builds paint the mirrored rear through the front.
          // Swap faces edge-on, sharing the turn's offscreen/opening pause rules.
          printFaceTurns.set(turn, faces.map((face, index) => touchAnimate(face, developing,
            [{ visibility: faceVisibility[index] }, { visibility: index === 0 ? state.flipped ? 'hidden' : 'visible' : state.flipped ? 'visible' : 'hidden' }],
            { duration: 1050, easing: 'steps(2, jump-none)' })).filter(Boolean));
        }
      }
      renderDeveloping();
      return;
    }
    state.rate = Math.max(state.rate, (1 - state.amount) / 1800);
    stopEffect(trayResponse);
    stopEffect(trayGlint);
    trayResponse = touchAnimate(trayStage, developing, [
      { transform: 'rotate(0deg)' }, { transform: 'rotate(-1.4deg)', offset: 0.25 },
      { transform: 'rotate(1deg)', offset: 0.6 }, { transform: 'rotate(0deg)' }
    ], { duration: 1700, easing: 'ease-in-out' });
    const glint = document.createElement('span');
    glint.className = 'tray-touch-glint';
    glint.setAttribute('aria-hidden', 'true');
    trayStage.appendChild(glint);
    trayGlint = touchAnimate(glint, developing, [
      { opacity: 0, backgroundPosition: '140% 50%' },
      { opacity: 0.72, offset: 0.32 },
      { opacity: 0, backgroundPosition: '-40% 50%' }
    ], { duration: 1800, easing: 'ease-in-out' }, () => glint.remove());
    requestUpdate();
  });
  memoryControls.forEach(button => button.addEventListener('click', () => {
    if (!motion || !developing || developing.classList.contains('has-long-copy')) return;
    const next = Math.max(0, Math.min(prints.length - 1, currentMemory + Number(button.dataset.memoryStep)));
    const rect = developing.getBoundingClientRect();
    const top = scrollY + rect.top;
    const travel = Math.max(0, rect.height - (developing.querySelector('.developing-sticky')?.offsetHeight || innerHeight));
    window.scrollTo({ top: top + travel * ((next + 0.12) / prints.length), behavior: 'smooth' });
  }));

  function placeBoat(boat, x, y, rotation) {
    if (!boat) return;
    boat.style.setProperty('--boat-x', `${x.toFixed(2)}%`);
    boat.style.setProperty('--boat-y', `${y.toFixed(2)}%`);
    // Travel on the compositor instead of changing layout on every scroll tick.
    // Water dimensions are cached by ResizeObserver before any scene writes.
    boat.style.setProperty('--boat-px', `${(waterWidth * x / 100).toFixed(2)}px`);
    boat.style.setProperty('--boat-py', `${(waterHeight * y / 100).toFixed(2)}px`);
    boat.style.setProperty('--boat-rotate', `${rotation.toFixed(2)}deg`);
  }
  function renderBoats() {
    if (!boatsSection) return;
    const moving = motion && !boatsSection.classList.contains('has-long-copy');
    if (waterTouch) waterTouch.hidden = !moving;
    if (waterResponse) waterResponse.hidden = !moving;
    const progress = moving ? sceneProgress(boatsSection) : 1;
    const journey = ease(progress);
    boatsSection.style.setProperty('--journey', journey.toFixed(4));
    placeBoat(boatOne, 24 + 14 * journey, 38 + 14 * journey, -11 + 11 * journey);
    placeBoat(boatTwo, 76 - 12 * journey, 59 - 7 * journey, 10 - 10 * journey);
    const beat = progress < 0.3 ? 0 : progress < 0.7 ? 1 : 2;
    if (beat !== currentBeat || !moving) {
      currentBeat = beat;
      showNarrative(thoughts, 'boatBeat', beat, moving);
    }
  }

  waterTouch?.addEventListener('click', event => {
    if (!water || !effectAllowed(boatsSection)) return;
    const rect = water.getBoundingClientRect();
    const x = event.detail ? Math.max(0, Math.min(rect.width, event.clientX - rect.left)) : rect.width / 2;
    const y = event.detail ? Math.max(0, Math.min(rect.height, event.clientY - rect.top)) : rect.height / 2;
    const reach = Math.max(Math.hypot(x, y), Math.hypot(rect.width - x, rect.height - y), Math.hypot(rect.width - x, y), Math.hypot(x, rect.height - y));
    while (ripples.length >= 3) stopEffect(ripples[0]);
    const ripple = document.createElement('span');
    ripple.className = 'touch-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.style.width = ripple.style.height = `${reach * 2}px`;
    water.appendChild(ripple);
    let rippleEffect;
    rippleEffect = touchAnimate(ripple, boatsSection, [
      { transform: 'translate(-50%,-50%) scale(0.015)', opacity: 0.85 },
      { opacity: 0.55, offset: 0.38 },
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }
    ], { duration: 2500, easing: 'linear' }, () => {
      ripple.remove();
      const index = ripples.indexOf(rippleEffect);
      if (index >= 0) ripples.splice(index, 1);
    });
    if (rippleEffect) ripples.push(rippleEffect);
    [boatOne, boatTwo].forEach(boat => {
      const paper = boat?.querySelector('.paper-boat');
      if (!paper) return;
      stopEffect(boatResponses.get(paper));
      const boatRect = paper.getBoundingClientRect();
      const distance = Math.hypot(boatRect.left + boatRect.width / 2 - rect.left - x, boatRect.top + boatRect.height / 2 - rect.top - y);
      const resting = getComputedStyle(paper).transform;
      paper.classList.add('has-touch-rock');
      const effect = touchAnimate(paper, boatsSection, [
        { transform: resting }, { transform: 'translateY(-6px) rotate(-4deg)', offset: 0.2 },
        { transform: 'translateY(1px) rotate(3deg)', offset: 0.43 },
        { transform: 'translateY(-3px) rotate(-1.8deg)', offset: 0.67 }, { transform: resting }
      ], { duration: 2600, delay: distance / Math.max(1, reach) * 2500, easing: 'ease-in-out' }, () => {
        paper.classList.remove('has-touch-rock');
        boatResponses.delete(paper);
      });
      if (effect) boatResponses.set(paper, effect);
    });
    storyText(waterResponse, 'waterTouchedResponse', 'Tumhari baat. Mere liye zaroori hai.');
  });

  const sections = Array.from(document.querySelectorAll('main > section'));
  const visibility = new Map(sections.map(section => [section, !hasObserver]));
  function syncAmbient() {
    sections.forEach(section => section.classList.toggle('is-in-view', motion && !blocked() && visibility.get(section)));
  }
  if (hasObserver) {
    const sceneObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => visibility.set(entry.target, entry.isIntersecting));
      syncAmbient();
      syncTouchEffects();
      syncHearts();
      requestUpdate();
    }, { threshold: 0 });
    sections.forEach(section => sceneObserver.observe(section));
  }

  // Shared writing stays manual here: one pen, in the main reading area,
  // followed by the next sentence rather than several simultaneous paragraphs.
  const writing = new Map();
  let activeWriting = null;
  let priorityWriting = null;
  let writingObserver = null;
  function plainText(node) {
    const accessible = node.querySelector(':scope > .ink-accessible');
    const copy = (accessible || node).cloneNode(true);
    copy.querySelectorAll('br').forEach(line => line.replaceWith(document.createTextNode(' ')));
    return copy.textContent.trim();
  }
  function writingRecord(node) {
    if (!writing.has(node)) {
      node.setAttribute('data-ink-manual', '');
      writing.set(node, { node, text: plainText(node), done: false, started: false });
      if (writingObserver) writingObserver.observe(node, { attributes: true, attributeFilter: ['class'] });
    }
    return writing.get(node);
  }
  document.querySelectorAll('[data-ink-manual]').forEach(writingRecord);
  function completeWriting(record) {
    record.done = true;
    if (!record.node.classList.contains('archive-ink-complete')) record.node.classList.add('archive-ink-complete');
    if (activeWriting === record) activeWriting = null;
    if (priorityWriting === record) priorityWriting = null;
  }
  function readingBounds(record) {
    if (!record.text || record.node.closest('[hidden],[inert]')) return null;
    const rect = record.node.getBoundingClientRect();
    return rect.width && rect.height ? rect : null;
  }
  function inReadingArea(record) {
    const rect = readingBounds(record);
    return rect && rect.top < innerHeight * 0.73 && rect.bottom > innerHeight * 0.23;
  }
  function updateWriting() {
    if (!ready || blocked() || inkScrollActive) return;
    if (!motion || !window.PocketfulWriting) {
      writing.forEach(completeWriting);
      return;
    }
    writing.forEach(record => {
      if (record.done) return;
      const rect = readingBounds(record);
      if (record.node.classList.contains('is-long-note') || record.node.classList.contains('ink-finished') || (rect && rect.bottom < innerHeight * 0.06)) completeWriting(record);
    });
    if (activeWriting) {
      const rect = readingBounds(activeWriting);
      if (!rect || rect.bottom <= 0 || rect.top >= innerHeight) completeWriting(activeWriting);
      else return;
    }
    const candidate = priorityWriting && !priorityWriting.done && inReadingArea(priorityWriting)
      ? priorityWriting
      : Array.from(writing.values()).find(record => !record.done && !record.started && inReadingArea(record));
    if (!candidate) return;
    candidate.started = true;
    activeWriting = candidate;
    candidate.node.classList.remove('archive-ink-complete');
    window.PocketfulWriting.write(candidate.node);
  }
  function initWriting() {
    writingObserver = new MutationObserver(() => {
      // The shared pen updates its writing class each frame. Only completion
      // needs another scene pass; glyph animation does not drive page layout.
      if (activeWriting && activeWriting.node.classList.contains('ink-finished')) {
        completeWriting(activeWriting);
        requestUpdate();
      }
    });
    writing.forEach(record => writingObserver.observe(record.node, { attributes: true, attributeFilter: ['class'] }));
  }

  function personalize() {
    const config = window.ApologyExperience ? window.ApologyExperience.getConfig() : defaults;
    prints.forEach((print, index) => {
      const source = print.querySelector('img')?.getAttribute('src');
      if (source !== development[index].source) {
        stopEffect(printTurns.get(printFaces[index].turn));
        development[index] = { amount: 0.1, rate: 0.9 / 5000, flipped: false, source };
        developmentClock = 0;
      }
    });
    // Personalized copy can be much longer than the authored cinematic beats.
    // Let those scenes become normal-flow pages instead of clipping a memory.
    const copy = config.copy || {};
    const copyLength = keys => keys.reduce((total, key) => total + (copy[key] || '').length, 0);
    if (developing) developing.classList.toggle('has-long-copy', config.photos.some(photo => photo.caption.length > 120) || (config.memoryNotes || []).some(note => note.length > 180) || copyLength(['memoryTitle', 'memoryTitleAccent']) > 100 || copyLength(['memoryIntro']) > 180);
    if (boatsSection) boatsSection.classList.toggle('has-long-copy', config.promises.some(promise => promise.length > 260) || copyLength(['boatsTitle', 'boatsTitleAccent']) > 100 || copyLength(['boatsIntro']) > 180);
    syncTouchEffects();
    const hero = document.getElementById('home');
    if (hero) hero.classList.toggle('has-long-copy', config.headline.length > 220 || config.from.length > 80 || config.to.length > 80);
    const closing = document.querySelector('.closing-copy');
    const closingScene = document.querySelector('.closing-note');
    if (closing) closing.classList.toggle('is-long-note', config.closing.length > 450);
    if (closingScene) closingScene.classList.toggle('has-long-copy', config.closing.length > 450);
    currentBeat = -1;
    const letter = document.querySelector('.apology-body[data-copy="message"]');
    if (letter) {
      // A full-length personal letter should be readable without waiting minutes
      // for an effect. This class also bypasses the shared writer's ink masks.
      letter.classList.toggle('is-long-note', config.message.length > 1200);
      letter.setAttribute('data-ink-manual', '');
    }
    document.querySelectorAll('img[data-photo]').forEach(image => {
      if (image.getAttribute('aria-hidden') === 'true') return;
      const index = Number(image.dataset.photo);
      const photo = config.photos[index];
      if (photo) image.alt = photo.caption ? `Memory ${index + 1}: ${photo.caption}` : `A saved photograph, memory ${index + 1}`;
    });
    writing.forEach(record => {
      const next = plainText(record.node);
      if (record.text !== next) {
        record.text = next;
        record.done = false;
        record.started = false;
        record.node.classList.remove('archive-ink-complete');
      } else if (record.done || record.started) {
        completeWriting(record);
      }
      if (record.node.classList.contains('is-long-note')) completeWriting(record);
    });
    activeWriting = null;
    // Experience dispatches before the shared writer prepares its new glyphs.
    // Run the reading scheduler after every config listener has finished.
    queueMicrotask(requestUpdate);
  }
  personalize();
  document.addEventListener('apology:config', personalize);

  const tomorrowScene = document.querySelector('.tomorrow-scene');
  const swingInvitation = document.querySelector('.swing-invitation');
  const swingStatus = document.querySelector('.swing-status');
  const lastHandwriting = document.querySelector('.last-handwriting');
  const response = document.querySelector('.choice-response');
  const choices = Array.from(document.querySelectorAll('.final-choices [data-choice]'));
  let chosen = null;
  function pushSwings() {
    const section = tomorrowScene;
    if (!section || !effectAllowed(section) || chosen === 'space') return;
    tomorrowScene.querySelectorAll('.swing').forEach((swing, index) => {
      stopEffect(swingResponses.get(swing));
      const resting = getComputedStyle(swing).transform;
      const direction = index ? -1 : 1;
      swing.classList.add('has-touch-push');
      const effect = touchAnimate(swing, section, [
        { transform: resting },
        { transform: `rotate(${direction * 6}deg)`, offset: 0.13 },
        { transform: `rotate(${direction * -5}deg)`, offset: 0.29 },
        { transform: `rotate(${direction * 3.8}deg)`, offset: 0.46 },
        { transform: `rotate(${direction * -2.6}deg)`, offset: 0.63 },
        { transform: `rotate(${direction * 1.5}deg)`, offset: 0.81 },
        { transform: resting }
      ], { duration: 8000, delay: index * 340, easing: 'ease-in-out' }, () => {
        swing.classList.remove('has-touch-push');
        swingResponses.delete(swing);
      });
      if (effect) swingResponses.set(swing, effect);
    });
  }
  if (swingInvitation) {
    swingInvitation.setAttribute('aria-pressed', 'false');
    swingInvitation.addEventListener('click', () => {
      if (chosen === 'space') return;
      if (tomorrowScene) tomorrowScene.classList.add('is-invited');
      pushSwings();
      swingInvitation.setAttribute('aria-pressed', 'true');
      if (swingStatus) swingStatus.textContent = 'We can sit here for a while. There is no rush to find the words.';
    });
  }
  choices.forEach(button => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      if (chosen) return;
      chosen = button.dataset.choice;
      choices.forEach(other => {
        other.hidden = other !== button;
        other.setAttribute('aria-pressed', String(other === button));
      });
      button.setAttribute('aria-disabled', 'true');
      button.closest('.final-choices').classList.add('has-choice');
      if (chosen === 'space') {
        Array.from(swingResponses.values()).forEach(stopEffect);
        if (tomorrowScene) tomorrowScene.classList.remove('is-invited');
        if (swingInvitation) swingInvitation.hidden = true;
        if (swingStatus) swingStatus.textContent = 'Your place can wait. Take all the time you need.';
        storyText(lastHandwriting, 'choiceSpaceLastLine', 'Pyaar bhi. Tumhare waqt ki izzat bhi.');
      } else {
        if (tomorrowScene) tomorrowScene.classList.add('is-invited');
        if (swingInvitation) swingInvitation.setAttribute('aria-pressed', 'true');
        if (swingStatus) swingStatus.textContent = 'A place for your whole story. I am ready to listen.';
        storyText(lastHandwriting, 'choiceTalkLastLine', 'Ek baat. Phir ek nayi shuruaat.');
      }
      if (response) {
        response.hidden = false;
        storyText(response, chosen === 'space' ? 'choiceSpaceResponse' : 'choiceTalkResponse', chosen === 'space'
          ? 'I understand. Take the time you need. My care for you doesn’t come with a deadline.'
          : 'Dil se. I’ll start by listening. I want to understand you, and make our next conversation a kinder one.');
        response.setAttribute('data-ink', '');
        const record = writingRecord(response);
        record.text = plainText(response);
        record.done = false;
        record.started = false;
        if (activeWriting) completeWriting(activeWriting);
        priorityWriting = record;
        requestUpdate();
      }
      // Keep focus on the retained button; the status announces its response.
      // The choice lasts only for this visit, including a replay of the opening.
    });
  });

  const heartRecords = [];
  function heartRunning(record) {
    return motion && !blocked() && visibility.get(record.section);
  }
  function heartCycle(record, item, first) {
    item.animations.forEach(animation => { animation.onfinish = null; animation.cancel(); });
    const size = 20 + Math.random() * 14;
    const width = record.field.clientWidth;
    const height = record.field.clientHeight;
    const band = width < 700 ? width * 0.11 : width * 0.17;
    const margin = 7 + Math.random() * Math.max(0, band - size - 14);
    item.node.style.left = `${Math.random() < 0.5 ? margin : Math.max(7, width - size - margin)}px`;
    item.node.style.top = `${18 + Math.random() * Math.max(0, height - size - 36)}px`;
    item.node.style.setProperty('--heart-size', `${size}px`);
    const turn = -20 + Math.random() * 40;
    const duration = 7800 + Math.random() * 4200;
    const movement = item.node.animate([
      { opacity: 0, transform: `translateY(5px) rotate(${turn}deg)`, offset: 0 },
      { opacity: 0.58, transform: `translateY(0) rotate(${turn + 2}deg)`, offset: 0.3 },
      { opacity: 0.5, transform: `translateY(-2px) rotate(${turn + 3}deg)`, offset: 0.65 },
      { opacity: 0, transform: `translateY(-8px) rotate(${turn + 4}deg)`, offset: 1 }
    ], { duration, fill: 'both', easing: 'ease-in-out' });
    item.animations = [movement];
    // On touch screens, draw each heart once and let the compositor fade/drift
    // it. Animating SVG strokes repainted the sticky scenes on every frame.
    const touchHearts = matchMedia('(pointer: coarse)').matches;
    item.node.style.willChange = touchHearts ? 'transform, opacity' : '';
    if (!touchHearts) {
      item.animations.push(
        item.node.querySelector('.heart-line').animate([{ strokeDashoffset: 1, offset: 0 }, { strokeDashoffset: 0, offset: 0.35 }, { strokeDashoffset: 0, offset: 1 }], { duration, fill: 'both' }),
        item.node.querySelector('.heart-underline').animate([{ strokeDashoffset: 1, offset: 0 }, { strokeDashoffset: 1, offset: 0.23 }, { strokeDashoffset: 0, offset: 0.5 }, { strokeDashoffset: 0, offset: 1 }], { duration, fill: 'both' })
      );
    }
    const elapsed = first ? Math.random() * duration * 0.8 : 0;
    item.animations.forEach(animation => { animation.currentTime = elapsed; if (!heartRunning(record)) animation.pause(); });
    movement.onfinish = () => heartCycle(record, item, false);
  }
  function createHearts(record) {
    const host = record.section.querySelector('.developing-sticky, .boats-sticky') || record.section;
    record.field = document.createElement('div');
    record.field.className = 'archive-heart-field';
    record.field.setAttribute('aria-hidden', 'true');
    host.appendChild(record.field);
    const count = innerWidth < 640 ? 8 : 12;
    for (let i = 0; i < count; i++) {
      const node = document.createElement('span');
      node.className = 'archive-heart';
      node.innerHTML = '<svg viewBox="0 0 66 62" fill="none" focusable="false"><path class="heart-line" pathLength="1" stroke-dasharray="1" d="M28 47C17 38 5 32 10 20C15 10 27 14 31 23C34 7 50 7 55 18C61 32 40 46 28 47Z"/><path class="heart-underline" pathLength="1" stroke-dasharray="1" d="M24 54C37 52 51 46 59 37"/></svg>';
      record.field.appendChild(node);
      const item = { node, animations: [] };
      record.hearts.push(item);
      heartCycle(record, item, true);
    }
  }
  function syncHearts() {
    heartRecords.forEach(record => {
      if (!record.field && heartRunning(record)) createHearts(record);
      if (!record.field) return;
      record.field.hidden = !motion || blocked();
      record.hearts.forEach(item => item.animations.forEach(animation => {
        if (heartRunning(record)) animation.play(); else animation.pause();
      }));
    });
  }
  if (!preview && hasObserver && Element.prototype.animate) {
    document.querySelectorAll('[data-heart-scene]').forEach(section => heartRecords.push({ section, field: null, hearts: [] }));
  }

  function update(time) {
    frame = 0;
    if (blocked()) { developmentClock = 0; return; }
    syncTouchEffects(false);
    // Offscreen objects need no style or accessibility mutations. Their next
    // intersection event catches them up before they enter the reading area.
    if (!hasObserver || visibility.get(developing)) renderDeveloping(time);
    else developmentClock = 0;
    if (!hasObserver || visibility.get(boatsSection)) renderBoats();
    updateWriting();
  }
  function requestUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function syncMode() {
    motion = !preview && !reduced.matches && hasObserver;
    document.body.classList.toggle('has-scene-motion', motion);
    document.body.classList.toggle('card-preview', preview);
    currentBeat = -1;
    syncAmbient();
    syncHearts();
    syncTouchEffects();
    renderDeveloping();
    renderBoats();
    requestUpdate();
  }
  function syncLifecycle() {
    syncAmbient();
    syncHearts();
    syncTouchEffects();
    requestUpdate();
  }
  function resumeScrollInk() {
    clearTimeout(inkScrollTimer);
    inkScrollTimer = 0;
    if (!inkScrollActive) return;
    inkScrollActive = false;
    document.documentElement.classList.remove('archive-scroll-active');
    window.PocketfulWriting?.setScrollPaused(false);
    requestUpdate();
  }
  window.addEventListener('scroll', () => {
    // Let native touch/inertial scrolling finish before changing glyph masks.
    // The shared writer retains its exact cursor and continues at the same pace.
    if (pauseInkOnScroll && !reduced.matches && !preview) {
      if (!inkScrollActive) {
        inkScrollActive = true;
        document.documentElement.classList.add('archive-scroll-active');
        window.PocketfulWriting?.setScrollPaused(true);
      }
      clearTimeout(inkScrollTimer);
      inkScrollTimer = setTimeout(resumeScrollInk, 180);
    }
    requestUpdate();
  }, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  document.addEventListener('visibilitychange', syncLifecycle);
  document.addEventListener('apology:opening-start', syncLifecycle);
  document.addEventListener('apology:opened', syncLifecycle);
  reduced.addEventListener('change', syncMode);
  window.addEventListener('pagehide', () => { leaving = true; resumeScrollInk(); syncLifecycle(); });
  window.addEventListener('pageshow', () => { leaving = false; syncLifecycle(); });
  if ('ResizeObserver' in window) {
    const layoutObserver = new ResizeObserver(requestUpdate);
    sections.forEach(section => layoutObserver.observe(section));
    if (water) new ResizeObserver(() => {
      waterWidth = water.clientWidth;
      waterHeight = water.clientHeight;
      requestUpdate();
    }).observe(water);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(requestUpdate);
  syncMode();
  function onReady() {
    ready = true;
    initWriting();
    requestUpdate();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onReady, { once: true });
  else onReady();
})();
