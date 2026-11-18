import { describe, expect, it } from 'vitest';
import { placeSorts, tiltFor, toSorts } from './sorts';

describe('placeSorts', () => {
  it('numbers sorts across the line and places each within its word', () => {
    const placed = placeSorts(toSorts('Ab Cde'));
    expect(placed.map((w) => w.map((s) => s.index))).toEqual([[0, 1], [2, 3, 4]]);
    expect(placed[1].map((s) => s.inWord)).toEqual([0, 1 / 3, 2 / 3]);
  });

  it('handles empty text', () => {
    expect(placeSorts(toSorts(''))).toEqual([]);
  });

  it('keeps emoji with modifiers as one sort', () => {
    expect(toSorts('Hi \u{1F44B}\u{1F3FD}')).toEqual([['H', 'i'], ['\u{1F44B}\u{1F3FD}']]);
  });
});

describe('tiltFor', () => {
  it('stays within -4deg..4deg and is deterministic', () => {
    for (let i = 0; i < 50; i++) {
      const deg = parseInt(tiltFor(i), 10);
      expect(deg).toBeGreaterThanOrEqual(-4);
      expect(deg).toBeLessThanOrEqual(4);
      expect(tiltFor(i)).toBe(tiltFor(i));
    }
  });
});
