import { useLayoutEffect, useRef } from 'react';
import { revealObserver, type RevealOptions } from '@scrollcraft/core';

export type RevealProps = Pick<RevealOptions, 'direction' | 'distance' | 'delay'>;

/**
 * Fades and lifts an element in the first time it scrolls into view (ScrollCraft's shared reveal
 * observer). Set before first paint, so nothing flashes; reduced motion shows it at once.
 */
export function useReveal<T extends HTMLElement>({ direction = 'up', distance = 12, delay = 0 }: RevealProps = {}) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    revealObserver.observe(node, { direction, distance, delay, duration: 0.5, threshold: 0.12, once: true });
    return () => revealObserver.unobserve(node);
  }, [direction, distance, delay]);

  return ref;
}
