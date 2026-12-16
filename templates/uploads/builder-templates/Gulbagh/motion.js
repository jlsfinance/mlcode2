import { revealVisibility, snapshotReveal, animateRevealSnapshot } from './reveal-visibility.js?v=1';

const instances = new WeakMap();
const OWN_CLASSES = ['motion-enhanced', 'is-settled', 'is-active'];
const TYPES = {
  vellum: { total: 3000, duration: 2400, ink: 850, stagger: 0, easing: 'cubic-bezier(.4,0,.2,1)' },
  calendar: { total: 3100, duration: 2500, ink: 850, stagger: 0, easing: 'cubic-bezier(.4,0,.2,1)' },
  concertina: { total: 3100, duration: 2500, ink: 850, stagger: 100, easing: 'cubic-bezier(.4,0,.2,1)' },
  mount: { total: 2200, duration: 1700, ink: 850, stagger: 0, easing: 'cubic-bezier(.3,0,.2,1)' },
  venue: { total: 2600, duration: 1900, ink: 850, stagger: 0, easing: 'cubic-bezier(.35,0,.2,1)' },
  loom: { total: 3000, duration: 2300, ink: 850, stagger: 100, easing: 'cubic-bezier(.45,0,.2,1)' },
  medallion: { total: 2800, duration: 1900, ink: 650, stagger: 100, easing: 'cubic-bezier(.35,0,.25,1)' },
  datefold: { total: 3000, duration: 2400, ink: 1000, stagger: 0, easing: 'cubic-bezier(.4,0,.2,1)' },
  album: { total: 3000, duration: 2100, ink: 850, stagger: 180, easing: 'cubic-bezier(.4,0,.2,1)' },
  albumleaf: { total: 2600, duration: 2200, ink: 850, stagger: 0, easing: 'cubic-bezier(.4,0,.2,1)' },
  jharokha: { total: 3000, duration: 2600, ink: 850, stagger: 0, easing: 'cubic-bezier(.45,0,.35,1)' },
  stitch: { total: 2400, duration: 1300, ink: 500, stagger: 100, easing: 'cubic-bezier(.4,0,.2,1)' },
  leaf: { total: 2800, duration: 1900, ink: 900, stagger: 100, easing: 'cubic-bezier(.4,0,.2,1)' },
  letter: { total: 2800, duration: 1900, ink: 700, stagger: 100, easing: 'cubic-bezier(.4,0,.2,1)' },
  horizon: { total: 3000, duration: 2400, ink: 1000, stagger: 100, easing: 'cubic-bezier(.35,0,.2,1)' },
  ink: { total: 2400, duration: 1200, ink: 150, stagger: 100, easing: 'cubic-bezier(.3,0,.2,1)' },
};

function poses(role, type) {
  if (type === 'vellum' && role === 'veil') return [
    { transform: 'perspective(1400px) rotateX(0deg)', opacity: '1' },
    { transform: 'perspective(1400px) rotateX(-168deg)', opacity: '1' },
  ];
  if (type === 'calendar' && role === 'date-page') return [
    { transform: 'perspective(1400px) rotateX(0deg)', opacity: '1' },
    { transform: 'perspective(1400px) rotateX(174deg)', opacity: '1' },
  ];
  if (type === 'concertina' && ['fold-a', 'fold-b', 'fold-c'].includes(role)) return [
    { transform: 'perspective(1000px) rotateY(0deg)', opacity: '1' },
    { transform: `perspective(1000px) rotateY(${role === 'fold-b' ? 100 : -100}deg)`, opacity: '1' },
  ];
  if (type === 'mount' && role === 'mount') return [
    { transform: 'perspective(1000px) rotateX(-82deg)', opacity: '.5' },
    { transform: 'perspective(1000px) rotateX(0deg)', opacity: '1' },
  ];
  if (type === 'venue' && role === 'inset') return [
    { clipPath: 'inset(10% 0)', opacity: '.5' },
    { clipPath: 'inset(0)', opacity: '1' },
  ];
  if (type === 'datefold' && (role === 'fold-left' || role === 'fold-right')) return [
    { transform: 'perspective(1400px) rotateY(0deg)', opacity: '1' },
    { transform: `perspective(1400px) rotateY(${role === 'fold-left' ? -162 : 162}deg)`, opacity: '1' },
  ];
  // A venue's figure is a fixed photograph; the separate foreground leaf opens.
  if (type === 'leaf' && (role === 'panel' || role === 'backdrop')) {
    return [{ transform: 'none', opacity: '1' }, { transform: 'none', opacity: '1' }];
  }
  if (type === 'albumleaf' && role === 'cover') return [
    { transform: 'perspective(1400px) rotateY(0deg)', opacity: '1' },
    { transform: 'perspective(1400px) rotateY(-168deg)', opacity: '1' },
  ];
  if (type === 'jharokha' && (role === 'screen-left' || role === 'screen-right')) return [
    { transform: 'translateX(0%)', opacity: '1' },
    { transform: `translateX(${role === 'screen-left' ? -104 : 104}%)`, opacity: '1' },
  ];
  if (role === 'cover') return [
    { transform: 'perspective(1500px) rotateY(0deg)' },
    { transform: 'perspective(1500px) rotateY(-105deg)' },
  ];
  if (role === 'backdrop') return [
    { transform: 'scale(1.055)', opacity: '.65' },
    { transform: 'scale(1)', opacity: '1' },
  ];
  if (role === 'rule') return [
    { clipPath: 'inset(0 100% 0 0)', opacity: '0' },
    { clipPath: 'inset(0)', opacity: '1' },
  ];
  if (role === 'panel' || role === 'disc') {
    if (type === 'loom') return [
      { transform: 'perspective(1400px) rotateX(-78deg) translateY(-12px)', opacity: '.8' },
      { transform: 'perspective(1400px) rotateX(0deg) translateY(0px)', opacity: '1' },
    ];
    if (type === 'medallion') return [
      { transform: 'perspective(1200px) rotateY(-82deg) rotateZ(-18deg) scale(.86)', opacity: '.6' },
      { transform: 'perspective(1200px) rotateY(0deg) rotateZ(0deg) scale(1)', opacity: '1' },
    ];
    if (type === 'album') return [
      { transform: 'perspective(1400px) rotateY(-66deg) rotateZ(-2deg) scale(.96)', opacity: '.2' },
      { transform: 'perspective(1400px) rotateY(0deg) rotateZ(0deg) scale(1)', opacity: '1' },
    ];
    if (type === 'letter') return [
      { transform: 'perspective(1400px) rotateX(-16deg) scale(.96) translateY(12px)', opacity: '.5' },
      { transform: 'perspective(1400px) rotateX(0deg) scale(1) translateY(0px)', opacity: '1' },
    ];
    if (type === 'horizon') return [
      { clipPath: 'inset(18% 0 0 0)', transform: 'translateY(12px)', opacity: '.5' },
      { clipPath: 'inset(0)', transform: 'translateY(0px)', opacity: '1' },
    ];
  }
  return [
    { opacity: '0', transform: 'translateY(14px)', filter: 'blur(4px)' },
    { opacity: '1', transform: 'translateY(0px)', filter: 'blur(0px)' },
  ];
}

