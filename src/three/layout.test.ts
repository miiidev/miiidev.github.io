import { describe, expect, it } from 'vitest';
import { damp, inkProgress, layoutStick, lockProgress, shouldRenderStillLife, stickFrame } from './layout';

describe('layoutStick', () => {
  const widths = [0.5, 0.25, 0.75]; // advance widths in em, reading order

  it('lays the sorts side by side, centred on the stick', () => {
    const { sorts } = layoutStick(widths);
    const left = Math.min(...sorts.map((s) => s.x - s.width / 2));
    const right = Math.max(...sorts.map((s) => s.x + s.width / 2));
    expect(left).toBeCloseTo(-right);
    expect(right - left).toBeCloseTo(1.5);
  });

  it('mirrors the line, as type sits in a stick: the first letter is at the right end', () => {
    const { sorts } = layoutStick(widths);
    expect(sorts[0].x).toBeGreaterThan(sorts[2].x);
    expect(sorts[0].width).toBe(0.5);
  });

  it('places each sort by its own width (no overlaps, no gaps)', () => {
    const { sorts } = layoutStick(widths);
    const byX = [...sorts].sort((a, b) => a.x - b.x);
    for (let i = 1; i < byX.length; i++) {
      expect(byX[i].x - byX[i].width / 2).toBeCloseTo(byX[i - 1].x + byX[i - 1].width / 2);
    }
  });

  it('reports the line length for the stick and the sliding knee position', () => {
    const { length, kneeX } = layoutStick(widths);
    expect(length).toBeCloseTo(1.5);
    expect(kneeX).toBeCloseTo(-0.75);
  });

  it('gives each sort its position along the stick from the left, for the ink pass', () => {
    const { sorts } = layoutStick(widths);
    const fromLeft = sorts.map((s) => s.fromLeft);
    expect(Math.min(...fromLeft)).toBe(0);
    expect(fromLeft[2]).toBe(0);
    expect(fromLeft.every((f) => f >= 0 && f < 1)).toBe(true);
  });

  it('handles an empty line', () => {
    expect(layoutStick([])).toEqual({ sorts: [], length: 0, kneeX: 0 });
  });
});

describe('lockProgress', () => {
  it('is 0 before it starts and rises monotonically to 1', () => {
    expect(lockProgress(-50)).toBe(0);
    expect(lockProgress(0)).toBe(0);
    const samples = [20, 60, 120, 250, 430].map(lockProgress);
    samples.forEach((v, i) => i > 0 && expect(v).toBeGreaterThan(samples[i - 1]));
    expect(lockProgress(2000)).toBeCloseTo(1, 4);
  });

  it('never overshoots (critically damped, like the 2D lock)', () => {
    for (let t = 0; t < 1000; t += 5) expect(lockProgress(t)).toBeLessThanOrEqual(1);
  });
});

describe('inkProgress', () => {
  const timeline = { inkDelayMs: 1000, inkDurationMs: 400 };

  it('inks a sort when the roller reaches its place along the stick', () => {
    expect(inkProgress(999, 0, timeline)).toBe(0);
    expect(inkProgress(1200, 0, timeline)).toBe(1);
    expect(inkProgress(1200, 0.9, timeline)).toBe(0);
  });

  it('takes ink over a short ramp, clamped to 0..1', () => {
    const mid = inkProgress(1070, 0, timeline);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    expect(inkProgress(99999, 0.5, timeline)).toBe(1);
  });
});

describe('shouldRenderStillLife', () => {
  it('only renders for the full tier on a wide screen', () => {
    expect(shouldRenderStillLife('full', true)).toBe(true);
    expect(shouldRenderStillLife('full', false)).toBe(false);
    expect(shouldRenderStillLife('flat', true)).toBe(false);
    expect(shouldRenderStillLife('calm', true)).toBe(false);
  });
});

describe('damp', () => {
  it('moves toward the target, frame-rate independently', () => {
    const one = damp(0, 1, 4, 0.032);
    const two = damp(damp(0, 1, 4, 0.016), 1, 4, 0.016);
    expect(one).toBeGreaterThan(0);
    expect(two).toBeCloseTo(one, 10);
  });
});

describe('stickFrame', () => {
  it('spans the plate from the knee tail to past the fixed head, and fits the width', () => {
    const layout = layoutStick([1, 1]);
    const frame = stickFrame(layout, { tail: 0.5, head: 0.2, fitWidth: 3 });
    expect(frame.left).toBeCloseTo(-1.5);
    expect(frame.right).toBeCloseTo(1);
    expect(frame.plateLength).toBeCloseTo(2.7);
    expect(frame.plateCentre).toBeCloseTo(-0.15);
    expect(frame.scale).toBeCloseTo(3 / 2.9);
  });
});

describe('inkProgress custom ramp', () => {
  it('uses the given per-sort ink duration', () => {
    expect(inkProgress(1050, 0, { inkDelayMs: 1000, inkDurationMs: 400, sortInkMs: 100 })).toBeCloseTo(0.5);
  });
});
