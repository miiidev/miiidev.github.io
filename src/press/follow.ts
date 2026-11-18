export interface Point {
  readonly x: number;
  readonly y: number;
}

/** How quickly the follower closes the gap (per second). Higher is tighter. */
const RATE = 22;

/** Exponential smoothing toward the target, independent of frame rate. */
export function followStep(current: Point, target: Point, dtMs: number): Point {
  const k = 1 - Math.exp((-RATE * dtMs) / 1000);
  return { x: current.x + (target.x - current.x) * k, y: current.y + (target.y - current.y) * k };
}
