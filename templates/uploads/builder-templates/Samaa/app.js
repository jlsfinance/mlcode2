(() => {
'use strict';

const template = window.SamaaTemplate;
if (!template) return;

const $ = (q, scope = document) => scope.querySelector(q);
const $$ = (q, scope = document) => [...scope.querySelectorAll(q)];
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const ease = n => { const x = clamp(n); return x * x * (3 - 2 * x); };
const safeGet = key => { try { return localStorage.getItem(key); } catch { return null; } };
const safeSet = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
const arrival = $('.arrival');
const entrance = $('.entrance');
const heroWords = $('.hero-words');
const contents = $('#contents-dialog');
const photoDialog = $('#photo-dialog');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const parameters = template.params;
const ENTRANCE_DURATION = 7200;
let dateStateKey = template.dateStateKey();
history.scrollRestoration = 'manual';
if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
const fixedPose = parameters.has('pose') ? clamp(Number(parameters.get('pose')) || 0) : null;
const fixedObject = parameters.get('object');
const fixedObjectPose = parameters.has('objectPose') ? clamp(Number(parameters.get('objectPose')) || 0) : null;
let manualGentle = safeGet('samaa-gentle') === 'true';
let gentle = manualGentle || reducedMotion.matches;
let entered = false;
let playingEntrance = false;
let openingAttempt = 0;
let openingTime = 0;
let lastTime = 0;
let ambientAudio = null;
let pause = false;
let imagesReady = false;
let foilRevealed = false;
window.addEventListener('pageshow', () => {
  if (!entered && !location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
});

const animatedSections = [];
function syncScenes() {
  const previous = new Map(animatedSections.map(scene => [scene.node, scene]));
  animatedSections.length = 0;
  for (const chapter of $$('.motion-section')) {
    const scene = previous.get(chapter) || {
      node: chapter, object: $('.physical-object', chapter), progress: 0, hold: 0, active: false,
      duration: chapter.dataset.motion === 'mehndi' ? 1080 : 1280
    };
    if (fixedObject === chapter.id && fixedObjectPose !== null) scene.progress = fixedObjectPose;
    animatedSections.push(scene);
    updateObject(scene, scene.progress);
  }
}

function announce(text) { $('#announcement').textContent = text; }

function setGentle(value) {
  const anchor = entered && value !== gentle ? $$('.invitation > [id]').find(node => {
    const rect = node.getBoundingClientRect();
    return rect.top <= innerHeight * .4 && rect.bottom > innerHeight * .4;
  }) : null;
  gentle = value;
  document.body.classList.toggle('gentle', value);
  $('#gentle-motion').checked = value;
  if (value && playingEntrance) finishEntrance();
  if (anchor) requestAnimationFrame(() => anchor.scrollIntoView({ block: 'start', behavior: 'instant' }));
}
setGentle(gentle);

function lockDetails(value) {
  $$('.invitation > section:not(.arrival), .invitation > #celebrations, .invitation > footer').forEach(node => { node.inert = value; });
  $('.guest-controls').inert = value;
  $('.hero-words').inert = value;
  $('.scroll-cue').inert = value;
}
lockDetails(true);

function paintEntrance(progress) {
  const time = progress * ENTRANCE_DURATION / 1000;
  const left = ease((time - .45) / 2.85);
  const right = ease((time - .60) / 2.9);
  const camera = ease((time - 1.05) / 5.15);
  arrival.style.setProperty('--camera-progress', camera.toFixed(4));
  arrival.style.setProperty('--clasp-release', ease(time / .45).toFixed(4));
  arrival.style.setProperty('--left-turn', `${left * 98}deg`);
  arrival.style.setProperty('--right-turn', `${right * -98}deg`);
  arrival.style.setProperty('--travel', `${camera * 1020}px`);
  arrival.style.setProperty('--garden-scale', (1.015 + camera * .185).toFixed(4));
  arrival.style.setProperty('--entrance-alpha', 1 - ease((time - 5.65) / .55));
  arrival.style.setProperty('--copy-alpha', 1 - ease(time / .6));
  arrival.style.setProperty('--seam', Math.sin(clamp((time - .2) / 1.3) * Math.PI) * .55);
  arrival.style.setProperty('--hero-visibility', ease((time - 3.9) / 1.2));
  $$('.hero-words .ink, .scroll-cue').forEach((el, idx) => {
    const delay = 5.10 + idx * .22;
    const value = progress === 1 ? 1 : ease((time - delay) / .8);
    el.style.opacity = value;
    el.style.transform = `translateY(${(1 - value) * 12}px)`;
  });
  $('.hero-couple').style.opacity = 1;
  $('.hero-couple').style.transform = `translateY(${(1 - camera) * 42}px) scale(${.67 + camera * .33})`;
  arrival.dataset.openingProgress = progress.toFixed(3);
}
paintEntrance(fixedPose ?? 0);

function finishEntrance() {
  entered = true;
  playingEntrance = false;
  openingTime = ENTRANCE_DURATION;
  paintEntrance(1);
  entrance.hidden = true;
  heroWords.setAttribute('aria-hidden', 'false');
  document.body.classList.remove('at-the-door');
  document.body.classList.add('entered');
  lockDetails(false);
  announce(template.names() ? 'Welcome to the wedding invitation for ' + template.names() + '.' : 'Welcome to the wedding invitation.');
  if (document.activeElement === $('#open-invitation') || document.activeElement === $('#skip-opening')) {
    $('.hero-words h1').setAttribute('tabindex', '-1');
    $('.hero-words h1').focus({ preventScroll: true });
  }
}

async function beginEntrance(instant = false) {
  if (playingEntrance || entered) return;
  const attempt = ++openingAttempt;
  window.scrollTo({ top: 0, behavior: 'instant' });
  $('#open-invitation').disabled = true;
  if (!imagesReady && !instant) await criticalImages;
  if (entered || attempt !== openingAttempt) return;
  if (instant || gentle) {
    finishEntrance();
    $('.hero-words h1').setAttribute('tabindex', '-1');
    $('.hero-words h1').focus({ preventScroll: true });
    return;
  }
  openingTime = 0;
  playingEntrance = true;
  lastTime = 0;
  $('#loading-status').textContent = '';
  entrance.setAttribute('aria-label', 'The doors are opening into our jasmine courtyard');
}

const coverObjects = ['pearl-clasp-v2', 'brass-lantern-v2'].map(name => {
  const img = new Image(); img.src = `assets/${name}.webp`; return img;
});
const criticalImages = Promise.allSettled([
  ...[...$$('.arrival img'), ...coverObjects].map(img => img.decode?.() || Promise.resolve()),
  document.fonts?.ready || Promise.resolve()
]).then(() => {
  imagesReady = true;
  $('#loading-status').textContent = '';
  arrival.dataset.artReady = 'true';
});

$('#open-invitation').addEventListener('click', () => beginEntrance());
$('#skip-opening').addEventListener('click', () => beginEntrance(true));
$('.skip-link').addEventListener('click', e => { e.preventDefault(); beginEntrance(true); });

function replay() {
  closeAllDialogs();
  openingAttempt++;
  resetDate();
  window.scrollTo({ top: 0, behavior: 'instant' });
  try { history.replaceState(null, '', location.pathname + location.search); } catch (_) { /* Published srcdoc keeps its original location. */ }
  entered = false;
  playingEntrance = false;
  openingTime = 0;
  entrance.hidden = false;
  entrance.setAttribute('aria-label', 'An invitation, with love');
  heroWords.setAttribute('aria-hidden', 'true');
  document.body.classList.add('at-the-door');
  document.body.classList.remove('entered');
  lockDetails(true);
  $('#open-invitation').disabled = false;
  paintEntrance(0);
  $('#loading-status').textContent = '';
  $('#open-invitation').focus({ preventScroll: true });
  document.dispatchEvent(new Event('wedding:replay'));
}
$$('.replay-trigger').forEach(button => button.addEventListener('click', replay));

function updateObject(scene, value) {
  const p = ease(value);
  scene.node.style.setProperty('--open', p.toFixed(4));
  scene.node.style.setProperty('--copy', ease((p - .67) / .31).toFixed(4));
  scene.node.style.setProperty('--fold-angle', `${p * 178}deg`);
  scene.node.style.setProperty('--scroll-inset', `${(1 - p) * 47}%`);
  scene.node.style.setProperty('--rod-shift', `${8 + p * (scene.object.clientWidth * .5 - 8)}px`);
  scene.node.style.setProperty('--roller-light', (1 + Math.sin(p * Math.PI * 2) * .055).toFixed(4));
  scene.node.style.setProperty('--letter-lift', `${p * -24}px`);
  scene.node.style.setProperty('--pocket-depth', p > .78 ? '0' : '2');
  scene.node.dataset.progress = value.toFixed(3);
  scene.node.classList.toggle('reading-ready', p > .86);
  $$('.calendar-link', scene.node).forEach(button => { button.inert = p < .85; });
}
syncScenes();

const copyObserver = new MutationObserver(scheduleTextFlow);
let textFlowFrame = 0;

function scheduleTextFlow() {
  if (!textFlowFrame) textFlowFrame = requestAnimationFrame(updateTextFlow);
}

function syncSceneFades() {
  const visible = $$('.invitation > section, .invitation > footer, #celebrations > *')
    .filter(chapter => !chapter.closest('[hidden]'));
  for (const [index, chapter] of visible.entries()) {
    const stage = chapter === arrival ? arrival : $('.scene-stage, .promise-stage', chapter);
    if (!stage) continue;
    const next = visible[index + 1];
    const color = next && getComputedStyle(next).backgroundColor;
    if (color && color !== 'rgba(0, 0, 0, 0)') stage.style.setProperty('--next-surface', color);
    else stage.style.removeProperty('--next-surface');
  }
}

function updateTextFlow() {
  textFlowFrame = 0;
  copyObserver.disconnect();
  const chapters = [$('#family-letter'), $('#our-promise'), ...$$('.event-section')];
  for (const chapter of chapters) {
    const copy = $$('.family-copy, .promise-copy, .event-copy, .event-footnote, .nikah-vows', chapter);
    chapter.classList.remove('reading-flow');
    const nikah = chapter.dataset.samaaCeremony === 'nikah';
    const needsRoom = !chapter.hidden && (
      copy.some(copyNeedsRoom) ||
      (nikah && nikahVowsNeedRoom(chapter))
    );
    chapter.classList.toggle('reading-flow', needsRoom);
    for (const element of copy) {
      copyObserver.observe(element, {
        childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style', 'hidden']
      });
    }
  }
  syncSceneFades();
}

function copyNeedsRoom(element) {
  if (!element.matches('.family-copy, .promise-copy, .event-copy')) {
    return element.scrollHeight > element.clientHeight + 1;
  }
  // Measure the text layout without counting the animated ink's translated overflow.
  return [...element.children].some(child =>
    child.offsetParent === element && child.offsetTop + child.offsetHeight > element.clientHeight + 1
  );
}

function nikahVowsNeedRoom(chapter) {
  const vows = $('.nikah-vows', chapter).getBoundingClientRect();
  const portraits = $('.ceremony-figures .vow-bride', chapter).getBoundingClientRect();
  return vows.height > 0 && vows.bottom > portraits.top + 12;
}

updateTextFlow();
window.addEventListener('resize', scheduleTextFlow);
document.fonts.ready.then(scheduleTextFlow);
document.fonts.addEventListener('loadingdone', scheduleTextFlow);

function updateScenes(dt, viewportTop, viewportHeight) {
  const viewportBottom = viewportTop + viewportHeight;
  for (const scene of animatedSections) {
    if (scene.node.hidden || scene.node.closest('[hidden]')) continue;
    if (fixedObject === scene.node.id && fixedObjectPose !== null) {
      scene.progress = fixedObjectPose;
      updateObject(scene, fixedObjectPose);
      continue;
    }
    const rect = scene.node.getBoundingClientRect();
    const object = scene.object.getBoundingClientRect();
    const visible = Math.min(object.bottom, viewportBottom) - Math.max(object.top, viewportTop);
    const readingStart = scene.node.dataset.motion === 'letter' ? .36 : .54;
    const inReadingArea = object.top < viewportTop + viewportHeight * readingStart &&
      visible >= Math.min(object.height * .52, viewportHeight * .50);
    scene.hold = inReadingArea ? scene.hold + dt : 0;
    if (scene.hold >= 100) scene.active = true;
    // Re-arm the animation after leaving the chapter in either direction.
    if (object.top >= viewportBottom || rect.bottom <= viewportTop) {
      scene.active = false;
      scene.hold = 0;
    }
    let next = scene.progress;
    if (gentle) next = 1;
    else if (!scene.active) next = 0;
    else if (visible > 0) next = Math.min(1, next + dt / scene.duration);
    if (next !== scene.progress) {
      scene.progress = next;
      updateObject(scene, next);
    }
    scene.node.classList.toggle('scene-active', rect.top < viewportBottom && rect.bottom > viewportTop);
  }
}

function frame(now) {
  const dt = lastTime ? Math.max(0, Math.min(96, now - lastTime)) : 0;
  lastTime = now;
  if (!pause) {
    if (fixedPose !== null && !entered) paintEntrance(fixedPose);
    else if (playingEntrance) {
      openingTime = Math.min(ENTRANCE_DURATION, openingTime + dt);
      paintEntrance(openingTime / ENTRANCE_DURATION);
      if (openingTime >= ENTRANCE_DURATION) finishEntrance();
    }
    const viewportTop = window.visualViewport?.offsetTop || 0;
    const viewportHeight = window.visualViewport?.height || innerHeight;
    if (entered) updateScenes(dt, viewportTop, viewportHeight);
    window.CourtyardMotion?.update(dt, { entered, gentle, viewportTop, viewportHeight });
    window.InvitationPolish?.update(dt, { entered, gentle });
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function syncPause() {
  lastTime = 0;
  pause = document.hidden || contents.open || photoDialog.open;
  document.body.classList.toggle('motion-paused', pause);
  if (ambientAudio?.context) {
    const next = pause || !ambientAudio.playing ? 'suspend' : 'resume';
    ambientAudio.context[next]().catch(() => {});
  }
}
document.addEventListener('visibilitychange', syncPause);

function closeAllDialogs() {
  if (contents.open) contents.close();
  if (photoDialog.open) photoDialog.close();
  syncPause();
}
$('#contents-open').addEventListener('click', () => { contents.showModal(); syncPause(); });
for (const dialog of [contents, photoDialog]) {
  $('.dialog-close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', syncPause);
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
}
$('#gentle-motion').addEventListener('change', event => {
  manualGentle = event.target.checked;
  safeSet('samaa-gentle', String(manualGentle));
  setGentle(manualGentle || reducedMotion.matches);
});
reducedMotion.addEventListener('change', () => setGentle(manualGentle || reducedMotion.matches));

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]:not(.skip-link)');
  if (!link) return;
  const destination = document.getElementById(link.hash.slice(1));
  if (!destination || destination.closest('[hidden]')) return;
  event.preventDefault();
  if (!entered) finishEntrance();
  closeAllDialogs();
  destination.scrollIntoView({ behavior: gentle ? 'instant' : 'smooth', block: 'start' });
  try { history.replaceState(null, '', '#' + destination.id); } catch (_) { /* Preserve the canonical guest URL. */ }
});

function addPetals() {
  $$('.petals, .event-petals').forEach((layer, layerIndex) => {
    if (layer.childElementCount) return;
    for (let n = 0; n < 7; n++) {
      const petal = document.createElement('i');
      petal.className = 'petal';
      const left = n % 2 === 0 ? 2 + (n * 3) % 13 : 86 + (n * 3) % 13;
      petal.style.setProperty('--x', `${left}%`);
      petal.style.setProperty('--duration', `${13 + (n * 3 + layerIndex) % 11}s`);
      petal.style.setProperty('--delay', `${-(n * 2.4 + layerIndex)}s`);
      petal.style.setProperty('--drift', `${n % 2 ? -13 : 17}px`);
      petal.style.width = `${4 + n % 4}px`;
      petal.style.height = `${7 + n % 4}px`;
      layer.append(petal);
    }
  });
}
addPetals();

/* Keep the scratch card revealed for this visit, and set up fresh foil when replaying the invitation. */
const foil = $('#date-foil');
const foilContext = foil.getContext('2d', { willReadFrequently: true });
let scratching = false;
let scratchMoves = 0;
let lastScratch = null;

function drawFoil() {
  if (!foilContext || foilRevealed) return;
  const size = foil.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  foil.width = Math.max(1, Math.round(size.width * ratio));
  foil.height = Math.max(1, Math.round(size.height * ratio));
  foilContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  foilContext.globalCompositeOperation = 'source-over';
  const gradient = foilContext.createLinearGradient(0, 0, size.width, size.height);
  gradient.addColorStop(0, '#a8864f'); gradient.addColorStop(.28, '#d4bb81'); gradient.addColorStop(.54, '#bba16c'); gradient.addColorStop(.79, '#d7c18e'); gradient.addColorStop(1, '#9b7f4e');
  foilContext.fillStyle = gradient;
  foilContext.fillRect(0, 0, size.width, size.height);
  foilContext.lineWidth = .6;
  for (let i = 0; i < size.width * 2; i += 7) {
    foilContext.strokeStyle = i % 3 ? '#ffefc730' : '#69543514';
    foilContext.beginPath(); foilContext.moveTo(i, 0); foilContext.lineTo(i - size.height, size.height); foilContext.stroke();
  }
  foilContext.strokeStyle = '#f9e9ba55'; foilContext.lineWidth = 1;
  foilContext.strokeRect(18, 18, size.width - 36, size.height - 36);
}

function reflectDate() {
  $('.date-medallion').classList.toggle('date-revealed', foilRevealed);
  const button = $('#reveal-date');
  button.disabled = foilRevealed;
  button.textContent = foilRevealed ? 'Our day, revealed' : 'Reveal our date';
  const dateCopy = $('#date-revealed-copy');
  dateCopy.textContent = template.dateAnnouncement();
  dateCopy.hidden = !foilRevealed;
  $('[data-samaa-layer="date-instruction"]').hidden = foilRevealed;
  $('#celebrate-again').hidden = !foilRevealed;
  $('#date-celebration-note').inert = !foilRevealed;
}

function revealDate() {
  if (foilRevealed) return;
  foilRevealed = true;
  reflectDate();
  $('#date-status').textContent = 'Wedding date revealed. ' + template.dateAnnouncement();
  document.dispatchEvent(new CustomEvent('wedding:date-revealed'));
}

function resetDate() {
  foilRevealed = false;
  scratching = false;
  scratchMoves = 0;
  lastScratch = null;
  $('.foil-caption').style.opacity = '';
  $('#date-status').textContent = '';
  reflectDate();
  drawFoil();
}

function eraseAt(e) {
  if (!foilContext || !scratching || foilRevealed) return;
  const r = foil.getBoundingClientRect();
  const point = { x: e.clientX - r.left, y: e.clientY - r.top };
  foilContext.globalCompositeOperation = 'destination-out';
  foilContext.lineCap = 'round'; foilContext.lineJoin = 'round'; foilContext.lineWidth = 35;
  foilContext.beginPath(); foilContext.moveTo(lastScratch?.x ?? point.x, lastScratch?.y ?? point.y); foilContext.lineTo(point.x, point.y); foilContext.stroke();
  foilContext.beginPath(); foilContext.arc(point.x, point.y, 17.5, 0, Math.PI * 2); foilContext.fill();
  lastScratch = point;
  $('.foil-caption').style.opacity = '0';
  if (++scratchMoves % 6 === 0) {
    const pixels = foilContext.getImageData(0, 0, foil.width, foil.height).data;
    let clear = 0, total = 0;
    for (let i = 3; i < pixels.length; i += 64) { total++; if (pixels[i] < 100) clear++; }
    if (clear / total > .43) revealDate();
  }
}
foil.addEventListener('pointerdown', e => { scratching = true; lastScratch = null; foil.setPointerCapture(e.pointerId); eraseAt(e); });
foil.addEventListener('pointermove', eraseAt);
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) foil.addEventListener(name, () => { scratching = false; lastScratch = null; });
$('#reveal-date').addEventListener('click', revealDate);
new ResizeObserver(drawFoil).observe(foil);
reflectDate();

function countdown() {
  const day = template.weddingDate();
  const seconds = day ? Math.max(0, Math.floor((+day - Date.now()) / 1000)) : null;
  const display = value => seconds === null ? '—' : String(value).padStart(2, '0');
  $('#days').textContent = display(Math.floor(seconds / 86400));
  $('#hours').textContent = display(Math.floor(seconds % 86400 / 3600));
  $('#minutes').textContent = display(Math.floor(seconds % 3600 / 60));
}
countdown();
setInterval(countdown, 30000);

$$('[data-samaa-photo]').forEach(button => button.addEventListener('click', () => {
  if (button.hidden) return;
  const image = $('img', button);
  if (!image.getAttribute('src')) return;
  $('#enlarged-photo').src = image.currentSrc || image.src;
  $('#enlarged-photo').alt = image.alt;
  $('#photo-caption').textContent = $('span', button).textContent;
  $('#photo-caption').hidden = !$('#photo-caption').textContent;
  photoDialog.showModal();
  syncPause();
}));

/* Gentle synthesized ambience, created on the first guest gesture. */
function createAmbience() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) throw new Error('Audio is unavailable in this browser.');
  const context = new AudioContextClass();
  const master = context.createGain(); master.gain.value = .12; master.connect(context.destination);
  const tones = [130.81, 196, 261.63];
  tones.forEach((frequency, i) => {
    const osc = context.createOscillator(); const gain = context.createGain();
    osc.type = 'sine'; osc.frequency.value = frequency; gain.gain.value = .045 / (i + 1);
    osc.connect(gain); gain.connect(master); osc.start();
  });
  const data = { context, master, playing: false, interval: null };
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25];
  let index = 0;
  data.interval = setInterval(() => {
    if (!data.playing || pause) return;
    const osc = context.createOscillator(), gain = context.createGain(), time = context.currentTime;
    osc.type = 'sine'; osc.frequency.value = notes[index++ % notes.length];
    gain.gain.setValueAtTime(0, time); gain.gain.linearRampToValueAtTime(.17, time + .12); gain.gain.exponentialRampToValueAtTime(.001, time + 3.2);
    osc.connect(gain); gain.connect(master); osc.start(time); osc.stop(time + 3.3);
  }, 3200);
  return data;
}
const soundToggle = $('#sound-toggle');
function reflectSound(playing) {
  if (window.EAMusic?.suppressesNative()) return;
  soundToggle.setAttribute('aria-pressed', String(playing));
  soundToggle.setAttribute('aria-label', playing ? 'Turn off soft ambience' : 'Turn on soft ambience');
  $('.control-label', soundToggle).textContent = playing ? 'Sound on' : 'Sound';
}
async function setAmbience(playing, manual = false) {
  try {
    ambientAudio ||= createAmbience();
    ambientAudio.playing = playing;
    await ambientAudio.context[playing ? 'resume' : 'suspend']();
    if (playing !== ambientAudio.playing) return;
    reflectSound(playing);
    if (manual) announce(playing ? 'Soft ambience is on.' : 'Sound is off.');
  } catch {
    if (ambientAudio) ambientAudio.playing = false;
    reflectSound(false);
    if (manual) announce('Sound could not start in this browser. The invitation remains available.');
  }
}
const stopAutomaticSound = window.EAMusic?.onNativeGesture?.(soundToggle, () => {
  // A blocked resume can stay pending until a later activating gesture.
  if (!pause && ambientAudio?.context.state !== 'running') setAmbience(true);
});
soundToggle.addEventListener('click', () => {
  if (window.EAMusic?.suppressesNative()) return;
  const playing = ambientAudio?.playing && ambientAudio.context.state === 'running';
  if (playing) stopAutomaticSound?.();
  setAmbience(!playing, true);
});

