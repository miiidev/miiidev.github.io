export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

/** The signature "lock": a fast, critically damped spring. Sorts snap into the stick and stop dead, no bounce. */
export const LOCK: SpringConfig = Object.freeze({ stiffness: 900, damping: 60, mass: 1 });

const STEP_S = 1 / 240;
const MAX_S = 2;
const REST_DELTA = 0.001;
const EASING_STOPS = 40;

/** Integrates a unit step response (0 to 1) until the spring is at rest. */
export function simulateSpring({ stiffness, damping, mass }: SpringConfig): { samples: number[]; durationMs: number } {
  const samples = [0];
  let x = 0;
  let v = 0;
  for (let t = STEP_S; t <= MAX_S; t += STEP_S) {
    const accel = (-stiffness * (x - 1) - damping * v) / mass;
    v += accel * STEP_S;
    x += v * STEP_S;
    samples.push(x);
    if (Math.abs(x - 1) < REST_DELTA && Math.abs(v) < REST_DELTA) {
      return { samples, durationMs: Math.round(t * 1000) };
    }
  }
  return { samples, durationMs: MAX_S * 1000 };
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/**
 * The spring as a CSS `linear()` easing plus its duration, so CSS transitions get real spring
 * motion without a JS animation loop (and without waiting for any animation library to load).
 */
export function springEasing(config: SpringConfig): { easing: string; durationMs: number } {
  const { samples, durationMs } = simulateSpring(config);
  const last = samples.length - 1;
  const inner = Array.from({ length: EASING_STOPS - 1 }, (_, i) => round(samples[Math.round(((i + 1) / EASING_STOPS) * last)]));
  return { easing: `linear(0, ${inner.join(', ')}, 1)`, durationMs };
}
