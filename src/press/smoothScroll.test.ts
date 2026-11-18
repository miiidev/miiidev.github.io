import { describe, expect, it } from 'vitest';
import { scrollTargetY, shouldSmoothScroll } from './smoothScroll';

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

describe('scrollTargetY', () => {
  it('puts the target just below the nav, measured from the real scroll position', () => {
    expect(scrollTargetY({ scrollY: 1000, targetTop: 500, offset: -48, maxScroll: 5000 })).toBe(1452);
  });

  it('clamps to the bottom of the page for a short last section', () => {
    expect(scrollTargetY({ scrollY: 2977, targetTop: 531, offset: -48, maxScroll: 2977 })).toBe(2977);
  });

  it('never goes above the top', () => {
    expect(scrollTargetY({ scrollY: 0, targetTop: 10, offset: -48, maxScroll: 5000 })).toBe(0);
  });
});
