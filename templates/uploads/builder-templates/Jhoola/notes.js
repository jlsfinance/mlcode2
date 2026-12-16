window.createJhoolaMusic = function () {
  'use strict';
  // Sa in D. Two tiny metal strikes, then a plucked phrase for each reveal.
  // [opening time in ms, frequency, level, decay in seconds]
  const score = [
    [30, 1175, .034, .48], [137, 1760, .018, .37], [495, 880, .036, .85],
    [1350, 146.83, .068, 2.5], [1395, 293.66, .09, 1.9],
    [1780, 369.99, .07, 1.6], [2205, 440, .078, 1.75],
    [2740, 329.63, .064, 1.5], [3000, 293.66, .05, 1.3],
    [3300, 220, .07, 2.2], [3365, 329.63, .05, 1.2],
    [3480, 369.99, .064, 1.3], [3640, 440, .07, 1.4],
    [3860, 493.88, .058, 1.4], [4165, 587.33, .075, 1.85],
    [4800, 493.88, .055, 1.4], [5120, 440, .056, 1.6],
    [5600, 146.83, .06, 2.0], [5650, 369.99, .066, 1.6],
    [6000, 329.63, .05, 1.2], [6380, 293.66, .078, 1.65]
  ];
  // A slightly detuned companion rings through the faster upper partials.
  const strings = [[1, 1, 1], [1.004, .44, .94], [2.003, .42, .58], [3.012, .21, .32]];
  const metal = [[1, 1, 1], [2.39, .47, .64], [3.86, .18, .38]];
  let audio, output, next, paused;

  function start() {
    stop();
    try {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      output = audio.createGain();
      output.connect(audio.destination);
      paused = false;
      next = 0;
      audio.resume().catch(() => {});
      tick(0);
    } catch { stop(); }
  }

  function stop() {
    if (!audio) return;
    const retiring = audio;
    audio = null;
    output?.gain.setTargetAtTime(0, retiring.currentTime, .015);
    output = null;
    setTimeout(() => retiring.close().catch(() => {}), 95);
  }

  function tick(ms) {
    if (!audio || paused) return;
    // Schedule just ahead of the next frame. Never stack missed notes on a slow phone.
    while (next < score.length && score[next][0] <= ms + 75) {
      const [at, hz, level, decay] = score[next++];
      if (ms - at > 125) {
        if (next === score.length) stop();
        continue;
      }
      const when = audio.currentTime + Math.max(0, at - ms) / 1000;
      for (const [ratio, strength, length] of at < 500 ? metal : strings) {
        const tone = audio.createOscillator(), env = audio.createGain();
        const end = when + decay * length;
        tone.frequency.value = hz * ratio;
        env.gain.setValueAtTime(0, when);
        env.gain.linearRampToValueAtTime(level * strength, when + .006);
        env.gain.exponentialRampToValueAtTime(.00002, end);
        tone.connect(env).connect(output);
        if (next === score.length && ratio === 1) {
          const playing = audio;
          tone.onended = () => { if (playing === audio) stop(); };
        }
        tone.start(when);
        tone.stop(end);
      }
    }
  }

  function pause() {
    paused = true;
    audio?.suspend().catch(() => {});
  }
  function resume() {
    if (paused) audio?.resume().catch(() => {});
    paused = false;
  }
  return { start, stop, tick, pause, resume };
};
