/** The set-justify-ink sequence aims for this budget; past ~60 sorts the stagger floor wins. */
const BUDGET_MS = 1600;
const MAX_STAGGER_MS = 35;
const MIN_STAGGER_MS = 8;
const INK_DURATION_MS = 450;
/** How long one sort takes to change from lead to ink as the roller passes it. */
export const SORT_INK_MS = 140;

export interface HeroTimeline {
  /** Delay between consecutive sorts dropping. */
  dropStaggerMs: number;
  /** When the last sort has locked. */
  setMs: number;
  /** When the sliding knee starts closing the line (justify). */
  kneeDelayMs: number;
  /** When the inking roller starts its pass. */
  inkDelayMs: number;
  inkDurationMs: number;
  /** When the last sort has finished taking ink. */
  doneMs: number;
}

/**
 * Drop, justify, ink: the hero's three beats. The knee starts closing while the last sorts land
 * and finishes before the roller passes, so the beats read as one continuous motion.
 */
export function heroTimeline({ sorts, lockMs }: { sorts: number; lockMs: number }): HeroTimeline {
  const gaps = Math.max(sorts - 1, 0);
  const fixed = lockMs * 1.5 + INK_DURATION_MS + SORT_INK_MS;
  const fitted = gaps > 0 ? Math.floor((BUDGET_MS - fixed) / gaps) : MAX_STAGGER_MS;
  const dropStaggerMs = Math.max(MIN_STAGGER_MS, Math.min(MAX_STAGGER_MS, fitted));
  const setMs = gaps * dropStaggerMs + lockMs;
  const kneeDelayMs = setMs - lockMs / 2;
  const inkDelayMs = kneeDelayMs + lockMs;
  return {
    dropStaggerMs,
    setMs,
    kneeDelayMs,
    inkDelayMs,
    inkDurationMs: INK_DURATION_MS,
    doneMs: inkDelayMs + INK_DURATION_MS + SORT_INK_MS,
  };
}
