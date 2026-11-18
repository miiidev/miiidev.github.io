import { useEffect, useRef, useState, type RefObject } from 'react';
import { useTier, type Tier } from './tier';

/** static: shown as-is · armed: waiting off screen in its "before" pose · set: playing in. */
export type RevealState = 'static' | 'armed' | 'set';

interface InitialInput {
  top: number;
  viewportHeight: number;
  tier: Tier;
}

/** Only content that starts below the fold is armed; anything already visible is never hidden. */
export function initialRevealState({ top, viewportHeight, tier }: InitialInput): RevealState {
  return tier !== 'calm' && top >= viewportHeight ? 'armed' : 'static';
}

/** Plays as the element's top part comes into view. */
const TRIGGER = { rootMargin: '0px 0px -15% 0px', threshold: 0 };

/**
 * Arms an element that starts off screen and sets it (once) when it arrives. The decision is made
 * once per mount: a later tier change never re-hides content, and a switch to calm releases
 * anything still armed.
 */
export function useReveal<T extends HTMLElement>(): [RefObject<T | null>, RevealState] {
  const ref = useRef<T>(null);
  const decided = useRef(false);
  const tier = useTier();
  const [state, setState] = useState<RevealState>('static');

  useEffect(() => {
    if (tier === 'calm') {
      // Syncing to an external preference: release anything waiting in its "before" pose.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState((s) => (s === 'armed' ? 'static' : s));
      return;
    }
    const el = ref.current;
    if (!el || decided.current) return;
    let observer: IntersectionObserver | undefined;

    // Measure in the next frame: by then any deep-link jump has happened, so a heading the
    // visitor lands on is seen as on screen and never armed.
    const frame = requestAnimationFrame(() => {
      decided.current = true;
      const initial = initialRevealState({
        top: el.getBoundingClientRect().top,
        viewportHeight: window.innerHeight,
        tier,
      });
      if (initial !== 'armed') return;
      setState('armed');
      observer = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) {
          setState('set');
          observer?.disconnect();
        }
      }, TRIGGER);
      observer.observe(el);
    });

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [tier]);

  return [ref, state];
}
