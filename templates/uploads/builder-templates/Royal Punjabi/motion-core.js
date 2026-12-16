const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

// Conservative sky ceilings measured on the two original courtyard assets.
export function skyFlightLayout(artHeight, viewportHeight, portrait) {
  const ceiling=portrait?.165:.245,anchor=portrait?.62:.64;
  const visibleTop=Math.max(0,anchor*artHeight-.6*viewportHeight);
  const skyBottom=ceiling*artHeight,space=skyBottom-visibleTop;
  const fontSize=Math.min(20,Math.max(8,space*.35));
  const margin=Math.min(3,Math.max(1,(space-fontSize)/8));
  const lift=Math.min(14,Math.max(0,(space-fontSize-2*margin)*.2));
  const top=visibleTop+margin+lift,bottom=skyBottom-fontSize-margin-lift*3/7;
  return {visible:space>=10&&bottom>=top,ceiling,visibleTop,skyBottom,fontSize,lift,top,bottom};
}

// Integrate elapsed time analytically. Dropped frames must not slow the spring.
export function stepSpring(state, dt, stiffness = 60, damping = 20, mass = 1, restDelta = .001, restSpeed = .001) {
  if (dt > 0) {
    const displacement = state.value - state.target;
    const velocity = state.velocity;
    const alpha = damping / (2 * mass);
    const frequencySquared = stiffness / mass;
    const discriminant = alpha * alpha - frequencySquared;
    let nextDisplacement, nextVelocity;
    if (Math.abs(discriminant) < 1e-8) {
      const b = velocity + alpha * displacement;
      const decay = Math.exp(-alpha * dt);
      nextDisplacement = decay * (displacement + b * dt);
      nextVelocity = decay * (velocity - alpha * b * dt);
    } else if (discriminant < 0) {
      const frequency = Math.sqrt(-discriminant);
      const decay = Math.exp(-alpha * dt);
      const sine = Math.sin(frequency * dt), cosine = Math.cos(frequency * dt);
      nextDisplacement = decay * (displacement * cosine + (velocity + alpha * displacement) / frequency * sine);
      nextVelocity = decay * (velocity * cosine - (alpha * velocity + frequencySquared * displacement) / frequency * sine);
    } else {
      const root = Math.sqrt(discriminant);
      const first = -alpha + root, second = -alpha - root;
      const a = (velocity - second * displacement) / (first - second);
      const b = displacement - a;
      const firstDecay = Math.exp(first * dt), secondDecay = Math.exp(second * dt);
      nextDisplacement = a * firstDecay + b * secondDecay;
      nextVelocity = first * a * firstDecay + second * b * secondDecay;
    }
    state.value = state.target + nextDisplacement;
    state.velocity = nextVelocity;
  }
  const moving = Math.abs(state.target - state.value) > restDelta || Math.abs(state.velocity) > restSpeed;
  if (!moving) { state.value = state.target; state.velocity = 0; }
  return moving;
}

export function sectionProgress(top, height, viewportHeight) {
  return {
    entry: clamp((viewportHeight - top) / (viewportHeight * .65)),
    exit: clamp((viewportHeight * .18 - top - height) / (viewportHeight * .18))
  };
}

export function springKeyframes(render, stiffness = 120, damping = 14) {
  const state = { value: 0, velocity: 0, target: 1 };
  const frames = [render(0)];
  let elapsed = 0, moving;
  do {
    elapsed += 1 / 60;
    moving = stepSpring(state, 1 / 60, stiffness, damping, 1, .00025, .001);
    frames.push(render(state.value));
  } while (moving && elapsed < 5);
  frames[frames.length - 1] = render(1);
  return { frames, duration: elapsed * 1000 };
}
