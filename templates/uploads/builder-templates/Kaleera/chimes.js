window.createKaleeraChimes = function () {
  'use strict';

  // Sa in C sharp. Each row gives the time on the swing clock, semitones
  // above Sa, duration, level and (for a slide) the note to approach from.
  const hz = n => 277.18 * 2 ** (n / 12);
  const score = [
    // The fine chains strike in clusters as the pendant changes direction.
    [15, 24, .48, .031], [49, 28, .32, .018], [121, 19, .62, .024],
    [443, 26, .37, .019], [489, 21, .56, .028], [547, 28, .32, .015],
    [963, 24, .59, .025], [1005, 19, .68, .023], [1104, 21, .36, .016],
    [1410, 28, .44, .012], [1485, 24, .61, .019], [1590, 19, .78, .017],
    // Falling plucks over a low Sa and Pa as the rose petals scatter.
    [1640, 16, 1.18, .044], [1760, 14, 1.19, .040], [1920, 12, 1.35, .056],
    [2030, -12, 3.22, .071], [2160, 9, 1.21, .043], [2300, 7, 1.42, .054],
    [2490, 4, 1.32, .044], [2660, 2, 1.28, .038], [2820, 0, 1.73, .066],
    // A quieter accompaniment under the gliding flute phrase.
    [2940, 4, .55, .066, 2], [3080, -5, 2.34, .046],
    [3380, 7, .43, .070, 4], [3730, 9, .28, .059, 7],
    [3930, 12, .85, .067, 9], [4120, -12, 2.42, .069],
    [4640, 9, .26, .059, 12], [4810, 7, .56, .069, 9],
    [5140, -5, 1.81, .047], [5270, 4, .58, .070, 7],
    [5700, 2, .45, .056, 4], [5950, -12, 1.35, .066],
    [6060, 0, 1.36, .079, 2]
  ];
  // Frequency ratio, relative strength and ring time of each partial.
  const gold = [[1, 1, 1], [1.017, .43, .77], [2.27, .21, .48]];
  const silk = [[1, 1, 1], [2.002, .34, .68], [3, .15, .41]];
  const flute = [[1, 1, 1], [2, .19, .8], [3, .065, .64]];
  let audio, output, next, paused;

  function play(row, when) {
    const [at, note, duration, level, from] = row;
    const legato = from !== undefined;
    const instrument = legato ? flute : at < 1640 ? gold : silk;
    for (const [ratio, strength, decay] of instrument) {
      const tone = audio.createOscillator();
      const env = audio.createGain();
      const end = when + duration * decay;
      const pitch = hz(note) * ratio;
      const peak = level * strength;
      if (legato) {
        tone.frequency.setValueAtTime(hz(from) * ratio, when);
        tone.frequency.exponentialRampToValueAtTime(pitch, when + .084);
        // A little movement in the held breath, kept off the short grace notes.
        for (let t = when + .21; t < end; t += .18) {
          tone.frequency.linearRampToValueAtTime(pitch * 1.004, t - .09);
          tone.frequency.linearRampToValueAtTime(pitch * .996, t);
        }
      } else tone.frequency.value = pitch;
      env.gain.setValueAtTime(0, when);
      env.gain.linearRampToValueAtTime(peak, when + (legato ? .064 : .005));
      if (legato) env.gain.linearRampToValueAtTime(peak * .64, when + duration * decay * .58);
      env.gain.exponentialRampToValueAtTime(.00001, end);
      tone.connect(env).connect(output);
      if (next === score.length && ratio === 1) {
        const owner = audio;
        tone.onended = () => { if (audio === owner) stop(); };
      }
      tone.start(when);
      tone.stop(end);
    }
  }

  function tick(ms) {
    if (!audio || paused) return;
    // Schedule one short frame ahead and discard missed clusters on a slow device.
    while (next < score.length && score[next][0] <= ms + 85) {
      const row = score[next++];
      const delta = row[0] - ms;
      if (delta >= -105) play(row, audio.currentTime + Math.max(0, delta) / 1000);
      else if (next === score.length) stop();
    }
  }

  function stop() {
    if (!audio) return;
    const retiring = audio;
    audio = null;
    output?.gain.setTargetAtTime(0, retiring.currentTime, .012);
    output = null;
    setTimeout(() => retiring.close().catch(() => {}), 85);
  }

  function start() {
    stop();
    try {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      output = audio.createGain();
      output.connect(audio.destination);
      next = 0;
      paused = false;
      audio.resume().catch(() => {});
      tick(0);
    } catch { stop(); }
  }

  function pause() {
    if (!paused) audio?.suspend().catch(() => {});
    paused = true;
  }

  function resume() {
    if (paused) audio?.resume().catch(() => {});
    paused = false;
  }

  return { start, tick, stop, pause, resume };
};
