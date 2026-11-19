import { describe, expect, it } from 'vitest';
import { lineFill, PEN_LINE, reachedCount } from './timeline';

describe('lineFill', () => {
  const at = (scroll: number) => lineFill({ scroll, viewport: 1000, top: 2000, height: 800 });

  it('is empty until the timeline reaches the pen line', () => {
    expect(at(2000 - 1000 * PEN_LINE - 1)).toBe(0);
  });

  it('draws in step with the scroll', () => {
    expect(at(2000 - 1000 * PEN_LINE + 400)).toBeCloseTo(0.5);
  });

  it('is full once the end has passed the pen line, and never beyond', () => {
    expect(at(9000)).toBe(1);
  });

  it('treats an unmeasured (zero-height) timeline as empty', () => {
    expect(lineFill({ scroll: 5000, viewport: 1000, top: 0, height: 0 })).toBe(0);
  });
});

describe('reachedCount', () => {
  const marks = [0.05, 0.3, 0.6, 0.9];

  it('counts the nodes at or above the drawn length', () => {
    expect(reachedCount(marks, 0)).toBe(0);
    expect(reachedCount(marks, 0.3)).toBe(2);
    expect(reachedCount(marks, 0.89)).toBe(3);
    expect(reachedCount(marks, 1)).toBe(4);
  });

  it('handles an empty timeline', () => {
    expect(reachedCount([], 1)).toBe(0);
  });
});
