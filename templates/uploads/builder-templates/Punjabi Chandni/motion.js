import { revealVisibility, snapshotReveal, animateRevealSnapshot } from './reveal-visibility.js?v=1';

const instances = new WeakMap();
const OWN_CLASSES = ['motion-enhanced', 'is-settled', 'is-active'];
const SCENES = {
  veil: { total: 2800, duration: 2200, delay: 80, ink: 650, easing: 'cubic-bezier(.45,0,.2,1)' },
  orbit: { total: 2600, duration: 2100, delay: 0, ink: 650, easing: 'cubic-bezier(.22,.75,.2,1)' },
  panels: { total: 2600, duration: 1900, delay: 0, ink: 800, easing: 'cubic-bezier(.4,0,.2,1)' },
  ribbon: { total: 2800, duration: 2200, delay: 100, ink: 1150, easing: 'cubic-bezier(.45,0,.25,1)' },
  aperture: { total: 2800, duration: 2300, delay: 0, ink: 1100, easing: 'cubic-bezier(.65,0,.2,1)' },
  ink: { total: 2400, duration: 1000, delay: 0, ink: 150, easing: 'cubic-bezier(.16,1,.3,1)' },
  horizon: { total: 2800, duration: 2400, delay: 0, ink: 1150, easing: 'cubic-bezier(.3,.1,.1,1)' },
};

function actorPoses(role, type) {
  if (role === 'backdrop') return [{ transform: 'scale(1.08)', opacity: '.45' }, { transform: 'scale(1)', opacity: '1' }];
  if (role === 'rule') return [{ clipPath: 'inset(0 50%)', opacity: '0' }, { clipPath: 'inset(0)', opacity: '1' }];
  if (role === 'left' || role === 'right') {
    const side = role === 'left' ? -1 : 1;
    return [
      { transform: 'translateX(0px) rotate(0deg)', opacity: '1' },
      { transform: `translateX(${110 * side}%) rotate(${8 * side}deg)`, opacity: '0' },
    ];
  }
  if (role === 'panel') {
    if (type === 'orbit') return [{ transform: 'rotate(-38deg) scale(.82)', opacity: '0' }, { transform: 'rotate(0deg) scale(1)', opacity: '1' }];
    if (type === 'panels') return [{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(25px)' }, { clipPath: 'inset(0)', transform: 'translateY(0px)' }];
    if (type === 'ribbon') return [{ transform: 'scaleX(.1)', opacity: '0' }, { transform: 'scaleX(1)', opacity: '1' }];
    if (type === 'aperture') return [{ clipPath: 'circle(0% at 50% 50%)', transform: 'scale(1.04)' }, { clipPath: 'circle(75% at 50% 50%)', transform: 'scale(1)' }];
    if (type === 'horizon') return [{ clipPath: 'inset(100% 0 0 0)', transform: 'translateY(20px)' }, { clipPath: 'inset(0)', transform: 'translateY(0px)' }];
  }
  return [{ opacity: '0', transform: 'translateY(16px)', filter: 'blur(4px)' }, { opacity: '1', transform: 'translateY(0px)', filter: 'blur(0px)' }];
}

/** Each material has its own entrance; visibility owns all opening and return. */
export function initSceneMotion() {
  if (instances.has(document)) return instances.get(document);
  const scenes = [...document.querySelectorAll('[data-motion]')].map(element => {
    const type = Object.hasOwn(SCENES, element.dataset.motion) ? element.dataset.motion : 'ink';
    const config = SCENES[type];
    let inkIndex = 0, panelIndex = 0;
    const actors = [...element.querySelectorAll('[data-actor]')]
      .filter(actor => actor.closest('[data-motion]') === element)
      .map(actor => {
        const role = actor.dataset.actor;
        const [closed, open] = actorPoses(role, type);
        const duration = role === 'backdrop' ? config.total : role === 'rule' ? 1000
          : role === 'ink' ? 1200 : config.duration;
        let delay = role === 'backdrop' ? 0 : role === 'rule' ? Math.min(950, config.ink)
          : role === 'ink' ? config.ink + inkIndex++ * 150 : config.delay + panelIndex++ * 75;
        const requested = Number(actor.dataset.delay);
        if (Number.isFinite(requested) && actor.dataset.delay !== '') delay = requested;
        delay = Math.max(0, Math.min(config.total - duration, delay));
        return { element: actor, closed, open, duration, delay };
      });
    return {
      element, actors, config, state: 'waiting', inactive: true, effects: [], held: new Set(), generation: 0,
      previousState: element.getAttribute('data-state'),
      previousClasses: OWN_CLASSES.filter(name => element.classList.contains(name)),
      forms: [...element.querySelectorAll('form')].filter(form => form.closest('[data-motion]') === element)
        .map(form => ({ form, inert: form.inert })),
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
    setState(scene, next);
    cancel(scene);
  }
  function syncEffects(scene) {
    scene.effects.forEach(effect => {
      if (scene.inactive && effect.playState === 'running') { effect.pause(); scene.held.add(effect); }
      else if (!scene.inactive && scene.held.has(effect)) { scene.held.delete(effect); effect.play(); }
    });
  }
  function travel(scene, opening) {
    const next = opening ? 'opening' : 'closing';
    if (scene.state === next || opening && scene.state === 'settled' || !opening && scene.state === 'waiting') return;
    const fresh = opening && scene.state === 'waiting' && !scene.effects.length;
    try {
      // Sample the rendered material before its previous owner or state class
      // changes. A return never traverses the original entrance's long holds.
      const snapshot = fresh ? null : snapshotReveal(scene.actors, opening);
      const run = ++scene.generation;
      cancel(scene);
      setState(scene, next);
      if (fresh) {
        for (const actor of scene.actors) {
          const effect = actor.element.animate([actor.closed, actor.open], {
            duration: actor.duration, delay: actor.delay,
            endDelay: scene.config.total - actor.duration - actor.delay,
            easing: actor.element.dataset.actor === 'ink' ? 'cubic-bezier(.3,0,.2,1)' : scene.config.easing,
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
    } catch { endpoint(scene, opening); }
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
      else if (!entryBlocked() && scene.element.contains(document.activeElement)) endpoint(scene, true);
      else if (!isBlocked && visibility.leave) travel(scene, false);
      else if (!isBlocked && visibility.enter) travel(scene, true);
      scene.element.classList.toggle('is-active', visibility.visible && !isBlocked && !isStatic);
      scene.forms.forEach(({ form, inert }) => { form.inert = inert || entryBlocked() || !isStatic && visibility.outside && scene.state === 'waiting'; });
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
  scenes.forEach(scene => {
    scene.element.classList.add('motion-enhanced');
    setState(scene, 'waiting');
    intersection.observe(scene.element);
    resize.observe(scene.element);
    listen(scene.element, 'focusin', environmentChanged);
    listen(scene.element, 'focusout', schedule);
  });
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
    scenes.forEach(scene => {
      scene.generation++;
      cancel(scene);
      OWN_CLASSES.forEach(name => scene.element.classList.toggle(name, scene.previousClasses.includes(name)));
      if (scene.previousState === null) scene.element.removeAttribute('data-state');
      else scene.element.setAttribute('data-state', scene.previousState);
      scene.forms.forEach(({ form, inert }) => { form.inert = inert; });
    });
    instances.delete(document);
  }
  instances.set(document, destroy);
  reconcile();
  return destroy;
}
