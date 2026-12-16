/* Diamond light becomes a golden exposure; decoded mist adds a soft texture. */
(function () {
  'use strict';
  let active = null;
  const veil = document.getElementById('entry-veil');
  const film = document.getElementById('entry-mist');
  const still = document.getElementById('entry-mist-still');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const smooth = value => { const t=Math.max(0,Math.min(1,value)); return t*t*t*(10-15*t+6*t*t); };
  function lightAt(mediaTime) {
    const time=Number.isFinite(mediaTime) ? Math.max(0,mediaTime) : 0;
    return {
      scale:.35+3.65*smooth(time/1.30),
      opacity:time>=3.4 ? 0 : (.52+.48*smooth(time/1.25))*(1-smooth((time-1.85)/1.55))
    };
  }
  function paintLight(mediaTime) {
    const light=lightAt(mediaTime);
    veil.style.setProperty('--entry-light-scale',light.scale.toFixed(5));
    veil.style.setProperty('--entry-light-opacity',light.opacity.toFixed(5));
  }
  function prepare() {
    if (reduced.matches || !film) return;
    if (!film.getAttribute('src')) { film.src = 'assets/mist-transition.mp4'; film.load(); }
    if (still) still.decode?.().catch(() => {});
  }
  function play({onCovered, onReveal, onComplete, onFrame} = {}) {
    if (active) active();
    if (!veil || !film || reduced.matches) { onCovered?.(); onReveal?.(); onComplete?.(); return () => {}; }
    prepare();
    let cancelled = false, covered = false, revealed = false, fallingBack = false, paused = false, frame = 0, videoFrame = null, frameEpoch = 0, stallTimer = null, lastPresentedTime = -1;
    const timers = new Set();
    const now = () => typeof performance === 'undefined' ? Date.now() : performance.now();
    function arm(task) {
      task.at=now()+task.remaining;
      task.id=setTimeout(() => { timers.delete(task); if(!cancelled)task.fn(); },task.remaining);
    }
    function later(fn, remaining) { const task={fn,remaining,id:null,at:0}; timers.add(task); if(!paused)arm(task); return task; }
    function clearTimer(task) { if(task){clearTimeout(task.id);timers.delete(task);} }
    function clearTimers() { timers.forEach(task => clearTimeout(task.id)); timers.clear(); }
    function watchForStall() {
      clearTimer(stallTimer);
      stallTimer=later(() => { if(covered)complete();else fallback(); },5500);
    }
    function cancelFrames() {
      frameEpoch++;
      cancelAnimationFrame(frame); frame=0;
      if(videoFrame !== null) { film.cancelVideoFrameCallback?.(videoFrame); videoFrame=null; }
    }
    function cover() { if (covered || cancelled) return; covered=true; onCovered?.(); }
    function reveal() {
      if (revealed || cancelled) return;
      cover();
      if (cancelled) return;
      revealed=true; onReveal?.();
    }
    function cleanup() {
      clearTimers(); cancelFrames(); film.pause();
      film.removeEventListener('playing',playing); film.removeEventListener('ended',ended); film.removeEventListener('error',fallback);
      reduced.removeEventListener?.('change',preferenceChanged);
      still?.style.removeProperty('animation-play-state');
      veil.style.removeProperty('animation-play-state');
      veil.style.removeProperty('--entry-light-scale'); veil.style.removeProperty('--entry-light-opacity');
      veil.hidden=true; veil.classList.remove('mist-fallback'); delete document.documentElement.dataset.entryActive;
      if (active === cancel) active=null;
    }
    function cancel() { if(cancelled)return; cancelled=true; cleanup(); }
    function pause() {
      if(cancelled || paused)return;
      paused=true; cancelFrames(); film.pause();
      timers.forEach(task => {clearTimeout(task.id);task.remaining=Math.max(0,task.at-now());});
      still?.style.setProperty('animation-play-state','paused');
      veil.style.setProperty('animation-play-state','paused');
    }
    function resume() {
      if(cancelled || !paused)return;
      paused=false; timers.forEach(arm); still?.style.removeProperty('animation-play-state');
      veil.style.removeProperty('animation-play-state');
      if(!fallingBack)film.play().catch(fallback);
    }
    cancel.pause=pause; cancel.resume=resume;
    function complete() { if(cancelled)return; reveal(); if(cancelled)return; cleanup(); cancelled=true; onComplete?.(); }
    function preferenceChanged() { if(reduced.matches)complete(); }
    function fallback() {
      if(cancelled || fallingBack || paused)return;
      fallingBack=true; film.pause(); cancelFrames(); clearTimers();
      veil.classList.add('mist-fallback');
      later(cover,700); later(reveal,1000); later(complete,1600);
    }
    function present(mediaTime) {
      if(cancelled || fallingBack || paused)return;
      if(!Number.isFinite(mediaTime) || mediaTime<0 || mediaTime<=lastPresentedTime)return;
      lastPresentedTime=mediaTime; watchForStall();
      // Paint the opaque gold coverage before changing scenes on this frame.
      // This also holds the exposure in place if video decoding buffers.
      const coverTime=Number(veil.dataset.coverTime || 1.55);
      paintLight(!covered && mediaTime>=coverTime ? 1.55 : mediaTime);
      onFrame?.(mediaTime);
      if(cancelled)return;
      if(mediaTime >= coverTime) cover();
      if(cancelled)return;
      if(mediaTime >= Number(veil.dataset.revealTime || 2.10)) reveal();
    }
    function sample(epoch = frameEpoch) {
      if(epoch !== frameEpoch)return;
      frame=0;
      if(cancelled || fallingBack || paused)return;
      if(film.readyState >= 2 && !film.seeking) present(film.currentTime);
      if(!cancelled && !fallingBack && !paused)frame=requestAnimationFrame(() => sample(epoch));
    }
    function nextVideoFrame(epoch = frameEpoch) {
      videoFrame=film.requestVideoFrameCallback((_,metadata) => {
        if(epoch !== frameEpoch)return;
        videoFrame=null;
        if(cancelled || fallingBack || paused)return;
        present(metadata.mediaTime);
        if(!cancelled && !fallingBack && !paused)nextVideoFrame(epoch);
      });
    }
    function playing() {
      if(fallingBack || cancelled || paused){film.pause();return;}
      clearTimer(loadTimer); cancelFrames();
      // Drive the handoff and optional frame consumers from decoded frames.
      if(typeof film.requestVideoFrameCallback === 'function')nextVideoFrame();
      else sample();
    }
    function ended() { if(!fallingBack && !paused)complete(); }
    active=cancel; paintLight(0); veil.hidden=false; veil.classList.remove('mist-fallback'); document.documentElement.dataset.entryActive='true';
    film.addEventListener('playing',playing); film.addEventListener('ended',ended); film.addEventListener('error',fallback);
    reduced.addEventListener?.('change',preferenceChanged);
    film.currentTime=0;
    const loadTimer=later(fallback,1500);
    watchForStall();
    film.play().catch(fallback);
    return cancel;
  }
  window.SargamEntry={prepare,play,pause(){active?.pause();},resume(){active?.resume();},cancel(){if(active)active();}};
  Object.defineProperty(window.SargamEntry,'lightAt',{value:Object.freeze(lightAt)});
})();
