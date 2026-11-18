import type { Tier } from '../press/tier';
import { SORT_INK_MS } from '../features/hero/timeline';

export interface PlacedSort3D {
  /** Centre along the stick (world units = em). */
  x: number;
  width: number;
  /** Left edge's position along the line, 0 (left end) to just under 1: when the roller reaches it. */
  fromLeft: number;
}

export interface StickLayout {
  sorts: PlacedSort3D[];
  /** Length of the set line. */
  length: number;
  /** Where the sliding knee rests: against the left end of the mirrored line. */
  kneeX: number;
}

/**
 * Lays sorts (given in reading order, by advance width in em) into a stick. Type sits in a stick
 * as the mirror image of the print, so the first letter is at the right end. Centred on 0.
 */
export function layoutStick(widths: readonly number[]): StickLayout {
  const length = widths.reduce((sum, w) => sum + w, 0);
  if (length === 0) return { sorts: [], length: 0, kneeX: 0 };
  const sorts = widths.map((width, i) => {
    const before = widths.slice(0, i).reduce((sum, w) => sum + w, 0);
    const right = length / 2 - before;
    const left = right - width;
    return { x: (left + right) / 2, width, fromLeft: (left + length / 2) / length };
  });
  return { sorts, length, kneeX: -length / 2 };
}

/** Natural frequency of the LOCK spring (stiffness 900, mass 1), in rad/ms. */
const OMEGA_PER_MS = Math.sqrt(900) / 1000;

/** The critically damped LOCK spring's step response at `elapsedMs`: 0 to 1, no overshoot. */
export function lockProgress(elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  const wt = OMEGA_PER_MS * elapsedMs;
  return 1 - (1 + wt) * Math.exp(-wt);
}

interface InkTiming {
  inkDelayMs: number;
  inkDurationMs: number;
  /** How long one face takes to ink; defaults to the 2D line's value. */
  sortInkMs?: number;
}

/** How inked a sort's face is (0 lead to 1 ink) as the roller passes its place along the stick. */
export function inkProgress(
  elapsedMs: number,
  fromLeft: number,
  { inkDelayMs, inkDurationMs, sortInkMs = SORT_INK_MS }: InkTiming,
): number {
  const start = inkDelayMs + inkDurationMs * fromLeft;
  return Math.min(1, Math.max(0, (elapsedMs - start) / sortInkMs));
}

/** Frame-rate independent approach toward a target (exponential smoothing). */
export function damp(current: number, target: number, rate: number, dtSeconds: number): number {
  return current + (target - current) * (1 - Math.exp(-rate * dtSeconds));
}

export interface StickFrame {
  /** Left end of the steel plate (past the sliding knee's starting point). */
  left: number;
  /** Right end of the line, where the fixed head stands. */
  right: number;
  plateLength: number;
  plateCentre: number;
  /** Uniform scale that fits the whole stick into the scene's width. */
  scale: number;
}

/** The stick's frame around a set line: plate from the knee's tail to the fixed head, fitted to width. */
export function stickFrame(layout: StickLayout, { tail, head, fitWidth }: { tail: number; head: number; fitWidth: number }): StickFrame {
  const right = layout.length / 2;
  const left = layout.kneeX - tail;
  return {
    left,
    right,
    plateLength: right + head - left,
    plateCentre: (right + head + left) / 2,
    scale: fitWidth / (layout.length + tail + head * 2),
  };
}

/** The 3D still life is a desktop extra: full tier (WebGL2, fine pointer, capable) and a wide hero. */
export function shouldRenderStillLife(tier: Tier, wide: boolean): boolean {
  return tier === 'full' && wide;
}
