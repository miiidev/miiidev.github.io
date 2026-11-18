import { describe, expect, it } from 'vitest';
import { LOCK, simulateSpring, springEasing } from './spring';

describe('simulateSpring', () => {
  it('starts at 0 and settles at 1', () => {
    const { samples } = simulateSpring(LOCK);
    expect(samples[0]).toBe(0);
    expect(samples[samples.length - 1]).toBeCloseTo(1, 2);
  });

  it('locks without bouncing: the signature spring never overshoots', () => {
    expect(Math.max(...simulateSpring(LOCK).samples)).toBeLessThanOrEqual(1.0001);
  });

  it('front-loads its motion like an exponential ease-out (most of the travel in the first third)', () => {
    const { samples } = simulateSpring(LOCK);
    expect(samples[Math.floor(samples.length / 3)]).toBeGreaterThan(0.85);
  });

  it('overshoots when under-damped (the integrator handles both regimes)', () => {
    const bouncy = { stiffness: 600, damping: 20, mass: 1 };
    expect(Math.max(...simulateSpring(bouncy).samples)).toBeGreaterThan(1.05);
  });

  it('never overshoots when critically damped', () => {
    const critical = { stiffness: 400, damping: 40, mass: 1 };
    expect(Math.max(...simulateSpring(critical).samples)).toBeLessThanOrEqual(1.0001);
  });

  it('settles quickly enough to feel like a snap', () => {
    const { durationMs } = simulateSpring(LOCK);
    expect(durationMs).toBeGreaterThan(150);
    expect(durationMs).toBeLessThan(500);
  });
});

describe('springEasing', () => {
  it('produces a CSS linear() easing with its duration', () => {
    const { easing, durationMs } = springEasing(LOCK);
    expect(easing).toMatch(/^linear\(0, [\d., ]+, 1\)$/);
    expect(durationMs).toBe(simulateSpring(LOCK).durationMs);
  });

  it('keeps the easing short enough to inline (at most ~40 stops)', () => {
    const stops = springEasing(LOCK).easing.split(',').length;
    expect(stops).toBeLessThanOrEqual(42);
  });
});
