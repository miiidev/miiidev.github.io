import { flushSync } from 'react-dom';

const DISMISS_DISTANCE_PX = 120;
const FLICK_SPEED_PX_PER_MS = 0.5;

/** Whether a downward drag on the proof sheet should close it: far enough, or a quick flick. */
export function shouldDismiss({ dy, ms }: { dy: number; ms: number }): boolean {
  if (dy <= 0) return false;
  return dy >= DISMISS_DISTANCE_PX || dy / Math.max(ms, 1) >= FLICK_SPEED_PX_PER_MS;
}

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => unknown };

/**
 * Runs a React state update as a view transition (the card morphs into its proof) where the browser
 * supports it and motion is allowed; otherwise just runs it.
 */
export function withViewTransition(update: () => void): void {
  const doc = document as ViewTransitionDocument;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!doc.startViewTransition || reduced) {
    update();
    return;
  }
  doc.startViewTransition(() => flushSync(update));
}
