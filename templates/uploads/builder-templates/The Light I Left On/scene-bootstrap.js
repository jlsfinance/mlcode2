/* A gallery sample uses the original readable album without allocating a 3D room. */
if (!window.LightPersonalization.isStaticPreview && !document.documentElement.hasAttribute('data-ea-unavailable')) {
  window.LightSceneLoading = true;
  document.documentElement.classList.add('light-scene-loading');
  try {
    await import('./scene-engine.js');
  } catch (error) {
    document.dispatchEvent(new CustomEvent('light-opening:error', { detail: { reason: 'scene-import', message: String(error && error.message || error) } }));
  } finally {
    window.LightSceneLoading = false;
    document.documentElement.classList.remove('light-scene-loading');
  }
}
