(function () {
  'use strict';

  var group = document.querySelector('.closing-buttons');
  var result = document.getElementById('choice-result');
  if (!group || !result || group.dataset.choiceReady) return;

  var buttons = Array.from(group.querySelectorAll('button[data-choice]'));
  var stage = document.getElementById('petal-burst');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var selected = '';
  var smileCelebrated = false;
  var cleanup = 0;
  var responseFrame = 0;
  var responses = {
    smile: 'Bas, itni si muskurahat… mere liye bahut hai. Thank you for this little beginning. Ab thoda aur sununga, aur thoda aur sambhalunga. Tumhe bhi, aur humein bhi.',
    time: 'Theek hai. Take all the time you need. Tumhe jaldi theek feel karne ki zarurat nahi. Main is baar tumhari space ko bhi pyaar se sambhalunga. This little note will be right here.'
  };

  group.dataset.choiceReady = 'true';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'How you feel right now');
  var hint = document.getElementById('closing-choice-hint');
  if (hint) hint.remove();
  group.removeAttribute('aria-describedby');
  result.setAttribute('aria-atomic', 'true');

  function clearHearts() {
    window.clearTimeout(cleanup);
    if (stage) stage.replaceChildren();
  }

  function releasePaperHearts(button) {
    if (!stage || reduce.matches || smileCelebrated) return;
    smileCelebrated = true;
    var origin = button.getBoundingClientRect();
    var bounds = stage.getBoundingClientRect();
    stage.style.setProperty('--choice-origin-x', (origin.left + origin.width / 2 - bounds.left) + 'px');
    stage.style.setProperty('--choice-origin-y', (origin.top + origin.height / 2 - bounds.top) + 'px');
    for (var i = 0; i < 7; i++) {
      var heart = document.createElement('i');
      heart.className = 'choice-paper-heart';
      heart.style.setProperty('--heart-x', ((i - 3) * 28) + 'px');
      heart.style.setProperty('--heart-y', (-70 - (3 - Math.abs(i - 3)) * 15) + 'px');
      heart.style.setProperty('--heart-turn', ((i - 3) * 19) + 'deg');
      heart.style.setProperty('--heart-delay', (i % 3) * 45 + 'ms');
      stage.appendChild(heart);
    }
    cleanup = window.setTimeout(clearHearts, 1600);
  }

  buttons.forEach(function (button) {
    // This final answer becomes one keepsake for this page visit.
    button.disabled = false;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-controls', 'choice-result');
    button.addEventListener('click', function () {
      var choice = button.dataset.choice;
      if (!responses[choice] || selected) return;
      var moveFocus = document.activeElement === button;
      selected = choice;
      buttons.forEach(function (item) {
        item.disabled = true;
        item.hidden = item !== button;
        item.setAttribute('aria-pressed', String(item === button));
      });
      group.dataset.selected = choice;
      result.dataset.choice = choice;
      var storyKey = choice === 'smile' ? 'choiceSmileResponse' : 'choiceTimeResponse';
      result.dataset.story = storyKey;
      result.textContent = window.ApologyExperience?.copy ? window.ApologyExperience.copy(storyKey, responses[choice]) : responses[choice];
      if (window.ApologyExperience?.bindStory) window.ApologyExperience.bindStory(result);
      if (window.PocketfulWriting && typeof window.PocketfulWriting.write === 'function') {
        window.PocketfulWriting.write(result);
      } else {
        document.dispatchEvent(new CustomEvent('pocketful:response', { detail: { element: result, choice: choice } }));
      }
      if (moveFocus) {
        result.setAttribute('tabindex', '-1');
        result.focus({ preventScroll: true });
      }
      result.classList.remove('is-responding');
      window.cancelAnimationFrame(responseFrame);
      responseFrame = window.requestAnimationFrame(function () {
        result.classList.add('is-responding');
      });
      clearHearts();
      if (choice === 'smile') releasePaperHearts(button);
    });
  });

  if (reduce.addEventListener) reduce.addEventListener('change', clearHearts);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearHearts();
  });
})();
