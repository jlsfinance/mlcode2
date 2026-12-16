// The 144 encoded frames are shared. Rotating two complete 72-frame blocks
// and restoring three duration/disposal bytes reproduces the right file
// byte-for-byte, including the 5999ms loop. Blob slices avoid RGBA canvases.
export function rightChanwar(left) {
  if (left.size !== 4097952) throw new Error("Unexpected chanwar source");
  const rotated = new Blob([left.slice(0, 44), left.slice(2071280), left.slice(44, 2071280)]);
  return new Blob([
    rotated.slice(0, 1997408), new Uint8Array([42]), rotated.slice(1997409, 1997411),
    new Uint8Array([3]), rotated.slice(1997412, 4070440), new Uint8Array([41]),
    rotated.slice(4070441)
  ], { type: 'image/webp' });
}

export function createChanwarPair(stage, onReady) {
  const left = stage.querySelector('.chanwar.left .chanwar-art');
  const right = stage.querySelector('.chanwar.right .chanwar-art');
  const source = left?.dataset.ornamentMotion;
  const ordinary = image => image === right && source === right.dataset.ornamentMotion
    ? right.dataset.ornamentFallback || right.dataset.ornamentMotion : image.dataset.ornamentMotion;
  if (!left || !right || !source || source !== right.dataset.ornamentMotion ||
      !source.endsWith('/chanwar-left-v2.webp') ||
      typeof fetch !== 'function' || typeof URL.createObjectURL !== 'function' ||
      location.protocol === 'file:') return { sourceFor: ordinary, destroy() {} };

  let urls = null, controller = null, failed = false, disposed = false;
  function release() {
    if (controller) controller.abort();
    controller = null;
    if (urls) urls.forEach(url => URL.revokeObjectURL(url));
    urls = null;
  }
  // Restricted browsers fetch the original second loop only on failure.
  // Both sides retain their authored phase, timing and disposal flags.
  function fallback() {
    failed = true;
    release();
    if (!disposed) onReady();
  }
  function imageError(ev) {
    if (urls?.includes(ev.target.getAttribute('src'))) fallback();
  }
  function prepare() {
    if (disposed || failed || controller || urls || document.hidden ||
        document.body.matches('.gentle, .motion-paused') ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const entry = document.documentElement.dataset.entry;
    if (entry !== 'travelling' && entry !== 'arrived') return;
    const pending = controller = new AbortController();
    fetch(new URL(source, document.baseURI), {signal: pending.signal, cache:'force-cache'})
      .then(response => {
        if (!response.ok) throw new Error('Chanwar not available');
        return response.blob();
      })
      .then(blob => {
        if (disposed || pending !== controller) return;
        const pair = [blob, rightChanwar(blob)];
        urls = [];
        for (const film of pair) urls.push(URL.createObjectURL(film));
        controller = null;
        onReady();
      })
      .catch(() => { if (pending === controller && !disposed) fallback(); });
  }
  const observer = new MutationObserver(prepare);
  observer.observe(document.documentElement, {attributes:true, attributeFilter:['data-entry']});
  function onHide(event) { if (!event.persisted) destroy(); }
  function destroy() {
    disposed = true;
    observer.disconnect();
    document.removeEventListener('visibilitychange', prepare);
    window.removeEventListener('pagehide', onHide);
    for (const image of [left, right]) image.removeEventListener('error', imageError);
    release();
  }
  for (const image of [left, right]) image.addEventListener('error', imageError);
  document.addEventListener('visibilitychange', prepare);
  window.addEventListener('pagehide', onHide);
  prepare();
  return {
    sourceFor(image) {
      if (disposed || failed || (image !== left && image !== right) ||
          image.dataset.ornamentMotion !== source) return ordinary(image);
      prepare();
      return urls?.[image === left ? 0 : 1] || image.dataset.ornamentRest;
    },
    destroy
  };
}
