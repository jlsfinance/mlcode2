/* Shared cached photographic accents, no frame loop or scroll interception. */
(() => {
  'use strict';
  const story = document.querySelector('[data-story]');
  if (!story) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [...story.querySelectorAll('[data-story-scene]')];
  const locations = [
    [{right:'-25px',top:'395px',width:70},{left:'-32px',top:'74%',width:86},{right:'-23px',top:'93px',width:61},{left:'-34px',top:'360px',width:50}],
    [{right:'-22px',top:'265px',width:88},{left:'-30px',top:'70%',width:82},{right:'-24px',top:'70px',width:48},{left:'-23px',top:'52%',width:49}],
    [{right:'-30px',top:'30%',width:94},{left:'-31px',top:'67%',width:76},{left:'-25px',top:'10%',width:44},{right:'-28px',top:'82%',width:48}],
    [{right:'-27px',top:'31%',width:85},{left:'-27px',top:'73%',width:77},{left:'-25px',top:'12%',width:44},{right:'-28px',top:'86%',width:50}],
    [{left:'-27px',top:'28%',width:82},{right:'-22px',top:'72%',width:84},{right:'-24px',top:'9%',width:44},{left:'-26px',top:'85%',width:50}],
    [{left:'-21px',top:'34%',width:78},{right:'-32px',top:'49%',width:78},{right:'-23px',top:'39%',width:48},{left:'-28px',top:'54%',width:50}]
  ];
  function picture(src, className) {
    const img = document.createElement('img');
    img.src = src; img.alt = ''; img.className = className;
    img.draggable = false; img.loading = 'lazy'; img.decoding = 'async';
    return img;
  }
  scenes.forEach((scene, index) => {
    if (scene.querySelector('.scene-romance')) return;
    const air = document.createElement('div');
    air.className = 'scene-romance'; air.setAttribute('aria-hidden', 'true');
    locations[index].forEach((position, i) => {
      const float = document.createElement('span'); float.className = 'romance-heart';
      const image = picture(`assets/heart-balloon-${(index + i) % 2 ? 'champagne' : 'rose'}.webp`, '');
      image.width = 300; image.height = (index + i) % 2 ? 441 : 479;
      float.style.setProperty('--heart-top', position.top);
      float.style.setProperty('--heart-width', `${position.width}px`);
      float.style.setProperty('--heart-left', position.left || 'auto');
      float.style.setProperty('--heart-right', position.right || 'auto');
      float.style.setProperty('--heart-time', `${11 + (index % 3) * 2 + i * 3}s`);
      float.style.setProperty('--heart-delay', `${-2 - index - i * 4}s`);
      float.style.setProperty('--heart-opacity', i < 2 ? '.93' : '.76');
      float.append(image); air.append(float);
    });
    for (let i = 0; i < 3; i++) {
      const petal = picture('assets/blush-petal.webp', 'romance-petal');
      petal.width = petal.height = 96;
      petal.style.setProperty('--petal-left', `${[6,91,77][i]}%`);
      petal.style.setProperty('--petal-top', `${[18,47,83][i]}%`);
      petal.style.setProperty('--petal-width', `${[15,18,12][i]}px`);
      petal.style.setProperty('--petal-time', `${17 + i * 4 + index}s`);
      petal.style.setProperty('--petal-delay', `${-5 - i * 5 - index}s`);
      air.append(petal);
    }
    if (index < 5) {
      for (let i = 0; i < 2; i++) {
        const glint = document.createElement('i'); glint.className = 'romance-glint';
        glint.style.setProperty('--glint-x', `${i ? 94 : 5}%`);
        glint.style.setProperty('--glint-y', `${i ? 62 : 37}%`);
        glint.style.setProperty('--glint-time', `${7 + index + i * 2}s`);
        glint.style.setProperty('--glint-delay', `${-index - i * 3}s`);
        air.append(glint);
      }
    }
    if (index === 5) {
      for (let i = 0; i < 5; i++) {
        const light = document.createElement('i'); light.className = 'romance-firefly';
        light.style.setProperty('--fly-x', `${[11,84,18,76,50][i]}%`);
        light.style.setProperty('--fly-y', `${[41,50,59,66,72][i]}%`);
        light.style.setProperty('--fly-time', `${5.4 + i * .8}s`);
        light.style.setProperty('--fly-delay', `${-i * 1.6}s`);
        air.append(light);
      }
    }
    scene.prepend(air);
  });

  // Live text keeps its native line breaks and accessible reading order. These
  // finite reveals start at the text itself, not while a long scene is offscreen.
  const typeTargets = [];
  scenes.forEach(scene => {
    const title = scene.querySelector('.story-title');
    if (!title || title.classList.contains('romance-title')) return;
    title.classList.add('romance-title');
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let wordIndex = 0;
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part || /^\s+$/.test(part)) { fragment.append(document.createTextNode(part)); return; }
        const word = document.createElement('span'); word.className = 'romance-word';
        word.textContent = part;
        word.style.setProperty('--word-delay', `${Math.min(wordIndex++ * .065, .52)}s`);
        fragment.append(word);
      });
      node.replaceWith(fragment);
    });
    typeTargets.push(title);
  });
  story.querySelectorAll('.hero-dedication,.hero-portrait figcaption,.hero-small-note,.memory-whisper,.promise-panel p,.rose-message p,.story-signoff').forEach(copy => {
    copy.classList.add('romance-handwrite');
    typeTargets.push(copy);
  });
  const typeObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('ink-seen');
      typeObserver.unobserve(entry.target);
    });
  }, {threshold:.12,rootMargin:'0px 0px -5% 0px'}) : null;
  function settleText(detail) {
    if (!reduced.matches && !detail?.reduced && !detail?.paused && !document.body.classList.contains('motion-paused')) return;
    typeTargets.forEach(copy => {
      copy.classList.add('ink-seen', 'ink-settled');
      typeObserver?.unobserve(copy);
    });
  }
  typeTargets.forEach(copy => {
    if (typeObserver) typeObserver.observe(copy);
    else copy.classList.add('ink-seen', 'ink-settled');
  });
  window.addEventListener('moonlit:motionchange', event => settleText(event.detail));
  reduced.addEventListener('change', () => settleText());
  settleText();
  const teddy = story.querySelector('[data-teddy-touch]');
  const teddyCopy = story.querySelector('[data-teddy-copy]');
  const teddyGuidance = story.querySelector('[data-teddy-guidance]');
  function finishTeddyHeart() {
    if (!teddy?.classList.contains('is-loved')) return;
    teddy.dataset.balloonState = 'complete';
    teddy.classList.remove('is-hugging');
    teddy.removeAttribute('aria-busy');
    teddy.setAttribute('aria-label', 'A little heart, sent just for you.');
    teddyCopy.dataset.moonlitWord = 'teddyFinished';
    teddyCopy.textContent = MoonlitContent.text('teddyFinished');
    teddyGuidance.dataset.moonlitWord = 'teddyFinishedHint';
    teddyGuidance.textContent = MoonlitContent.text('teddyFinishedHint');
  }
  teddy?.addEventListener('click', () => {
    if (teddy.classList.contains('is-loved')) return;
    teddy.classList.add('is-loved');
    teddy.disabled = true;
    teddy.setAttribute('aria-busy', 'true');
    teddy.setAttribute('aria-label', 'A little heart is filling up and floating to you.');
    teddy.dataset.balloonState = 'sending';
    teddyCopy.dataset.moonlitWord = 'teddySending';
    teddyCopy.textContent = MoonlitContent.text('teddySending');
    teddyGuidance.dataset.moonlitWord = 'teddySendingHint';
    teddyGuidance.textContent = MoonlitContent.text('teddySendingHint');
    if (reduced.matches) finishTeddyHeart();
    else teddy.classList.add('is-hugging');
  });
  teddy?.addEventListener('animationend', event => {
    if (event.animationName === 'teddy-heart-release') finishTeddyHeart();
  });
  if (teddy && 'IntersectionObserver' in window) {
    // Pause this finite response even when another part of the tall hero is visible.
    const teddyObserver = new IntersectionObserver(entries => {
      teddy.dataset.awake = String(entries[0].isIntersecting);
    }, {rootMargin:'20px 0px', threshold:0});
    teddyObserver.observe(teddy.closest('.teddy-keepsake'));
  }
  reduced.addEventListener('change', () => { if (reduced.matches) finishTeddyHeart(); });
  const garden = story.querySelector('.closing-scene');
  const lantern = story.querySelector('[data-garden-lantern]');
  if (garden && lantern) {
    const gardenStage = garden.querySelector('[data-garden-stage]') || garden;
    function placeLantern() {
      const w = gardenStage.clientWidth, h = gardenStage.clientHeight;
      if (!w || !h) return;
      // The source photograph is900x1350, object-fit:cover / center bottom.
      const scale = Math.max(w / 900, h / 1350);
      lantern.style.setProperty('--lamp-x', `${(w - 900 * scale) / 2 + 345 * scale}px`);
      lantern.style.setProperty('--lamp-y', `${h - 1350 * scale + 835 * scale}px`);
      lantern.style.setProperty('--lamp-glow', `${Math.max(110, 155 * scale)}px`);
    }
    if ('ResizeObserver' in window) new ResizeObserver(placeLantern).observe(gardenStage);
    else window.addEventListener('resize', placeLantern, {passive:true});
    window.addEventListener('moonlit:storyready', placeLantern);
    placeLantern();
    lantern.addEventListener('click', () => {
      const warmed = lantern.getAttribute('aria-pressed') !== 'true';
      lantern.setAttribute('aria-pressed', String(warmed));
      lantern.setAttribute('aria-label', warmed ? 'Return the garden lantern to its gentle glow' : 'Make the garden lantern a little warmer');
      lantern.querySelector('[data-lantern-hint]').textContent = warmed ? 'a little warmer, for you.' : 'a little more warmth?';
    });
  }
})();
