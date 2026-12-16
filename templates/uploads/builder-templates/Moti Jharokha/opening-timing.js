export const referenceRibbonDuration = 145 / 24 * 1000;

const regularRibbonDuration = 7600;
const slowDownStarts = 700;
const slowDownLength = 200;
const slowDownMidpoint = slowDownStarts + slowDownLength / 2;
const pullStarts = 1000;
const pullEnds = 4200;

function steadyRate(playbackDuration) {
  return (referenceRibbonDuration - slowDownMidpoint) / (playbackDuration - slowDownMidpoint);
}

function regularSourceTime(elapsed, playbackDuration) {
  const rate = steadyRate(playbackDuration);
  const afterStart = Math.max(0, elapsed - slowDownStarts);
  const rateChangeTravel = afterStart < slowDownLength
    ? afterStart * afterStart / (2 * slowDownLength)
    : afterStart - slowDownLength / 2;
  // Ease into the slower rate while the bow is still tied.
  return elapsed - (1 - rate) * rateChangeTravel;
}

function regularPlaybackTime(sourceTime, playbackDuration) {
  if (sourceTime <= slowDownStarts) return sourceTime;
  const rate = steadyRate(playbackDuration);
  const sourceTravel = sourceTime - slowDownStarts;
  if (sourceTravel >= (1 + rate) * slowDownLength / 2) {
    return slowDownMidpoint + (sourceTime - slowDownMidpoint) / rate;
  }
  const root = Math.sqrt(1 - 2 * (1 - rate) * sourceTravel / slowDownLength);
  return slowDownStarts + 2 * sourceTravel / (1 + root);
}

function timeWithoutExtraPull(elapsed, extra) {
  const progress = Math.max(0, Math.min(1, (elapsed - pullStarts) / (pullEnds + extra - pullStarts)));
  // Add time to the untie, with the original rate at both ends of the pull.
  return elapsed - extra * progress * progress * (3 - 2 * progress);
}

export function ribbonSourceTime(elapsed, playbackDuration) {
  const regular = Math.min(playbackDuration, regularRibbonDuration);
  return regularSourceTime(timeWithoutExtraPull(elapsed, playbackDuration - regular), regular);
}

export function ribbonPlaybackTime(sourceTime, playbackDuration) {
  const regular = Math.min(playbackDuration, regularRibbonDuration);
  const elapsed = regularPlaybackTime(sourceTime, regular);
  const extra = playbackDuration - regular;
  if (!extra || elapsed <= pullStarts) return elapsed;
  if (elapsed >= pullEnds) return elapsed + extra;

  let lower = elapsed;
  let upper = elapsed + extra;
  for (let step = 0; step < 24; step++) {
    const middle = (lower + upper) / 2;
    if (timeWithoutExtraPull(middle, extra) < elapsed) lower = middle;
    else upper = middle;
  }
  return (lower + upper) / 2;
}
