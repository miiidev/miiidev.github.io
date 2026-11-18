import { describe, expect, it } from 'vitest';
import { isAtBottom, nextActive } from './activeSection';

const ids = ['hero', 'work', 'story', 'toolkit'] as const;
const entry = (id: string, isIntersecting: boolean) => ({ id, isIntersecting });

describe('nextActive', () => {
  it('switches to a section entering the reading band', () => {
    expect(nextActive('hero', [entry('work', true)], ids)).toBe('work');
  });

  it('keeps the current section when only exits are reported', () => {
    expect(nextActive('work', [entry('hero', false)], ids)).toBe('work');
  });

  it('prefers the last intersecting entry in a batch', () => {
    expect(nextActive('hero', [entry('work', true), entry('story', true)], ids)).toBe('story');
  });

  it('keeps the current section for an empty batch', () => {
    expect(nextActive('toolkit', [], ids)).toBe('toolkit');
  });

  it('ignores ids it does not track', () => {
    expect(nextActive('work', [entry('footer', true)], ids)).toBe('work');
  });
});

describe('isAtBottom', () => {
  it('is true when the viewport reaches the end of the page (within 2px)', () => {
    expect(isAtBottom({ scrollY: 5000, viewportHeight: 1000, scrollHeight: 6000 })).toBe(true);
    expect(isAtBottom({ scrollY: 4999, viewportHeight: 1000, scrollHeight: 6000 })).toBe(true);
  });

  it('is false above the bottom', () => {
    expect(isAtBottom({ scrollY: 4000, viewportHeight: 1000, scrollHeight: 6000 })).toBe(false);
  });

  it('is false on a page too short to scroll', () => {
    expect(isAtBottom({ scrollY: 0, viewportHeight: 1000, scrollHeight: 800 })).toBe(false);
  });
});