/** Cotton, bronze, album leaves and ink share lifecycle, not one visual gesture. */
export function initGulbaghMotion() {
  if (instances.has(document)) return instances.get(document);
  const scenes = [...document.querySelectorAll('[data-motion]')].map(element => {
    const type = Object.hasOwn(TYPES, element.dataset.motion) ? element.dataset.motion : 'ink';
    const config = TYPES[type];
    let inkIndex = 0, materialIndex = 0;
    const actors = [...element.querySelectorAll('[data-actor]')]
      .filter(actor => actor.closest('[data-motion]') === element)
      .map(actor => {
        const role = actor.dataset.actor;
        const [closed, open] = poses(role, type);
        const duration = role === 'backdrop' ? config.total : role === 'rule' ? 1000
          : role === 'ink' ? 1200 : config.duration;
        let delay = role === 'backdrop' ? 0 : role === 'rule' ? type === 'stitch' ? 0 : Math.min(700, config.ink)
          : role === 'ink' ? config.ink + inkIndex++ * 150 : materialIndex++ * config.stagger;
        const requested = Number(actor.dataset.delay);
        if (Number.isFinite(requested) && actor.dataset.delay !== '') delay = requested;
        delay = Math.max(0, Math.min(config.total - duration, delay));
        return { element: actor, closed, open, duration, delay, role };
      });
    const forms = [...(element.matches('form') ? [element] : []), ...element.querySelectorAll('form')]
      .filter(form => form.closest('[data-motion]') === element)
      .map(form => ({ form, originalInert: form.inert }));
    return {
      element, actors, forms, config, state: 'waiting', inactive: true,
      effects: [], held: new Set(), generation: 0,
      previousState: element.getAttribute('data-state'),
      previousClasses: OWN_CLASSES.filter(name => element.classList.contains(name)),
    };
  }).filter(scene => scene.actors.length);
  if (!scenes.length) return () => {};

  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = [];
  const entryClosed = () => root.dataset.entry === 'closed';
  const entryBlocked = () => entryClosed() || root.dataset.entry === 'travelling';
  const staticPresentation = () => reduced.matches || body.classList.contains('gentle') || body.classList.contains('paused-by-user');
  const blocked = () => entryBlocked() || document.hidden || body.classList.contains('motion-paused');
  let destroyed = false, frame = 0;

  function listen(target, event, callback, options) {
    target.addEventListener(event, callback, options);
    listeners.push(() => target.removeEventListener(event, callback, options));
  }
  function setState(scene, state) {
    scene.state = state;
    scene.element.dataset.state = state;
    scene.element.classList.toggle('is-settled', state === 'settled');
  }
  function cancel(scene) {
    scene.effects.forEach(effect => effect.cancel());
    scene.effects = [];
    scene.held.clear();
  }
  function endpoint(scene, opening) {
    const next = opening ? 'settled' : 'waiting';
    if (scene.state === next && !scene.effects.length) return;
    scene.generation++;
    // State CSS takes over before the temporary fill effects are removed.
    setState(scene, next);
    cancel(scene);
  }
  function syncEffects(scene) {
    for (const effect of scene.effects) {
      if (scene.inactive && effect.playState === 'running') { effect.pause(); scene.held.add(effect); }
      else if (!scene.inactive && scene.held.has(effect)) { scene.held.delete(effect); effect.play(); }
    }
  }
  function travel(scene, opening) {
    const next = opening ? 'opening' : 'closing';
    if (scene.state === next || opening && scene.state === 'settled' || !opening && scene.state === 'waiting') return;
    const fresh = opening && scene.state === 'waiting' && !scene.effects.length;
    try {
      const snapshot = fresh ? null : snapshotReveal(scene.actors, opening);
      const run = ++scene.generation;
      cancel(scene);
      setState(scene, next);
      if (fresh) {
        for (const actor of scene.actors) {
          const effect = actor.element.animate([actor.closed, actor.open], {
            duration: actor.duration, delay: actor.delay,
            endDelay: scene.config.total - actor.duration - actor.delay,
            easing: actor.role === 'ink' ? 'cubic-bezier(.3,0,.2,1)' : scene.config.easing,
            fill: 'both',
          });
          scene.effects.push(effect);
          effect.finished.catch(() => {});
        }
      } else scene.effects = animateRevealSnapshot(snapshot, { duration: 480 });
      syncEffects(scene);
      Promise.all(scene.effects.map(effect => effect.finished)).then(() => {
        if (destroyed || scene.generation !== run || scene.state !== next) return;
        const visibility = revealVisibility(scene.element.getBoundingClientRect());
        endpoint(scene, opening && (visibility.visible || staticPresentation()));
        schedule();
      }).catch(() => {});
    } catch {
      const visibility = revealVisibility(scene.element.getBoundingClientRect());
      endpoint(scene, opening && (visibility.visible || staticPresentation()));
    }
  }
  function reconcile() {
    if (destroyed) return;
    const isBlocked = blocked(), isStatic = staticPresentation();
    const geometry = scenes.map(scene => ({ scene, visibility: revealVisibility(scene.element.getBoundingClientRect()) }));
    for (const { scene, visibility } of geometry) {
      const supported = scene.actors.every(actor => typeof actor.element.animate === 'function');
      scene.inactive = isBlocked || visibility.outside;
      if (entryClosed()) endpoint(scene, false);
      else if (!entryBlocked() && (isStatic || !supported)) endpoint(scene, true);
      else if (visibility.outside) endpoint(scene, false);
      else if (!entryBlocked() && !document.hidden && scene.element.contains(document.activeElement)) endpoint(scene, true);
      else if (!isBlocked && visibility.leave) travel(scene, false);
      else if (!isBlocked && visibility.enter) travel(scene, true);
      scene.element.classList.toggle('is-active', visibility.visible && !isBlocked && !isStatic);
      for (const { form, originalInert } of scene.forms) {
        form.inert = originalInert || entryBlocked() || !isStatic && visibility.outside && scene.state === 'waiting';
      }
      syncEffects(scene);
    }
  }
  function update() { frame = 0; reconcile(); }
  function schedule() { if (!destroyed && !document.hidden && !frame) frame = requestAnimationFrame(update); }
  function environmentChanged() {
    reconcile();
    if (blocked()) { cancelAnimationFrame(frame); frame = 0; }
  }

  const intersection = new IntersectionObserver(environmentChanged, { threshold: [0, .1, .28, .5, 1] });
  const resize = new ResizeObserver(schedule);
  for (const scene of scenes) {
    scene.element.classList.add('motion-enhanced');
    setState(scene, 'waiting');
    intersection.observe(scene.element); resize.observe(scene.element);
    listen(scene.element, 'focusin', environmentChanged);
    listen(scene.element, 'focusout', schedule);
  }
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', schedule, { passive: true });
  listen(window, 'hashchange', schedule);
  listen(document, 'visibilitychange', environmentChanged);
  listen(reduced, 'change', environmentChanged);
  const bodyObserver = new MutationObserver(environmentChanged);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  const entryObserver = new MutationObserver(environmentChanged);
  entryObserver.observe(root, { attributes: true, attributeFilter: ['data-entry'] });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(frame);
    intersection.disconnect(); resize.disconnect(); bodyObserver.disconnect(); entryObserver.disconnect();
    listeners.forEach(remove => remove());
    for (const scene of scenes) {
      scene.generation++;
      cancel(scene);
      OWN_CLASSES.forEach(name => scene.element.classList.toggle(name, scene.previousClasses.includes(name)));
      if (scene.previousState === null) scene.element.removeAttribute('data-state');
      else scene.element.setAttribute('data-state', scene.previousState);
      scene.forms.forEach(({ form, originalInert }) => { form.inert = originalInert; });
    }
    instances.delete(document);
  }
  instances.set(document, destroy);
  reconcile();
  return destroy;
}
