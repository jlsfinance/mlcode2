/* The ceremony is a real, independently timed film. Scroll chooses the shot;
 * it never reverses a hand, a flame or a physical ritual. The live invitation
 * text remains owned by garden-rituals.js. */
(function (root) {
  'use strict';
  const kinds = new Set(['mehendi', 'haldi', 'sangeet', 'wedding', 'reception', 'vidaai']);
  const clamp = value => Math.max(0, Math.min(1, Number(value) || 0));
  const script = document.currentScript?.src;
  const assets = script ? new URL('assets/cinema-v57/', script).href : '/wedding-invitations/uploads/builder-templates/Neelangan/assets/cinema-v57/';

  function create(host, options = {}) {
    const doc = host.ownerDocument || document;
    const reduced = options.reduced || root.matchMedia?.('(prefers-reduced-motion: reduce)');
    const stage = doc.createElement('div');
    stage.className = 'ritual-film-stage'; stage.setAttribute('aria-hidden', 'true');
    host.append(stage);
    const previous = host.getAttribute('data-ritual-film');
    host.setAttribute('data-ritual-film', 'true');
    const records = new Set(), disposers = [];
    let destroyed = false, active = false, suspended = false, selected = null, displayed = null, serial = 0;
    const base = options.assetBase || assets;

    function listen(target, type, callback) {
      if (!target?.addEventListener) return;
      target.addEventListener(type, callback);
      disposers.push(() => target.removeEventListener(type, callback));
    }
    function alive(record) { return !destroyed && records.has(record) && !record.disposed; }
    function exposed() {
      return active && !suspended && !doc.hidden && !reduced?.matches && !host.closest?.('[hidden], [inert]') && host.style.opacity !== '0';
    }
    function canPlay(record) {
      return alive(record) && selected === record && exposed() && !record.failed && !record.completed;
    }
    function syncMotion(record) {
      const moving = alive(record) && selected === record && exposed();
      [record.cameraMotion, record.revealMotion].forEach(animation => {
        if (!animation || animation.playState === 'finished') return;
        if (moving) { if (animation.playState !== 'running') animation.play(); }
        else if (animation.playState !== 'paused') animation.pause();
      });
    }
    function pauseMotion(record) {
      [record.cameraMotion, record.revealMotion].forEach(animation => {
        if (animation && animation.playState !== 'finished') animation.pause();
      });
    }
    function clearStartup(record) {
      if (record.startup) root.clearTimeout(record.startup);
      record.startup = 0;
    }
    function pause(record) {
      ++record.attempt;
      if (record.frame && record.video.cancelVideoFrameCallback) record.video.cancelVideoFrameCallback(record.frame);
      record.frame = 0; record.pending = false; clearStartup(record);
      record.video.pause();
    }
    function dispose(record) {
      if (!record || record.disposed) return;
      pause(record); record.disposed = true;
      [record.cameraMotion, record.revealMotion].forEach(animation => {
        if (animation) { animation.onfinish = null; animation.cancel(); }
      });
      record.cameraMotion = record.revealMotion = record.outgoing = null;
      record.listeners.forEach(remove => remove());
      record.image.removeAttribute('src');
      if (record.loaded) {
        record.video.removeAttribute('src');
        try { record.video.load(); } catch (_) { /* Release a detached decoder. */ }
      }
      record.layer.remove(); records.delete(record);
      if (displayed === record) displayed = null;
    }
    function settle(record) {
      if (!alive(record)) return;
      record.layer.style.opacity = '1';
      record.layer.setAttribute('data-film-transition', 'settled');
      if (record.revealMotion) {
        record.revealMotion.onfinish = null; record.revealMotion.cancel(); record.revealMotion = null;
      }
      const outgoing = record.outgoing; record.outgoing = null;
      if (outgoing && outgoing !== selected && outgoing !== displayed) dispose(outgoing);
    }
    function show(record) {
      if (!alive(record) || selected !== record || (!record.posterReady && !record.decoded)) return;
      if (displayed === record) return;
      const outgoing = displayed;
      displayed = record;
      record.layer.classList.add('is-current');
      record.layer.style.opacity = '1';
      record.layer.setAttribute('data-film-transition', 'arriving');
      if (outgoing && outgoing !== record) {
        pause(outgoing); pauseMotion(outgoing); record.outgoing = outgoing;
      }
      // First poster is visible immediately, even before playback exposure;
      // only replacements dissolve over the retained, decoded outgoing shot.
      if (outgoing && record.layer.animate && !reduced?.matches) {
        record.revealMotion = record.layer.animate([{ opacity: 0 }, { opacity: 1 }],
          { duration: 1200, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both' });
        record.revealMotion.onfinish = () => settle(record);
      } else settle(record);
      if (record.camera.animate) {
        record.cameraMotion = record.camera.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }],
          { duration: 22000, easing: 'cubic-bezier(.2,.45,.35,1)', fill: 'both' });
      }
      syncMotion(record);
    }
    function failure(record) {
      if (!alive(record)) return;
      record.failed = true; pause(record);
      record.layer.setAttribute('data-film-state', 'still');
      if (!record.decoded) record.video.classList.remove('is-ready');
      if (record.posterFailed && !record.decoded && selected === record) options.onError?.();
    }
    function presented(record) {
      if (!canPlay(record) || record.video.paused || record.video.seeking) return;
      record.decoded = true; record.video.classList.add('is-ready');
      record.layer.setAttribute('data-film-state', 'playing');
      clearStartup(record); show(record);
    }
    function firstFrame(record) {
      if (!canPlay(record) || record.decoded || record.frame) return;
      if (typeof record.video.requestVideoFrameCallback === 'function') {
        const attempt = record.attempt;
        const frame = record.video.requestVideoFrameCallback(() => {
          if (record.frame !== frame) return;
          record.frame = 0;
          if (attempt === record.attempt) presented(record);
        });
        record.frame = frame;
      } else if (record.video.readyState >= 2) presented(record);
    }
    function play(record) {
      if (!canPlay(record) || record.pending) return;
      if (record.video.error) { failure(record); return; }
      // Calling native play() at the end can silently rewind a physical action.
      if (record.started && record.video.ended) { record.completed = true; pause(record); return; }
      if (!record.loaded) {
        record.loaded = true;
        record.video.preload = 'auto'; record.video.src = base + record.type + '.mp4';
        try { record.video.load(); } catch (_) { failure(record); return; }
      }
      if (!record.video.paused) { firstFrame(record); return; }
      record.pending = true; record.started = true;
      const attempt = ++record.attempt;
      if (!record.decoded) record.startup = root.setTimeout(() => {
        record.startup = 0;
        if (attempt === record.attempt && canPlay(record)) failure(record);
      }, 10000);
      try {
        const pending = record.video.play();
        firstFrame(record);
        Promise.resolve(pending).then(() => {
          if (!alive(record) || attempt !== record.attempt) {
            if (!canPlay(record)) record.video.pause();
            return;
          }
          record.pending = false;
          if (!canPlay(record)) { pause(record); return; }
          firstFrame(record);
        }, () => { if (alive(record) && attempt === record.attempt) failure(record); });
      } catch (_) { if (attempt === record.attempt) failure(record); }
    }
    function make(type, key) {
      const layer = doc.createElement('div'), camera = doc.createElement('div'), image = doc.createElement('img'), video = doc.createElement('video');
      layer.className = 'ritual-film-shot'; layer.setAttribute('data-film-kind', type);
      layer.style.zIndex = String(++serial);
      camera.className = 'ritual-film-camera';
      image.className = 'ritual-film-poster'; image.alt = ''; image.decoding = 'async'; image.draggable = false;
      video.className = 'ritual-film-video';
      video.setAttribute('aria-hidden', 'true'); video.setAttribute('tabindex', '-1');
      video.setAttribute('playsinline', ''); video.setAttribute('muted', '');
      video.muted = true; video.defaultMuted = true; video.playsInline = true;
      video.loop = false; video.controls = false; video.preload = 'none';
      const record = { layer, camera, image, video, type, key, listeners: [], loaded: false, started: false,
        pending: false, failed: false, posterFailed: false, posterReady: false, decoded: false,
        completed: false, disposed: false, attempt: 0, frame: 0, startup: 0,
        cameraMotion: null, revealMotion: null, outgoing: null };
      const on = (target, name, callback) => {
        target.addEventListener(name, callback);
        record.listeners.push(() => target.removeEventListener(name, callback));
      };
      on(image, 'load', () => {
        const ready = () => {
          if (!alive(record)) return;
          record.posterReady = true; show(record);
        };
        // A load event can precede asynchronous image decode on slower phones.
        if (image.decode) Promise.resolve(image.decode()).then(ready, ready);
        else ready();
      });
      on(image, 'error', () => {
        record.posterFailed = true;
        if (record.failed && selected === record && !record.decoded) options.onError?.();
      });
      on(video, 'playing', () => { if (canPlay(record)) firstFrame(record); else pause(record); });
      ['loadeddata', 'timeupdate', 'seeked'].forEach(name => on(video, name, () => firstFrame(record)));
      on(video, 'error', () => failure(record));
      on(video, 'ended', () => {
        if (!alive(record) || !record.started || !video.ended) return;
        record.completed = true; pause(record); record.layer.setAttribute('data-film-state', 'complete');
      });
      camera.append(image, video); layer.append(camera); stage.append(layer); records.add(record);
      image.src = base + type + '-poster.webp';
      return record;
    }
    function sync() {
      if (destroyed) return;
      records.forEach(record => {
        if (reduced?.matches && record.revealMotion) settle(record);
        if (canPlay(record)) play(record); else pause(record);
        syncMotion(record);
      });
    }
    function setProgress(progress, type, selectionKey) {
      if (destroyed) return;
      type = kinds.has(type) ? type : 'mehendi';
      const key = selectionKey === undefined ? type : String(selectionKey);
      stage.style.setProperty('--film-progress', clamp(progress).toFixed(4));
      if (!selected || selected.key !== key || selected.type !== type) {
        if (displayed?.revealMotion) settle(displayed);
        // A rapid scrub can leave an unpresented pending scene. Retain only the
        // visible outgoing shot and the new arrival: never a third decoder.
        records.forEach(record => { if (record !== displayed) dispose(record); });
        if (displayed) {
          pause(displayed); pauseMotion(displayed);
        }
        selected = make(type, key);
        stage.setAttribute('data-film-kind', type);
      }
      sync();
    }
    listen(doc, 'visibilitychange', sync);
    listen(root, 'pagehide', () => { suspended = true; sync(); });
    listen(root, 'pageshow', () => { suspended = false; sync(); });
    listen(reduced, 'change', sync);
    const controller = {
      setProgress,
      setActive(value) { active = Boolean(value); sync(); },
      resize() {},
      isReady() { return !destroyed; },
      reset() {
        if (destroyed) return;
        active = false;
        records.forEach(dispose);
        selected = displayed = null;
        stage.removeAttribute('data-film-kind');
        stage.style.setProperty('--film-progress', '0');
      },
      destroy() {
        if (destroyed) return;
        destroyed = true; active = false;
        records.forEach(dispose); disposers.forEach(remove => remove());
        stage.remove();
        if (previous === null) host.removeAttribute('data-ritual-film');
        else host.setAttribute('data-ritual-film', previous);
        selected = displayed = null;
      }
    };
    return controller;
  }
  root.NeelanganRitualFilms = { create };
})(window);