window.EAMusic?.registerNative(() => {
  if (!ambientAudio) return;
  ambientAudio.playing = false;
  ambientAudio.context.suspend().catch(() => {});
  reflectSound(false);
});

let skipOpening = template.shouldSkipOpening();
if (skipOpening) finishEntrance();
document.addEventListener('samaa:configuration', () => {
  syncScenes();
  scheduleTextFlow();
  addPetals();
  const nextKey = template.dateStateKey();
  if (dateStateKey !== nextKey) {
    dateStateKey = nextKey;
    resetDate();
  } else reflectDate();
  countdown();
  const nextSkip = template.shouldSkipOpening();
  if (nextSkip && !entered) finishEntrance();
  else if (template.builder && skipOpening && !nextSkip) replay();
  skipOpening = nextSkip;
});

function revealBuilderLayer(target) {
  const scene = animatedSections.find(item => item.node.contains(target));
  if (scene && scene.progress < 1) {
    scene.active = true;
    scene.progress = 1;
    updateObject(scene, 1);
  }
  if (!foilRevealed && (target.closest('.medallion-inner, .date-celebration-note') || target.id === 'celebrate-again')) {
    foilRevealed = true;
    reflectDate();
  }
  if (target.closest('.vow-whisper')) window.CourtyardMotion?.revealPromise?.();
  target.closest('.rich-heading, .sentence-copy')?.classList.add('text-in');
}

function showBuilderSection(section, behavior) {
  const target = template.showSection(section, behavior);
  if (target && behavior === 'instant') revealBuilderLayer(target);
}

let shownSection = template.sectionId;
window.SamaaScenes = Object.freeze({
  showSection(section) {
    if (section === 'opening' && entered && template.openingEnabled()) replay();
    else if (section !== 'opening' && !entered) finishEntrance();
    if (section !== shownSection) showBuilderSection(section, gentle || !shownSection ? 'instant' : 'smooth');
    shownSection = section;
  }
});
if (template.builder) window.EverafterRevealLayer = revealBuilderLayer;
if (template.builder && template.sectionId) {
  requestAnimationFrame(() => showBuilderSection(template.sectionId, 'instant'));
}

// A supplied section link opens directly to its usable chapter.
const target = location.hash && document.getElementById(location.hash.slice(1));
if (target && !target.closest('[hidden]') && fixedPose === null) {
  criticalImages.then(() => {
    finishEntrance();
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
  });
}
window.addEventListener('pagehide', () => { ambientAudio?.context?.suspend().catch(() => {}); });

})();
