import { describe, expect, it } from 'vitest';
import { followStep } from './follow';

describe('followStep', () => {
  it('moves part of the way toward the target each frame', () => {
    const next = followStep({ x: 0, y: 0 }, { x: 100, y: 50 }, 16);
    expect(next.x).toBeGreaterThan(0);
    expect(next.x).toBeLessThan(100);
    expect(next.y / next.x).toBeCloseTo(0.5);
  });

  it('is frame-rate independent: two 8ms steps equal one 16ms step', () => {
    const one = followStep({ x: 0, y: 0 }, { x: 100, y: 0 }, 16);
    const half = followStep({ x: 0, y: 0 }, { x: 100, y: 0 }, 8);
    const two = followStep(half, { x: 100, y: 0 }, 8);
    expect(two.x).toBeCloseTo(one.x, 6);
  });

  it('arrives after a long gap instead of overshooting', () => {
    const next = followStep({ x: 0, y: 0 }, { x: 100, y: 0 }, 5000);
    expect(next.x).toBeCloseTo(100, 3);
  });

  it('returns a new point and leaves the input untouched', () => {
    const current = { x: 1, y: 1 };
    followStep(current, { x: 9, y: 9 }, 16);
    expect(current).toEqual({ x: 1, y: 1 });
  });
});
