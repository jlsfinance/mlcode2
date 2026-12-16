// One continuous pose drives the two-sided lid about its rear silver pin.
const between = (n, start, end) => {
  const x=Math.max(0,Math.min(1,(n-start)/(end-start)));
  return x*x*(3-2*x);
};
export function paintCasket(t, jewel) {
  if (!jewel) return;
  const progress=Math.max(0,Math.min(1,t));
  const css=jewel.style;
  // WebKit can flatten the inner photo onto the front. Exchange faces edge-on.
  css.setProperty('--aa-front-face',progress<.25 ? 'visible' : 'hidden');
  css.setProperty('--aa-back-face',progress<.25 ? 'hidden' : 'visible');
  css.setProperty('--aa-hinge-angle',(60+progress*120).toFixed(3)+'deg');
  css.setProperty('--aa-interior-shade',(.76*(1-between(progress,.01,.56))+.04).toFixed(3));
  css.setProperty('--aa-tray-light',between(progress,.01,.48).toFixed(3));
  css.setProperty('--aa-lid-catch',(.03+.23*Math.sin(Math.PI*between(progress,0,.36))).toFixed(3));
  css.setProperty('--aa-glass-light',(.64*Math.sin(Math.PI*between(progress,.46,1))).toFixed(3));
  css.setProperty('--aa-glass-print',between(progress,.55,.97).toFixed(3));
  css.setProperty('--aa-shaft-opacity',(between(progress,.22,.45)*.95).toFixed(3));
}
