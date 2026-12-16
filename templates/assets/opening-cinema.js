/* A quiet camera breath introduces the scene; the filmed story follows. */
(function (root) {
  'use strict';
  function init({ gate, reduced, random = Math.random } = {}) {
    const doc = root.document, get = id => doc?.getElementById(id);
    const reveal = get('prelude-reveal'), material = get('prelude-potli-material'), demo = get('prelude-potli-demo');
    const camera = get('prelude-establishing-shot');
    const line = get('prelude-opening-line'), cue = get('prelude-pull-cue');
    const dot = get('prelude-pull-dot'), touch = get('prelude-touch-cue');
    const air = Array.from(get('prelude-feather-air')?.querySelectorAll?.('i') || []).slice(0, 5).map((node, index) => ({ node, name: `air-${index}`, active: false }));
    const poster = gate?.querySelector?.('.prelude-poster') || doc?.querySelector?.('.prelude-poster');
    const garden = gate?.querySelector?.('.prelude-garden img') || doc?.querySelector?.('.prelude-garden img');
    const motion = root.Motion, tracks = new Map();
    let active = true, done = false, engaged = false, ready = false, destroyed = false;
    let entranceEpoch = 0, cancelImageWait = null;
    let airTimer = 0, airRemaining = null, airDue = 0, airStopped = false, airStarted = false;
    let airFirstPair = true, airSinglesSincePair = 0;
    const now = () => root.performance?.now?.() ?? Date.now();
    const between = (low, high) => low + Math.max(0, Math.min(1, Number(random()) || 0)) * (high - low);
    function pose(node, values) { if (node?.style) Object.assign(node.style, values); }
    function stop(name) {
      const entry = tracks.get(name); entry?.control.stop(); tracks.delete(name);
      if (name === 'camera') pose(camera, { willChange: 'auto' });
    }
    function stopAll() { [...tracks.keys()].forEach(stop); }
    function stopWaiting() { cancelImageWait?.(); cancelImageWait = null; }
    function animate(name, node, frames, options) {
      if (!node || done || destroyed) return;
      stop(name);
      if (!motion?.animate || reduced?.matches) {
        pose(node, Object.fromEntries(Object.entries(frames).map(([key, value]) => [key, Array.isArray(value) ? value[value.length - 1] : value])));
        return;
      }
      const entry = { control: null, complete: false };
      if (name === 'camera' && active) pose(camera, { willChange: 'transform' });
      entry.control = motion.animate(node, frames, { ...options, onComplete() {
        entry.complete = true;
        if (name === 'camera' && tracks.get(name) === entry) pose(camera, { willChange: 'auto' });
        if (tracks.get(name) === entry) options.onComplete?.();
      } });
      tracks.set(name, entry);
      if (!active) entry.control.pause();
      return entry;
    }
    function airAllowed() { return air.length && !airStopped && !done && !destroyed && !reduced?.matches && motion?.animate; }
    function pauseAir() {
      if (airTimer) { airRemaining = Math.max(0, airDue - now()); root.clearTimeout(airTimer); }
      airTimer = 0; airDue = 0;
    }
    function armAir() {
      if (!airAllowed() || !active || airTimer || airRemaining === null) return;
      airDue = now() + airRemaining;
      airTimer = root.setTimeout(() => {
        airTimer = 0; airDue = 0; airRemaining = null;
        if (active && airAllowed()) { airBeat(); scheduleAir(between(3000, 5500)); }
      }, airRemaining);
    }
    function scheduleAir(delay) {
      if (!airAllowed() || airTimer || airRemaining !== null) return;
      airRemaining = delay; armAir();
    }
    function releaseAir(first, delay = 0, awayFrom = null) {
      if (!airAllowed()) return;
      const slot = air.find(value => !value.active);
      if (!slot) return;
      slot.active = true;
      const left = awayFrom === null ? between(7, 85) : awayFrom < 46 ? between(Math.max(53, awayFrom + 24), 85) : between(7, Math.min(39, awayFrom - 24));
      const width = between(34, 46), drift = between(-32, 32);
      const rotation = between(-26, 22), turn = between(-26, 26), duration = between(15, 21), opacity = between(.3, .43);
      const start = first ? 4 : between(-5, 1);
      const times = [0, .09, .68, .88, 1];
      pose(slot.node, { left: `${left.toFixed(2)}%`, width: `${width.toFixed(2)}px` });
      animate(slot.name, slot.node, {
        opacity: [first ? opacity * .55 : 0, opacity, opacity, opacity * .45, 0],
        transform: times.map(t => `translate3d(${(drift * t).toFixed(2)}px,${(start + (42 - start) * t).toFixed(2)}svh,0) rotate(${(rotation + turn * t).toFixed(2)}deg)`)
      }, { duration, delay, times, ease: 'linear', onComplete() {
        tracks.delete(slot.name); slot.active = false;
        pose(slot.node, { opacity: 0, transform: 'none' });
        // Completion only frees this slot. Arrival beats keep their own time,
        // so several endings never trigger a row of replacements.
      } });
      return left;
    }
    function airBeat() {
      const available = air.filter(slot => !slot.active).length;
      if (!available) return; // Skip a full beat rather than queuing arrivals.
      const pair = available >= 2 && (airFirstPair || (airSinglesSincePair >= 2 && between(0, 1) < .28));
      airFirstPair = false;
      const left = releaseAir(false);
      if (pair) {
        releaseAir(false, between(.6, 1), left);
        airSinglesSincePair = 0;
      } else airSinglesSincePair++;
    }
    function startAir() {
      if (airStarted || !airAllowed()) return;
      airStarted = true; airFirstPair = true; airSinglesSincePair = 0;
      releaseAir(true); scheduleAir(between(3500, 5500));
    }
    function stopAir() {
      airStopped = true; pauseAir(); airRemaining = null;
      for (const slot of air) { stop(slot.name); slot.active = false; pose(slot.node, { opacity: 0, transform: 'none' }); }
    }
    const ease = [.22, .61, .36, 1];
    function stopHint() {
      // Motion freezes the current rendered value when replacing a track.
      // Settle the inner cloth from there instead of snapping it up on grab.
      if (motion?.animate && !reduced?.matches) {
        animate('demo', demo, { transform: 'translateY(0px) rotate(0deg)' }, { duration: .14, ease });
      } else {
        stop('demo'); pose(demo, { transform: 'none' });
      }
      stop('dot');
      pose(dot, { opacity: .58, transform: 'none' });
    }
    function demonstrate(delay = 0) {
      if (ready || done || destroyed) return;
      // Only the inner wrapper demonstrates the pull. The button continues to
      // belong to pointer input, and the image keeps its own entrance opacity.
      const timing = { duration: 4.2, delay, repeat: Infinity, times: [0, .16, .45, .74, 1], ease: 'easeInOut' };
      animate('demo', demo, { transform: ['translateY(0px) rotate(0deg)', 'translateY(0px) rotate(0deg)', 'translateY(10px) rotate(-1deg)', 'translateY(0px) rotate(0deg)', 'translateY(0px) rotate(0deg)'] }, timing);
      animate('dot', dot, { opacity: [.58, .88, .88, .58, .58], transform: ['translateY(0px)', 'translateY(0px)', 'translateY(10px)', 'translateY(0px)', 'translateY(0px)'] }, timing);
    }
    function rest() {
      pose(camera, { transform: 'none', willChange: 'auto' });
      pose(reveal, { opacity: 0 }); pose(material, { opacity: .9, transform: 'none' });
      pose(demo, { transform: 'none' });
      pose(line, { opacity: 1, transform: 'none' }); pose(cue, { opacity: .8 });
      pose(dot, { opacity: .58, transform: 'none' }); pose(touch, { opacity: 0, transform: 'none' });
      for (const slot of air) pose(slot.node, { opacity: 0, transform: 'none' });
    }
    function enter(epoch) {
      if (epoch !== entranceEpoch || destroyed || done || engaged) return;
      stopWaiting();
      pose(camera, { transform: 'scale(1)' });
      pose(material, { opacity: 0, transform: 'translateY(-12px) rotate(-3deg)' });
      pose(line, { opacity: 0, transform: 'translateY(6px)' }); pose(cue, { opacity: 0 });
      animate('reveal', reveal, { opacity: [.96, 0] }, { duration: 1.7, ease });
      // Move the shared image/movie wrapper slowly in and out, without
      // separate plate transforms. Feeding returns it to registered scale.
      animate('camera', camera, { transform: ['scale(1)', 'scale(1.025)', 'scale(1)'] }, { duration: 32, times: [0, .5, 1], ease: 'easeInOut', repeat: Infinity });
      animate('cloth', material, { opacity: [0, .9], transform: ['translateY(-12px) rotate(-3deg)', 'translateY(0px) rotate(0deg)'] }, { duration: 1.45, delay: .4, ease });
      animate('line', line, { opacity: [0, 1], transform: ['translateY(6px)', 'translateY(0px)'] }, { duration: 1.1, delay: .3, ease });
      animate('cue', cue, { opacity: [0, .8] }, { duration: .65, delay: 1.6, ease });
      demonstrate(2.25);
      startAir();
    }
    const api = {
      reset() {
        if (destroyed) return;
        ++entranceEpoch; stopWaiting(); stopAir(); stopAll(); active = true; done = engaged = ready = false; airStopped = airStarted = false; rest();
        if (gate) gate.dataset.openingCinema = 'intro';
        if (reduced?.matches || !motion?.animate) return;
        pose(reveal, { opacity: .96 });
        const pending = new Set([poster, garden].filter(image => image && !image.complete));
        if (!pending.size) { enter(entranceEpoch); return; }
        // Wait for both the bird and the picture's selected garden image, so
        // wide screens cannot reveal unpainted side plates. Errors release
        // their own image, and input always cancels the whole decorative wait.
        const epoch = entranceEpoch, releases = new Map();
        for (const image of pending) {
          const release = () => {
            if (epoch !== entranceEpoch || destroyed || done || engaged) return;
            image.removeEventListener('load', release); image.removeEventListener('error', release);
            releases.delete(image); pending.delete(image);
            if (!pending.size) enter(epoch);
          };
          releases.set(image, release);
          image.addEventListener('load', release); image.addEventListener('error', release);
        }
        cancelImageWait = () => {
          for (const [image, release] of releases) {
            image.removeEventListener('load', release); image.removeEventListener('error', release);
          }
          releases.clear(); pending.clear();
        };
      },
      engage() {
        if (done || destroyed) return;
        // A cancelled drag can restart the demonstration. Every new grab must
        // stop it, even when the entrance has already been dismissed.
        stopHint();
        if (engaged) return;
        engaged = true; stopWaiting();
        if (gate) gate.dataset.openingCinema = 'feeding';
        // A fast guest may touch during the entrance. Settle the inner cloth
        // before grain release, without changing the pointer-driven pose.
        animate('reveal', reveal, { opacity: 0 }, { duration: .24, ease });
        // Ease back without a quick recoil; the existing pour starts its film
        // at 1.3 seconds, leaving .2 seconds at the registered framing.
        animate('camera', camera, { transform: 'scale(1)' }, { duration: 1.1, ease: 'easeInOut' });
        animate('cloth', material, { opacity: .9, transform: 'translateY(0px) rotate(0deg)' }, { duration: .24, ease });
        animate('line', line, { opacity: 0 }, { duration: .7, ease });
        // Feeding state hides the cue while the hand is held.
        stop('cue'); pose(cue, { opacity: .9 });
        startAir();
      },
      hint() {
        if (!engaged || ready || done || destroyed) return;
        pose(cue, { opacity: .9 });
        demonstrate();
      },
      watching() {
        if (ready || done || destroyed) return;
        api.engage();
        ready = true;
        if (gate) gate.dataset.openingCinema = 'watching';
        animate('touch', touch, { opacity: [.82, 1, .82, .82] }, { duration: 3.6, delay: .2, times: [0, .22, .48, 1], repeat: Infinity, ease: 'easeInOut' });
      },
      depart() {
        // A cold flight may still be preparing while the phase is watching.
        // Acknowledge the tap immediately, then keep the cue stopped.
        stop('touch'); pose(touch, { opacity: 0, transform: 'none' });
        stopAir();
      },
      sync(value) {
        if (destroyed) return;
        active = !!value;
        if (reduced?.matches) stopAir();
        if (!active || !airAllowed()) pauseAir(); else armAir();
        for (const { control, complete } of tracks.values()) {
          if (!complete) { if (active && !done) control.play(); else control.pause(); }
        }
        const cameraTrack = tracks.get('camera');
        pose(camera, { willChange: active && !done && cameraTrack && !cameraTrack.complete ? 'transform' : 'auto' });
      },
      finish() { if (destroyed) return; done = true; stopWaiting(); stopAir(); stopAll(); rest(); if (gate) gate.dataset.openingCinema = 'complete'; },
      destroy() { if (destroyed) return; api.finish(); destroyed = true; }
    };
    return api;
  }
  root.NeelanganOpeningCinema = { init };
})(typeof window !== 'undefined' ? window : globalThis);
