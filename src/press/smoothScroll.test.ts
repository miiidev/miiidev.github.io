import { describe, expect, it } from 'vitest';
import { shouldSmoothScroll } from './smoothScroll';

describe('shouldSmoothScroll', () => {
  it('runs on a fine pointer (mouse or trackpad) when motion is allowed', () => {
    expect(shouldSmoothScroll({ finePointer: true, reducedMotion: false })).toBe(true);
  });

  it('never runs on touch, where native scrolling is already inertial', () => {
    expect(shouldSmoothScroll({ finePointer: false, reducedMotion: false })).toBe(false);
  });

  it('never runs when the visitor prefers reduced motion', () => {
    expect(shouldSmoothScroll({ finePointer: true, reducedMotion: true })).toBe(false);
  });
});
