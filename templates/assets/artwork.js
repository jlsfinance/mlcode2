(() => {
  'use strict';
  if (!window.NoorGarden) return;

  const root = document.documentElement;
  const origin = new URL(document.baseURI).origin;
  const originals = new WeakMap();
  const selector = '[data-noor-garden-art]';
  const find = (key, scope = document) => scope.querySelector(selector + '[data-noor-garden-art="' + key + '"]');
  let frame = 0;
  let doorSource, doorReady;

  function imageURL(image) {
    if (!image?.hasAttribute('src')) return '';
    const url = new URL(image.src, document.baseURI);
    return url.protocol === 'https:' || url.origin === origin ? url.href : '';
  }

  function source(key, fallback = '', scope = document) {
    return imageURL(find(key, scope)) || fallback;
  }

  function focus(key, scope = document) {
    return find(key, scope)?.style.objectPosition || '';
  }

  function swap(element, attribute, value) {
    if (element && value && element.getAttribute(attribute) !== value) element.setAttribute(attribute, value);
  }

  function prepareDoors() {
    const url = source('opening-doors');
    if (!url || url === doorSource) return doorReady;
    doorSource = url;
    root.classList.remove('noor-doors-ready');
    const image = new Image();
    image.fetchPriority = 'high';
    image.src = url;
    doorReady = image.decode().then(() => {
      if (doorSource !== url) return doorReady;
      swap(document.querySelector('#entry-carving'), 'href', url);
      root.classList.add('noor-doors-ready');
      return true;
    }, () => doorSource === url ? false : doorReady);
    return doorReady;
  }

  function paint() {
    frame = 0;
    const cover = document.querySelector('#cover');
    if (!cover) return;
    for (const image of document.querySelectorAll(selector)) {
      const key = image.dataset.noorGardenArt;
      const owner = image.closest('.event-card') || root;
      const url = imageURL(image);
      owner.style.setProperty('--noor-art-' + key, url ? 'url(' + JSON.stringify(url) + ')' : '');
      owner.style.setProperty('--noor-focus-' + key, image.style.objectPosition);
    }

    const seal = find('opening-seal');
    const sealArt = document.querySelector('#openGate > img');
    if (!cover.hidden) prepareDoors();
    if (seal && sealArt) swap(sealArt, 'src', seal.src === originals.get(seal)?.src ? originals.get(seal)?.embedded : source('opening-seal'));

    const portrait = document.querySelector('.palace-backdrop > img');
    const landscape = document.querySelector('.palace-backdrop > source');
    swap(portrait, 'src', source('hero-portrait'));
    swap(landscape, 'srcset', source('hero-landscape'));
    if (portrait) portrait.style.objectPosition = focus(matchMedia('(min-width:800px)').matches ? 'hero-landscape' : 'hero-portrait');

    document.dispatchEvent(new Event('noor:artwork'));
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  const observer = new MutationObserver(schedule);
  function register(scope = document) {
    for (const image of scope.querySelectorAll(selector)) {
      if (originals.has(image)) continue;
      const key = image.dataset.noorGardenArt;
      const embedded = key === 'opening-seal' ? document.querySelector('#openGate > img')?.getAttribute('src') : '';
      originals.set(image, { src: image.src, embedded });
      observer.observe(image, { attributes: true, attributeFilter: ['src', 'style'] });
    }
    schedule();
  }

  window.NoorGardenArtwork = Object.freeze({ source, focus, register, prepareDoors });
  register();
  addEventListener('resize', schedule, { passive: true });
  document.addEventListener('noor:replay', prepareDoors);
})();
