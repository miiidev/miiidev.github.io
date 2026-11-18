import { describe, expect, it } from 'vitest';
import { SORT_INK_MS, heroTimeline } from './timeline';

import { LOCK, springEasing } from '../../press/spring';

const LOCK_MS = springEasing(LOCK).durationMs;

describe('heroTimeline', () => {
  const t = heroTimeline({ sorts: 11, lockMs: LOCK_MS });

  it('drops the sorts one after another, then locks the last one', () => {
    expect(t.dropStaggerMs).toBeGreaterThan(0);
    expect(t.setMs).toBe(10 * t.dropStaggerMs + LOCK_MS);
  });

  it('justifies (slides the knee in) as the last sorts land, before inking', () => {
    expect(t.kneeDelayMs).toBeLessThan(t.setMs);
    expect(t.kneeDelayMs + LOCK_MS).toBeLessThanOrEqual(t.inkDelayMs);
  });

  it('inks only after the line is locked, sweeping across in one pass', () => {
    expect(t.inkDelayMs).toBeGreaterThanOrEqual(t.setMs);
    expect(t.inkDurationMs).toBeGreaterThan(0);
    expect(t.doneMs).toBe(t.inkDelayMs + t.inkDurationMs + SORT_INK_MS);
  });

  it('finishes the whole sequence within about a second and a half', () => {
    expect(t.doneMs).toBeLessThanOrEqual(1600);
  });

  it('keeps a long name inside the same budget by tightening the stagger', () => {
    const long = heroTimeline({ sorts: 30, lockMs: LOCK_MS });
    expect(long.doneMs).toBeLessThanOrEqual(1600);
    expect(long.dropStaggerMs).toBeLessThan(t.dropStaggerMs);
  });

  it('handles a single sort and an empty line', () => {
    expect(heroTimeline({ sorts: 1, lockMs: LOCK_MS }).setMs).toBe(LOCK_MS);
    expect(heroTimeline({ sorts: 0, lockMs: LOCK_MS }).setMs).toBe(LOCK_MS);
  });

  it('never drops below the stagger floor for very long lines or slow locks', () => {
    expect(heroTimeline({ sorts: 100, lockMs: LOCK_MS }).dropStaggerMs).toBe(8);
    expect(heroTimeline({ sorts: 12, lockMs: 2000 }).dropStaggerMs).toBe(8);
  });
});
