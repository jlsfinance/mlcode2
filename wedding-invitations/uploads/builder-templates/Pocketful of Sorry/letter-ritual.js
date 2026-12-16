(function () {
  'use strict';
  var root = document.querySelector('[data-letter-ritual]');
  if (!root || root.dataset.letterVersion) return;
  var stage = root.querySelector('.envelope-stage');
  var envelope = root.querySelector('.envelope');
  var paper = root.querySelector('.little-letter');
  var face = root.querySelector('.letter-face');
  var seal = root.querySelector('.envelope-seal');
  var status = root.querySelector('.envelope-feedback');
  if (!stage || !envelope || !paper || !face || !seal || !status) return;
  root.dataset.letterVersion = 'paper-envelope-tucked-5';
  var open = false, openedY = 0, reservedSpace = 0;
  var previousY = window.scrollY || 0;
  function renderWords() {
    var key = open ? 'envelopeOpenResponse' : 'envelopeClosedHint';
    var fallback = open ? "Some things matter more than being right. You're one of them." : 'Tap the little seal. A small note, just for you.';
    status.dataset.story = key;
    status.textContent = window.ApologyExperience?.copy ? window.ApologyExperience.copy(key, fallback) : fallback;
    if (window.ApologyExperience?.bindStory) window.ApologyExperience.bindStory(status);
  }

  function measurePaper() {
    var height = Math.ceil(face.offsetHeight);
    if (height <= 0) return;
    reservedSpace = Math.max(reservedSpace, height);
    root.style.setProperty('--letter-face-height', height + 'px');
    root.style.setProperty('--letter-space', reservedSpace + 'px');
  }
  function setOpen(next) {
    var changed = next !== open;
    open = next;
    if (open) {
      measurePaper();
      root.classList.add('has-opened');
      openedY = previousY = window.scrollY || 0;
    }
    envelope.classList.toggle('open', open);
    root.classList.toggle('is-open', open);
    paper.setAttribute('aria-hidden', String(!open));
    paper.inert = !open;
    seal.hidden = false;
    seal.setAttribute('aria-expanded', String(open));
    seal.setAttribute('aria-label', open ? 'Your little letter is open' : 'Open your little letter');
    renderWords();
    if (changed) root.dispatchEvent(new CustomEvent(open ? 'pocketful:letter-open' : 'pocketful:letter-close', {
      bubbles: true, detail: { open: open }
    }));
  }
  function onScroll() {
    var y = window.scrollY || 0;
    var downward = y > previousY;
    previousY = y;
    // Opening changes the layout, but cannot close a letter still in view.
    // The retained top reserve means folding an offscreen note never pulls the page up.
    if (open && downward && y > openedY + 24 && stage.getBoundingClientRect().bottom < -12) setOpen(false);
  }

  seal.setAttribute('aria-controls', paper.id || 'lifafa-letter');
  seal.addEventListener('click', function () { if (!open) setOpen(true); });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pageshow', function () { previousY = window.scrollY || 0; });
  document.addEventListener('apology:config', function () { renderWords(); measurePaper(); });
  if ('ResizeObserver' in window) new ResizeObserver(measurePaper).observe(face);
  else window.addEventListener('resize', measurePaper);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measurePaper);
  measurePaper();
  setOpen(false);
}());
