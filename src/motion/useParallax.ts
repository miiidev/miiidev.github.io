import { useEffect, useRef } from 'react';
import { ParallaxSolver } from '@scrollcraft/core';
import { readEnvironment } from './environment';
import { scrollPosition, useEngine } from './engine';
import { runWhileVisible } from './ticking';

/**
 * Drifts an element against the scroll by `speed` of its distance from the viewport centre, capped
 * at `range` px either way. Decorative only: reduced motion leaves it still.
 */
export function useParallax<T extends HTMLElement>(speed: number, range = 80) {
  const ref = useRef<T>(null);
  const engine = useEngine();

  useEffect(() => {
    const node = ref.current;
    if (!node || readEnvironment().reducedMotion) return;
    // The JS driver follows the engine's smoothed scroll, so drift stays in step with the glide.
    const solver = new ParallaxSolver(node, { speed, min: -range, max: range, driver: 'js' });
    const stop = runWhileVisible(node, {
      measure: () => solver.measure(),
      update: () => solver.update(scrollPosition(engine)),
      render: () => solver.render(),
      onVisibility: (visible) => solver.setVisible(visible),
    });
    return () => {
      stop();
      solver.destroy();
    };
  }, [speed, range, engine]);

  return ref;
}
