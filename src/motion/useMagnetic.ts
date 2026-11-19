import { useEffect, useRef } from 'react';
import { MagneticSolver } from '@scrollcraft/core';
import { readEnvironment, shouldFollowPointer } from './environment';

/** Runs `start` once the page has loaded and gone idle; returns a cancel. */
function whenIdle(start: () => void): () => void {
  let handle = 0;
  const schedule = () => {
    handle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 600);
  };
  const cancelIdle = () => (window.cancelIdleCallback ? window.cancelIdleCallback(handle) : window.clearTimeout(handle));
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
  return () => {
    window.removeEventListener('load', schedule);
    cancelIdle();
  };
}

/**
 * Pulls an element a little toward a nearby mouse pointer, springing back on leave. Mouse only.
 * Set up once the page is idle: nobody reaches for a button in the first moment, and the first
 * paint should not pay for measuring them.
 */
export function useMagnetic<T extends HTMLElement>(strength = 0.25) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !shouldFollowPointer(readEnvironment())) return;
    let solver: MagneticSolver | null = null;
    const cancel = whenIdle(() => {
      solver = new MagneticSolver(node, { strength, stiffness: 180, damping: 18 });
    });
    return () => {
      cancel();
      solver?.destroy();
    };
  }, [strength]);

  return ref;
}
